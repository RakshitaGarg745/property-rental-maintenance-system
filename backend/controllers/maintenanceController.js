
const pool = require("../config/db");

// Create a maintenance request
exports.createRequest = async (req, res) => {
  try {
    const { unit_id, description, priority } = req.body;

    if (!unit_id || !description || !priority) {
      return res.status(400).json({
        success: false,
        message: "Unit, description and priority are required"
      });
    }

    if (!["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Priority must be low, medium or high"
      });
    }

    const unit = await pool.query(
      "SELECT id FROM units WHERE id = $1",
      [unit_id]
    );

    if (unit.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Unit not found"
      });
    }

    const result = await pool.query(
      `INSERT INTO maintenance_requests
       (unit_id, description, priority, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [unit_id, description.trim(), priority, req.user.id]
    );

    const request = result.rows[0];

    // Record creation in the immutable history
    await pool.query(
      `INSERT INTO maintenance_events
       (request_id, event_type, actor_user_id, note)
       VALUES ($1, 'created', $2, $3)`,
      [request.id, req.user.id, "Maintenance request created"]
    );

    res.status(201).json({
      success: true,
      message: "Maintenance request created successfully",
      request
    });
  } catch (error) {
    console.error("Create request error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating request"
    });
  }
};

// Get all requests visible to the logged-in user
exports.getRequests = async (req, res) => {
  try {
    let result;

    if (req.user.role === "manager") {
      result = await pool.query(
        `SELECT mr.*, u.unit_number
         FROM maintenance_requests mr
         JOIN units u ON mr.unit_id = u.id
         ORDER BY mr.created_at DESC`
      );
    } else {
      result = await pool.query(
        `SELECT DISTINCT mr.*, u.unit_number
         FROM maintenance_requests mr
         JOIN units u ON mr.unit_id = u.id
         JOIN request_assignments ra ON ra.request_id = mr.id
         WHERE ra.contractor_id = $1
         ORDER BY mr.created_at DESC`,
        [req.user.id]
      );
    }

    res.json({
      success: true,
      requests: result.rows
    });
  } catch (error) {
    console.error("Get requests error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching requests"
    });
  }
};

// Get requests for one unit
exports.getRequestsByUnit = async (req, res) => {
  try {
    const { unitId } = req.params;
    let result;

    if (req.user.role === "manager") {
      result = await pool.query(
        `SELECT * FROM maintenance_requests
         WHERE unit_id = $1
         ORDER BY created_at DESC`,
        [unitId]
      );
    } else {
      result = await pool.query(
        `SELECT DISTINCT mr.*
         FROM maintenance_requests mr
         JOIN request_assignments ra ON ra.request_id = mr.id
         WHERE mr.unit_id = $1 AND ra.contractor_id = $2
         ORDER BY mr.created_at DESC`,
        [unitId, req.user.id]
      );
    }

    res.json({
      success: true,
      requests: result.rows
    });
  } catch (error) {
    console.error("Get unit requests error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching unit requests"
    });
  }
};


// Edit description and priority
exports.updateRequest = async (req, res) => {
    try {
      const { id } = req.params;
      const { description, priority } = req.body;
  
      if (!description || !priority) {
        return res.status(400).json({
          success: false,
          message: "Description and priority are required"
        });
      }
  
      if (!["low", "medium", "high"].includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Priority must be low, medium or high"
        });
      }
  
      const request = await pool.query(
        "SELECT * FROM maintenance_requests WHERE id = $1",
        [id]
      );
  
      if (request.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Maintenance request not found"
        });
      }
  
      if (req.user.role === "contractor") {
        const assigned = await pool.query(
          `SELECT 1 FROM request_assignments
           WHERE request_id = $1 AND contractor_id = $2`,
          [id, req.user.id]
        );
  
        if (assigned.rows.length === 0) {
          return res.status(403).json({
            success: false,
            message: "You can edit only requests assigned to you"
          });
        }
      }
  
      const result = await pool.query(
        `UPDATE maintenance_requests
         SET description = $1, priority = $2, updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [description.trim(), priority, id]
      );
  
      res.json({
        success: true,
        message: "Maintenance request updated successfully",
        request: result.rows[0]
      });
  
    } catch (error) {
      console.error("Update request error:", error);
      res.status(500).json({
        success: false,
        message: "Server error while updating request"
      });
    }
  };
  
  
  // Update maintenance request status
  exports.updateRequestStatus = async (req, res) => {
    const client = await pool.connect();
  
    try {
      const { id } = req.params;
      const { status } = req.body;
  
      const allowedStatuses = [
        "Reported",
        "Triaged",
        "Scheduled",
        "Resolved"
      ];
  
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status"
        });
      }
  
      await client.query("BEGIN");
  
      const requestResult = await client.query(
        "SELECT * FROM maintenance_requests WHERE id = $1 FOR UPDATE",
        [id]
      );
  
      if (requestResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({
          success: false,
          message: "Maintenance request not found"
        });
      }
  
      const request = requestResult.rows[0];
      const oldStatus = request.status;
  
      if (req.user.role === "contractor") {
        const assignment = await client.query(
          `SELECT 1 FROM request_assignments
           WHERE request_id = $1 AND contractor_id = $2`,
          [id, req.user.id]
        );
  
        if (assignment.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(403).json({
            success: false,
            message: "You can update only requests assigned to you"
          });
        }
      }
  
      const validTransitions = {
        Reported: ["Triaged"],
        Triaged: ["Scheduled"],
        Scheduled: ["Resolved"],
        Resolved: ["Triaged"]
      };
  
      if (!validTransitions[oldStatus].includes(status)) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          success: false,
          message: `Cannot change status from ${oldStatus} to ${status}`
        });
      }
  
      if (status === "Scheduled") {
        const assignments = await client.query(
          `SELECT 1 FROM request_assignments
           WHERE request_id = $1 LIMIT 1`,
          [id]
        );
  
        if (assignments.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(400).json({
            success: false,
            message: "Assign at least one contractor before scheduling"
          });
        }
      }
  
      const updated = await client.query(
        `UPDATE maintenance_requests
         SET status = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [status, id]
      );
  
      await client.query(
        `INSERT INTO maintenance_events
         (request_id, event_type, actor_user_id,
          old_status, new_status, note)
         VALUES ($1, 'status_changed', $2, $3, $4, $5)`,
        [
          id,
          req.user.id,
          oldStatus,
          status,
          `Status changed from ${oldStatus} to ${status}`
        ]
      );
  
      await client.query("COMMIT");
  
      res.json({
        success: true,
        message: "Status updated successfully",
        request: updated.rows[0]
      });
  
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("Update status error:", error);
  
      res.status(500).json({
        success: false,
        message: "Server error while updating status"
      });
    } finally {
      client.release();
    }
  };
  

// Search, filter, sort and paginate maintenance requests
exports.searchRequests = async (req, res) => {
    try {
      const {
        search = "",
        unit_id,
        status,
        priority,
        contractor_id,
        sort = "created_at",
        order = "desc",
        page = "1",
        limit = "10"
      } = req.query;
  
      // Validate sorting options to prevent SQL injection
      const sortColumns = {
        created_at: "mr.created_at",
        priority: "mr.priority",
        status: "mr.status"
      };
  
      if (!sortColumns[sort]) {
        return res.status(400).json({
          success: false,
          message: "Invalid sort field"
        });
      }
  
      const sortOrder = order.toLowerCase();
  
      if (!["asc", "desc"].includes(sortOrder)) {
        return res.status(400).json({
          success: false,
          message: "Order must be asc or desc"
        });
      }
  
      const pageNumber = Number(page);
      const pageSize = Number(limit);
  
      if (
        !Number.isInteger(pageNumber) || pageNumber < 1 ||
        !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Page must be positive and limit must be between 1 and 100"
        });
      }
  
      const conditions = [];
      const values = [];
  
      const addCondition = (sql, value) => {
        values.push(value);
        conditions.push(sql.replace("?", `$${values.length}`));
      };
  
      // Search request descriptions
      if (search.trim()) {
        addCondition("mr.description ILIKE ?", `%${search.trim()}%`);
      }
  
      if (unit_id) {
        addCondition("mr.unit_id = ?", unit_id);
      }
  
      if (status) {
        addCondition("mr.status = ?", status);
      }
  
      if (priority) {
        addCondition("mr.priority = ?", priority);
      }
  
      // Managers can filter by any contractor
      if (contractor_id && req.user.role === "manager") {
        addCondition(
          `EXISTS (
            SELECT 1 FROM request_assignments filter_ra
            WHERE filter_ra.request_id = mr.id
            AND filter_ra.contractor_id = ?
          )`,
          contractor_id
        );
      }
  
      // Contractors can only see their assigned requests
      if (req.user.role === "contractor") {
        addCondition(
          `EXISTS (
            SELECT 1 FROM request_assignments own_ra
            WHERE own_ra.request_id = mr.id
            AND own_ra.contractor_id = ?
          )`,
          req.user.id
        );
      }
  
      const whereClause = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";
  
      // Get total matching requests before pagination
      const countResult = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM maintenance_requests mr
         ${whereClause}`,
        values
      );
  
      const total = countResult.rows[0].total;
      const offset = (pageNumber - 1) * pageSize;
  
      const dataValues = [...values, pageSize, offset];
  
      const result = await pool.query(
        `SELECT mr.*, u.unit_number
         FROM maintenance_requests mr
         JOIN units u ON u.id = mr.unit_id
         ${whereClause}
         ORDER BY ${sortColumns[sort]} ${sortOrder.toUpperCase()}
         LIMIT $${dataValues.length - 1}
         OFFSET $${dataValues.length}`,
        dataValues
      );
  
      res.json({
        success: true,
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
        requests: result.rows
      });
  
    } catch (error) {
      console.error("Search requests error:", error);
      res.status(500).json({
        success: false,
        message: "Server error while searching requests"
      });
    }
  };
  