const db = require('../config/db');
const { ok, fail } = require('../utils/response');
const { validateObservation, str } = require('../utils/validators');
const { toId, like } = require('../utils/params');
const { getPaging, buildMeta } = require('../utils/pagination');
const { removeFile } = require('../utils/files');

const FROM = `FROM observations o
  JOIN users u ON u.id = o.user_id
  JOIN species s ON s.id = o.species_id
  JOIN categories c ON c.id = s.category_id
  JOIN locations l ON l.id = o.location_id`;

const COLUMNS = `SELECT o.id, o.user_id, u.nama AS nama_pengamat, o.species_id, s.nama_lokal, s.nama_ilmiah,
  c.id AS category_id, c.nama_kategori, o.location_id, l.nama_lokasi, l.latitude, l.longitude,
  o.tanggal, o.jumlah_individu, o.cuaca, o.catatan, o.status_validasi, o.catatan_validasi,
  (SELECT COUNT(*) FROM observation_photos p WHERE p.observation_id = o.id) AS jumlah_foto,
  (SELECT p.path_foto FROM observation_photos p WHERE p.observation_id = o.id ORDER BY p.id LIMIT 1) AS foto_utama`;

const findOne = async (id) => {
  const [rows] = await db.query(`${COLUMNS} ${FROM} WHERE o.id = ?`, [id]);
  return rows[0];
};

// GET /api/observations?search=&from=&to=&status=&species_id=&location_id=&order=asc&page=&limit=
exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPaging(req);
    const where = [];
    const params = [];
    if (req.user.role !== 'admin') { where.push('o.user_id = ?'); params.push(req.user.id); }
    else if (str(req.query.user_id)) { where.push('o.user_id = ?'); params.push(Number(req.query.user_id)); }
    if (str(req.query.search)) {
      where.push('(s.nama_lokal LIKE ? OR s.nama_ilmiah LIKE ? OR l.nama_lokasi LIKE ? OR o.catatan LIKE ?)');
      const q = like(req.query.search);
      params.push(q, q, q, q);
    }
    if (str(req.query.from)) { where.push('o.tanggal >= ?'); params.push(str(req.query.from)); }
    if (str(req.query.to)) { where.push('o.tanggal <= ?'); params.push(str(req.query.to)); }
    if (str(req.query.status)) { where.push('o.status_validasi = ?'); params.push(str(req.query.status)); }
    if (str(req.query.species_id)) { where.push('o.species_id = ?'); params.push(Number(req.query.species_id)); }
    if (str(req.query.location_id)) { where.push('o.location_id = ?'); params.push(Number(req.query.location_id)); }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const order = req.query.order === 'asc' ? 'ASC' : 'DESC';
    const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total ${FROM} ${w}`, params);
    const [rows] = await db.query(
      `${COLUMNS} ${FROM} ${w} ORDER BY o.tanggal ${order}, o.id ${order} LIMIT ? OFFSET ?`, [...params, limit, offset]);
    return ok(res, rows, 'Berhasil', 200, buildMeta(page, limit, total));
  } catch (err) { next(err); }
};

// GET /api/observations/:id
exports.detail = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const obs = id ? await findOne(id) : null;
    if (!obs) return fail(res, 404, 'Observasi tidak ditemukan');
    if (req.user.role !== 'admin' && obs.user_id !== req.user.id) {
      return fail(res, 403, 'Anda tidak berhak mengakses observasi ini');
    }
    const [photos] = await db.query(
      'SELECT id, observation_id, path_foto, keterangan FROM observation_photos WHERE observation_id = ? ORDER BY id', [id]);
    return ok(res, { ...obs, foto: photos });
  } catch (err) { next(err); }
};

async function check(b) {
  const errors = validateObservation(b);
  if (!errors.species_id) {
    const [r] = await db.query('SELECT id FROM species WHERE id = ?', [Number(b.species_id)]);
    if (!r.length) errors.species_id = 'Spesies tidak ditemukan';
  }
  if (!errors.location_id) {
    const [r] = await db.query('SELECT id FROM locations WHERE id = ?', [Number(b.location_id)]);
    if (!r.length) errors.location_id = 'Lokasi tidak ditemukan';
  }
  return errors;
}

// POST /api/observations (Observer)
exports.create = async (req, res, next) => {
  try {
    const b = req.body || {};
    const errors = await check(b);
    if (Object.keys(errors).length) return fail(res, 400, 'Validasi gagal', errors);
    const [r] = await db.query(
      `INSERT INTO observations (user_id, species_id, location_id, tanggal, jumlah_individu, cuaca, catatan, status_validasi)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'menunggu')`,
      [req.user.id, Number(b.species_id), Number(b.location_id), str(b.tanggal), Number(b.jumlah_individu),
        str(b.cuaca) || null, str(b.catatan) || null]);
    return ok(res, await findOne(r.insertId), 'Observasi berhasil dicatat', 201);
  } catch (err) { next(err); }
};

// PUT /api/observations/:id (Observer pemilik, selama belum valid)
exports.update = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const [rows] = id ? await db.query('SELECT user_id, status_validasi FROM observations WHERE id = ?', [id]) : [[]];
    if (!rows.length) return fail(res, 404, 'Observasi tidak ditemukan');
    if (rows[0].user_id !== req.user.id) return fail(res, 403, 'Anda tidak berhak mengubah observasi ini');
    if (rows[0].status_validasi === 'valid') return fail(res, 403, 'Observasi yang sudah valid tidak dapat diubah');
    const b = req.body || {};
    const errors = await check(b);
    if (Object.keys(errors).length) return fail(res, 400, 'Validasi gagal', errors);
    // Observasi ditolak yang diperbaiki kembali ke status menunggu
    await db.query(
      `UPDATE observations SET species_id = ?, location_id = ?, tanggal = ?, jumlah_individu = ?, cuaca = ?, catatan = ?,
       status_validasi = 'menunggu', catatan_validasi = NULL WHERE id = ?`,
      [Number(b.species_id), Number(b.location_id), str(b.tanggal), Number(b.jumlah_individu),
        str(b.cuaca) || null, str(b.catatan) || null, id]);
    return ok(res, await findOne(id), 'Observasi berhasil diperbarui');
  } catch (err) { next(err); }
};

// DELETE /api/observations/:id (Observer pemilik yang belum valid, atau Admin)
exports.remove = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const [rows] = id ? await db.query('SELECT user_id, status_validasi FROM observations WHERE id = ?', [id]) : [[]];
    if (!rows.length) return fail(res, 404, 'Observasi tidak ditemukan');
    if (req.user.role !== 'admin') {
      if (rows[0].user_id !== req.user.id) return fail(res, 403, 'Anda tidak berhak menghapus observasi ini');
      if (rows[0].status_validasi === 'valid') return fail(res, 403, 'Observasi yang sudah valid tidak dapat dihapus');
    }
    const [photos] = await db.query('SELECT path_foto FROM observation_photos WHERE observation_id = ?', [id]);
    await db.query('DELETE FROM observations WHERE id = ?', [id]); // foto terhapus (CASCADE)
    photos.forEach((p) => removeFile(p.path_foto));
    return ok(res, null, 'Observasi berhasil dihapus');
  } catch (err) { next(err); }
};

// PATCH /api/observations/:id/validation (Admin) body: { status: 'valid'|'ditolak', catatan_validasi }
exports.validate = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const [rows] = id ? await db.query('SELECT id FROM observations WHERE id = ?', [id]) : [[]];
    if (!rows.length) return fail(res, 404, 'Observasi tidak ditemukan');
    const b = req.body || {};
    const status = str(b.status);
    if (!['valid', 'ditolak'].includes(status)) {
      return fail(res, 400, 'Validasi gagal', { status: "Status harus 'valid' atau 'ditolak'" });
    }
    let catatan = str(b.catatan_validasi) || null;
    if (status === 'ditolak' && (!catatan || catatan.length < 5)) {
      return fail(res, 400, 'Validasi gagal', { catatan_validasi: 'Alasan penolakan wajib diisi (minimal 5 karakter)' });
    }
    if (status === 'valid') catatan = null;
    await db.query('UPDATE observations SET status_validasi = ?, catatan_validasi = ? WHERE id = ?', [status, catatan, id]);
    return ok(res, await findOne(id), status === 'valid' ? 'Observasi divalidasi' : 'Observasi ditolak');
  } catch (err) { next(err); }
};
