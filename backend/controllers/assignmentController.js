
const pool = require("../config/db");

// Assign a contractor to a maintenance request
exports.assignContractor = async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;
    const { contractor_id } = req.body;

    if (!contractor_id) {
      return res.status(400).json({
        success: false,
        message: "Contractor ID is required"
      });
    }

    await client.query("BEGIN");

    const request = await client.query(
      "SELECT id FROM maintenance_requests WHERE id = $1",
      [id]
    );

    if (request.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "Maintenance request not found"
      });
    }

    const contractor = await client.query(
      "SELECT id FROM users WHERE id = $1 AND role = 'contractor'",
      [contractor_id]
    );

    if (contractor.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "Contractor not found"
      });
    }

    const existing = await client.query(
      `SELECT 1 FROM request_assignments
       WHERE request_id = $1 AND contractor_id = $2`,
      [id, contractor_id]
    );

    if (existing.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        success: false,
        message: "Contractor is already assigned"
      });
    }

    await client.query(
      `INSERT INTO request_assignments
       (request_id, contractor_id, assigned_by)
       VALUES ($1, $2, $3)`,
      [id, contractor_id, req.user.id]
    );

    await client.query(
      `INSERT INTO maintenance_events
       (request_id, event_type, actor_user_id, contractor_id, note)
       VALUES ($1, 'contractor_assigned', $2, $3, $4)`,
      [id, req.user.id, contractor_id, `Contractor ${contractor_id} assigned`]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Contractor assigned successfully"
    });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Assign contractor error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while assigning contractor"
    });
  } finally {
    client.release();
  }
};


// Remove a contractor from a maintenance request
exports.removeContractor = async (req, res) => {
  const client = await pool.connect();

  try {
    const { id, contractorId } = req.params;

    await client.query("BEGIN");

    const assignment = await client.query(
      `DELETE FROM request_assignments
       WHERE request_id = $1 AND contractor_id = $2
       RETURNING contractor_id`,
      [id, contractorId]
    );

    if (assignment.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    await client.query(
      `INSERT INTO maintenance_events
       (request_id, event_type, actor_user_id, contractor_id, note)
       VALUES ($1, 'contractor_unassigned', $2, $3, $4)`,
      [id, req.user.id, contractorId, `Contractor ${contractorId} removed`]
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Contractor removed successfully"
    });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Remove contractor error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while removing contractor"
    });
  } finally {
    client.release();
  }
};


// View contractors assigned to a request
exports.getAssignedContractors = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT u.id, u.name, u.email, ra.assigned_at
       FROM request_assignments ra
       JOIN users u ON u.id = ra.contractor_id
       WHERE ra.request_id = $1
       ORDER BY ra.assigned_at`,
      [id]
    );

    res.json({
      success: true,
      contractors: result.rows
    });

  } catch (error) {
    console.error("Get assigned contractors error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching contractors"
    });
  }
};

exports.getAllContractors = async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT id, name, email
         FROM users
         WHERE role = 'contractor'
         ORDER BY name`
      );
  
      res.json({
        success: true,
        contractors: result.rows
      });
    } catch (error) {
      console.error("Get contractors error:", error);
      res.status(500).json({
        message: "Could not fetch contractors."
      });
    }
  };
  