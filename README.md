# Kulkul Bali — Arsip Suara Kulkul Desa Adat

Aplikasi Next.js (App Router, TypeScript, Tailwind v4) untuk situs publik dan
panel admin dataset rekaman suara kulkul dari desa-desa adat di Bali, lengkap
dengan dokumen awig-awig per desa.

## Struktur data

- `storage/datasets/<Kabupaten>/<Desa>/<Bulus|Ngayah|Seda>/*.wav` — berkas
  audio asli, **sumber kebenaran**. Tidak pernah ditulis ulang atau dikonversi
  oleh aplikasi ini kecuali lewat fitur rekam baru di panel admin (yang
  menyimpan berkas baru, tidak mengubah yang sudah ada).
- `storage/awig-awig/<slug-kabupaten>/<slug-desa>.pdf` — dokumen awig-awig per
  desa.
- Database MySQL (`kulkul_bali`) hanya menyimpan **metadata** (nama, ukuran,
  path relatif, tanggal) yang disinkronkan dari folder `storage/datasets` di
  atas. Database bisa dibangun ulang kapan saja dari folder tanpa kehilangan
  data audio.

## Menjalankan secara lokal

1. **Jalankan MySQL.** Proyek ini memakai MySQL/MariaDB dari XAMPP yang sudah
   terpasang di komputer ini (root tanpa password, port 3306). Jika belum
   aktif, jalankan:

   ```
   C:\xampp\mysql_start.bat
   ```

2. **Install dependencies** (sekali saja, atau setelah `package.json` berubah):

   ```bash
   npm install
   ```

3. **Siapkan skema database** (sekali saja, aman dijalankan ulang):

   ```bash
   mysql -h 127.0.0.1 -u root kulkul_bali < db/schema.sql
   ```

   (Buat database dulu kalau belum ada: `CREATE DATABASE kulkul_bali;`)

4. **Sinkronkan database dengan folder `storage/datasets`:**

   ```bash
   npm run sync
   ```

   Jalankan ini lagi setiap kali ada berkas `.wav` yang ditambah/dipindah
   manual di luar panel admin.

5. **Jalankan server dev:**

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000).

## Panel admin

Buka `/admin/login`. Kata sandi default ada di `.env` (`ADMIN_PASSWORD`) —
**ganti sebelum dipakai di luar komputer lokal**. Dari panel admin bisa:

- Tambah/hapus kabupaten & desa (otomatis membuat folder `Bulus/Ngayah/Seda`).
- Unggah/hapus PDF awig-awig per desa.
- Merekam suara baru langsung lewat mikrofon (dikonversi ke WAV 44.1kHz mono
  lewat FFmpeg, path biner diatur di `.env` → `FFMPEG_PATH`).
- Melihat & menghapus rekaman, serta mengunduh seluruh dataset sebagai ZIP.

## Variabel environment (`.env`)

| Variabel          | Keterangan                                             |
| ------------------ | ------------------------------------------------------- |
| `DATABASE_URL`      | Koneksi MySQL, format `mysql://user:pass@host:port/db` |
| `ADMIN_PASSWORD`    | Kata sandi panel admin                                 |
| `SESSION_SECRET`    | Kunci rahasia untuk menandatangani sesi login (JWT)     |
| `FFMPEG_PATH`       | Path ke `ffmpeg.exe` untuk fitur rekam                  |

## Arsip kode lama

Kode PHP statis sebelumnya (`api.php`, `auth.php`, `login.php`, `logout.php`,
`save.php`) diarsipkan di `_archive_legacy_php/` sebagai referensi dan tidak
lagi dijalankan.
