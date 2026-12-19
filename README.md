# BioObserve API

REST API untuk aplikasi **BioObserve** (pencatatan dan pemantauan keanekaragaman hayati).

- **Nama:** Restu Chandra Fitrianto
- **NIM:** 20240140176 (Kelas D)
- **Mata kuliah:** Pengembangan Aplikasi Mobile 2026
- **Repository Mobile:** 0176_BioObserve

## 1. Teknologi
Node.js, Express, MySQL (`mysql2`), JWT (`jsonwebtoken`), `bcryptjs`, `dotenv`.

## 2. Cara Menjalankan
1. Pasang Node.js (LTS) dan MySQL (misalnya melalui XAMPP).
2. `npm install`
3. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DB_USER`, `DB_PASSWORD`, dan isi `JWT_ACCESS_SECRET` dengan string acak.
4. Impor basis data: jalankan `database/schema.sql`, kemudian `database/seed.sql` (lewat phpMyAdmin atau `mysql -u root < database/schema.sql`).
5. `npm start` (atau `npm run dev`). Server berjalan di `http://localhost:3000`.

Akun Admin awal dari seeder: `admin@bioobserve.com` / `Admin12345` (ganti setelah login pertama).
Dari emulator Android, alamat server komputer adalah `http://10.0.2.2:3000`.

## 3. Endpoint yang Sudah Tersedia
| Metode | Endpoint | Fungsi | Akses |
|--------|----------|--------|-------|
| GET | `/api/health` | Cek server dan koneksi basis data | Publik |
| POST | `/api/auth/register` | Registrasi akun Observer | Publik |
| POST | `/api/auth/login` | Login, mengembalikan access dan refresh token | Publik |
| POST | `/api/auth/refresh` | Meminta access token baru | Publik (refresh token) |
| POST | `/api/auth/logout` | Logout, hapus refresh token | Login |
| GET | `/api/users/me` | Profil pengguna saat ini | Login |

Format respons: `{ "success": true/false, "message": "...", "data": ... }`.

## 4. Status Fitur
| No | Fitur | Status |
|----|-------|--------|
| 1 | Setup proyek, koneksi MySQL, skema 7 tabel | Selesai |
| 2 | Autentikasi (register, login, JWT, refresh token, logout) | Selesai |
| 3 | Otorisasi berbasis peran (middleware `requireRole`) | Selesai (belum dipakai pada route) |
| 4 | Profil pengguna (`/users/me`) | Selesai (baca) |
| 5 | Kategori (CRUDS) | Belum dikerjakan |
| 6 | Spesies (CRUDS) | Belum dikerjakan |
| 7 | Lokasi (CRUDS) | Belum dikerjakan |
| 8 | Observasi (CRUDS) dan validasi Admin | Belum dikerjakan |
| 9 | Foto observasi (upload multipart) | Belum dikerjakan |
| 10 | Peta sebaran dan laporan | Belum dikerjakan |

## 5. Struktur Proyek
```
database/      schema.sql, seed.sql
config/        koneksi MySQL
controllers/   logika bisnis
middleware/    verifyToken, requireRole, error handler
routes/        definisi endpoint
utils/         format respons, validator
uploads/       berkas foto (tidak di-commit)
app.js         konfigurasi Express
server.js      entry point
```

## 6. Progress Mingguan (Weekly Progress)

### Minggu 1 (6 Desember 2026 - 12 Desember 2026)
- **Inisialisasi Proyek** (`hash`): Setup Node.js + Express, `.gitignore`, dan `.env.example`.
- **Basis Data** (`hash`, `hash`): Skema MySQL 7 tabel sesuai ERD (`schema.sql`) dan data awal Admin serta kategori (`seed.sql`).
- **Fondasi Kode** (`hash`, `hash`, `hash`, `hash`): Koneksi MySQL, helper format respons dan validator, middleware JWT dan peran, serta error handler.
- **Autentikasi** (`hash`, `hash`): Register (bcrypt), login (access token + refresh token), refresh token, dan logout.
- **Profil dan Server** (`hash`, `hash`, `hash`): Endpoint `GET /api/users/me`, `GET /api/health`, serta entry point Express.
