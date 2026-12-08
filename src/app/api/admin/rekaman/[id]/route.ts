import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getRekamanById } from "@/lib/data";
import { hapusFileRekaman } from "@/lib/storage";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const rekaman = await getRekamanById(Number(id));
  if (!rekaman) {
    return NextResponse.json({ error: "Rekaman tidak ditemukan." }, { status: 404 });
  }

  hapusFileRekaman(rekaman.relative_path);
  await pool.query("DELETE FROM rekaman WHERE id = ?", [rekaman.id]);

  return NextResponse.json({ ok: true });
}
