import { getImageFromR2 } from "@/lib/r2";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    key: string;
  }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { key } = await context.params;
    const asset = await getImageFromR2(key);

    if (!asset) {
      return new Response("Imagem nao encontrada.", {
        status: 404,
      });
    }

    const download = new URL(request.url).searchParams.get("download") === "1";
    const contentDisposition = `${download ? "attachment" : "inline"}; filename="${asset.originalFilename}"`;
    const body = new Uint8Array(
      asset.bytes.buffer as ArrayBuffer,
      asset.bytes.byteOffset,
      asset.bytes.byteLength,
    );

    return new Response(body, {
      headers: {
        "cache-control": "public, max-age=31536000, immutable",
        "content-disposition": contentDisposition,
        "content-type": asset.contentType,
      },
    });
  } catch {
    return new Response("Imagem nao encontrada.", {
      status: 404,
    });
  }
}
