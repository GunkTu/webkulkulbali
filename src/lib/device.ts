export type JenisPerangkat = "Smartphone" | "Laptop";

/**
 * Mendeteksi jenis perangkat dari browser yang mengakses panel rekam, supaya
 * penamaan berkas (…_Smartphone_1.wav / …_Laptop_1.wav) konsisten dengan
 * sumber rekaman sebenarnya tanpa diketik manual oleh admin.
 */
export function deteksiPerangkat(): JenisPerangkat {
  if (typeof navigator === "undefined") return "Laptop";

  const ua = navigator.userAgent || "";
  const isMobileUA = /Mobi|Android|iPhone|iPod|Windows Phone/i.test(ua);

  // iPadOS menyamarkan diri sebagai Mac di user agent sejak iPadOS 13,
  // dibedakan lewat dukungan multi-touch yang tidak dimiliki Mac sungguhan.
  const isIPad =
    /iPad/i.test(ua) ||
    (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);

  return isMobileUA || isIPad ? "Smartphone" : "Laptop";
}
