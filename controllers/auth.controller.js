const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { ok, fail } = require('../utils/response');
const { validateRegister } = require('../utils/validators');

const signAccessToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m'
  });

const publicUser = (u) => ({
  id: u.id, nama: u.nama, email: u.email, role: u.role, foto_profil: u.foto_profil
});

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = validateRegister(body);
    if (Object.keys(errors).length) return fail(res, 400, 'Validasi gagal', errors);

    const nama = body.nama.trim();
    const email = body.email.trim().toLowerCase();

    const [exist] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exist.length) return fail(res, 409, 'Email sudah terdaftar', { email: 'Email sudah terdaftar' });

    const hash = await bcrypt.hash(body.password, 10);
    // Peran selalu observer pada registrasi (admin dibuat lewat seeder)
    const [result] = await db.query(
      "INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, 'observer')",
      [nama, email, hash]
    );
    return ok(res, { id: result.insertId, nama, email, role: 'observer' }, 'Registrasi berhasil', 201);
  } catch (err) { next(err); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!email || !password) return fail(res, 400, 'Email dan password wajib diisi');

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    // Pesan sama untuk email salah maupun password salah
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return fail(res, 401, 'Email atau password salah');
    }

    const days = Number(process.env.REFRESH_TOKEN_DAYS) || 7;
    const refreshToken = crypto.randomBytes(48).toString('hex');
    await db.query(
      'INSERT INTO refresh_tokens (user_id, token, expired_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
      [user.id, refreshToken, days]
    );

    return ok(res, {
      access_token: signAccessToken(user),
      refresh_token: refreshToken,
      user: publicUser(user)
    }, 'Login berhasil');
  } catch (err) { next(err); }
};

// POST /api/auth/refresh
exports.refresh = async (req, res, next) => {
  try {
    const token = String((req.body || {}).refresh_token || '');
    if (!token) return fail(res, 400, 'refresh_token wajib diisi');

    const [rows] = await db.query(
      `SELECT u.* FROM refresh_tokens rt JOIN users u ON u.id = rt.user_id
       WHERE rt.token = ? AND rt.expired_at > NOW()`,
      [token]
    );
    if (!rows.length) return fail(res, 401, 'Refresh token tidak valid atau kedaluwarsa');

    return ok(res, { access_token: signAccessToken(rows[0]) }, 'Token diperbarui');
  } catch (err) { next(err); }
};

// POST /api/auth/logout  (perlu access token)
exports.logout = async (req, res, next) => {
  try {
    const token = String((req.body || {}).refresh_token || '');
    if (token) {
      await db.query('DELETE FROM refresh_tokens WHERE token = ? AND user_id = ?', [token, req.user.id]);
    }
    return ok(res, null, 'Logout berhasil');
  } catch (err) { next(err); }
};
