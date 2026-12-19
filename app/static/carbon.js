"use strict";
/* Carbon project side: the overview, project types, and a project's Derisk, Document, Workflow and People tabs.
   Content (types, stages, documents, people) comes from the server in META; see app/project_types.py and app/workflow.py. */

/* Arabic for the carbon screens (this file). Keys are the English passed to t(). */
Object.assign(AR, {
  "Carbon offset project development": "تطوير مشاريع تعويض الكربون",
  "From first site check to issued credits": "من أول فحص للموقع إلى إصدار الأرصدة",
  "Tidewise takes a carbon or restoration project through three steps. Data from your site check fills in the documents, and the workflow shows what each stage needs, who it goes to, and what comes next.":
    "يأخذ Tidewise مشروع الكربون أو الاستعادة عبر ثلاث خطوات. بيانات فحص موقعك تملأ الوثائق، ويوضح مسار العمل ما تحتاجه كل مرحلة، ولمن تُرسل، وما الخطوة التالية.",
  "Derisk": "تقليل المخاطر", "Document": "التوثيق", "Workflow": "مسار العمل",
  "1 Derisk": "1 تقليل المخاطر", "2 Document": "2 التوثيق", "3 Workflow": "3 مسار العمل", "People": "الأشخاص",
  "Check the site before money is spent. For mangroves: satellite flooding against natural stands, risks, and an indicative carbon estimate.":
    "افحص الموقع قبل إنفاق المال. لأشجار القرم: الغمر المقاس بالأقمار الصناعية مقارنة بالغابات الطبيعية، والمخاطر، وتقدير أولي للكربون.",
  "Answer the eligibility questions once. The project description, listing form, risk report and letters are drafted from them and from your site data.":
    "أجب عن أسئلة الأهلية مرة واحدة. تُصاغ منها ومن بيانات موقعك وثيقة وصف المشروع ونموذج الإدراج وتقرير المخاطر والخطابات.",
  "Every stage from listing to retirement, on one board: what is due, which documents, and who to send them to.":
    "كل المراحل من الإدراج إلى الإلغاء على لوحة واحدة: ما المطلوب، وأي الوثائق، ولمن تُرسل.",
  "Open site checks": "فتح فحوصات المواقع", "Open documents": "فتح الوثائق", "Open the workflow": "فتح مسار العمل",
  "Start a project": "ابدأ مشروعاً",
  "Choose the kind of project. Mangrove restoration is ready today; the others are in development and show the questions they will ask.":
    "اختر نوع المشروع. استعادة أشجار القرم جاهزة اليوم؛ والأنواع الأخرى قيد التطوير وتعرض الأسئلة التي ستطرحها.",
  "Ready": "جاهز", "In development": "قيد التطوير", "in development": "قيد التطوير",
  "Your carbon projects": "مشاريعك الكربونية", "Project": "المشروع", "Type": "النوع", "Stage": "المرحلة", "Next step": "الخطوة التالية",
  "Documents ready": "الوثائق الجاهزة", "Estimate, tCO2e": "التقدير، tCO2e", "All done": "اكتمل كل شيء", "Send to": "تُرسل إلى", "Done by": "يقوم بها",
  "No carbon projects yet. Choose a type above to start one.": "لا توجد مشاريع كربونية بعد. اختر نوعاً أعلاه للبدء.",
  "Methodologies": "المنهجيات", "Real projects": "مشاريع حقيقية", "Questions this project type will ask": "الأسئلة التي سيطرحها هذا النوع من المشاريع",
  "Deal-breakers": "عوائق حاسمة", "Close": "إغلاق", "Number": "رقم", "Date": "تاريخ", "Text": "نص", "Project type": "نوع المشروع",
  "Site check": "فحص الموقع", "Open map": "فتح الخريطة", "of": "من", "plots checked": "قطع تم فحصها", "Plot": "القطعة", "Size": "المساحة",
  "Flooding": "الغمر", "Risk": "المخاطر", "Not run yet": "لم يُشغَّل بعد", "Indicative carbon estimate": "تقدير أولي للكربون",
  "Satellite flooding against nearby natural mangroves, and the risks found. These results are copied into the project description and risk report.":
    "الغمر المقاس بالأقمار الصناعية مقارنة بأشجار القرم الطبيعية القريبة، والمخاطر المكتشفة. تُنسخ هذه النتائج إلى وصف المشروع وتقرير المخاطر.",
  "Documents": "الوثائق",
  "Each draft follows the official template named under it. Site data and your answers below are filled in automatically; anything still missing is marked [To complete].":
    "تتبع كل مسودة النموذج الرسمي المذكور تحتها. تُملأ بيانات الموقع وإجاباتك أدناه تلقائياً؛ وكل ما ينقص يُعلَّم بعبارة [To complete].",
  "Official template": "النموذج الرسمي", "Goes to": "تُرسل إلى", "Generate draft": "إنشاء مسودة", "Open draft": "فتح المسودة",
  "Not started": "لم تبدأ", "Draft ready": "المسودة جاهزة", "Reviewed": "تمت المراجعة", "Sent": "أُرسلت",
  "Eligibility and PDD questions": "أسئلة الأهلية ووثيقة تصميم المشروع",
  "sections still marked [To complete]": "أقسام ما زالت بحاجة إلى استكمال", "No sections left to complete": "لا أقسام متبقية للاستكمال",
  "Registry documents are written in English, as registries require.": "وثائق السجل مكتوبة بالإنجليزية كما تشترط السجلات.",
  "Download (Markdown)": "تنزيل (Markdown)", "Print or save as PDF": "طباعة أو حفظ PDF", "Mark as reviewed": "تعليم كمُراجَعة",
  "Marked as reviewed.": "تم التعليم كمُراجَعة.", "add a contact": "أضف جهة اتصال",
  "Where this project is": "أين وصل هذا المشروع",
  "Every stage a project passes through, from first idea to retired credits. Open a card to see what it needs, the documents, fees and who acts.":
    "كل مرحلة يمر بها المشروع، من الفكرة الأولى حتى إلغاء الأرصدة. افتح بطاقة لترى ما تحتاجه والوثائق والرسوم ومن يتولاها.",
  "Done": "منجز", "In progress": "قيد التنفيذ", "To do": "للتنفيذ", "Not needed": "غير مطلوب",
  "Project stages": "مراحل المشروع", "You are here": "أنت هنا", "from your data": "من بياناتك",
  "Credit record": "سجل الأرصدة", "Quantities verified, issued, sold and retired. These feed the totals on Credits.":
    "الكميات التي تم التحقق منها وإصدارها وبيعها وإلغاؤها. تدخل في إجماليات صفحة الأرصدة.",
  "What you do": "ما تقوم به", "draft it": "صغ المسودة", "Add their contact": "أضف جهة الاتصال", "Typical time": "المدة المعتادة",
  "Fees": "الرسوم", "Done when": "تكتمل عندما", "Source": "المصدر", "Status worked out from your project data": "حالة مستنتجة من بيانات مشروعك",
  "Status": "الحالة", "Go back to the automatic status": "العودة إلى الحالة التلقائية",
  "People outside your team": "أشخاص من خارج فريقك",
  "Add the auditor, registry contact and others once. The workflow and documents then show who each item goes to, with their email ready.":
    "أضف المدقق وجهة الاتصال في السجل وغيرهم مرة واحدة، ثم يعرض مسار العمل والوثائق لمن يُرسل كل بند مع بريده الإلكتروني.",
  "For example": "مثلاً", "No one added": "لم يُضف أحد", "Remove": "إزالة", "Add a person": "إضافة شخص", "Role": "الدور", "Name": "الاسم",
  "PD": "وصف المشروع", "Risk report": "تقرير المخاطر", "Stakeholder plan": "خطة أصحاب المصلحة", "Listing": "الإدراج", "Auditor RFP": "طلب عروض المدققين",
  "Rights letter": "خطاب الحقوق", "Monitoring report": "تقرير الرصد", "Article 6 letter": "خطاب المادة 6", "Listing rep.": "إقرار الإدراج",
  "Comms agreement": "اتفاقية الاتصالات", "Validation report": "تقرير المصادقة", "Registration deeds": "صكوك التسجيل", "Verification report": "تقرير التحقق",
  "Issuance rep.": "إقرار الإصدار", "ERPA": "اتفاقية الشراء", "KML": "KML",
  "Organisation": "الجهة", "Email": "البريد الإلكتروني", "Add person": "إضافة", "Add a name.": "أضف اسماً.", "Person added.": "تمت إضافة الشخص.",
});

const typeOf = p => META.types.find(x => x.id === (p.type || "mangrove")) || META.types[0];
const stageOf = k => META.workflow.find(s => s.key === k);
const roleOf = k => META.personas.find(x => x.key === k);
const docOf = k => META.docs.find(x => x.key === k);
const STEP_STATE = { todo: "To do", doing: "In progress", done: "Done", na: "Not needed" };
const DOC_STATE = { none: "Not started", draft: "Draft ready", reviewed: "Reviewed", sent: "Sent" };

/* ---------- Home: what the tool does, and where each project is ---------- */
async function viewOverview() {
  const ps = await api("projects"), mine = ps.filter(p => p.carbon?.intent === "yes");
  const phase = (n, h, body, href, link) => `<li><span class="ph-n">${n}</span><h2>${t(h)}</h2><p>${t(body)}</p><a href="${href}">${t(link)}</a></li>`;
  page(`<p class="eyebrow">${t("Carbon offset project development")}</p>
    <h1 class="big">${t("From first site check to issued credits")}</h1>
    <p class="lede">${t("Tidewise takes a carbon or restoration project through three steps. Data from your site check fills in the documents, and the workflow shows what each stage needs, who it goes to, and what comes next.")}</p>
    <ol class="phases">
      ${phase(1, "Derisk", "Check the site before money is spent. For mangroves: satellite flooding against natural stands, risks, and an indicative carbon estimate.", "#/sites", "Open site checks")}
      ${phase(2, "Document", "Answer the eligibility questions once. The project description, listing form, risk report and letters are drafted from them and from your site data.", mine[0] ? `#/credits/${mine[0].id}/document` : "#/credits", "Open documents")}
      ${phase(3, "Workflow", "Every stage from listing to retirement, on one board: what is due, which documents, and who to send them to.", mine[0] ? `#/credits/${mine[0].id}/workflow` : "#/credits", "Open the workflow")}
    </ol>
    <h2 class="after">${t("Start a project")}</h2>
    <p class="hint">${t("Choose the kind of project. Mangrove restoration is ready today; the others are in development and show the questions they will ask.")}</p>
    <div class="types">${META.types.map(x => `<button class="type ${x.status === "active" ? "" : "off"}" data-type="${x.id}" ${x.status === "active" ? "" : `aria-label="${esc(pick(x, "name"))}: ${t("in development")}"`}>
      <span class="type-top"><b>${esc(pick(x, "name"))}</b>${x.status === "active" ? `<span class="chip ok">${t("Ready")}</span>` : `<span class="chip none">${t("In development")}</span>`}</span>
      <span class="type-sum">${esc(pick(x, "summary"))}</span>
      <span class="type-meth">${x.methodologies.slice(0, 3).map(m => esc(m.short || m.name)).join(" · ")}</span></button>`).join("")}</div>
    <h2 class="after">${t("Your carbon projects")}</h2>
    ${mine.length ? `<table><thead><tr><th>${t("Project")}</th><th>${t("Type")}</th><th>${t("Stage")}</th><th>${t("Next step")}</th><th class="num">${t("Documents ready")}</th><th class="num">${t("Estimate, tCO2e")}</th></tr></thead><tbody>
      ${mine.map(p => { const w = p.workflow_view, st = stageOf(w.current), nx = w.next && w.next.step; return `<tr class="click" onclick="location.hash='#/credits/${p.id}/workflow'">
        <td><a href="#/credits/${p.id}/workflow">${esc(p.name)}</a></td><td>${esc(pick(typeOf(p), "short") || pick(typeOf(p), "name"))}</td>
        <td>${st ? esc(pick(st, "name")) : "–"}<span class="sub">${t("Stage")} ${w.stage_index + 1} / ${META.workflow.length}</span></td>
        <td>${nx ? esc(pick(nx, "name")) : t("All done")}${nx?.to ? `<span class="sub">${t("Send to")} ${esc(pick(roleOf(nx.to), "name"))}</span>` : ""}</td>
        <td class="num">${p.docs_ready} / ${META.docs.filter(d => d.generator).length}</td><td class="num">${tonnes(p.estimate.tco2e)}</td></tr>`; }).join("")}</tbody></table>`
      : `<p class="hint">${t("No carbon projects yet. Choose a type above to start one.")}</p>`}`);
  $$("[data-type]").forEach(b => b.onclick = () => {
    const x = META.types.find(y => y.id === b.dataset.type);
    if (x.status === "active") projectForm(null, p => location.hash = `#/projects/${p.id}`, { type: x.id, carbon: true });
    else typePreview(x);
  });
}

/** A project type that is still in development: its methods and the questions it will ask, all disabled. */
function typePreview(x) {
  const d = document.createElement("dialog");
  d.className = "wide";
  const secs = [...new Set(x.questions.map(q => q.section))];
  d.innerHTML = `<form method="dialog"><p class="eyebrow">${t("In development")}</p><h2>${esc(pick(x, "name"))}</h2><p>${esc(pick(x, "summary"))}</p>
    ${x.why ? `<p class="hint">${esc(pick(x, "why"))}</p>` : ""}
    <h3>${t("Methodologies")}</h3><ul class="meths">${x.methodologies.map(m => `<li><b>${esc(m.name)}</b>${m.program ? ` <span class="tag">${esc(m.program)}</span>` : ""}${m.note ? `<span class="hint">${esc(m.note)}</span>` : ""}</li>`).join("")}</ul>
    ${x.examples?.length ? `<h3>${t("Real projects")}</h3><ul class="meths">${x.examples.map(e => `<li>${e.url ? `<a href="${e.url}" target="_blank" rel="noopener">${esc(e.name)}</a>` : esc(e.name)}${e.note ? `<span class="hint">${esc(e.note)}</span>` : ""}</li>`).join("")}</ul>` : ""}
    <h3>${t("Questions this project type will ask")}</h3>
    ${secs.map(s => `<fieldset disabled><legend>${esc(s)}</legend>${x.questions.filter(q => q.section === s).map(q => `<label>${esc(q.label)}${q.unit ? ` (${esc(q.unit)})` : ""}</label>${q.type === "select" ? `<select><option>${q.options.map(esc).join(" / ")}</option></select>` : `<input placeholder="${q.type === "number" ? t("Number") : q.type === "date" ? t("Date") : t("Text")}">`}`).join("")}</fieldset>`).join("")}
    ${x.dealbreakers?.length ? `<h3>${t("Deal-breakers")}</h3><ul class="meths">${x.dealbreakers.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
    <div class="actions"><button value="ok" class="ghost">${t("Close")}</button></div></form>`;
  document.body.append(d); d.showModal(); d.scrollTop = 0;
  d.addEventListener("close", () => d.remove());
}

/* ---------- 1 Derisk: what the site check found, then the estimate ---------- */
function deriskTab(p, ctx) {
  const est = estimateTab(p, ctx), done = p.plots.filter(x => x.assessment);
  const row = x => { const a = x.assessment; return `<tr class="click" onclick="location.hash='#/projects/${p.id}/plots/${x.id}'"><td><a href="#/projects/${p.id}/plots/${x.id}">${esc(x.name)}</a></td>
    <td class="num">${fmt(x.area_ha, 2)} ha</td><td>${a ? `<span class="result ${a.verdict}">${RESULT[a.verdict]}</span>` : `<span class="hint">${t("Not run yet")}</span>`}</td><td>${plotState(x)}</td><td>${nextStep(x)}</td></tr>`; };
  const html = `<section class="step-intro"><div><h2>${t("Site check")}</h2><p class="hint">${t("Satellite flooding against nearby natural mangroves, and the risks found. These results are copied into the project description and risk report.")}</p></div></section>
    ${p.plots.length ? `<p class="hint">${done.length} ${t("of")} ${p.plots.length} ${t("plots checked")}</p><table><thead><tr><th>${t("Plot")}</th><th class="num">${t("Size")}</th><th>${t("Flooding")}</th><th>${t("Risk")}</th><th>${t("Next step")}</th></tr></thead><tbody>${p.plots.map(row).join("")}</tbody></table>` : ""}
    <h2 class="after">${t("Indicative carbon estimate")}</h2>${est.html}`;
  return { html, wire: est.wire };
}

/* ---------- 2 Document: drafts filled in from the project, then the questions behind them ---------- */
function documentTab(p, ctx) {
  const el = eligibilityTab(p, ctx), st = p.docs || {};
  const order = k => META.workflow.findIndex(s => s.key === k), docs = META.docs.filter(d => d.generator).sort((a, b) => order(a.stage) - order(b.stage));
  const html = `<section class="step-intro"><div><h2>${t("Documents")}</h2><p class="hint">${t("Each draft follows the official template named under it. Site data and your answers below are filled in automatically; anything still missing is marked [To complete].")}</p></div></section>
    <ul class="docs">${docs.map(d => { const s = st[d.key]?.status || "none", to = roleOf(d.to); return `<li>
      <div><b>${esc(pick(d, "name"))}</b><span class="hint">${esc(d.template)}${d.template_url ? ` · <a href="${d.template_url}" target="_blank" rel="noopener">${t("Official template")}</a>` : ""}</span>
        <span class="hint">${t("Stage")}: ${esc(pick(stageOf(d.stage), "name"))}${to ? ` · ${t("Goes to")} ${esc(pick(to, "name"))}` : ""}</span></div>
      <span class="chip ${s === "reviewed" || s === "sent" ? "ok" : s === "draft" ? "watch" : "none"}">${t(DOC_STATE[s])}</span>
      <button class="ghost small" data-doc="${d.key}">${s === "none" ? t("Generate draft") : t("Open draft")}</button></li>`; }).join("")}</ul>
    <h2 class="after">${t("Eligibility and PDD questions")}</h2>${el.html}`;
  const wire = () => { el.wire(); $$("[data-doc]").forEach(b => b.onclick = () => openDoc(p, b.dataset.doc, ctx)); };
  return { html, wire };
}

/** Show a generated draft for review, with the actions that move it on. */
async function openDoc(p, key, ctx) {
  const d = docOf(key), url = `/api/projects/${p.id}/docs/${key}.md`;
  const md = await (await fetch(url)).text();
  const cur = (p.docs || {})[key]?.status || "none";
  if (cur === "none") await ctx.patch({ docs: { [key]: { status: "draft", generated: today() } } });
  const to = roleOf(d.to), people = (p.contacts || []).filter(c => c.role === d.to);
  const open = (md.match(/\[To complete[^\]]*\]/g) || []).length;
  const dlg = document.createElement("dialog");
  dlg.className = "doc";
  dlg.innerHTML = `<form method="dialog">
    <header class="doc-head"><div><p class="eyebrow">${esc(d.template)}</p><h2>${esc(pick(d, "name"))}</h2>
      <p class="hint">${open ? `${open} ${t("sections still marked [To complete]")}` : t("No sections left to complete")}${LANG === "ar" ? ` · ${t("Registry documents are written in English, as registries require.")}` : ""}</p></div>
      <button value="close" class="ghost" aria-label="${t("Close")}">${t("Close")}</button></header>
    <div class="doc-body" lang="en" dir="ltr">${mdToHtml(md).replace(/\[To complete[^\]]*\]/g, m => `<mark class="tc">${m}</mark>`)}</div>
    <footer class="doc-foot">
      <a class="btn ghost" href="${url}" download>${t("Download (Markdown)")}</a>
      <button type="button" class="ghost" id="d-print">${t("Print or save as PDF")}</button>
      <button type="button" id="d-rev" ${cur === "reviewed" || cur === "sent" ? "disabled" : ""}>${cur === "reviewed" || cur === "sent" ? t("Reviewed") : t("Mark as reviewed")}</button>
      ${to ? `<span class="sendto">${t("Send to")} ${esc(pick(to, "name"))}: ${people.length ? people.map(c => `<a href="mailto:${encodeURIComponent(c.email || "")}?subject=${encodeURIComponent(`${p.name}: ${d.name}`)}&body=${encodeURIComponent(`Dear ${c.name || ""},\n\nPlease find attached the ${d.name} for ${p.name}, for your review.\n\nKind regards`)}" data-sent>${esc(c.name || c.org || c.email)}</a>`).join(", ") : `<a href="#/credits/${p.id}/people">${t("add a contact")}</a>`}</span>` : ""}
    </footer></form>`;
  document.body.append(dlg); dlg.showModal();
  dlg.addEventListener("close", () => { dlg.remove(); ctx.again(); });
  $("#d-print", dlg).onclick = () => {
    const w = window.open("", "_blank");
    w.document.write(`<!doctype html><title>${esc(d.name)}: ${esc(p.name)}</title><style>body{font:15px/1.55 system-ui,sans-serif;max-width:780px;margin:40px auto;padding:0 20px;color:#17262a}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border-bottom:1px solid #cbd3cf;padding:7px 8px 7px 0;text-align:left;vertical-align:top}h1{font-size:26px;font-weight:500}h2{margin-top:28px;font-size:18px}h3{font-size:15px}@media print{body{margin:0}}</style>${mdToHtml(md)}`);
    w.document.close(); w.print();
  };
  $("#d-rev", dlg).onclick = async e => {
    await ctx.patch({ docs: { [key]: { status: "reviewed", reviewed: today() } } });
    e.target.textContent = t("Reviewed"); e.target.disabled = true; toast(t("Marked as reviewed."));
  };
  $$("[data-sent]", dlg).forEach(a => a.addEventListener("click", () => ctx.patch({ docs: { [key]: { status: "sent", sent: today(), sent_to: a.textContent } } })));
}

/* ---------- 3 Workflow: the board ---------- */
function workflowTab(p, ctx) {
  const w = p.workflow_view, ledger = progressTab(p, ctx);
  const card = (s, x) => { const v = w.steps[x.key], to = roleOf(x.to); return `<button class="kcard ${v.status}" data-step="${x.key}">
      <span class="k-top"><span class="dot ${v.status}" aria-hidden="true"></span><b>${esc(pick(x, "name"))}</b></span>
      ${x.docs?.length ? `<span class="k-docs">${x.docs.map(k => `<span class="tag">${esc(pick(docOf(k) || { name: k }, "short") || pick(docOf(k) || { name: k }, "name"))}</span>`).join("")}</span>` : ""}
      <span class="k-meta">${[to ? `${x.by === "proponent" ? t("Send to") : t("Done by")} ${esc(pick(to, "name"))}` : "", v.auto ? t("from your data") : ""].filter(Boolean).join(" · ")}</span>
      <span class="sr">${t(STEP_STATE[v.status])}</span></button>`; };
  const html = `<section class="step-intro"><div><h2>${t("Where this project is")}</h2>
      <p class="hint">${t("Every stage a project passes through, from first idea to retired credits. Open a card to see what it needs, the documents, fees and who acts.")}</p></div>
      <div class="legend"><span><span class="dot done"></span>${t("Done")}</span><span><span class="dot doing"></span>${t("In progress")}</span><span><span class="dot todo"></span>${t("To do")}</span></div></section>
    <div class="board" role="list" aria-label="${t("Project stages")}">${META.workflow.map((s, i) => { const steps = s.steps, n = steps.filter(x => ["done", "na"].includes(w.steps[x.key].status)).length; return `
      <section class="kcol ${i < w.stage_index ? "past" : i === w.stage_index ? "now" : ""}" role="listitem" aria-label="${esc(pick(s, "name"))}">
        <header><span class="k-n">${i + 1}</span><div><h3>${esc(pick(s, "name"))}</h3><span class="hint">${n} / ${steps.length}${i === w.stage_index ? ` · <b>${t("You are here")}</b>` : ""}</span></div></header>
        <p class="k-sum">${esc(pick(s, "summary"))}</p>
        ${steps.map(x => card(s, x)).join("")}
      </section>`; }).join("")}</div>
    <h2 class="after">${t("Credit record")}</h2><p class="hint">${t("Quantities verified, issued, sold and retired. These feed the totals on Credits.")}</p>${ledger.html}`;
  const wire = () => { ledger.wire(); $$("[data-step]").forEach(b => b.onclick = () => stepDialog(p, b.dataset.step, ctx)); };
  return { html, wire };
}

function stepDialog(p, key, ctx) {
  const s = META.workflow.find(s => s.steps.some(x => x.key === key)), x = s.steps.find(x => x.key === key), v = p.workflow_view.steps[key];
  const to = roleOf(x.to), people = (p.contacts || []).filter(c => c.role === x.to);
  const d = document.createElement("dialog");
  d.className = "wide";
  d.innerHTML = `<form method="dialog"><p class="eyebrow">${esc(pick(s, "name"))}</p><h2>${esc(pick(x, "name"))}</h2>
    <p>${esc(pick(x, "what"))}</p>
    <dl class="kv">
      ${x.do ? `<div><dt>${t("What you do")}</dt><dd>${esc(pick(x, "do"))}</dd></div>` : ""}
      ${x.docs?.length ? `<div><dt>${t("Documents")}</dt><dd>${x.docs.map(k => { const dc = docOf(k); return dc ? `${esc(pick(dc, "name"))}${dc.generator ? ` <a href="#/credits/${p.id}/document" data-close>${t("draft it")}</a>` : ""}<span class="hint">${esc(dc.template)}</span>` : esc(k); }).join("<br>")}</dd></div>` : ""}
      ${to ? `<div><dt>${x.by === "proponent" ? t("Send to") : t("Done by")}</dt><dd>${esc(pick(to, "name"))}<span class="hint">${esc(pick(to, "about"))}</span>
        ${people.length ? people.map(c => `<span>${esc(c.name || "")}${c.org ? `, ${esc(c.org)}` : ""}${c.email ? ` · <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</span>`).join("") : `<a href="#/credits/${p.id}/people" data-close>${t("Add their contact")}</a>`}</dd></div>` : ""}
      ${x.duration ? `<div><dt>${t("Typical time")}</dt><dd>${esc(pick(x, "duration"))}</dd></div>` : ""}
      ${x.fee ? `<div><dt>${t("Fees")}</dt><dd>${esc(x.fee)}</dd></div>` : ""}
      ${x.exit ? `<div><dt>${t("Done when")}</dt><dd>${esc(pick(x, "exit"))}</dd></div>` : ""}
      ${x.src ? `<div><dt>${t("Source")}</dt><dd>${x.src.map(u => `<a href="${u.url}" target="_blank" rel="noopener">${esc(u.name)}</a>`).join("<br>")}</dd></div>` : ""}
    </dl>
    ${v.auto ? `<p class="note">${t("Status worked out from your project data")}: ${esc(v.auto)}</p>` : ""}
    <label>${t("Status")}</label><div class="seg" role="group" aria-label="${t("Status")}">${Object.entries(STEP_STATE).map(([k, n]) => `<button type="button" data-st="${k}" class="${v.status === k ? "on" : ""}" aria-pressed="${v.status === k}">${t(n)}</button>`).join("")}</div>
    ${v.manual ? `<p class="note"><button type="button" class="link" data-st="">${t("Go back to the automatic status")}</button></p>` : ""}
    <div class="actions"><button value="ok" class="ghost" autofocus>${t("Close")}</button></div></form>`;
  document.body.append(d); d.showModal();
  d.addEventListener("close", () => d.remove());
  $$("[data-close]", d).forEach(a => a.addEventListener("click", () => d.close()));
  $$("[data-st]", d).forEach(b => b.onclick = async () => {
    await ctx.patch({ workflow: { [key]: b.dataset.st ? { status: b.dataset.st, date: today() } : null } });
    d.close(); ctx.again();
  });
}

/* ---------- People: auditors, registry contacts and others outside the team ---------- */
function peopleTab(p, ctx) {
  const cs = p.contacts || [];
  const html = `<section class="step-intro"><div><h2>${t("People outside your team")}</h2><p class="hint">${t("Add the auditor, registry contact and others once. The workflow and documents then show who each item goes to, with their email ready.")}</p></div></section>
    <div class="split"><div>
      ${META.personas.map(r => { const mine = cs.filter(c => c.role === r.key); return `<div class="person"><div><b>${esc(pick(r, "name"))}</b><span class="hint">${esc(pick(r, "about"))}</span>${r.examples ? `<span class="note">${t("For example")}: ${esc(r.examples)}</span>` : ""}</div>
        <div>${mine.length ? mine.map(c => `<div class="contact"><span>${esc(c.name || "")}${c.org ? `<span class="sub">${esc(c.org)}</span>` : ""}${c.email ? `<a class="sub" href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</span><button class="link" data-delc="${c.id}">${t("Remove")}</button></div>`).join("") : `<span class="hint">${t("No one added")}</span>`}</div></div>`; }).join("")}
    </div>
    <form class="side-card" id="c-form"><h2>${t("Add a person")}</h2>
      <label for="c-role">${t("Role")}</label><select id="c-role">${META.personas.map(r => `<option value="${r.key}">${esc(pick(r, "name"))}</option>`).join("")}</select>
      <label for="c-name">${t("Name")}</label><input id="c-name" required>
      <label for="c-org">${t("Organisation")}</label><input id="c-org">
      <label for="c-email">${t("Email")}</label><input id="c-email" type="email">
      <p class="err" id="c-err"></p><div class="actions"><button>${t("Add person")}</button></div></form></div>`;
  const wire = () => {
    $("#c-form").onsubmit = async e => {
      e.preventDefault();
      const c = { id: Math.random().toString(36).slice(2, 10), role: $("#c-role").value, name: $("#c-name").value.trim(), org: $("#c-org").value.trim(), email: $("#c-email").value.trim() };
      if (!c.name) { $("#c-err").textContent = t("Add a name."); return; }
      try { await ctx.patch({ contacts: [...cs, c] }); toast(t("Person added.")); ctx.again(); } catch (err) { $("#c-err").textContent = err.message; }
    };
    $$("[data-delc]").forEach(b => b.onclick = async () => { await ctx.patch({ contacts: cs.filter(c => c.id !== b.dataset.delc) }); ctx.again(); });
  };
  return { html, wire };
}

/* ---------- Start ---------- */
window.addEventListener("hashchange", () => $$("dialog[open]").forEach(d => d.close()));   // a dialog belongs to the screen that opened it
$("#lang").textContent = LANG === "ar" ? "English" : "العربية";
$("#lang").lang = LANG === "ar" ? "en" : "ar";
route();
