const jwt = require('jsonwebtoken');
const { fail } = require('../utils/response');

// Memverifikasi header Authorization: Bearer <access_token>
function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return fail(res, 401, 'Token tidak ditemukan');
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token kedaluwarsa' : 'Token tidak valid';
    return fail(res, 401, msg);
  }
}

// Membatasi akses berdasarkan peran, contoh: requireRole('admin')
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return fail(res, 403, 'Anda tidak berhak mengakses fitur ini');
  }
  next();
};

module.exports = { verifyToken, requireRole };
