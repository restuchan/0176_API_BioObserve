const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..', 'uploads');

function makeUpload(subdir, maxMB) {
  const dir = path.join(ROOT, subdir);
  fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const ext = file.mimetype === 'image/png' ? '.png' : '.jpg';
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    }
  });

  const fileFilter = (req, file, cb) => {
    if (['image/jpeg', 'image/png'].includes(file.mimetype)) return cb(null, true);
    const err = new Error('Berkas harus berformat JPEG atau PNG');
    err.status = 400;
    return cb(err);
  };

  return multer({ storage, fileFilter, limits: { fileSize: maxMB * 1024 * 1024 } });
}

module.exports = {
  profile: makeUpload('profiles', 2),
  species: makeUpload('species', 2),
  observation: makeUpload('observations', 5)
};
