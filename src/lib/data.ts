import { query, queryOne } from "./db";
import type {
  Desa,
  DesaWithKabupaten,
  JenisSuara,
  Kabupaten,
  KabupatenWithCount,
  Rekaman,
} from "./types";

export async function getStatistik() {
  const row = await queryOne<{
    jumlah_kabupaten: number;
    jumlah_desa: number;
    jumlah_rekaman: number;
    jumlah_awig_awig: number;
  }>(`
    SELECT
      (SELECT COUNT(*) FROM kabupaten) AS jumlah_kabupaten,
      (SELECT COUNT(*) FROM desa) AS jumlah_desa,
      (SELECT COUNT(*) FROM rekaman) AS jumlah_rekaman,
      (SELECT COUNT(*) FROM desa WHERE awig_awig_path IS NOT NULL) AS jumlah_awig_awig
  `);
  return (
    row ?? {
      jumlah_kabupaten: 0,
      jumlah_desa: 0,
      jumlah_rekaman: 0,
      jumlah_awig_awig: 0,
    }
  );
}

export async function getSemuaKabupaten(): Promise<KabupatenWithCount[]> {
  return query<KabupatenWithCount>(`
    SELECT k.*,
      COUNT(DISTINCT d.id) AS jumlah_desa,
      COUNT(r.id) AS jumlah_rekaman
    FROM kabupaten k
    LEFT JOIN desa d ON d.kabupaten_id = k.id
    LEFT JOIN rekaman r ON r.desa_id = d.id
    GROUP BY k.id
    ORDER BY k.urutan ASC, k.nama ASC
  `);
}

export async function getKabupatenBySlug(slug: string): Promise<Kabupaten | null> {
  return queryOne<Kabupaten>("SELECT * FROM kabupaten WHERE slug = ?", [slug]);
}

export async function getDesaByKabupaten(kabupatenId: number) {
  return query<Desa & { jumlah_rekaman: number }>(
    `
    SELECT d.*, COUNT(r.id) AS jumlah_rekaman
    FROM desa d
    LEFT JOIN rekaman r ON r.desa_id = d.id
    WHERE d.kabupaten_id = ?
    GROUP BY d.id
    ORDER BY d.nama ASC
  `,
    [kabupatenId],
  );
}

export async function getDesaDetail(
  kabupatenSlug: string,
  desaSlug: string,
): Promise<DesaWithKabupaten | null> {
  return queryOne<DesaWithKabupaten>(
    `
    SELECT d.*, k.nama AS kabupaten_nama, k.slug AS kabupaten_slug
    FROM desa d
    JOIN kabupaten k ON k.id = d.kabupaten_id
    WHERE k.slug = ? AND d.slug = ?
  `,
    [kabupatenSlug, desaSlug],
  );
}

export async function getSemuaJenisSuara(): Promise<JenisSuara[]> {
  return query<JenisSuara>("SELECT * FROM jenis_suara ORDER BY urutan ASC");
}

export async function getStatistikPerJenisSuara() {
  return query<JenisSuara & { jumlah_rekaman: number }>(`
    SELECT j.*, COUNT(r.id) AS jumlah_rekaman
    FROM jenis_suara j
    LEFT JOIN rekaman r ON r.jenis_suara_id = j.id
    GROUP BY j.id
    ORDER BY j.urutan ASC
  `);
}

export async function getRekamanByDesa(desaId: number) {
  return query<Rekaman & { jenis_nama: string; jenis_slug: string }>(
    `
    SELECT r.*, j.nama AS jenis_nama, j.slug AS jenis_slug
    FROM rekaman r
    JOIN jenis_suara j ON j.id = r.jenis_suara_id
    WHERE r.desa_id = ?
    ORDER BY j.urutan ASC, r.index_urutan ASC
  `,
    [desaId],
  );
}

export async function getDesaById(id: number): Promise<Desa | null> {
  return queryOne<Desa>("SELECT * FROM desa WHERE id = ?", [id]);
}

export async function getKabupatenById(id: number): Promise<Kabupaten | null> {
  return queryOne<Kabupaten>("SELECT * FROM kabupaten WHERE id = ?", [id]);
}

export async function getSemuaRekamanLengkap() {
  return query<
    Rekaman & {
      jenis_nama: string;
      desa_nama: string;
      kabupaten_nama: string;
      kabupaten_slug: string;
      desa_slug: string;
    }
  >(`
    SELECT r.*, j.nama AS jenis_nama, d.nama AS desa_nama, d.slug AS desa_slug,
      k.nama AS kabupaten_nama, k.slug AS kabupaten_slug
    FROM rekaman r
    JOIN jenis_suara j ON j.id = r.jenis_suara_id
    JOIN desa d ON d.id = r.desa_id
    JOIN kabupaten k ON k.id = d.kabupaten_id
    ORDER BY k.nama, d.nama, j.urutan, r.index_urutan
  `);
}

export async function getRekamanById(id: number) {
  return queryOne<Rekaman & { kabupaten_slug: string; desa_slug: string }>(
    `
    SELECT r.*, k.slug AS kabupaten_slug, d.slug AS desa_slug
    FROM rekaman r
    JOIN desa d ON d.id = r.desa_id
    JOIN kabupaten k ON k.id = d.kabupaten_id
    WHERE r.id = ?
  `,
    [id],
  );
}
