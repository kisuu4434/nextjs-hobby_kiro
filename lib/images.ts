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

// Supabase Storage via its REST API. The secret key is server-only.
const sbUrl = () => (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const sbKey = () => process.env.SUPABASE_SECRET_KEY || "";
const sbBucket = () => process.env.SUPABASE_BUCKET || "portfolio";
const supabaseEnabled = () => !!(sbUrl() && sbKey());
const sbHeaders = () => ({ Authorization: `Bearer ${sbKey()}`, apikey: sbKey() });
let bucketReady: Promise<void> | undefined;

function ensureBucket() {
  bucketReady ??= fetch(`${sbUrl()}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...sbHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ id: sbBucket(), name: sbBucket(), public: true }),
  }).then(() => undefined, () => { bucketReady = undefined; });
  return bucketReady;
}

async function supabasePut(buf: Buffer, name: string): Promise<string> {
  await ensureBucket(); // creating an existing bucket just fails harmlessly
  const key = `${randomUUID()}-${name}`;
  const res = await fetch(`${sbUrl()}/storage/v1/object/${sbBucket()}/${key}`, {
    method: "POST",
    headers: { ...sbHeaders(), "content-type": "image/webp", "cache-control": "31536000" },
    body: new Uint8Array(buf),
  });
  if (!res.ok) throw new Error(`Supabase upload failed: ${res.status} ${await res.text()}`);
  return `${sbUrl()}/storage/v1/object/public/${sbBucket()}/${key}`;
}

export async function storeFile(buf: Buffer, name: string): Promise<string> {
  if (supabaseEnabled()) return supabasePut(buf, name);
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
    throw new UploadError(
      "Image storage is not configured (set SUPABASE_SECRET_KEY or BLOB_READ_WRITE_TOKEN).",
    );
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
      } else if (supabaseEnabled() && url.startsWith(`${sbUrl()}/storage/`)) {
        const prefix = `/storage/v1/object/public/${sbBucket()}/`;
        const key = url.slice(url.indexOf(prefix) + prefix.length);
        await fetch(`${sbUrl()}/storage/v1/object/${sbBucket()}`, {
          method: "DELETE",
          headers: { ...sbHeaders(), "content-type": "application/json" },
          body: JSON.stringify({ prefixes: [key] }),
        });
      } else if (blobEnabled()) {
        const { del } = await import("@vercel/blob");
        await del(url);
      }
    } catch {
      // File already gone; the DB record is the source of truth.
    }
  }
}

