import type { Metadata } from "next";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { OrnamentDivider } from "@/components/OrnamentDivider";
import { getSemuaJenisSuara } from "@/lib/data";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Tentang kulkul, awig-awig, dan metodologi dataset ini.",
};

export default async function TentangPage() {
  const jenisSuaraList = await getSemuaJenisSuara();

  return (
    <>
      <SiteNavbar />
      <main className="flex-1">
        <section className="border-b border-kayu-200/60 bg-tekstur py-16">
          <div className="mx-auto max-w-3xl px-6 text-center sm:px-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-emas-600">
              Tentang Dataset
            </p>
            <h1 className="font-display mt-2 text-4xl font-semibold text-kayu-800 sm:text-5xl">
              Merawat Bahasa Bunyi Leluhur
            </h1>
            <OrnamentDivider className="mt-4" />
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-6 py-16 sm:px-8">
          <article className="prose-none space-y-5 leading-relaxed text-kayu-700">
            <p>
              <strong className="text-kayu-800">Kulkul</strong> adalah
              kentongan kayu yang digantung di <em>bale kulkul</em> — sebuah
              menara kecil di setiap desa adat Bali. Sejak dahulu, kulkul
              menjadi alat komunikasi utama warga banjar: setiap pola pukulan
              membawa pesan yang berbeda, mulai dari panggilan kerja bersama,
              tanda bahaya, hingga kabar duka.
            </p>
            <p>
              Namun, pola-pola pukulan ini diwariskan secara lisan dan
              praktik, berbeda dari satu desa adat ke desa adat lainnya.
              Tanpa dokumentasi, variasi bunyi dan maknanya berisiko hilang
              seiring waktu. Dataset ini dibuat untuk merekam, menyimpan, dan
              menyajikan kembali suara-suara tersebut secara terbuka — lengkap
              dengan dokumen <strong className="text-kayu-800">awig-awig</strong>{" "}
              (hukum adat tertulis) dari masing-masing desa sebagai konteks
              budaya dan hukumnya.
            </p>
          </article>

          <div className="mt-14">
            <h2 className="font-display text-2xl font-semibold text-kayu-800">
              Jenis Pola Suara yang Didokumentasikan
            </h2>
            <div className="mt-6 space-y-4">
              {jenisSuaraList.map((jenis) => (
                <div
                  key={jenis.id}
                  className="rounded-xl border border-kayu-200 bg-pualam-50 p-5"
                >
                  <h3 className="font-display text-lg font-semibold text-emas-600">
                    {jenis.nama}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-kayu-600">
                    {jenis.deskripsi}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14">
            <h2 className="font-display text-2xl font-semibold text-kayu-800">
              Metodologi Pengumpulan Data
            </h2>
            <p className="mt-4 leading-relaxed text-kayu-700">
              Setiap rekaman diambil langsung di lokasi bale kulkul masing-masing
              desa adat menggunakan perangkat rekam yang tercatat pada setiap
              berkas (misalnya <em>Smartphone</em>), untuk menjaga konteks
              kondisi akustik asli. Struktur folder dan metadata (kabupaten,
              desa, jenis pola, nomor urut) disinkronkan langsung dari berkas
              asli tanpa mengubah isinya, sehingga arsip audio yang disajikan
              selalu identik dengan berkas sumber.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
