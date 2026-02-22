const db = require("../config/db");

async function getAll() {
  const [rows] = await db.execute(
    `SELECT id, title, slug, icon, short_description, description, image_url, is_featured, display_order
     FROM services
     ORDER BY display_order ASC, created_at DESC`
  );
  return rows;
}

async function getFeatured(limit = 3) {
  const [rows] = await db.execute(
    `SELECT id, title, slug, icon, short_description, description, image_url
     FROM services
     WHERE is_featured = 1
     ORDER BY display_order ASC, created_at DESC
     LIMIT ?`,
    [Number(limit)]
  );
  return rows;
}

async function getById(id) {
  const [rows] = await db.execute("SELECT * FROM services WHERE id = ? LIMIT 1", [
    Number(id),
  ]);
  return rows[0] || null;
}

async function getBySlug(slug) {
  const [rows] = await db.execute(
    "SELECT * FROM services WHERE slug = ? LIMIT 1",
    [slug]
  );
  return rows[0] || null;
}

async function slugExists(slug, excludeId = null) {
  if (excludeId) {
    const [rows] = await db.execute(
      "SELECT id FROM services WHERE slug = ? AND id != ? LIMIT 1",
      [slug, Number(excludeId)]
    );
    return rows.length > 0;
  }

  const [rows] = await db.execute("SELECT id FROM services WHERE slug = ? LIMIT 1", [
    slug,
  ]);
  return rows.length > 0;
}

async function create(service) {
  const [result] = await db.execute(
    `INSERT INTO services
      (title, slug, icon, short_description, description, image_url, is_featured, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      service.title,
      service.slug,
      service.icon,
      service.short_description,
      service.description,
      service.image_url,
      service.is_featured ? 1 : 0,
      Number(service.display_order || 0),
    ]
  );

  return result.insertId;
}

async function update(id, service) {
  await db.execute(
    `UPDATE services
     SET title = ?, slug = ?, icon = ?, short_description = ?, description = ?, image_url = ?, is_featured = ?, display_order = ?
     WHERE id = ?`,
    [
      service.title,
      service.slug,
      service.icon,
      service.short_description,
      service.description,
      service.image_url,
      service.is_featured ? 1 : 0,
      Number(service.display_order || 0),
      Number(id),
    ]
  );
}

async function remove(id) {
  await db.execute("DELETE FROM services WHERE id = ?", [Number(id)]);
}

async function count() {
  const [rows] = await db.execute("SELECT COUNT(*) AS total FROM services");
  return rows[0].total || 0;
}

module.exports = {
  getAll,
  getFeatured,
  getById,
  getBySlug,
  slugExists,
  create,
  update,
  remove,
  count,
};

