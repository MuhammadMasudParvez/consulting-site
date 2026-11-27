import { requireAdmin } from "@/lib/auth/session";
import { all } from "@/lib/db";
import { findUsedMedia } from "@/lib/media-usage";
import { Empty, Notice, PageHeader, StatusPill } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm";
import { CopyUrl, MediaUploader } from "@/components/admin/media-tools";
import { deleteMedia, deleteUnusedMedia } from "../../actions";
import { formatDate } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ removed?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [files, used] = await Promise.all([
    all<{ id: string; filename: string; size: number; created_at: string }>("SELECT id, filename, size, created_at FROM media ORDER BY created_at DESC LIMIT 500"),
    findUsedMedia(),
  ]);
  const total = files.reduce((n, f) => n + f.size, 0);
  const unused = files.filter((f) => !used.has(f.id)).length;
  return (
    <>
      {sp.removed !== undefined && <Notice>Removed {sp.removed} unused file(s).</Notice>}
      <PageHeader
        title="Media library"
        description={`All uploaded images. ${files.length} files using ${(total / 1024 / 1024).toFixed(1)} MB of the 1 GB free storage.`}
        actions={
          <>
            {unused > 0 && <ConfirmButton action={deleteUnusedMedia} title={`Delete ${unused} unused file(s)?`} body="Files that are not used anywhere on the website will be permanently deleted." confirmLabel="Delete unused" className="inline-flex items-center gap-2 rounded border border-red-700/30 bg-white px-4 py-2.5 text-sm font-semibold text-red-700">Delete {unused} unused</ConfirmButton>}
            <MediaUploader />
          </>
        }
      />
      {files.length === 0 ? <Empty title="No images yet">Images you upload anywhere in the dashboard appear here.</Empty> : (
        <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {files.map((f) => (
            <li key={f.id} className="overflow-hidden rounded-lg border border-line bg-white">
              <a href={`/media/${f.id}`} target="_blank" className="block aspect-[4/3] bg-paper"><img src={`/media/${f.id}`} alt={f.filename} loading="lazy" className="h-full w-full object-contain" /></a>
              <div className="p-3">
                <p className="truncate text-sm font-semibold" title={f.filename}>{f.filename}</p>
                <p className="text-xs text-muted">{(f.size / 1024).toFixed(0)} KB, {formatDate(f.created_at, { day: "numeric", month: "short", year: "numeric" })}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  {used.has(f.id) ? <StatusPill tone="green">In use</StatusPill> : <StatusPill tone="gray">Not used</StatusPill>}
                  <div className="flex">
                    <CopyUrl url={`/media/${f.id}`} />
                    <ConfirmButton action={deleteMedia.bind(null, f.id)} title="Delete this image?" body={used.has(f.id) ? "This image is used on your website. After deleting, it will appear broken there until you choose another image." : "The image will be permanently deleted."} className="rounded px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</ConfirmButton>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
