import { formatUkuranFile } from "@/lib/format";
import type { Rekaman } from "@/lib/types";

export function RekamanCard({
  rekaman,
}: {
  rekaman: Rekaman & { jenis_nama: string };
}) {
  const src = `/api/audio/${rekaman.relative_path}`;

  return (
    <div className="rounded-xl border border-kayu-200 bg-pualam-50 p-4 shadow-sm shadow-kayu-900/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-kayu-700">
            {rekaman.perangkat} #{rekaman.index_urutan}
          </p>
          <p className="text-xs text-kayu-500">
            {formatUkuranFile(rekaman.ukuran_bytes)}
          </p>
        </div>
        <a
          href={`${src}?download=1`}
          className="rounded-full border border-kayu-300 px-3 py-1.5 text-xs font-semibold text-kayu-700 transition hover:border-emas-500 hover:text-emas-600"
          download
        >
          Unduh WAV
        </a>
      </div>
      <audio controls preload="none" className="mt-3 w-full" src={src}>
        Browser Anda tidak mendukung pemutaran audio.
      </audio>
    </div>
  );
}
