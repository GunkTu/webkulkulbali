import type { Metadata } from "next";
import { Arima, Fredoka } from "next/font/google";
import "./globals.css";

// Seluruh situs ini dikendalikan oleh data MySQL yang bisa berubah kapan saja
// lewat panel admin, sehingga tidak boleh ada halaman yang di-cache statis.
export const dynamic = "force-dynamic";

const arima = Arima({
  variable: "--font-arima",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Kulkul Bali — Arsip Suara Kulkul Desa Adat",
    template: "%s — Kulkul Bali",
  },
  description:
    "Arsip digital rekaman suara kulkul dari desa-desa adat di Bali, lengkap dengan dokumen awig-awig masing-masing desa.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${arima.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-pualam-50 text-kayu-800">
        {children}
      </body>
    </html>
  );
}
