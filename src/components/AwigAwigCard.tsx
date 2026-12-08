import { formatTanggal, formatUkuranFile } from "@/lib/format";
import type { Desa } from "@/lib/types";

export function AwigAwigCard({ desa }: { desa: Desa }) {
  if (!desa.awig_awig_path) {
    return (
      <div className="rounded-2xl border border-dashed border-kayu-300 bg-pualam-100/50 p-6 text-center">
        <p className="text-sm text-kayu-500">
          Dokumen awig-awig untuk desa ini belum diunggah.
        </p>
      </div>
    );
  }

  const src = `/api/awig-awig/${desa.awig_awig_path}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-kayu-200 bg-pualam-50 shadow-sm shadow-kayu-900/5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-kayu-200 bg-pati-500/5 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-kayu-700">
            Awig-Awig {desa.nama}
          </p>
          <p className="text-xs text-kayu-500">
            {desa.awig_awig_ukuran ? formatUkuranFile(desa.awig_awig_ukuran) : ""}
            {desa.awig_awig_uploaded_at
              ? ` · diunggah ${formatTanggal(desa.awig_awig_uploaded_at)}`
              : ""}
          </p>
        </div>
        <a
          href={`${src}?download=1`}
          className="rounded-full bg-pati-500 px-4 py-2 text-xs font-semibold text-pualam-50 transition hover:bg-pati-500/90"
          download
        >
          Unduh PDF
        </a>
      </div>
      <iframe
        src={src}
        title={`Awig-Awig ${desa.nama}`}
        className="h-[70vh] w-full"
      />
    </div>
  );
}
