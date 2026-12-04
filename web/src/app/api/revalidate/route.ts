import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

// Called by WordPress whenever content is saved.
export async function POST(request: Request) {
  const secret = Buffer.from(process.env.REVALIDATE_SECRET ?? "");
  const given = Buffer.from(request.headers.get("x-tse-secret") ?? "");
  if (!secret.length || secret.length !== given.length || !timingSafeEqual(secret, given)) {
    return Response.json({ revalidated: false }, { status: 401 });
  }
  revalidateTag("content", { expire: 0 });
  return Response.json({ revalidated: true });
}
