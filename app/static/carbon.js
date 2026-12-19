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
  "Projects": "المشاريع", "New project": "مشروع جديد", "Each project goes from site check to workflow to documents. Open one to see where it stands.": "ينتقل كل مشروع من فحص الموقع إلى مسار العمل ثم الوثائق. افتح أحدها لترى أين وصل.",
  "No projects yet. Start one with New project.": "لا توجد مشاريع بعد. ابدأ واحداً من مشروع جديد.", "Plots": "القطع", "Area": "المساحة", "Highest risk": "أعلى خطر",
  "Not for carbon": "ليس للكربون", "Choose the kind of project. Mangrove restoration is ready today; the others are in development.": "اختر نوع المشروع. استعادة أشجار القرم جاهزة اليوم، والأنواع الأخرى قيد التطوير.",
  "Project name": "اسم المشروع", "e.g. Mirfa phase 2": "مثال: المرفأ المرحلة 2", "Region": "المنطقة", "Methodology": "المنهجية", "Notes": "ملاحظات",
  "For carbon offsets": "لتعويضات الكربون", "Create project": "إنشاء المشروع", "Cancel": "إلغاء", "Choose one": "اختر واحداً",
  "No plots yet.": "لا توجد قطع بعد.", "Draw one on the map": "ارسم واحدة على الخريطة", "2 Workflow": "2 مسار العمل", "3 Documents": "3 الوثائق",
  "Start with the eligibility questions: every draft is filled in from them and from your plots. Each draft follows the official template named under it, and has its own screen to complete and review it.":
    "ابدأ بأسئلة الأهلية: تُملأ كل مسودة منها ومن قطعك. تتبع كل مسودة النموذج الرسمي المذكور تحتها، ولها شاشتها الخاصة لاستكمالها ومراجعتها.",
  "Eligibility questionnaire": "استبيان الأهلية", "Feeds every draft below": "يغذي كل المسودات أدناه", "answers missing": "إجابات ناقصة", "All answered": "تمت الإجابة عن الكل",
  "fields to complete": "حقول للاستكمال", "Every field filled": "كل الحقول مكتملة",
  "Answer once. The project description and every other draft are filled in from these answers and from your plots.": "أجب مرة واحدة. يُملأ وصف المشروع وكل مسودة أخرى من هذه الإجابات ومن قطعك.",
  "Organisation": "الجهة", "Editable text": "نص قابل للتعديل", "Your row": "صفك", "Add a row": "أضف صفاً", "Underlined text": "النص المسطّر", "Highlighted fields": "الحقول المظللة",
  "is suggested wording: click it to change it.": "صياغة مقترحة: انقر عليه لتغييره.", "need your input. Values from your project data are fixed; change them in the project.": "تحتاج إلى إدخالك. القيم المأخوذة من بيانات مشروعك ثابتة؛ غيّرها في المشروع.",
  "Your project data changed this text since you edited it. Use the new text": "تغيّرت بيانات مشروعك منذ أن عدّلت هذا النص. استخدم النص الجديد", "Your team": "فريقك", "Outside your team": "خارج فريقك", "Add someone to your team": "أضف شخصاً إلى فريقك", "Add someone outside your team": "أضف شخصاً من خارج فريقك",
  "Everyone on the project side. They sign the documents and hold the registry account.": "كل من في جانب المشروع. يوقّعون الوثائق ويديرون حساب السجل.",
  "Auditors, the registry, regulators, landholders and buyers. A role can have several people. The workflow and documents show who each item goes to, with their email ready.": "المدققون والسجل والجهات التنظيمية وأصحاب الأرض والمشترون. يمكن أن يضم الدور عدة أشخاص. يعرض مسار العمل والوثائق لمن يذهب كل بند، مع بريده الإلكتروني.",
  "No one added yet.": "لم يُضف أحد بعد.", "No one yet for": "لا أحد بعد لدور", "Add": "إضافة", "Role changed.": "تم تغيير الدور.", "Role of": "دور",
  "Record this step": "سجّل هذه الخطوة", "Record": "تسجيل", "Recorded.": "تم التسجيل.", "Quantity": "الكمية", "Link or reference number": "رابط أو رقم مرجعي",
  "The tonnes you record here are the verified, issued, sold and retired totals on Credits and in the exported report.": "الأطنان التي تسجلها هنا هي مجاميع المُتحقق والمُصدر والمباع والملغى في صفحة الأرصدة وفي التقرير المُصدَّر.",
  "Recording the date marks the step done and keeps the evidence with it.": "تسجيل التاريخ يجعل الخطوة منجزة ويحفظ الدليل معها.",
  "A report confirms this quantity": "يؤكد تقرير هذه الكمية", "Open the draft": "افتح المسودة", "Choose another type": "اختر نوعاً آخر", "Back": "رجوع", "Breadcrumb": "مسار التنقل", "Map": "الخريطة",
  "Derisk": "تقليل المخاطر", "Workflow": "مسار العمل", "People": "الأشخاص", "Email": "البريد الإلكتروني", "Add person": "إضافة", "Add a name.": "أضف اسماً.", "Person added.": "تمت إضافة الشخص.",
});

const typeOf = p => META.types.find(x => x.id === (p.type || "mangrove")) || META.types[0];
const stageOf = k => META.workflow.find(s => s.key === k);
const roleOf = k => META.personas.find(x => x.key === k);
const docOf = k => META.docs.find(x => x.key === k);
const STEP_STATE = { todo: "To do", doing: "In progress", done: "Done", na: "Not needed" };
const DOC_STATE = { none: "Not started", draft: "Draft ready", reviewed: "Reviewed", sent: "Sent" };

/* ---------- Home: every project, opening onto its Derisk, Workflow and Documents ---------- */
async function viewOverview() {
  const ps = await api("projects"), order = ["high", "moderate", "low"];
  const head = `<div class="titlebar"><div><h1>${t("Projects")}</h1><p class="lede">${t("Each project goes from site check to workflow to documents. Open one to see where it stands.")}</p></div>
    <div class="actions"><a class="btn" href="#/new">${t("New project")}</a></div></div>`;
  if (!ps.length) return page(head + `<p class="hint">${t("No projects yet. Start one with New project.")}</p>`);
  page(head + `<table><thead><tr><th>${t("Project")}</th><th>${t("Type")}</th><th class="num">${t("Plots")}</th><th class="num">${t("Area")}</th><th>${t("Highest risk")}</th>
      <th>${t("Stage")}</th><th>${t("Next step")}</th><th class="num">${t("Estimate, tCO2e")}</th></tr></thead><tbody>
    ${ps.map(p => { const w = p.workflow_view, st = stageOf(w.current), nx = w.next?.step, lv = order.find(l => p.plots.some(x => x.risk.level === l)), to = `#/credits/${p.id}`;
      return `<tr class="click" onclick="location.hash='${to}'"><td><a href="${to}">${esc(p.name)}</a><span class="sub">${esc(p.region || "")}</span></td>
        <td>${esc(pick(typeOf(p), "short"))}</td><td class="num">${p.plots.length}</td><td class="num">${fmt(p.area_ha, 1)} ha</td>
        <td>${lv ? chip(lv) : '<span class="hint">–</span>'}</td>
        <td>${st ? esc(pick(st, "name")) : "–"}<span class="sub">${t("Stage")} ${w.stage_index + 1} / ${META.workflow.length}</span></td>
        <td>${nx ? esc(pick(nx, "name")) : t("All done")}</td>
        <td class="num">${p.carbon?.intent === "yes" ? tonnes(p.estimate.tco2e) : `<span class="hint">${t("Not for carbon")}</span>`}</td></tr>`; }).join("")}</tbody></table>`);
}

/* ---------- New project: pick the type first, then the rest of the form opens ---------- */
function viewNew(typeId) {
  const x = typeId && META.types.find(y => y.id === typeId);
  if (!x) {     // step 1: the kinds of project
    return page(`${crumbs([[t("Projects"), "#/home"], [t("New project")]])}<h1>${t("New project")}</h1>
      <p class="lede">${t("Choose the kind of project. Mangrove restoration is ready today; the others are in development.")}</p>
      <div class="types">${META.types.map(y => `<a class="type ${y.status === "active" ? "" : "off"}" href="#/new/${y.id}">
        <span class="type-top"><b>${esc(pick(y, "name"))}</b>${y.status === "active" ? `<span class="chip ok">${t("Ready")}</span>` : `<span class="chip none">${t("In development")}</span>`}</span>
        <span class="type-sum">${esc(pick(y, "summary"))}</span>
        <span class="type-meth">${y.methodologies.slice(0, 3).map(m => esc(m.short || m.name)).join(" · ")}</span></a>`).join("")}</div>`);
  }
  const head = `${crumbs([[t("Projects"), "#/home"], [t("New project"), "#/new"], [pick(x, "name")]])}`;
  if (x.status !== "active") return page(head + typeDetail(x) + `<div class="actions"><a class="btn ghost" href="#/new">${t("Choose another type")}</a></div>`);
  page(`${head}<h1>${esc(pick(x, "name"))}</h1><p class="lede">${esc(pick(x, "summary"))}</p>
    <form id="np" class="newform">
      <div class="row"><div><label for="np-name">${t("Project name")}</label><input id="np-name" required placeholder="${t("e.g. Mirfa phase 2")}"></div>
        <div><label for="np-region">${t("Region")}</label><select id="np-region">${["Abu Dhabi", "India", "Other"].map(r => `<option>${r}</option>`).join("")}</select></div></div>
      <label for="np-meth">${t("Methodology")}</label><select id="np-meth">${META.methodologies.filter(m => !m.id.endsWith("3.0")).map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join("")}</select>
      <label for="np-notes">${t("Notes")}</label><textarea id="np-notes"></textarea>
      <label class="check"><input type="checkbox" id="np-carbon" checked> ${t("For carbon offsets")}</label>
      <p class="err" id="np-err"></p><div class="actions"><button>${t("Create project")}</button><a class="btn ghost" href="#/new">${t("Back")}</a></div></form>`);
  $("#np-name").focus();
  $("#np").onsubmit = async e => {
    e.preventDefault();
    try {
      const p = await api("projects", { method: "POST", body: { name: $("#np-name").value, region: $("#np-region").value, notes: $("#np-notes").value, type: x.id, for_carbon: $("#np-carbon").checked } });
      await api("projects/" + p.id, { method: "PATCH", body: { carbon: { methodology: $("#np-meth").value, already_registered: false } } });
      location.hash = `#/projects/${p.id}`;     // next: draw the plots
    } catch (err) { $("#np-err").textContent = err.message; }
  };
}
/** Where you are: every level but the last is a link. Pinned to the top of the page while it scrolls. */
const crumbs = items => `<nav class="crumb" aria-label="${t("Breadcrumb")}">${items.map(([n, h], i) => i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`).join(" / ")}</nav>`;
/** A type still in development: its methods, real projects and the questions it will ask. Shown on the page, not in a pop-up. */
function typeDetail(x) {
  const secs = [...new Set(x.questions.map(q => q.section))];
  return `<section class="typedetail"><p class="eyebrow">${t("In development")}</p><h1>${esc(pick(x, "name"))}</h1><p class="lede">${esc(pick(x, "summary"))}</p>${x.why ? `<p class="hint">${esc(pick(x, "why"))}</p>` : ""}
    <div class="qs"><div class="qs-head"><h2>${t("Methodologies")}</h2></div><ul class="meths">${x.methodologies.map(m => `<li>${m.url ? `<a href="${m.url}" target="_blank" rel="noopener">${esc(m.name)}</a>` : esc(m.name)} <span class="tag">${esc(m.program)}</span>${m.note ? `<span class="hint">${esc(m.note)}</span>` : ""}</li>`).join("")}</ul></div>
    ${x.examples?.length ? `<div class="qs"><div class="qs-head"><h2>${t("Real projects")}</h2></div><ul class="meths">${x.examples.map(e => `<li>${e.url ? `<a href="${e.url}" target="_blank" rel="noopener">${esc(e.name)}</a>` : esc(e.name)}</li>`).join("")}</ul></div>` : ""}
    ${secs.map(s => `<div class="qs"><div class="qs-head"><h2>${esc(s)}</h2></div><div class="qf">${x.questions.filter(q => q.section === s).map(q => `<div><label>${esc(q.label)}${q.unit ? ` (${esc(q.unit)})` : ""}</label>${q.type === "select" ? `<select disabled><option>${t("Choose one")}</option>${q.options.map(o => `<option>${esc(o)}</option>`).join("")}</select>` : `<input disabled type="${q.type === "number" ? "number" : q.type === "date" ? "date" : "text"}">`}</div>`).join("")}</div></div>`).join("")}
    ${x.dealbreakers?.length ? `<div class="qs"><div class="qs-head"><h2>${t("Deal-breakers")}</h2></div><ul class="meths">${x.dealbreakers.map(b => `<li>${esc(b)}</li>`).join("")}</ul></div>` : ""}</section>`;
}

/* ---------- 1 Derisk: what the site check found, then the estimate ---------- */
function deriskTab(p, ctx) {
  const est = estimateTab(p, ctx), done = p.plots.filter(x => x.assessment);
  const row = x => { const a = x.assessment; return `<tr class="click" onclick="location.hash='#/projects/${p.id}/plots/${x.id}'"><td><a href="#/projects/${p.id}/plots/${x.id}">${esc(x.name)}</a></td>
    <td class="num">${fmt(x.area_ha, 2)} ha</td><td>${a ? `<span class="result ${a.verdict}">${RESULT[a.verdict]}</span>` : `<span class="hint">${t("Not run yet")}</span>`}</td><td>${plotState(x)}</td><td>${nextStep(x)}</td></tr>`; };
  const html = `<section class="step-intro"><div><h2>${t("Site check")}</h2><p class="hint">${t("Satellite flooding against nearby natural mangroves, and the risks found. These results are copied into the project description and risk report.")}</p></div></section>
    ${p.plots.length ? `<p class="hint">${done.length} ${t("of")} ${p.plots.length} ${t("plots checked")}</p><table><thead><tr><th>${t("Plot")}</th><th class="num">${t("Size")}</th><th>${t("Flooding")}</th><th>${t("Risk")}</th><th>${t("Next step")}</th></tr></thead><tbody>${p.plots.map(row).join("")}</tbody></table>`
      : `<p class="hint">${t("No plots yet.")} <a href="#/projects/${p.id}">${t("Draw one on the map")}</a></p>`}
    <h2 class="after">${t("Indicative carbon estimate")}</h2>${est.html}`;
  return { html, wire: est.wire };
}

/* ---------- 3 Documents: one row per document; each opens its own screen ---------- */
function documentsTab(p, ctx) {
  const order = k => META.workflow.findIndex(s => s.key === k);
  const docs = META.docs.filter(d => d.generator).sort((a, b) => order(a.stage) - order(b.stage));
  const left = META.questions.flatMap(q => q.fields.map(f => [q, f])).filter(([q, f]) => [undefined, null, "", "Don't know yet"].includes(p.answers?.[q.id]?.fields?.[f.key] ?? p.suggested?.[q.id]?.[f.key])).length;
  const html = `<section class="step-intro"><div><h2>${t("Documents")}</h2><p class="hint">${t("Start with the eligibility questions: every draft is filled in from them and from your plots. Each draft follows the official template named under it, and has its own screen to complete and review it.")}</p></div></section>
    <ul class="docs">
      <li><div><a class="doclink" href="#/credits/${p.id}/docs/eligibility">${t("Eligibility questionnaire")}</a><span class="hint">${t("Feeds every draft below")}</span></div>
        <span class="hint num">${left ? `${left} ${t("answers missing")}` : t("All answered")}</span><span class="chip ${left ? "watch" : "ok"}">${left ? t("In progress") : t("Done")}</span></li>
      ${docs.map(d => `<li data-row="${d.key}"><div><a class="doclink" href="#/credits/${p.id}/docs/${d.key}">${esc(pick(d, "name"))}</a><span class="hint">${esc(d.template)}</span>
        <span class="hint">${t("Stage")}: ${esc(pick(stageOf(d.stage), "name"))}${d.to ? ` · ${t("Goes to")} ${esc(pick(roleOf(d.to), "name"))}` : ""}</span></div>
        <span class="hint num" data-open="${d.key}"></span><span class="chip none" data-st="${d.key}">${t(DOC_STATE[(p.docs || {})[d.key]?.status || "none"])}</span></li>`).join("")}</ul>`;
  const wire = async () => {
    const rows = await api(`projects/${p.id}/docs`);
    rows.forEach(r => {
      const o = $(`[data-open="${r.key}"]`), c = $(`[data-st="${r.key}"]`);
      if (o) o.textContent = r.open ? `${r.open} ${t("of")} ${r.total} ${t("fields to complete")}` : t("Every field filled");
      if (c) c.className = `chip ${r.status === "reviewed" || r.status === "sent" ? "ok" : r.status === "draft" ? "watch" : "none"}`;
    });
  };
  return { html, wire };
}

/* ---------- One document: its own screen, laid out like the questionnaire ---------- */
async function viewDoc(id, key) {
  const p = await api("projects/" + id);
  const again = () => repaint(() => viewDoc(id, key)), patch = body => api("projects/" + p.id, { method: "PATCH", body });
  const crumb = crumbs([[t("Projects"), "#/home"], [p.name, `#/credits/${p.id}`], [t("Documents"), `#/credits/${p.id}/documents`], [key === "eligibility" ? t("Eligibility questionnaire") : pick(docOf(key) || { name: key }, "name")]]);
  if (key === "eligibility") {
    const el = eligibilityTab(p, { registered: p.carbon?.already_registered === true, again, patch });
    page(`${crumb}<h1>${t("Eligibility questionnaire")}</h1><p class="lede">${t("Answer once. The project description and every other draft are filled in from these answers and from your plots.")}</p>${el.html}`);
    return el.wire();
  }
  const d = docOf(key);
  if (!d) { location.hash = `#/credits/${p.id}/documents`; return; }
  const { md, total, open } = await api(`projects/${p.id}/docs/${key}.json`);
  if (!(p.docs || {})[key]) await patch({ docs: { [key]: { status: "draft", generated: today() } } });
  const st = (p.docs || {})[key]?.status || "draft", to = roleOf(d.to), people = (p.contacts || []).filter(c => c.role === d.to);
  // Markdown in sections: the part before the first "## " is the introduction
  const parts = md.split(/\n(?=## )/), intro = parts.shift().split("\n").filter(l => !l.startsWith("# ")).join("\n");
  const dq = x => { try { return decodeURIComponent(x); } catch { return x; } };
  const fields = html => html
    .replace(/⟦e:([\w-]+):([dus]):([^:⟧]*):([^:⟧]*)⟧/g, (_, k, st, v, d) => `<span class="ed ${st === "d" ? "" : "mine"}" contenteditable="plaintext-only" spellcheck="true" role="textbox" aria-label="${t("Editable text")}" data-ed="${k}" data-raw="${esc(dq(v))}" data-def="${esc(dq(d))}">${mdInline(dq(v))}</span>${st === "s" ? `<button type="button" class="link stale" data-reset="${k}">${t("Your project data changed this text since you edited it. Use the new text")}</button>` : ""}`)
    .replace(/⟦x:([\w-]+):(\d+):(\d+):([^:⟧]*)⟧/g, (_, k, i, j, v) => `<input class="gap filled" data-rows="${k}" data-i="${i}" data-j="${j}" value="${esc(dq(v))}" aria-label="${t("Your row")}">`)
    .replace(/<p>⟦add:([\w-]+):(\d+)⟧<\/p>/g, (_, k, n) => `<p class="addrowp"><button type="button" class="ghost small" data-addrow="${k}" data-n="${n}">${t("Add a row")}</button></p>`)
    .replace(/⟦g:([\w-]+):(.*?)⟧/g, (_, k, w) => `<input class="gap" id="g-${k}" data-gap="${k}" placeholder="${w}" aria-label="${w}" size="${Math.min(Math.max(w.length, 12), 60)}">`)
    .replace(/⟦f:([\w-]+):(.*?)⟧/g, (_, k, v) => `<input class="gap filled" id="g-${k}" data-gap="${k}" value="${v}" size="${Math.min(Math.max(v.length, 12), 60)}">`);
  const mailto = c => `mailto:${encodeURIComponent(c.email || "")}?subject=${encodeURIComponent(`${p.name}: ${d.name}`)}&body=${encodeURIComponent(`Dear ${c.name || ""},\n\nPlease find attached the ${d.name} for ${p.name}, for your review.\n\nKind regards`)}`;
  page(`${crumb}<p class="eyebrow">${esc(d.template)}${d.template_url ? ` · <a href="${d.template_url}" target="_blank" rel="noopener">${t("Official template")}</a>` : ""}</p>
    <div class="titlebar"><h1>${esc(pick(d, "name"))}</h1><span class="chip ${st === "reviewed" || st === "sent" ? "ok" : "watch"}">${t(DOC_STATE[st])}</span></div>
    <p class="hint doc-legend"><span class="ed-sample">${t("Underlined text")}</span> ${t("is suggested wording: click it to change it.")} <span class="gap-sample">${t("Highlighted fields")}</span> ${t("need your input. Values from your project data are fixed; change them in the project.")}</p>
    <div class="doc-intro" lang="en" dir="ltr">${fields(mdToHtml(intro))}</div>
    ${LANG === "ar" ? `<p class="note">${t("Registry documents are written in English, as registries require.")}</p>` : ""}
    ${parts.map(sec => { const [h, ...rest] = sec.split("\n"); return `<section class="qs"><div class="qs-head"><h2 lang="en" dir="ltr">${esc(h.replace(/^## /, ""))}</h2></div>
      <div class="docsec" lang="en" dir="ltr">${fields(mdToHtml(rest.join("\n")))}</div></section>`; }).join("")}
    <div class="dock"><span id="d-left">${open ? `${open} ${t("of")} ${total} ${t("fields to complete")}` : t("Every field filled")}</span>
      ${to ? `<span class="hint">${t("Send to")} ${esc(pick(to, "name"))}: ${people.length ? people.map(c => `<a href="${mailto(c)}" data-sent>${esc(c.name || c.org || c.email)}</a>`).join(", ") : `<a href="#/credits/${p.id}/people">${t("add a contact")}</a>`}</span>` : ""}
      <a class="btn ghost" href="/api/projects/${p.id}/docs/${key}.md" download>${t("Download (Markdown)")}</a>
      <button class="ghost" id="d-print">${t("Print or save as PDF")}</button>
      <button id="d-rev" ${st === "reviewed" || st === "sent" ? "disabled" : ""}>${st === "reviewed" || st === "sent" ? t("Reviewed") : t("Mark as reviewed")}</button></div>`);
  // Suggested wording: edit in place; an edit equal to the suggestion clears it
  $$("[data-ed]").forEach(el => {
    el.addEventListener("focus", () => { el.textContent = el.dataset.raw; });
    el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); el.blur(); } });
    el.addEventListener("blur", async () => {
      const v = el.textContent.replace(/\s+/g, " ").trim(), def = el.dataset.def;
      if (v === el.dataset.raw) { el.innerHTML = mdInline(v); return; }
      try {
        await patch({ doc_inputs: { [key]: { ["e-" + el.dataset.ed]: !v || v === def ? "" : JSON.stringify({ t: v, b: def }) } } });
        el.dataset.raw = v || def; el.innerHTML = mdInline(el.dataset.raw); el.classList.toggle("mine", !!v && v !== def);
        el.nextElementSibling?.matches("[data-reset]") && el.nextElementSibling.remove();
      } catch (e) { toast(e.message); }
    });
  });
  $$("[data-reset]").forEach(b => b.onclick = async () => { await patch({ doc_inputs: { [key]: { ["e-" + b.dataset.reset]: "" } } }); again(); });
  // Your own rows in a table: saved together; a row left empty is dropped
  const saveRows = async k => {
    const rows = {};
    $$(`[data-rows="${k}"]`).forEach(i => { (rows[i.dataset.i] ||= [])[+i.dataset.j] = i.value.trim(); });
    const list = Object.keys(rows).sort((a, b) => a - b).map(i => rows[i]).filter(r => r.some(Boolean));
    try { await patch({ doc_inputs: { [key]: { ["rows-" + k]: list.length ? JSON.stringify(list) : "" } } }); } catch (e) { toast(e.message); }
  };
  const wireRow = i => i.addEventListener("change", () => saveRows(i.dataset.rows));
  $$("[data-rows]").forEach(wireRow);
  $$("[data-addrow]").forEach(b => b.onclick = () => {
    const k = b.dataset.addrow, n = +b.dataset.n, table = b.closest("p").previousElementSibling?.querySelector("table") || b.closest("p").previousElementSibling;
    const tb = table?.tBodies?.[0]; if (!tb) return;
    const i = Math.max(-1, ...$$(`[data-rows="${k}"]`).map(x => +x.dataset.i)) + 1, tr = document.createElement("tr");
    tr.innerHTML = Array.from({ length: n }, (_, j) => `<td><input class="gap" data-rows="${k}" data-i="${i}" data-j="${j}" aria-label="${t("Your row")}"></td>`).join("");
    tb.append(tr); $$("input", tr).forEach(wireRow); $("input", tr).focus();
  });
  let left = open;
  $$("[data-gap]").forEach(i => i.onchange = async () => {
    const was = i.classList.contains("filled"), now = i.value.trim() !== "";
    try {
      await patch({ doc_inputs: { [key]: { [i.dataset.gap]: i.value.trim() } } });
      i.classList.toggle("filled", now); left += was && !now ? 1 : !was && now ? -1 : 0;
      $("#d-left").textContent = left ? `${left} ${t("of")} ${total} ${t("fields to complete")}` : t("Every field filled");
    } catch (e) { toast(e.message); }
  });
  $("#d-print").onclick = async () => {
    const text = await (await fetch(`/api/projects/${p.id}/docs/${key}.md`)).text(), w = window.open("", "_blank");
    w.document.write(`<!doctype html><title>${esc(d.name)}: ${esc(p.name)}</title><style>body{font:15px/1.55 system-ui,sans-serif;max-width:780px;margin:40px auto;padding:0 20px;color:#17262a}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border-bottom:1px solid #cbd3cf;padding:7px 8px 7px 0;text-align:left;vertical-align:top}h1{font-size:26px;font-weight:500}h2{margin-top:28px;font-size:18px}h3{font-size:15px}@media print{body{margin:0}}</style>${mdToHtml(text)}`);
    w.document.close(); w.print();
  };
  $("#d-rev").onclick = async () => { await patch({ docs: { [key]: { status: "reviewed", reviewed: today() } } }); toast(t("Marked as reviewed.")); again(); };
  $$("[data-sent]").forEach(a => a.addEventListener("click", () => patch({ docs: { [key]: { status: "sent", sent: today(), sent_to: a.textContent } } })));
}

/* ---------- 2 Workflow: the board ---------- */
function workflowTab(p, ctx) {
  const w = p.workflow_view;
  const card = (s, x) => { const v = w.steps[x.key], to = roleOf(x.to); return `<button class="kcard ${v.status}" data-step="${x.key}">
      <span class="k-top"><span class="dot ${v.status}" aria-hidden="true"></span><b>${esc(pick(x, "name"))}</b></span>
      ${x.docs?.length ? `<span class="k-docs">${x.docs.map(k => `<span class="tag">${esc(pick(docOf(k) || { name: k }, "short") || pick(docOf(k) || { name: k }, "name"))}</span>`).join("")}</span>` : ""}
      <span class="k-meta">${[to ? `${x.by === "proponent" ? t("Send to") : t("Done by")} ${esc(pick(to, "name"))}` : "", v.auto ? t("from your data") : ""].filter(Boolean).join(" · ")}</span>
      ${(() => { const q = eventsOf(p, x).reduce((n, e) => n + (e.tco2e || 0), 0); return q ? `<span class="k-q">${tonnes(q)} tCO2e</span>` : ""; })()}
      <span class="sr">${t(STEP_STATE[v.status])}</span></button>`; };
  const html = `<section class="step-intro"><div><h2>${t("Where this project is")}</h2>
      <p class="hint">${t("Every stage a project passes through, from first idea to retired credits. Open a card to see what it needs, the documents, fees and who acts.")}</p></div>
      <div class="legend"><span><span class="dot done"></span>${t("Done")}</span><span><span class="dot doing"></span>${t("In progress")}</span><span><span class="dot todo"></span>${t("To do")}</span></div></section>
    <div class="board" role="list" aria-label="${t("Project stages")}">${META.workflow.map((s, i) => { const steps = s.steps, n = steps.filter(x => ["done", "na"].includes(w.steps[x.key].status)).length; return `
      <section class="kcol ${i < w.stage_index ? "past" : i === w.stage_index ? "now" : ""}" role="listitem" aria-label="${esc(pick(s, "name"))}">
        <header><span class="k-n">${i + 1}</span><div><h3>${esc(pick(s, "name"))}</h3><span class="hint">${n} / ${steps.length}${i === w.stage_index ? ` · <b>${t("You are here")}</b>` : ""}</span></div></header>
        <p class="k-sum">${esc(pick(s, "summary"))}</p>
        ${steps.map(x => card(s, x)).join("")}
      </section>`; }).join("")}</div>`;
  const wire = () => $$("[data-step]").forEach(b => b.onclick = () => stepDialog(p, b.dataset.step, ctx));
  return { html, wire };
}

/** The registry event a board step records, if any: {stage, step} in the credit record that feeds the Credits totals. */
const eventFor = x => { if (!x.auto?.startsWith("event:")) return null; const step = x.auto.slice(6), st = META.stages.find(s => s.steps.includes(step)); return st ? { stage: st.key, step } : null; };
const eventsOf = (p, x) => { const e = eventFor(x); return e ? p.credit_events.filter(v => v.stage === e.stage && v.step === e.step) : []; };
const TONNES = ["verified", "issued"];      // stages where a quantity of credits is stated

function stepDialog(p, key, ctx) {
  const s = META.workflow.find(s => s.steps.some(x => x.key === key)), x = s.steps.find(x => x.key === key), v = p.workflow_view.steps[key];
  const to = roleOf(x.to), people = (p.contacts || []).filter(c => c.role === x.to);
  const ev = eventFor(x), evs = eventsOf(p, x), qty = ev && TONNES.includes(ev.stage);
  const d = document.createElement("dialog");
  d.className = "wide";
  d.innerHTML = `<form method="dialog"><p class="eyebrow">${esc(pick(s, "name"))}</p><h2>${esc(pick(x, "name"))}</h2>
    <p>${esc(pick(x, "what"))}</p>
    <dl class="kv">
      ${x.do ? `<div><dt>${t("What you do")}</dt><dd>${esc(pick(x, "do"))}</dd></div>` : ""}
      ${x.docs?.length ? `<div><dt>${t("Documents")}</dt><dd>${x.docs.map(k => { const dc = docOf(k); return dc ? `${esc(pick(dc, "name"))}${dc.generator ? ` <a href="#/credits/${p.id}/docs/${k}" data-close>${t("Open the draft")}</a>` : ""}<span class="hint">${esc(dc.template)}</span>` : esc(k); }).join("<br>")}</dd></div>` : ""}
      ${to ? `<div><dt>${x.by === "proponent" ? t("Send to") : t("Done by")}</dt><dd>${esc(pick(to, "name"))}<span class="hint">${esc(pick(to, "about"))}</span>
        ${people.length ? people.map(c => `<span>${esc(c.name || "")}${c.org ? `, ${esc(c.org)}` : ""}${c.email ? ` · <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</span>`).join("") : `<a href="#/credits/${p.id}/people" data-close>${t("Add their contact")}</a>`}</dd></div>` : ""}
      ${x.duration ? `<div><dt>${t("Typical time")}</dt><dd>${esc(pick(x, "duration"))}</dd></div>` : ""}
      ${x.fee ? `<div><dt>${t("Fees")}</dt><dd>${esc(x.fee)}</dd></div>` : ""}
      ${x.exit ? `<div><dt>${t("Done when")}</dt><dd>${esc(pick(x, "exit"))}</dd></div>` : ""}
      ${x.src ? `<div><dt>${t("Source")}</dt><dd>${x.src.map(u => `<a href="${u.url}" target="_blank" rel="noopener">${esc(u.name)}</a>`).join("<br>")}</dd></div>` : ""}
    </dl>
    ${v.auto ? `<p class="note">${t("Status worked out from your project data")}: ${esc(v.auto)}</p>` : ""}
    ${ev ? `<section class="record"><h3>${t("Record this step")}</h3>
      ${evs.length ? `<table><thead><tr><th>${t("Date")}</th>${qty ? `<th class="num">tCO2e</th>` : ""}<th>${t("Evidence")}</th><th></th></tr></thead><tbody>${evs.map(e => `<tr><td>${fmtDate(e.date)}</td>${qty ? `<td class="num">${tonnes(e.tco2e)}</td>` : ""}<td>${esc(e.evidence_type || "")}${e.evidence ? `<span class="hint">${esc(e.evidence)}</span>` : ""}</td><td><button type="button" class="link" data-delev="${e.id}">${t("Remove")}</button></td></tr>`).join("")}</tbody></table>` : ""}
      <p class="hint">${qty ? t("The tonnes you record here are the verified, issued, sold and retired totals on Credits and in the exported report.") : t("Recording the date marks the step done and keeps the evidence with it.")}</p>
      <div class="row"><div><label for="e-date">${t("Date")}</label><input id="e-date" type="date" max="${today()}" value="${today()}"></div>
        ${qty ? `<div><label for="e-q">${t("Quantity")} (tCO2e)</label><input id="e-q" type="number" min="0" step="0.1" value="${p.estimate.tco2e ?? ""}"></div>` : ""}</div>
      ${qty ? `<label class="check"><input type="checkbox" id="e-conf"> ${t("A report confirms this quantity")}</label>` : ""}
      <div class="row"><div><label for="e-evt">${t("Evidence")}</label><select id="e-evt">${META.evidence_types.map(o => `<option>${esc(o)}</option>`).join("")}</select></div>
        <div><label for="e-ev">${t("Link or reference number")}</label><input id="e-ev"></div></div>
      <p class="err" id="e-err"></p><button type="button" id="e-save">${t("Record")}</button></section>` : ""}
    <label>${t("Status")}</label><div class="seg" role="group" aria-label="${t("Status")}">${Object.entries(STEP_STATE).map(([k, n]) => `<button type="button" data-st="${k}" class="${v.status === k ? "on" : ""}" aria-pressed="${v.status === k}">${t(n)}</button>`).join("")}</div>
    ${v.manual ? `<p class="note"><button type="button" class="link" data-st="">${t("Go back to the automatic status")}</button></p>` : ""}
    <div class="actions"><button value="ok" class="ghost" autofocus>${t("Close")}</button></div></form>`;
  document.body.append(d); d.showModal();
  d.addEventListener("close", () => d.remove());
  $$("[data-close]", d).forEach(a => a.addEventListener("click", () => d.close()));
  $("#e-save", d)?.addEventListener("click", async () => {
    try {
      await api(`projects/${p.id}/credits`, { method: "POST", body: { ...ev, date: $("#e-date", d).value, tco2e: qty && $("#e-q", d).value !== "" ? +$("#e-q", d).value : null,
        confirmed: !!$("#e-conf", d)?.checked, evidence_type: $("#e-evt", d).value, evidence: $("#e-ev", d).value.trim() } });
      toast(t("Recorded.")); d.close(); ctx.again();
    } catch (err) { $("#e-err", d).textContent = err.message; }
  });
  $$("[data-delev]", d).forEach(b => b.onclick = async () => { await api(`projects/${p.id}/credits/${b.dataset.delev}`, { method: "DELETE" }); d.close(); ctx.again(); });
  $$("[data-st]", d).forEach(b => b.onclick = async () => {
    await ctx.patch({ workflow: { [key]: b.dataset.st ? { status: b.dataset.st, date: today() } : null } });
    d.close(); ctx.again();
  });
}

/* ---------- People: your team, then everyone outside it, each with a role ---------- */
const TEAM = "proponent";       // the proponent's own people; every other role is outside the team
function peopleTab(p, ctx) {
  const cs = p.contacts || [], outside = META.personas.filter(r => r.key !== TEAM);
  const roleSel = (c, list) => `<select data-role="${c.id}" aria-label="${t("Role of")} ${esc(c.name)}">${list.map(r => `<option value="${r.key}" ${r.key === c.role ? "selected" : ""}>${r.key === TEAM ? t("Your team") : esc(pick(r, "name"))}</option>`).join("")}</select>`;
  const rows = (list, roles) => `<table class="people"><thead><tr><th>${t("Name")}</th><th>${t("Organisation")}</th><th>${t("Email")}</th><th>${t("Role")}</th><th></th></tr></thead><tbody>
    ${list.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.org || "")}</td><td>${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</td>
      <td>${roleSel(c, roles)}</td><td><button class="link" data-delc="${c.id}">${t("Remove")}</button></td></tr>`).join("")}</tbody></table>`;
  const team = cs.filter(c => c.role === TEAM);
  const ext = outside.flatMap(r => cs.filter(c => c.role === r.key));     // in role order
  const missing = outside.filter(r => !cs.some(c => c.role === r.key));
  const form = (id, roles, title) => `<form class="addrow" id="${id}"><h3>${title}</h3><div class="addgrid">
      <div><label for="${id}-name">${t("Name")}</label><input id="${id}-name" required></div>
      <div><label for="${id}-org">${t("Organisation")}</label><input id="${id}-org"></div>
      <div><label for="${id}-email">${t("Email")}</label><input id="${id}-email" type="email"></div>
      ${roles ? `<div><label for="${id}-role">${t("Role")}</label><select id="${id}-role">${roles.map(r => `<option value="${r.key}">${esc(pick(r, "name"))}</option>`).join("")}</select></div>` : ""}
      <div class="addbtn"><button>${t("Add")}</button></div></div>
      ${roles ? `<p class="hint" id="${id}-about"></p>` : ""}<p class="err" id="${id}-err"></p></form>`;
  const html = `<section class="step-intro"><div><h2>${t("Your team")}</h2><p class="hint">${t("Everyone on the project side. They sign the documents and hold the registry account.")}</p></div></section>
    ${team.length ? rows(team, META.personas) : `<p class="hint">${t("No one added yet.")}</p>`}
    ${form("ct", null, t("Add someone to your team"))}
    <section class="step-intro after"><div><h2>${t("Outside your team")}</h2><p class="hint">${t("Auditors, the registry, regulators, landholders and buyers. A role can have several people. The workflow and documents show who each item goes to, with their email ready.")}</p></div></section>
    ${ext.length ? rows(ext, META.personas) : `<p class="hint">${t("No one added yet.")}</p>`}
    ${form("cx", outside, t("Add someone outside your team"))}
    ${missing.length ? `<p class="hint">${t("No one yet for")}: ${missing.map(r => esc(pick(r, "name"))).join(", ")}</p>` : ""}`;
  const wire = () => {
    const about = () => { const r = roleOf($("#cx-role").value); $("#cx-about").textContent = [pick(r, "about"), r.examples ? `${t("For example")}: ${r.examples}` : ""].filter(Boolean).join(" "); };
    $("#cx-role").onchange = about; about();
    [["ct", () => TEAM], ["cx", () => $("#cx-role").value]].forEach(([id, role]) => $("#" + id).onsubmit = async e => {
      e.preventDefault();
      const c = { id: Math.random().toString(36).slice(2, 10), role: role(), name: $(`#${id}-name`).value.trim(), org: $(`#${id}-org`).value.trim(), email: $(`#${id}-email`).value.trim() };
      if (!c.name) { $(`#${id}-err`).textContent = t("Add a name."); return; }
      try { await ctx.patch({ contacts: [...cs, c] }); toast(t("Person added.")); ctx.again(); } catch (err) { $(`#${id}-err`).textContent = err.message; }
    });
    $$("[data-role]").forEach(sel => sel.onchange = async () => { await ctx.patch({ contacts: cs.map(c => c.id === sel.dataset.role ? { ...c, role: sel.value } : c) }); toast(t("Role changed.")); ctx.again(); });
    $$("[data-delc]").forEach(b => b.onclick = async () => { await ctx.patch({ contacts: cs.filter(c => c.id !== b.dataset.delc) }); ctx.again(); });
  };
  return { html, wire };
}

/* ---------- Start ---------- */
window.addEventListener("hashchange", () => $$("dialog[open]").forEach(d => d.close()));   // a dialog belongs to the screen that opened it
$("#lang").textContent = LANG === "ar" ? "English" : "العربية";
$("#lang").lang = LANG === "ar" ? "en" : "ar";
route();
