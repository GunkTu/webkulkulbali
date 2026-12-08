import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { pool, queryOne } from "@/lib/db";
import { getDesaById, getKabupatenById } from "@/lib/data";
import { konversiWebmKeWav } from "@/lib/ffmpeg";
import { DATASETS_DIR } from "@/lib/storage";
import { sanitizeNamaFolder } from "@/lib/slugify";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const audio = formData.get("audio");
  const desaId = Number(formData.get("desaId"));
  const jenisSuaraId = Number(formData.get("jenisSuaraId"));
  const perangkat = sanitizeNamaFolder((formData.get("perangkat") ?? "UnknownDevice").toString()) || "UnknownDevice";

  if (!(audio instanceof File) || !desaId || !jenisSuaraId) {
    return NextResponse.json({ error: "Data rekaman tidak lengkap." }, { status: 400 });
  }

  const desa = await getDesaById(desaId);
  if (!desa) {
    return NextResponse.json({ error: "Desa tidak ditemukan." }, { status: 404 });
  }
  const kabupaten = await getKabupatenById(desa.kabupaten_id);
  if (!kabupaten) {
    return NextResponse.json({ error: "Kabupaten tidak ditemukan." }, { status: 404 });
  }
  const jenisSuara = await queryOne<{ id: number; nama: string }>(
    "SELECT id, nama FROM jenis_suara WHERE id = ?",
    [jenisSuaraId],
  );
  if (!jenisSuara) {
    return NextResponse.json({ error: "Jenis suara tidak ditemukan." }, { status: 404 });
  }

  const kabupatenFolder = kabupaten.nama;
  const desaFolder = desa.nama.replace(/ /g, "_");
  const jenisFolder = jenisSuara.nama;
  const targetDir = path.join(DATASETS_DIR, kabupatenFolder, desaFolder, jenisFolder);
  fs.mkdirSync(targetDir, { recursive: true });

  const prefix = `${kabupatenFolder}_${desaFolder}_${jenisFolder}_${perangkat}_`;
  let index = 1;
  while (fs.existsSync(path.join(targetDir, `${prefix}${index}.wav`))) {
    index++;
  }
  const namaFile = `${prefix}${index}.wav`;

  let wavBuffer: Buffer;
  try {
    const webmBuffer = Buffer.from(await audio.arrayBuffer());
    wavBuffer = await konversiWebmKeWav(webmBuffer);
  } catch (err) {
    return NextResponse.json(
      { error: `Gagal mengonversi audio ke WAV: ${(err as Error).message}` },
      { status: 500 },
    );
  }

  fs.writeFileSync(path.join(targetDir, namaFile), wavBuffer);
  const stat = fs.statSync(path.join(targetDir, namaFile));
  const relativePath = [kabupatenFolder, desaFolder, jenisFolder, namaFile].join("/");

  await pool.query(
    `INSERT INTO rekaman (desa_id, jenis_suara_id, nama_file, relative_path, perangkat, index_urutan, ukuran_bytes, dimodifikasi_pada)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [desaId, jenisSuaraId, namaFile, relativePath, perangkat, index, stat.size, stat.mtime],
  );

  return NextResponse.json({ ok: true, namaFile });
}
