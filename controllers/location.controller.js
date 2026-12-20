const db = require('../config/db');
const { ok, fail } = require('../utils/response');
const { validateLocation, str } = require('../utils/validators');
const { toId, like } = require('../utils/params');
const { getPaging, buildMeta } = require('../utils/pagination');

// GET /api/locations?search=&page=&limit=
exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPaging(req);
    const q = like(req.query.search);
    const [[{ total }]] = await db.query(
      'SELECT COUNT(*) AS total FROM locations WHERE nama_lokasi LIKE ? OR tipe_habitat LIKE ?', [q, q]);
    const [rows] = await db.query(
      'SELECT * FROM locations WHERE nama_lokasi LIKE ? OR tipe_habitat LIKE ? ORDER BY nama_lokasi LIMIT ? OFFSET ?',
      [q, q, limit, offset]);
    return ok(res, rows, 'Berhasil', 200, buildMeta(page, limit, total));
  } catch (err) { next(err); }
};

// GET /api/locations/:id
exports.detail = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const [rows] = id ? await db.query('SELECT * FROM locations WHERE id = ?', [id]) : [[]];
    if (!rows.length) return fail(res, 404, 'Lokasi tidak ditemukan');
    return ok(res, rows[0]);
  } catch (err) { next(err); }
};

// POST /api/locations (semua pengguna login)
exports.create = async (req, res, next) => {
  try {
    const b = req.body || {};
    const errors = validateLocation(b);
    if (Object.keys(errors).length) return fail(res, 400, 'Validasi gagal', errors);
    const [r] = await db.query(
      'INSERT INTO locations (nama_lokasi, latitude, longitude, tipe_habitat) VALUES (?, ?, ?, ?)',
      [str(b.nama_lokasi), Number(b.latitude), Number(b.longitude), str(b.tipe_habitat) || null]);
    const [rows] = await db.query('SELECT * FROM locations WHERE id = ?', [r.insertId]);
    return ok(res, rows[0], 'Lokasi berhasil ditambahkan', 201);
  } catch (err) { next(err); }
};

// PUT /api/locations/:id (Admin)
exports.update = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const [exist] = id ? await db.query('SELECT id FROM locations WHERE id = ?', [id]) : [[]];
    if (!exist.length) return fail(res, 404, 'Lokasi tidak ditemukan');
    const b = req.body || {};
    const errors = validateLocation(b);
    if (Object.keys(errors).length) return fail(res, 400, 'Validasi gagal', errors);
    await db.query(
      'UPDATE locations SET nama_lokasi = ?, latitude = ?, longitude = ?, tipe_habitat = ? WHERE id = ?',
      [str(b.nama_lokasi), Number(b.latitude), Number(b.longitude), str(b.tipe_habitat) || null, id]);
    const [rows] = await db.query('SELECT * FROM locations WHERE id = ?', [id]);
    return ok(res, rows[0], 'Lokasi berhasil diperbarui');
  } catch (err) { next(err); }
};

// DELETE /api/locations/:id (Admin)
exports.remove = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const [exist] = id ? await db.query('SELECT id FROM locations WHERE id = ?', [id]) : [[]];
    if (!exist.length) return fail(res, 404, 'Lokasi tidak ditemukan');
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM observations WHERE location_id = ?', [id]);
    if (n > 0) return fail(res, 409, 'Lokasi tidak dapat dihapus karena sudah dipakai pada observasi');
    await db.query('DELETE FROM locations WHERE id = ?', [id]);
    return ok(res, null, 'Lokasi berhasil dihapus');
  } catch (err) { next(err); }
};
