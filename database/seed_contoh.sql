-- Data contoh OPSIONAL untuk pengembangan dan demo (jalankan setelah seed.sql).
-- Koordinat bersifat perkiraan; ganti dengan data Anda sendiri.
USE bioobserve_db;

INSERT INTO species (category_id, nama_lokal, nama_ilmiah, famili, status_konservasi, deskripsi)
SELECT c.id, v.nama_lokal, v.nama_ilmiah, v.famili, v.status, v.deskripsi
FROM (
  SELECT 'Burung' AS kat, 'Elang Jawa' AS nama_lokal, 'Nisaetus bartelsi' AS nama_ilmiah, 'Accipitridae' AS famili, 'EN' AS status, 'Burung pemangsa endemik Pulau Jawa.' AS deskripsi
  UNION ALL SELECT 'Burung', 'Jalak Bali', 'Leucopsar rothschildi', 'Sturnidae', 'CR', 'Burung endemik Bali berbulu putih.'
  UNION ALL SELECT 'Mamalia', 'Harimau Sumatera', 'Panthera tigris sumatrae', 'Felidae', 'CR', 'Subspesies harimau yang hanya ada di Pulau Sumatera.'
  UNION ALL SELECT 'Mamalia', 'Orangutan Kalimantan', 'Pongo pygmaeus', 'Hominidae', 'CR', 'Kera besar yang hidup di hutan Kalimantan.'
  UNION ALL SELECT 'Reptil', 'Komodo', 'Varanus komodoensis', 'Varanidae', 'EN', 'Kadal terbesar di dunia.'
) v JOIN categories c ON c.nama_kategori = v.kat
ON DUPLICATE KEY UPDATE nama_lokal = VALUES(nama_lokal);

INSERT INTO locations (nama_lokasi, latitude, longitude, tipe_habitat)
SELECT * FROM (
  SELECT 'Taman Nasional Gunung Merapi' AS nama_lokasi, -7.5407 AS latitude, 110.4457 AS longitude, 'Hutan pegunungan' AS tipe_habitat
  UNION ALL SELECT 'Kebun Raya Bogor', -6.5971, 106.7997, 'Taman dan kebun raya'
  UNION ALL SELECT 'Taman Nasional Komodo', -8.5500, 119.4900, 'Savana dan pesisir'
) x WHERE NOT EXISTS (SELECT 1 FROM locations);
