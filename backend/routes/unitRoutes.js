
const express = require("express");
const router = express.Router();

const {
    getUnits,
    getUnitById,
    createUnit,
    updateUnit,
    archiveUnit,
    restoreUnit
} = require("../controllers/unitController");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All routes require login
router.use(authenticateToken);

// Managers and contractors can view units
router.get("/", authorizeRoles("manager", "contractor"), getUnits);
router.get("/:id", authorizeRoles("manager", "contractor"), getUnitById);

// Only managers can modify units
router.post("/", authorizeRoles("manager"), createUnit);
router.put("/:id", authorizeRoles("manager"), updateUnit);
router.patch("/:id/archive", authorizeRoles("manager"), archiveUnit);
router.patch("/:id/restore", authorizeRoles("manager"), restoreUnit);

module.exports = router;
