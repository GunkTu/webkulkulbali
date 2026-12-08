import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { OrnamentDivider } from "@/components/OrnamentDivider";
import { AwigAwigCard } from "@/components/AwigAwigCard";
import { RekamanCard } from "@/components/RekamanCard";
import { getDesaDetail, getRekamanByDesa } from "@/lib/data";

type Params = Promise<{ kabupatenSlug: string; desaSlug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { kabupatenSlug, desaSlug } = await params;
  const desa = await getDesaDetail(kabupatenSlug, desaSlug);
  if (!desa) return {};
  return {
    title: `${desa.nama}, ${desa.kabupaten_nama}`,
    description: `Rekaman suara kulkul dan dokumen awig-awig ${desa.nama}, Kabupaten ${desa.kabupaten_nama}.`,
  };
}

export default async function DesaDetailPage({ params }: { params: Params }) {
  const { kabupatenSlug, desaSlug } = await params;
  const desa = await getDesaDetail(kabupatenSlug, desaSlug);
  if (!desa) notFound();

  const rekamanList = await getRekamanByDesa(desa.id);
  const kelompok = new Map<string, typeof rekamanList>();
  for (const r of rekamanList) {
    const existing = kelompok.get(r.jenis_nama) ?? [];
    existing.push(r);
    kelompok.set(r.jenis_nama, existing);
  }

  return (
    <>
      <SiteNavbar />
      <main className="flex-1">
        <section className="border-b border-kayu-200/60 bg-tekstur py-16">
          <div className="mx-auto max-w-4xl px-6 text-center sm:px-8">
            <Link
              href={`/kabupaten/${kabupatenSlug}`}
              className="text-xs font-semibold uppercase tracking-widest text-emas-600 hover:underline"
            >
              ← Kabupaten {desa.kabupaten_nama}
            </Link>
            <h1 className="font-display mt-3 text-4xl font-semibold text-kayu-800 sm:text-5xl">
              {desa.nama}
            </h1>
            <OrnamentDivider className="mt-4" />
            {desa.deskripsi && (
              <p className="mx-auto mt-5 max-w-xl text-balance leading-relaxed text-kayu-600">
                {desa.deskripsi}
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-6 py-16 sm:px-8">
          <h2 className="font-display text-2xl font-semibold text-kayu-800">
            Awig-Awig Desa
          </h2>
          <div className="mt-5">
            <AwigAwigCard desa={desa} />
          </div>
        </section>

        <section className="border-t border-kayu-200/60 bg-kayu-50/60">
          <div className="mx-auto max-w-4xl px-6 py-16 sm:px-8">
            <h2 className="font-display text-2xl font-semibold text-kayu-800">
              Rekaman Suara Kulkul
            </h2>
            <div className="mt-6 space-y-10">
              {[...kelompok.entries()].map(([jenis, daftar]) => (
                <div key={jenis}>
                  <h3 className="font-display text-xl font-semibold text-emas-600">
                    {jenis}{" "}
                    <span className="text-sm font-sans font-normal text-kayu-500">
                      ({daftar.length} rekaman)
                    </span>
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {daftar.map((r) => (
                      <RekamanCard key={r.id} rekaman={r} />
                    ))}
                  </div>
                </div>
              ))}
              {rekamanList.length === 0 && (
                <p className="text-sm text-kayu-500">
                  Belum ada rekaman suara kulkul untuk desa ini.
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
