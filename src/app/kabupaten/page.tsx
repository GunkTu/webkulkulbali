import Link from "next/link";
import type { Metadata } from "next";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { OrnamentDivider } from "@/components/OrnamentDivider";
import { getSemuaKabupaten } from "@/lib/data";

export const metadata: Metadata = {
  title: "Jelajah Kabupaten",
  description: "Daftar kabupaten yang telah terdokumentasi dalam arsip suara kulkul Bali.",
};

export default async function KabupatenListPage() {
  const kabupatenList = await getSemuaKabupaten();

  return (
    <>
      <SiteNavbar />
      <main className="flex-1">
        <section className="border-b border-kayu-200/60 bg-tekstur py-16">
          <div className="mx-auto max-w-5xl px-6 text-center sm:px-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-emas-600">
              Dataset Kulkul Bali
            </p>
            <h1 className="font-display mt-2 text-4xl font-semibold text-kayu-800 sm:text-5xl">
              Jelajah Kabupaten
            </h1>
            <OrnamentDivider className="mt-4" />
            <p className="mx-auto mt-5 max-w-xl text-balance leading-relaxed text-kayu-600">
              Pilih kabupaten untuk melihat desa adat yang telah
              terdokumentasi — lengkap dengan rekaman suara kulkul dan awig-awig-nya.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-16 sm:px-8">
          <div className="grid gap-6 sm:grid-cols-2">
            {kabupatenList.map((kab) => (
              <Link
                key={kab.id}
                href={`/kabupaten/${kab.slug}`}
                className="group rounded-2xl border border-kayu-200 bg-pualam-50 p-7 shadow-sm shadow-kayu-900/5 transition hover:-translate-y-1 hover:border-emas-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <h2 className="font-display text-2xl font-semibold text-kayu-800 group-hover:text-emas-600">
                    {kab.nama}
                  </h2>
                  <span className="rounded-full bg-emas-500/10 px-3 py-1 text-xs font-semibold text-emas-600">
                    {kab.jumlah_desa} Desa
                  </span>
                </div>
                {kab.deskripsi && (
                  <p className="mt-2 text-sm text-kayu-600">{kab.deskripsi}</p>
                )}
                <p className="mt-3 text-sm font-medium text-kayu-500">
                  {kab.jumlah_rekaman} rekaman suara kulkul
                </p>
              </Link>
            ))}
            {kabupatenList.length === 0 && (
              <p className="text-sm text-kayu-500">
                Belum ada data. Tambahkan lewat panel admin atau jalankan{" "}
                <code className="rounded bg-kayu-100 px-1.5 py-0.5">npm run sync</code>.
              </p>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
