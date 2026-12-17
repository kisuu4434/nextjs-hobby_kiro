import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["jpeg", "png", "webp"]);

export class UploadError extends Error {}

/** Validates by decoding the bytes (not the extension) and returns web-sized WebP files. */
export async function processImage(file: File) {
  if (file.size === 0) throw new UploadError("Photo is required.");
  if (file.size > MAX_BYTES) throw new UploadError("Photo must be 5 MB or smaller.");
  const input = Buffer.from(await file.arrayBuffer());
  let format: string | undefined;
  try {
    format = (await sharp(input).metadata()).format;
  } catch {
    throw new UploadError("Photo must be a JPG, PNG or WebP image.");
  }
  if (!format || !ALLOWED.has(format)) {
    throw new UploadError("Photo must be a JPG, PNG or WebP image.");
  }
  const base = sharp(input, { limitInputPixels: 50_000_000 }).rotate();
  const [full, thumb] = await Promise.all([
    base.clone().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(),
    base.clone().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer(),
  ]);
  return { full, thumb };
}

const blobEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export async function storeFile(buf: Buffer, name: string): Promise<string> {
  if (blobEnabled()) {
    const { put } = await import("@vercel/blob");
    const res = await put(`portfolio/${name}`, buf, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: true,
    });
    return res.url;
  }
  if (process.env.NODE_ENV === "production") {
    throw new UploadError("Image storage is not configured (BLOB_READ_WRITE_TOKEN).");
  }
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const file = `${randomUUID()}-${name}`;
  await writeFile(path.join(dir, file), buf);
  return `/uploads/${file}`;
}

export async function saveImages(full: Buffer, thumb: Buffer) {
  const id = randomUUID();
  const [image_url, thumbnail_url] = await Promise.all([
    storeFile(full, `${id}.webp`),
    storeFile(thumb, `${id}-thumb.webp`),
  ]);
  return { image_url, thumbnail_url };
}

export async function removeFiles(urls: (string | null | undefined)[]) {
  for (const url of urls) {
    if (!url) continue;
    try {
      if (url.startsWith("/uploads/")) {
        const name = path.basename(url);
        await unlink(path.join(process.cwd(), "public", "uploads", name));
      } else if (blobEnabled()) {
        const { del } = await import("@vercel/blob");
        await del(url);
      }
    } catch {
      // File already gone; the DB record is the source of truth.
    }
  }
}

