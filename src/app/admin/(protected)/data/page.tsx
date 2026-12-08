import { getSemuaRekamanLengkap } from "@/lib/data";
import { formatUkuranFile } from "@/lib/format";
import { DeleteRekamanButton } from "@/components/admin/DeleteRekamanButton";

export default async function AdminDataPage() {
  const rekamanList = await getSemuaRekamanLengkap();

  const kelompok = new Map<string, typeof rekamanList>();
  for (const r of rekamanList) {
    const key = `${r.kabupaten_nama} / ${r.desa_nama}`;
    const existing = kelompok.get(key) ?? [];
    existing.push(r);
    kelompok.set(key, existing);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-kayu-800">
            Data Rekaman
          </h1>
          <p className="mt-1 text-sm text-kayu-500">
            {rekamanList.length} berkas WAV tersinkron dari folder storage/datasets.
          </p>
        </div>
        <a
          href="/api/admin/download-all"
          className="rounded-full bg-kayu-700 px-5 py-2.5 text-sm font-semibold text-pualam-50 hover:bg-kayu-600"
        >
          Unduh Semua (ZIP)
        </a>
      </div>

      <div className="mt-8 space-y-8">
        {[...kelompok.entries()].map(([judul, daftar]) => (
          <div key={judul}>
            <h2 className="font-display text-xl font-semibold text-kayu-800">
              {judul}
            </h2>
            <div className="mt-3 overflow-hidden rounded-xl border border-kayu-200 bg-pualam-50">
              <table className="w-full text-sm">
                <thead className="bg-kayu-50 text-left text-xs uppercase tracking-wide text-kayu-500">
                  <tr>
                    <th className="px-4 py-2.5">Jenis</th>
                    <th className="px-4 py-2.5">Perangkat</th>
                    <th className="px-4 py-2.5">Berkas</th>
                    <th className="px-4 py-2.5">Ukuran</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-kayu-100">
                  {daftar.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-2.5 font-medium text-emas-600">
                        {r.jenis_nama}
                      </td>
                      <td className="px-4 py-2.5 text-kayu-600">
                        {r.perangkat} #{r.index_urutan}
                      </td>
                      <td className="px-4 py-2.5 text-kayu-500">{r.nama_file}</td>
                      <td className="px-4 py-2.5 text-kayu-500">
                        {formatUkuranFile(r.ukuran_bytes)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <DeleteRekamanButton id={r.id} label={r.nama_file} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        {rekamanList.length === 0 && (
          <p className="text-sm text-kayu-500">Belum ada data rekaman.</p>
        )}
      </div>
    </div>
  );
}
