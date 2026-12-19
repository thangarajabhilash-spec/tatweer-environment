"use strict";
/* Arabic interface. English is the source text: t("English") returns the Arabic when Arabic is on.
   Screens written before the switch existed are translated after they render: any text node or label whose whole text
   is in the dictionary is swapped. Text not in the dictionary stays in English, so nothing ever goes blank.
   Registry documents (PDD, reports) stay in English: Verra and Gold Standard accept submissions only in English. */
const LANG = localStorage.lang === "ar" ? "ar" : "en";
document.documentElement.lang = LANG;
document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";

const AR = {};   // filled by i18n-ar.js
/** Patterns for text with numbers or names in it. Each: [regex, replacement]. */
const AR_PATTERNS = [];

function t(s) {
  if (LANG !== "ar" || s == null) return s;
  return AR[s] ?? s;
}
/** Picks the Arabic or English field of a bilingual record: pick(x, "name") reads x.name_ar in Arabic. */
function pick(x, k) { return LANG === "ar" && x[k + "_ar"] ? x[k + "_ar"] : x[k]; }

function trText(s) {
  const k = s.trim();
  if (!k) return null;
  if (AR[k] != null) return s.replace(k, AR[k]);
  for (const [re, rep] of AR_PATTERNS) {
    if (re.test(k)) return s.replace(k, k.replace(re, rep));
  }
  return null;
}
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);
function translateTree(root) {
  if (LANG !== "ar" || !root) return;
  if (root.nodeType === 3) { const v = trText(root.nodeValue); if (v != null) root.nodeValue = v; return; }
  if (root.nodeType !== 1 || SKIP.has(root.tagName) || root.closest?.("[data-noi18n], .leaflet-container, .doc-body")) return;
  for (const a of ["placeholder", "aria-label", "title"]) {
    const v = root.getAttribute?.(a); if (v) { const n = trText(v); if (n != null) root.setAttribute(a, n); }
  }
  if (root.tagName === "OPTION" && root.hasAttribute("value") === false) root.setAttribute("value", root.textContent);   // keep the English value the code saves
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: n => n.nodeType === 1 && (SKIP.has(n.tagName) || n.matches("[data-noi18n], .leaflet-container, .doc-body")) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === 3) { const v = trText(n.nodeValue); if (v != null) n.nodeValue = v; continue; }
    if (n.tagName === "OPTION" && !n.hasAttribute("value")) n.setAttribute("value", n.textContent);
    for (const a of ["placeholder", "aria-label", "title"]) {
      const v = n.getAttribute(a); if (v) { const x = trText(v); if (x != null) n.setAttribute(a, x); }
    }
  }
}
function setLang(l) { localStorage.lang = l; location.reload(); }

if (LANG === "ar") {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap";
  document.head.append(link);
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === "characterData") continue;
      m.addedNodes.forEach(translateTree);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", () => translateTree(document.body));
}
