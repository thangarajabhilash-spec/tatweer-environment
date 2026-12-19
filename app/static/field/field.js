// Works with no signal: plots, drafts and photos live in IndexedDB on this device until the person submits them.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const localDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const niceDate = d => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const newId = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, "0")).join("");

const opening = new Promise((ok, no) => {
  const r = indexedDB.open("tidewise-field", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("walks", { keyPath: "id" }); r.result.createObjectStore("kv"); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function db(store, mode, fn) {
  const d = await opening;
  return new Promise((ok, no) => {
    const t = d.transaction(store, mode), r = fn(t.objectStore(store));
    t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error || new Error("This device could not save. Free some storage and try again."));
  });
}
const saveWalk = w => db("walks", "readwrite", s => s.put(w));
let BUNDLE = null, WALKS = [], ONLINE = false, SIGNED_OUT = false, BUSY = false, MESSAGE = "";

async function reach(path, opts = {}, ms = 8000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { return await fetch(path, { ...opts, signal: c.signal, cache: "no-store" }); } finally { clearTimeout(t); }
}
async function refresh() {
  try {
    const r = await reach("/api/field/plots"); SIGNED_OUT = r.status === 401; if (!r.ok) throw 0;
    BUNDLE = await r.json(); ONLINE = true;
    await db("kv", "readwrite", s => s.put(BUNDLE, "bundle"));
  } catch { ONLINE = false; }
  net();
}
function net() {
  if (SIGNED_OUT) return $("#net").innerHTML = `Signed out. <a href="/login">Sign in to submit</a>`;   // the sign-in page is never served from the saved copy
  $("#net").textContent = ONLINE ? "Connected to Tidewise" : "Offline. Answers stay on this device";
}

const STATE = { draft: "Draft", ready: "Ready to submit", sent: "Submitted", failed: "Not accepted" };
function home() {
  if (!BUNDLE) return $("#main").innerHTML = `<h2>No plots saved yet</h2><p>Open this app once with a connection before you leave. It saves your plots for use without signal.</p><button id="again">Try again</button>`,
    $("#again").onclick = async () => { await refresh(); home(); };
  const ready = WALKS.filter(w => w.state === "ready" || w.state === "failed"), gone = WALKS.filter(w => w.state !== "sent" && !BUNDLE.plots.some(p => p.id === w.plot_id));
  const last = id => WALKS.filter(w => w.plot_id === id).sort((a, b) => b.walked_at.localeCompare(a.walked_at))[0];
  const groups = Map.groupBy ? Map.groupBy(BUNDLE.plots, p => p.project) : BUNDLE.plots.reduce((m, p) => m.set(p.project, [...(m.get(p.project) || []), p]), new Map());
  const row = (id, name, sub) => { const w = last(id); return `<button class="plot" data-p="${esc(id)}"><span><b>${esc(name)}</b><small>${sub}${w ? `, walked ${niceDate(w.date)}` : ""}</small>${w?.error ? `<small class="err">${esc(w.error)}</small>` : ""}</span>${w ? `<span class="tag ${w.state}">${STATE[w.state]}</span>` : ""}</button>`; };
  $("#main").innerHTML = `<h2>Which plot are you on?</h2><p class="muted">Plots saved ${new Date(BUNDLE.saved_at * 1000).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}.</p>
    ${BUNDLE.plots.length ? [...groups].map(([g, ps]) => `<section class="plots"><h3>${esc(g)}</h3>${ps.map(p => row(p.id, p.name, `${p.area_ha} ha`)).join("")}</section>`).join("") : "<p>Draw a plot in Tidewise first, then update this list.</p>"}
    ${gone.length ? `<section class="plots"><h3>No longer in Tidewise</h3>${[...new Set(gone.map(w => w.plot_id))].map(id => row(id, last(id).plot_name, "Saved on this device")).join("")}</section>` : ""}
    <button class="ghost" id="upd">Update plots</button>
    <div class="dock"><div><span id="msg" role="status">${esc(MESSAGE) || (ready.length ? `${ready.length} walk${ready.length > 1 ? "s" : ""} waiting on this device` : "Nothing waiting to submit")}</span><button id="send" ${!ready.length || BUSY ? "disabled" : ""}>${BUSY ? "Submitting" : "Submit"}</button></div></div>`;
  $$("[data-p]").forEach(b => b.onclick = () => location.hash = "plot=" + b.dataset.p);
  $("#upd").onclick = async () => { await refresh(); MESSAGE = ONLINE ? "Plots updated." : SIGNED_OUT ? "Sign in to update the plots." : "No connection. Using the saved plots."; home(); };
  $("#send").onclick = submit;
}

async function submit() {
  if (BUSY) return;
  BUSY = true; MESSAGE = ""; home();
  let sent = 0, refused = 0, lost = false;
  for (const w of WALKS.filter(w => w.state === "ready" || w.state === "failed")) {
    const { state, error, plot_name, ...body } = w;
    try {
      const r = await reach("/api/field/visits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, 60000);
      const j = await r.json();
      if (r.status === 401) { SIGNED_OUT = true; throw 0; }
      if (r.status >= 500) throw 0;
      if (r.ok) { Object.assign(w, { state: "sent", error: null, photos: [] }); sent++; track("field walk submitted"); }      // photos are dropped only once Tidewise has them
      else { Object.assign(w, { state: "failed", error: j.error }); refused++; }
      await saveWalk(w);
    } catch { lost = true; break; }
  }
  BUSY = false;
  MESSAGE = SIGNED_OUT ? "Sign in first, then submit. Your walks are safe on this device." : lost ? `${sent ? `${sent} submitted. ` : ""}No connection. The rest is safe on this device.` : refused ? `${sent} submitted, ${refused} not accepted.` : `${sent} walk${sent === 1 ? "" : "s"} submitted.`;
  await refresh(); home();
}

// Distance and shape on a flat local grid in metres, good enough for a planting block
const flat = (p, o) => [(p[0] - o[0]) * 111320 * Math.cos(o[1] * Math.PI / 180), (p[1] - o[1]) * 110540];
function inside([x, y], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) hit = !hit; }
  return hit;
}
function toEdge([x, y], ring) {
  return Math.min(...ring.slice(1).map((b, i) => { const a = ring[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); }));
}
function where(p, loc) {
  const ring = p.polygon.map(c => flat(c, p.centroid)), me = loc && flat([loc.lon, loc.lat], p.centroid);
  const pts = me && toEdge(me, ring) < 2000 ? [...ring, me] : ring, xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const half = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 * 1.25 || 10, cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const svg = `<svg viewBox="${cx - half} ${-cy - half} ${2 * half} ${2 * half}" role="img" aria-label="Plot outline, north up"><polygon points="${ring.map(([x, y]) => `${x},${-y}`).join(" ")}" fill="var(--stand-soft)" stroke="var(--stand)" stroke-width="${half * .03}"/>${me && pts.length > ring.length ? `<circle cx="${me[0]}" cy="${-me[1]}" r="${half * .07}" fill="var(--accent)"/>` : ""}</svg>`;
  if (!me) return svg + `<div><p class="muted">North is up.</p>`;
  const d = toEdge(me, ring), text = inside(me, ring) ? "You are inside the plot." : d < 1000 ? `You are ${Math.round(d)} m outside the plot.` : `You are ${(d / 1000).toFixed(1)} km from the plot.`;
  return svg + `<div><p><b>${text}</b><br><span class="muted">Accurate to about ${Math.round(loc.accuracy)} m.</span></p>`;
}

async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  for (const q of [.72, .55, .4, .25, .1]) { const s = c.toDataURL("image/jpeg", q); if (s.length <= 480000) return s; }
  throw new Error("too large");   // redrawing also removes the hidden location data phones add
}

async function plotPage(id) {
  const p = BUNDLE?.plots.find(x => x.id === id), open = WALKS.find(w => w.plot_id === id && w.state !== "sent");
  if (!p && !open) return location.hash = "";
  const now = new Date();
  const w = open || { id: newId(), plot_id: id, plot_name: p.name, state: "draft", walked_at: now.toISOString(), date: localDate(now), walker: localStorage.walker || "", answers: {}, water: null, counted: null, alive: null, location: null, photos: [] };
  w.values ||= {}; w.new_fields ||= [];
  if (w.state === "failed") w.state = "draft";
  let stored = !!open, writing = Promise.resolve();
  const keep = () => {
    if (!stored) { stored = true; WALKS.push(w); }
    writing = writing.then(() => saveWalk(w)).then(() => count(), e => { $("#msg").innerHTML = `<b class="err">${esc(e.message)}</b>`; throw e; });
    return writing.catch(() => { writing = Promise.resolve(); throw 0; });
  };
  const soft = () => { w.state = "draft"; return keep().catch(() => {}); };
  const checks = BUNDLE.checks, choice = (name, o, cur) => `<label class="choice"><input type="radio" name="${name}" value="${o.id}" ${cur === o.id ? "checked" : ""}>${esc(o.label)}</label>`;
  const count = () => { const n = Object.keys(w.answers).length; $("#msg").textContent = n ? `${n} of ${checks.length} checks, saved on this device` : "Answer at least one check"; $("#done").disabled = !n; };
  $("#main").innerHTML = `<button class="text" id="back">All plots</button><h2>${esc(p?.name || w.plot_name)}</h2><p class="muted">${p ? `${p.area_ha} ha, ${esc(p.project)}` : "This plot is no longer in Tidewise."}</p>
    ${p ? `<section class="card where" id="where"></section>` : ""}
    <section class="card"><fieldset><legend><h3>Water on the plot now</h3><span>Helps us check the satellite result.</span></legend>${BUNDLE.water.map(o => choice("water", o, w.water)).join("")}</fieldset></section>
    ${checks.map(c => `<section class="card"><fieldset><legend><h3>${esc(c.title)}</h3><span>${esc(c.ask)}</span></legend>${c.options.map(o => choice(c.key, o, w.answers[c.key])).join("")}<button class="text" data-clear="${c.key}" ${w.answers[c.key] ? "" : "hidden"}>Clear answer</button></fieldset></section>`).join("")}
    <section class="card"><h3>Sapling count</h3><p class="muted">Optional. Count a sample, then how many of those are alive.</p><div class="two"><div><label class="lab" for="counted">Counted</label><input type="number" inputmode="numeric" min="1" step="1" id="counted" value="${w.counted ?? ""}"></div><div><label class="lab" for="alive">Alive</label><input type="number" inputmode="numeric" min="0" step="1" id="alive" value="${w.alive ?? ""}"></div></div></section>
    <section class="card"><h3>Measurements</h3><p class="muted">Optional. Fields your project tracks over time. Add one if it is missing.</p><div id="meas"></div>
      <button class="ghost" id="addm">Add a field</button></section>
    <section class="card"><h3>Photos</h3><p class="muted">Optional, up to 3.</p><label class="file" id="addp">Add photo<input type="file" accept="image/*" capture="environment" id="photo"></label><div class="photos ph-no-capture" id="photos"></div></section>
    <section class="card"><label class="lab" for="walker">Your name</label><input type="text" id="walker" autocomplete="name" value="${esc(w.walker)}"></section>
    <p id="err" class="err" role="alert"></p>${open ? `<button class="text" id="drop">Delete this walk</button>` : ""}
    <div class="dock"><div><span id="msg" role="status"></span><button id="done">Finish walk</button></div></div>`;
  count(); scrollTo(0, 0);
  const draw = () => {
    if (!p) return;
    $("#where").innerHTML = where(p, w.location) + `<button class="ghost" id="gps">${w.location ? "Update position" : "Record my position"}</button></div>`;
    $("#gps").onclick = () => { $("#gps").disabled = true; $("#gps").textContent = "Finding you";
      navigator.geolocation.getCurrentPosition(g => { w.location = { lat: g.coords.latitude, lon: g.coords.longitude, accuracy: g.coords.accuracy }; soft(); draw(); },
        e => { draw(); $("#err").textContent = ""; $("#where div").insertAdjacentHTML("beforeend", `<p class="err">${e.code === 1 ? "Location is blocked. Allow it in the browser settings." : "No position yet. Try again in the open."}</p>`); }, { enableHighAccuracy: true, timeout: 30000 }); };
  };
  const pics = () => { $("#photos").innerHTML = w.photos.map((s, i) => `<figure><img src="${s}" alt="Photo ${i + 1}"><button class="text" data-x="${i}">Remove</button></figure>`).join(""); $("#addp").hidden = w.photos.length >= 3;
    $$("[data-x]").forEach(b => b.onclick = () => { w.photos.splice(+b.dataset.x, 1); soft(); pics(); }); };
  const fields = () => [...(p?.log_fields || []), ...w.new_fields];
  const meas = () => {
    $("#meas").innerHTML = fields().map((f, i) => `<div><label class="lab" for="m${i}">${esc(f.name)}${f.unit ? ` (${esc(f.unit)})` : ""}</label><input type="text" inputmode="decimal" id="m${i}" data-m="${esc(f.name)}" value="${esc(w.values[f.name] ?? "")}"></div>`).join("")
      || `<p class="muted">No fields yet.</p>`;
    $$("[data-m]").forEach(i => i.oninput = () => { if (i.value.trim()) w.values[i.dataset.m] = i.value.trim(); else delete w.values[i.dataset.m]; soft(); });
  };
  $("#addm").onclick = () => {
    const box = document.createElement("div"); box.className = "two";
    box.innerHTML = `<div><label class="lab" for="nm">Field name</label><input type="text" id="nm"></div><div><label class="lab" for="nu">Unit</label><input type="text" id="nu" placeholder="e.g. ppt"></div><button class="ghost" id="nmok">Add</button>`;
    $("#addm").replaceWith(box); $("#nm").focus();
    $("#nmok").onclick = () => { const name = $("#nm").value.trim(); if (!name) return;
      if (!fields().some(f => f.name.toLowerCase() === name.toLowerCase())) w.new_fields.push({ name, unit: $("#nu").value.trim() });
      soft(); box.outerHTML = `<button class="ghost" id="addm">Add a field</button>`; plotPage(id); };
  };
  draw(); pics(); meas();
  $$("#main input[type=radio]").forEach(i => i.onchange = () => { if (i.name === "water") w.water = i.value; else { w.answers[i.name] = i.value; $(`[data-clear="${i.name}"]`).hidden = false; } soft(); });
  $$("[data-clear]").forEach(b => b.onclick = () => { delete w.answers[b.dataset.clear]; $$(`[name="${b.dataset.clear}"]`).forEach(i => i.checked = false); b.hidden = true; soft(); });
  for (const k of ["counted", "alive"]) $("#" + k).oninput = e => { w[k] = e.target.value === "" ? null : +e.target.value; soft(); };
  $("#walker").oninput = e => { w.walker = localStorage.walker = e.target.value; soft(); };
  $("#photo").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { w.photos.push(await shrink(f)); $("#err").textContent = ""; soft(); pics(); } catch { $("#err").textContent = "That photo could not be read. Try another."; } };
  $("#back").onclick = () => location.hash = "";
  $("#drop")?.addEventListener("click", async e => { if (e.target.dataset.sure) { await writing.catch(() => {}); await db("walks", "readwrite", s => s.delete(w.id)); WALKS = WALKS.filter(x => x !== w); location.hash = ""; } else { e.target.dataset.sure = 1; e.target.textContent = "Tap again to delete this walk"; } });
  $("#done").onclick = async () => {
    const { counted: c, alive: a } = w, bad = [c, a].some(n => n != null && (!Number.isInteger(n) || n < 0)) || (c == null) !== (a == null) || (c != null && (c === 0 || a > c));
    if (bad) { $("#err").textContent = "Check the sapling count: enter how many you counted, and how many of those are alive."; $("#counted").focus(); return; }
    w.state = "ready"; w.error = null;
    try { await keep(); } catch { w.state = "draft"; return; }
    MESSAGE = ""; location.hash = "";
  };
}
function route() { const m = location.hash.match(/^#plot=(\w+)$/); m && BUNDLE ? plotPage(m[1]) : home(); }
addEventListener("hashchange", route);
addEventListener("online", async () => { await refresh(); if (!location.hash) home(); });
addEventListener("offline", () => { ONLINE = false; net(); });
(async () => {
  navigator.serviceWorker?.register("/field/sw.js").catch(() => {});
  navigator.storage?.persist?.();
  try { [BUNDLE, WALKS] = await Promise.all([db("kv", "readonly", s => s.get("bundle")), db("walks", "readonly", s => s.getAll())]); }
  catch { $("#main").innerHTML = `<p class="err">This browser blocks saving on the device, so the app cannot work offline. Turn off private browsing and reopen it.</p>`; return; }
  if (BUNDLE) { route(); await refresh(); if (!location.hash) home(); } else { await refresh(); route(); }
})();
