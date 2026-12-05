
const express = require("express");
const router = express.Router();

const {
  bulkRecordRent,
  exportRentRoll
} = require("../controllers/rentController");

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Only managers can record or export rent
router.use(authenticateToken, authorizeRoles("manager"));

router.post("/bulk", bulkRecordRent);
router.get("/export", exportRentRoll);

module.exports = router;
