export interface Kabupaten {
  id: number;
  slug: string;
  nama: string;
  deskripsi: string | null;
  urutan: number;
  created_at: Date;
  updated_at: Date;
}

export interface Desa {
  id: number;
  kabupaten_id: number;
  slug: string;
  nama: string;
  deskripsi: string | null;
  awig_awig_path: string | null;
  awig_awig_nama_asli: string | null;
  awig_awig_ukuran: number | null;
  awig_awig_uploaded_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface JenisSuara {
  id: number;
  slug: string;
  nama: string;
  deskripsi: string | null;
  urutan: number;
}

export interface Rekaman {
  id: number;
  desa_id: number;
  jenis_suara_id: number;
  nama_file: string;
  relative_path: string;
  perangkat: string;
  index_urutan: number;
  ukuran_bytes: number;
  dimodifikasi_pada: Date;
  created_at: Date;
}

export interface DesaWithKabupaten extends Desa {
  kabupaten_nama: string;
  kabupaten_slug: string;
}

export interface KabupatenWithCount extends Kabupaten {
  jumlah_desa: number;
  jumlah_rekaman: number;
}
