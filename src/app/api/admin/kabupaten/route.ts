import { NextRequest, NextResponse } from "next/server";
import { pool, queryOne } from "@/lib/db";
import { slugify, sanitizeNamaFolder } from "@/lib/slugify";
import { buatFolderKabupaten } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const nama = (body?.nama ?? "").toString().trim();
  if (!nama) {
    return NextResponse.json({ error: "Nama kabupaten wajib diisi." }, { status: 400 });
  }

  const folderNama = sanitizeNamaFolder(nama);
  const slug = slugify(nama);

  const existing = await queryOne("SELECT id FROM kabupaten WHERE slug = ?", [slug]);
  if (existing) {
    return NextResponse.json({ error: "Kabupaten dengan nama ini sudah ada." }, { status: 409 });
  }

  buatFolderKabupaten(folderNama);

  const countRow = await queryOne<{ total: number }>(
    "SELECT COUNT(*) AS total FROM kabupaten",
  );
  await pool.query(
    "INSERT INTO kabupaten (slug, nama, urutan) VALUES (?, ?, ?)",
    [slug, folderNama, countRow?.total ?? 0],
  );

  return NextResponse.json({ ok: true, slug });
}
