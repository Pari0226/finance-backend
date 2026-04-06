const { get, all, insert, run } = require("./models/db");

function buildFilters(query) {
  const conditions = ["r.deleted = 0"];
  const params = [];

  if (query.type) {
    conditions.push("r.type = ?");
    params.push(query.type);
  }
  if (query.category) {
    conditions.push("r.category LIKE ?");
    params.push(`%${query.category}%`);
  }
  if (query.date_from) {
    conditions.push("r.date >= ?");
    params.push(query.date_from);
  }
  if (query.date_to) {
    conditions.push("r.date <= ?");
    params.push(query.date_to);
  }
  if (query.search) {
    conditions.push("(r.notes LIKE ? OR r.category LIKE ?)");
    params.push(`%${query.search}%`, `%${query.search}%`);
  }

  return { where: conditions.join(" AND "), params };
}

function listRecords(query = {}) {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 20;
  const offset = (page - 1) * limit;

  const { where, params } = buildFilters(query);

  const records = all(
    `SELECT r.*, u.name as created_by_name
     FROM records r
     JOIN users u ON r.created_by = u.id
     WHERE ${where}
     ORDER BY r.date DESC, r.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const total = get(`SELECT COUNT(*) as count FROM records r WHERE ${where}`, params).count;

  return { records, total, page, limit };
}

function getRecordById(id) {
  const record = get(
    `SELECT r.*, u.name as created_by_name
     FROM records r
     JOIN users u ON r.created_by = u.id
     WHERE r.id = ? AND r.deleted = 0`,
    [id]
  );
  if (!record) throw { status: 404, message: "Record not found" };
  return record;
}

function createRecord({ amount, type, category, date, notes }, userId) {
  const id = insert(
    "INSERT INTO records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)",
    [amount, type, category, date, notes || null, userId]
  );
  return getRecordById(id);
}

function updateRecord(id, updates) {
  const record = get("SELECT * FROM records WHERE id = ? AND deleted = 0", [id]);
  if (!record) throw { status: 404, message: "Record not found" };

  const amount = updates.amount ?? record.amount;
  const type = updates.type ?? record.type;
  const category = updates.category ?? record.category;
  const date = updates.date ?? record.date;
  const notes = updates.notes ?? record.notes;

  run(
    "UPDATE records SET amount = ?, type = ?, category = ?, date = ?, notes = ?, updated_at = datetime('now') WHERE id = ?",
    [amount, type, category, date, notes, id]
  );
  return getRecordById(id);
}

// Soft delete
function deleteRecord(id) {
  const record = get("SELECT id FROM records WHERE id = ? AND deleted = 0", [id]);
  if (!record) throw { status: 404, message: "Record not found" };
  run("UPDATE records SET deleted = 1, updated_at = datetime('now') WHERE id = ?", [id]);
}

module.exports = { listRecords, getRecordById, createRecord, updateRecord, deleteRecord };
