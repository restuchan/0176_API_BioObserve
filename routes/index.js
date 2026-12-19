const router = require('express').Router();
const db = require('../config/db');
const { ok, fail } = require('../utils/response');

// GET /api/health : cek server dan koneksi basis data
router.get('/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    return ok(res, { status: 'ok', database: 'terhubung' }, 'BioObserve API berjalan');
  } catch (err) {
    return fail(res, 500, 'Koneksi basis data gagal');
  }
});

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));

module.exports = router;
