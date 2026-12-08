import { NextRequest, NextResponse } from "next/server";
import { pool, queryOne } from "@/lib/db";
import { getKabupatenById } from "@/lib/data";
import { slugify, sanitizeNamaFolder } from "@/lib/slugify";
import { buatFolderDesa } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const kabupatenId = Number(body?.kabupatenId);
  const nama = (body?.nama ?? "").toString().trim();

  if (!kabupatenId || !nama) {
    return NextResponse.json(
      { error: "Kabupaten dan nama desa wajib diisi." },
      { status: 400 },
    );
  }

  const kabupaten = await getKabupatenById(kabupatenId);
  if (!kabupaten) {
    return NextResponse.json({ error: "Kabupaten tidak ditemukan." }, { status: 404 });
  }

  const folderNama = sanitizeNamaFolder(nama);
  const slug = slugify(nama);

  const existing = await queryOne(
    "SELECT id FROM desa WHERE kabupaten_id = ? AND slug = ?",
    [kabupatenId, slug],
  );
  if (existing) {
    return NextResponse.json({ error: "Desa dengan nama ini sudah ada." }, { status: 409 });
  }

  buatFolderDesa(kabupaten.nama, folderNama);

  await pool.query(
    "INSERT INTO desa (kabupaten_id, slug, nama) VALUES (?, ?, ?)",
    [kabupatenId, slug, folderNama.replace(/_/g, " ")],
  );

  return NextResponse.json({ ok: true, slug });
}
