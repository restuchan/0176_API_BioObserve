const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const STATUS_KONSERVASI = ['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX', 'DD', 'NE'];
const CUACA = ['Cerah', 'Berawan', 'Mendung', 'Hujan', 'Berkabut'];

const str = (v) => String(v === undefined || v === null ? '' : v).trim();

// Registrasi (AUTH)
function validateRegister({ nama, email, password, confirm_password }) {
  const errors = {};
  if (!str(nama)) errors.nama = 'Nama wajib diisi';
  if (!str(email)) errors.email = 'Email wajib diisi';
  else if (!EMAIL_REGEX.test(str(email))) errors.email = 'Format email tidak valid';
  if (!password) errors.password = 'Password wajib diisi';
  else if (String(password).length < 8) errors.password = 'Password minimal 8 karakter';
  if (confirm_password !== undefined && confirm_password !== password) {
    errors.confirm_password = 'Konfirmasi password tidak sama';
  }
  return errors;
}

// Tanggal berformat YYYY-MM-DD yang valid
function isValidDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// Tanggal hari ini menurut waktu server (YYYY-MM-DD)
const todayLocal = () => new Date().toLocaleDateString('en-CA');

function validateCategory(b) {
  const e = {};
  const n = str(b.nama_kategori);
  if (!n) e.nama_kategori = 'Nama kategori wajib diisi';
  else if (n.length > 100) e.nama_kategori = 'Nama kategori maksimal 100 karakter';
  return e;
}

function validateSpecies(b) {
  const e = {};
  if (!str(b.category_id) || !Number.isInteger(Number(b.category_id)) || Number(b.category_id) < 1) {
    e.category_id = 'Kategori wajib dipilih';
  }
  if (!str(b.nama_lokal)) e.nama_lokal = 'Nama lokal wajib diisi';
  else if (str(b.nama_lokal).length > 150) e.nama_lokal = 'Nama lokal maksimal 150 karakter';
  if (!str(b.nama_ilmiah)) e.nama_ilmiah = 'Nama ilmiah wajib diisi';
  else if (str(b.nama_ilmiah).length > 150) e.nama_ilmiah = 'Nama ilmiah maksimal 150 karakter';
  if (str(b.famili).length > 100) e.famili = 'Famili maksimal 100 karakter';
  if (str(b.status_konservasi) && !STATUS_KONSERVASI.includes(str(b.status_konservasi))) {
    e.status_konservasi = `Status konservasi harus salah satu dari: ${STATUS_KONSERVASI.join(', ')}`;
  }
  return e;
}

function validateLocation(b) {
  const e = {};
  const lat = Number(b.latitude);
  const lng = Number(b.longitude);
  if (!str(b.nama_lokasi)) e.nama_lokasi = 'Nama lokasi wajib diisi';
  else if (str(b.nama_lokasi).length > 150) e.nama_lokasi = 'Nama lokasi maksimal 150 karakter';
  if (b.latitude === undefined || str(b.latitude) === '' || Number.isNaN(lat) || lat < -90 || lat > 90) {
    e.latitude = 'Latitude harus berupa angka antara -90 dan 90';
  }
  if (b.longitude === undefined || str(b.longitude) === '' || Number.isNaN(lng) || lng < -180 || lng > 180) {
    e.longitude = 'Longitude harus berupa angka antara -180 dan 180';
  }
  if (str(b.tipe_habitat).length > 100) e.tipe_habitat = 'Tipe habitat maksimal 100 karakter';
  return e;
}

function validateObservation(b) {
  const e = {};
  if (!Number.isInteger(Number(b.species_id)) || Number(b.species_id) < 1 || str(b.species_id) === '') {
    e.species_id = 'Spesies wajib dipilih';
  }
  if (!Number.isInteger(Number(b.location_id)) || Number(b.location_id) < 1 || str(b.location_id) === '') {
    e.location_id = 'Lokasi wajib dipilih';
  }
  if (!str(b.tanggal)) e.tanggal = 'Tanggal wajib diisi';
  else if (!isValidDate(str(b.tanggal))) e.tanggal = 'Format tanggal harus YYYY-MM-DD';
  else if (str(b.tanggal) > todayLocal()) e.tanggal = 'Tanggal tidak boleh melewati hari ini';
  const jml = Number(b.jumlah_individu);
  if (str(b.jumlah_individu) === '' || !Number.isInteger(jml) || jml < 1) {
    e.jumlah_individu = 'Jumlah individu harus bilangan bulat minimal 1';
  }
  if (str(b.cuaca) && !CUACA.includes(str(b.cuaca))) {
    e.cuaca = `Cuaca harus salah satu dari: ${CUACA.join(', ')}`;
  }
  if (str(b.catatan).length > 1000) e.catatan = 'Catatan maksimal 1000 karakter';
  return e;
}

module.exports = {
  EMAIL_REGEX, STATUS_KONSERVASI, CUACA, str,
  validateRegister, validateCategory, validateSpecies, validateLocation, validateObservation, isValidDate
};
