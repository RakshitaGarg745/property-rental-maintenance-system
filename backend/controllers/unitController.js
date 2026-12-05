
const pool = require("../config/db");

// 1. Get all units
const getUnits = async (req, res) => {
    try {
        const { archived = "false" } = req.query;

        if (!["true", "false"].includes(archived)) {
            return res.status(400).json({
                success: false,
                message: "Invalid archived filter"
            });
        }

        const result = await pool.query(
            `SELECT *
             FROM units
             WHERE is_archived = $1
             ORDER BY created_at DESC`,
            [archived === "true"]
        );

        res.json({
            success: true,
            count: result.rows.length,
            units: result.rows
        });

    } catch (error) {
        console.error("Get units error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch units"
        });
    }
};


// 2. Get one unit by ID
const getUnitById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid unit ID"
            });
        }

        const result = await pool.query(
            `SELECT *
             FROM units
             WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Unit not found"
            });
        }

        res.json({
            success: true,
            unit: result.rows[0]
        });

    } catch (error) {
        console.error("Get unit error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch unit"
        });
    }
};


// 3. Create a unit
const createUnit = async (req, res) => {
    try {
        const {
            unit_number,
            address,
            monthly_rent,
            tenant_name
        } = req.body;

        if (
            typeof unit_number !== "string" ||
            !unit_number.trim() ||
            typeof address !== "string" ||
            !address.trim() ||
            typeof tenant_name !== "string" ||
            !tenant_name.trim() ||
            monthly_rent === undefined ||
            !Number.isFinite(Number(monthly_rent)) ||
            Number(monthly_rent) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid unit number, address, monthly rent and tenant name are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO units
             (unit_number, address, monthly_rent, tenant_name)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                unit_number.trim(),
                address.trim(),
                Number(monthly_rent),
                tenant_name.trim()
            ]
        );

        res.status(201).json({
            success: true,
            message: "Unit created successfully",
            unit: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "A unit with this unit number already exists"
            });
        }

        console.error("Create unit error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to create unit"
        });
    }
};


// 4. Update a unit
const updateUnit = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            unit_number,
            address,
            monthly_rent,
            tenant_name
        } = req.body;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid unit ID"
            });
        }

        if (
            typeof unit_number !== "string" ||
            !unit_number.trim() ||
            typeof address !== "string" ||
            !address.trim() ||
            typeof tenant_name !== "string" ||
            !tenant_name.trim() ||
            monthly_rent === undefined ||
            !Number.isFinite(Number(monthly_rent)) ||
            Number(monthly_rent) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "All unit fields must be valid"
            });
        }

        const result = await pool.query(
            `UPDATE units
             SET unit_number = $1,
                 address = $2,
                 monthly_rent = $3,
                 tenant_name = $4,
                 updated_at = NOW()
             WHERE id = $5 AND is_archived = FALSE
             RETURNING *`,
            [
                unit_number.trim(),
                address.trim(),
                Number(monthly_rent),
                tenant_name.trim(),
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Active unit not found"
            });
        }

        res.json({
            success: true,
            message: "Unit updated successfully",
            unit: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Unit number already exists"
            });
        }

        console.error("Update unit error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to update unit"
        });
    }
};


// 5. Archive a unit
const archiveUnit = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid unit ID"
            });
        }

        const result = await pool.query(
            `UPDATE units
             SET is_archived = TRUE,
                 archived_at = NOW(),
                 updated_at = NOW()
             WHERE id = $1 AND is_archived = FALSE
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Active unit not found"
            });
        }

        res.json({
            success: true,
            message: "Unit archived successfully",
            unit: result.rows[0]
        });

    } catch (error) {
        console.error("Archive unit error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to archive unit"
        });
    }
};


// 6. Restore a unit
const restoreUnit = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid unit ID"
            });
        }

        const result = await pool.query(
            `UPDATE units
             SET is_archived = FALSE,
                 archived_at = NULL,
                 updated_at = NOW()
             WHERE id = $1 AND is_archived = TRUE
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Archived unit not found"
            });
        }

        res.json({
            success: true,
            message: "Unit restored successfully",
            unit: result.rows[0]
        });

    } catch (error) {
        console.error("Restore unit error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to restore unit"
        });
    }
};


module.exports = {
    getUnits,
    getUnitById,
    createUnit,
    updateUnit,
    archiveUnit,
    restoreUnit
};
