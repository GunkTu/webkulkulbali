import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";

export async function konversiWebmKeWav(webmBuffer: Buffer): Promise<Buffer> {
  const tmpDir = os.tmpdir();
  const id = randomUUID();
  const webmPath = path.join(tmpDir, `kulkul-${id}.webm`);
  const wavPath = path.join(tmpDir, `kulkul-${id}.wav`);
  const ffmpegBin = process.env.FFMPEG_PATH || "ffmpeg";

  fs.writeFileSync(webmPath, webmBuffer);

  try {
    await new Promise<void>((resolve, reject) => {
      execFile(
        /* turbopackIgnore: true */ ffmpegBin,
        ["-y", "-i", webmPath, "-ar", "44100", "-ac", "1", wavPath],
        (err, _stdout, stderr) => {
          if (err) reject(new Error(stderr?.toString() || err.message));
          else resolve();
        },
      );
    });
    return fs.readFileSync(wavPath);
  } finally {
    if (fs.existsSync(webmPath)) fs.unlinkSync(webmPath);
    if (fs.existsSync(wavPath)) fs.unlinkSync(wavPath);
  }
}
