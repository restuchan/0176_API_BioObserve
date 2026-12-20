// Paginasi: ?page=1&limit=20 (default 20 data per halaman, maksimal 100)
function getPaging(req, defaultLimit = 20) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || defaultLimit, 1), 100);
  return { page, limit, offset: (page - 1) * limit };
}

const buildMeta = (page, limit, total) => ({
  page, limit, total, total_pages: Math.ceil(total / limit)
});

module.exports = { getPaging, buildMeta };
