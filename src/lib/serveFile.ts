import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";

/**
 * Menyajikan file statis dari sebuah base folder dengan dukungan HTTP Range,
 * supaya audio/PDF bisa di-scrub / di-preview tanpa mengunduh seluruh file.
 * File di disk tidak pernah ditulis ulang di sini — murni baca saja.
 */
export function resolveSafePath(baseDir: string, segments: string[]): string | null {
  const relative = segments.join("/");
  const fullPath = path.join(baseDir, ...segments);
  const normalizedBase = path.resolve(baseDir);
  const normalizedFull = path.resolve(fullPath);
  const isInsideBase =
    normalizedFull === normalizedBase ||
    normalizedFull.startsWith(normalizedBase + path.sep);

  if (relative.includes("..") || !isInsideBase) {
    return null;
  }
  return normalizedFull;
}

export function buildFileResponse(
  request: Request,
  filePath: string,
  contentType: string,
  disposition: "inline" | "attachment",
  downloadName?: string,
): Response {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return new Response("File tidak ditemukan", { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = request.headers.get("range");

  const dispositionHeader = `${disposition}${
    downloadName ? `; filename="${downloadName.replace(/"/g, "")}"` : ""
  }`;

  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    const start = match && match[1] ? parseInt(match[1], 10) : 0;
    const end = match && match[2] ? parseInt(match[2], 10) : fileSize - 1;
    const chunkSize = end - start + 1;

    const stream = fs.createReadStream(filePath, { start, end });
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      status: 206,
      headers: {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(chunkSize),
        "Content-Type": contentType,
        "Content-Disposition": dispositionHeader,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  const stream = fs.createReadStream(filePath);
  return new Response(Readable.toWeb(stream) as ReadableStream, {
    status: 200,
    headers: {
      "Content-Length": String(fileSize),
      "Content-Type": contentType,
      "Accept-Ranges": "bytes",
      "Content-Disposition": dispositionHeader,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
