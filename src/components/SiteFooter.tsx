import Link from "next/link";
import { KulkulMark } from "./KulkulMark";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-kayu-200/60 bg-kayu-800 text-pualam-100">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5 text-emas-400">
              <KulkulMark className="h-7 w-7" />
              <span className="font-display text-lg font-semibold">
                Kulkul Bali
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-pualam-200/80">
              Arsip digital suara kulkul dari desa-desa adat di Bali — merawat
              bahasa bunyi leluhur agar tetap terdengar oleh generasi
              mendatang.
            </p>
          </div>
          <div className="flex gap-10 text-sm">
            <div>
              <p className="font-semibold text-emas-400">Jelajah</p>
              <ul className="mt-3 space-y-2 text-pualam-200/80">
                <li>
                  <Link href="/kabupaten" className="hover:text-emas-400">
                    Daftar Kabupaten
                  </Link>
                </li>
                <li>
                  <Link href="/tentang" className="hover:text-emas-400">
                    Tentang Dataset
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-emas-400">Kelola</p>
              <ul className="mt-3 space-y-2 text-pualam-200/80">
                <li>
                  <Link href="/admin/login" className="hover:text-emas-400">
                    Masuk Admin
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-pualam-100/10 pt-6 text-xs text-pualam-200/60">
          © {new Date().getFullYear()} Dataset Kulkul Bali. Dokumentasi dan
          riset budaya suara desa adat Bali.
        </div>
      </div>
    </footer>
  );
}
