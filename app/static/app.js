"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = v => Math.round(v * 100) + "%";
const fmt = (n, d = 0) => n == null ? "–" : Number(n).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = d => d ? new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "–";

async function api(path, opts = {}) {
  const r = await fetch("/api/" + path, {
    method: opts.method || "GET",
    headers: opts.body ? { "Content-Type": "application/json" } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Request failed (${r.status}).`);
  return j;
}
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200);
}

let META = null, SETTINGS = null, POLL = null;

/* ---------- Running assessments: one poller for the whole app ---------- */
const JOBS = { known: new Map(), timer: null, typical: 180, hooks: new Set() };
const STAGE = { search: "Finding clear satellite passes", stands: "Locating natural mangrove stands", flooding: "Measuring flooding", greenness: "Checking greenness since planting" };
function jobLine(j) {
  const g = j.progress || {};
  const s = Math.max(0, Math.round(Date.now() / 1000 - (j.started || Date.now() / 1000)));
  const left = JOBS.typical - s;
  const flooding = g.stage === "flooding" && g.total;
  return {
    stage: STAGE[g.stage] || "Starting", count: flooding ? ` ${g.done} of ${g.total} passes` : "",
    eta: left < 0 ? "Taking longer than usual. Still working, nothing to do." : `About ${Math.max(1, Math.round(left / 60))} min left.`,
    frac: flooding ? 0.1 + 0.75 * g.done / g.total : g.stage === "greenness" ? 0.9 : g.stage === "stands" ? 0.08 : 0.03,
  };
}
async function watchJobs() {
  clearTimeout(JOBS.timer);
  let r;
  try { r = await api("jobs"); } catch { JOBS.timer = setTimeout(watchJobs, 8000); return; }
  JOBS.typical = r.typical_seconds || 180;
  const now = new Map(r.running.map(j => [j.id, j]));
  for (const [id, j] of JOBS.known) if (!now.has(id)) finished(j);
  JOBS.known = now;
  const slot = $("#jobs"); if (slot) slot.innerHTML = r.running.map(j => {
    const l = jobLine(j);
    return `<a href="#/projects/${j.project_id}/plots/${j.id}"><b>${esc(j.name)}</b>${l.stage}${l.count ? ":" + l.count : ""}<span class="mini"><i style="transform:scaleX(${l.frac.toFixed(3)})"></i></span></a>`;
  }).join("");
  JOBS.hooks.forEach(f => f(now));
  document.title = r.running.length ? `(${r.running.length} running) Tidewise` : "Tidewise";
  if (r.running.length) JOBS.timer = setTimeout(watchJobs, 4000);
}
async function finished(j) {
  const x = await api("plots/" + j.id).catch(() => null);
  if (!x) return;
  notice(x.assessment_status === "done" ? `${x.name} is ready: ${VERDICT_LONG[x.assessment?.verdict] || "assessed"}.` : `${x.name}: the assessment did not finish.`,
    `#/projects/${x.project_id}/plots/${x.id}`);
  const h = location.hash;
  if (h.endsWith("/plots/" + x.id) || (h === `#/projects/${x.project_id}` && !draw && !$("#f-name"))) route();
}
function notice(msg, href) {   // stays until dismissed
  const n = document.createElement("div");
  n.className = "notice"; n.setAttribute("role", "status");
  n.innerHTML = `<span>${esc(msg)}</span>${href ? `<a href="${href}">View</a>` : ""}<button class="x" aria-label="Dismiss">×</button>`;
  n.querySelector(".x").onclick = () => n.remove();
  n.querySelector("a")?.addEventListener("click", () => n.remove());
  $("#notices").append(n);
}
const LEVEL = { low: "Low", moderate: "Moderate", high: "High" };
const STATUS = { ok: "OK", watch: "Watch", high: "High", unknown: "Not assessed" };
const SOURCE = { satellite: "Satellite", rule: "Rule of thumb", checklist: "Checklist" };
const VERDICT = { too_wet: "Too wet", too_dry: "Too dry", in_band: "In band", no_reference: "No reference" };
const VERDICT_LONG = {
  too_wet: "Too wet for mangroves here", too_dry: "Too dry for mangroves here",
  in_band: "Flooding matches nearby natural stands", no_reference: "No natural stand within 3 km to compare with",
};
const PURPOSE = { permit: "Required by a permit or law", voluntary: "Voluntary", csr: "CSR or community planting", carbon: "For carbon credits" };
const LEVEL_COLOR = { low: "#2e6e40", moderate: "#9a6a12", high: "#a1352a" };

/* ---------- Map ---------- */
const map = L.map("map", { doubleClickZoom: false }).setView([24.22, 53.98], 10);
L.tileLayer("https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg", {
  maxZoom: 17, maxNativeZoom: 15,
  attribution: 'Sentinel-2 cloudless 2024 by <a href="https://s2maps.eu">EOX</a> (modified Copernicus Sentinel data 2024)',
}).addTo(map);
const layers = L.layerGroup().addTo(map);
let draw = null; // {pts, line, onDone}
map.on("click", e => {
  if (!draw) return;
  draw.pts.push(e.latlng);
  if (draw.line) layers.removeLayer(draw.line);
  draw.line = L.polyline(draw.pts, { color: "#fff", weight: 2, dashArray: "4 4" }).addTo(layers);
  draw.onChange?.(draw.pts);
});
const ring = poly => poly.map(([x, y]) => [y, x]);
function showMap(on) {
  $("#mapwrap").hidden = !on; $("#page").hidden = on;
  if (on) map.invalidateSize({ pan: false });   // size the map before any fitBounds call
}
function areaHa(latlngs) {
  const R = 6378137, rad = Math.PI / 180; let a = 0;
  for (let i = 0; i < latlngs.length; i++) {
    const p = latlngs[i], q = latlngs[(i + 1) % latlngs.length];
    a += (q.lng - p.lng) * rad * (2 + Math.sin(p.lat * rad) + Math.sin(q.lat * rad));
  }
  return Math.abs(a * R * R / 2) / 1e4;
}

/* ---------- Router ---------- */
const routes = [
  [/^#\/home$/, viewHome], [/^#\/projects$/, viewProjects], [/^#\/projects\/(\w+)$/, viewProject],
  [/^#\/projects\/(\w+)\/plots\/(\w+)$/, viewPlot], [/^#\/credits$/, viewCredits], [/^#\/credits\/(\w+)$/, viewCreditsProject],
  [/^#\/settings(?:\/(\w+))?$/, viewSettings],
];
async function route() {
  clearInterval(POLL); draw = null; JOBS.hooks.clear();
  const h = location.hash || "#/home";
  $$(".side a[data-nav]").forEach(a => a.classList.toggle("on", h.startsWith("#/" + a.dataset.nav)));
  if (!META) [META, SETTINGS] = await Promise.all([api("meta"), api("settings")]);
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      try { await fn(...m.slice(1)); } catch (e) { page(`<p class="err">${esc(e.message)} Check that the server is running, then reload.</p>`); }
      return;
    }
  }
  location.hash = "#/home";
}
window.addEventListener("hashchange", route);
watchJobs();
function page(html) { showMap(false); $("#page").innerHTML = html; $("#page").scrollTop = 0; }

/* ---------- Home ---------- */
async function viewHome() {
  const s = await api("summary");
  const ps = s.projects, plots = ps.flatMap(p => p.plots.map(x => ({ ...x, project: p })));
  const high = plots.filter(x => x.risk.level === "high");
  const issued = ps.flatMap(p => p.credit_events).filter(e => e.stage === "issued").reduce((a, e) => a + Number(e.tco2e || 0), 0);
  const carbonPs = ps.filter(p => p.carbon?.intent === "yes");
  const fb = s.feedback;
  if (!ps.length) {
    return page(`<h1>Home</h1><p class="lede">No projects yet. Create a project, draw a planting block, and get a tidal flooding check in a few minutes.</p>
      <div class="actions"><button onclick="newProject()">New project</button><button class="ghost" onclick="quickBackcast()">Check a past planting</button></div>`);
  }
  const rank = x => x.assessment_status === "running" ? 0 : x.risk.level === "high" ? 1 : x.assessment_status !== "done" ? 2 : x.risk.level === "moderate" ? 3 : 4;
  plots.sort((u, v) => rank(u) - rank(v));
  const state = x => x.assessment_status === "running" ? `<span class="hint" style="margin:0" data-job="${x.id}">Assessing</span>`
    : x.assessment_status === "error" ? '<span class="chip high">Failed</span>' : x.assessment_status === "done" ? chip(x.risk.level) : '<span class="chip none">Not assessed</span>';
  const action = x => {
    const a = x.assessment;
    if (x.assessment_status === "running") return "Wait for the satellite check";
    if (!x.planting_date) return "Add a planting date";
    if (x.assessment_status !== "done") return "Run the assessment";
    if (a.verdict === "too_wet") return a.move ? `Move about ${a.move.distance_m} m ${a.move.direction}` : "Raise the bed or find higher ground";
    if (a.verdict === "too_dry") return a.move ? `Move about ${a.move.distance_m} m ${a.move.direction}, or dig a channel` : "Dig a feeder channel";
    if (a.verdict === "no_reference") return "Compare with a known site by hand";
    const open = x.risk.risks.filter(k => k.enabled && k.source === "checklist" && k.status === "unknown").length;
    return open ? `Walk the site: ${open} checks open` : "No action from screening";
  };
  page(`
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px">
      <div><h1>Plots</h1><p class="lede">${plots.length} plot${plots.length === 1 ? "" : "s"} in ${ps.length} project${ps.length === 1 ? "" : "s"}${high.length ? `, ${high.length} at high risk` : ""}. Riskiest first.</p></div>
      <div class="actions" style="margin:0"><button onclick="newProject()">New project</button></div>
    </div>
    ${plots.length ? `<table><thead><tr><th>Plot</th><th>Project</th><th>Planting</th><th>Risk</th><th>Flooding</th><th>Next step</th></tr></thead><tbody>
      ${plots.map(x => `<tr class="click" onclick="location.hash='#/projects/${x.project.id}/plots/${x.id}'"><td><a href="#/projects/${x.project.id}/plots/${x.id}">${esc(x.name)}</a></td>
        <td>${esc(x.project.name)}</td><td>${x.planting_date ? fmtDate(x.planting_date) : "–"}</td><td>${state(x)}</td>
        <td>${x.assessment ? VERDICT[x.assessment.verdict] : "–"}</td><td>${action(x)}</td></tr>`).join("")}</tbody></table>`
      : `<p class="hint"><a href="#/projects/${ps[0].id}">Draw your first plot</a>.</p>`}
    <div class="two" style="margin-top:28px">
      <div><h2>Carbon projects</h2>
        ${carbonPs.length ? `<ul class="list">${carbonPs.map(p => `<li><a href="#/credits/${p.id}">${esc(p.name)}</a><span>${stageName(p.stage) || "Pre-registration"}</span></li>`).join("")}</ul>${issued ? `<p class="hint">${fmt(issued)} tCO2e issued.</p>` : ""}`
          : `<p class="hint">No project is marked for carbon offsets.</p>`}</div>
      <div><h2>Backcast check</h2>
        <p class="hint">${fb.total ? `Experts reviewed ${fb.total} past planting${fb.total > 1 ? "s" : ""}. The verdict matched in ${fb.yes}, partly in ${fb.partly}, and missed in ${fb.no}. <a href="#/settings/feedback">See feedback</a>` : `No expert reviews yet. <a href="javascript:quickBackcast()">Check a past planting</a> with someone who knows the site.`}</p></div>
    </div>`);
  JOBS.hooks.add(now => now.forEach((j, jid) => { const el = $(`[data-job="${jid}"]`); if (el) { const l = jobLine(j); el.textContent = l.count ? "Measuring," + l.count : l.stage; } }));
}
const chip = (level, label) => level ? `<span class="chip ${level}">${label || LEVEL[level] || STATUS[level]}</span>` : `<span class="chip none">Not assessed</span>`;
const stageName = k => META.stages.find(s => s.key === k)?.name;

async function newProject(opts = {}) {
  const d = document.createElement("dialog");
  d.innerHTML = `<form method="dialog"><h2>New project</h2>
    <label for="np-name">Project name</label><input id="np-name" required placeholder="e.g. Mirfa phase 2">
    <label for="np-region">Region</label><select id="np-region"><option>Abu Dhabi</option><option>India</option><option>Other</option></select>
    <label for="np-notes">Notes</label><textarea id="np-notes"></textarea>
    <p class="err" id="np-err"></p>
    <div class="actions"><button value="ok" id="np-ok">Create project</button><button value="cancel" class="ghost" formnovalidate>Cancel</button></div></form>`;
  document.body.append(d); d.showModal();
  d.addEventListener("close", async () => {
    if (d.returnValue === "ok") {
      try {
        const p = await api("projects", { method: "POST", body: { name: $("#np-name", d).value, region: $("#np-region", d).value, notes: $("#np-notes", d).value } });
        location.hash = `#/projects/${p.id}`;
      } catch (e) { toast(e.message); }
    }
    d.remove();
  });
}
async function quickBackcast() {
  const ps = await api("projects");
  let p = ps.find(x => x.name === "Backcast reviews");
  if (!p) p = await api("projects", { method: "POST", body: { name: "Backcast reviews", region: "Abu Dhabi", notes: "Past plantings checked with experts." } });
  sessionStorage.setItem("startDraw", "backcast");
  location.hash = `#/projects/${p.id}`;
}

/* ---------- Projects list ---------- */
async function viewProjects() {
  const ps = await api("projects");
  if (!ps.length) return page(`<h1>Projects</h1><p class="lede">No projects yet. Create a project, draw a planting block, and get a tidal flooding check in a few minutes.</p>
    <div class="actions"><button onclick="newProject()">New project</button><button class="ghost" onclick="quickBackcast()">Check a past planting</button></div>`);
  const order = ["high", "moderate", "low"];
  page(`<div style="display:flex;justify-content:space-between;align-items:flex-start">
      <div><h1>Projects</h1><p class="lede">Each project holds the plots you plan to plant or have planted.</p></div>
      <div class="actions" style="margin:0;align-items:center"><a href="javascript:quickBackcast()" style="font-size:14px">Check a past planting</a><button onclick="newProject()">New project</button></div></div>
    <table><thead><tr><th>Name</th><th>Region</th><th class="num">Plots</th><th class="num">Area</th><th>Highest risk</th><th>Carbon</th></tr></thead><tbody>
    ${ps.map(p => {
      const lv = order.find(l => p.plots.some(x => x.risk.level === l));
      return `<tr class="click" onclick="location.hash='#/projects/${p.id}'"><td><a href="#/projects/${p.id}">${esc(p.name)}</a></td><td>${esc(p.region || "")}</td>
        <td class="num">${p.plots.length}</td><td class="num">${fmt(p.area_ha, 1)} ha</td><td>${lv ? chip(lv) : '<span class="hint">–</span>'}</td>
        <td>${p.carbon?.intent === "yes" ? stageName(p.stage) || "Pre-registration" : "Not for carbon"}</td></tr>`;
    }).join("")}</tbody></table>`);
}

/* ---------- Project (map) ---------- */
function drawPlots(plots, activeId, onClick) {
  layers.clearLayers();
  const group = [];
  for (const x of plots) {
    const lv = x.risk?.level, active = x.id === activeId;
    const pl = L.polygon(ring(x.polygon), {
      color: "#fff", weight: active ? 3 : 1.5, dashArray: lv ? null : "5 4", fillColor: LEVEL_COLOR[lv] || "#7d8a8a",
      fillOpacity: active ? 0 : lv ? 0.35 : 0.12,
    }).addTo(layers).bindTooltip(`${esc(x.name)} · ${lv ? LEVEL[lv] : x.assessment_status === "running" ? "Assessing" : "Not assessed"}`);
    if (onClick) pl.on("click", () => !draw && onClick(x));
    group.push(pl);
  }
  return group;
}

async function viewProject(id) {
  const p = await api("projects/" + id);
  showMap(true);
  const backcastStart = sessionStorage.getItem("startDraw"); sessionStorage.removeItem("startDraw");
  const render = () => {
    const running = p.plots.some(x => x.assessment_status === "running");
    $("#panel").innerHTML = `
      <header>
        <div class="crumb"><a href="#/projects">Projects</a></div>
        <h1>${esc(p.name)}</h1>
        <p class="hint" style="margin:0">${esc(p.region || "")} · ${p.plots.length} plot${p.plots.length === 1 ? "" : "s"} · ${fmt(p.area_ha, 1)} ha${p.saplings ? ` · ${fmt(p.saplings, 0)} saplings` : ""}</p>
        <label style="margin-top:14px">Registered for carbon offsets</label>
        <div class="seg" role="group" aria-label="Registered for carbon offsets">
          <button data-ci="yes" class="${p.carbon?.intent === "yes" ? "on" : ""}">Yes</button><button data-ci="no" class="${p.carbon?.intent === "no" ? "on" : ""}">No</button></div>
        ${p.carbon?.intent === "yes" ? ` <a href="#/credits/${p.id}" style="margin-left:10px;font-size:14px">Set up in Credits</a>` : ""}
        <p class="note" style="margin:8px 0 0">Registries register whole projects. You choose which plots count on each plot.</p>
      </header>
      <section>
        <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Plots</h2>
          <div class="actions" style="margin:0"><button id="draw">Draw on map</button><button class="ghost" id="imp">Import file</button>
          <input type="file" id="file" accept=".kml,.geojson,.json" hidden></div></div>
        ${p.plots.length ? `<ul class="plots" style="margin-top:10px">${p.plots.map(x => `
          <li data-id="${x.id}"><div class="top"><span class="name">${esc(x.name)}</span>
            ${x.assessment_status === "done" ? chip(x.risk.level) : x.assessment_status === "running" ? `<span class="hint" style="margin:0" data-job="${x.id}">Assessing</span>` : x.assessment_status === "error" ? '<span class="chip high">Failed</span>' : '<span class="chip none">Not assessed</span>'}</div>
            <div class="meta">${fmt(x.area_ha, 2)} ha${x.sapling_count != null ? ` · ${fmt(x.sapling_count, 0)} saplings` : ""} · ${x.planting_date ? fmtDate(x.planting_date) + (x.planting_date >= today() ? " · Planned" : " · Planted") : "No planting date"}
            ${x.assessment ? " · " + VERDICT[x.assessment.verdict] : ""}</div></li>`).join("")}</ul>`
          : `<p class="hint" style="margin-top:10px">Draw the planting area or import a file. One plot per planting block works best.</p>`}
        <p class="note" style="margin-top:10px">Import KML or GeoJSON polygons. Verra asks for the project area as KML. Shapefile import is coming later.</p>
        ${running ? `<p class="note">Assessments run in the background. You can draw the next plot meanwhile.</p>` : ""}
      </section>
      <section><div class="actions" style="margin:0"><a class="btn ghost" href="/api/projects/${p.id}/boundary.kml">Download plot boundaries (KML)</a>
        <button class="danger" id="delp">Delete project</button></div></section>`;
    $$("[data-ci]").forEach(b => b.onclick = async () => {
      p.carbon = { ...(p.carbon || {}), intent: b.dataset.ci };
      await api("projects/" + p.id, { method: "PATCH", body: { carbon: p.carbon } }); render();
    });
    $$(".plots li").forEach(li => li.onclick = () => location.hash = `#/projects/${p.id}/plots/${li.dataset.id}`);
    $("#draw").onclick = () => startDraw(p, false);
    $("#imp").onclick = () => $("#file").click();
    $("#file").onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const r = await api(`projects/${p.id}/import`, { method: "POST", body: { filename: f.name, content: await f.text() } });
        toast(`Imported ${r.created} plot${r.created === 1 ? "" : "s"}. Add a planting date to each, then run the assessment.`);
        viewProject(p.id);
      } catch (err) { toast(err.message); }
    };
    $("#delp").onclick = async () => {
      if (!confirm(`Delete this project and its ${p.plots.length} plots? Feedback already saved stays in the feedback log.`)) return;
      await api("projects/" + p.id, { method: "DELETE" }); location.hash = "#/projects";
    };
  };
  render();
  const polys = drawPlots(p.plots, null, x => location.hash = `#/projects/${p.id}/plots/${x.id}`);
  if (polys.length) map.fitBounds(L.featureGroup(polys).getBounds().pad(0.6), { maxZoom: 15 }); else map.setView([24.22, 53.98], 10);
  if (backcastStart) startDraw(p, true);
  JOBS.hooks.add(now => now.forEach((j, jid) => { const el = $(`[data-job="${jid}"]`); if (el) { const l = jobLine(j); el.textContent = l.count ? "Measuring," + l.count : l.stage; } }));
}

function startDraw(p, backcast) {
  draw = { pts: [], line: null };
  const panel = $("#panel");
  panel.innerHTML = `<header><div class="crumb"><a href="#/projects/${p.id}">${esc(p.name)}</a></div><h1>Draw a plot</h1>
    <p class="hint" style="margin:0">${backcast ? "Draw a past planting you know. We read only the satellite passes from before it was planted." : "Click the map to place the corners of the planting block."}</p></header>
    <section><p id="dinfo">No corners yet.</p><div class="actions"><button id="dclose" disabled>Close plot</button><button class="ghost" id="dcancel">Cancel</button></div></section>`;
  draw.onChange = pts => {
    $("#dinfo").textContent = `${pts.length} corner${pts.length > 1 ? "s" : ""} placed${pts.length > 2 ? `, ${areaHa(pts).toFixed(1)} ha` : ""}.`;
    $("#dclose").disabled = pts.length < 3;
  };
  $("#dcancel").onclick = () => { draw = null; viewProject(p.id); };
  $("#dclose").onclick = () => {
    const pts = draw.pts; if (draw.line) layers.removeLayer(draw.line); draw = null;
    L.polygon(pts, { color: "#fff", weight: 3, fill: false }).addTo(layers);
    plotForm(p, pts, backcast);
  };
}

function plotFields(x = {}, backcast = false) {
  return `<label for="f-name">Plot name</label><input id="f-name" value="${esc(x.name || "")}" placeholder="e.g. North block">
    <div class="row"><div><label for="f-date">Planting date</label><input id="f-date" type="date" value="${esc(x.planting_date || "")}" ${backcast ? `max="${today()}"` : ""}></div>
    <div><label for="f-age">Sapling age at planting (months)</label><input id="f-age" type="number" min="0" max="60" value="${x.sapling_age_months ?? ""}">
    <p class="note" style="margin:4px 0 0">0 for propagules planted directly.</p></div></div>
    <label for="f-count">Number of saplings</label><input id="f-count" type="number" min="0" step="1" inputmode="numeric" data-ha="${x.area_ha || ""}" value="${x.sapling_count ?? ""}" placeholder="e.g. 25000">
    <p class="note" style="margin:4px 0 0" id="f-density"></p>
    <p class="note" style="margin:4px 0 0" id="f-mode"></p>
    <label for="f-purpose">Why is this being planted?</label><select id="f-purpose"><option value="">Choose one</option>
      ${Object.entries(PURPOSE).map(([k, v]) => `<option value="${k}" ${x.purpose === k ? "selected" : ""}>${v}</option>`).join("")}</select>`;
}
function watchMode() {
  const upd = () => {
    const d = $("#f-date").value;
    $("#f-mode").textContent = !d ? "" : d >= today() ? "Planned planting: risks are read from the latest two years of imagery." : "Past planting: risks are read only from imagery before this date, then compared with what happened since.";
  };
  $("#f-date").addEventListener("input", upd); upd();
  const ha = +($("#f-count").dataset.ha || 0);
  const dens = () => {
    const n = +$("#f-count").value;
    $("#f-density").textContent = n && ha ? `${fmt(Math.round(n / ha), 0)} saplings per hectare.` : "";
  };
  $("#f-count").addEventListener("input", dens); dens();
}
function plotForm(p, pts, backcast) {
  $("#panel").innerHTML = `<header><div class="crumb"><a href="#/projects/${p.id}">${esc(p.name)}</a></div><h1>New plot</h1>
    <p class="hint" style="margin:0">${areaHa(pts).toFixed(1)} ha, ${pts.length} corners.</p></header>
    <section>${plotFields({ area_ha: areaHa(pts) }, backcast)}<p class="err" id="f-err"></p>
    <div class="actions"><button id="f-run">Save and run assessment</button><button class="ghost" id="f-save">Save without running</button><button class="ghost" id="f-cancel">Cancel</button></div></section>`;
  watchMode();
  const save = async run => {
    const polygon = pts.map(q => [+q.lng.toFixed(6), +q.lat.toFixed(6)]); polygon.push(polygon[0]);
    const body = { polygon, name: $("#f-name").value, planting_date: $("#f-date").value || null,
      sapling_age_months: $("#f-age").value === "" ? null : +$("#f-age").value, sapling_count: $("#f-count").value === "" ? null : Math.round(+$("#f-count").value), purpose: $("#f-purpose").value || null };
    if (run && !body.planting_date) { $("#f-err").textContent = "Add the planting date first. Use a future date for a planned planting."; return; }
    try {
      const x = await api(`projects/${p.id}/plots`, { method: "POST", body });
      if (run) await api(`plots/${x.id}/assess`, { method: "POST", body: {} }).then(watchJobs, e => toast("Plot saved. " + e.message));
      location.hash = `#/projects/${p.id}/plots/${x.id}`;
    } catch (e) { $("#f-err").textContent = e.message; }
  };
  $("#f-run").onclick = () => save(true); $("#f-save").onclick = () => save(false);
  $("#f-cancel").onclick = () => viewProject(p.id);
}

/* ---------- Plot ---------- */
let overlay = null, moveMarker = null;
const isPlanned = d => d && d >= today();
function riskRow(k) {
  return `<div class="risk"><div class="top"><span>${esc(k.name)}${k.source === "rule" ? ` <span class="tag" title="Placeholder threshold, not yet validated">Rule of thumb</span>` : ""}</span>${chip(k.status, STATUS[k.status])}</div>
    <div class="why">${esc(k.reason)}</div>
    ${k.source === "checklist" ? `<div class="seg" role="group" aria-label="${esc(k.name)}">${["ok", "watch", "high"].map(s => `<button data-ck="${k.key}" data-st="${s}" class="${k.status === s ? "on" : ""}">${STATUS[s]}</button>`).join("")}</div>` : ""}</div>`;
}
function siteWalk(r, open) {
  const ck = r.risks.filter(k => k.enabled && k.source === "checklist");
  const done = ck.filter(k => k.status !== "unknown").length;
  return `<details class="walk" ${open ? "open" : ""}><summary>Needs a site walk <span class="hint" style="margin:0">${done} of ${ck.length} answered</span></summary>
    ${ck.map(riskRow).join("")}</details>`;
}
function runBox(x, j) {
  const l = jobLine({ started: x.assessment_started, progress: j?.progress });
  const part = j?.progress?.partial;
  return `<p class="working"><b>${l.stage}</b>${l.count ? ":" + l.count : ""}. ${l.eta}</p>
    <div class="bar det"><i style="transform:scaleX(${l.frac.toFixed(3)})"></i></div>
    ${part?.site_F != null ? `<div class="provisional"><p class="verdict ${part.verdict}">${VERDICT_LONG[part.verdict]}</p>
      <p class="note" style="margin:0">Provisional, from ${part.passes_used} passes so far. It can still change.</p>
      <div class="strip">${strip(part, true)}</div></div>` : ""}
    <p class="note">You can leave this page. Tidewise tells you when it is ready.</p>`;
}
async function viewPlot(pid, id) {
  const [p, x] = await Promise.all([api("projects/" + pid), api("plots/" + id)]);
  showMap(true);
  drawPlots(p.plots, x.id, o => location.hash = `#/projects/${p.id}/plots/${o.id}`);
  const a = x.assessment;
  if (a?.overlay) {
    overlay = L.imageOverlay(a.overlay.url, a.overlay.bounds, { opacity: 0.85 }).addTo(layers);
    L.polygon(ring(x.polygon), { color: "#fff", weight: 3, fill: false }).addTo(layers);
  }
  moveMarker = a?.move && a.verdict !== "in_band" ? L.circleMarker([a.move.lat, a.move.lon], { radius: 8, color: "#fff", weight: 2, fillColor: "#2e6e40", fillOpacity: 1 })
    .addTo(layers).bindTooltip("Nearest ground that floods like the natural stands") : null;
  map.fitBounds(L.polygon(ring(x.polygon)).getBounds().pad(a ? 3 : 1.5), { maxZoom: 15 });

  const planned = isPlanned(x.planting_date);
  const fb = !planned && a ? await api(`plots/${x.id}/feedback`) : [];
  const r = x.risk, running = x.assessment_status === "running";
  const meta = [`${fmt(x.area_ha, 2)} ha`, x.planting_date ? `${planned ? "planned" : "planted"} ${fmtDate(x.planting_date)}` : "no planting date",
    x.sapling_count != null ? `${fmt(x.sapling_count, 0)} saplings (${fmt(Math.round(x.sapling_count / x.area_ha), 0)} per ha)` : null,
    x.sapling_age_months != null ? `saplings ${x.sapling_age_months} months old at planting` : null].filter(Boolean).join(" · ");
  const statusBlock = () => {
    if (!x.planting_date) return `<p class="hint">Add a planting date in plot details to run the assessment.</p>`;
    if (running) return `<div id="runbox">${runBox(x, x.progress ? { progress: x.progress } : null)}</div>`;
    if (x.assessment_status === "error") return `<p class="err">The assessment did not finish: ${esc(x.assessment_error)} Your plot is saved.</p><div class="actions"><button id="run">Try again</button></div>`;
    if (!a) return `<div class="actions"><button id="run">Run assessment</button></div><p class="note">Takes about ${Math.max(1, Math.round((x.typical_seconds || 180) / 60))} minutes. You can keep working meanwhile.</p>`;
    return "";
  };
  const measured = r.risks.filter(k => k.enabled && k.source !== "checklist");
  $("#panel").innerHTML = `
    <header>
      <div class="crumb"><a href="#/projects">Projects</a> / <a href="#/projects/${p.id}">${esc(p.name)}</a></div>
      <h1>${esc(x.name)}</h1>
      <p class="hint" style="margin:0">${meta}</p>
      ${statusBlock()}
    </header>
    ${a ? `
    <section>
      <p class="verdict ${a.verdict}">${VERDICT_LONG[a.verdict]}</p>
      <p class="hint" style="margin:0">Flooded on ${pct(a.site_F)} of ${a.passes_used} clear passes${a.reference_band ? `. Natural stands nearby: ${pct(a.reference_band[0])}–${pct(a.reference_band[1])}` : ""}.</p>
      <div class="strip">${strip(a)}</div>
      <div class="legend"><span><i class="sw" style="background:var(--sand)"></i>Rarely wet</span><span><i class="sw" style="background:var(--wet)"></i>Often wet</span><span><i class="sw" style="background:var(--stand)"></i>Natural stands (${a.reference_patches}, ${a.reference_ha} ha)</span></div>
      <div class="fix">${fixText(a)}${a.move && a.verdict !== "in_band" ? `<button class="ghost small" id="showmove">Show on map</button>` : ""}</div>
      <p class="note">${planned ? `Read from imagery ${fmtDate(a.pre_start)} to ${fmtDate(a.window_end || today())}.` : `Read only from imagery before planting, ${fmtDate(a.pre_start)} to ${fmtDate(a.window_end || a.planted)}.`}</p>
    </section>
    <section>
      <div class="score"><b class="num">${r.score ?? "–"}</b><span>${r.level ? chip(r.level) : ""}</span></div>
      <p class="hint" style="margin:0">Screening score out of 100, from ${r.assessed} of ${r.enabled} risks. A screening aid, not a prediction of survival.${r.flooding_off ? " Tidal flooding is switched off." : ""}</p>
      <h2 style="margin-top:16px">Measured</h2>${measured.map(riskRow).join("")}
      ${siteWalk(r, false)}
      <p class="note" style="margin-top:10px">Switch risks on or off and change weights in <a href="#/settings">Settings</a>.</p>
    </section>
    ${!planned ? `<section><h2>Since planting</h2><div class="chart">${chart(a, x.planting_date)}</div>
      <p class="hint" style="margin-top:8px">${{ visible: "Canopy is visible from space.", faint: "A faint gain in greenness, possibly young plants.", none: "No canopy visible from space.", unknown: "Not enough clear passes after planting to say." }[a.canopy_seen]}</p>
      <p class="note">Young seedlings are smaller than a 10–20 m satellite pixel, so a bare-looking record in the first few years is not proof of failure.</p></section>
    <section id="fbsec"><h2>What actually happened</h2>
      ${fb.length ? `<p class="hint">${fb.length} review${fb.length > 1 ? "s" : ""} saved: ${fb.map(f => `${esc(f.tester_name || "Anonymous")} (${esc(f.outcome)}, verdict ${esc(f.agrees).toLowerCase()})`).join("; ")}.</p>` : `<p class="hint">Your answer is the test. It is saved with this backcast so we can score the tool.</p>`}
      <div class="row"><div><label for="t-name">Your name</label><input id="t-name"></div>
      <div><label for="t-role">Your role</label><select id="t-role"><option>Mangrove scientist</option><option>Restoration practitioner</option><option>Planting contractor</option><option>Government or regulator</option><option>Carbon project developer</option><option>Other</option></select></div></div>
      <label for="t-out">How did the planting do?</label><select id="t-out"><option value="">Choose one</option><option>Thrived</option><option>Partly survived</option><option>Failed</option><option>Don't know</option></select>
      <div class="row"><div><label for="t-agree">Does the verdict match?</label><select id="t-agree"><option value="">Choose one</option><option>Yes</option><option>Partly</option><option>No</option></select></div>
      <div><label for="t-fix">Would the fix have helped?</label><select id="t-fix"><option value="">Choose one</option><option>Yes</option><option>Maybe</option><option>No</option><option>No fix given</option></select></div></div>
      <label for="t-notes">What we got wrong, or what we missed</label><textarea id="t-notes" placeholder="Substrate, wave exposure, barnacles, grazing, the real cause of failure"></textarea>
      <div class="actions"><button id="t-save">Save feedback</button></div><div id="t-msg"></div></section>` : ""}
    ` : `<section><h2>${running ? "While the satellite check runs" : "From the site"}</h2>
      <p class="hint">Answer what you know from walking the site. These count toward the screening score.</p>${siteWalk(r, true)}</section>`}
    <section><details class="walk" ${!x.planting_date ? "open" : ""}><summary>Plot details</summary>${plotFields(x)}
      <label class="check"><input type="checkbox" id="f-carbon" ${x.in_carbon_area !== false ? "checked" : ""} ${x.purpose === "permit" ? "disabled" : ""}> Include in carbon project area</label>
      ${x.purpose === "permit" ? `<p class="note" style="margin:4px 0 0">Plots planted under a permit or law are left out: in the UAE they are unlikely to qualify for credits.</p>` : ""}
      <p class="err" id="f-err"></p>
      <div class="actions"><button id="f-save">Save changes</button><button class="danger" id="f-del">Delete plot</button></div></details></section>`;
  watchMode();
  $("#showmove")?.addEventListener("click", () => { map.setView(moveMarker.getLatLng(), 16); moveMarker.openTooltip(); });
  $("#run")?.addEventListener("click", async () => {
    try { await api(`plots/${x.id}/assess`, { method: "POST", body: {} }); watchJobs(); viewPlot(pid, id); } catch (e) { toast(e.message); }
  });
  $$("[data-ck]").forEach(b => b.onclick = async () => {
    const cl = { ...(x.checklist || {}), [b.dataset.ck]: { status: b.dataset.st, date: today() } };
    const open = b.closest("details")?.open;
    await api("plots/" + x.id, { method: "PATCH", body: { checklist: cl } }); await viewPlot(pid, id);
    if (open) $$("details.walk")[0].open = true;
  });
  $("#t-save")?.addEventListener("click", async () => {
    try {
      await api(`plots/${x.id}/feedback`, { method: "POST", body: { tester_name: $("#t-name").value, tester_role: $("#t-role").value,
        outcome: $("#t-out").value, agrees: $("#t-agree").value, useful_fix: $("#t-fix").value, notes: $("#t-notes").value } });
      toast("Feedback saved."); viewPlot(pid, id);
    } catch (e) { $("#t-msg").innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  });
  $("#f-save").onclick = async () => {
    try {
      const body = { name: $("#f-name").value, planting_date: $("#f-date").value || null,
        sapling_age_months: $("#f-age").value === "" ? null : +$("#f-age").value, sapling_count: $("#f-count").value === "" ? null : Math.round(+$("#f-count").value), purpose: $("#f-purpose").value || null,
        in_carbon_area: $("#f-carbon").checked };
      const changed = body.planting_date !== x.planting_date;
      await api("plots/" + x.id, { method: "PATCH", body });
      toast(changed ? "Saved. The date changed, so run the assessment again." : "Changes saved."); viewPlot(pid, id);
    } catch (e) { $("#f-err").textContent = e.message; }
  };
  $("#f-del").onclick = async () => {
    if (!confirm("Delete this plot? Feedback already saved stays in the feedback log.")) return;
    await api("plots/" + x.id, { method: "DELETE" }); location.hash = `#/projects/${p.id}`;
  };
  if (running) JOBS.hooks.add(now => { const j = now.get(x.id); const box = $("#runbox"); if (j && box) box.innerHTML = runBox(x, j); });
}

function strip(a) {
  const W = 400, x = v => 10 + v * (W - 20), band = a.reference_band;
  const col = { too_wet: "var(--wet)", too_dry: "var(--dry)", in_band: "var(--stand)", no_reference: "var(--muted)" }[a.verdict];
  let s = `<svg viewBox="0 0 ${W} 86" role="img" aria-label="Plot wet on ${pct(a.site_F)} of passes${band ? `; nearby stands ${pct(band[0])} to ${pct(band[1])}` : ""}">
    <defs><linearGradient id="g"><stop offset="0" stop-color="#d6be8c"/><stop offset="1" stop-color="#1c548c"/></linearGradient></defs>
    <rect x="10" y="34" width="${W - 20}" height="12" rx="3" fill="url(#g)" opacity=".55"/>`;
  if (band) s += `<rect x="${x(band[0])}" y="30" width="${Math.max(2, x(band[1]) - x(band[0]))}" height="20" rx="3" fill="none" stroke="var(--stand)" stroke-width="2.5"/>
    <text x="${Math.min(W - 10, Math.max(10, (x(band[0]) + x(band[1])) / 2))}" y="66" text-anchor="${(x(band[0]) + x(band[1])) / 2 < 90 ? "start" : (x(band[0]) + x(band[1])) / 2 > W - 90 ? "end" : "middle"}" class="lab" style="fill:var(--stand)">Natural stands ${pct(band[0])}–${pct(band[1])}</text>`;
  s += `<rect x="${x(a.site_iqr[0])}" y="38" width="${Math.max(2, x(a.site_iqr[1]) - x(a.site_iqr[0]))}" height="4" fill="${col}"/>
    <line x1="${x(a.site_F)}" x2="${x(a.site_F)}" y1="22" y2="52" stroke="${col}" stroke-width="3"/>
    <text x="${x(a.site_F)}" y="16" text-anchor="${a.site_F > .85 ? "end" : a.site_F < .15 ? "start" : "middle"}" class="lab" style="fill:${col}">This plot ${pct(a.site_F)}</text>
    <text x="10" y="84">Never wet</text><text x="${W - 10}" y="84" text-anchor="end">Always wet</text></svg>`;
  return s + (band && band[1] - band[0] > 0.5 ? `<p class="note">The nearby stands sit across a wide range of flooding, so this comparison is weak. Treat it as a lead, not a finding.</p>` : "");
}
function fixText(a) {
  const m = a.move, b = a.reference_band;
  if (a.verdict === "too_wet") return `<strong>Plant further upshore</strong>` + (m ? `The nearest bare ground that floods like the natural stands (${pct(b[0])}–${pct(b[1])}) is about ${m.distance_m} m to the ${m.direction}, marked on the map.` : `No bare ground within 1.5 km floods like the natural stands. Raising the bed with sediment is the remaining option.`);
  if (a.verdict === "too_dry") return `<strong>Bring the tide in, or move toward it</strong>` + (m ? `The nearest bare ground that floods like the natural stands is about ${m.distance_m} m to the ${m.direction}, marked on the map. ` : "") + `Or dig a feeder channel: at Mubarraz Island, seedlings along excavated channels survived best (Erftemeijer et al. 2020).`;
  if (a.verdict === "in_band") return `<strong>Look beyond flooding</strong>Tidal exposure matches the natural stands, so it is unlikely to cause failure. Check substrate, wave exposure, sediment burial, barnacles and grazing.`;
  return `<strong>Compare by hand</strong>No mapped mangrove stand within 3 km gives a local reference. The plot was wet on ${pct(a.site_F)} of clear passes.`;
}
function chart(a, planted) {
  const pts = (a.ndvi || []).filter(d => d.plot != null);
  if (pts.length < 3) return '<p class="note">Too few clear passes after planting to draw a greenness record.</p>';
  const W = 400, H = 150, P = { l: 30, r: 8, t: 10, b: 22 };
  const t = d => Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8));
  const t0 = t(pts[0].date), t1 = t(pts[pts.length - 1].date);
  const ys = pts.flatMap(d => [d.plot, d.reference]).filter(v => v != null);
  const lo = Math.min(-0.2, ...ys), hi = Math.max(0.6, ...ys);
  const X = d => P.l + (t(d) - t0) / (t1 - t0 || 1) * (W - P.l - P.r), Y = v => P.t + (hi - v) / (hi - lo) * (H - P.t - P.b);
  const path = k => pts.filter(d => d[k] != null).map((d, i) => `${i ? "L" : "M"}${X(d.date).toFixed(1)},${Y(d[k]).toFixed(1)}`).join("");
  const pd = planted.replaceAll("-", "");
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Greenness of the plot and nearby stands over time">`;
  [0, 0.4].forEach(v => s += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${P.l - 4}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`);
  if (t(pd) >= t0) s += `<line x1="${X(pd)}" x2="${X(pd)}" y1="${P.t}" y2="${H - P.b}" stroke="var(--ink)" stroke-dasharray="3 3"/><text x="${X(pd) + 4}" y="${P.t + 10}" style="fill:var(--ink)">Planted</text>`;
  s += `<path d="${path("reference")}" fill="none" stroke="var(--stand)" stroke-width="1.5" opacity=".7"/><path d="${path("plot")}" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <text x="${P.l}" y="${H - 4}">${pts[0].date.slice(0, 4)}</text><text x="${W - P.r}" y="${H - 4}" text-anchor="end">${pts[pts.length - 1].date.slice(0, 4)}</text></svg>`;
  return s + `<div class="legend"><span><i class="sw" style="background:var(--ink)"></i>This plot</span><span><i class="sw" style="background:var(--stand)"></i>Nearby natural stands</span><span>Greenness (NDVI)</span></div>`;
}

/* ---------- Credits ---------- */
const price = () => SETTINGS.price_usd;
const SEC_INTRO = {
  Additionality: "Registries credit only planting that would not happen anyway. Three tests: it is not legally required, carbon revenue makes the difference, and it is not already common practice nearby.",
};
const usd = q => price() && q != null ? "USD " + fmt(q * price()) : "Set a price";
async function savePrice(v) {
  SETTINGS = await api("settings", { method: "PATCH", body: { price_usd: v === "" ? null : +v } });
}
async function viewCredits() {
  const ps = (await api("projects")).filter(p => p.carbon?.intent === "yes");
  page(`<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap">
      <div><h1>Credits</h1><p class="lede" style="margin-bottom:0">Registration, the PDD draft, and where each project's credits stand.</p></div>
      <div style="width:240px"><label for="price">Price per tCO2e (USD)</label><input id="price" type="number" min="0" step="0.5" value="${price() ?? ""}">
      <p class="note" style="margin:4px 0 0">Your own assumption. Used only to convert quantities to USD.</p></div></div>
    <div style="margin-top:24px">${ps.length ? `<table><thead><tr><th>Project</th><th>Registry and methodology</th><th>Stage</th><th class="num">Latest quantity</th><th class="num">Value</th></tr></thead><tbody>
      ${ps.map(p => {
        const last = [...p.credit_events].reverse().find(e => e.tco2e);
        return `<tr class="click" onclick="location.hash='#/credits/${p.id}'"><td><a href="#/credits/${p.id}">${esc(p.name)}</a></td>
          <td>${esc([p.carbon.registry, p.carbon.methodology].filter(Boolean).join(", ") || "Not chosen yet")}</td><td>${stageName(p.stage) || "Pre-registration"}</td>
          <td class="num">${last ? fmt(last.tco2e) + " tCO2e <span class='tag'>" + (last.kind || "entered") + "</span>" : "–"}</td><td class="num">${last ? usd(last.tco2e) : "–"}</td></tr>`;
      }).join("")}</tbody></table>`
      : `<p class="hint">No projects are marked for carbon offsets. Turn it on from a project page.</p><div class="actions"><a class="btn" href="#/projects">Go to projects</a></div>`}</div>
    <p class="footer-note">Estimates here are for planning. Only a registry can issue credits, after an independent audit.</p>`);
  $("#price").onchange = e => savePrice(e.target.value).then(() => viewCredits());
}

async function viewCreditsProject(id) {
  const p = await api("projects/" + id);
  const c = p.carbon || {}, ans = p.answers || {};
  const val = q => (ans[q]?.value ?? "");
  const permitPlots = p.plots.filter(x => x.purpose === "permit");
  const q15yes = String(val(15)).toLowerCase().startsWith("yes");
  const has = q => ans[q.id]?.value || ans[q.id]?.status === "unknown" || p.prefill[q.id];
  const answered = META.questions.filter(has).length;
  const covers = p.plots.map(x => x.assessment?.green_cover_pct).filter(v => v != null);
  const sections = [...new Set(META.questions.map(q => q.section))];
  const evs = p.credit_events, curIdx = evs.length ? META.stages.findIndex(s => s.key === p.stage) : 0;
  const est = p.estimate;
  page(`<div class="crumb"><a href="#/credits">Credits</a></div><h1>${esc(p.name)}</h1>
    <p class="lede">${p.plots.length} plots, ${fmt(est.area_ha, 1)} ha in the carbon area. <a href="#/projects/${p.id}">Open project map</a></p>
    ${c.intent !== "yes" ? `<div class="banner info">This project is not marked for carbon offsets. <a href="javascript:setIntent('${p.id}')">Mark it for carbon offsets</a></div>` : ""}

    <h2>Setup</h2>
    <label>Is this project already registered?</label>
    <div class="seg" role="group" aria-label="Already registered"><button data-ar="yes" class="${c.already_registered === true ? "on" : ""}">Yes</button><button data-ar="no" class="${c.already_registered === false ? "on" : ""}">No</button></div>
    ${c.already_registered === true ? `<div class="row" style="max-width:720px;margin-top:8px">
        <div><label for="c-reg">Registry</label><select id="c-reg"><option value="">Choose one</option>${META.registries.map(r => `<option ${c.registry === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
        <div><label for="c-meth">Methodology and version</label><input id="c-meth" value="${esc(c.methodology || "")}" placeholder="e.g. VM0033 v2.1"></div>
        <div><label for="c-pid">Registry project ID</label><input id="c-pid" value="${esc(c.registry_project_id || "")}"></div></div>
        <div class="actions"><button id="c-save">Save and track credits</button></div>` : ""}

    ${c.already_registered === false ? `
    <h2 style="margin-top:30px">Which methodology applies</h2>
    ${permitPlots.some(x => x.in_carbon_area !== false) || q15yes ? `<div class="banner">Planting required by a permit or law is unlikely to qualify for credits in the UAE. Leave those plots out of the carbon area, or get legal advice before going further. <a href="#/projects/${p.id}">Review plots</a></div>` : ""}
    <table class="mtable"><thead><tr><th>Methodology</th><th>Fit for this project</th><th>Watch out</th><th></th></tr></thead><tbody>
    ${META.methodologies.map(m => {
      const st = m.id === "VM0033-2.1" ? "Likely applies" : m.id === "VM0033-3.0" ? "In revision" : (String(val(7)).toLowerCase().startsWith("yes") ? "May apply" : "Likely not eligible");
      return `<tr class="${c.methodology === m.id ? "sel" : ""}"><td><b>${esc(m.name)}</b><div class="hint" style="margin:4px 0 0">${m.program}</div>
        <span class="chip ${st === "Likely applies" || st === "May apply" ? "ok" : st === "In revision" ? "watch" : "high"}">${st}</span></td>
        <td>${esc(m.fit)}</td><td class="hint">${esc(m.watch)}</td>
        <td>${m.id === "VM0033-3.0" ? "" : c.methodology === m.id ? `<b>Chosen</b>` : `<button class="ghost small" data-meth="${m.id}">Choose</button>`}</td></tr>`;
    }).join("")}</tbody></table>
    <p class="note">Methodology versions checked against Verra and Gold Standard documents on 14 Dec 2026.</p>

    <h2 style="margin-top:30px">Questionnaire</h2>
    <p class="hint">${answered} of ${META.questions.length} answered. Tidewise fills in what it can from your plots and the satellite check; edit anything. Answers save as you type.</p>
    ${p.red_flags.length ? `<div class="banner">${p.red_flags.map(f => esc(f.text)).join("<br>")}</div>` : ""}
    ${sections.map(sec => {
      const qs = META.questions.filter(q => q.section === sec);
      const n = qs.filter(has).length;
      return `<details class="qsec" ${sec === "Additionality" ? "open" : ""}><summary><span>${esc(sec)}</span><span class="hint" style="margin:0">${n} of ${qs.length}</span></summary>
        ${SEC_INTRO[sec] ? `<p class="hint" style="padding:0 16px">${SEC_INTRO[sec]}</p>` : ""}
        ${qs.map(q => {
          const pre = p.prefill[q.id];
          const own = val(q.id);
          const tag = own ? "" : pre ? `<span class="tag">Filled by Tidewise</span>` : "";
          return `<div class="q"><p>${esc(q.text)} ${tag}</p>
            <textarea data-q="${q.id}" rows="${(own || pre || "").length > 160 ? 4 : 2}">${esc(own || pre || "")}</textarea>
            <label class="check" style="margin-top:4px"><input type="checkbox" data-unk="${q.id}" ${ans[q.id]?.status === "unknown" ? "checked" : ""}> Don't know yet</label></div>`;
        }).join("")}</details>`;
    }).join("")}
    <div class="actions"><button id="pdd">Generate PDD draft</button>
      <a class="btn ghost" href="/api/projects/${p.id}/boundary.kml">Download plot boundaries (KML)</a>
      <a class="btn ghost" href="/api/projects/${p.id}/pd.md" download>Export draft</a>
      ${answered < META.questions.length ? `<span class="hint" style="margin:0">${META.questions.length - answered} still to answer. The draft lists them at the end.</span>` : ""}</div>
    ` : ""}

    ${c.already_registered != null ? `
    <h2 style="margin-top:34px">Credit tracker</h2>
    <div class="stages">${META.stages.map((s, i) => `<div class="stage ${evs.length && i < curIdx ? "done" : ""} ${evs.length && i === curIdx ? "cur" : ""}">${s.name}<div class="note" style="margin:0">${s.records}</div></div>`).join("")}</div>
    <div class="two">
      <div class="card"><h3>Indicative estimate</h3>
        <div class="row"><div><label for="e-cover">Expected crown cover (%)</label><input id="e-cover" type="number" min="0" max="100" value="${est.cover_pct ?? ""}">
          ${covers.length ? `<p class="note" style="margin:4px 0 0">Green cover today, from satellite: ${covers.map(v => fmt(v, 0) + "%").join(", ")}.</p>` : ""}</div>
        <div><label for="e-years">Years</label><input id="e-years" type="number" min="1" max="100" value="${est.years}"></div></div>
        <p style="margin:12px 0 0">${est.tco2e == null ? `<span class="hint">Enter expected crown cover to see an estimate.</span>` : `<span class="indicative">${fmt(est.tco2e)} tCO2e</span> <span class="indicative">${usd(est.tco2e)}</span>`}</p>
        <p class="note" style="margin-top:8px">Indicative estimate, not verified. ${fmt(est.area_ha, 1)} ha × 1.46 t C/ha/yr × 44/12 × cover factor × years. Soil carbon default only: leaves out tree biomass, methane, deductions and the buffer. Arid Gulf mangroves may earn less. ${price() ? `At your price of USD ${price()} per tCO2e.` : `<a href="#/credits">Set a price</a> to see USD.`}</p></div>
      <div class="card"><h3>Record progress</h3>
        <div class="row"><div><label for="r-stage">Stage</label><select id="r-stage">${META.stages.map((s, i) => `<option value="${s.key}" ${i === Math.min(curIdx + (evs.length ? 1 : 0), 4) ? "selected" : ""}>${s.name}</option>`).join("")}</select></div>
        <div><label for="r-date">Date</label><input id="r-date" type="date" value="${today()}"></div></div>
        <div class="row"><div><label for="r-step">Step</label><input id="r-step" placeholder="e.g. Listed, Validation completed"></div>
        <div><label for="r-q">Quantity (tCO2e)</label><input id="r-q" type="number" min="0"></div></div>
        <label for="r-ev">Evidence</label><input id="r-ev" placeholder="Report name, registry link or document reference">
        <p class="err" id="r-err"></p><div class="actions"><button id="r-save">Record progress</button></div></div>
    </div>
    ${evs.length ? `<table style="margin-top:18px"><thead><tr><th>Date</th><th>Stage</th><th>Step</th><th class="num">Quantity</th><th>Kind</th><th class="num">Value</th><th>Evidence</th><th></th></tr></thead><tbody>
      ${evs.map(e => `<tr><td>${fmtDate(e.date)}</td><td>${stageName(e.stage)}</td><td>${esc(e.step || "")}</td><td class="num">${e.tco2e ? fmt(e.tco2e) : "–"}</td><td>${esc(e.kind || "")}</td>
        <td class="num">${e.tco2e ? usd(e.tco2e) : "–"}</td><td>${esc(e.evidence || "")}</td><td><button class="ghost" data-delev="${e.id}" style="padding:2px 8px">Remove</button></td></tr>`).join("")}</tbody></table>` : ""}
    ` : ""}
    <p class="footer-note">Estimates here are for planning. Only a registry can issue credits, after an independent audit.</p>`);

  const patch = body => api("projects/" + p.id, { method: "PATCH", body });
  $$("[data-ar]").forEach(b => b.onclick = async () => { await patch({ carbon: { ...c, intent: "yes", already_registered: b.dataset.ar === "yes" } }); viewCreditsProject(id); });
  $$("[data-meth]").forEach(b => b.onclick = async () => { await patch({ carbon: { ...c, methodology: b.dataset.meth } }); viewCreditsProject(id); });
  $("#c-save")?.addEventListener("click", async () => {
    await patch({ carbon: { ...c, registry: $("#c-reg").value, methodology: $("#c-meth").value, registry_project_id: $("#c-pid").value } });
    if (!evs.length) await api(`projects/${p.id}/credits`, { method: "POST", body: { stage: "registration", step: "Registered", date: today(), evidence: $("#c-pid").value } });
    toast("Saved. Track credits below."); viewCreditsProject(id);
  });
  const saveAns = async (qid, patchv) => {
    ans[qid] = { ...(ans[qid] || {}), ...patchv, updated: today() };
    await patch({ answers: ans });
  };
  $$("[data-q]").forEach(t => t.addEventListener("change", () => saveAns(t.dataset.q, { value: t.value, status: t.value ? "answered" : "empty" }).then(() => toast("Answer saved."))));
  $$("[data-unk]").forEach(cb => cb.addEventListener("change", () => saveAns(cb.dataset.unk, { status: cb.checked ? "unknown" : "empty" }).then(() => viewCreditsProject(id))));
  $$("[data-use]").forEach(a => a.onclick = async () => { await saveAns(a.dataset.use, { value: p.prefill[a.dataset.use], status: "confirmed" }); viewCreditsProject(id); });
  $("#pdd")?.addEventListener("click", async () => {
    const md = await (await fetch(`/api/projects/${p.id}/pd.md`)).text();
    const w = window.open("", "_blank");
    w.document.write(`<!doctype html><title>PDD draft: ${esc(p.name)}</title><style>body{font:15px/1.55 Georgia,serif;max-width:760px;margin:40px auto;padding:0 20px;color:#17262a}table{border-collapse:collapse;width:100%;font-size:13px}td,th{border:1px solid #cbd3cf;padding:4px 6px;text-align:left}h1{font-size:26px}h2{margin-top:28px}@media print{body{margin:0}}</style>${mdToHtml(md)}`);
    w.document.close();
  });
  const ec = () => patch({ estimate_inputs: { cover_pct: $("#e-cover").value === "" ? null : +$("#e-cover").value, years: +$("#e-years").value || 20 } }).then(() => viewCreditsProject(id));
  $("#e-cover")?.addEventListener("change", ec); $("#e-years")?.addEventListener("change", ec);
  $("#r-save")?.addEventListener("click", async () => {
    try {
      await api(`projects/${p.id}/credits`, { method: "POST", body: { stage: $("#r-stage").value, date: $("#r-date").value, step: $("#r-step").value,
        tco2e: $("#r-q").value === "" ? null : +$("#r-q").value, evidence: $("#r-ev").value } });
      toast("Progress recorded."); viewCreditsProject(id);
    } catch (e) { $("#r-err").textContent = e.message; }
  });
  $$("[data-delev]").forEach(b => b.onclick = async () => { if (!confirm("Remove this entry from the credit record?")) return; await api(`projects/${p.id}/credits/${b.dataset.delev}`, { method: "DELETE" }); viewCreditsProject(id); });
}
async function setIntent(id) {
  const p = await api("projects/" + id);
  await api("projects/" + id, { method: "PATCH", body: { carbon: { ...(p.carbon || {}), intent: "yes" } } }); viewCreditsProject(id);
}
function mdToHtml(md) {
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/_(.+?)_/g, "<i>$1</i>");
  const out = []; let table = null, list = false;
  for (const line of md.split("\n")) {
    if (line.startsWith("|")) {
      const cells = line.split("|").slice(1, -1).map(c => c.trim());
      if (cells.every(c => /^-+$/.test(c))) continue;
      if (!table) { table = []; out.push("<table>"); out.push("<tr>" + cells.map(c => `<th>${inline(c)}</th>`).join("") + "</tr>"); }
      else out.push("<tr>" + cells.map(c => `<td>${inline(c)}</td>`).join("") + "</tr>");
      continue;
    } else if (table) { out.push("</table>"); table = null; }
    if (line.startsWith("- ")) { if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${inline(line.slice(2))}</li>`); continue; }
    if (list) { out.push("</ul>"); list = false; }
    const h = line.match(/^(#{1,3}) (.*)/);
    if (h) out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  if (table) out.push("</table>"); if (list) out.push("</ul>");
  return out.join("\n");
}

/* ---------- Settings ---------- */
async function viewSettings(tab = "risks") {
  SETTINGS = await api("settings");
  const tabs = `<div class="tabs"><a href="#/settings/risks" class="${tab === "risks" ? "on" : ""}">Risks and weights</a><a href="#/settings/price" class="${tab === "price" ? "on" : ""}">Carbon price</a><a href="#/settings/feedback" class="${tab === "feedback" ? "on" : ""}">Expert feedback</a></div>`;
  if (tab === "price") {
    page(`<h1>Settings</h1>${tabs}<div style="max-width:320px"><label for="price">Price per tCO2e (USD)</label><input id="price" type="number" min="0" step="0.5" value="${price() ?? ""}">
      <p class="note">Your own assumption. Used only to convert quantities to USD.</p></div>`);
    $("#price").onchange = e => savePrice(e.target.value).then(() => toast("Price saved."));
    return;
  }
  if (tab === "feedback") {
    const rows = await api("feedback"), s = await api("summary");
    page(`<h1>Settings</h1>${tabs}
      <p class="hint">${rows.length ? `Experts reviewed ${s.feedback.total} past planting${s.feedback.total > 1 ? "s" : ""}. The verdict matched in ${s.feedback.yes}, partly in ${s.feedback.partly}, and missed in ${s.feedback.no}.` : "No expert reviews yet. Run a backcast on a past planting and ask someone who knows the site."}</p>
      ${rows.length ? `<table><thead><tr><th>Site</th><th>Planted</th><th>Verdict</th><th>Outcome</th><th>Match</th><th>Reviewer</th><th>Notes</th><th>Date</th></tr></thead><tbody>
      ${rows.map(f => `<tr class="click" onclick="location.hash='#/projects/${f.project_id}/plots/${f.plot_id}'"><td>${esc(f.plot_name)}</td><td>${fmtDate(f.planting_date)}</td><td>${VERDICT[f.verdict] || "–"}</td><td>${esc(f.outcome)}</td><td>${esc(f.agrees)}</td><td>${esc(f.tester_role)}${f.tester_name ? ", " + esc(f.tester_name) : ""}</td><td>${esc(f.notes)}</td><td>${new Date(f.created * 1000).toLocaleDateString("en-GB")}</td></tr>`).join("")}</tbody></table>` : ""}
      <div class="actions"><a class="btn ghost" href="/api/feedback.csv">Download all feedback (CSV)</a></div>`);
    return;
  }
  const cfg = SETTINGS.risks;
  page(`<h1>Settings</h1>${tabs}<p class="hint">Switch risks on or off and set how much each counts in the screening score. Scores are scaled, so weights don't need to add up to 100.</p>
    <table class="weights"><thead><tr><th>On</th><th>Risk</th><th>Source</th><th>Weight</th><th>What it checks</th></tr></thead><tbody>
    ${META.risks.map(r => `<tr><td><input type="checkbox" data-on="${r.key}" ${cfg[r.key].enabled ? "checked" : ""} aria-label="Use ${esc(r.name)}"></td><td>${esc(r.name)}</td><td><span class="tag">${SOURCE[r.source]}</span></td>
      <td><input type="number" min="0" max="100" data-w="${r.key}" value="${cfg[r.key].weight}" aria-label="Weight for ${esc(r.name)}"></td><td class="hint" style="margin:0">${esc(r.about)}<br><span class="note">${esc(r.basis)}</span></td></tr>`).join("")}</tbody></table>
    <p class="hint" id="wsum" style="margin-top:10px"></p><p class="err" id="werr"></p>
    <div class="actions"><button id="wsave">Save</button><button class="ghost" id="wreset">Reset to defaults</button></div>`);
  const sum = () => { const t = $$("[data-w]").filter(i => $(`[data-on="${i.dataset.w}"]`).checked).reduce((a, i) => a + (+i.value || 0), 0); $("#wsum").textContent = t === 100 ? "Weights add up to 100." : `Weights add up to ${t}. Scores are scaled, so this is fine.`; };
  $$("[data-w], [data-on]").forEach(i => i.addEventListener("input", sum)); sum();
  $("#wsave").onclick = async () => {
    const out = {}; META.risks.forEach(r => out[r.key] = { enabled: $(`[data-on="${r.key}"]`).checked, weight: +$(`[data-w="${r.key}"]`).value || 0 });
    if (!Object.values(out).some(v => v.enabled)) { $("#werr").textContent = "Keep at least one risk switched on."; return; }
    SETTINGS = await api("settings", { method: "PATCH", body: { risks: out } }); toast("Saved. Every plot's score is updated.");
  };
  $("#wreset").onclick = async () => { await api("settings", { method: "PATCH", body: { reset_risks: true } }); viewSettings("risks"); toast("Weights reset."); };
}

route();
