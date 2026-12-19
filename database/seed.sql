-- Data awal BioObserve
USE bioobserve_db;

-- Akun Admin awal. Email: admin@bioobserve.com | Password: Admin12345 (ganti setelah login pertama)
INSERT INTO users (nama, email, password, role) VALUES
  ('Administrator', 'admin@bioobserve.com', '$2b$10$syj1Wh7X0BNlgc7RgugtZugsEsuN2i2EBd5lntpbLC9hh6TjyrAYG', 'admin')
ON DUPLICATE KEY UPDATE nama = VALUES(nama);

INSERT INTO categories (nama_kategori, deskripsi) VALUES
  ('Tumbuhan', 'Makhluk hidup berklorofil seperti pohon, semak, dan anggrek'),
  ('Serangga', 'Hewan beruas dengan tiga pasang kaki seperti kupu-kupu dan kumbang'),
  ('Burung', 'Hewan bersayap dan berbulu'),
  ('Mamalia', 'Hewan menyusui'),
  ('Reptil', 'Hewan melata berdarah dingin'),
  ('Amfibi', 'Hewan yang hidup di dua alam seperti katak')
ON DUPLICATE KEY UPDATE deskripsi = VALUES(deskripsi);
