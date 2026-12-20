const multer = require('multer');
const { fail } = require('../utils/response');

const notFound = (req, res) => fail(res, 404, 'Endpoint tidak ditemukan');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const map = {
      LIMIT_FILE_SIZE: 'Ukuran berkas melebihi batas',
      LIMIT_FILE_COUNT: 'Jumlah berkas melebihi batas',
      LIMIT_UNEXPECTED_FILE: 'Nama field berkas tidak sesuai'
    };
    return fail(res, 400, map[err.code] || 'Unggahan berkas gagal');
  }
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'Format JSON tidak valid');
  if (err.code === 'ER_DUP_ENTRY') return fail(res, 409, 'Data sudah ada');
  if (err.code === 'ER_ROW_IS_REFERENCED_2') return fail(res, 409, 'Data masih digunakan oleh data lain');
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return fail(res, 400, 'Data terkait tidak ditemukan');
  if (err.status && err.status < 500) return fail(res, err.status, err.message);
  console.error(err);
  return fail(res, 500, 'Terjadi kesalahan pada server');
};

module.exports = { notFound, errorHandler };
