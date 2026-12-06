
const express = require("express");
const router = express.Router();

const {
  createRequest,
  getRequests,
  getRequestsByUnit,
  updateRequest,
  updateRequestStatus,
  searchRequests
} = require("../controllers/maintenanceController");

const {
  assignContractor,
  removeContractor,
  getAssignedContractors,
  getAllContractors
} = require("../controllers/assignmentController");
const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

const {
  getRequestHistory,
  addRequestNote
} = require("../controllers/historyController");

// All maintenance routes require login
router.use(authenticateToken);

// Manager and contractor can create requests
router.post("/", createRequest);

// Users see only requests they are allowed to access
router.get("/", getRequests);

// View requests for a particular unit
router.get("/unit/:unitId", getRequestsByUnit);
router.get(
  "/contractors",
  authorizeRoles("manager"),
  getAllContractors
);

// Edit description and priority
router.put("/:id", updateRequest);

router.patch("/:id/status", updateRequestStatus);

module.exports = router;

router.get("/search", searchRequests);

router.get("/:id/history", getRequestHistory);
router.post("/:id/notes", addRequestNote);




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

    // Contractors can update only requests assigned to them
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

    // Validate allowed status transitions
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

    // Scheduled requires at least one assigned contractor
    if (status === "Scheduled") {
      const assignments = await client.query(
        `SELECT 1 FROM request_assignments
         WHERE request_id = $1
         LIMIT 1`,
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

    // Store status change in immutable history
    await client.query(
      `INSERT INTO maintenance_events
       (request_id, event_type, actor_user_id, old_status, new_status, note)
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

// Only managers can manage contractor assignments
router.post(
  "/:id/assignments",
  authorizeRoles("manager"),
  assignContractor
);

router.delete(
  "/:id/assignments/:contractorId",
  authorizeRoles("manager"),
  removeContractor
);

router.get(
  "/:id/assignments",
  authorizeRoles("manager"),
  getAssignedContractors
);



