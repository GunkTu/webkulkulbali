import { getSemuaKabupaten } from "@/lib/data";
import { getDesaByKabupaten } from "@/lib/data";
import { WilayahManager } from "@/components/admin/WilayahManager";

export default async function AdminWilayahPage() {
  const kabupatenList = await getSemuaKabupaten();
  const desaByKabupaten = await Promise.all(
    kabupatenList.map(async (kab) => ({
      kabupatenId: kab.id,
      desaList: await getDesaByKabupaten(kab.id),
    })),
  );

  const desaMap = Object.fromEntries(
    desaByKabupaten.map((d) => [d.kabupatenId, d.desaList]),
  );

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-kayu-800">
        Kabupaten &amp; Desa
      </h1>
      <p className="mt-1 text-sm text-kayu-500">
        Kelola wilayah, serta unggah dokumen awig-awig untuk setiap desa.
      </p>

      <WilayahManager kabupatenList={kabupatenList} desaMap={desaMap} />
    </div>
  );
}
