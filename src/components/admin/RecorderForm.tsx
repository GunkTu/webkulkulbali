"use client";

import { useEffect, useRef, useState } from "react";
import type { Desa, JenisSuara, KabupatenWithCount } from "@/lib/types";
import { deteksiPerangkat, type JenisPerangkat } from "@/lib/device";

interface Props {
  kabupatenList: KabupatenWithCount[];
  desaMap: Record<number, (Desa & { jumlah_rekaman: number })[]>;
  jenisSuaraList: JenisSuara[];
}

export function RecorderForm({ kabupatenList, desaMap, jenisSuaraList }: Props) {
  const [kabupatenId, setKabupatenId] = useState<number | "">("");
  const [desaId, setDesaId] = useState<number | "">("");
  const [jenisSuaraId, setJenisSuaraId] = useState<number | "">(jenisSuaraList[0]?.id ?? "");
  const [perangkat, setPerangkat] = useState<JenisPerangkat | null>(null);

  useEffect(() => {
    // navigator hanya tersedia di client; dideteksi sekali saat mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPerangkat(deteksiPerangkat());
  }, []);

  const [recording, setRecording] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const desaList = kabupatenId ? desaMap[kabupatenId] ?? [] : [];

  async function mulaiRekam() {
    setStatus("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const recordedBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        setBlob(recordedBlob);
        setPreviewUrl(URL.createObjectURL(recordedBlob));
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setStatus("Gagal mengakses mikrofon. Pastikan izin mikrofon diaktifkan.");
    }
  }

  function hentikanRekam() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }

  async function unggah() {
    if (!blob || !desaId || !jenisSuaraId || !perangkat) {
      setStatus("Lengkapi kabupaten, desa, jenis suara, dan rekam audio terlebih dahulu.");
      return;
    }
    setUploading(true);
    setStatus("");

    const formData = new FormData();
    formData.append("audio", blob, "rekaman.webm");
    formData.append("desaId", String(desaId));
    formData.append("jenisSuaraId", String(jenisSuaraId));
    formData.append("perangkat", perangkat);

    const res = await fetch("/api/admin/rekam", { method: "POST", body: formData });
    const data = await res.json().catch(() => ({}));
    setUploading(false);

    if (res.ok) {
      setStatus(`Berhasil disimpan sebagai ${data.namaFile}`);
      setBlob(null);
      setPreviewUrl(null);
    } else {
      setStatus(data.error ?? "Gagal menyimpan rekaman.");
    }
  }

  return (
    <div className="mt-8 max-w-xl space-y-6 rounded-2xl border border-kayu-200 bg-pualam-50 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-kayu-500">
            Kabupaten
          </label>
          <select
            value={kabupatenId}
            onChange={(e) => {
              setKabupatenId(e.target.value ? Number(e.target.value) : "");
              setDesaId("");
            }}
            className="mt-1 w-full rounded-lg border border-kayu-200 bg-white px-3 py-2 text-sm outline-none focus:border-emas-500"
          >
            <option value="">Pilih kabupaten…</option>
            {kabupatenList.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-kayu-500">
            Desa
          </label>
          <select
            value={desaId}
            onChange={(e) => setDesaId(e.target.value ? Number(e.target.value) : "")}
            disabled={!kabupatenId}
            className="mt-1 w-full rounded-lg border border-kayu-200 bg-white px-3 py-2 text-sm outline-none focus:border-emas-500 disabled:opacity-50"
          >
            <option value="">Pilih desa…</option>
            {desaList.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-kayu-500">
            Jenis Suara
          </label>
          <select
            value={jenisSuaraId}
            onChange={(e) => setJenisSuaraId(e.target.value ? Number(e.target.value) : "")}
            className="mt-1 w-full rounded-lg border border-kayu-200 bg-white px-3 py-2 text-sm outline-none focus:border-emas-500"
          >
            {jenisSuaraList.map((j) => (
              <option key={j.id} value={j.id}>
                {j.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-kayu-500">
            Perangkat Rekam
          </label>
          <div className="mt-1 flex items-center gap-2 rounded-lg border border-kayu-200 bg-kayu-50 px-3 py-2 text-sm text-kayu-700">
            <span aria-hidden="true">
              {perangkat === "Smartphone" ? "📱" : perangkat === "Laptop" ? "💻" : "…"}
            </span>
            <span className="font-medium">
              {perangkat ?? "Mendeteksi perangkat…"}
            </span>
            <span className="ml-auto text-xs text-kayu-400">terdeteksi otomatis</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-kayu-50 p-5 text-center">
        {!recording ? (
          <button
            onClick={mulaiRekam}
            className="rounded-full bg-pati-500 px-6 py-3 text-sm font-semibold text-pualam-50 hover:bg-pati-500/90"
          >
            ● Mulai Rekam
          </button>
        ) : (
          <button
            onClick={hentikanRekam}
            className="animate-pulse rounded-full bg-kayu-800 px-6 py-3 text-sm font-semibold text-pualam-50"
          >
            ■ Berhenti
          </button>
        )}

        {previewUrl && (
          <div className="mt-4 space-y-3">
            <audio controls src={previewUrl} className="w-full" />
            <button
              onClick={unggah}
              disabled={uploading}
              className="w-full rounded-lg bg-kayu-700 px-4 py-2.5 text-sm font-semibold text-pualam-50 hover:bg-kayu-600 disabled:opacity-60"
            >
              {uploading ? "Menyimpan…" : "Simpan ke Dataset"}
            </button>
          </div>
        )}
      </div>

      {status && (
        <p className="rounded-lg bg-emas-500/10 px-4 py-2 text-sm font-medium text-kayu-700">
          {status}
        </p>
      )}
    </div>
  );
}
