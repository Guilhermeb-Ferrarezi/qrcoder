import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getServerEnv } from "@/lib/env";

function sanitizeFilename(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]+/g, "-") || "arquivo";
}

function createR2Client() {
  const env = getServerEnv();

  return new S3Client({
    region: "auto",
    endpoint: `https://${env.cloudflareAccountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.cloudflareAccessKeyId,
      secretAccessKey: env.cloudflareSecretAccessKey,
    },
  });
}

export async function uploadImageToR2({
  file,
  key,
}: {
  file: File;
  key: string;
}) {
  const env = getServerEnv();
  const client = createR2Client();
  const bytes = new Uint8Array(await file.arrayBuffer());

  await client.send(
    new PutObjectCommand({
      Bucket: env.cloudflareBucketName,
      Key: key,
      Body: bytes,
      CacheControl: "public, max-age=31536000, immutable",
      ContentDisposition: `inline; filename="${sanitizeFilename(file.name)}"`,
      ContentType: file.type || "application/octet-stream",
      Metadata: {
        "original-filename": sanitizeFilename(file.name),
      },
    }),
  );

  return {
    key,
    contentType: file.type || "application/octet-stream",
    originalFilename: sanitizeFilename(file.name),
  };
}

export async function getImageFromR2(key: string) {
  const env = getServerEnv();
  const client = createR2Client();
  const response = await client.send(
    new GetObjectCommand({
      Bucket: env.cloudflareBucketName,
      Key: key,
    }),
  );

  if (!response.Body) {
    return null;
  }

  return {
    bytes: await response.Body.transformToByteArray(),
    contentType: response.ContentType || "application/octet-stream",
    originalFilename: response.Metadata?.["original-filename"] || key,
  };
}

export async function removeImageFromR2(key: string) {
  const env = getServerEnv();
  const client = createR2Client();

  await client.send(
    new DeleteObjectCommand({
      Bucket: env.cloudflareBucketName,
      Key: key,
    }),
  );
}
