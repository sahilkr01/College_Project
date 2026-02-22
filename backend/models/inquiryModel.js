const db = require("../config/db");

async function create(inquiry) {
  const [result] = await db.execute(
    `INSERT INTO inquiries
      (name, email, phone, service_type, budget_range, message)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      inquiry.name,
      inquiry.email,
      inquiry.phone,
      inquiry.service_type,
      inquiry.budget_range,
      inquiry.message,
    ]
  );
  return result.insertId;
}

async function getAll() {
  const [rows] = await db.execute(
    `SELECT id, name, email, phone, service_type, budget_range, message, status, created_at
     FROM inquiries
     ORDER BY
       CASE WHEN status = 'new' THEN 0 ELSE 1 END,
       created_at DESC`
  );
  return rows;
}

async function markResolved(id) {
  await db.execute("UPDATE inquiries SET status = 'resolved' WHERE id = ?", [
    Number(id),
  ]);
}

async function remove(id) {
  await db.execute("DELETE FROM inquiries WHERE id = ?", [Number(id)]);
}

async function countNew() {
  const [rows] = await db.execute(
    "SELECT COUNT(*) AS total FROM inquiries WHERE status = 'new'"
  );
  return rows[0].total || 0;
}

async function countAll() {
  const [rows] = await db.execute("SELECT COUNT(*) AS total FROM inquiries");
  return rows[0].total || 0;
}

module.exports = {
  create,
  getAll,
  markResolved,
  remove,
  countNew,
  countAll,
};

