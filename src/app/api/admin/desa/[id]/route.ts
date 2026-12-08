import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getDesaById, getKabupatenById } from "@/lib/data";
import { hapusAwigAwig, hapusFolderDesa } from "@/lib/storage";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const desa = await getDesaById(Number(id));
  if (!desa) {
    return NextResponse.json({ error: "Desa tidak ditemukan." }, { status: 404 });
  }
  const kabupaten = await getKabupatenById(desa.kabupaten_id);
  if (kabupaten) {
    hapusFolderDesa(kabupaten.nama, desa.nama);
  }
  if (desa.awig_awig_path) {
    hapusAwigAwig(desa.awig_awig_path);
  }

  await pool.query("DELETE FROM desa WHERE id = ?", [desa.id]);

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const deskripsi = (body?.deskripsi ?? "").toString();

  await pool.query("UPDATE desa SET deskripsi = ? WHERE id = ?", [
    deskripsi || null,
    Number(id),
  ]);

  return NextResponse.json({ ok: true });
}
