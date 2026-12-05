
const pool = require("../config/db");

// Bulk record rent payments
exports.bulkRecordRent = async (req, res) => {
  const client = await pool.connect();

  try {
    const { month, payments } = req.body;

    // Month must be in YYYY-MM format
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month || "")) {
      return res.status(400).json({
        success: false,
        message: "Month must be in YYYY-MM format, for example 2026-12"
      });
    }

    if (!Array.isArray(payments) || payments.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide a non-empty payments array"
      });
    }

    if (payments.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Maximum 500 payment rows per batch"
      });
    }

    const rentMonth = `${month}-01`;
    const results = [];

    await client.query("BEGIN");

    for (const payment of payments) {
      const { unit_id, amount } = payment;

      if (
        !Number.isInteger(Number(unit_id)) ||
        Number(unit_id) <= 0 ||
        amount === undefined ||
        amount === null ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        results.push({
          unit_id: unit_id ?? null,
          amount: amount ?? null,
          status: "invalid",
          message: "A valid unit ID and positive amount are required"
        });
        continue;
      }

      const unitResult = await client.query(
        "SELECT id, monthly_rent FROM units WHERE id = $1",
        [unit_id]
      );

      if (unitResult.rows.length === 0) {
        results.push({
          unit_id,
          amount: Number(amount),
          status: "unmatched",
          message: "Unit ID not found"
        });
        continue;
      }

      const unit = unitResult.rows[0];
      const paidAmount = Number(amount);
      const monthlyRent = Number(unit.monthly_rent);

      let paymentStatus = "matched";

      if (paidAmount < monthlyRent) {
        paymentStatus = "underpaid";
      } else if (paidAmount > monthlyRent) {
        paymentStatus = "overpaid";
      }

      await client.query(
        `INSERT INTO rent_payments
         (unit_id, rent_month, amount, recorded_by)
         VALUES ($1, $2, $3, $4)`,
        [unit.id, rentMonth, paidAmount, req.user.id]
      );

      results.push({
        unit_id: unit.id,
        amount: paidAmount,
        monthly_rent: monthlyRent,
        status: paymentStatus
      });
    }

    await client.query("COMMIT");

    res.json({
      success: true,
      month,
      summary: {
        matched: results.filter(r => r.status === "matched").length,
        underpaid: results.filter(r => r.status === "underpaid").length,
        overpaid: results.filter(r => r.status === "overpaid").length,
        unmatched: results.filter(r => r.status === "unmatched").length,
        invalid: results.filter(r => r.status === "invalid").length
      },
      results
    });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Bulk rent error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while recording rent payments"
    });
  } finally {
    client.release();
  }
};


// Export rent roll as CSV
exports.exportRentRoll = async (req, res) => {
  try {
    const { month } = req.query;

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month || "")) {
      return res.status(400).json({
        success: false,
        message: "Provide month in YYYY-MM format, for example 2026-12"
      });
    }

    const rentMonth = `${month}-01`;

    const result = await pool.query(
      `SELECT
         u.id AS unit_id,
         u.unit_number,
         u.address,
         u.monthly_rent,
         u.tenant_name,
         u.is_archived,
         COALESCE(SUM(rp.amount), 0) AS amount_paid
       FROM units u
       LEFT JOIN rent_payments rp
         ON rp.unit_id = u.id
         AND rp.rent_month = $1
       GROUP BY u.id
       ORDER BY u.unit_number`,
      [rentMonth]
    );

    const escapeCsv = value => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = [
      [
        "Unit ID",
        "Unit Number",
        "Address",
        "Monthly Rent",
        "Tenant",
        "Amount Paid",
        "Payment Status",
        "Archived"
      ]
    ];

    for (const unit of result.rows) {
      const paid = Number(unit.amount_paid);
      const rent = Number(unit.monthly_rent);

      let status = "Unpaid";

      if (paid === rent) status = "Matched";
      else if (paid > 0 && paid < rent) status = "Underpaid";
      else if (paid > rent) status = "Overpaid";

      rows.push([
        unit.unit_id,
        unit.unit_number,
        unit.address,
        rent,
        unit.tenant_name,
        paid,
        status,
        unit.is_archived ? "Yes" : "No"
      ]);
    }

    const csv = rows
      .map(row => row.map(escapeCsv).join(","))
      .join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="rent-roll-${month}.csv"`
    );

    res.send(csv);

  } catch (error) {
    console.error("Rent roll export error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while exporting rent roll"
    });
  }
};
