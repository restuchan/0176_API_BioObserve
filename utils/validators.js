const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

// Mengembalikan object error per kolom (kosong bila valid)
function validateRegister({ nama, email, password, confirm_password }) {
  const errors = {};
  if (!nama || !String(nama).trim()) errors.nama = 'Nama wajib diisi';
  if (!email || !String(email).trim()) errors.email = 'Email wajib diisi';
  else if (!EMAIL_REGEX.test(String(email).trim())) errors.email = 'Format email tidak valid';
  if (!password) errors.password = 'Password wajib diisi';
  else if (String(password).length < 8) errors.password = 'Password minimal 8 karakter';
  if (confirm_password !== undefined && confirm_password !== password) {
    errors.confirm_password = 'Konfirmasi password tidak sama';
  }
  return errors;
}

module.exports = { validateRegister, EMAIL_REGEX };
