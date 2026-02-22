const db = require("../config/db");

async function getAll() {
  const [rows] = await db.execute(
    `SELECT id, title, slug, location, category, year_completed, summary, description, image_url, is_featured
     FROM projects
     ORDER BY year_completed DESC, created_at DESC`
  );
  return rows;
}

async function getFeatured(limit = 3) {
  const [rows] = await db.execute(
    `SELECT id, title, slug, location, category, year_completed, summary, description, image_url
     FROM projects
     WHERE is_featured = 1
     ORDER BY year_completed DESC, created_at DESC
     LIMIT ?`,
    [Number(limit)]
  );
  return rows;
}

async function getById(id) {
  const [rows] = await db.execute("SELECT * FROM projects WHERE id = ? LIMIT 1", [
    Number(id),
  ]);
  return rows[0] || null;
}

async function slugExists(slug, excludeId = null) {
  if (excludeId) {
    const [rows] = await db.execute(
      "SELECT id FROM projects WHERE slug = ? AND id != ? LIMIT 1",
      [slug, Number(excludeId)]
    );
    return rows.length > 0;
  }

  const [rows] = await db.execute("SELECT id FROM projects WHERE slug = ? LIMIT 1", [
    slug,
  ]);
  return rows.length > 0;
}

async function create(project) {
  const [result] = await db.execute(
    `INSERT INTO projects
      (title, slug, location, category, year_completed, summary, description, image_url, is_featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      project.title,
      project.slug,
      project.location,
      project.category,
      Number(project.year_completed),
      project.summary,
      project.description,
      project.image_url,
      project.is_featured ? 1 : 0,
    ]
  );
  return result.insertId;
}

async function update(id, project) {
  await db.execute(
    `UPDATE projects
     SET title = ?, slug = ?, location = ?, category = ?, year_completed = ?, summary = ?, description = ?, image_url = ?, is_featured = ?
     WHERE id = ?`,
    [
      project.title,
      project.slug,
      project.location,
      project.category,
      Number(project.year_completed),
      project.summary,
      project.description,
      project.image_url,
      project.is_featured ? 1 : 0,
      Number(id),
    ]
  );
}

async function remove(id) {
  await db.execute("DELETE FROM projects WHERE id = ?", [Number(id)]);
}

async function count() {
  const [rows] = await db.execute("SELECT COUNT(*) AS total FROM projects");
  return rows[0].total || 0;
}

module.exports = {
  getAll,
  getFeatured,
  getById,
  slugExists,
  create,
  update,
  remove,
  count,
};

