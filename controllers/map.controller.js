const db = require('../config/db');
const { ok } = require('../utils/response');
const { str } = require('../utils/validators');

// GET /api/map/points?category_id=&species_id=
// Semua pengguna melihat observasi valid; Observer juga melihat observasi miliknya yang belum valid.
exports.points = async (req, res, next) => {
  try {
    const where = [];
    const params = [];
    if (req.user.role === 'admin') where.push("o.status_validasi = 'valid'");
    else { where.push("(o.status_validasi = 'valid' OR o.user_id = ?)"); params.push(req.user.id); }
    if (str(req.query.category_id)) { where.push('s.category_id = ?'); params.push(Number(req.query.category_id)); }
    if (str(req.query.species_id)) { where.push('o.species_id = ?'); params.push(Number(req.query.species_id)); }
    const [rows] = await db.query(
      `SELECT o.id AS observation_id, o.tanggal, o.jumlah_individu, o.status_validasi,
         s.id AS species_id, s.nama_lokal, s.nama_ilmiah, c.id AS category_id, c.nama_kategori,
         l.id AS location_id, l.nama_lokasi, l.latitude, l.longitude
       FROM observations o
         JOIN species s ON s.id = o.species_id
         JOIN categories c ON c.id = s.category_id
         JOIN locations l ON l.id = o.location_id
       WHERE ${where.join(' AND ')} ORDER BY o.tanggal DESC, o.id DESC`, params);
    return ok(res, rows);
  } catch (err) { next(err); }
};
