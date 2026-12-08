import Link from "next/link";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { OrnamentDivider } from "@/components/OrnamentDivider";
import { KulkulMark } from "@/components/KulkulMark";
import { getSemuaJenisSuara, getSemuaKabupaten, getStatistik } from "@/lib/data";

export default async function HomePage() {
  const [statistik, kabupatenList, jenisSuaraList] = await Promise.all([
    getStatistik(),
    getSemuaKabupaten(),
    getSemuaJenisSuara(),
  ]);

  const stats = [
    { label: "Kabupaten", value: statistik.jumlah_kabupaten },
    { label: "Desa Adat", value: statistik.jumlah_desa },
    { label: "Rekaman Suara", value: statistik.jumlah_rekaman },
    { label: "Awig-Awig Terdokumentasi", value: statistik.jumlah_awig_awig },
  ];

  return (
    <>
      <SiteNavbar />
      <main className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden bg-tekstur">
          <div className="absolute inset-0 motif-kisi opacity-60" />
          <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 py-24 text-center sm:py-32">
            <KulkulMark className="h-14 w-14 text-emas-600" />
            <OrnamentDivider className="mt-6" />
            <h1 className="font-display mt-6 text-balance text-4xl font-bold leading-tight text-kayu-800 sm:text-6xl">
              Mendengar Kembali Suara{" "}
              <span className="text-emas-600">Kulkul</span> Desa Adat Bali
            </h1>
            <p className="mt-6 max-w-2xl text-balance text-base font-medium leading-relaxed text-kayu-600 sm:text-lg">
              Sebuah arsip digital yang merekam dan menjaga pola pukulan kulkul
              — bahasa bunyi tradisional desa adat — beserta dokumen awig-awig
              yang menjadi dasar hukum dan tata nilainya.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/kabupaten"
                className="rounded-full bg-kayu-700 px-7 py-3 text-sm font-semibold text-pualam-50 shadow-md shadow-kayu-700/30 transition hover:bg-kayu-600"
              >
                Jelajahi Dataset
              </Link>
              <Link
                href="/tentang"
                className="rounded-full border border-kayu-300 px-7 py-3 text-sm font-semibold text-kayu-700 transition hover:border-emas-500 hover:text-emas-600"
              >
                Tentang Kulkul &amp; Awig-Awig
              </Link>
            </div>
          </div>
        </section>

        {/* STATISTIK */}
        <section className="border-y border-kayu-200/60 bg-pualam-100/60">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-6 py-10 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-display text-3xl font-semibold text-kayu-700 sm:text-4xl">
                  {s.value}
                </p>
                <p className="mt-1 text-xs font-medium uppercase tracking-wider text-kayu-500">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* APA ITU KULKUL */}
        <section className="mx-auto max-w-5xl px-6 py-20 sm:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-emas-600">
              Bahasa Bunyi Leluhur
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-kayu-800 sm:text-4xl">
              Apa Itu Kulkul?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-balance font-medium leading-relaxed text-kayu-600">
              Kulkul adalah kentongan kayu yang digantung di bale kulkul tiap
              desa adat di Bali. Setiap pola pukulannya membawa makna dan
              perintah yang berbeda bagi warga banjar — sebuah sistem
              komunikasi leluhur yang masih hidup hingga kini.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {jenisSuaraList.map((jenis) => (
              <div
                key={jenis.id}
                className="rounded-2xl border border-kayu-200 bg-pualam-50 p-6 shadow-sm shadow-kayu-900/5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-kayu-700/10 text-kayu-700">
                  <KulkulMark className="h-6 w-6" />
                </div>
                <h3 className="font-display mt-4 text-xl font-bold text-kayu-800">
                  {jenis.nama}
                </h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-kayu-600">
                  {jenis.deskripsi}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* WILAYAH */}
        <section className="bg-kayu-50/60 border-t border-kayu-200/60">
          <div className="mx-auto max-w-5xl px-6 py-20 sm:px-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-emas-600">
                  Peta Dokumentasi
                </p>
                <h2 className="font-display mt-2 text-3xl font-semibold text-kayu-800 sm:text-4xl">
                  Jelajahi Per Kabupaten
                </h2>
              </div>
              <Link
                href="/kabupaten"
                className="text-sm font-semibold text-kayu-700 hover:text-emas-600"
              >
                Lihat semua →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {kabupatenList.map((kab) => (
                <Link
                  key={kab.id}
                  href={`/kabupaten/${kab.slug}`}
                  className="group rounded-2xl border border-kayu-200 bg-pualam-50 p-7 shadow-sm shadow-kayu-900/5 transition hover:-translate-y-1 hover:border-emas-400 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <h3 className="font-display text-2xl font-semibold text-kayu-800 group-hover:text-emas-600">
                      {kab.nama}
                    </h3>
                    <span className="rounded-full bg-emas-500/10 px-3 py-1 text-xs font-semibold text-emas-600">
                      {kab.jumlah_desa} Desa
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-kayu-600">
                    {kab.jumlah_rekaman} rekaman suara kulkul terdokumentasi
                  </p>
                </Link>
              ))}
              {kabupatenList.length === 0 && (
                <p className="text-sm text-kayu-500">
                  Belum ada data kabupaten. Jalankan{" "}
                  <code className="rounded bg-kayu-100 px-1.5 py-0.5">
                    npm run sync
                  </code>{" "}
                  atau tambahkan lewat panel admin.
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
