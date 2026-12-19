-- BioObserve: skema basis data (MySQL 8.x), sesuai ERD pada SRS
CREATE DATABASE IF NOT EXISTS bioobserve_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bioobserve_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','observer') NOT NULL DEFAULT 'observer',
  foto_profil VARCHAR(255) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  expired_at DATETIME NOT NULL,
  CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_kategori VARCHAR(100) NOT NULL UNIQUE,
  deskripsi TEXT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS species (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  nama_lokal VARCHAR(150) NOT NULL,
  nama_ilmiah VARCHAR(150) NOT NULL UNIQUE,
  famili VARCHAR(100) NULL,
  status_konservasi ENUM('LC','NT','VU','EN','CR','EW','EX','DD','NE') NOT NULL DEFAULT 'NE',
  deskripsi TEXT NULL,
  foto_referensi VARCHAR(255) NULL,
  CONSTRAINT fk_species_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS locations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_lokasi VARCHAR(150) NOT NULL,
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  tipe_habitat VARCHAR(100) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS observations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  species_id INT NOT NULL,
  location_id INT NOT NULL,
  tanggal DATE NOT NULL,
  jumlah_individu INT NOT NULL DEFAULT 1,
  cuaca VARCHAR(50) NULL,
  catatan TEXT NULL,
  status_validasi ENUM('menunggu','valid','ditolak') NOT NULL DEFAULT 'menunggu',
  catatan_validasi TEXT NULL,
  CONSTRAINT chk_obs_jumlah CHECK (jumlah_individu >= 1),
  CONSTRAINT fk_obs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_obs_species FOREIGN KEY (species_id) REFERENCES species(id) ON DELETE RESTRICT,
  CONSTRAINT fk_obs_location FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS observation_photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  observation_id INT NOT NULL,
  path_foto VARCHAR(255) NOT NULL,
  keterangan VARCHAR(255) NULL,
  CONSTRAINT fk_photo_obs FOREIGN KEY (observation_id) REFERENCES observations(id) ON DELETE CASCADE
) ENGINE=InnoDB;
