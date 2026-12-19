// Hosts the Python app (app/server.py) in one Cloudflare Container.
// The container's disk is lost whenever it stops, so this Durable Object holds the lasting copy of all
// saved data. app/store.py loads it at start-up and writes every change back through http://store.internal.
import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";
import { requireSignIn } from "./auth.js";

const PORT = 8790;
const IDLE_MS = 10 * 60 * 1000;
const START_TIMEOUT_MS = 60 * 1000;
const STORE_HOST = "store.internal";
const INSTANCE = { vcpu: 1, memoryMib: 1024, diskMb: 4000 };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The demo video, with byte ranges: Safari and iPhones only play video served in parts.
async function video(request, env) {
  const res = await env.ASSETS.fetch(new Request(new URL(request.url).toString()));
  if (!res.ok) return res;
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const base = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=3600" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
  if (!m || (m[1] === "" && m[2] === "")) {
    return new Response(request.method === "HEAD" ? null : buf, { headers: { ...base, "Content-Length": String(size) } });
  }
  let start = m[1] === "" ? Math.max(0, size - Number(m[2])) : Number(m[1]);
  let end = m[1] !== "" && m[2] !== "" ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { ...base, "Content-Range": `bytes */${size}` } });
  return new Response(request.method === "HEAD" ? null : buf.slice(start, end + 1), {
    status: 206, headers: { ...base, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) } });
}

export default {
  async fetch(request, env) {
    const open = new URL(request.url).pathname;
    if (open === "/tidewise-demo.mp4") return video(request, env);
    if (["/privacy", "/privacy.html", "/favicon.svg", "/apple-touch-icon.png", "/demo", "/demo.html", "/demo-poster.jpg"].includes(open)) return env.ASSETS.fetch(request);   // readable before signing in
    const blocked = await requireSignIn(request, env);
    if (blocked) return blocked;
    const { pathname } = new URL(request.url);
    if ((request.method === "GET" || request.method === "HEAD") && !pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request); // served at the edge: no trip to the container
    }
    // One instance: the app assumes it is the only writer.
    const id = env.TIDEWISE.idFromName("main");
    return env.TIDEWISE.get(id, { locationHint: "weur" }).fetch(request);
  },
};

/** Receives the container's calls to http://store.internal. Not reachable from the internet. */
export class StoreGateway extends WorkerEntrypoint {
  async fetch(request) {
    const { TIDEWISE } = this.env;
    const stub = TIDEWISE.get(TIDEWISE.idFromString(this.ctx.props.id));
    const [, kind, key] = new URL(request.url).pathname.split("/");
    if (kind === "rows" && request.method === "GET") return Response.json(await stub.listRows());
    if (kind === "rows" && request.method === "POST") {
      await stub.putRow(await request.json());
      return Response.json({ ok: true });
    }
    if (kind === "rows" && request.method === "DELETE") {
      const { tbl, id } = await request.json();
      await stub.deleteRow(tbl, id);
      return Response.json({ ok: true });
    }
    if (kind === "assessments" && key && request.method === "GET") {
      const body = await stub.getAssessment(key);
      return body === null ? new Response("not found", { status: 404 }) : new Response(body);
    }
    if (kind === "assessments" && key && request.method === "POST") {
      await stub.putAssessment(key, await request.text());
      return Response.json({ ok: true });
    }
    return new Response("not found", { status: 404 });
  }
}

export class Tidewise extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS rows (
      tbl TEXT NOT NULL, id TEXT NOT NULL, parent TEXT, created REAL, doc TEXT NOT NULL, PRIMARY KEY (tbl, id))`);
    this.sql.exec("CREATE TABLE IF NOT EXISTS assessments (key TEXT PRIMARY KEY, doc TEXT NOT NULL)");
    this.starting = null;
    this.current = false; // true once the container is known to be ready and on the deployed image
    if (ctx.container.running) ctx.blockConcurrencyWhile(() => ctx.container.setInactivityTimeout(IDLE_MS));
  }

  // ---- saved data ----
  listRows() {
    return this.sql.exec("SELECT tbl, id, parent, created, doc FROM rows").toArray();
  }
  putRow({ tbl, id, parent, created, doc }) {
    this.sql.exec("INSERT OR REPLACE INTO rows (tbl, id, parent, created, doc) VALUES (?, ?, ?, ?, ?)",
      tbl, id, parent ?? null, created, doc);
  }
  deleteRow(tbl, id) {
    this.sql.exec("DELETE FROM rows WHERE tbl = ? AND id = ?", tbl, id);
  }
  getAssessment(key) {
    return this.sql.exec("SELECT doc FROM assessments WHERE key = ?", key).toArray()[0]?.doc ?? null;
  }
  putAssessment(key, doc) {
    this.sql.exec("INSERT OR REPLACE INTO assessments (key, doc) VALUES (?, ?)", key, doc);
  }

  // ---- container ----
  async fetch(request) {
    try {
      // Shared by concurrent requests. Not blockConcurrencyWhile: the app calls back into this object to load its data.
      this.starting ??= this.ensureRunning().finally(() => { this.starting = null; });
      await this.starting;
    } catch (e) {
      console.error("Container did not start:", e);
      return new Response("The app is still starting. Reload in a moment.", { status: 503, headers: { "Retry-After": "5" } });
    }
    const url = new URL(request.url);
    url.protocol = "http:";
    return this.ctx.container.getTcpPort(PORT).fetch(new Request(url, request));
  }

  async ensureRunning() {
    const c = this.ctx.container;
    if (c.running && this.current) return;
    const image = c.images.base;
    if (c.running) {
      const info = await c.inspect();
      if (info && info.image && info.image !== image) { // empty while still starting
        // A new version was deployed. Keep the old one until its running assessments finish.
        if (await this.isBusy()) return;
        await c.destroy("New version deployed");
      }
    }
    if (!c.running) {
      this.current = false;
      const store = this.ctx.exports.StoreGateway({ props: { id: this.ctx.id.toString() } });
      await c.interceptOutboundHttp(STORE_HOST, store);
      c.start({
        image,
        instance: INSTANCE,
        enableInternet: true, // satellite imagery from Microsoft Planetary Computer
        env: { STORE_URL: `http://${STORE_HOST}` },
      });
      this.ctx.waitUntil(c.monitor().catch((e) => console.error("Container stopped:", e)));
      await c.setInactivityTimeout(IDLE_MS);
    }
    await this.waitUntilReady();
    this.current = true;
  }

  /** For checking a deploy by hand, from another Worker bound to this class. */
  async status() {
    const c = this.ctx.container;
    return { version: this.env.VERSION.id, current: this.current, running: c.running, image: (await c.inspect())?.image, configured: c.images.base };
  }

  async isBusy() {
    try {
      return (await (await this.jobs()).json()).running.length > 0;
    } catch {
      return false;
    }
  }

  async waitUntilReady() {
    const until = Date.now() + START_TIMEOUT_MS;
    while (Date.now() < until) {
      if (!this.ctx.container.running) throw new Error("exited during start-up");
      try {
        const r = await this.jobs();
        await r.body?.cancel();
        if (r.ok) return;
      } catch { /* not listening yet */ }
      await sleep(300);
    }
    throw new Error("start-up timed out");
  }

  jobs() {
    return this.ctx.container.getTcpPort(PORT).fetch("http://container/api/jobs", { signal: AbortSignal.timeout(5000) });
  }
}
