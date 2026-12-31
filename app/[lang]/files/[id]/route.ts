import { openFile } from "@/lib/attachments-db";

/** Downloads a file of a request. The database checks who asks. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/[lang]/files/[id]">,
) {
  const id = Number((await params).id);
  const file = Number.isSafeInteger(id) ? await openFile(id) : null;
  if (!file) return new Response(null, { status: 404 });
  return new Response(file.content, {
    headers: {
      "content-type": file.type,
      // Always saved, never opened as a page of this site.
      "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, (sign) => `%${sign.charCodeAt(0).toString(16)}`)}`,
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}
