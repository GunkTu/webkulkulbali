import { getDesaByKabupaten, getSemuaJenisSuara, getSemuaKabupaten } from "@/lib/data";
import { RecorderForm } from "@/components/admin/RecorderForm";

export default async function AdminRekamPage() {
  const [kabupatenList, jenisSuaraList] = await Promise.all([
    getSemuaKabupaten(),
    getSemuaJenisSuara(),
  ]);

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
        Rekam Suara Kulkul
      </h1>
      <p className="mt-1 text-sm text-kayu-500">
        Rekam langsung lewat mikrofon, lalu simpan sebagai berkas WAV ke
        dataset.
      </p>

      <RecorderForm
        kabupatenList={kabupatenList}
        desaMap={desaMap}
        jenisSuaraList={jenisSuaraList}
      />
    </div>
  );
}
