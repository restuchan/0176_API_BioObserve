const db = require('../config/db');
const { ok, fail } = require('../utils/response');
const { validateSpecies, str } = require('../utils/validators');
const { toId, like } = require('../utils/params');
const { getPaging, buildMeta } = require('../utils/pagination');
const { removeFile, savedPath } = require('../utils/files');

const SELECT = `SELECT s.id, s.category_id, c.nama_kategori, s.nama_lokal, s.nama_ilmiah, s.famili,
  s.status_konservasi, s.deskripsi, s.foto_referensi,
  (SELECT COUNT(*) FROM observations o WHERE o.species_id = s.id AND o.status_validasi = 'valid') AS jumlah_observasi_valid
  FROM species s JOIN categories c ON c.id = s.category_id`;

// GET /api/species?search=&category_id=&status_konservasi=&page=&limit=
exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPaging(req);
    const where = [];
    const params = [];
    if (str(req.query.search)) {
      where.push('(s.nama_lokal LIKE ? OR s.nama_ilmiah LIKE ? OR s.famili LIKE ?)');
      const q = like(req.query.search);
      params.push(q, q, q);
    }
    if (str(req.query.category_id)) { where.push('s.category_id = ?'); params.push(Number(req.query.category_id)); }
    if (str(req.query.status_konservasi)) { where.push('s.status_konservasi = ?'); params.push(str(req.query.status_konservasi)); }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM species s ${w}`, params);
    const [rows] = await db.query(`${SELECT} ${w} ORDER BY s.nama_lokal LIMIT ? OFFSET ?`, [...params, limit, offset]);
    return ok(res, rows, 'Berhasil', 200, buildMeta(page, limit, total));
  } catch (err) { next(err); }
};

// GET /api/species/:id
exports.detail = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return fail(res, 404, 'Spesies tidak ditemukan');
    const [rows] = await db.query(`${SELECT} WHERE s.id = ?`, [id]);
    if (!rows.length) return fail(res, 404, 'Spesies tidak ditemukan');
    return ok(res, rows[0]);
  } catch (err) { next(err); }
};

async function check(body, excludeId) {
  const errors = validateSpecies(body);
  if (!errors.category_id) {
    const [c] = await db.query('SELECT id FROM categories WHERE id = ?', [Number(body.category_id)]);
    if (!c.length) errors.category_id = 'Kategori tidak ditemukan';
  }
  if (!errors.nama_ilmiah) {
    const [d] = await db.query('SELECT id FROM species WHERE nama_ilmiah = ? AND id <> ?', [str(body.nama_ilmiah), excludeId || 0]);
    if (d.length) errors.nama_ilmiah = 'Nama ilmiah sudah ada';
  }
  return errors;
}

// POST /api/species (Admin, multipart: foto_referensi)
exports.create = async (req, res, next) => {
  const photo = savedPath(req.file, 'species');
  try {
    const b = req.body || {};
    const errors = await check(b);
    if (Object.keys(errors).length) { removeFile(photo); return fail(res, errors.nama_ilmiah === 'Nama ilmiah sudah ada' ? 409 : 400, 'Validasi gagal', errors); }
    const [r] = await db.query(
      `INSERT INTO species (category_id, nama_lokal, nama_ilmiah, famili, status_konservasi, deskripsi, foto_referensi)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [Number(b.category_id), str(b.nama_lokal), str(b.nama_ilmiah), str(b.famili) || null,
        str(b.status_konservasi) || 'NE', str(b.deskripsi) || null, photo]
    );
    const [rows] = await db.query(`${SELECT} WHERE s.id = ?`, [r.insertId]);
    return ok(res, rows[0], 'Spesies berhasil ditambahkan', 201);
  } catch (err) { removeFile(photo); next(err); }
};

// PUT /api/species/:id (Admin, multipart: foto_referensi opsional)
exports.update = async (req, res, next) => {
  const photo = savedPath(req.file, 'species');
  try {
    const id = toId(req.params.id);
    const [exist] = id ? await db.query('SELECT foto_referensi FROM species WHERE id = ?', [id]) : [[]];
    if (!exist.length) { removeFile(photo); return fail(res, 404, 'Spesies tidak ditemukan'); }
    const b = req.body || {};
    const errors = await check(b, id);
    if (Object.keys(errors).length) { removeFile(photo); return fail(res, errors.nama_ilmiah === 'Nama ilmiah sudah ada' ? 409 : 400, 'Validasi gagal', errors); }
    await db.query(
      `UPDATE species SET category_id = ?, nama_lokal = ?, nama_ilmiah = ?, famili = ?, status_konservasi = ?,
       deskripsi = ?, foto_referensi = ? WHERE id = ?`,
      [Number(b.category_id), str(b.nama_lokal), str(b.nama_ilmiah), str(b.famili) || null,
        str(b.status_konservasi) || 'NE', str(b.deskripsi) || null, photo || exist[0].foto_referensi, id]
    );
    if (photo) removeFile(exist[0].foto_referensi);
    const [rows] = await db.query(`${SELECT} WHERE s.id = ?`, [id]);
    return ok(res, rows[0], 'Spesies berhasil diperbarui');
  } catch (err) { removeFile(photo); next(err); }
};

// DELETE /api/species/:id (Admin)
exports.remove = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const [exist] = id ? await db.query('SELECT foto_referensi FROM species WHERE id = ?', [id]) : [[]];
    if (!exist.length) return fail(res, 404, 'Spesies tidak ditemukan');
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM observations WHERE species_id = ?', [id]);
    if (n > 0) return fail(res, 409, 'Spesies tidak dapat dihapus karena sudah dipakai pada observasi');
    await db.query('DELETE FROM species WHERE id = ?', [id]);
    removeFile(exist[0].foto_referensi);
    return ok(res, null, 'Spesies berhasil dihapus');
  } catch (err) { next(err); }
};
