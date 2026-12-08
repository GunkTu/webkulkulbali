/**
 * Sinkronisasi database dengan folder storage/datasets.
 *
 * Folder di disk adalah SUMBER KEBENARAN (source of truth) untuk file audio.
 * Script ini hanya membaca struktur folder & metadata file (nama, ukuran,
 * tanggal modifikasi) lalu menyamakan isi tabel kabupaten/desa/rekaman di
 * MySQL dengannya. Tidak ada file .wav yang pernah ditulis, dipindah, atau
 * diubah oleh script ini — murni read-only terhadap filesystem.
 *
 * Jalankan: npm run sync
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { pool, query, queryOne } from "../src/lib/db";
import { slugify, namaDariSlugFolder } from "../src/lib/slugify";

const DATASETS_DIR = path.join(process.cwd(), "storage", "datasets");

const JENIS_SUARA_VALID = new Set(["Bulus", "Ngayah", "Seda"]);

interface JenisRow {
  id: number;
  slug: string;
}

function parseNamaFile(fileName: string, prefix: string): { perangkat: string; index: number } {
  const base = fileName.replace(/\.wav$/i, "");
  const rest = base.startsWith(prefix) ? base.slice(prefix.length) : base;
  const match = rest.match(/^(.+)_(\d+)$/);
  if (match) {
    return { perangkat: match[1], index: Number(match[2]) };
  }
  return { perangkat: "UnknownDevice", index: 0 };
}

async function main() {
  console.log(`Membaca folder: ${DATASETS_DIR}`);
  if (!fs.existsSync(DATASETS_DIR)) {
    console.log("Folder storage/datasets belum ada, dibuat kosong.");
    fs.mkdirSync(DATASETS_DIR, { recursive: true });
  }

  const jenisRows = await query<JenisRow>("SELECT id, slug FROM jenis_suara");
  const jenisBySlug = new Map(jenisRows.map((j) => [j.slug, j.id]));

  const seenRelativePaths = new Set<string>();

  let countKabupaten = 0;
  let countDesa = 0;
  let countRekamanBaru = 0;
  let countRekamanAda = 0;

  const kabupatenFolders = fs
    .readdirSync(DATASETS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

  for (let ki = 0; ki < kabupatenFolders.length; ki++) {
    const kabupatenFolder = kabupatenFolders[ki];
    const kabupatenSlug = slugify(kabupatenFolder);
    const kabupatenPath = path.join(DATASETS_DIR, kabupatenFolder);

    await pool.query(
      `INSERT INTO kabupaten (slug, nama, urutan) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE nama = VALUES(nama)`,
      [kabupatenSlug, kabupatenFolder, ki],
    );
    const kabupatenRow = await queryOne<{ id: number }>(
      "SELECT id FROM kabupaten WHERE slug = ?",
      [kabupatenSlug],
    );
    const kabupatenId = kabupatenRow!.id;
    countKabupaten++;

    const desaFolders = fs
      .readdirSync(kabupatenPath, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();

    for (const desaFolder of desaFolders) {
      const desaSlug = slugify(desaFolder);
      const desaNama = namaDariSlugFolder(desaFolder);
      const desaPath = path.join(kabupatenPath, desaFolder);

      await pool.query(
        `INSERT INTO desa (kabupaten_id, slug, nama) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE nama = VALUES(nama)`,
        [kabupatenId, desaSlug, desaNama],
      );
      const desaRow = await queryOne<{ id: number }>(
        "SELECT id FROM desa WHERE kabupaten_id = ? AND slug = ?",
        [kabupatenId, desaSlug],
      );
      const desaId = desaRow!.id;
      countDesa++;

      const jenisFolders = fs
        .readdirSync(desaPath, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name);

      for (const jenisFolder of jenisFolders) {
        if (!JENIS_SUARA_VALID.has(jenisFolder)) continue;
        const jenisSlug = slugify(jenisFolder);
        const jenisId = jenisBySlug.get(jenisSlug);
        if (!jenisId) continue;

        const jenisPath = path.join(desaPath, jenisFolder);
        const prefix = `${kabupatenFolder}_${desaFolder}_${jenisFolder}_`;

        const wavFiles = fs
          .readdirSync(jenisPath)
          .filter((f) => f.toLowerCase().endsWith(".wav"));

        for (const fileName of wavFiles) {
          const fullPath = path.join(jenisPath, fileName);
          const stat = fs.statSync(fullPath);
          const relativePath = path
            .relative(DATASETS_DIR, fullPath)
            .split(path.sep)
            .join("/");
          seenRelativePaths.add(relativePath);

          const { perangkat, index } = parseNamaFile(fileName, prefix);

          const existing = await queryOne<{ id: number }>(
            "SELECT id FROM rekaman WHERE relative_path = ?",
            [relativePath],
          );

          if (existing) {
            await pool.query(
              `UPDATE rekaman SET ukuran_bytes = ?, dimodifikasi_pada = ?, perangkat = ?, index_urutan = ?
               WHERE id = ?`,
              [stat.size, stat.mtime, perangkat, index, existing.id],
            );
            countRekamanAda++;
          } else {
            await pool.query(
              `INSERT INTO rekaman
                 (desa_id, jenis_suara_id, nama_file, relative_path, perangkat, index_urutan, ukuran_bytes, dimodifikasi_pada)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
              [desaId, jenisId, fileName, relativePath, perangkat, index, stat.size, stat.mtime],
            );
            countRekamanBaru++;
          }
        }
      }
    }
  }

  // Hapus baris rekaman yang file-nya sudah tidak ada di disk.
  const allRekaman = await query<{ id: number; relative_path: string }>(
    "SELECT id, relative_path FROM rekaman",
  );
  const orphanIds = allRekaman
    .filter((r) => !seenRelativePaths.has(r.relative_path))
    .map((r) => r.id);
  if (orphanIds.length > 0) {
    await pool.query(`DELETE FROM rekaman WHERE id IN (${orphanIds.map(() => "?").join(",")})`, orphanIds);
  }

  console.log("Sinkronisasi selesai:");
  console.log(`  Kabupaten : ${countKabupaten}`);
  console.log(`  Desa      : ${countDesa}`);
  console.log(`  Rekaman baru     : ${countRekamanBaru}`);
  console.log(`  Rekaman diperbarui: ${countRekamanAda}`);
  console.log(`  Rekaman dihapus (file sudah tidak ada): ${orphanIds.length}`);

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
