const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const UPLOAD_DIR = path.join(ROOT, 'uploads');

// Menghapus berkas pada folder uploads (aman terhadap path di luar uploads)
function removeFile(relPath) {
  if (!relPath) return;
  const abs = path.join(ROOT, relPath);
  if (!abs.startsWith(UPLOAD_DIR)) return;
  fs.unlink(abs, () => {});
}

// Jalur relatif yang disimpan di basis data, contoh: uploads/species/xxx.png
const savedPath = (file, sub) => (file ? `uploads/${sub}/${file.filename}` : null);

module.exports = { removeFile, savedPath };
