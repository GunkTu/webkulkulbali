import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getKabupatenById } from "@/lib/data";
import { hapusFolderAwigAwigKabupaten, hapusFolderKabupaten } from "@/lib/storage";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const kabupaten = await getKabupatenById(Number(id));
  if (!kabupaten) {
    return NextResponse.json({ error: "Kabupaten tidak ditemukan." }, { status: 404 });
  }

  hapusFolderKabupaten(kabupaten.nama);
  hapusFolderAwigAwigKabupaten(kabupaten.slug);
  await pool.query("DELETE FROM kabupaten WHERE id = ?", [kabupaten.id]);

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const deskripsi = (body?.deskripsi ?? "").toString();

  await pool.query("UPDATE kabupaten SET deskripsi = ? WHERE id = ?", [
    deskripsi || null,
    Number(id),
  ]);

  return NextResponse.json({ ok: true });
}
