// Only Netlify Identity determines the storage key. Versioned writes stop a
// stale tab or a second device from silently overwriting a newer result.
import { getStore } from "@netlify/blobs";
import { getUser, verifyRequestOrigin } from "@netlify/identity";
import { parseProgress } from "../../lib/progress/model";

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store", "Vary": "Cookie" } });
export default async function progress(request: Request) {
  if (request.method !== "GET" && request.method !== "PUT") return reply(null, 405);
  if (request.method === "PUT") {
    try { verifyRequestOrigin(request); } catch { return reply(null, 403); }
    if (request.headers.get("content-type") !== "application/json") return reply(null, 415);
  }
  const user = await getUser();
  if (!user || !user.id || user.id !== request.headers.get("x-driver")) return reply(null, 401);
  const store = getStore({ name: "driver-progress", consistency: "strong" });
  if (request.method === "GET") {
    const saved = await store.getWithMetadata(user.id, { type: "json" });
    return reply({ data: saved?.data ?? null, version: saved?.etag ?? null });
  }
  const text = await request.text();
  if (text.length > 64000) return reply(null, 413);
  let payload;
  try { payload = JSON.parse(text); } catch { return reply(null, 400); }
  const data = parseProgress(payload?.data);
  if (!data || !(payload.version === null || typeof payload.version === "string" && payload.version)) return reply(null, 422);
  data.driverName = "";
  const write = await store.setJSON(user.id, data, payload.version ? { onlyIfMatch: payload.version } : { onlyIfNew: true });
  return write.modified ? reply({ version: write.etag }) : reply(null, 409);
}
