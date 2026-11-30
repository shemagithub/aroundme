import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "../db";

const ALLOWED = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

function uploadDir() {
  return path.join(process.cwd(), "public", "images", "uploads");
}

function publicPath(filename: string) {
  return `/images/uploads/${filename}`;
}

function safeName(original: string, mime: string) {
  const base = original
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
  const ext = EXT[mime] || "jpg";
  const stamp = `${Date.now()}-${randomBytes(3).toString("hex")}`;
  return `${base || "image"}-${stamp}.${ext}`;
}

async function registerMedia(filePath: string, label: string, category: string) {
  try {
    await prisma.mediaAsset.upsert({
      where: { path: filePath },
      update: { label, category, alt: label },
      create: { path: filePath, label, category, alt: label },
    });
  } catch {
    /* media catalog is optional */
  }
}

export async function saveUploadedFile(file: File, category = "uploads") {
  const mime = file.type || "image/jpeg";
  if (!ALLOWED.has(mime)) {
    throw new Error("Only JPG, PNG, WEBP, GIF, or SVG images are allowed");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Image must be under 8MB");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = safeName(file.name || "upload", mime);
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);

  const url = publicPath(filename);
  const label = file.name?.replace(/\.[^.]+$/, "") || filename;
  await registerMedia(url, label, category);
  return { path: url, filename, bytes: buffer.length };
}

export async function importImageFromUrl(url: string, category = "uploads") {
  const trimmed = url.trim();
  if (!trimmed) throw new Error("Image URL required");

  if (trimmed.startsWith("/images/")) {
    return { path: trimmed, filename: path.basename(trimmed), bytes: 0 };
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error("Use a full http(s) URL or a /images/… path");
  }

  const res = await fetch(trimmed, {
    headers: { "User-Agent": "PenielQueAdmin/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error("Could not download that image URL");

  const mime = (res.headers.get("content-type") || "image/jpeg").split(";")[0].trim();
  if (!ALLOWED.has(mime)) {
    throw new Error("URL is not a supported image type");
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length > 8 * 1024 * 1024) {
    throw new Error("Image must be under 8MB");
  }

  const urlName = path.basename(new URL(trimmed).pathname) || "remote";
  const filename = safeName(urlName, mime);
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);

  const filePath = publicPath(filename);
  await registerMedia(filePath, urlName, category);
  return { path: filePath, filename, bytes: buffer.length };
}
