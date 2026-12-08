import Link from "next/link";
import { KulkulMark } from "./KulkulMark";

const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/kabupaten", label: "Jelajah Desa" },
  { href: "/tentang", label: "Tentang" },
  { href: "/admin/rekam", label: "Rekam" },
];

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-kayu-200/60 bg-pualam-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-kayu-700">
          <KulkulMark className="h-8 w-8" />
          <span className="font-display text-xl font-semibold tracking-wide text-kayu-800">
            Kulkul Bali
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hidden text-sm font-medium text-kayu-600 transition hover:text-emas-600 sm:inline-block"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/kabupaten"
            className="rounded-full bg-kayu-700 px-4 py-2 text-sm font-semibold text-pualam-50 shadow-sm shadow-kayu-700/30 transition hover:bg-kayu-600 sm:hidden"
          >
            Jelajah
          </Link>
          <Link
            href="/kabupaten"
            className="hidden rounded-full bg-kayu-700 px-5 py-2 text-sm font-semibold text-pualam-50 shadow-sm shadow-kayu-700/30 transition hover:bg-kayu-600 sm:inline-block"
          >
            Jelajahi Dataset
          </Link>
        </nav>
      </div>
    </header>
  );
}
