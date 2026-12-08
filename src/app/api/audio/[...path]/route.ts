import path from "node:path";
import { buildFileResponse, resolveSafePath } from "@/lib/serveFile";

const DATASETS_DIR = path.join(process.cwd(), "storage", "datasets");

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const filePath = resolveSafePath(DATASETS_DIR, segments);
  if (!filePath) {
    return new Response("Path tidak valid", { status: 400 });
  }

  const url = new URL(request.url);
  const download = url.searchParams.has("download");
  const fileName = segments[segments.length - 1];

  return buildFileResponse(
    request,
    filePath,
    "audio/wav",
    download ? "attachment" : "inline",
    download ? fileName : undefined,
  );
}
