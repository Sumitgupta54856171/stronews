import { SUPPORT_EMAIL } from "@/lib/site-config";

export function POST() {
  return Response.json(
    { error: `Please send your message to ${SUPPORT_EMAIL}.` },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
