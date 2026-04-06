const { get, all } = require("./models/db");

function getSummary() {
  const totals = get(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
      COUNT(*) AS total_records
    FROM records WHERE deleted = 0
  `);

  totals.net_balance = totals.total_income - totals.total_expenses;
  return totals;
}

function getCategoryBreakdown() {
  return all(`
    SELECT
      category,
      type,
      COUNT(*)            AS count,
      SUM(amount)         AS total,
      AVG(amount)         AS average
    FROM records
    WHERE deleted = 0
    GROUP BY category, type
    ORDER BY total DESC
  `);
}

function getMonthlyTrends() {
  return all(`
    SELECT
      strftime('%Y-%m', date)  AS month,
      type,
      COUNT(*)                 AS count,
      SUM(amount)              AS total
    FROM records
    WHERE deleted = 0
    GROUP BY month, type
    ORDER BY month DESC
    LIMIT 24
  `);
}

function getWeeklyTrends() {
  return all(`
    SELECT
      strftime('%Y-W%W', date) AS week,
      type,
      COUNT(*)                 AS count,
      SUM(amount)              AS total
    FROM records
    WHERE deleted = 0
    GROUP BY week, type
    ORDER BY week DESC
    LIMIT 12
  `);
}

function getRecentActivity(limit = 10) {
  return all(`
    SELECT r.id, r.amount, r.type, r.category, r.date, r.notes, u.name AS created_by_name
    FROM records r
    JOIN users u ON r.created_by = u.id
    WHERE r.deleted = 0
    ORDER BY r.created_at DESC
    LIMIT ?
  `, [limit]);
}

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getWeeklyTrends, getRecentActivity };
