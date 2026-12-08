import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { ZipArchive } from "archiver";
import { DATASETS_DIR, JENIS_SUARA_FOLDERS } from "@/lib/storage";

function* iterWavFiles(dir: string): Generator<string> {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* iterWavFiles(full);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".wav")) {
      yield full;
    }
  }
}

export async function GET() {
  const archive = new ZipArchive({ zlib: { level: 6 } });

  for (const filePath of iterWavFiles(DATASETS_DIR)) {
    const jenisFolder = path.basename(path.dirname(filePath));
    const target = JENIS_SUARA_FOLDERS.includes(jenisFolder) ? jenisFolder : "Lainnya";
    archive.file(filePath, { name: `${target}/${path.basename(filePath)}` });
  }

  archive.finalize();

  return new Response(Readable.toWeb(archive) as ReadableStream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="Dataset_Kulkul_Bali.zip"',
    },
  });
}
