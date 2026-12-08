// Sharp Lists sync service. One Durable Object holds one shared list.
// There are no accounts. The secret is the long random id in the share link.
//
//   GET  /s/<id>            -> { rev, list }         (404 if the list does not exist)
//   GET  /s/<id>?rev=<n>    -> { rev }               (same rev as the server: no list sent)
//   PUT  /s/<id>            -> body { baseRev, list } (200 { rev } or 409 { rev, list })
//
// A PUT works only if baseRev is the rev the client last saw. Then the Durable Object
// handles one request at a time, so two phones can never overwrite each other.

const MAX_BYTES = 256 * 1024;
const KEEP_MS = 365 * 24 * 3600 * 1000; // a list nobody touches for a year is deleted
const ID_RE = /^[A-Za-z0-9_-]{20,64}$/;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const m = new URL(request.url).pathname.match(/^\/s\/([^/]+)$/);
    if (!m || !ID_RE.test(m[1])) return json({ error: "not_found" }, 404);
    return env.LISTS.get(env.LISTS.idFromName(m[1])).fetch(request);
  },
};

export class SharedList {
  constructor(ctx) { this.ctx = ctx; }

  async fetch(request) {
    const st = this.ctx.storage;
    const rev = (await st.get("rev")) || 0;
    if (request.method === "GET") {
      const want = new URL(request.url).searchParams.get("rev");
      if (!rev) return json({ error: "not_found" }, 404);
      if (want !== null && Number(want) === rev) return json({ rev });
      return json({ rev, list: await st.get("list") });
    }
    if (request.method === "PUT") {
      const text = await request.text();
      if (text.length > MAX_BYTES) return json({ error: "too_big" }, 413);
      let body;
      try { body = JSON.parse(text); } catch { return json({ error: "bad_json" }, 400); }
      const list = body && body.list;
      if (!list || typeof list !== "object" || !Array.isArray(list.sections) || typeof list.id !== "string") return json({ error: "bad_list" }, 400);
      if (Number(body.baseRev) !== rev) return json({ rev, list: await st.get("list") }, 409);
      await st.put({ rev: rev + 1, list });
      await st.setAlarm(Date.now() + KEEP_MS);
      return json({ rev: rev + 1 });
    }
    return json({ error: "method" }, 405);
  }

  async alarm() { await this.ctx.storage.deleteAll(); }
}
