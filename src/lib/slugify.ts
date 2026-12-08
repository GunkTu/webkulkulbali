export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function sanitizeNamaFolder(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_-]/g, "");
}

export function namaDariSlugFolder(folder: string): string {
  // "Desa_Banyubiru" -> "Desa Banyubiru"
  return folder.replace(/_/g, " ").trim();
}
