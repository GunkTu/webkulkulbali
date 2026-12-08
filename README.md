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

## Deploy ke server (homelab + Nginx)

Repo ini **tidak menyertakan** `.env` dan folder `storage/` (dataset WAV/PDF,
~100MB+) — keduanya di-`.gitignore` karena berisi rahasia dan data biner
besar. Keduanya harus disiapkan manual di server.

### Instalasi awal di server (sekali saja)

```bash
# Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Git, FFmpeg (untuk konversi rekaman), MariaDB, Nginx
sudo apt install -y git ffmpeg mariadb-server nginx

# PM2 — menjalankan Next.js terus-menerus & auto-restart
sudo npm install -g pm2
```

Siapkan database:

```sql
CREATE DATABASE kulkul_bali;
CREATE USER 'kulkul_app'@'localhost' IDENTIFIED BY 'PASSWORD_KUAT';
GRANT ALL PRIVILEGES ON kulkul_bali.* TO 'kulkul_app'@'localhost';
FLUSH PRIVILEGES;
```

### Clone & setup pertama kali

```bash
cd /var/www
git clone https://github.com/GunkTu/webkulkulbali.git kulkul
cd kulkul
```

Pindahkan dataset dari komputer lokal ke server (sekali di awal, lalu setiap
kali ada data baru):

```bash
# dijalankan dari PC lokal
rsync -avz "d:/WEB/Kulkul/storage/" user@homelab:/var/www/kulkul/storage/
```

Buat `.env` baru langsung di server (jangan disalin dari lokal — ganti semua
nilai rahasianya):

```bash
DATABASE_URL="mysql://kulkul_app:PASSWORD_KUAT@127.0.0.1:3306/kulkul_bali"
ADMIN_PASSWORD="ganti-password-baru-yang-kuat"
SESSION_SECRET="<hasil: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\">"
FFMPEG_PATH="ffmpeg"
```

Build & jalankan:

```bash
npm ci
npm run build
mysql -u root -p kulkul_bali < db/schema.sql
npm run sync
pm2 start npm --name kulkul -- start
pm2 save
pm2 startup
```

### Nginx reverse proxy

`/etc/nginx/sites-available/kulkul`:

```nginx
server {
    listen 80;
    server_name kulkul.rumahmu.id;

    client_max_body_size 50m;  # rekaman audio bisa beberapa MB

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/kulkul /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d kulkul.rumahmu.id
```

HTTPS wajib: browser menolak `getUserMedia()` (akses mikrofon) di domain
publik tanpa HTTPS, sehingga tanpa SSL fitur rekam di `/admin/rekam` tidak
akan berfungsi.

### Update ke versi terbaru

Kode (lewat git):

```bash
cd /var/www/kulkul
git pull origin main
npm ci              # hanya jika package.json berubah
npm run build
pm2 restart kulkul
```

Dataset audio/PDF baru (lewat rsync, terpisah dari git):

```bash
rsync -avz "d:/WEB/Kulkul/storage/" user@homelab:/var/www/kulkul/storage/
npm run sync
```

## Arsip kode lama

Kode PHP statis sebelumnya (`api.php`, `auth.php`, `login.php`, `logout.php`,
`save.php`) diarsipkan di `_archive_legacy_php/` sebagai referensi dan tidak
lagi dijalankan.
