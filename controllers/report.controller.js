const db = require('../config/db');
const { ok } = require('../utils/response');

// Cakupan data laporan: Admin = observasi valid, Observer = seluruh observasi miliknya
const scope = (req) => (req.user.role === 'admin'
  ? { sql: "o.status_validasi = 'valid'", params: [] }
  : { sql: 'o.user_id = ?', params: [req.user.id] });

// GET /api/reports/summary
exports.summary = async (req, res, next) => {
  try {
    const sc = scope(req);
    const [[row]] = await db.query(
      `SELECT COUNT(DISTINCT o.species_id) AS total_spesies, COUNT(*) AS total_observasi,
         COALESCE(SUM(o.jumlah_individu), 0) AS total_individu, COUNT(DISTINCT o.location_id) AS total_lokasi
       FROM observations o WHERE ${sc.sql}`, sc.params);
    const data = { ...row };
    if (req.user.role !== 'admin') {
      const [st] = await db.query(
        'SELECT status_validasi, COUNT(*) AS jumlah FROM observations WHERE user_id = ? GROUP BY status_validasi', [req.user.id]);
      data.per_status = { menunggu: 0, valid: 0, ditolak: 0 };
      st.forEach((r) => { data.per_status[r.status_validasi] = r.jumlah; });
    }
    return ok(res, data);
  } catch (err) { next(err); }
};

// GET /api/reports/species-per-category
exports.speciesPerCategory = async (req, res, next) => {
  try {
    const sc = scope(req);
    const [rows] = await db.query(
      `SELECT c.id AS category_id, c.nama_kategori, COUNT(DISTINCT o.species_id) AS jumlah_spesies
       FROM categories c
         LEFT JOIN species s ON s.category_id = c.id
         LEFT JOIN observations o ON o.species_id = s.id AND ${sc.sql}
       GROUP BY c.id, c.nama_kategori ORDER BY c.nama_kategori`, sc.params);
    return ok(res, rows);
  } catch (err) { next(err); }
};

// GET /api/reports/observations-per-month?year=2026
exports.observationsPerMonth = async (req, res, next) => {
  try {
    const sc = scope(req);
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const [rows] = await db.query(
      `SELECT MONTH(o.tanggal) AS bulan, COUNT(*) AS jumlah_observasi, SUM(o.jumlah_individu) AS jumlah_individu
       FROM observations o WHERE YEAR(o.tanggal) = ? AND ${sc.sql} GROUP BY MONTH(o.tanggal)`, [year, ...sc.params]);
    const byMonth = {};
    rows.forEach((r) => { byMonth[r.bulan] = r; });
    const data = Array.from({ length: 12 }, (_, i) => ({
      bulan: i + 1,
      jumlah_observasi: byMonth[i + 1] ? byMonth[i + 1].jumlah_observasi : 0,
      jumlah_individu: byMonth[i + 1] ? Number(byMonth[i + 1].jumlah_individu) : 0
    }));
    return ok(res, { tahun: year, bulan: data });
  } catch (err) { next(err); }
};

// GET /api/reports/top-species?limit=10
exports.topSpecies = async (req, res, next) => {
  try {
    const sc = scope(req);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const [rows] = await db.query(
      `SELECT s.id AS species_id, s.nama_lokal, s.nama_ilmiah, COUNT(*) AS jumlah_observasi, SUM(o.jumlah_individu) AS jumlah_individu
       FROM observations o JOIN species s ON s.id = o.species_id
       WHERE ${sc.sql} GROUP BY s.id, s.nama_lokal, s.nama_ilmiah
       ORDER BY jumlah_observasi DESC, jumlah_individu DESC LIMIT ?`, [...sc.params, limit]);
    return ok(res, rows);
  } catch (err) { next(err); }
};
