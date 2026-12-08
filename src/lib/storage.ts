import fs from "node:fs";
import path from "node:path";

export const DATASETS_DIR = path.join(process.cwd(), "storage", "datasets");
export const AWIG_AWIG_DIR = path.join(process.cwd(), "storage", "awig-awig");

export const JENIS_SUARA_FOLDERS = ["Bulus", "Ngayah", "Seda"];

export function buatFolderKabupaten(namaFolder: string) {
  fs.mkdirSync(path.join(DATASETS_DIR, namaFolder), { recursive: true });
}

export function buatFolderDesa(kabupatenFolder: string, desaFolder: string) {
  const desaPath = path.join(DATASETS_DIR, kabupatenFolder, desaFolder);
  fs.mkdirSync(desaPath, { recursive: true });
  for (const jenis of JENIS_SUARA_FOLDERS) {
    fs.mkdirSync(path.join(desaPath, jenis), { recursive: true });
  }
}

export function hapusFolderDesa(kabupatenFolder: string, desaFolder: string) {
  const desaPath = path.join(DATASETS_DIR, kabupatenFolder, desaFolder);
  if (fs.existsSync(desaPath)) {
    fs.rmSync(desaPath, { recursive: true, force: true });
  }
}

export function hapusFolderKabupaten(kabupatenFolder: string) {
  const kabupatenPath = path.join(DATASETS_DIR, kabupatenFolder);
  if (fs.existsSync(kabupatenPath)) {
    fs.rmSync(kabupatenPath, { recursive: true, force: true });
  }
}

export function simpanAwigAwig(
  kabupatenSlug: string,
  desaSlug: string,
  buffer: Buffer,
): string {
  const dir = path.join(AWIG_AWIG_DIR, kabupatenSlug);
  fs.mkdirSync(dir, { recursive: true });
  const relativePath = `${kabupatenSlug}/${desaSlug}.pdf`;
  fs.writeFileSync(path.join(AWIG_AWIG_DIR, relativePath), buffer);
  return relativePath;
}

export function hapusFolderAwigAwigKabupaten(kabupatenSlug: string) {
  const dir = path.join(AWIG_AWIG_DIR, kabupatenSlug);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export function hapusAwigAwig(relativePath: string) {
  const fullPath = path.join(AWIG_AWIG_DIR, relativePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

export function hapusFileRekaman(relativePath: string) {
  const fullPath = path.join(DATASETS_DIR, relativePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}
