const pool = require("../config/db");

const getDashboard = async (req, res) => {
  try {
    // 1. Total open maintenance requests
    const openRequests = await pool.query(`
      SELECT COUNT(*) AS total
      FROM maintenance_requests
      WHERE status != 'Resolved'
    `);

    // 2. Units with overdue rent this month
    // Grace period: rent becomes overdue after the 5th.
    const overdueUnits = await pool.query(`
      SELECT COUNT(*) AS total
      FROM units u
      LEFT JOIN (
        SELECT unit_id, SUM(amount) AS amount_paid
        FROM rent_payments
        WHERE rent_month = DATE_TRUNC('month', CURRENT_DATE)::date
        GROUP BY unit_id
      ) p ON u.id = p.unit_id
      WHERE u.is_archived = false
        AND CURRENT_DATE > DATE_TRUNC('month', CURRENT_DATE)::date + 5
        AND COALESCE(p.amount_paid, 0) < u.monthly_rent
    `);

    // 3. Requests resolved this week
    const resolvedThisWeek = await pool.query(`
      SELECT COUNT(*) AS total
      FROM maintenance_requests
      WHERE status = 'Resolved'
        AND updated_at >= DATE_TRUNC('week', CURRENT_DATE)
    `);

    // 4. Total rent collected this month
    const rentCollected = await pool.query(`
      SELECT COALESCE(SUM(amount), 0) AS total
      FROM rent_payments
      WHERE rent_month = DATE_TRUNC('month', CURRENT_DATE)::date
    `);

    // 5. Maintenance requests grouped by status
    const statusBreakdown = await pool.query(`
      SELECT status, COUNT(*) AS total
      FROM maintenance_requests
      GROUP BY status
      ORDER BY status
    `);

    // 6. Maintenance requests grouped by contractor
    const contractorBreakdown = await pool.query(`
      SELECT u.id AS contractor_id,
             u.name AS contractor_name,
             COUNT(DISTINCT ra.request_id) AS total
      FROM users u
      LEFT JOIN request_assignments ra
        ON u.id = ra.contractor_id
      WHERE u.role = 'contractor'
      GROUP BY u.id, u.name
      ORDER BY total DESC
    `);

    // 7. Requests resolved per week for the last 8 weeks
    const weeklyResolved = await pool.query(`
      SELECT weeks.week_start,
             COUNT(m.id) AS total
      FROM generate_series(
        DATE_TRUNC('week', CURRENT_DATE) - INTERVAL '7 weeks',
        DATE_TRUNC('week', CURRENT_DATE),
        INTERVAL '1 week'
      ) AS weeks(week_start)
      LEFT JOIN maintenance_requests m
        ON m.status = 'Resolved'
        AND m.updated_at >= weeks.week_start
        AND m.updated_at < weeks.week_start + INTERVAL '1 week'
      GROUP BY weeks.week_start
      ORDER BY weeks.week_start
    `);

    res.json({
      success: true,
      summary: {
        openMaintenanceRequests: Number(openRequests.rows[0].total),
        overdueRentUnits: Number(overdueUnits.rows[0].total),
        resolvedThisWeek: Number(resolvedThisWeek.rows[0].total),
        rentCollectedThisMonth: Number(rentCollected.rows[0].total)
      },
      maintenanceByStatus: statusBreakdown.rows,
      maintenanceByContractor: contractorBreakdown.rows,
      resolvedPerWeek: weeklyResolved.rows
    });

  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load dashboard"
    });
  }
};

module.exports = { getDashboard };