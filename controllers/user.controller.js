const db = require('../config/db');
const { ok, fail } = require('../utils/response');
const { str } = require('../utils/validators');
const { toId, like } = require('../utils/params');
const { getPaging, buildMeta } = require('../utils/pagination');
const { removeFile, savedPath } = require('../utils/files');

const PUBLIC = 'id, nama, email, role, foto_profil';

// GET /api/users/me
exports.me = async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT ${PUBLIC} FROM users WHERE id = ?`, [req.user.id]);
    if (!rows.length) return fail(res, 404, 'Pengguna tidak ditemukan');
    return ok(res, rows[0]);
  } catch (err) { next(err); }
};

// PUT /api/users/me (multipart: nama, foto_profil)
exports.updateMe = async (req, res, next) => {
  const photo = savedPath(req.file, 'profiles');
  try {
    const nama = str((req.body || {}).nama);
    if (!nama) { removeFile(photo); return fail(res, 400, 'Validasi gagal', { nama: 'Nama wajib diisi' }); }
    if (nama.length > 100) { removeFile(photo); return fail(res, 400, 'Validasi gagal', { nama: 'Nama maksimal 100 karakter' }); }
    const [old] = await db.query('SELECT foto_profil FROM users WHERE id = ?', [req.user.id]);
    if (!old.length) { removeFile(photo); return fail(res, 404, 'Pengguna tidak ditemukan'); }
    await db.query('UPDATE users SET nama = ?, foto_profil = ? WHERE id = ?', [nama, photo || old[0].foto_profil, req.user.id]);
    if (photo) removeFile(old[0].foto_profil);
    const [rows] = await db.query(`SELECT ${PUBLIC} FROM users WHERE id = ?`, [req.user.id]);
    return ok(res, rows[0], 'Profil berhasil diperbarui');
  } catch (err) { removeFile(photo); next(err); }
};

// GET /api/users?search=&page=&limit= (Admin)
exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPaging(req);
    const q = like(req.query.search);
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM users WHERE nama LIKE ? OR email LIKE ?', [q, q]);
    const [rows] = await db.query(
      `SELECT ${PUBLIC}, (SELECT COUNT(*) FROM observations o WHERE o.user_id = users.id) AS jumlah_observasi
       FROM users WHERE nama LIKE ? OR email LIKE ? ORDER BY nama LIMIT ? OFFSET ?`, [q, q, limit, offset]);
    return ok(res, rows, 'Berhasil', 200, buildMeta(page, limit, total));
  } catch (err) { next(err); }
};

// PUT /api/users/:id/role (Admin) body: { role: 'admin' | 'observer' }
exports.setRole = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const role = str((req.body || {}).role);
    if (!['admin', 'observer'].includes(role)) return fail(res, 400, 'Validasi gagal', { role: "Peran harus 'admin' atau 'observer'" });
    const [exist] = id ? await db.query('SELECT id FROM users WHERE id = ?', [id]) : [[]];
    if (!exist.length) return fail(res, 404, 'Pengguna tidak ditemukan');
    if (id === req.user.id) return fail(res, 403, 'Anda tidak dapat mengubah peran akun sendiri');
    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    const [rows] = await db.query(`SELECT ${PUBLIC} FROM users WHERE id = ?`, [id]);
    return ok(res, rows[0], 'Peran pengguna diperbarui');
  } catch (err) { next(err); }
};

// DELETE /api/users/:id (Admin)
exports.remove = async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const [exist] = id ? await db.query('SELECT foto_profil FROM users WHERE id = ?', [id]) : [[]];
    if (!exist.length) return fail(res, 404, 'Pengguna tidak ditemukan');
    if (id === req.user.id) return fail(res, 403, 'Anda tidak dapat menghapus akun sendiri');
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM observations WHERE user_id = ?', [id]);
    if (n > 0) return fail(res, 409, 'Pengguna tidak dapat dihapus karena sudah memiliki observasi');
    await db.query('DELETE FROM users WHERE id = ?', [id]); // refresh token ikut terhapus (CASCADE)
    removeFile(exist[0].foto_profil);
    return ok(res, null, 'Pengguna berhasil dihapus');
  } catch (err) { next(err); }
};
