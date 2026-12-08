import Link from "next/link";
import { getStatistik, getStatistikPerJenisSuara } from "@/lib/data";

export default async function AdminDashboardPage() {
  const [statistik, perJenisSuara] = await Promise.all([
    getStatistik(),
    getStatistikPerJenisSuara(),
  ]);

  const cards = [
    { label: "Kabupaten", value: statistik.jumlah_kabupaten, href: "/admin/wilayah" },
    { label: "Desa Adat", value: statistik.jumlah_desa, href: "/admin/wilayah" },
    { label: "Rekaman Suara", value: statistik.jumlah_rekaman, href: "/admin/data" },
    { label: "Awig-Awig", value: statistik.jumlah_awig_awig, href: "/admin/wilayah" },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-kayu-800">
        Dashboard
      </h1>
      <p className="mt-1 text-sm text-kayu-500">
        Ringkasan data arsip suara kulkul Bali.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-kayu-200 bg-pualam-50 p-6 shadow-sm shadow-kayu-900/5 transition hover:-translate-y-0.5 hover:border-emas-400"
          >
            <p className="font-display text-3xl font-semibold text-kayu-700">
              {c.value}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-kayu-500">
              {c.label}
            </p>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-xs font-semibold uppercase tracking-wider text-kayu-500">
        Total Rekaman per Jenis Suara
      </h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-3">
        {perJenisSuara.map((j) => (
          <div
            key={j.id}
            className="rounded-2xl border border-kayu-200 bg-pualam-50 p-6 shadow-sm shadow-kayu-900/5"
          >
            <p className="font-display text-3xl font-semibold text-kayu-700">
              {j.jumlah_rekaman}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-kayu-500">
              {j.nama}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/wilayah"
          className="rounded-xl border border-kayu-200 bg-pualam-50 p-5 text-sm font-semibold text-kayu-700 hover:border-emas-400"
        >
          Kelola Kabupaten & Desa →
        </Link>
        <Link
          href="/admin/rekam"
          className="rounded-xl border border-kayu-200 bg-pualam-50 p-5 text-sm font-semibold text-kayu-700 hover:border-emas-400"
        >
          Rekam Suara Baru →
        </Link>
        <Link
          href="/admin/data"
          className="rounded-xl border border-kayu-200 bg-pualam-50 p-5 text-sm font-semibold text-kayu-700 hover:border-emas-400"
        >
          Kelola Data Rekaman →
        </Link>
      </div>
    </div>
  );
}
