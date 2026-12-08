import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getDesaById, getKabupatenById } from "@/lib/data";
import { hapusAwigAwig, simpanAwigAwig } from "@/lib/storage";

const MAX_SIZE = 20 * 1024 * 1024; // 20 MB

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const desa = await getDesaById(Number(id));
  if (!desa) {
    return NextResponse.json({ error: "Desa tidak ditemukan." }, { status: 404 });
  }
  const kabupaten = await getKabupatenById(desa.kabupaten_id);
  if (!kabupaten) {
    return NextResponse.json({ error: "Kabupaten tidak ditemukan." }, { status: 404 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File PDF wajib diunggah." }, { status: 400 });
  }
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "File harus berformat PDF." }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Ukuran file maksimal 20 MB." }, { status: 400 });
  }

  if (desa.awig_awig_path) {
    hapusAwigAwig(desa.awig_awig_path);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const relativePath = simpanAwigAwig(kabupaten.slug, desa.slug, buffer);

  await pool.query(
    `UPDATE desa SET awig_awig_path = ?, awig_awig_nama_asli = ?, awig_awig_ukuran = ?, awig_awig_uploaded_at = NOW()
     WHERE id = ?`,
    [relativePath, file.name, file.size, desa.id],
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const desa = await getDesaById(Number(id));
  if (!desa) {
    return NextResponse.json({ error: "Desa tidak ditemukan." }, { status: 404 });
  }
  if (desa.awig_awig_path) {
    hapusAwigAwig(desa.awig_awig_path);
  }

  await pool.query(
    `UPDATE desa SET awig_awig_path = NULL, awig_awig_nama_asli = NULL, awig_awig_ukuran = NULL, awig_awig_uploaded_at = NULL
     WHERE id = ?`,
    [desa.id],
  );

  return NextResponse.json({ ok: true });
}
