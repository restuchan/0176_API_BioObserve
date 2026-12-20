const db = require('../config/db');
const { ok, fail } = require('../utils/response');
const { str } = require('../utils/validators');
const { toId, like } = require('../utils/params');
const { getPaging, buildMeta } = require('../utils/pagination');
const { removeFile, savedPath } = require('../utils/files');

const MAX_PER_OBSERVATION = 5;

const getObservation = async (id) => {
  const [rows] = id ? await db.query('SELECT id, user_id, status_validasi FROM observations WHERE id = ?', [id]) : [[]];
  return rows[0];
};

// GET /api/observations/:id/photos
exports.listByObservation = async (req, res, next) => {
  try {
    const obs = await getObservation(toId(req.params.id));
    if (!obs) return fail(res, 404, 'Observasi tidak ditemukan');
    if (req.user.role !== 'admin' && obs.user_id !== req.user.id) return fail(res, 403, 'Anda tidak berhak mengakses foto ini');
    const [rows] = await db.query(
      'SELECT id, observation_id, path_foto, keterangan FROM observation_photos WHERE observation_id = ? ORDER BY id', [obs.id]);
    return ok(res, rows);
  } catch (err) { next(err); }
};

// POST /api/observations/:id/photos (Observer pemilik; multipart field: foto[], keterangan)
exports.create = async (req, res, next) => {
  const files = req.files || [];
  const paths = files.map((f) => savedPath(f, 'observations'));
  const cleanup = () => paths.forEach(removeFile);
  try {
    const obs = await getObservation(toId(req.params.id));
    if (!obs) { cleanup(); return fail(res, 404, 'Observasi tidak ditemukan'); }
    if (obs.user_id !== req.user.id) { cleanup(); return fail(res, 403, 'Anda tidak berhak menambah foto pada observasi ini'); }
    if (obs.status_validasi === 'valid') { cleanup(); return fail(res, 403, 'Foto pada observasi yang sudah valid tidak dapat diubah'); }
    if (!files.length) return fail(res, 400, 'Berkas foto wajib diunggah (field: foto)');
    const keterangan = str((req.body || {}).keterangan);
    if (keterangan.length > 255) { cleanup(); return fail(res, 400, 'Keterangan maksimal 255 karakter'); }
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM observation_photos WHERE observation_id = ?', [obs.id]);
    if (n + files.length > MAX_PER_OBSERVATION) {
      cleanup();
      return fail(res, 400, `Maksimal ${MAX_PER_OBSERVATION} foto per observasi`);
    }
    await db.query('INSERT INTO observation_photos (observation_id, path_foto, keterangan) VALUES ?',
      [paths.map((p) => [obs.id, p, keterangan || null])]);
    const [rows] = await db.query(
      'SELECT id, observation_id, path_foto, keterangan FROM observation_photos WHERE observation_id = ? ORDER BY id', [obs.id]);
    return ok(res, rows, 'Foto berhasil diunggah', 201);
  } catch (err) { cleanup(); next(err); }
};

// GET /api/photos?search=&page=&limit= (Observer: miliknya, Admin: seluruhnya)
exports.listAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPaging(req);
    const where = [];
    const params = [];
    if (req.user.role !== 'admin') { where.push('o.user_id = ?'); params.push(req.user.id); }
    if (str(req.query.search)) {
      where.push('(p.keterangan LIKE ? OR s.nama_lokal LIKE ? OR s.nama_ilmiah LIKE ?)');
      const q = like(req.query.search);
      params.push(q, q, q);
    }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const FROM = `FROM observation_photos p JOIN observations o ON o.id = p.observation_id JOIN species s ON s.id = o.species_id`;
    const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total ${FROM} ${w}`, params);
    const [rows] = await db.query(
      `SELECT p.id, p.observation_id, p.path_foto, p.keterangan, s.nama_lokal, s.nama_ilmiah, o.tanggal
       ${FROM} ${w} ORDER BY p.id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]);
    return ok(res, rows, 'Berhasil', 200, buildMeta(page, limit, total));
  } catch (err) { next(err); }
};

const getPhoto = async (id) => {
  const [rows] = id ? await db.query(
    `SELECT p.id, p.observation_id, p.path_foto, p.keterangan, o.user_id, o.status_validasi
     FROM observation_photos p JOIN observations o ON o.id = p.observation_id WHERE p.id = ?`, [id]) : [[]];
  return rows[0];
};

// PUT /api/photos/:id (Observer pemilik) body: { keterangan }
exports.update = async (req, res, next) => {
  try {
    const photo = await getPhoto(toId(req.params.id));
    if (!photo) return fail(res, 404, 'Foto tidak ditemukan');
    if (photo.user_id !== req.user.id) return fail(res, 403, 'Anda tidak berhak mengubah foto ini');
    if (photo.status_validasi === 'valid') return fail(res, 403, 'Foto pada observasi yang sudah valid tidak dapat diubah');
    const keterangan = str((req.body || {}).keterangan);
    if (keterangan.length > 255) return fail(res, 400, 'Keterangan maksimal 255 karakter');
    await db.query('UPDATE observation_photos SET keterangan = ? WHERE id = ?', [keterangan || null, photo.id]);
    return ok(res, { id: photo.id, observation_id: photo.observation_id, path_foto: photo.path_foto, keterangan: keterangan || null },
      'Keterangan foto diperbarui');
  } catch (err) { next(err); }
};

// DELETE /api/photos/:id (Observer pemilik yang belum valid, atau Admin)
exports.remove = async (req, res, next) => {
  try {
    const photo = await getPhoto(toId(req.params.id));
    if (!photo) return fail(res, 404, 'Foto tidak ditemukan');
    if (req.user.role !== 'admin') {
      if (photo.user_id !== req.user.id) return fail(res, 403, 'Anda tidak berhak menghapus foto ini');
      if (photo.status_validasi === 'valid') return fail(res, 403, 'Foto pada observasi yang sudah valid tidak dapat dihapus');
    }
    await db.query('DELETE FROM observation_photos WHERE id = ?', [photo.id]);
    removeFile(photo.path_foto);
    return ok(res, null, 'Foto berhasil dihapus');
  } catch (err) { next(err); }
};
