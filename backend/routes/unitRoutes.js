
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

// All unit routes require manager authentication
router.use(authenticateToken, authorizeRoles("manager"));

router.get("/", getUnits);
router.get("/:id", getUnitById);
router.post("/", createUnit);
router.put("/:id", updateUnit);
router.patch("/:id/archive", archiveUnit);
router.patch("/:id/restore", restoreUnit);

module.exports = router;
