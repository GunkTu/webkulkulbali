import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { OrnamentDivider } from "@/components/OrnamentDivider";
import { getDesaByKabupaten, getKabupatenBySlug } from "@/lib/data";

type Params = Promise<{ kabupatenSlug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { kabupatenSlug } = await params;
  const kabupaten = await getKabupatenBySlug(kabupatenSlug);
  if (!kabupaten) return {};
  return {
    title: `Kabupaten ${kabupaten.nama}`,
    description: `Daftar desa adat di Kabupaten ${kabupaten.nama} yang terdokumentasi dalam arsip suara kulkul.`,
  };
}

export default async function KabupatenDetailPage({
  params,
}: {
  params: Params;
}) {
  const { kabupatenSlug } = await params;
  const kabupaten = await getKabupatenBySlug(kabupatenSlug);
  if (!kabupaten) notFound();

  const desaList = await getDesaByKabupaten(kabupaten.id);

  return (
    <>
      <SiteNavbar />
      <main className="flex-1">
        <section className="border-b border-kayu-200/60 bg-tekstur py-16">
          <div className="mx-auto max-w-5xl px-6 text-center sm:px-8">
            <Link
              href="/kabupaten"
              className="text-xs font-semibold uppercase tracking-widest text-emas-600 hover:underline"
            >
              ← Semua Kabupaten
            </Link>
            <h1 className="font-display mt-3 text-4xl font-semibold text-kayu-800 sm:text-5xl">
              {kabupaten.nama}
            </h1>
            <OrnamentDivider className="mt-4" />
            {kabupaten.deskripsi && (
              <p className="mx-auto mt-5 max-w-xl text-balance leading-relaxed text-kayu-600">
                {kabupaten.deskripsi}
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-16 sm:px-8">
          <h2 className="font-display text-2xl font-semibold text-kayu-800">
            Desa Adat
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {desaList.map((desa) => (
              <Link
                key={desa.id}
                href={`/kabupaten/${kabupaten.slug}/${desa.slug}`}
                className="group rounded-2xl border border-kayu-200 bg-pualam-50 p-6 shadow-sm shadow-kayu-900/5 transition hover:-translate-y-1 hover:border-emas-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-kayu-800 group-hover:text-emas-600">
                    {desa.nama}
                  </h3>
                  {desa.awig_awig_path && (
                    <span className="shrink-0 rounded-full bg-pati-500/10 px-3 py-1 text-xs font-semibold text-pati-500">
                      Awig-Awig
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-kayu-500">
                  {desa.jumlah_rekaman} rekaman suara kulkul
                </p>
              </Link>
            ))}
            {desaList.length === 0 && (
              <p className="text-sm text-kayu-500">
                Belum ada desa terdaftar di kabupaten ini.
              </p>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
