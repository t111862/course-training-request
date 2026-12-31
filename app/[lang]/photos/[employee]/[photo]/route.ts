import { openPhoto } from "@/lib/photos-db";

/** Shows a photo to its owner and their managers. The database checks who asks. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/[lang]/photos/[employee]/[photo]">,
) {
  const { employee, photo } = await params;
  const content = await openPhoto(`${employee}/${photo}`);
  if (!content) return new Response(null, { status: 404 });
  return new Response(content, {
    headers: {
      "content-type": "image/jpeg",
      "x-content-type-options": "nosniff",
      // Never kept, so the next person on this computer cannot see it.
      "cache-control": "private, no-store",
    },
  });
}
