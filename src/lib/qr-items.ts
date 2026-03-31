import { getDb } from "@/lib/db";
import { removeImageFromR2, uploadImageToR2 } from "@/lib/r2";
import { normalizeHttpUrl } from "@/lib/url";

const TABLE_NAME = "qr_destinations";
const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export type QrItemKind = "image" | "link";

export type QrItemRecord = {
  id: string;
  slug: string;
  kind: QrItemKind;
  title: string | null;
  target_url: string | null;
  image_key: string | null;
  mime_type: string | null;
  original_filename: string | null;
  created_at: string;
};

function normalizeOptionalText(value?: string | null) {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : null;
}

function sanitizeSlug(rawValue: string) {
  const normalizedValue = rawValue
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "");

  if (normalizedValue.length < 4 || normalizedValue.length > 48) {
    throw new Error("Use um identificador entre 4 e 48 caracteres.");
  }

  return normalizedValue;
}

function createRandomSlug() {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 8);
}

function createImageObjectKey(slug: string, file: File) {
  const fileNameParts = file.name.split(".");
  const extensionFromName = fileNameParts.at(-1)?.toLowerCase();
  const extensionFromMimeType = file.type.split("/").at(-1)?.toLowerCase();
  const extension = extensionFromName || extensionFromMimeType || "bin";

  return `qr-${slug}.${extension}`;
}

function isSlugConflict(error: { code?: string } | null) {
  return error?.code === "23505";
}

async function insertDestinationRecord(
  payload: Omit<QrItemRecord, "created_at" | "id" | "slug"> & {
    slug?: string | null;
  },
) {
  const db = getDb();
  const requestedSlug = normalizeOptionalText(payload.slug);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const slug = requestedSlug ? sanitizeSlug(requestedSlug) : createRandomSlug();

    try {
      const rows = await db<QrItemRecord[]>`
        insert into ${db(TABLE_NAME)} (
          slug,
          kind,
          title,
          target_url,
          image_key,
          mime_type,
          original_filename
        )
        values (
          ${slug},
          ${payload.kind},
          ${payload.title},
          ${payload.target_url},
          ${payload.image_key},
          ${payload.mime_type},
          ${payload.original_filename}
        )
        returning
          id,
          slug,
          kind,
          title,
          target_url,
          image_key,
          mime_type,
          original_filename,
          created_at
      `;

      if (rows[0]) {
        return rows[0];
      }
    } catch (error) {
      if (isSlugConflict(error as { code?: string } | null)) {
        if (requestedSlug) {
          throw new Error("Esse link personalizado ja esta em uso.");
        }

        continue;
      }

      throw new Error(
        error instanceof Error
          ? error.message
          : "Nao foi possivel salvar a rota agora.",
      );
    }
  }

  throw new Error("Nao foi possivel gerar um link unico agora.");
}

export async function createLinkDestination({
  slug,
  targetUrl,
  title,
}: {
  slug?: string;
  targetUrl: string;
  title?: string;
}) {
  const validation = normalizeHttpUrl(targetUrl);

  if (validation.errorMessage || !validation.normalizedValue) {
    throw new Error(
      validation.errorMessage || "Nao foi possivel validar o link informado.",
    );
  }

  return insertDestinationRecord({
    slug,
    kind: "link",
    title: normalizeOptionalText(title),
    target_url: validation.normalizedValue,
    image_key: null,
    mime_type: null,
    original_filename: null,
  });
}

export async function createImageDestination({
  file,
  slug,
  title,
}: {
  file: File;
  slug?: string;
  title?: string;
}) {
  if (!file) {
    throw new Error("Envie uma imagem para criar a rota.");
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    throw new Error("Use PNG, JPG, WEBP, GIF ou AVIF.");
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("A imagem precisa ter no maximo 8 MB.");
  }

  const requestedSlug = normalizeOptionalText(slug);
  const nextSlug = requestedSlug
    ? sanitizeSlug(requestedSlug)
    : createRandomSlug();
  const objectKey = createImageObjectKey(nextSlug, file);
  const uploadedImage = await uploadImageToR2({
    file,
    key: objectKey,
  });

  try {
    return await insertDestinationRecord({
      slug: nextSlug,
      kind: "image",
      title: normalizeOptionalText(title),
      target_url: null,
      image_key: uploadedImage.key,
      mime_type: uploadedImage.contentType,
      original_filename: uploadedImage.originalFilename,
    });
  } catch (error) {
    await removeImageFromR2(objectKey).catch(() => undefined);
    throw error;
  }
}

export async function getQrDestinationBySlug(slug: string) {
  const db = getDb();

  try {
    const rows = await db<QrItemRecord[]>`
      select
        id,
        slug,
        kind,
        title,
        target_url,
        image_key,
        mime_type,
        original_filename,
        created_at
      from ${db(TABLE_NAME)}
      where slug = ${slug}
      limit 1
    `;

    return rows[0] || null;
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? error.message
        : "Nao foi possivel buscar esse link.",
    );
  }
}
