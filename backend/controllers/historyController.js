const pool = require("../config/db");

// Check whether user can access this request's history
const canAccessRequest = async (requestId, user) => {
  if (user.role === "manager") return true;

  const result = await pool.query(
    `SELECT 1
     FROM request_assignments
     WHERE request_id = $1 AND contractor_id = $2`,
    [requestId, user.id]
  );

  return result.rows.length > 0;
};

// Get complete history of a maintenance request
const getRequestHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await pool.query(
      "SELECT id FROM maintenance_requests WHERE id = $1",
      [id]
    );

    if (request.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Maintenance request not found"
      });
    }

    const allowed = await canAccessRequest(id, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view this history"
      });
    }

    const result = await pool.query(
      `SELECT
         e.id,
         e.event_type,
         e.old_status,
         e.new_status,
         e.contractor_id,
         e.note,
         e.created_at,
         u.name AS actor_name,
         u.role AS actor_role,
         c.name AS contractor_name
       FROM maintenance_events e
       LEFT JOIN users u ON e.actor_user_id = u.id
       LEFT JOIN users c ON e.contractor_id = c.id
       WHERE e.request_id = $1
       ORDER BY e.created_at ASC, e.id ASC`,
      [id]
    );

    res.json({
      success: true,
      history: result.rows
    });

  } catch (error) {
    console.error("History error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch maintenance history"
    });
  }
};

// Add a note to a maintenance request
const addRequestNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "Note cannot be empty"
      });
    }

    const request = await pool.query(
      "SELECT id FROM maintenance_requests WHERE id = $1",
      [id]
    );

    if (request.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Maintenance request not found"
      });
    }

    const allowed = await canAccessRequest(id, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to add notes to this request"
      });
    }

    const result = await pool.query(
      `INSERT INTO maintenance_events
       (request_id, event_type, actor_user_id, note)
       VALUES ($1, 'note_added', $2, $3)
       RETURNING *`,
      [id, req.user.id, note.trim()]
    );

    res.status(201).json({
      success: true,
      message: "Note added successfully",
      event: result.rows[0]
    });

  } catch (error) {
    console.error("Add note error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add note"
    });
  }
};

module.exports = {
  getRequestHistory,
  addRequestNote
};