const db = require('../config/db');
const { ok, fail } = require('../utils/response');

// GET /api/users/me
exports.me = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, nama, email, role, foto_profil FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return fail(res, 404, 'Pengguna tidak ditemukan');
    return ok(res, rows[0]);
  } catch (err) { next(err); }
};
