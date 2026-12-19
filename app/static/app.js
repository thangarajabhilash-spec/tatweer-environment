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
  trackRequest(opts.method || "GET", path);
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
  track("assessment finished", { status: x.assessment_status, verdict: x.assessment?.verdict, seconds: x.assessment?.seconds });
  notice(x.assessment_status === "done" ? `${x.name} is ready: ${VERDICT_LONG[x.assessment?.verdict] || "assessed"}.` : x.assessment_cloudy ? `${x.name}: too cloudy to judge.` : `${x.name}: the assessment did not finish.`,
    `#/projects/${x.project_id}/plots/${x.id}`);
  const h = location.hash;
  if (draw || $("#f-name")) return;   // never throw away a drawing or a half-filled form
  if (h === "#/sites" || h === "#/home" || !h || h.endsWith("/plots/" + x.id) || h === `#/projects/${x.project_id}` || h.startsWith(`#/projects/${x.project_id}/plots/`)) route();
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
const VERDICT = { too_wet: "Too wet", too_dry: "Too dry", in_band: "In band", low_edge: "Lower edge", high_edge: "Upper edge", no_reference: "No verdict" };
const VERDICT_LONG = {
  too_wet: "Too wet for mangroves here", too_dry: "Too dry for mangroves here",
  in_band: "Flooding matches nearby natural stands", no_reference: "Not enough to judge flooding here",
  low_edge: "At the lower edge for mangroves", high_edge: "At the upper edge for mangroves",
};
const longVerdict = a => a.basis === "tide" && a.verdict === "in_band" ? "At the right tide height for mangroves" : VERDICT_LONG[a.verdict];
const cm = m => `${Math.abs(Math.round(m * 100))} cm ${m < 0 ? "below" : "above"} mean sea level`;
/** What the tide check found, for plots without natural mangroves to compare with. */
const speciesOf = a => META.species[a.species || META.default_species];
function tideText(a) {
  const t = a.tide, why = (WHY_NONE[a.no_verdict_reason] || WHY_NONE.stands)(a);
  const found = t.level_m != null ? `The ground sits about ${cm(t.level_m)} and is under water about ${pct(t.under)} of the time, give or take ${Math.round(t.margin_m * 100)} cm in height. The satellite passes at the same hour each time and misses some tides, so its ${pct(a.site_F)} of passes is not a share of time.`
    : a.verdict === "too_wet" ? "The plot was under water on almost every pass, even at the lowest tides seen." : "The plot was dry on almost every pass, even at the highest tides seen.";
  return `${why} So we compared the plot with the tide instead. ${found}`;
}
const WHY_NONE = {
  species: a => `The map of natural mangroves does not show species, so it cannot tell how often ${speciesOf(a).name} floods here.`,
  stands: a => `Too few mapped mangrove stands within ${a.search_km || 3} km give a local reference.`,
  land_edge: a => `The mangroves nearby are hemmed in by farmland or forest along ${a.land_edge_pct}% of their edge, so satellite images cannot show how often they flood.`,
  tide_far: () => "There is no tide data close enough to judge it that way either.",
  tide_misfit: () => "The tide does not explain when this plot floods either. This happens in lagoons that fill late.",
  canopy: () => "The plot was already green before planting. Leaves hide the water, so its flooding cannot be read from space.",
};
const PURPOSE = { permit: "Required by a permit or law", voluntary: "Voluntary", csr: "CSR or community planting", carbon: "For carbon credits", control: "Control plot (not planted, for the baseline)" };
const LEVEL_COLOR = { low: "#4fd07f", moderate: "#ff9d42", high: "#ff4f6d" };

/* ---------- Light and dark ---------- */
function themeLabel() { $("#theme").textContent = document.documentElement.dataset.theme === "dark" ? "Light mode" : "Dark mode"; }
$("#theme").onclick = () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  if (dark) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme;
  localStorage.theme = dark ? "dark" : "light"; themeLabel();
};
themeLabel();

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
// Fit to the part of the map the floating panel leaves visible
function fit(bounds, maxZoom = 15) {
  const wide = innerWidth > 960, list = wide && !$("#plots").hidden && plotList.open;
  map.fitBounds(bounds, { maxZoom, paddingTopLeft: [list ? 340 : 24, 24], paddingBottomRight: [wide ? 480 : 24, 24] });
}
const ring = poly => poly.map(([x, y]) => [y, x]);
function showMap(on) {
  $("#mapwrap").hidden = !on; $("#page").hidden = on;
  $("#panel").hidden = false;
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
  [/^#\/(?:home|projects)$/, () => viewOverview()], [/^#\/new(?:\/(\w+))?$/, t => viewNew(t)], [/^#\/sites$/, viewSites], [/^#\/credits\/(\w+)\/docs\/(\w+)$/, (a, b) => viewDoc(a, b)], [/^#\/projects\/(\w+)$/, viewProject],
  [/^#\/projects\/(\w+)\/plots\/(\w+)$/, viewPlot], [/^#\/credits$/, viewCredits], [/^#\/credits\/(\w+)(?:\/(\w+))?(?:#[\w-]+)?$/, viewCreditsProject],
  [/^#\/settings(?:\/(\w+))?$/, viewSettings],
];
async function route() {
  clearInterval(POLL); draw = null; JOBS.hooks.clear();
  const h = location.hash || "#/home";
  // Home holds every project, so a project's own screens light it up; Credits is the totals page only
  const on = n => n === "home" ? /^#\/(home|projects|new|credits\/)/.test(h) : n === "credits" ? h === "#/credits" : h.startsWith("#/" + n);
  $$(".side a[data-nav]").forEach(a => a.classList.toggle("on", on(a.dataset.nav)));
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
let keepFocus = false;
function page(html) {
  // On a repaint, the field being typed in keeps its focus and its text
  const el = document.activeElement, key = keepFocus && $("#page").contains(el) && (el.id ? `[id="${el.id}"]` : el.dataset.sap ? `[data-sap="${el.dataset.sap}"]` : el.dataset.inc ? `[data-inc="${el.dataset.inc}"]` : null);
  const typed = key && el.matches("input:not([type=checkbox], [type=radio])") && el.value !== el.defaultValue ? el.value : null;
  showMap(false); $("#page").innerHTML = html; $("#page").scrollTop = 0;
  const now = key && $(key);
  if (!now) return;
  now.focus({ preventScroll: true });
  if (typed != null) {      // the browser fires no change event for text put back by a script, so save it on leaving the field
    let saved = false; now.value = typed;
    now.addEventListener("change", () => saved = true, { once: true });
    now.addEventListener("blur", () => !saved && now.isConnected && now.dispatchEvent(new Event("change")), { once: true });
  }
}
/** Ask before something that cannot be undone. Resolves to true or false. */
function confirmDialog(title, text, label) {
  return new Promise(done => {
    const d = document.createElement("dialog");
    d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="actions"><button value="yes" class="danger">${esc(label)}</button><button value="no" class="ghost" autofocus>Cancel</button></div></form>`;
    document.body.append(d); d.showModal();
    d.addEventListener("close", () => { d.remove(); done(d.returnValue === "yes"); });
  });
}

/* ---------- Home ---------- */
function nextStep(x) {
  const a = x.assessment;
  if (x.assessment_status === "running") return "Satellite check running";
  if (!x.planting_date) return "Add a planting date";
  if (x.assessment_status !== "done" || !a) return "Run the assessment";
  if (a.verdict === "too_wet") return a.move ? `Move about ${a.move.distance_m} m ${a.move.direction}` : "Raise the bed or find higher ground";
  if (a.verdict === "too_dry") return a.move ? `Move about ${a.move.distance_m} m ${a.move.direction}, or dig a channel` : "Dig a feeder channel";
  if (a.verdict === "low_edge") return "Survey the height, consider raising the bed";
  if (a.verdict === "high_edge") return "Survey the height, consider a channel";
  if (a.verdict === "no_reference") return "Measure flooding on site";
  const open = x.risk.risks.filter(k => k.enabled && k.source === "checklist" && k.status === "unknown").length;
  return open ? `Walk the site, ${open} checks open` : "Ready to plan planting";
}
const plotState = x => x.assessment_status === "running" ? `<span class="hint" data-job="${x.id}">Assessing</span>`
  : x.assessment_status === "error" ? (x.assessment_cloudy ? `<span class="chip none">Too cloudy</span>` : chip("high", "Failed")) : x.assessment_status === "done" ? (x.risk.level ? chip(x.risk.level) : `<span class="chip none">Not scored</span>`) : chip(null);
const jobText = now => now.forEach((j, jid) => { const el = $(`[data-job="${jid}"]`); if (el) { const l = jobLine(j); el.textContent = l.count ? "Measuring," + l.count : l.stage; } });

const RESULT = { too_wet: "Too wet", too_dry: "Too dry", in_band: "In range", low_edge: "Lower edge", high_edge: "Upper edge", no_reference: "No verdict" };
const group = x => !x.assessment ? "todo" : { too_wet: "out", too_dry: "out", in_band: "in", low_edge: "edge", high_edge: "edge" }[x.assessment.verdict] || "none";
/** Green cover before planting and now, as a pair of percentages. Null under a year after planting. */
const green = a => a && a.green_before_pct != null && a.green_cover_pct != null && a.years_since_planting >= 1 ? [Math.round(a.green_before_pct), Math.round(a.green_cover_pct)] : null;
function greenText(a) {
  const g = green(a); if (!g) return "";
  const d = g[1] - g[0];
  return `Green cover went from ${g[0]}% before planting to ${g[1]}% now. ` + (d >= 20 ? "The plot is much greener." : d <= -15 ? "The plot is less green." : "That is little change.");
}
const homeView = { group: "all", project: "" };   // filters survive opening a plot and coming back
/** Site checks: every plot and its flooding verdict. The Derisk step for mangrove projects. */
async function viewSites() {
  const ps = (await api("summary")).projects, all = ps.flatMap(p => p.plots.map(x => ({ ...x, project: p })));
  const head = `<div class="titlebar"><h1>Site checks</h1><div class="actions"><button onclick="newProject()">New project</button></div></div>`;
  const empty = ps.filter(p => !p.plots.length);
  const links = empty.map(p => `<span class="emptyp"><a href="#/projects/${p.id}">${esc(p.name)}</a> <button class="danger small" data-delp="${p.id}" aria-label="Delete project ${esc(p.name)}">Delete</button></span>`).join(" ");
  const wireDelete = () => {
    $$("[data-delp]").forEach(b => b.onclick = () => deleteDialog(ps.find(p => p.id === b.dataset.delp)));
    $$("[data-del]").forEach(b => b.onclick = e => { e.stopPropagation(); const x = all.find(v => v.id === b.dataset.del); deleteDialog(x.project, x); });   // the row itself opens the plot
  };
  if (!all.length) {
    page(head + `<p>${empty.length ? `No plots yet. Open a project to draw one: ${links}` : "No plots yet. Create a project, then draw a plot on its map."}</p>`);
    return wireDelete();
  }
  const rank = x => x.assessment_status === "running" ? 0 : x.assessment_status === "error" ? 1 : group(x) === "out" ? 2 : x.risk.level === "high" ? 3 : !x.assessment ? 4 : x.risk.level === "moderate" ? 5 : 6;
  all.sort((u, v) => rank(u) - rank(v) || u.name.localeCompare(v.name));
  if (!ps.some(p => p.id === homeView.project && p.plots.length)) homeView.project = "";
  const mine = all.filter(x => !homeView.project || x.project.id === homeView.project);
  const groups = [["all", "All"], ["out", "Outside range"], ["todo", "Not run yet"], ["edge", "At the edge"], ["in", "In range"], ["none", "No verdict"]]
    .map(([k, label]) => [k, label, k === "all" ? mine.length : mine.filter(x => group(x) === k).length]).filter(([k, , c]) => c || k === "all");
  if (!groups.some(([k]) => k === homeView.group)) homeView.group = "all";
  const rows = mine.filter(x => homeView.group === "all" || group(x) === homeView.group), used = ps.filter(p => p.plots.length);
  const flood = a => a.reference_band ? `Floods ${pct(a.site_F)}, stands ${[...new Set(a.reference_band.map(pct))].join(" to ")}` : a.tide?.under != null && a.basis === "tide" ? `Under water ${pct(a.tide.under)} of the time` : `Floods ${pct(a.site_F)}`;
  const credits = x => x.tco2e == null ? `<span class="hint">Excluded</span>` : tonnes(x.tco2e);
  page(head + `<div class="filters"><div class="seg" role="group" aria-label="Filter by flooding result">${groups.map(([k, label, c]) => `<button data-g="${k}" class="${k === homeView.group ? "on" : ""}" aria-pressed="${k === homeView.group}">${label} ${c}</button>`).join("")}</div>
      ${used.length > 1 ? `<select id="h-project" aria-label="Project"><option value="">All projects</option>${used.map(p => `<option value="${p.id}" ${p.id === homeView.project ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>` : ""}</div>
    <table class="plotlist"><thead><tr><th>Plot</th><th class="num">Size</th><th>Planting</th><th>Flooding</th><th>Green cover</th><th>Risk</th><th class="num">Potential tCO2e</th><th>Next step</th><th></th></tr></thead><tbody>
    ${rows.map(x => { const a = x.assessment, to = `#/projects/${x.project.id}/plots/${x.id}`; return `<tr class="click" onclick="location.hash='${to}'">
      <td><a href="${to}">${esc(x.name)}</a><span class="sub">${esc(x.project.name)}</span></td><td class="num">${fmt(x.area_ha, 2)} ha</td>
      <td>${x.planting_date ? fmtDate(x.planting_date) : `<span class="hint">No date</span>`}</td>
      <td>${a ? `<span class="result ${a.verdict}">${RESULT[a.verdict]}</span>${a.borderline && group(x) !== "edge" ? " Close call" : ""}<span class="sub">${flood(a)}</span>` : `<span class="hint">–</span>`}</td>
      <td>${green(a) ? `${green(a)[0]}% to ${green(a)[1]}%<span class="sub">before planting, now</span>` : a?.green_cover_pct != null ? `${Math.round(a.green_cover_pct)}%<span class="sub">now</span>` : `<span class="hint">–</span>`}</td>
      <td>${plotState(x)}</td><td class="num">${credits(x)}</td><td>${nextStep(x)}</td>
      <td class="num"><button class="danger small" data-del="${x.id}" aria-label="Delete ${esc(x.name)}">Delete</button></td></tr>`; }).join("")}</tbody></table>
    ${empty.length ? `<p class="hint" style="margin-top:16px">Projects without plots: ${links}</p>` : ""}`);
  $$("[data-g]").forEach(b => b.onclick = () => { homeView.group = b.dataset.g; repaint(viewSites); });
  if ($("#h-project")) $("#h-project").onchange = e => { homeView.project = e.target.value; repaint(viewSites); };
  wireDelete();
  JOBS.hooks.add(jobText);
}
/** Delete one plot, or its whole project. Only offered on Home. */
function deleteDialog(p, x) {
  const n = p.plots.length, d = document.createElement("dialog");
  d.innerHTML = `<form method="dialog"><h2>Delete ${esc((x || p).name)}?</h2>
    <p>This cannot be undone. Expert feedback stays in the feedback log.</p>
    <div class="actions">
      ${x ? `<button value="plot" class="danger">Delete this plot</button>` : ""}
      <button value="project" class="danger">Delete project ${esc(p.name)}${n ? ` and ${n === 1 ? "its 1 plot" : `all ${n} plots`}` : ""}</button>
      <button value="cancel" class="ghost" autofocus>Cancel</button></div></form>`;
  document.body.append(d); d.showModal();
  d.addEventListener("close", async () => {
    const what = d.returnValue; d.remove();
    if (what !== "plot" && what !== "project") return;
    try {
      await api(what === "plot" ? "plots/" + x.id : "projects/" + p.id, { method: "DELETE" });
      toast(`Deleted ${what === "plot" ? x.name : p.name}.`);
    } catch (e) { toast(e.message); }
    repaint(location.hash === "#/sites" ? viewSites : route);
  });
}
const chip = (level, label) => level ? `<span class="chip ${level}">${label || LEVEL[level] || STATUS[level]}</span>` : `<span class="chip none">Not assessed</span>`;
const stageName = k => META.stages.find(s => s.key === k)?.name;

/** One form for a project, new or existing. onSaved gets the saved project. */
function projectForm(p, onSaved, opts = {}) {
  const regions = ["Abu Dhabi", "India", "Other"], region = p?.region || regions[0], d = document.createElement("dialog");
  if (!regions.includes(region)) regions.unshift(region);
  d.innerHTML = `<form method="dialog"><h2>${p ? "Edit project" : "New project"}</h2>
    <label for="np-name">Project name</label><input id="np-name" required placeholder="e.g. Mirfa phase 2" value="${esc(p?.name || "")}">
    ${p ? "" : `<label for="np-type">Project type</label><select id="np-type">${META.types.map(x => `<option value="${x.id}" ${x.status !== "active" ? "disabled" : ""} ${x.id === (opts.type || "mangrove") ? "selected" : ""}>${esc(pick(x, "name"))}${x.status !== "active" ? ` (${t("in development")})` : ""}</option>`).join("")}</select>`}
    <label for="np-region">Region</label><select id="np-region">${regions.map(x => `<option ${x === region ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
    <label for="np-notes">Notes</label><textarea id="np-notes">${esc(p?.notes || "")}</textarea>
    <label class="check"><input type="checkbox" id="np-carbon" ${p?.carbon?.intent === "yes" || (!p && opts.carbon) ? "checked" : ""}> For carbon offsets</label>
    <p class="note" style="margin:4px 0 0">Adds the project to Credits. You can change this at any time.</p>
    <p class="err" id="np-err"></p>
    <div class="actions"><button value="ok">${p ? "Save changes" : "Create project"}</button><button type="button" class="ghost" id="np-cancel">Cancel</button></div></form>`;
  document.body.append(d); d.showModal();
  $("#np-cancel", d).onclick = () => d.close();
  d.addEventListener("close", () => d.remove());
  $("form", d).onsubmit = async e => {
    e.preventDefault();      // stay open until it is saved, so an error loses nothing
    const carbon = $("#np-carbon", d).checked, body = { name: $("#np-name", d).value, region: $("#np-region", d).value, notes: $("#np-notes", d).value };
    if (!p) { body.for_carbon = carbon; body.type = $("#np-type", d).value; } else if (carbon !== (p.carbon?.intent === "yes")) body.carbon = { intent: carbon ? "yes" : "no" };
    try {
      const saved = await api(p ? "projects/" + p.id : "projects", { method: p ? "PATCH" : "POST", body });
      d.close(); onSaved(saved);
    } catch (err) { $("#np-err", d).textContent = err.message; }
  };
}
const newProject = () => { location.hash = "#/new"; };   // type first, then the rest of the form

/* ---------- Projects list ---------- */
async function viewProjects() {
  const ps = await api("projects");
  if (!ps.length) return page(`<h1>Projects</h1><p class="lede">No projects yet. Create a project, draw a planting block, and get a tidal flooding check in a few minutes.</p>
    <div class="actions"><button onclick="newProject()">New project</button></div>`);
  const order = ["high", "moderate", "low"];
  page(`<div style="display:flex;justify-content:space-between;align-items:flex-start">
      <div><h1>Projects</h1><p class="lede">Each project holds the plots you plan to plant or have planted.</p></div>
      <div class="actions" style="margin:0;align-items:center"><button onclick="newProject()">New project</button></div></div>
    <table><thead><tr><th>Name</th><th>Region</th><th class="num">Plots</th><th class="num">Area</th><th>Highest risk</th><th>Carbon</th></tr></thead><tbody>
    ${ps.map(p => {
      const lv = order.find(l => p.plots.some(x => x.risk.level === l));
      return `<tr class="click" onclick="location.hash='#/projects/${p.id}'"><td><a href="#/projects/${p.id}">${esc(p.name)}</a></td><td>${esc(p.region || "")}</td>
        <td class="num">${p.plots.length}</td><td class="num">${fmt(p.area_ha, 1)} ha</td><td>${lv ? chip(lv) : '<span class="hint">–</span>'}</td>
        <td>${p.estimate.tco2e == null ? "–" : `${tonnes(p.estimate.tco2e)} tCO2e ${p.carbon?.intent === "yes" ? "estimated" : "stored"}`}</td></tr>`;
    }).join("")}</tbody></table>`);
}

/* ---------- Project (map) ---------- */
let drawn = new Map();      // plot id -> its shape on the map
let dots = new Map();       // plot id -> a dot, shown while the shape is too small to see
function showDots() {
  dots.forEach((dot, id) => {
    const b = drawn.get(id).getBounds(), a = map.latLngToLayerPoint(b.getNorthWest()), z = map.latLngToLayerPoint(b.getSouthEast());
    const small = Math.max(z.x - a.x, z.y - a.y) < 16 && !draw;
    if (small) dot.addTo(layers); else layers.removeLayer(dot);
    const e = small && dot.getElement(); if (e) e.style.opacity = drawn.get(id).getElement()?.style.opacity || "";
  });
}
map.on("zoomend", showDots);
function drawPlots(plots, activeId, onClick) {
  layers.clearLayers(); drawn = new Map(); dots = new Map();
  for (const x of plots) {
    const lv = x.risk?.level, active = x.id === activeId;
    const pl = L.polygon(ring(x.polygon), {
      color: "#fff", weight: active ? 3 : 1.5, dashArray: lv ? null : "5 4", fillColor: LEVEL_COLOR[lv] || "#7d8a8a",
      fillOpacity: active ? 0 : lv ? 0.35 : 0.12,
    }).addTo(layers).bindTooltip(`${esc(x.name)}: ${lv ? LEVEL[lv] + " risk" : x.assessment_status === "running" ? "assessing" : x.assessment_status === "done" ? "not scored" : "not assessed"}`);
    if (onClick) pl.on("click", () => !draw && onClick(x));
    drawn.set(x.id, pl);
    const dot = L.circleMarker(pl.getBounds().getCenter(), { radius: 7, color: "#fff", weight: 2, fillColor: LEVEL_COLOR[lv] || "#7d8a8a", fillOpacity: 1 }).bindTooltip(pl.getTooltip().getContent());
    if (onClick) dot.on("click", () => !draw && onClick(x));
    dots.set(x.id, dot);
  }
  showDots();
  return [...drawn.values()];
}

/* The plot list on the left of the map. It stays while you move between a project's plots, and can be hidden. */
const plotList = { project: null, q: "", open: localStorage.plotList ? localStorage.plotList === "open" : innerWidth > 1180 };
function plotsPanel(p, activeId) {
  const el = $("#plots"), wrap = $("#mapwrap");
  el.hidden = !p;
  if (!p) return wrap.classList.remove("listed");
  if (plotList.project !== p.id) Object.assign(plotList, { project: p.id, q: "" });
  const n = p.plots.length;
  const show = open => {
    plotList.open = open; wrap.classList.toggle("listed", open); el.classList.toggle("closed", !open);
    $("#pl-body").hidden = !open; $("#pl-toggle").setAttribute("aria-expanded", open); $("#pl-toggle").textContent = open ? "Hide" : `Show plots (${n})`;
  };
  el.innerHTML = `<div class="pl-head"><h2>Plots</h2><button class="ghost small" id="pl-toggle" aria-controls="pl-body"></button></div>
    <div id="pl-body">
      ${n ? `<div class="pl-search"><input type="search" id="pl-q" aria-label="Search plots" placeholder="Search by name, result or year" value="${esc(plotList.q)}" autocomplete="off"><p class="note" id="pl-count" aria-live="polite"></p></div>
      <ul class="plots">${p.plots.map(x => `<li data-id="${x.id}"><a href="#/projects/${p.id}/plots/${x.id}" ${x.id === activeId ? 'aria-current="page"' : ""}>
        <span class="top"><span class="name">${esc(x.name)}</span>${plotState(x)}</span>
        <span class="meta">${fmt(x.area_ha, 2)} ha, ${x.planting_date ? `${isPlanned(x.planting_date) ? "planned" : "planted"} ${fmtDate(x.planting_date)}` : "no planting date"}${x.assessment ? `. Flooding: ${RESULT[x.assessment.verdict].toLowerCase()}` : ""}</span></a></li>`).join("")}</ul>`
      : `<p class="hint pl-empty">Draw the planting area on the map, or import a KML or GeoJSON file. One plot per planting block works best.</p>`}
      <div class="pl-foot"><button id="draw">Draw a plot</button><button class="ghost" id="imp">Import file</button><input type="file" id="file" accept=".kml,.geojson,.json" hidden></div>
    </div>`;
  const text = x => [x.name, x.planting_date, x.planting_date && fmtDate(x.planting_date), x.assessment ? RESULT[x.assessment.verdict] : "not assessed", x.risk.level && LEVEL[x.risk.level] + " risk"].filter(Boolean).join(" ").toLowerCase();
  const filter = () => {
    const words = plotList.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = new Set(p.plots.filter(x => words.every(w => text(x).includes(w))).map(x => x.id));
    $$(".plots li", el).forEach(li => li.hidden = !hit.has(li.dataset.id));
    drawn.forEach((pl, id) => { const e = pl.getElement(); if (e) e.style.opacity = hit.has(id) || id === activeId ? "" : .2; });
    showDots();
    $("#pl-count").textContent = !words.length ? "" : hit.size ? `${hit.size} of ${n} plots` : "No plots match. Try a name, a year, or a result such as too wet.";
  };
  if (n) {
    $("#pl-q").oninput = e => { plotList.q = e.target.value; filter(); };
    $("#pl-q").onkeydown = e => { if (e.key === "Enter") $(".plots li:not([hidden]) a", el)?.click(); };
    filter();
  }
  $("#pl-toggle").onclick = () => { show(!plotList.open); localStorage.plotList = plotList.open ? "open" : "closed"; };
  $("#draw").onclick = () => startDraw(p);
  $("#imp").onclick = () => $("#file").click();
  $("#file").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const r = await api(`projects/${p.id}/import`, { method: "POST", body: { filename: f.name, content: await f.text() } });
      toast(`Imported ${r.created} plot${r.created === 1 ? "" : "s"}. Add a planting date to each, then run the assessment.`);
      const to = `#/projects/${p.id}`; if (location.hash === to) viewProject(p.id); else location.hash = to;
    } catch (err) { toast(err.message); }
    e.target.value = "";
  };
  show(plotList.open || !n);
  $('[aria-current="page"]', el)?.scrollIntoView({ block: "nearest" });
  JOBS.hooks.add(jobText);
}

async function viewProject(id) {
  const p = await api("projects/" + id);
  showMap(true);
  const on = p.carbon?.intent === "yes", n = p.plots.length, counted = p.counted_plots;
  $("#panel").innerHTML = `
    <header>
      ${crumbs([["Projects", "#/home"], [p.name, `#/credits/${p.id}`], ["Map"]])}
      <h1>${esc(p.name)}</h1>
      <p class="hint" style="margin:0">${[esc(p.region || ""), `${n} plot${n === 1 ? "" : "s"}`, `${fmt(p.area_ha, 1)} ha`, p.saplings ? `${fmt(p.saplings)} saplings` : ""].filter(Boolean).join(", ")}</p>
      ${p.notes ? `<p class="pnotes">${esc(p.notes)}</p>` : ""}
      <div class="actions"><button class="ghost" id="p-edit">Edit project</button>${n ? `<a class="btn ghost" href="/api/projects/${p.id}/report" target="_blank" rel="noopener">Export report</a>` : ""}</div>
    </header>
    <section>
      <div class="pair"><h2 id="ci-lab">For carbon offsets</h2><div class="seg" role="group" aria-labelledby="ci-lab">
        ${[["yes", "Yes"], ["no", "No"]].map(([k, t]) => `<button data-ci="${k}" class="${(k === "yes") === on ? "on" : ""}" aria-pressed="${(k === "yes") === on}">${t}</button>`).join("")}</div></div>
      ${on ? `<p class="hint">${!n ? "Draw a plot to get an estimate." : counted ? `${counted} of ${n} plot${n === 1 ? "" : "s"} counted, about ${tonnes(p.estimate.tco2e)} tCO2e over ${p.estimate.years} years.` : "No plots are counted yet. Choose them in Credits."}</p><a class="btn" href="#/credits/${p.id}">Open in Credits</a>`
        : `<p class="hint" style="margin:0">Choose Yes to estimate credits and track this project in Credits. This works for past plantings too.</p>`}
    </section>
    ${n ? `<section><a href="/api/projects/${p.id}/boundary.kml">Download plot boundaries (KML)</a></section>` : ""}`;
  $("#p-edit").onclick = () => projectForm(p, () => { toast("Changes saved."); viewProject(id); });
  $$("[data-ci]").forEach(b => b.onclick = async () => {
    if ((b.dataset.ci === "yes") === on) return;
    try { await api("projects/" + p.id, { method: "PATCH", body: { carbon: { intent: b.dataset.ci } } }); toast(on ? "Removed from Credits. Its records are kept." : "Added to Credits."); viewProject(id); } catch (e) { toast(e.message); }
  });
  const polys = drawPlots(p.plots, null, x => location.hash = `#/projects/${p.id}/plots/${x.id}`);
  plotsPanel(p);
  if (polys.length) fit(L.featureGroup(polys).getBounds().pad(0.3)); else map.setView([24.22, 53.98], 10);
}

/** Draw an outline. With edit, redraw the outline in an open form: {x, pts, draft} as passed to plotForm. */
function startDraw(p, edit) {
  draw = { pts: [], line: null };
  plotsPanel(null); drawPlots(p.plots.filter(o => o.id !== edit?.x?.id));
  if (edit?.x) L.polygon(ring(edit.x.polygon), { color: "#fff", weight: 1.5, dashArray: "3 5", fill: false, interactive: false }).addTo(layers);
  $("#panel").innerHTML = `<header>${crumbs([["Projects", "#/home"], [p.name, `#/credits/${p.id}`], ["Map", `#/projects/${p.id}`], [edit ? "Redraw" : "New plot"]])}<h1>${edit ? "Redraw the outline" : "Draw a plot"}</h1>
    <p class="hint" style="margin:0">Click the map to place the corners of the planting block.</p></header>
    <section><p id="dinfo">No corners yet.</p><div class="actions"><button id="dclose" disabled>Finish outline</button><button class="ghost" id="dundo" disabled>Undo corner</button><button class="ghost" id="dcancel">Cancel</button></div></section>`;
  draw.onChange = pts => {
    $("#dinfo").textContent = pts.length ? `${pts.length} corner${pts.length > 1 ? "s" : ""} placed${pts.length > 2 ? `, ${areaHa(pts).toFixed(1)} ha` : ""}.` : "No corners yet.";
    $("#dclose").disabled = pts.length < 3; $("#dundo").disabled = !pts.length;
  };
  $("#dundo").onclick = () => {
    draw.pts.pop(); if (draw.line) layers.removeLayer(draw.line);
    draw.line = L.polyline(draw.pts, { color: "#fff", weight: 2, dashArray: "4 4" }).addTo(layers); draw.onChange(draw.pts);
  };
  $("#dcancel").onclick = () => { draw = null; if (edit) plotForm(p, edit); else viewProject(p.id); };
  $("#dclose").onclick = () => { const pts = draw.pts; draw = null; plotForm(p, { ...edit, pts }); };
}

function plotFields(x = {}) {
  const kind = x.species || META.default_species;
  return `<label for="f-species">Mangrove species</label><select id="f-species">${Object.entries(META.species).map(([k, s]) => `<option value="${k}" ${k === kind ? "selected" : ""}>${esc(s.name)} (${esc(s.common)})</option>`).join("")}</select>
    <p class="note" style="margin:4px 0 0" id="f-snote"></p>
    <label for="f-name">Plot name</label><input id="f-name" value="${esc(x.name || "")}" placeholder="e.g. North block">
    <div class="row"><div><label for="f-date">Planting date</label><input id="f-date" type="date" value="${esc(x.planting_date || "")}"></div>
    <div><label for="f-age">Sapling age at planting (months)</label><input id="f-age" type="number" min="0" max="60" value="${x.sapling_age_months ?? ""}">
    <p class="note" style="margin:4px 0 0">0 for propagules planted directly.</p></div></div>
    <label for="f-count">Number of saplings</label><input id="f-count" type="number" min="0" step="1" inputmode="numeric" data-ha="${x.area_ha || ""}" value="${x.sapling_count ?? ""}" placeholder="e.g. 25000">
    <p class="note" style="margin:4px 0 0" id="f-density"></p>
    <p class="note" style="margin:4px 0 0" id="f-mode"></p>
    <label for="f-purpose">Why is this being planted?</label><select id="f-purpose"><option value="">Choose one</option>
      ${Object.entries(PURPOSE).map(([k, v]) => `<option value="${k}" ${x.purpose === k ? "selected" : ""}>${v}</option>`).join("")}</select>
    <label class="check"><input type="checkbox" id="f-carbon" ${x.in_carbon_area !== false && x.purpose !== "permit" ? "checked" : ""}> Count toward carbon credits</label>
    <p class="note" style="margin:4px 0 0" id="f-cnote"></p>`;
}
const readPlot = () => ({ species: $("#f-species").value, name: $("#f-name").value, planting_date: $("#f-date").value || null, sapling_age_months: $("#f-age").value === "" ? null : +$("#f-age").value,
  sapling_count: $("#f-count").value === "" ? null : Math.round(+$("#f-count").value), purpose: $("#f-purpose").value || null, in_carbon_area: $("#f-carbon").checked });
function watchMode(p) {
  const kind = () => {
    const s = META.species[$("#f-species").value];
    $("#f-snote").textContent = `${s.found} Salt tolerance: ${s.salt.toLowerCase()}.`;
  };
  $("#f-species").addEventListener("input", kind); kind();
  let was = $("#f-purpose").value;
  const carbon = changed => {
    const v = $("#f-purpose").value, box = $("#f-carbon"), inCredits = p.carbon?.intent === "yes";
    if (changed) { if (v === "permit") box.checked = false; else if (was === "permit" || v === "carbon") box.checked = true; was = v; }
    box.disabled = v === "permit";
    $("#f-cnote").textContent = v === "permit" ? "Planting required by a permit or law is left out: in the UAE it is unlikely to qualify for credits."
      : inCredits || !box.checked ? "" : v === "carbon" ? `Saving also adds ${p.name} to Credits.` : `${p.name} is not marked for carbon offsets, so nothing is counted yet.`;
  };
  $("#f-purpose").onchange = () => carbon(true); $("#f-carbon").onchange = () => carbon(); carbon();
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
/** One form for a plot, new or existing. x: the saved plot when editing. pts: a newly drawn outline. draft: values typed before redrawing. */
function plotForm(p, { x, pts, draft } = {}) {
  plotsPanel(null); drawPlots(p.plots.filter(o => o.id !== x?.id));
  const shape = pts && pts.map(q => [+q.lng.toFixed(6), +q.lat.toFixed(6)]); shape?.push(shape[0]);
  const outline = shape || x.polygon, ha = pts ? areaHa(pts) : x.area_ha;
  const poly = L.polygon(ring(outline), { color: "#fff", weight: 3, fill: false }).addTo(layers);
  if (!pts) fit(poly.getBounds().pad(1));
  $("#panel").innerHTML = `<header>${crumbs([["Projects", "#/home"], [p.name, `#/credits/${p.id}`], ["Map", `#/projects/${p.id}`], [x ? x.name : "New plot"]])}<h1>${x ? "Edit plot" : "New plot"}</h1>
    <p class="hint" style="margin:0">${fmt(ha, 2)} ha, ${outline.length - 1} corners. <button class="link" id="f-redraw">Redraw the outline</button></p></header>
    <section>${plotFields({ ...(x || {}), ...(draft || {}), area_ha: ha })}<p class="callout" id="f-stale" hidden>The species, date or outline changed, so the flooding check has to run again.</p><p class="err" id="f-err"></p>
    <div class="actions"><button id="f-run">Save and run assessment</button><button id="f-save">Save without running</button><button class="ghost" id="f-cancel">Cancel</button></div></section>`;
  $("#panel").scrollTop = 0;
  watchMode(p);
  const buttons = () => {      // an edit that leaves the date and outline alone needs no new assessment
    const changed = !x || !!pts || ($("#f-date").value || null) !== (x.planting_date || null) || $("#f-species").value !== (x.species || META.default_species);
    $("#f-run").hidden = !changed; $("#f-save").className = changed ? "ghost" : ""; $("#f-save").textContent = changed ? "Save without running" : "Save changes";
    $("#f-stale").hidden = !(changed && x?.assessment);
  };
  $("#f-date").addEventListener("input", buttons); $("#f-species").addEventListener("input", buttons); buttons();
  if (shape) api("prefetch", { method: "POST", body: { polygon: shape } }).catch(() => {});   // start the download while the form is filled in
  const save = async run => {
    const body = { ...readPlot(), ...(shape ? { polygon: shape } : {}) };
    if (run && !body.planting_date) { $("#f-err").textContent = "Add the planting date first. Use a future date for a planned planting."; return; }
    try {
      const saved = await api(x ? "plots/" + x.id : `projects/${p.id}/plots`, { method: x ? "PATCH" : "POST", body });
      let msg = (x ? "Changes saved." : "Plot saved.") + (saved.added_to_credits ? ` ${p.name} is now in Credits.` : "");
      if (run) await api(`plots/${saved.id}/assess`, { method: "POST", body: {} }).then(watchJobs, e => msg += " " + e.message);
      toast(msg);
      if (x) viewPlot(p.id, x.id); else location.hash = `#/projects/${p.id}/plots/${saved.id}`;
    } catch (e) { $("#f-err").textContent = e.message; }
  };
  $("#f-run").onclick = () => save(true); $("#f-save").onclick = () => save(false);
  $("#f-redraw").onclick = () => startDraw(p, { x, pts, draft: readPlot() });
  $("#f-cancel").onclick = () => { if (shape) api("prefetch", { method: "POST", body: {} }).catch(() => {}); if (x) viewPlot(p.id, x.id); else viewProject(p.id); };
}

/* ---------- Plot ---------- */
let overlay = null, moveMarker = null;
const isPlanned = d => d && d >= today();
function riskRow(k) {
  return `<div class="risk"><div class="top"><span>${esc(k.name)}${k.source === "rule" ? ` <span class="tag" title="Placeholder threshold, not yet validated">Rule of thumb</span>` : ""}</span>${chip(k.status, STATUS[k.status])}</div>
    <div class="why">${esc([k.reason, k.species_note].filter(Boolean).join(" "))}</div>
    ${k.source === "checklist" ? `<div class="seg" role="group" aria-label="${esc(k.name)}">${["ok", "watch", "high"].map(s => `<button data-ck="${k.key}" data-st="${s}" class="${k.status === s ? "on" : ""}">${STATUS[s]}</button>`).join("")}</div>` : ""}</div>`;
}
/** Ten years of Landsat before planting: was native vegetation cleared? VM0033 asks for this evidence. */
function historyBox(x) {
  const h = x.assessment?.history;
  if (!x.assessment) return "";
  if (!h || h.verdict === "unavailable") return `<section><h2>Ten-year history</h2><p class="hint">Not run for this check. Run the site check again to add ten years of Landsat history, which VM0033 asks for as evidence that no native vegetation was cleared.</p></section>`;
  const say = { no_clearing: ["ok", "No vegetation cleared"], vegetation_lost: ["high", `Vegetation lost in ${h.lost_year}`], not_enough_data: ["watch", "Not enough clear images"] }[h.verdict] || ["watch", h.verdict];
  const ys = (h.years || []).filter(y => y.scenes);
  return `<section><h2>Ten-year history</h2><p>${chip(say[0], say[1])} <span class="hint">Landsat, ${h.start?.slice(0, 4)}–${h.end?.slice(0, 4)}, ${h.scenes_used} images</span></p>
    ${ys.length ? `<table><thead><tr><th>Year</th><th class="num">Images</th><th class="num">Vegetated share</th></tr></thead><tbody>${ys.map(y => `<tr><td>${y.year}</td><td class="num">${y.scenes}</td><td class="num">${fmt(y.veg_pct)}%</td></tr>`).join("")}</tbody></table>` : ""}
    <p class="note">A share of the plot greener than NDVI ${h.veg_ndvi ?? 0.3} in its best image each year. A screening check, not proof: confirm with older imagery or records.</p></section>`;
}
function fieldWalks(x) {
  const vs = x.field_visits || [];
  if (!vs.length) return `<section><h2>Field walks and site data</h2><p class="hint">Nothing recorded yet. <a href="#/credits/${x.project_id}/derisk#site-data">Add site data</a> or use the <a href="/field/#plot=${x.id}" target="_blank" rel="noopener">field app</a> on site.</p></section>`;
  return `<section><h2>Field walks and site data</h2><p class="hint"><a href="#/credits/${x.project_id}/derisk#site-data">Add site data</a></p>${vs.map(v => `<div class="visit"><p><b>${fmtDate(v.date)}</b>${v.walker ? `, ${esc(v.walker)}` : ""}</p>
    <p class="hint">${[`${Object.keys(v.answers).length} checks answered`, v.water_label ? `water on the plot: ${v.water_label.toLowerCase()}` : "", v.alive_pct != null ? `${v.alive} of ${v.counted} saplings alive (${v.alive_pct}%)` : ""].filter(Boolean).join("; ")}.${v.location ? ` Recorded at ${v.location.lat.toFixed(5)}, ${v.location.lon.toFixed(5)}.` : ""}</p>
    ${Object.keys(v.values || {}).length ? `<dl class="kv tight">${Object.entries(v.values).map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>` : ""}
    ${v.note ? `<p>${esc(v.note)}</p>` : ""}
    ${v.photos.length ? `<div class="shots">${v.photos.map((s, i) => `<img src="${esc(s)}" alt="Field photo ${i + 1}, ${fmtDate(v.date)}">`).join("")}</div>` : ""}</div>`).join("")}</section>`;
}
function siteWalk(r, open, id) {
  const ck = r.risks.filter(k => k.enabled && k.source === "checklist");
  const done = ck.filter(k => k.status !== "unknown").length;
  return `<details class="walk" ${open ? "open" : ""}><summary>Needs a site walk <span class="hint" style="margin:0">${done} of ${ck.length} answered</span></summary>
    <p class="note">No signal on site? <a href="/field/#plot=${id}" target="_blank" rel="noopener">Open the field app</a>, answer there, then submit when you are back online.</p>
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
// Plots built from published plantings carry site_info: how we placed them, and what was reported afterwards
const siteNote = i => i && !i.outline_edited ? `<div class="callout"><b>The outline is our estimate.</b><br>${esc(i.location_basis)}${i.date_basis ? `<br>${esc(i.date_basis)}` : ""}</div>` : "";
const siteOutcome = i => i ? `<section><details class="walk"><summary>What was published about this planting</summary>
  <p class="hint">Testing the tool? Give your own answer first, then open this.</p>
  <p>${esc(i.outcome)}</p>
  ${i.caution ? `<p class="callout">${esc(i.caution)}</p>` : ""}
  <p class="note">Sources: ${i.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(", ")}</p></details></section>` : "";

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
  plotsPanel(p, x.id);
  fit(L.polygon(ring(x.polygon)).getBounds().pad(a ? 2 : 1));

  const planned = isPlanned(x.planting_date);
  const fb = !planned && a ? await api(`plots/${x.id}/feedback`) : [];
  const r = x.risk, running = x.assessment_status === "running";
  const meta = [META.species[x.species || META.default_species].name, `${fmt(x.area_ha, 2)} ha`, x.planting_date ? `${planned ? "planned" : "planted"} ${fmtDate(x.planting_date)}` : "no planting date",
    x.sapling_count != null ? `${fmt(x.sapling_count, 0)} saplings (${fmt(Math.round(x.sapling_count / x.area_ha), 0)} per ha)` : null,
    x.sapling_age_months != null ? `saplings ${x.sapling_age_months} months old at planting` : null].filter(Boolean).join(", ");
  const mins = x => { const n = Math.max(1, Math.round((x.typical_seconds || 180) / 60)); return `${n} minute${n === 1 ? "" : "s"}`; };
  const statusBlock = () => {
    if (!x.planting_date) return `<p class="hint" style="margin-top:12px">Add a planting date to run the assessment. Use Edit plot.</p>`;
    if (running) return `<div id="runbox">${runBox(x, x.progress ? { progress: x.progress } : null)}</div>`;
    if (x.assessment_status === "error" && x.assessment_cloudy) return `<div class="callout"><b>Too cloudy to judge from space.</b><br>${esc(x.assessment_error)} Running it again will not help. Measure flooding on site, or try a plot with clearer skies. Your plot is saved.</div>`;
    if (x.assessment_status === "error") return `<p class="err">The assessment did not finish: ${esc(x.assessment_error)} Your plot is saved.</p><div class="actions"><button id="run">Try again</button></div>`;
    if (a) return `<div class="actions"><button class="ghost" id="rerun">Rerun assessment</button></div><p class="note">Fetches the satellite images again${x.assessed_at ? `; last run ${esc(x.assessed_at)}` : ""}. Takes about ${mins(x)}; if it fails, the earlier result is kept.${x.rerun_error ? ` The last rerun did not finish: ${esc(x.rerun_error)}` : ""}</p>`;
    if (!a) return `<div class="actions"><button id="run">Run assessment</button></div><p class="note">Takes about ${Math.max(1, Math.round((x.typical_seconds || 180) / 60))} minutes. You can keep working meanwhile.</p>`;
    return "";
  };
  const measured = r.risks.filter(k => k.enabled && k.source !== "checklist");
  $("#panel").innerHTML = `
    <header>
      ${crumbs([["Projects", "#/home"], [p.name, `#/credits/${p.id}`], ["Map", `#/projects/${p.id}`], [x.name]])}
      <h1>${esc(x.name)}</h1>
      <p class="hint" style="margin:0">${meta}</p>
      <div class="actions"><button class="ghost" id="x-edit">Edit plot</button>${a ? `<a class="btn ghost" href="/api/plots/${x.id}/report" target="_blank" rel="noopener">Export report</a><a class="btn" href="#/credits/${p.id}/workflow">Next: workflow</a>` : ""}</div>
      ${siteNote(x.site_info)}
      ${statusBlock()}
    </header>
    ${a ? `
    <section>
      <p class="verdict ${a.verdict}">${longVerdict(a)}</p>
      <p class="hint" style="margin:0">Flooded on ${pct(a.site_F)} of ${a.passes_used} clear passes${a.stopped_early ? ", enough to settle the verdict" : ""}${a.reference_band ? `. Natural stands nearby: ${pct(a.reference_band[0])}–${pct(a.reference_band[1])}` : ""}.</p>
      ${greenText(a) ? `<p class="finding">${greenText(a)} <span class="hint">Satellites cannot tell planted mangroves from other plants.</span></p>` : ""}
      ${a.borderline && a.basis !== "tide" ? `<p class="callout">Close call. The plot sits near the edge of the natural range, so a tide survey could change this verdict.</p>` : ""}
      <div class="strip">${strip(a)}</div>
      <div class="legend"><span><i class="sw" style="background:var(--map-dry)"></i>Rarely wet</span><span><i class="sw" style="background:var(--map-wet)"></i>Often wet</span><span><i class="sw" style="background:var(--map-stand)"></i>Natural stands (${a.reference_patches}, ${a.reference_ha} ha)</span></div>
      <div class="fix">${fixText(a)}${a.move && a.verdict !== "in_band" ? `<button class="ghost small" id="showmove">Show on map</button>` : ""}</div>
      <p class="note">${planned ? `Read from imagery ${fmtDate(a.pre_start)} to ${fmtDate(a.window_end || today())}.` : `Read only from imagery before planting, ${fmtDate(a.pre_start)} to ${fmtDate(a.window_end || a.planted)}.`}</p>
    </section>
    <section>
      <div class="score"><b class="num">${r.score ?? "–"}</b><span>${r.level ? chip(r.level) : ""}</span></div>
      <p class="hint" style="margin:0">Screening score out of 100, from ${r.assessed} of ${r.enabled} risks. A screening aid, not a prediction of survival.${r.flooding_off ? " Tidal flooding is switched off." : ""}</p>
      <h2 style="margin-top:16px">Measured</h2>${measured.map(riskRow).join("")}
      ${siteWalk(r, false, x.id)}
      <p class="note" style="margin-top:10px">Switch risks on or off and change weights in <a href="#/settings">Settings</a>.</p>
    </section>
    ${!planned ? `<section><h2>Since planting</h2><div class="chart">${chart(a, x.planting_date)}</div>
      <p class="hint" style="margin-top:8px">${{ visible: "Canopy is visible from space.", faint: "A faint gain in greenness, possibly young plants.", none: "No canopy visible from space.", unknown: "Not enough clear passes after planting to say." }[a.canopy_seen]}</p>
      <p class="note">Young seedlings are smaller than a 10–20 m satellite pixel, so a bare-looking record in the first few years is not proof of failure.</p></section>
    <section id="fbsec"><h2>What actually happened</h2>
      ${fb.length ? `<p class="hint">${fb.length} review${fb.length > 1 ? "s" : ""} saved: ${fb.map(f => `${esc(f.tester_name || "Anonymous")} (${esc(f.outcome)}, verdict ${esc(f.agrees).toLowerCase()})`).join("; ")}.</p>` : `<p class="hint">Your answer is the test. It is saved with this plot so we can score the tool.</p>`}
      <div class="row"><div><label for="t-name">Your name</label><input id="t-name"></div>
      <div><label for="t-role">Your role</label><select id="t-role"><option>Mangrove scientist</option><option>Restoration practitioner</option><option>Planting contractor</option><option>Government or regulator</option><option>Carbon project developer</option><option>Other</option></select></div></div>
      <label for="t-out">How did the planting do?</label><select id="t-out"><option value="">Choose one</option><option>Thrived</option><option>Partly survived</option><option>Failed</option><option>Don't know</option></select>
      <div class="row"><div><label for="t-agree">Does the verdict match?</label><select id="t-agree"><option value="">Choose one</option><option>Yes</option><option>Partly</option><option>No</option></select></div>
      <div><label for="t-fix">Would the fix have helped?</label><select id="t-fix"><option value="">Choose one</option><option>Yes</option><option>Maybe</option><option>No</option><option>No fix given</option></select></div></div>
      <label for="t-notes">What we got wrong, or what we missed</label><textarea id="t-notes" placeholder="Substrate, wave exposure, barnacles, grazing, the real cause of failure"></textarea>
      <div class="actions"><button id="t-save">Save feedback</button></div><div id="t-msg"></div></section>` : ""}
    ` : `<section><h2>${running ? "While the satellite check runs" : "From the site"}</h2>
      <p class="hint">Answer what you know from walking the site. These count toward the screening score.</p>${siteWalk(r, true, x.id)}</section>`}
    ${siteOutcome(x.site_info)}
    ${historyBox(x)}
    ${fieldWalks(x)}`;
  $("#x-edit").onclick = () => plotForm(p, { x });
  $("#showmove")?.addEventListener("click", () => { map.setView(moveMarker.getLatLng(), 16); moveMarker.openTooltip(); });
  $("#run")?.addEventListener("click", async () => {
    try { await api(`plots/${x.id}/assess`, { method: "POST", body: {} }); watchJobs(); viewPlot(pid, id); } catch (e) { toast(e.message); }
  });
  $("#rerun")?.addEventListener("click", async () => {
    track("assessment rerun");
    try { await api(`plots/${x.id}/assess`, { method: "POST", body: { fresh: true } }); watchJobs(); viewPlot(pid, id); } catch (e) { toast(e.message); }
  });
  $$("[data-ck]").forEach(b => b.onclick = async () => {
    const cl = { ...(x.checklist || {}), [b.dataset.ck]: { status: b.dataset.st, date: today(), at: new Date().toISOString() } };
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
  if (running) JOBS.hooks.add(now => { const j = now.get(x.id); const box = $("#runbox"); if (j && box) box.innerHTML = runBox(x, j); });
}

function strip(a) {
  const W = 400, x = v => 10 + v * (W - 20), band = a.reference_band;
  const col = { too_wet: "var(--wet)", too_dry: "var(--dry)", in_band: "var(--stand)", low_edge: "var(--wet)", high_edge: "var(--dry)", no_reference: "var(--muted)" }[a.verdict];
  let s = `<svg viewBox="0 0 ${W} 86" role="img" aria-label="Plot wet on ${pct(a.site_F)} of passes${band ? `; nearby stands ${pct(band[0])} to ${pct(band[1])}` : ""}">
    <defs><linearGradient id="g"><stop offset="0" style="stop-color:var(--map-dry)"/><stop offset="1" style="stop-color:var(--map-wet)"/></linearGradient></defs>
    <rect x="10" y="34" width="${W - 20}" height="12" rx="3" fill="url(#g)" opacity=".8"/>`;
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
  if (a.basis === "tide") {
    const todo = { too_wet: "Raise the bed or plant further upshore", low_edge: "Survey the height before planting", in_band: "Look beyond flooding", high_edge: "Survey the height before planting", too_dry: "Bring the tide in, or move toward it" }[a.verdict];
    const next = { low_edge: " Small errors matter here. Raising the bed would add safety.", high_edge: " Small errors matter here. A feeder channel would add safety." }[a.verdict] || "";
    return `<strong>${todo}</strong>${tideText(a)}${next}<br><span class="hint">${esc(speciesOf(a).found)} (<a href="${speciesOf(a).source.url}" target="_blank" rel="noopener">${esc(speciesOf(a).source.name)}</a>) Tides: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>.</span>`;
  }
  if (a.verdict === "too_wet") return `<strong>Plant further upshore</strong>` + (m ? `The nearest bare ground that floods like the natural stands (${pct(b[0])}–${pct(b[1])}) is about ${m.distance_m} m to the ${m.direction}, marked on the map.` : `No bare ground within 1.5 km floods like the natural stands. Raising the bed with sediment is the remaining option.`);
  if (a.verdict === "too_dry") return `<strong>Bring the tide in, or move toward it</strong>` + (m ? `The nearest bare ground that floods like the natural stands is about ${m.distance_m} m to the ${m.direction}, marked on the map. Or dig a feeder channel: ` : "No bare ground within 1.5 km floods like the natural stands. Digging a feeder channel is the remaining option: ") + `at Mubarraz Island, seedlings along excavated channels survived best (Erftemeijer et al. 2020).`;
  if (a.verdict === "in_band") return `<strong>Look beyond flooding</strong>Tidal exposure matches the natural stands, so it is unlikely to cause failure. Check substrate, wave exposure, sediment burial, barnacles and grazing.`;
  return `<strong>Measure on site</strong>${(WHY_NONE[a.no_verdict_reason] || WHY_NONE.stands)(a)}${a.tide?.reason === "no_tide" ? " " + WHY_NONE.tide_far() : a.tide?.reason === "misfit" ? " " + WHY_NONE.tide_misfit() : ""} A tide gauge or water-level logger on the plot would settle it.`;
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
const rate2 = v => Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (q, r = price()) => "USD " + fmt(q * r);
const about = q => "USD " + fmt(+(q * price()).toPrecision(2));   // estimates: two significant figures
const tonnes = q => q == null ? "–" : q > 0 && q < 10 ? fmt(q, 1) : fmt(q);
const KIND = { estimated: "Estimated", entered: "Entered by you", verified: "Verified", issued: "Issued" };
const SEC_INTRO = {
  Additionality: "Registries credit only planting that would not happen anyway: not legally required, dependent on carbon revenue, and not already common nearby.",
};
// Re-render a page without losing the reader's place
async function repaint(fn) { const y = $("#page").scrollTop; keepFocus = true; try { await fn(); } finally { keepFocus = false; } $("#page").scrollTop = y; }

function rateFields() {
  const own = SETTINGS.price_is_own, r = META.rates.find(x => x.id === SETTINGS.rate_id);
  return `<label for="rate">Rate per tCO2e</label><select id="rate">
      ${META.rates.map(x => `<option value="${x.id}" ${!own && x.id === SETTINGS.rate_id ? "selected" : ""}>USD ${rate2(x.usd)}, ${esc(x.name)} (${fmtDate(x.date)})</option>`).join("")}
      <option value="own" ${own ? "selected" : ""}>My own rate</option></select>
    <div id="ownwrap" ${own ? "" : "hidden"}><label for="price">My rate (USD)</label><input id="price" type="number" min="0" step="0.5" value="${price()}"></div>
    <p class="note">${own ? "Your own rate, used everywhere in Tidewise." : `Published ${fmtDate(r.date)}. <a href="${r.url}" target="_blank" rel="noopener">Source</a>. Blue carbon has no free live price feed, so check it before quoting.`}</p>`;
}
function wireRate(after) {
  const save = async body => { try { SETTINGS = await api("settings", { method: "PATCH", body }); after(); } catch (e) { toast(e.message); } };
  $("#rate").onchange = e => e.target.value === "own" ? ($("#ownwrap").hidden = false, $("#price").focus()) : save({ rate_id: e.target.value });
  $("#price").onchange = e => e.target.value !== "" && save({ price_usd: +e.target.value });
}

async function viewCredits() {
  const all = await api("projects"), ps = all.filter(p => p.carbon?.intent === "yes"), rest = all.filter(p => p.carbon?.intent !== "yes");
  const total = ps.reduce((a, p) => a + (p.estimate.tco2e || 0), 0), sum = k => ps.reduce((a, p) => a + p.actuals[k], 0);
  const issued = sum("issued"), verified = sum("verified");
  const others = !rest.length ? "" : `<h2 class="after">${ps.length ? "Projects not in Credits" : "Your projects"}</h2>
    <p class="hint">Add a project at any time, including one that is already planted.</p>
    <table class="others"><thead><tr><th>Project</th><th class="num">Plots</th><th class="num">Area</th><th></th></tr></thead><tbody>${rest.map(p => `<tr><td><a href="#/projects/${p.id}">${esc(p.name)}</a></td>
      <td class="num">${p.plots.length}</td><td class="num">${fmt(p.area_ha, 1)} ha</td><td class="num"><button class="ghost small" data-add="${p.id}" aria-label="Add ${esc(p.name)} to Credits">Add to Credits</button></td></tr>`).join("")}</tbody></table>`;
  const wireAdd = () => $$("[data-add]").forEach(b => b.onclick = async () => {
    try { await api("projects/" + b.dataset.add, { method: "PATCH", body: { carbon: { intent: "yes" } } }); toast("Added to Credits."); repaint(viewCredits); } catch (e) { toast(e.message); }
  });
  if (!ps.length) {
    page(`<h1>No carbon projects yet</h1><p class="lede">${all.length ? "Add a project to see what it could earn." : "Create a project and tick For carbon offsets to see what it could earn."}</p>
      ${others || `<div class="actions"><button onclick="newProject()">New project</button></div>`}`);
    return wireAdd();
  }
  page(`<h1 class="big">${total ? `About ${tonnes(total)} tCO2e` : "No estimate yet"}</h1>
    <p class="lede">${total ? `Worth roughly ${about(total)} at USD ${rate2(price())} per tonne, across ${ps.length} carbon project${ps.length === 1 ? "" : "s"}. Estimated from the saplings planted, not verified.` : "Draw a plot, or choose which plots count, to get an estimate."}${issued || verified ? ` Confirmed so far: ${tonnes(verified)} verified, ${tonnes(issued)} issued.` : ""}</p>
    <table><thead><tr><th>Project</th><th>Stage</th><th>Last step</th><th class="num">Plots counted</th><th class="num">Saplings</th><th class="num">Estimate, tCO2e</th><th class="num">Value</th></tr></thead><tbody>
      ${ps.map(p => { const last = p.credit_events.at(-1), n = p.plots.length, none = !p.counted_plots; return `<tr class="click" onclick="location.hash='#/credits/${p.id}'"><td><a href="#/credits/${p.id}">${esc(p.name)}</a></td>
        <td>${stageName(p.stage) || "Not started"}</td><td>${last ? esc(last.step) : p.carbon.already_registered ? "Already registered" : "Nothing recorded"}</td><td class="num">${n ? `${p.counted_plots} of ${n}` : "No plots yet"}</td>
        <td class="num">${none ? "–" : `${fmt(p.estimate.planted)}${p.estimate.assumed_plots.length ? `<span class="sub">${p.estimate.assumed_plots.length === p.counted_plots ? "assumed" : "part assumed"}</span>` : ""}`}</td>
        <td class="num">${none ? "–" : tonnes(p.estimate.tco2e)}</td><td class="num">${none ? "–" : about(p.estimate.tco2e || 0)}</td></tr>`; }).join("")}</tbody></table>
    ${others}
    <div class="narrow">${rateFields()}</div>`);
  wireAdd(); wireRate(() => repaint(viewCredits));
}

async function viewCreditsProject(id, tab = "derisk") {
  tab = { estimate: "derisk", eligibility: "documents", progress: "workflow", document: "documents" }[tab] || tab;   // older links
  const p = await api("projects/" + id), c = p.carbon || {};
  const registered = c.already_registered === true;
  const again = () => repaint(() => viewCreditsProject(id, tab));
  const patch = body => api("projects/" + p.id, { method: "PATCH", body });
  // Derisk, then Document, then Workflow: the order a project moves in
  const tabs = [["derisk", "1 Derisk"], ["workflow", "2 Workflow"], ["documents", "3 Documents"], ["people", "People"]];
  const body = { derisk: deriskTab, workflow: workflowTab, documents: documentsTab, people: peopleTab }[tab] || deriskTab;
  const view = body(p, { registered, again, patch });
  page(`${crumbs([["Projects", "#/home"], [p.name, `#/credits/${p.id}`], [tabs.find(x => x[0] === tab)?.[1].replace(/^\d /, "") || ""]])}<div class="titlebar"><h1>${esc(p.name)}</h1><div class="actions"><button class="ghost" id="p-edit">Edit project</button><a class="btn ghost" href="#/projects/${p.id}">Open map</a>${p.plots.length ? `<a class="btn ghost" href="/api/projects/${p.id}/report" target="_blank" rel="noopener">Export report</a>` : ""}</div></div>
    ${c.intent !== "yes" ? `<div class="banner info">This project is not in Credits, so it is left out of the totals. <button class="link" id="p-add">Add to Credits</button></div>` : ""}
    <nav class="tabs" aria-label="Project credits">${tabs.map(([k, n]) => `<a href="#/credits/${p.id}/${k}" class="${k === tab ? "on" : ""}" ${k === tab ? 'aria-current="page"' : ""}>${n}</a>`).join("")}</nav>
    ${view.html}`);
  view.wire();
  $("#p-edit").onclick = () => projectForm(p, () => { toast("Changes saved."); again(); });
  $("#p-add")?.addEventListener("click", async () => { await patch({ carbon: { intent: "yes" } }); toast("Added to Credits."); again(); });
}

function estimateTab(p, { again, patch }) {
  const e = p.estimate, inp = p.estimate_inputs || {};
  const forCredits = p.carbon?.intent === "yes", out = forCredits ? ["permit", "control"] : ["control"];
  const counts = x => x.in_carbon_area !== false && !out.includes(x.purpose), use = p.plots.filter(counts);
  const plots = `<h2>Plots that count</h2>
        <table><thead><tr><th>Count</th><th>Plot</th><th class="num">Area</th><th>Saplings</th><th class="num">Per hectare</th></tr></thead><tbody>
          ${p.plots.map(x => { const inn = counts(x), law = out.includes(x.purpose); return `<tr class="${inn ? "" : "left-out"}"><td><input type="checkbox" data-inc="${x.id}" ${inn ? "checked" : ""} ${law ? "disabled" : ""} aria-label="Count ${esc(x.name)}"></td>
            <td><a href="#/projects/${p.id}/plots/${x.id}">${esc(x.name)}</a>${law ? `<span class="sub">${PURPOSE[x.purpose]}</span>` : ""}</td><td class="num">${fmt(x.area_ha, 2)} ha</td>
            <td><input class="short" type="number" min="0" step="1" data-sap="${x.id}" aria-label="Saplings in ${esc(x.name)}" value="${x.sapling_count ?? ""}" placeholder="${fmt(x.area_ha * 2500)} assumed"></td>
            <td class="num">${x.sapling_count != null ? fmt(x.sapling_count / x.area_ha) : "2,500 assumed"}</td></tr>`; }).join("")}</tbody></table>`;
  const html = !p.plots.length ? `<p class="lede">This project has no plots yet. Draw one to get an estimate.</p><a class="btn" href="#/projects/${p.id}">Open map</a>`
    : !use.length ? `<p class="lede">No plots count toward carbon yet. Tick the ones that should.</p>${plots}` : `
    <div class="split">
      <div>
        <p class="big num">${tonnes(e.tco2e)} <small>tCO2e ${forCredits ? "" : "stored "}over ${e.years} years</small></p>
        <p class="lede">About ${about(e.tco2e)} at USD ${rate2(price())} per tonne, before project and auditing costs. Indicative, not verified.</p>
        <table class="facts"><tbody>
          <tr><td>Saplings planted</td><td class="num">${fmt(e.planted)}</td></tr>
          <tr><td>Expected to survive, at ${fmt(e.survival_pct)}%</td><td class="num">${fmt(e.alive)}</td></tr>
          <tr><td>Crown cover at year ${e.years}</td><td class="num">${fmt(e.cover_pct, 1)}%</td></tr>
          <tr><td>Carbon in trees</td><td class="num">${tonnes(e.biomass_tco2e)} tCO2e</td></tr>
          <tr><td>Carbon in soil${e.alloch_pct ? `, after ${fmt(e.alloch_pct)}% washed-in carbon${e.alloch_set ? "" : " (estimated)"}` : ""}</td><td class="num">${tonnes(e.soil_tco2e)} tCO2e</td></tr></tbody></table>
        ${!e.alloch_set && e.soil_gross_tco2e > 0 ? `<p class="note">${esc(e.alloch_note || "")}</p>${e.alloch_source ? `<p class="note cite">${mdInline(e.alloch_source)}</p>` : ""}` : ""}
        ${!forCredits ? `<p class="note">Not going for credits, so this is the carbon the planting stores, for reporting such as CSR or permit conditions. Plots planted under a permit count here.</p>` : ""}
        ${e.method_note ? `<p class="note">${esc(e.method_note)}</p>` : ""}
        ${e.soil_tco2e === 0 ? `<p class="callout">Soil carbon counts only above 15% crown cover. This area would need about ${fmt(e.saplings_for_soil)} saplings to reach that by year ${e.years}.</p>` : ""}
        ${plots}
      </div>
      <div class="side-card"><h2>Assumptions</h2>
        <label for="e-cover">Crown cover at year ${e.years} (%)</label><input id="e-cover" type="number" min="0" max="95" step="1" value="${inp.cover_pct ?? ""}" placeholder="${fmt(e.cover_pct, 1)} from saplings">
        <p class="note">${e.cover_default ? "Worked out from saplings, survival and crown growth. Type a number to override." : `Your number, used instead of the sapling count. <button class="link" id="e-reset">Use the estimate</button>`}</p>
        <div class="row"><div><label for="e-surv">Survival (%)</label><input id="e-surv" type="number" min="0" max="100" value="${inp.survival_pct ?? ""}" placeholder="${fmt(e.survival_pct)}" ${e.cover_default ? "" : "disabled"}></div>
          <div><label for="e-years">Years</label><select id="e-years">${[...new Set([10, 20, 30, 40, 60, 100, e.years])].sort((a, b) => a - b).map(y => `<option ${y === e.years ? "selected" : ""}>${y}</option>`).join("")}</select></div></div>
        <label for="e-alloch">Allochthonous carbon share (%)</label><input id="e-alloch" type="number" min="0" max="100" step="1" value="${inp.alloch_pct ?? ""}" placeholder="${forCredits ? fmt(e.alloch_pct) + " estimated" : "Not deducted"}">
        <p class="note">Share of soil carbon washed in from elsewhere, deducted as VM0033 §8.1.4.2.7 requires. VM0033 gives no default, so Tidewise estimates 50%. Type a published value or one from soil cores to replace it.</p>
        ${rateFields()}
        <details class="walk"><summary>How this is worked out</summary>
          <p class="note">Survival defaults to 26%, the average over about 30 years of planting at Mubarraz Island, Abu Dhabi. Carbon per tree follows biomass measured there in 2- to 35-year-old plantings, capped at the average for natural UAE stands. <a href="https://connectsci.au/mf/article/76/17/MF24060/263259/Thirty-five-years-of-mangrove-planting-leads-to" target="_blank" rel="noopener">Read the study</a>.</p>
          <p class="note">Crown growth is our assumption, fitted to that study's near-closed 35-year stands. Soil uses the VM0033 v2.1 default of 1.46 t C per hectare per year.</p>
          <p class="note">Mubarraz trees grew beside dug channels, so poorer sites will store less. Leakage, methane, uncertainty and buffer deductions are not taken off.</p></details></div>
    </div>`;
  const wire = () => {
    $$("[data-inc]").forEach(i => i.onchange = async () => {
      try { await api("plots/" + i.dataset.inc, { method: "PATCH", body: { in_carbon_area: i.checked } }); } catch (e) { toast(e.message); }
      again();
    });
    $$("[data-sap]").forEach(i => i.onchange = async () => {
      try { await api("plots/" + i.dataset.sap, { method: "PATCH", body: { sapling_count: i.value === "" ? null : Math.round(+i.value) } }); again(); } catch (e) { toast(e.message); }
    });
    if (!use.length) return;
    const val = s => $(s).value === "" ? null : +$(s).value;
    const save = async (over = {}) => { await patch({ estimate_inputs: { cover_pct: val("#e-cover"), survival_pct: val("#e-surv"), years: +$("#e-years").value, alloch_pct: val("#e-alloch"), ...over } }); again(); };
    ["#e-cover", "#e-surv", "#e-years", "#e-alloch"].forEach(s => $(s).onchange = () => save());
    $("#e-reset")?.addEventListener("click", () => save({ cover_pct: null }));
    wireRate(again);
  };
  return { html, wire };
}

function fieldInput(q, f, v, suggested) {
  const id = `q${q.id}-${f.key}`, at = `id="${id}" data-q="${q.id}" data-f="${f.key}"`;
  const own = f.type === "select" && v && !f.options.includes(v) ? [v] : [];
  const input = f.type === "select" ? `<select ${at} data-other><option value="">Choose one</option>${[...f.options, ...own].map(o => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}<option value="__other">Other (type your own)</option></select>`
    : f.type === "number" ? `<input ${at} type="number" min="${f.min}" ${f.max != null ? `max="${f.max}"` : ""} step="${f.step ?? "any"}" value="${v ?? ""}">`
    : `<input ${at} value="${esc(v ?? "")}">`;
  return `<div><label for="${id}">${esc(f.label)}${f.unit ? ` (${f.unit})` : ""}${suggested ? ` <span class="tag">From your plots</span>` : ""}</label>${input}</div>`;
}

function eligibilityTab(p, { registered, again, patch }) {
  const c = p.carbon || {}, ans = p.answers || {};
  const saved = (q, k) => ans[q]?.fields?.[k], sug = (q, k) => p.suggested[q]?.[k];
  const val = (q, k) => saved(q, k) ?? sug(q, k);
  const ask = `<div class="ask"><span>Is this project already registered with a carbon registry?</span><div class="seg" role="group" aria-label="Already registered">
    <button data-ar="yes" class="${registered ? "on" : ""}">Yes</button><button data-ar="no" class="${c.already_registered === false ? "on" : ""}">No</button></div></div>`;
  const fields = META.questions.flatMap(q => q.fields.map(f => [q, f]));
  const left = fields.filter(([q, f]) => [undefined, null, "", "Don't know yet"].includes(val(q.id, f.key))).length;
  const sections = [...new Set(META.questions.map(q => q.section))];
  const status = m => m.id === "VM0033-2.1" ? ["ok", "Likely applies"] : m.id === "VM0033-3.0" ? ["watch", "In revision"]
    : String(val(7, "past") || "").startsWith("Yes") ? ["ok", "May apply"] : val(7, "past") === "No" ? ["high", "Likely not eligible"] : ["watch", "Depends on mangrove history"];
  let html = ask;
  if (registered) html += `<div class="narrow">
      <label for="c-reg">Registry</label><select id="c-reg"><option value="">Choose one</option>${META.registries.map(r => `<option ${c.registry === r ? "selected" : ""}>${r}</option>`).join("")}</select>
      <label for="c-meth">Methodology</label><select id="c-meth"><option value="">Choose one</option>${META.methodologies.map(m => `<option value="${m.id}" ${c.methodology === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}<option value="Other" ${c.methodology === "Other" ? "selected" : ""}>Other</option></select>
      <label for="c-pid">Registry project ID</label><input id="c-pid" value="${esc(c.registry_project_id || "")}">
      <div class="actions"><button id="c-save">Save registration</button></div></div>`;
  else if (c.already_registered === false) html += `
    ${p.red_flags.length ? `<ul class="flags">${p.red_flags.map(f => `<li class="${f.level}"><b>${f.level === "blocker" ? "Blocks registration" : "Check"}</b>${esc(f.text)}</li>`).join("")}</ul>` : ""}
    <h2>Methodology</h2>
    <div class="options" role="radiogroup" aria-label="Methodology">${META.methodologies.map(m => { const [k, t] = status(m), off = m.id === "VM0033-3.0"; return `<label class="option ${c.methodology === m.id ? "on" : ""} ${off ? "off" : ""}">
      <input type="radio" name="meth" value="${m.id}" ${c.methodology === m.id ? "checked" : ""} ${off ? "disabled" : ""}><span><b>${esc(m.name)}</b><span>${esc(m.fit)}</span><span class="hint">${esc(m.watch)}</span></span>${chip(k, t)}</label>`; }).join("")}</div>
    ${sections.map(sec => `<section class="qs"><div class="qs-head"><h2>${esc(sec)}</h2>${SEC_INTRO[sec] ? `<p class="note">${SEC_INTRO[sec]}</p>` : ""}</div><div>
      ${META.questions.filter(q => q.section === sec).map(q => {
        if (q.id === 18) return `<div class="q"><h3>${esc(q.title)}</h3><p>${fmt(p.estimate.cover_pct, 1)}% cover and about ${tonnes(p.estimate.tco2e)} tCO2e over ${p.estimate.years} years. <a href="#/credits/${p.id}/estimate">Change the assumptions</a></p></div>`;
        return `<div class="q"><h3>${esc(q.title)} ${proofBtn(`q:${q.id}`, q.title)}</h3>${q.fields.length ? `<div class="qf">${q.fields.map(f => fieldInput(q, f, val(q.id, f.key), saved(q.id, f.key) == null && sug(q.id, f.key) != null)).join("")}</div>`
          : `<p>${esc(p.prefill[q.id] || "Filled in once a plot has been assessed.")}</p>`}</div>`; }).join("")}</div></section>`).join("")}
    <div class="dock"><span>${left ? `${left} of ${fields.length} answers missing. The draft lists them.` : "Every question is answered."}</span>
      <a class="btn ghost" href="/api/projects/${p.id}/boundary.kml">Boundaries (KML)</a><a class="btn ghost" href="/api/projects/${p.id}/docs/pd.md" download>Download PDD draft</a><a class="btn" href="#/credits/${p.id}/docs/pd">Open the PD</a></div>`;
  else html += `<p class="lede">If it is, we only need the registry and methodology. If not, a short set of choices builds your PDD draft.</p>`;
  const wire = () => {
    $$("[data-ar]").forEach(b => b.onclick = async () => { await patch({ carbon: { already_registered: b.dataset.ar === "yes" } }); again(); });
    $$('[name="meth"]').forEach(r => r.onchange = async () => { await patch({ carbon: { methodology: r.value } }); again(); });
    $("#c-save")?.addEventListener("click", async () => {
      await patch({ carbon: { registry: $("#c-reg").value, methodology: $("#c-meth").value, registry_project_id: $("#c-pid").value } });
      toast("Registration saved."); again();
    });
    wireOther();
    wireProofs(p, "eligibility");
    $$("[data-q]").forEach(i => i.onchange = async () => {
      const q = i.dataset.q, focus = i.id;
      ans[q] = { fields: { ...(ans[q]?.fields || {}), [i.dataset.f]: i.type === "number" && i.value !== "" ? +i.value : i.value }, updated: today() };
      await patch({ answers: ans }); await again(); document.getElementById(focus)?.focus({ preventScroll: true });
    });
  };
  return { html, wire };
}

function progressTab(p, { again }) {
  const evs = p.credit_events, idx = META.stages.findIndex(s => s.key === p.stage), reg = p.carbon?.already_registered === true;
  const lastIn = s => evs.filter(e => e.stage === s.key).at(-1)?.step || (reg && s.key === "registration" ? "Already registered" : null);
  const last = evs.at(-1), cur = META.stages[Math.max(idx, 0)];
  const at = last && last.stage === cur.key ? cur.steps.indexOf(last.step) : -1;
  const roll = (at === cur.steps.length - 1 || (reg && at < 0 && cur.key === "registration")) && idx < META.stages.length - 1;      // suggest the next step in order
  const nStage = roll ? META.stages[idx + 1] : cur, nStep = roll ? 0 : Math.min(at + 1, cur.steps.length - 1);
  const est = p.estimate.tco2e;
  const steps = (s, sel) => s.steps.map((x, i) => `<option ${i === sel ? "selected" : ""}>${x}</option>`).join("");
  const html = `
    <ol class="stages">${META.stages.map((s, i) => `<li class="${i < idx ? "done" : i === idx ? "cur" : ""}" ${i === idx ? 'aria-current="step"' : ""}><b>${s.name}</b><span>${esc(lastIn(s) || (i < idx ? "Nothing recorded" : "Not started"))}</span></li>`).join("")}</ol>
    <div class="split">
      <div><h2>History</h2>${evs.length ? `<table><thead><tr><th>Date</th><th>Step</th><th class="num">tCO2e</th><th class="num">Rate</th><th class="num">Value</th><th>Evidence</th><th></th></tr></thead><tbody>
        ${[...evs].reverse().map(e => `<tr><td>${fmtDate(e.date)}</td><td>${esc(e.step || "")}<div class="hint">${stageName(e.stage)}</div></td><td class="num">${tonnes(e.tco2e)}<div class="hint">${KIND[e.kind] || ""}</div></td>
          <td class="num">${e.rate_usd != null ? rate2(e.rate_usd) : "–"}</td><td class="num">${e.tco2e != null ? money(e.tco2e, e.rate_usd ?? price()) : "–"}</td><td>${esc(e.evidence_type || "")}${e.evidence ? `<div class="hint">${esc(e.evidence)}</div>` : ""}</td>
          <td><button class="link" data-delev="${e.id}">Remove</button></td></tr>`).join("")}</tbody></table>` : `<p class="lede">Nothing recorded yet. Add the first step when it happens.</p>`}</div>
      <div class="side-card"><h2>Record progress</h2>
        <label for="r-stage">Stage</label><select id="r-stage">${META.stages.map(s => `<option value="${s.key}" ${s === nStage ? "selected" : ""}>${s.name}</option>`).join("")}</select>
        <label for="r-step">Step</label><select id="r-step">${steps(nStage, nStep)}</select>
        <label for="r-date">Date</label><input id="r-date" type="date" max="${today()}" value="${today()}">
        <label for="r-q">Quantity (tCO2e)</label><input id="r-q" type="number" min="0" step="0.1" value="${est ?? ""}"><p class="note" id="r-note"></p>
        <label class="check" id="r-conf-wrap" hidden><input type="checkbox" id="r-conf"> A report confirms this quantity</label>
        <dl class="value"><div><dt>Current rate</dt><dd>USD ${rate2(price())}</dd></div><div><dt>Value</dt><dd id="r-val"></dd></div></dl>
        <label for="r-evt">Evidence</label><select id="r-evt">${META.evidence_types.map(t => `<option>${t}</option>`).join("")}</select>
        <div id="r-evwrap" hidden><label for="r-ev">Link or reference number (optional)</label><input id="r-ev"></div>
        <p class="err" id="r-err"></p><div class="actions"><button id="r-save">Record progress</button></div></div>
    </div>`;
  const wire = () => {
    const upd = () => {
      const q = $("#r-q").value, final = ["verified", "issued"].includes($("#r-stage").value);
      $("#r-val").textContent = q === "" ? "–" : money(+q);
      $("#r-note").textContent = est == null ? "There is no estimate yet, because no plots count." : q !== "" && +q === est ? `Estimated from ${fmt(p.estimate.planted)} saplings over ${p.estimate.years} years.` : `Your number. The estimate is ${tonnes(est)}.`;
      $("#r-conf-wrap").hidden = !final; $("#r-evwrap").hidden = $("#r-evt").value === META.evidence_types[0];
    };
    $("#r-stage").onchange = e => { $("#r-step").innerHTML = steps(META.stages.find(s => s.key === e.target.value), 0); upd(); };
    $("#r-q").oninput = upd; $("#r-evt").onchange = upd; upd();
    $("#r-save").onclick = async () => {
      try {
        await api(`projects/${p.id}/credits`, { method: "POST", body: { stage: $("#r-stage").value, step: $("#r-step").value, date: $("#r-date").value, tco2e: $("#r-q").value === "" ? null : +$("#r-q").value,
          confirmed: !$("#r-conf-wrap").hidden && $("#r-conf").checked, evidence_type: $("#r-evt").value, evidence: $("#r-evwrap").hidden ? "" : $("#r-ev").value } });
        toast("Progress recorded."); again();
      } catch (e) { $("#r-err").textContent = e.message; }
    };
    $$("[data-delev]").forEach(b => b.onclick = async () => { if (!await confirmDialog("Remove this entry?", "It disappears from the credit record and the report. This cannot be undone.", "Remove entry")) return; await api(`projects/${p.id}/credits/${b.dataset.delev}`, { method: "DELETE" }); again(); });
  };
  return { html, wire };
}
/** Bold and italics in one line of Markdown, escaped. */
const mdInline = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*([^*\s][^*]*?)\*/g, "<i>$1</i>").replace(/\b_(.+?)_\b/g, "<i>$1</i>");
function mdToHtml(md) {
  const inline = mdInline;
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
    const img = line.match(/^!\[(.*?)\]\((\S+?)\)$/);
    if (img) { out.push(`<figure><img src="${esc(img[2])}" alt="${esc(img[1])}" style="max-width:100%"><figcaption>${inline(img[1])}</figcaption></figure>`); continue; }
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
  const tabs = `<div class="tabs"><a href="#/settings/risks" class="${tab === "risks" ? "on" : ""}">Risks and weights</a><a href="#/settings/price" class="${tab === "price" ? "on" : ""}">Carbon rate</a><a href="#/settings/feedback" class="${tab === "feedback" ? "on" : ""}">Expert feedback</a></div>`;
  if (tab === "price") {
    page(`<h1>Settings</h1>${tabs}<div class="narrow">${rateFields()}</div>`);
    wireRate(() => { toast("Rate saved."); viewSettings("price"); });
    return;
  }
  if (tab === "feedback") {
    const rows = await api("feedback"), s = await api("summary");
    page(`<h1>Settings</h1>${tabs}
      <p class="hint">${rows.length ? `Experts reviewed ${s.feedback.total} past planting${s.feedback.total > 1 ? "s" : ""}. The verdict matched in ${s.feedback.yes}, partly in ${s.feedback.partly}, and missed in ${s.feedback.no}.` : "No expert reviews yet. Assess a plot that is already planted and ask someone who knows the site."}</p>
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

// route() runs from carbon.js, once every screen is defined
