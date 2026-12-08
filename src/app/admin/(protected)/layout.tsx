import Link from "next/link";
import { KulkulMark } from "@/components/KulkulMark";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";

const navLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/wilayah", label: "Kabupaten & Desa" },
  { href: "/admin/rekam", label: "Rekam Suara" },
  { href: "/admin/data", label: "Data Rekaman" },
];

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-1 bg-pualam-100">
      <aside className="flex w-64 shrink-0 flex-col border-r border-kayu-200 bg-kayu-800 text-pualam-100">
        <div className="flex items-center gap-2.5 px-6 py-6 text-emas-400">
          <KulkulMark className="h-7 w-7" />
          <span className="font-display text-lg font-semibold">
            Admin Kulkul
          </span>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-pualam-200/90 transition hover:bg-kayu-700 hover:text-pualam-50"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="space-y-2 px-3 pb-6">
          <Link
            href="/"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-pualam-200/70 transition hover:bg-kayu-700 hover:text-pualam-50"
          >
            ← Lihat situs publik
          </Link>
          <AdminLogoutButton />
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-8 py-10">{children}</div>
      </main>
    </div>
  );
}
