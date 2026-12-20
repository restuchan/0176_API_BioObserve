# BioObserve API

REST API untuk aplikasi **BioObserve** (pencatatan dan pemantauan keanekaragaman hayati).

- **Nama:** Restu Chandra Fitrianto
- **NIM:** 20240140176 (Kelas D)
- **Mata kuliah:** Pengembangan Aplikasi Mobile 2026
- **Repository Mobile:** 0176_BioObserve

## 1. Teknologi
Node.js, Express, MySQL (`mysql2`), JWT (`jsonwebtoken`), `bcryptjs`, `multer` (unggah foto), `dotenv`.

## 2. Cara Menjalankan
1. Pasang Node.js (LTS) dan MySQL (misalnya melalui XAMPP).
2. `npm install`
3. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DB_USER`, `DB_PASSWORD`, dan isi `JWT_ACCESS_SECRET` dengan string acak.
4. Impor basis data secara berurutan: `database/schema.sql`, `database/seed.sql`, lalu (opsional) `database/seed_contoh.sql` untuk data contoh spesies dan lokasi.
5. `npm start` (atau `npm run dev`). Server berjalan di `http://localhost:3000`.

Akun Admin awal dari seeder: `admin@bioobserve.com` / `Admin12345` (ganti setelah login pertama).
Dari emulator Android, alamat server komputer adalah `http://10.0.2.2:3000`.

## 3. Konvensi API
- Awalan seluruh endpoint: `/api`. Endpoint selain registrasi, login, refresh, dan health memerlukan header `Authorization: Bearer <access_token>`.
- Format respons: `{ "success": true/false, "message": "...", "data": ..., "meta": ... }`. Kolom `meta` (`page`, `limit`, `total`, `total_pages`) hanya ada pada daftar berpaginasi (`?page=1&limit=20`).
- Kode status: 200, 201, 400 (validasi gagal), 401 (token tidak ada/kedaluwarsa), 403 (peran tidak berhak), 404, 409 (data masih dipakai/duplikat), 500.
- Foto disimpan di folder `uploads/` dan diakses melalui `http://<server>:3000/<path_foto>`, contoh `/uploads/species/xxx.png`. Format JPEG/PNG; ukuran maksimal 2 MB (profil dan spesies) atau 5 MB (foto observasi, maksimal 5 foto per observasi).

## 4. Daftar Endpoint
| Metode | Endpoint | Fungsi | Akses |
|--------|----------|--------|-------|
| GET | `/api/health` | Cek server dan koneksi basis data | Publik |
| POST | `/api/auth/register` | Registrasi akun Observer | Publik |
| POST | `/api/auth/login` | Login, mengembalikan access dan refresh token | Publik |
| POST | `/api/auth/refresh` | Meminta access token baru | Publik (refresh token) |
| POST | `/api/auth/logout` | Logout, hapus refresh token | Login |
| GET | `/api/users/me` | Profil pengguna saat ini | Login |
| PUT | `/api/users/me` | Ubah nama dan foto profil (multipart: `nama`, `foto_profil`) | Login |
| GET | `/api/users?search=` | Daftar dan cari pengguna | Admin |
| PUT | `/api/users/:id/role` | Ubah peran pengguna | Admin |
| DELETE | `/api/users/:id` | Hapus pengguna (jika belum punya observasi) | Admin |
| GET | `/api/categories?search=` | Daftar dan cari kategori | Login |
| GET | `/api/categories/:id` | Detail kategori | Login |
| POST | `/api/categories` | Tambah kategori | Admin |
| PUT | `/api/categories/:id` | Ubah kategori | Admin |
| DELETE | `/api/categories/:id` | Hapus kategori (jika tanpa spesies) | Admin |
| GET | `/api/species?search=&category_id=&status_konservasi=&page=` | Daftar, cari, filter spesies | Login |
| GET | `/api/species/:id` | Detail spesies | Login |
| POST | `/api/species` | Tambah spesies (multipart, `foto_referensi`) | Admin |
| PUT | `/api/species/:id` | Ubah spesies (multipart) | Admin |
| DELETE | `/api/species/:id` | Hapus spesies (jika belum dipakai) | Admin |
| GET | `/api/locations?search=&page=` | Daftar dan cari lokasi | Login |
| GET | `/api/locations/:id` | Detail lokasi | Login |
| POST | `/api/locations` | Tambah lokasi | Login |
| PUT | `/api/locations/:id` | Ubah lokasi | Admin |
| DELETE | `/api/locations/:id` | Hapus lokasi (jika belum dipakai) | Admin |
| GET | `/api/observations?search=&from=&to=&status=&species_id=&location_id=&order=&page=` | Daftar, cari, filter observasi (Observer: miliknya, Admin: semua) | Login |
| GET | `/api/observations/:id` | Detail observasi beserta foto | Login (pemilik/Admin) |
| POST | `/api/observations` | Catat observasi (status awal `menunggu`) | Observer |
| PUT | `/api/observations/:id` | Ubah observasi sendiri yang belum valid | Observer |
| DELETE | `/api/observations/:id` | Hapus observasi | Pemilik (belum valid) / Admin |
| PATCH | `/api/observations/:id/validation` | Validasi atau tolak observasi | Admin |
| GET | `/api/observations/:id/photos` | Foto pada satu observasi | Login (pemilik/Admin) |
| POST | `/api/observations/:id/photos` | Unggah foto (multipart, `foto[]`, `keterangan`) | Observer |
| GET | `/api/photos?search=&page=` | Galeri dan cari foto | Login |
| PUT | `/api/photos/:id` | Ubah keterangan foto | Observer |
| DELETE | `/api/photos/:id` | Hapus foto | Pemilik (belum valid) / Admin |
| GET | `/api/map/points?category_id=&species_id=` | Data marker peta sebaran | Login |
| GET | `/api/reports/summary` | Ringkasan laporan | Login |
| GET | `/api/reports/species-per-category` | Spesies per kategori | Login |
| GET | `/api/reports/observations-per-month?year=` | Observasi per bulan | Login |
| GET | `/api/reports/top-species?limit=` | Spesies paling sering ditemukan | Login |

## 5. Status Fitur
| No | Fitur | Status |
|----|-------|--------|
| 1 | Setup proyek, koneksi MySQL, skema 7 tabel | Selesai |
| 2 | Autentikasi (register, login, JWT, refresh token, logout) | Selesai |
| 3 | Otorisasi berbasis peran dan kepemilikan data | Selesai |
| 4 | Profil dan kelola pengguna | Selesai |
| 5 | Kategori (CRUDS) | Selesai |
| 6 | Spesies (CRUDS + foto referensi) | Selesai |
| 7 | Lokasi (CRUDS) | Selesai |
| 8 | Observasi (CRUDS) dan validasi Admin | Selesai |
| 9 | Foto observasi (CRUDS + unggah berkas) | Selesai |
| 10 | Peta sebaran dan laporan | Selesai |

## 6. Struktur Proyek
```
database/      schema.sql, seed.sql, seed_contoh.sql
config/        koneksi MySQL
controllers/   logika bisnis
middleware/    verifyToken, requireRole, upload, error handler
routes/        definisi endpoint
utils/         format respons, validator, paginasi, berkas
uploads/       berkas foto (tidak di-commit)
app.js         konfigurasi Express
server.js      entry point
```

## 7. Progress Mingguan (Weekly Progress)

### Minggu 1
- **Inisialisasi Proyek** (`hash`): Setup Node.js + Express, `.gitignore`, dan `.env.example`.
- **Basis Data** (`hash`, `hash`): Skema MySQL 7 tabel sesuai ERD (`schema.sql`) dan data awal Admin serta kategori (`seed.sql`).
- **Fondasi Kode** (`hash`, `hash`, `hash`, `hash`): Koneksi MySQL, helper format respons dan validator, middleware JWT dan peran, serta error handler.
- **Autentikasi** (`hash`, `hash`): Register (bcrypt), login (access token + refresh token), refresh token, dan logout.
- **Profil dan Server** (`hash`, `hash`, `hash`): Endpoint `GET /api/users/me`, `GET /api/health`, serta entry point Express.
- **Restrukturisasi** (`hash`, `hash`, `hash`, `hash`): Pemindahan isi folder `src` ke root proyek dan penyesuaian path.

### Minggu 2
- **Fondasi Fitur Data** (`hash`, `hash`, `hash`, `hash`, `hash`): Dependency multer, utilitas paginasi dan parameter, perluasan validator, respons dengan meta paginasi, serta dukungan angka desimal pada koneksi MySQL.
- **Unggah Berkas dan Error Handler** (`hash`, `hash`): Middleware upload foto JPEG/PNG dengan batas ukuran, serta penanganan error multer, duplikat, dan relasi data.
- **CRUDS Kategori, Spesies, Lokasi** (`hash`, `hash`, `hash`): Create, read, update, delete, dan search dengan validasi serta proteksi data yang masih dipakai.
- **Observasi dan Validasi Admin** (`hash`, `hash`, `hash`): CRUDS observasi berbasis kepemilikan data, alur status `menunggu`/`valid`/`ditolak`, dan foto observasi (maksimal 5 foto).
- **Peta, Laporan, dan Kelola Pengguna** (`hash`, `hash`, `hash`): Endpoint marker peta sebaran, laporan keanekaragaman hayati, ubah profil, dan kelola pengguna oleh Admin.
- **Data Contoh dan Dokumentasi** (`hash`, `hash`): Seed data contoh spesies dan lokasi serta pembaruan README.
