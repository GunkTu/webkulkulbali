-- Skema database Dataset Kulkul Bali
-- Database ini hanya menyimpan METADATA. File audio (.wav) dan PDF awig-awig
-- tetap tersimpan asli di folder storage/, tidak pernah diubah isinya.

CREATE TABLE IF NOT EXISTS kabupaten (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  deskripsi TEXT NULL,
  urutan INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS desa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kabupaten_id INT NOT NULL,
  slug VARCHAR(120) NOT NULL,
  nama VARCHAR(150) NOT NULL,
  deskripsi TEXT NULL,
  awig_awig_path VARCHAR(500) NULL,
  awig_awig_nama_asli VARCHAR(255) NULL,
  awig_awig_ukuran INT NULL,
  awig_awig_uploaded_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_desa_kabupaten_slug (kabupaten_id, slug),
  CONSTRAINT fk_desa_kabupaten FOREIGN KEY (kabupaten_id) REFERENCES kabupaten(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jenis_suara (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  deskripsi TEXT NULL,
  urutan INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rekaman (
  id INT AUTO_INCREMENT PRIMARY KEY,
  desa_id INT NOT NULL,
  jenis_suara_id INT NOT NULL,
  nama_file VARCHAR(255) NOT NULL,
  relative_path VARCHAR(500) NOT NULL UNIQUE,
  perangkat VARCHAR(50) NOT NULL,
  index_urutan INT NOT NULL,
  ukuran_bytes INT NOT NULL,
  dimodifikasi_pada DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rekaman_desa FOREIGN KEY (desa_id) REFERENCES desa(id) ON DELETE CASCADE,
  CONSTRAINT fk_rekaman_jenis FOREIGN KEY (jenis_suara_id) REFERENCES jenis_suara(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO jenis_suara (slug, nama, deskripsi, urutan) VALUES
  ('ngayah', 'Ngayah', 'Pola pukulan kulkul yang digunakan desa adat untuk memanggil warga melaksanakan ngayah (kerja bersama/gotong royong) di pura atau banjar.', 1),
  ('seda', 'Seda', 'Pola pukulan kulkul sebagai tanda duka, dibunyikan ketika ada warga yang meninggal dunia (pangenter pati).', 2),
  ('bulus', 'Bulus', 'Pola pukulan kulkul khas yang menjadi penanda situasi atau kegiatan tertentu sesuai tradisi desa adat setempat.', 3)
ON DUPLICATE KEY UPDATE nama = VALUES(nama);
