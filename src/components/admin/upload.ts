"use client";

/** Resize and convert large photos in the browser before upload (keeps storage and page weight small). */
export async function compressImage(file: File, maxSide = 1920): Promise<{ blob: Blob; width?: number; height?: number; name: string }> {
  const compressible = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  if (!compressible) return { blob: file, name: file.name };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { blob: file, name: file.name };
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  // Small images that are already efficient are uploaded unchanged
  if (scale === 1 && file.size < 250 * 1024) return { blob: file, width, height, name: file.name };
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.82));
  if (!blob || blob.size >= file.size) return { blob: file, width, height, name: file.name };
  return { blob, width, height, name: file.name.replace(/\.\w+$/, "") + ".webp" };
}

export async function uploadImage(file: File, opts: { maxSide?: number; alt?: string } = {}): Promise<string> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") throw new Error("Please choose a JPG, PNG, WebP, GIF or ICO image.");
  if (file.size > 25 * 1024 * 1024) throw new Error("This file is too large. Choose an image under 25 MB.");
  const { blob, width, height, name } = await compressImage(file, opts.maxSide);
  const fd = new FormData();
  fd.append("file", blob, name);
  if (width) fd.append("width", String(width));
  if (height) fd.append("height", String(height));
  if (opts.alt) fd.append("alt", opts.alt);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error || "Upload failed. Please try again.");
  return data.url;
}
