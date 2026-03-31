import { EnvConfigError } from "@/lib/env";
import {
  createImageDestination,
  createLinkDestination,
} from "@/lib/qr-items";

export const runtime = "nodejs";

function parseOptionalText(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function toResponseItem(record: Awaited<ReturnType<typeof createLinkDestination>>) {
  return {
    slug: record.slug,
    kind: record.kind,
    title: record.title,
    targetUrl: record.target_url,
    imagePath: record.image_key
      ? `/api/media/${encodeURIComponent(record.image_key)}`
      : null,
    originalFilename: record.original_filename,
    shortPath: `/q/${encodeURIComponent(record.slug)}`,
  };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const kind = formData.get("kind");
    const title = parseOptionalText(formData.get("title"));
    const slug = parseOptionalText(formData.get("slug"));

    if (kind === "link") {
      const targetUrl = parseOptionalText(formData.get("targetUrl"));

      if (!targetUrl) {
        return Response.json(
          {
            error: "Informe uma URL ou envie uma foto para criar a rota.",
          },
          {
            status: 400,
          },
        );
      }

      const record = await createLinkDestination({
        slug,
        title,
        targetUrl,
      });

      return Response.json(
        {
          item: toResponseItem(record),
        },
        {
          status: 201,
        },
      );
    }

    if (kind === "image") {
      const imageFile = formData.get("imageFile");

      if (!(imageFile instanceof File)) {
        return Response.json(
          {
            error: "Selecione uma imagem antes de enviar.",
          },
          {
            status: 400,
          },
        );
      }

      const record = await createImageDestination({
        slug,
        title,
        file: imageFile,
      });

      return Response.json(
        {
          item: toResponseItem(record),
        },
        {
          status: 201,
        },
      );
    }

    return Response.json(
      {
        error: "Escolha entre link ou imagem para continuar.",
      },
      {
        status: 400,
      },
    );
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return Response.json(
        {
          error: error.message,
        },
        {
          status: 500,
        },
      );
    }

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Nao foi possivel criar a rota curta agora.",
      },
      {
        status: 500,
      },
    );
  }
}
