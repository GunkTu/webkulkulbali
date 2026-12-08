"use client";

import { useRouter } from "next/navigation";
import { useState, FormEvent, useRef } from "react";
import type { Desa, KabupatenWithCount } from "@/lib/types";
import { formatUkuranFile } from "@/lib/format";

interface Props {
  kabupatenList: KabupatenWithCount[];
  desaMap: Record<number, (Desa & { jumlah_rekaman: number })[]>;
}

export function WilayahManager({ kabupatenList, desaMap }: Props) {
  const router = useRouter();
  const [namaKabupatenBaru, setNamaKabupatenBaru] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [terbuka, setTerbuka] = useState<number | null>(kabupatenList[0]?.id ?? null);

  async function tambahKabupaten(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/admin/kabupaten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: namaKabupatenBaru }),
    });
    setLoading(false);
    if (res.ok) {
      setNamaKabupatenBaru("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Gagal menambah kabupaten.");
    }
  }

  async function hapusKabupaten(id: number, nama: string) {
    if (!confirm(`Hapus kabupaten "${nama}" beserta semua desa dan rekamannya? Tindakan ini tidak dapat dibatalkan.`)) return;
    const res = await fetch(`/api/admin/kabupaten/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else alert("Gagal menghapus kabupaten.");
  }

  return (
    <div className="mt-8 space-y-8">
      {error && (
        <p className="rounded-lg bg-pati-500/10 px-4 py-2 text-sm font-medium text-pati-500">
          {error}
        </p>
      )}

      <form
        onSubmit={tambahKabupaten}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-kayu-200 bg-pualam-50 p-5"
      >
        <div className="flex-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-kayu-500">
            Nama Kabupaten Baru
          </label>
          <input
            value={namaKabupatenBaru}
            onChange={(e) => setNamaKabupatenBaru(e.target.value)}
            placeholder="misal: Badung"
            required
            className="mt-1 w-full rounded-lg border border-kayu-200 bg-white px-3 py-2 text-sm outline-none focus:border-emas-500"
          />
        </div>
        <button
          disabled={loading}
          className="rounded-lg bg-kayu-700 px-5 py-2 text-sm font-semibold text-pualam-50 hover:bg-kayu-600 disabled:opacity-60"
        >
          Tambah Kabupaten
        </button>
      </form>

      <div className="space-y-5">
        {kabupatenList.map((kab) => (
          <KabupatenItem
            key={kab.id}
            kabupaten={kab}
            desaList={desaMap[kab.id] ?? []}
            terbuka={terbuka === kab.id}
            onToggle={() => setTerbuka(terbuka === kab.id ? null : kab.id)}
            onHapus={() => hapusKabupaten(kab.id, kab.nama)}
          />
        ))}
        {kabupatenList.length === 0 && (
          <p className="text-sm text-kayu-500">Belum ada kabupaten.</p>
        )}
      </div>
    </div>
  );
}

function KabupatenItem({
  kabupaten,
  desaList,
  terbuka,
  onToggle,
  onHapus,
}: {
  kabupaten: KabupatenWithCount;
  desaList: (Desa & { jumlah_rekaman: number })[];
  terbuka: boolean;
  onToggle: () => void;
  onHapus: () => void;
}) {
  const router = useRouter();
  const [namaDesaBaru, setNamaDesaBaru] = useState("");
  const [loading, setLoading] = useState(false);

  async function tambahDesa(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/desa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kabupatenId: kabupaten.id, nama: namaDesaBaru }),
    });
    setLoading(false);
    if (res.ok) {
      setNamaDesaBaru("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Gagal menambah desa.");
    }
  }

  return (
    <div className="rounded-xl border border-kayu-200 bg-pualam-50">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div>
          <p className="font-display text-xl font-semibold text-kayu-800">
            {kabupaten.nama}
          </p>
          <p className="text-xs text-kayu-500">
            {kabupaten.jumlah_desa} desa · {kabupaten.jumlah_rekaman} rekaman
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            onClick={(e) => {
              e.stopPropagation();
              onHapus();
            }}
            className="rounded-full px-3 py-1 text-xs font-semibold text-pati-500 hover:bg-pati-500/10"
          >
            Hapus
          </span>
          <span className="text-kayu-400">{terbuka ? "▲" : "▼"}</span>
        </div>
      </button>

      {terbuka && (
        <div className="space-y-4 border-t border-kayu-200 px-5 py-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {desaList.map((desa) => (
              <DesaItem key={desa.id} desa={desa} />
            ))}
            {desaList.length === 0 && (
              <p className="text-sm text-kayu-500">Belum ada desa.</p>
            )}
          </div>

          <form
            onSubmit={tambahDesa}
            className="flex flex-wrap items-end gap-3 rounded-lg bg-kayu-50 p-4"
          >
            <div className="flex-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-kayu-500">
                Tambah Desa Baru
              </label>
              <input
                value={namaDesaBaru}
                onChange={(e) => setNamaDesaBaru(e.target.value)}
                placeholder="misal: Desa Sading"
                required
                className="mt-1 w-full rounded-lg border border-kayu-200 bg-white px-3 py-2 text-sm outline-none focus:border-emas-500"
              />
            </div>
            <button
              disabled={loading}
              className="rounded-lg bg-kayu-700 px-4 py-2 text-sm font-semibold text-pualam-50 hover:bg-kayu-600 disabled:opacity-60"
            >
              Tambah
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function DesaItem({ desa }: { desa: Desa & { jumlah_rekaman: number } }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function uploadAwigAwig(file: File) {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`/api/admin/desa/${desa.id}/awig-awig`, {
      method: "POST",
      body: formData,
    });
    setUploading(false);
    if (res.ok) router.refresh();
    else {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Gagal mengunggah PDF.");
    }
  }

  async function hapusAwigAwig() {
    if (!confirm("Hapus dokumen awig-awig desa ini?")) return;
    const res = await fetch(`/api/admin/desa/${desa.id}/awig-awig`, { method: "DELETE" });
    if (res.ok) router.refresh();
  }

  async function hapusDesa() {
    if (!confirm(`Hapus desa "${desa.nama}" beserta semua rekamannya?`)) return;
    const res = await fetch(`/api/admin/desa/${desa.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else alert("Gagal menghapus desa.");
  }

  return (
    <div className="rounded-lg border border-kayu-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-kayu-800">{desa.nama}</p>
          <p className="text-xs text-kayu-500">{desa.jumlah_rekaman} rekaman</p>
        </div>
        <button
          onClick={hapusDesa}
          className="shrink-0 text-xs font-semibold text-pati-500 hover:underline"
        >
          Hapus
        </button>
      </div>

      <div className="mt-3 border-t border-kayu-100 pt-3">
        {desa.awig_awig_path ? (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-kayu-600">
              📄 {desa.awig_awig_nama_asli}
              {desa.awig_awig_ukuran ? ` (${formatUkuranFile(desa.awig_awig_ukuran)})` : ""}
            </span>
            <button onClick={hapusAwigAwig} className="font-semibold text-pati-500 hover:underline">
              Hapus
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="text-xs font-semibold text-emas-600 hover:underline disabled:opacity-60"
          >
            {uploading ? "Mengunggah…" : "+ Unggah Awig-Awig (PDF)"}
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadAwigAwig(file);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
