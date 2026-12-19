const { fail } = require('../utils/response');

const notFound = (req, res) => fail(res, 404, 'Endpoint tidak ditemukan');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err);
  return fail(res, 500, 'Terjadi kesalahan pada server');
};

module.exports = { notFound, errorHandler };
