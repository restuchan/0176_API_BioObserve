const db = require('../config/db');
const { ok, fail } = require('../utils/response');
const { validateCategory, str } = require('../utils/validators');
const { toId, like } = require('../utils/params');

const SELECT = `SELECT c.id, c.nama_kategori, c.deskripsi,
  (SELECT COUNT(*) FROM species s WHERE s.category_id = c.id) AS jumlah_spesies
  FROM categories c`;

// GET /api/categories?search=
exports.list = async (req, res, next) => {
  try {
    const [rows] = await db.query(`${SELECT} WHERE c.nama_kategori LIKE ? ORDER BY c.nama_kategori`, [like(req.query.search)]);
    return ok(res, rows);
  } catch (err) { next(err); }
};

// GET /api/categories/:id
exports.detail = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return fail(res, 404, 'Kategori tidak ditemukan');
    const [rows] = await db.query(`${SELECT} WHERE c.id = ?`, [id]);
    if (!rows.length) return fail(res, 404, 'Kategori tidak ditemukan');
    return ok(res, rows[0]);
  } catch (err) { next(err); }
};

// POST /api/categories (Admin)
exports.create = async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = validateCategory(body);
    if (Object.keys(errors).length) return fail(res, 400, 'Validasi gagal', errors);
    const nama = str(body.nama_kategori);
    const [dup] = await db.query('SELECT id FROM categories WHERE nama_kategori = ?', [nama]);
    if (dup.length) return fail(res, 409, 'Nama kategori sudah ada', { nama_kategori: 'Nama kategori sudah ada' });
    const [r] = await db.query('INSERT INTO categories (nama_kategori, deskripsi) VALUES (?, ?)', [nama, str(body.deskripsi) || null]);
    const [rows] = await db.query(`${SELECT} WHERE c.id = ?`, [r.insertId]);
    return ok(res, rows[0], 'Kategori berhasil ditambahkan', 201);
  } catch (err) { next(err); }
};

// PUT /api/categories/:id (Admin)
exports.update = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return fail(res, 404, 'Kategori tidak ditemukan');
    const body = req.body || {};
    const [exist] = await db.query('SELECT id FROM categories WHERE id = ?', [id]);
    if (!exist.length) return fail(res, 404, 'Kategori tidak ditemukan');
    const errors = validateCategory(body);
    if (Object.keys(errors).length) return fail(res, 400, 'Validasi gagal', errors);
    const nama = str(body.nama_kategori);
    const [dup] = await db.query('SELECT id FROM categories WHERE nama_kategori = ? AND id <> ?', [nama, id]);
    if (dup.length) return fail(res, 409, 'Nama kategori sudah ada', { nama_kategori: 'Nama kategori sudah ada' });
    await db.query('UPDATE categories SET nama_kategori = ?, deskripsi = ? WHERE id = ?', [nama, str(body.deskripsi) || null, id]);
    const [rows] = await db.query(`${SELECT} WHERE c.id = ?`, [id]);
    return ok(res, rows[0], 'Kategori berhasil diperbarui');
  } catch (err) { next(err); }
};

// DELETE /api/categories/:id (Admin)
exports.remove = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return fail(res, 404, 'Kategori tidak ditemukan');
    const [exist] = await db.query('SELECT id FROM categories WHERE id = ?', [id]);
    if (!exist.length) return fail(res, 404, 'Kategori tidak ditemukan');
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM species WHERE category_id = ?', [id]);
    if (n > 0) return fail(res, 409, 'Kategori tidak dapat dihapus karena masih memiliki spesies');
    await db.query('DELETE FROM categories WHERE id = ?', [id]);
    return ok(res, null, 'Kategori berhasil dihapus');
  } catch (err) { next(err); }
};
