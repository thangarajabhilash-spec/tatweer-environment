"""The stages of a carbon project, from first idea to retired credits, as a board. Verra VCS route for mangroves (VM0033).
Each step says what it is, what the proponent does, the documents, who acts or receives them, fees and when it is done.
Sources: docs/research/project-lifecycle.md (compiled 19 Dec 2026). VCS v4.7 rules apply until VCS v5.0 takes effect on 1 Jul 2027."""
from __future__ import annotations

import carbon

V = dict(
    std5=dict(name="VCS Standard v5.0", url="https://verra.org/documents/vcs-standard-v5-0/"),
    ccp=dict(name="ICVCM Core Carbon Principles: assessment status of programs and methodologies", url="https://icvcm.org/assessment-status/"),
    std47=dict(name="VCS Standard v4.7", url="https://verra.org/documents/vcs-standard-v4-7"),
    ri=dict(name="Verra Registration and Issuance Process v5.0", url="https://verra.org/documents/registration-and-issuance-process-v5-0/"),
    fees=dict(name="Verra Program Fee Schedule v1.1", url="https://verra.org/documents/program-fee-schedule"),
    life=dict(name="Verra VCS project lifecycle", url="https://verra.org/documents/vcs-project-lifecycle/"),
    vvb=dict(name="Verra list of VVBs", url="https://verra.org/validation-verification/"),
    tmpl=dict(name="VCS program documents and templates", url="https://verra.org/programs/verified-carbon-standard/vcs-program-details/"),
    host=dict(name="UAE Article 6.4 host Party form", url="https://unfccc.int/sites/default/files/resource/A6.4-FORM-GOV-001-United_Arab_Emirates.pdf"),
    ead=dict(name="Guidelines for Mangrove Restoration in the UAE", url="https://www.emiratesnaturewwf.ae/sites/default/files/doc-2024-09/EAD6735_MANGROVE%20INITIATIVE%20GUIDELINES_v10b.pdf"),
    vm33=dict(name="Verra VM0033", url="https://verra.org/methodologies/vm0033/"),
    nrcc=dict(name="UAE National Register for Carbon Credits (Freshfields summary)", url="https://www.freshfields.com/en/our-thinking/blogs/sustainability/understanding-the-uaes-new-national-register-of-carbon-credits-102k3r2"),
)

PERSONAS = [
    dict(key="proponent", name="Project proponent (you)", name_ar="مطوّر المشروع (أنت)", about="Signs the representations and deeds, and holds the registry account.",
         about_ar="يوقّع الإقرارات ويملك حساب السجل."),
    dict(key="consultant", name="Carbon consultant", name_ar="مستشار الكربون", about="Often drafts the PD and monitoring reports; can be your authorised representative.",
         about_ar="يصيغ غالباً وثيقة المشروع وتقارير الرصد، ويمكن أن يكون ممثلك المفوض."),
    dict(key="vvb", name="Auditor (VVB)", name_ar="جهة التحقق والمصادقة (المدقق)", about="Independent validation and verification body accredited by Verra for land use (sectoral scope 14).",
         about_ar="جهة مستقلة للمصادقة والتحقق معتمدة لدى Verra لقطاع استخدام الأراضي.",
         examples="Aster Global, SCS Global Services, Earthood, EPIC Sustainability, RINA, Preferred by Nature"),
    dict(key="registry", name="Registry (Verra)", name_ar="السجل (Verra)", about="Verra's registry and Project Hub team: listing, review, registration and issuance.",
         about_ar="فريق سجل Verra: الإدراج والمراجعة والتسجيل والإصدار.", examples="registry@verra.org"),
    dict(key="landholder", name="Landholder or land authority", name_ar="مالك الأرض أو الجهة المختصة", about="Grants the right to use the site and the right to its carbon. In the UAE usually the emirate.",
         about_ar="يمنح حق استخدام الموقع وحق الكربون. في الإمارات غالباً الإمارة."),
    dict(key="ead", name="Environment regulator (EAD)", name_ar="الجهة البيئية (هيئة البيئة - أبوظبي)", about="Environment Agency – Abu Dhabi: permits for work on the coast, and the Abu Dhabi Mangrove Initiative.",
         about_ar="هيئة البيئة – أبوظبي: تصاريح الأعمال الساحلية ومبادرة أبوظبي لأشجار القرم."),
    dict(key="moccae", name="Climate ministry (MOCCAE)", name_ar="وزارة التغير المناخي والبيئة", about="UAE authority for Article 6 and the National Register for Carbon Credits.",
         about_ar="الجهة الإماراتية المختصة بالمادة 6 والسجل الوطني لأرصدة الكربون."),
    dict(key="community", name="Community and stakeholders", name_ar="المجتمع وأصحاب المصلحة", about="Fishers, residents, landowners nearby and others affected; consulted before the project starts.",
         about_ar="الصيادون والسكان والملاك المجاورون وغيرهم من المتأثرين، ويُستشارون قبل بدء المشروع."),
    dict(key="lawyer", name="Carbon lawyer", name_ar="محامي الكربون", about="Rights agreements, deeds, sale agreements and authorisation letters.",
         about_ar="اتفاقيات الحقوق والصكوك واتفاقيات البيع وخطابات التفويض."),
    dict(key="buyer", name="Buyer, broker or exchange", name_ar="المشتري أو الوسيط أو البورصة", about="Buys the credits; in the UAE trading runs on MOCCAE-approved platforms such as ACX.",
         about_ar="يشتري الأرصدة؛ ويتم التداول في الإمارات عبر منصات معتمدة مثل ACX."),
]

# Documents. generator=True: Tidewise drafts it from the project (app/documents.py). Others are named so each step lists them.
DOCS = [
    dict(key="pd", name="Project Description (PD)", name_ar="وصف المشروع (PD)", short="PD", stage="design", to="vvb", generator=True,
         template="VCS Project Description Template v5.0A", template_url="https://verra.org/programs/verified-carbon-standard/vcs-program-details/"),
    dict(key="nprt", name="Non-Permanence Risk Report", name_ar="تقرير مخاطر عدم الديمومة", short="Risk report", stage="design", to="vvb", generator=True,
         template="VCS AFOLU Non-Permanence Risk Tool v4.2", template_url="https://verra.org/programs/verified-carbon-standard/vcs-program-details/"),
    dict(key="consult", name="Stakeholder engagement plan", name_ar="خطة إشراك أصحاب المصلحة", short="Stakeholder plan", stage="stakeholders", to="community", generator=True,
         template="VCS Standard v4.7 §3.18 and the v5.0 Stakeholder Engagement Plan template", template_url="https://verra.org/documents/vcs-standard-v4-7"),
    dict(key="listing", name="Pipeline listing request", name_ar="طلب الإدراج في قائمة المشاريع", short="Listing", stage="listing", to="registry", generator=True,
         template="Verra Registration and Issuance Process, listing requirements", template_url="https://verra.org/documents/registration-and-issuance-process-v5-0/"),
    dict(key="rfp", name="Request for proposal to auditors", name_ar="طلب عروض من جهات التحقق", short="Auditor RFP", stage="validation", to="vvb", generator=True,
         template="Scope from the VCS Standard, validation requirements", template_url="https://verra.org/validation-verification/"),
    dict(key="rights", name="Right to operate and carbon rights request", name_ar="طلب حق التشغيل وحقوق الكربون", short="Rights letter", stage="feasibility", to="landholder", generator=True,
         template="VCS Standard: proof of right of use", template_url="https://verra.org/documents/vcs-standard-v4-7"),
    dict(key="mr", name="Monitoring Report", name_ar="تقرير الرصد", short="Monitoring report", stage="monitoring", to="vvb", generator=True,
         template="VCS Monitoring Report Template v4.4", template_url="https://verra.org/programs/verified-carbon-standard/vcs-program-details/"),
    dict(key="loa", name="Letter of authorisation request (Article 6)", name_ar="طلب خطاب تفويض (المادة 6)", short="Article 6 letter", stage="issuance", to="moccae", generator=True,
         template="Verra Article 6 Letter of Authorization template", template_url="https://verra.org/documents/article-6-letter-of-authorization"),
    dict(key="kml", name="Geolocation file (KML)", name_ar="ملف الموقع الجغرافي (KML)", short="KML", stage="design", to="registry",
         template="Verra geolocation file requirements"),
    dict(key="listing_rep", name="Listing Representation", short="Listing rep.", stage="listing", to="registry", template="Verra representation template"),
    dict(key="comm", name="Communications Agreement", short="Comms agreement", stage="account", to="registry", template="Verra Communications Agreement"),
    dict(key="vr", name="Validation Report and Representation", short="Validation report", stage="validation", to="registry", template="VCS Validation Report Template (written by the VVB)"),
    dict(key="reg_rep", name="Registration Representation and AFOLU Buffer Deed", short="Registration deeds", stage="registration", to="registry", template="Verra representation templates"),
    dict(key="ver", name="Verification Report and Representation", short="Verification report", stage="verification", to="registry", template="VCS Verification Report Template (written by the VVB)"),
    dict(key="iss_rep", name="Issuance Representation", short="Issuance rep.", stage="verification", to="registry", template="Verra representation template"),
    dict(key="erpa", name="Emission reduction purchase agreement (ERPA)", short="ERPA", stage="sale", to="buyer", template="Commercial agreement"),
]


def s(key, name, name_ar, what, do=None, docs=(), to=None, by="proponent", duration=None, fee=None, exit=None, src=(), auto=None):
    return dict(key=key, name=name, name_ar=name_ar, what=what, do=do, docs=list(docs), to=to, by=by,
                duration=duration, fee=fee, exit=exit, src=[V[x] for x in src], auto=auto)


STAGES = [
    dict(key="feasibility", name="Feasibility", name_ar="الجدوى", summary="Can this site earn credits at all?", summary_ar="هل يمكن لهذا الموقع أن يحقق أرصدة أصلاً؟", steps=[
        s("screen", "Screen the site", "فحص الموقع", "Satellite check of flooding against natural mangroves, and the site risks.", "Draw your plots and run the site check.", auto="screen", src=["ead"]),
        s("method", "Choose the methodology", "اختيار المنهجية", "Pick the rules the project will follow. For mangroves, VM0033 v2.1; v3.0 is in revision.", "Choose it in the eligibility questionnaire, on the Documents tab.", auto="method", src=["vm33"]),
        s("ccp", "Check the CCP label path", "التحقق من مسار علامة CCP", "The Integrity Council's Core Carbon Principles (CCP) label is given to credits, not projects. It needs two approvals outside your control, the program and the methodology category, both decided by the ICVCM. Your part: use a methodology version the ICVCM has approved, meet any conditions it set for that category, and keep the evidence. The registry then tags eligible credits as CCP at issuance. Optional extra attributes: host-country authorisation (Article 6) and quantified SDG impacts.", "Check the ICVCM list before fixing the methodology version, and answer the CCP question in the eligibility questionnaire.", src=["ccp"]),
        s("eligible", "Answer the eligibility questions", "الإجابة عن أسئلة الأهلية", "Additionality, land rights, permanence and safeguards. Blocking answers are flagged at once.", auto="eligible"),
        s("rights", "Secure land and carbon rights", "تأمين حقوق الأرض والكربون", "You need written right to use the site and to its carbon. Most UAE coastal land is government land and mangroves are protected by law, so this is usually an agreement with the emirate.",
          "Send the rights request to the landholder.", docs=["rights"], to="landholder", exit="Written agreement covering the site and its carbon.", src=["std47"]),
        s("permit", "EAD planting approval", "موافقة هيئة البيئة على الزراعة", "Work on the coast in Abu Dhabi, such as channels or planting, needs approval from the Environment Agency – Abu Dhabi (EAD). Record the status in the eligibility questions and attach the approval as proof.", "Ask EAD which permit applies.", to="ead", src=["ead"]),
    ]),
    dict(key="account", name="Registry account", name_ar="حساب السجل", summary="Open your account with the registry.", summary_ar="فتح حسابك لدى السجل.", steps=[
        s("account", "Open a Verra Registry account", "فتح حساب في سجل Verra", "Account and Project Hub access, after identity checks.", to="registry", fee="USD 750 to open, USD 750 a year", src=["fees", "life"]),
        s("comm", "Communications Agreement", "اتفاقية الاتصالات", "Names who speaks for the project. Required when there is more than one proponent.", docs=["comm"], to="registry", src=["ri"]),
    ]),
    dict(key="stakeholders", name="Stakeholders", name_ar="أصحاب المصلحة", summary="Consult the people affected, before the project starts.", summary_ar="استشارة المتأثرين قبل بدء المشروع.", steps=[
        s("plan", "Stakeholder engagement plan", "خطة إشراك أصحاب المصلحة", "Who is affected, how you will consult them, and how they can complain.", docs=["consult"], to="community", auto="doc:consult", src=["std47", "std5"]),
        s("meet", "Hold consultations", "عقد المشاورات", "Meet fishers, residents and others affected. Record what they said and what you changed.", to="community",
          exit="Meetings held and recorded. Under VCS v5 this must happen before the project start date.", src=["std5"]),
        s("grievance", "Set up a grievance process", "إنشاء آلية للشكاوى", "A way for anyone affected to raise a complaint and get an answer, kept for the life of the project.", src=["std47"]),
    ]),
    dict(key="design", name="Project description", name_ar="وصف المشروع", summary="Write it down the way the registry needs it.", summary_ar="توثيق المشروع كما يطلبه السجل.", steps=[
        s("pd", "Draft the Project Description", "صياغة وصف المشروع", "The main document: project, methodology, baseline, additionality, estimates and monitoring plan.", docs=["pd"], auto="doc:pd", src=["tmpl"]),
        s("kml", "Boundary file", "ملف الحدود", "The project area as a KML file.", docs=["kml"], auto="kml", src=["ri"]),
        s("nprt", "Non-permanence risk assessment", "تقييم مخاطر عدم الديمومة", "Scores internal, external and natural risks. The score sets how many credits go to the shared buffer.", docs=["nprt"], auto="doc:nprt", src=["tmpl"]),
    ]),
    dict(key="listing", name="Listing and public comment", name_ar="الإدراج والتعليق العام", summary="The project appears on the registry and the public can comment.", summary_ar="يظهر المشروع في السجل ويمكن للجمهور التعليق.", steps=[
        s("list", "Request pipeline listing", "طلب الإدراج", "List the project as under development (draft PD) or under validation (full PD and auditor contract).", docs=["listing", "listing_rep", "pd", "kml"], to="registry",
          fee="USD 1,500", duration="Fix any issues Verra raises within 90 days", exit="Project shown on the Verra registry.", auto="event:Listed on registry (under development)", src=["ri", "fees"]),
        s("comment", "30-day public comment", "التعليق العام لمدة 30 يوماً", "Starts when the project is listed under validation. You answer every comment; the auditor checks your answers.", by="registry", to="registry",
          duration="30 days", exit="Comment period closed and every comment answered.", src=["std5"]),
    ]),
    dict(key="validation", name="Validation", name_ar="المصادقة", summary="An independent auditor checks the design.", summary_ar="مدقق مستقل يراجع تصميم المشروع.", steps=[
        s("rfp", "Ask auditors for proposals", "طلب عروض من المدققين", "Send the scope to two or three VVBs accredited for land use.", docs=["rfp"], to="vvb", auto="doc:rfp", src=["vvb"]),
        s("contract", "Contract the auditor", "التعاقد مع المدقق", "The contract is also your proof of contracting for listing under validation. The same VVB can do the first verification; later ones must differ.",
          to="vvb", fee="Commercial: get quotes", auto="event:Auditor (VVB) contracted", src=["vvb", "std5"]),
        s("audit", "Validation audit and site visit", "تدقيق المصادقة وزيارة الموقع", "Desk review, a required site visit and stakeholder interviews. Findings come back as corrective actions and clarifications.",
          by="vvb", to="vvb", duration="Often 6 to 12 months", auto="event:Validation started", src=["std5"]),
        s("vreport", "Validation report issued", "صدور تقرير المصادقة", "The VVB issues its report and a signed representation.", docs=["vr"], by="vvb", to="vvb", exit="A positive validation opinion.", auto="event:Validation completed", src=["std5"]),
    ]),
    dict(key="registration", name="Registration", name_ar="التسجيل", summary="The registry reviews and registers the project.", summary_ar="يراجع السجل المشروع ويسجله.", steps=[
        s("regreq", "Request registration", "طلب التسجيل", "Send the PD, validation report, risk report, calculations, rights evidence, boundary file and deeds.", docs=["pd", "vr", "nprt", "kml", "reg_rep"], to="registry",
          fee="USD 3,750", duration="Wetland restoration: within 8 years of the crediting start", auto="event:Registration requested", src=["ri", "fees", "std5"]),
        s("review", "Registry review", "مراجعة السجل", "Verra sends findings to the auditor. Up to three rounds, 90 days each to answer.", by="registry", to="registry", duration="Up to 3 rounds of 90 days", src=["ri"]),
        s("registered", "Registered", "مسجّل", "The project is registered and can start issuing after verification.", by="registry", to="registry", auto="event:Registered", src=["ri"]),
    ]),
    dict(key="monitoring", name="Monitoring", name_ar="الرصد", summary="Plant, measure and report what grew.", summary_ar="الزراعة والقياس والإبلاغ عن النمو.", steps=[
        s("implement", "Plant and monitor", "الزراعة والرصد", "Plant, then run the monitoring plan: biomass plots, soil cores and satellite checks. Report any loss event.",
          "Use the field app for site walks.", auto="event:Monitoring started", src=["std5"]),
        s("mreport", "Write the Monitoring Report", "كتابة تقرير الرصد", "Results for the monitoring period, with the updated risk report.", docs=["mr", "nprt"], auto="event:Monitoring report submitted", src=["tmpl"]),
    ]),
    dict(key="verification", name="Verification", name_ar="التحقق", summary="An auditor checks the results; the registry approves them.", summary_ar="مدقق يراجع النتائج والسجل يعتمدها.", steps=[
        s("verify", "Verification audit", "تدقيق التحقق", "The VVB checks the monitoring results. A site visit is required at the first verification.", by="vvb", to="vvb", docs=["mr"], auto="event:Site visit completed", src=["std5"]),
        s("vreport2", "Verification report issued", "صدور تقرير التحقق", "Credits are stated per calendar year; each year becomes a vintage.", docs=["ver"], by="vvb", to="vvb", auto="event:Verification report issued", src=["std5"]),
        s("verreq", "Request verification review", "طلب مراجعة التحقق", "Send the monitoring and verification reports with the Issuance Representation.", docs=["mr", "ver", "iss_rep", "nprt"], to="registry",
          fee="USD 5,000 (half is prepaid issuance levy)", auto="event:Registry review passed", src=["ri", "fees"]),
    ]),
    dict(key="issuance", name="Issuance", name_ar="الإصدار", summary="Credits are issued, minus the buffer share.", summary_ar="تُصدر الأرصدة بعد خصم حصة الاحتياطي.", steps=[
        s("loa", "Article 6 authorisation (optional)", "تفويض المادة 6 (اختياري)", "Only for credits sold for national targets or CORSIA. The UAE lists mangrove restoration among activities it would consider. The procedure is not published: contact MOCCAE.",
          docs=["loa"], to="moccae", fee="Article 6 label: USD 0.05 a credit", src=["host", "nrcc"]),
        s("issue", "Request issuance", "طلب الإصدار", "Request all or part of the verified credits. The buffer share is set by the risk report.", to="registry", fee="USD 0.23 a credit", auto="event:Credits issued", src=["ri", "fees"]),
    ]),
    dict(key="sale", name="Sale and retirement", name_ar="البيع والإلغاء", summary="Sell the credits; the buyer retires them.", summary_ar="بيع الأرصدة ثم إلغاؤها من قبل المشتري.", steps=[
        s("erpa", "Sign a sale agreement", "توقيع اتفاقية البيع", "An emission reduction purchase agreement sets volume, price and delivery.", docs=["erpa"], to="buyer", src=["nrcc"]),
        s("transfer", "Transfer to the buyer", "النقل إلى المشتري", "Move the credits to the buyer's registry account.", to="buyer", fee="USD 0.02 a credit", auto="event:Credits sold", src=["fees"]),
        s("retire", "Retire", "الإلغاء", "Retired credits are used up and name who claimed them.", to="buyer", fee="USD 0.02 a credit", auto="event:Credits retired", src=["fees"]),
    ]),
    dict(key="renewal", name="Renewal", name_ar="التجديد", summary="Verify at least every 5 years; renew the crediting period.", summary_ar="التحقق كل 5 سنوات على الأقل وتجديد فترة الاعتماد.", steps=[
        s("again", "Next verification", "التحقق التالي", "At least every 5 years, with a different auditor from the second verification on.", to="vvb", src=["std5"]),
        s("renew", "Renew the crediting period", "تجديد فترة الاعتماد", "Within 2 years of the period ending: latest rules, a reassessed baseline and a new validation.", to="registry", src=["std5"]),
    ]),
]
STEPS = {x["key"]: x for st in STAGES for x in st["steps"]}
for st in STAGES:
    for x in st["steps"]:
        x["stage"] = st["key"]


def board(project):
    """The project's own board: the standard stages and steps, plus stages and steps the user added, in the user's order.
    project.board = {stages: [{key, name}], steps: [{key, stage, name, what, to}], order: [stage keys], step_order: {stage: [step keys]}}"""
    cfg = project.get("board") or {}
    stages = [dict(st, steps=list(st["steps"]), custom=False) for st in STAGES]
    stages += [dict(key=x["key"], name=x.get("name") or "New stage", name_ar=x.get("name") or "", summary=x.get("summary") or "", summary_ar="", steps=[], custom=True)
               for x in cfg.get("stages") or [] if x.get("key")]
    by = {st["key"]: st for st in stages}
    for x in cfg.get("steps") or []:
        if x.get("key") and x.get("stage") in by:
            by[x["stage"]]["steps"].append(dict(key=x["key"], name=x.get("name") or "New step", name_ar=x.get("name") or "", what=x.get("what") or "",
                                                 what_ar="", do=None, docs=[], to=x.get("to"), by="proponent", duration=None, fee=None, exit=None, src=[], auto=None, custom=True))
    rank = {k: i for i, k in enumerate(cfg.get("order") or [])}
    first = {st["key"]: i for i, st in enumerate(stages)}       # unlisted stages keep their standard place, after the listed ones
    stages.sort(key=lambda st: rank.get(st["key"], len(rank) + first[st["key"]]))
    for st in stages:
        so = {k: i for i, k in enumerate((cfg.get("step_order") or {}).get(st["key"]) or [])}
        pos = {x["key"]: i for i, x in enumerate(st["steps"])}
        st["steps"].sort(key=lambda x: so.get(x["key"], len(so) + pos[x["key"]]))
    return stages


def view(project, plots, events, missing, blockers):
    """Status of every step: the user's own setting wins; otherwise what the project data shows."""
    saved = project.get("workflow") or {}
    docs = project.get("docs") or {}
    c = project.get("carbon") or {}
    done_events = {e.get("step") for e in events}
    reg = c.get("already_registered") is True
    stages = board(project)
    order = [x["key"] for st in stages for x in st["steps"]]
    every = {x["key"]: x for st in stages for x in st["steps"]}
    out = {}
    for key in order:
        x = every[key]
        a, why = None, None
        rule = x.get("auto") or ""
        if rule == "screen" and plots:
            n = sum(1 for p in plots if p.get("assessment_status") == "done")
            a, why = ("done", f"{n} of {len(plots)} plots checked") if n else ("doing", "plots drawn, not checked yet")
        elif rule == "method" and c.get("methodology"):
            a, why = "done", f"methodology {c['methodology']} chosen"
        elif rule == "eligible":
            if blockers:
                a, why = "doing", f"{blockers} answer{'s' if blockers > 1 else ''} block registration"
            elif missing is not None and missing == 0:
                a, why = "done", "every question answered"
            elif project.get("answers"):
                a, why = "doing", f"{missing} answers still missing"
        elif rule == "kml" and plots:
            a, why = "done", "boundary file ready to download"
        elif rule.startswith("doc:"):
            st = (docs.get(rule[4:]) or {}).get("status")
            if st in ("reviewed", "sent"):
                a, why = "done", f"draft {st}"
            elif st == "draft":
                a, why = "doing", "draft generated, not reviewed"
        elif rule.startswith("event:") and rule[6:] in done_events:
            a, why = "done", "recorded in the credit record"
        mine = saved.get(key)
        out[key] = dict(status=(mine or {}).get("status") or a or "todo", auto=None if mine else why, manual=bool(mine), date=(mine or {}).get("date"))
    if reg:   # came in already registered: every standard step up to registration is behind it
        std = [x["key"] for st in STAGES for x in st["steps"]]
        for key in std[:std.index("registered") + 1]:
            if not out[key]["manual"]:
                out[key].update(status="done", auto="project already registered")
    # Current stage: the first, in the user's order, with a step still open
    idx = next((i for i, st in enumerate(stages) if any(out[x["key"]]["status"] not in ("done", "na") for x in st["steps"])), len(stages) - 1)
    nxt = next((x for x in stages[idx]["steps"] if out[x["key"]]["status"] not in ("done", "na")), None)
    return dict(steps=out, current=stages[idx]["key"], stage_index=idx, board=stages,
                next=dict(step=dict(key=nxt["key"], name=nxt["name"], name_ar=nxt["name_ar"], to=nxt["to"])) if nxt else None)


def missing_answers(project, plots):
    """Number of questionnaire fields still empty or 'Don't know yet'."""
    f = carbon.merged(project.get("answers") or {}, plots)
    n = 0
    for q in carbon.QUESTIONS:
        for fld in q["fields"]:
            if f.get(q["id"], {}).get(fld["key"]) in (None, "", carbon.DK):
                n += 1
    return n
