import { getCurrentAdmin } from "@/lib/auth/session";
import { getEnv } from "@/lib/cf";
import { run } from "@/lib/db";
import { isSameOrigin, logActivity } from "@/lib/security";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB after in-browser compression

function sniff(b: Uint8Array): { ext: string; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return { ext: "gif", type: "image/gif" };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { ext: "webp", type: "image/webp" };
  if (b[0] === 0x00 && b[1] === 0x00 && b[2] === 0x01 && b[3] === 0x00) return { ext: "ico", type: "image/x-icon" };
  return null; // SVG and everything else is rejected on purpose (SVG can contain scripts)
}

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await getCurrentAdmin();
  if (!user) return json({ error: "Please sign in again." }, 401);
  if (!(await isSameOrigin(request))) return json({ error: "Request blocked." }, 403);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Could not read the upload." }, 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) return json({ error: "No file was received." }, 400);
  if (file.size === 0) return json({ error: "The file is empty." }, 400);
  if (file.size > MAX_BYTES) return json({ error: "This image is larger than 4 MB. Please choose a smaller image." }, 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return json({ error: "Only JPG, PNG, WebP, GIF and ICO images are allowed." }, 415);

  const width = Number(form.get("width")) || null;
  const height = Number(form.get("height")) || null;
  const alt = String(form.get("alt") ?? "").slice(0, 200);
  const name = (file.name || "image").replace(/[^\w.\- ]+/g, "").slice(0, 120) || "image";
  const rand = crypto.getRandomValues(new Uint8Array(12));
  const id = `${Array.from(rand, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 20)}.${kind.ext}`;

  const env = await getEnv();
  try {
    await env.MEDIA.put(id, bytes, { metadata: { contentType: kind.type } });
  } catch {
    return json({ error: "Storage is full or temporarily unavailable. Try again later, or delete unused images in Media." }, 507);
  }
  await run("INSERT INTO media (id, filename, content_type, size, width, height, alt) VALUES (?, ?, ?, ?, ?, ?, ?)", id, name, kind.type, bytes.length, width, height, alt);
  await logActivity(user.id, "upload", "media", id, name);
  return json({ url: `/media/${id}`, id });
}
