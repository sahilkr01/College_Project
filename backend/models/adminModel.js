const db = require("../config/db");

async function findByEmail(email) {
  const [rows] = await db.execute(
    "SELECT id, name, email, password_hash FROM admins WHERE email = ? LIMIT 1",
    [email]
  );
  return rows[0] || null;
}

module.exports = {
  findByEmail,
};

