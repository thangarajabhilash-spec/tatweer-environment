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
  "Organisation": "الجهة",
  "Add a field": "أضف حقلاً", "Add a role": "أضف دوراً", "Add a stage": "أضف مرحلة", "Add site data": "أضف بيانات الموقع", "Add site data from walks": "أضف بيانات الموقع من الجولات", "Add stage": "إضافة مرحلة", "Add step": "إضافة خطوة", "Add their contact under People": "أضف جهة الاتصال في صفحة الأشخاص", "Change stages and steps": "تعديل المراحل والخطوات", "Check the plot outlines on the map": "راجع حدود القطع على الخريطة", "Choose it in the eligibility questionnaire": "اخترها في استبيان الأهلية", "Date collected": "تاريخ الجمع", "Delete stage": "حذف المرحلة", "Do it in Tidewise": "نفّذها في Tidewise", "Done changing": "انتهيت من التعديل", "Down": "لأسفل", "Download the boundary file (KML)": "نزّل ملف الحدود (KML)", "Draw a plot first.": "ارسم قطعة أولاً.", "Draw and check plots on the map": "ارسم القطع وافحصها على الخريطة", "Draw new planting on the map": "ارسم الزراعة الجديدة على الخريطة", "Draw plots to make a map from your site data.": "ارسم القطع لإنشاء خريطة من بيانات موقعك.", "Edit": "تعديل", "Every stage a project passes through, from first idea to retired credits. Open a card to see what it needs, the documents, fees, who acts, and where to do it in Tidewise.": "كل مرحلة يمر بها المشروع، من الفكرة الأولى إلى إلغاء الأرصدة. افتح بطاقة لترى ما تحتاجه والوثائق والرسوم ومن يتولاها وأين تنفذها في Tidewise.", "Field added.": "تمت إضافة الحقل.", "Field name": "اسم الحقل", "From your site data": "من بيانات موقعك", "Give the people in this role another role first.": "أعطِ الأشخاص في هذا الدور دوراً آخر أولاً.", "Image added.": "تمت إضافة الصورة.", "Move down": "انقل لأسفل", "Move left": "انقل لليسار", "Move right": "انقل لليمين", "Move up": "انقل لأعلى", "Move stages and steps into the order you work in, and add your own. Standard steps can be marked Not needed but not deleted, so the registry path stays complete.": "رتّب المراحل والخطوات حسب طريقة عملك، وأضف ما يخصك. يمكن وسم الخطوات القياسية بأنها غير مطلوبة لكن لا يمكن حذفها، كي يبقى مسار التسجيل كاملاً.", "Move the standard steps out first.": "انقل الخطوات القياسية خارجها أولاً.", "Name the grievance contact in the stakeholder plan": "حدد مسؤول الشكاوى في خطة أصحاب المصلحة", "New step": "خطوة جديدة", "New step in": "خطوة جديدة في", "No one": "لا أحد", "Note": "ملاحظة", "Nothing recorded yet.": "لم يُسجَّل شيء بعد.", "Ongoing measurements from site walks, tied to each plot. Name your own fields, such as survival count, salinity or crab burrows. The field app asks for the same fields on site, and the Monitoring Report lists them.": "قياسات مستمرة من جولات الموقع، مرتبطة بكل قطعة. سمِّ حقولك بنفسك، مثل عدد الشتلات الحية أو الملوحة أو جحور السرطانات. يطلب التطبيق الميداني الحقول نفسها في الموقع، ويدرجها تقرير الرصد.", "Open the eligibility questionnaire": "افتح استبيان الأهلية", "Open the field app for site walks": "افتح التطبيق الميداني لجولات الموقع", "Other (type your own)": "أخرى (اكتبها بنفسك)", "Put the roles in the order you deal with them, and add your own, such as a nursery supplier or a drone survey firm. Your own roles can be chosen for people and for your own workflow steps.": "رتّب الأدوار حسب ترتيب تعاملك معها، وأضف أدوارك الخاصة مثل مورّد المشاتل أو شركة المسح بالطائرات المسيّرة. يمكن اختيار أدوارك للأشخاص ولخطوات مسار العمل الخاصة بك.", "Record each meeting in the stakeholder plan": "سجّل كل اجتماع في خطة أصحاب المصلحة", "Role added.": "تمت إضافة الدور.", "Role name": "اسم الدور", "Roles": "الأدوار", "Save site data": "احفظ بيانات الموقع", "Save step": "احفظ الخطوة", "See the site check results": "اطلع على نتائج فحص الموقع", "See the site risks": "اطلع على مخاطر الموقع", "See the totals on Credits": "اطلع على المجاميع في صفحة الأرصدة", "Site data": "بيانات الموقع", "Site data saved.": "تم حفظ بيانات الموقع.", "Stage name": "اسم المرحلة", "Take out": "إزالة",
  "Proof for this document": "إثباتات هذه الوثيقة",
  "Questions": "الأسئلة", "Document": "الوثيقة", "View": "العرض", "Used": "مستخدم", "times in this document": "مرات في هذه الوثيقة", "Shared with the other documents that ask for it": "مشترك مع الوثائق الأخرى التي تطلبه", "Introduction": "المقدمة",
  "questions answered. Each answer fills every place it appears, in this document and the others.": "سؤالاً تمت الإجابة عنه. كل إجابة تملأ كل موضع تظهر فيه، في هذه الوثيقة وغيرها.",
  "Every value in this document comes from your project data and the eligibility questions. Switch to Document to edit the wording.": "كل القيم في هذه الوثيقة مأخوذة من بيانات مشروعك وأسئلة الأهلية. انتقل إلى الوثيقة لتعديل الصياغة.",
  "proof files": "ملفات إثبات", "Proof": "إثبات", "Proof for": "إثبات لـ", "Close": "إغلاق", "For": "لـ",
  "Attach evidence to the field it supports with the Proof button beside it, or to the whole document below. Every file goes into the project record with a date and a SHA-256 fingerprint.": "أرفق الدليل بالحقل الذي يدعمه عبر زر الإثبات بجانبه، أو بالوثيقة كاملة أدناه. يُضاف كل ملف إلى سجل المشروع مع التاريخ وبصمة SHA-256.",
  "Attach the evidence behind this document as you write it: permits, rights letters, consultation minutes, lab results. Each file goes into the project record with a date and a SHA-256 fingerprint.": "أرفق الأدلة التي تستند إليها هذه الوثيقة أثناء كتابتها: التصاريح، خطابات الحقوق، محاضر التشاور، نتائج المختبر. يُضاف كل ملف إلى سجل المشروع مع التاريخ وبصمة SHA-256.",
  "Attach": "إرفاق",
  "Attach proof": "إرفاق إثبات",
  "Nothing attached yet.": "لا توجد مرفقات بعد.",
  "Attached, and added to the project record.": "تم الإرفاق والإضافة إلى سجل المشروع.",
  "Files up to 1 MB. Compress it or split it.": "الملفات حتى 1 ميغابايت. اضغط الملف أو قسّمه.", "Project record": "سجل المشروع", "Proof file": "ملف إثبات", "What it is": "ما هو", "Supports": "يدعم", "The whole project": "المشروع كله", "e.g. Signed by the landholder on 3 Dec": "مثال: وقّعه مالك الأرض في 3 ديسمبر", "Add to the record": "أضف إلى السجل", "Loading": "جارٍ التحميل", "Nothing recorded yet. Save a version from any draft, or add a proof file above.": "لا يوجد شيء في السجل بعد. احفظ نسخة من أي مسودة، أو أضف ملف إثبات أعلاه.", "Record": "السجل", "Size": "الحجم", "Fingerprint (SHA-256)": "البصمة (SHA-256)", "Version": "النسخة", "Withdrawn": "مسحوب", "Withdraw": "سحب", "Why is it withdrawn?": "لماذا سُحب؟", "Files must be under about 1 MB. Compress it, or split it into parts.": "يجب أن يكون الملف أقل من 1 ميغابايت تقريباً. اضغطه أو قسّمه.", "Added to the record.": "أضيف إلى السجل.", "Save a version": "احفظ نسخة", "Saved as version": "حُفظت كنسخة", "It is in the project record on the Documents tab.": "تجدها في سجل المشروع في تبويب الوثائق.", "Saved when marked as reviewed": "حُفظت عند تعليمها كمُراجَعة", "Marked as reviewed, and a version saved to the project record.": "عُلّمت كمُراجَعة، وحُفظت نسخة في سجل المشروع.", "Saved versions of each draft and the proof behind them, in one place for the auditor. Every file gets a date and a SHA-256 fingerprint, so anyone can check later that it is the file recorded here. Nothing is deleted: a record can only be withdrawn, with a reason.": "نسخ محفوظة من كل مسودة والإثباتات التي تستند إليها، في مكان واحد للمدقق. لكل ملف تاريخ وبصمة SHA-256، ليتمكن أي شخص لاحقاً من التحقق أنه الملف المسجل هنا. لا يُحذف شيء: يمكن فقط سحب السجل مع ذكر السبب.", "Land or carbon rights": "حقوق الأرض أو الكربون", "Permit or licence": "تصريح أو ترخيص", "Consultation record": "سجل التشاور", "Field data or survey": "بيانات ميدانية أو مسح", "Lab results": "نتائج المختبر", "Photos": "صور", "Correspondence": "مراسلات", "Contract or agreement": "عقد أو اتفاقية", "Other": "أخرى", "Draft version": "نسخة مسودة", "Preview": "معاينة", "As it will print and download. Fields still to complete show as [To complete].": "كما ستُطبع وتُنزَّل. الحقول التي لم تُكمل تظهر كـ [للإكمال].", "stored, not for credits": "مخزّن، ليس للأرصدة", "That image could not be read.": "تعذرت قراءة الصورة.", "Type your own": "اكتب بنفسك", "Unit": "الوحدة", "Up": "لأعلى", "Use the map from your site data": "استخدم الخريطة من بيانات موقعك", "What it involves": "ما تتضمنه", "What they do": "ما يقومون به", "Who it goes to": "لمن تذهب", "Yours": "خاصتك", "e.g. Nursery set-up": "مثال: إنشاء المشتل", "e.g. ppt": "مثال: جزء في الألف", "from": "من", "Upload a map": "ارفع خريطة", "Upload images": "ارفع صوراً", "Value": "القيمة", "Open the field app": "افتح التطبيق الميداني", "Editable text": "نص قابل للتعديل", "Your row": "صفك", "Add a row": "أضف صفاً", "Underlined text": "النص المسطّر", "Highlighted fields": "الحقول المظللة",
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
const stageOf = (k, p) => (p?.workflow_view?.board || META.workflow).find(s => s.key === k);
const roleOf = k => allRoles(CUR_P).find(x => x.key === k);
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
    ${ps.map(p => { const w = p.workflow_view, st = stageOf(w.current, p), nx = w.next?.step, lv = order.find(l => p.plots.some(x => x.risk.level === l)), to = `#/credits/${p.id}`;
      return `<tr class="click" onclick="location.hash='${to}'"><td><a href="${to}">${esc(p.name)}</a><span class="sub">${esc(p.region || "")}</span></td>
        <td>${esc(pick(typeOf(p), "short"))}</td><td class="num">${p.plots.length}</td><td class="num">${fmt(p.area_ha, 1)} ha</td>
        <td>${lv ? chip(lv) : '<span class="hint">–</span>'}</td>
        <td>${st ? esc(pick(st, "name")) : "–"}<span class="sub">${t("Stage")} ${w.stage_index + 1} / ${w.board.length}</span></td>
        <td>${nx ? esc(pick(nx, "name")) : t("All done")}</td>
        <td class="num">${p.estimate.tco2e == null ? "–" : tonnes(p.estimate.tco2e)}${p.carbon?.intent === "yes" ? "" : `<span class="sub">${t("stored, not for credits")}</span>`}</td></tr>`; }).join("")}</tbody></table>`);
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
        <div><label for="np-region">${t("Region")}</label>${otherSelect("np-region", ["Abu Dhabi", "Dubai", "Umm Al Quwain", "Ras Al Khaimah", "India"], "Abu Dhabi")}</div></div>
      <label for="np-meth">${t("Methodology")}</label><select id="np-meth">${META.methodologies.filter(m => !m.id.endsWith("3.0")).map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join("")}</select>
      <label for="np-notes">${t("Notes")}</label><textarea id="np-notes"></textarea>
      <label class="check"><input type="checkbox" id="np-carbon" checked> ${t("For carbon offsets")}</label>
      <p class="err" id="np-err"></p><div class="actions"><button>${t("Create project")}</button><a class="btn ghost" href="#/new">${t("Back")}</a></div></form>`);
  $("#np-name").focus(); wireOther();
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
    ${siteData(p)}
    <h2 class="after">${t("Indicative carbon estimate")}</h2>${est.html}`;
  return { html, wire: () => { est.wire(); wireSiteData(p, ctx); if (location.hash.endsWith("#site-data")) requestAnimationFrame(() => $("#site-data")?.scrollIntoView({ block: "start" })); } };
}

/* ---------- Site data: measurements from site walks, with fields the project names itself ---------- */
function siteData(p) {
  const F = p.log_fields || [], log = p.site_log || [], names = [...new Set([...F.map(f => f.name), ...log.flatMap(e => Object.keys(e.values))])];
  const unit = n => F.find(f => f.name === n)?.unit;
  return `<section class="step-intro after" id="site-data"><div><h2>${t("Site data")}</h2><p class="hint">${t("Ongoing measurements from site walks, tied to each plot. Name your own fields, such as survival count, salinity or crab burrows. The field app asks for the same fields on site, and the Monitoring Report lists them.")}</p></div></section>
    ${log.length ? `<table><thead><tr><th>${t("Date")}</th><th>${t("Plot")}</th>${names.map(n => `<th>${esc(n)}${unit(n) ? ` (${esc(unit(n))})` : ""}</th>`).join("")}<th>${t("Note")}</th><th></th></tr></thead><tbody>
      ${log.map(e => `<tr><td>${fmtDate(e.date)}</td><td><a href="#/projects/${p.id}/plots/${e.plot_id}">${esc(e.plot)}</a></td>${names.map(n => `<td>${esc(e.values[n] ?? "–")}</td>`).join("")}<td>${esc(e.note || "")}${e.walker ? `<span class="hint">${esc(e.walker)}</span>` : ""}</td>
        <td><button class="link" data-dellog="${e.plot_id}:${e.id}">${t("Remove")}</button></td></tr>`).join("")}</tbody></table>` : `<p class="hint">${t("Nothing recorded yet.")}</p>`}
    ${p.plots.length ? `<form class="addrow" id="sd"><h3>${t("Add site data")}</h3>
      <div class="addgrid two"><div><label for="sd-plot">${t("Plot")}</label><select id="sd-plot">${p.plots.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select></div>
        <div><label for="sd-date">${t("Date collected")}</label><input id="sd-date" type="date" max="${today()}" value="${today()}"></div></div>
      ${F.length ? `<div class="addgrid">${F.map((f, i) => `<div><label for="sd-f${i}">${esc(f.name)}${f.unit ? ` (${esc(f.unit)})` : ""}</label><input id="sd-f${i}" data-sdf="${esc(f.name)}"></div>`).join("")}</div>` : ""}
      <div class="addgrid" id="sd-new"></div>
      <p><button type="button" class="ghost small" id="sd-addf">${t("Add a field")}</button></p>
      <label for="sd-note">${t("Note")}</label><input id="sd-note">
      <p class="err" id="sd-err"></p><div class="actions"><button>${t("Save site data")}</button><a class="btn ghost" href="/field/" target="_blank" rel="noopener">${t("Open the field app")}</a></div></form>` : `<p class="hint">${t("Draw a plot first.")}</p>`}`;
}
function wireSiteData(p, ctx) {
  const f = $("#sd"); if (!f) return;
  let n = 0;
  $("#sd-addf").onclick = () => { const i = n++, row = document.createElement("div"); row.className = "newfield";
    row.innerHTML = `<div><label for="sd-nn${i}">${t("Field name")}</label><input id="sd-nn${i}" data-nn></div><div><label for="sd-nu${i}">${t("Unit")}</label><input id="sd-nu${i}" data-nu placeholder="${t("e.g. ppt")}"></div><div><label for="sd-nv${i}">${t("Value")}</label><input id="sd-nv${i}" data-nv></div>`;
    $("#sd-new").append(row); $("input", row).focus(); };
  f.onsubmit = async e => {
    e.preventDefault();
    const values = {}, new_fields = [];
    $$("[data-sdf]", f).forEach(i => { if (i.value.trim()) values[i.dataset.sdf] = i.value.trim(); });
    $$(".newfield", f).forEach(r => { const name = $("[data-nn]", r).value.trim(), v = $("[data-nv]", r).value.trim(); if (!name) return; new_fields.push({ name, unit: $("[data-nu]", r).value.trim() }); if (v) values[name] = v; });
    try {
      if (!Object.keys(values).length && new_fields.length) { await ctx.patch({ log_fields: [...(p.log_fields || []), ...new_fields] }); toast(t("Field added.")); return ctx.again(); }
      await api(`plots/${$("#sd-plot").value}/log`, { method: "POST", body: { date: $("#sd-date").value, values, new_fields, note: $("#sd-note").value } });
      toast(t("Site data saved.")); ctx.again();
    } catch (err) { $("#sd-err").textContent = err.message; }
  };
  $$("[data-dellog]").forEach(b => b.onclick = async () => { const [pl, id] = b.dataset.dellog.split(":"); await api(`plots/${pl}/log/${id}`, { method: "DELETE" }); ctx.again(); });
}

/* ---------- 3 Documents: one row per document; each opens its own screen ---------- */
function documentsTab(p, ctx) {
  CUR_P = p;
  const order = k => META.workflow.findIndex(s => s.key === k);
  const docs = META.docs.filter(d => d.generator).sort((a, b) => order(a.stage) - order(b.stage));
  const left = META.questions.flatMap(q => q.fields.map(f => [q, f])).filter(([q, f]) => [undefined, null, "", "Don't know yet"].includes(p.answers?.[q.id]?.fields?.[f.key] ?? p.suggested?.[q.id]?.[f.key])).length;
  const html = `<section class="step-intro"><div><h2>${t("Documents")}</h2><p class="hint">${t("Start with the eligibility questions: every draft is filled in from them and from your plots. Each draft follows the official template named under it, and has its own screen to complete and review it.")}</p></div></section>
    <ul class="docs">
      <li><div><a class="doclink" href="#/credits/${p.id}/docs/eligibility">${t("Eligibility questionnaire")}</a><span class="hint">${t("Feeds every draft below")}</span></div>
        <span class="hint num">${left ? `${left} ${t("answers missing")}` : t("All answered")}</span><span class="chip ${left ? "watch" : "ok"}">${left ? t("In progress") : t("Done")}</span></li>
      ${docs.map(d => `<li data-row="${d.key}"><div><a class="doclink" href="#/credits/${p.id}/docs/${d.key}">${esc(pick(d, "name"))}</a><span class="hint">${esc(d.template)}</span>
        <span class="hint">${t("Stage")}: ${esc(pick(stageOf(d.stage), "name"))}${d.to ? ` · ${t("Goes to")} ${esc(pick(roleOf(d.to), "name"))}` : ""}</span></div>
        <span class="hint num" data-open="${d.key}"></span><span class="chip none" data-st="${d.key}">${t(DOC_STATE[(p.docs || {})[d.key]?.status || "none"])}</span></li>`).join("")}</ul>
    ${recordsSection(p, docs)}`;
  const wire = async () => {
    wireRecords(p, docs);
    const rows = await api(`projects/${p.id}/docs`);
    rows.forEach(r => {
      const o = $(`[data-open="${r.key}"]`), c = $(`[data-st="${r.key}"]`);
      if (o) o.textContent = r.open ? `${r.open} ${t("of")} ${r.total} ${t("fields to complete")}` : t("Every field filled");
      if (c) c.className = `chip ${r.status === "reviewed" || r.status === "sent" ? "ok" : r.status === "draft" ? "watch" : "none"}`;
    });
  };
  return { html, wire };
}

/* ---------- The project record: saved draft versions and proof files, for audit ---------- */
const PROOF_KINDS = ["Land or carbon rights", "Permit or licence", "Consultation record", "Field data or survey", "Lab results", "Photos", "Correspondence", "Contract or agreement", "Other"];
const kb = n => n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`;
/* Proof for one field or question: a small button that shows how many files back it, and opens a box to see and attach them */
const PROOF_ACCEPT = ".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png,.kml,.geojson,.md";
const CLIP = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`;
const proofBtn = (ref, label) => `<button type="button" class="proofbtn" data-proof="${esc(ref)}" data-plabel="${esc(label)}" title="${t("Attach proof")}" aria-label="${t("Attach proof")}: ${esc(label)}">${CLIP}<span class="n"></span></button>`;
function wireProofs(p, doc, after) {
  let by = {};
  const paint = async () => {
    const rows = (await api(`projects/${p.id}/records`)).filter(r => r.kind === "proof" && !r.withdrawn);
    by = {}; rows.forEach(r => { if (r.ref) (by[r.ref] ||= []).push(r); });
    $$("[data-proof]").forEach(b => { const n = (by[b.dataset.proof] || []).length; $(".n", b).textContent = n || ""; b.title = n ? `${n} ${t("proof files")}` : t("Attach proof"); b.classList.toggle("has", !!n); });
    if (after) after(rows);
  };
  paint();
  $$("[data-proof]").forEach(b => b.onclick = e => {
    e.preventDefault();
    const open = document.querySelector(".proofpop"), same = open && open.dataset.for === b.dataset.proof;
    open?.remove();
    if (same) return;
    const ref = b.dataset.proof, label = b.dataset.plabel, list = by[ref] || [];
    const pop = document.createElement("div");
    pop.className = "proofpop"; pop.dataset.for = ref;
    pop.innerHTML = `<p class="hint">${t("Proof for")}: <b>${esc(label)}</b></p>
      ${list.length ? `<ul class="proofs">${list.map(r => `<li><a href="/api/records/${r.id}" download>${esc(r.name)}</a><span class="hint">${esc(t(r.category))} · ${esc(r.date)} · ${kb(r.size)}</span></li>`).join("")}</ul>` : ""}
      <form class="pp-form"><input type="file" required accept="${PROOF_ACCEPT}" aria-label="${t("Proof file")}">${otherSelect("pp-cat", PROOF_KINDS, "Other")}
        <button>${t("Attach")}</button><button type="button" class="ghost" data-ppclose>${t("Close")}</button></form>`;
    b.insertAdjacentElement("afterend", pop);
    wireOther(pop);
    pop.querySelector("[data-ppclose]").onclick = () => pop.remove();
    pop.querySelector("form").onsubmit = async ev => {
      ev.preventDefault();
      const file = pop.querySelector("input[type=file]").files[0];
      if (!file) return;
      if (file.size > 1_000_000) { toast(t("Files up to 1 MB. Compress it or split it.")); return; }
      const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
      try {
        await api(`projects/${p.id}/records`, { method: "POST", body: { kind: "proof", name: file.name, data, category: pop.querySelector("#pp-cat").value, doc, ref, ref_label: label } });
        pop.remove(); toast(t("Attached, and added to the project record.")); paint();
      } catch (err) { toast(err.message); }
    };
  });
}

function recordsSection(p, docs) {
  return `<section class="records" id="records"><h2>${t("Project record")}</h2>
    <p class="hint">${t("Saved versions of each draft and the proof behind them, in one place for the auditor. Every file gets a date and a SHA-256 fingerprint, so anyone can check later that it is the file recorded here. Nothing is deleted: a record can only be withdrawn, with a reason.")}</p>
    <form id="rec-up" class="addgrid rec-form">
      <div><label for="rec-file">${t("Proof file")}</label><input id="rec-file" type="file" required accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png,.kml,.geojson,.md"></div>
      <div><label for="rec-cat">${t("What it is")}</label>${otherSelect("rec-cat", PROOF_KINDS, "Other")}</div>
      <div><label for="rec-doc">${t("Supports")}</label><select id="rec-doc"><option value="">${t("The whole project")}</option>${docs.map(d => `<option value="${d.key}">${esc(pick(d, "name"))}</option>`).join("")}</select></div>
      <div class="wide"><label for="rec-note">${t("Note")}</label><input id="rec-note" maxlength="500" placeholder="${t("e.g. Signed by the landholder on 3 Dec")}"></div>
      <button>${t("Add to the record")}</button></form>
    <div id="rec-list"><p class="hint">${t("Loading")}</p></div></section>`;
}
async function wireRecords(p, docs) {
  wireOther($("#rec-up"));
  const name = k => !k ? t("The whole project") : k === "eligibility" ? t("Eligibility questionnaire") : pick(docs.find(d => d.key === k) || { name: k }, "name");
  const draw = async () => {
    const rows = await api(`projects/${p.id}/records`);
    $("#rec-list").innerHTML = !rows.length ? `<p class="hint">${t("Nothing recorded yet. Save a version from any draft, or add a proof file above.")}</p>` : `
      <table><thead><tr><th>${t("Date")}</th><th>${t("Record")}</th><th>${t("What it is")}</th><th>${t("Supports")}</th><th class="num">${t("Size")}</th><th>${t("Fingerprint (SHA-256)")}</th><th></th></tr></thead><tbody>
      ${rows.map(r => `<tr class="${r.withdrawn ? "left-out" : ""}"><td>${fmtDate(r.date)}</td>
        <td><a href="/api/records/${r.id}" download>${esc(r.name)}</a>${r.kind === "version" ? `<span class="sub">${t("Version")} ${r.version} · ${r.open_fields} ${t("of")} ${r.total_fields} ${t("fields to complete")} · ${t(DOC_STATE[r.status] || r.status)}</span>` : ""}
          ${r.note ? `<span class="sub">${esc(r.note)}</span>` : ""}${r.withdrawn ? `<span class="sub">${t("Withdrawn")} ${fmtDate(r.withdrawn_on)}${r.withdrawn_why ? `: ${esc(r.withdrawn_why)}` : ""}</span>` : ""}</td>
        <td>${esc(t(r.category))}</td><td>${esc(name(r.doc))}${r.ref_label ? `<span class="hint"> · ${esc(r.ref_label)}</span>` : ""}</td><td class="num">${kb(r.size)}</td>
        <td><code title="${r.sha256}">${r.sha256.slice(0, 12)}…</code></td>
        <td>${r.withdrawn ? "" : `<button class="link" data-wd="${r.id}">${t("Withdraw")}</button>`}</td></tr>`).join("")}</tbody></table>`;
    $$("[data-wd]").forEach(b => b.onclick = async () => {
      const row = b.closest("tr"), f = document.createElement("form");
      f.className = "inline-why"; f.innerHTML = `<input required maxlength="300" placeholder="${t("Why is it withdrawn?")}" aria-label="${t("Why is it withdrawn?")}"><button>${t("Withdraw")}</button>`;
      b.replaceWith(f); f.querySelector("input").focus();
      f.onsubmit = async e => { e.preventDefault(); await api("records/" + b.dataset.wd, { method: "PATCH", body: { withdrawn: true, why: f.querySelector("input").value } }); draw(); };
    });
  };
  $("#rec-up").onsubmit = async e => {
    e.preventDefault();
    const file = $("#rec-file").files[0];
    if (!file) return;
    if (file.size > 1_000_000) return toast(t("Files must be under about 1 MB. Compress it, or split it into parts."));
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
    try {
      await api(`projects/${p.id}/records`, { method: "POST", body: { kind: "proof", name: file.name, data, category: $("#rec-cat").value, doc: $("#rec-doc").value, note: $("#rec-note").value } });
      $("#rec-up").reset(); toast(t("Added to the record.")); draw();
    } catch (err) { toast(err.message); }
  };
  draw();
}

/* ---------- Images in a document: uploads, or for a map the outlines from the site data ---------- */
const imgList = (p, doc, k) => { try { return JSON.parse(p.doc_inputs?.[doc]?.["img-" + k] || "[]"); } catch { return []; } };
function imgSlot(p, doc, k, kind, caption) {
  const items = imgList(p, doc, k), src = x => x.site ? `/api/projects/${p.id}/map.svg` : `/api/attachments/${x.id}`;
  return `<div class="imgslot" data-img="${k}"><p class="hint">${esc(caption)}</p>
    ${items.length ? `<div class="thumbs">${items.map((x, i) => `<figure><img src="${src(x)}" alt="${esc(x.caption || caption)}"><figcaption>${x.site ? t("From your site data") : esc(x.name || "")}</figcaption><button type="button" class="link" data-imgdel="${k}" data-i="${i}">${t("Take out")}</button></figure>`).join("")}</div>` : ""}
    <div class="actions"><label class="btn ghost small">${t(kind === "map" ? "Upload a map" : "Upload images")}<input type="file" accept="image/jpeg,image/png" ${kind === "map" ? "" : "multiple"} hidden data-imgup="${k}"></label>
    ${kind === "map" ? (p.plots.length ? `<button type="button" class="ghost small" data-sitemap="${k}" ${items.some(x => x.site) ? "disabled" : ""}>${t("Use the map from your site data")}</button>` : `<span class="hint">${t("Draw plots to make a map from your site data.")}</span>`) : ""}</div></div>`;
}
/** Shrink a photo in the browser so it fits the store (a row holds 2 MB). */
const shrinkImage = file => new Promise((ok, no) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.82)); };
  img.onerror = () => no(new Error(t("That image could not be read.")));
  img.src = url;
});
function wireImages(p, doc, patch) {
  const save = async (k, items) => { await patch({ doc_inputs: { [doc]: { ["img-" + k]: items.length ? JSON.stringify(items) : "" } } }); repaint(() => viewDoc(p.id, doc)); };
  $$("[data-imgup]").forEach(inp => inp.onchange = async () => {
    const k = inp.dataset.imgup, items = imgList(p, doc, k);
    try {
      for (const f of inp.files) {
        const r = await api(`projects/${p.id}/attachments`, { method: "POST", body: { name: f.name, data: await shrinkImage(f) } });
        items.push({ id: r.id, name: r.name });
      }
      await save(k, items); toast(t("Image added."));
    } catch (e) { toast(e.message); }
  });
  $$("[data-sitemap]").forEach(b => b.onclick = () => save(b.dataset.sitemap, [...imgList(p, doc, b.dataset.sitemap), { site: true }]));
  $$("[data-imgdel]").forEach(b => b.onclick = () => { const items = imgList(p, doc, b.dataset.imgdel); items.splice(+b.dataset.i, 1); save(b.dataset.imgdel, items); });
}

/* ---------- One document: its own screen, laid out like the questionnaire ---------- */
async function viewDoc(id, key) {
  const p = await api("projects/" + id);
  CUR_P = p;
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
    .replace(/⟦g:([\w-]+):([\w-]*):([^:⟧]*)⟧/g, (_, k, sh, w) => { w = esc(dq(w)); return `<input class="gap" id="g-${k}" data-gap="${k}" data-share="${sh}" placeholder="${w}" aria-label="${w}" size="${Math.min(Math.max(w.length, 12), 60)}">${proofBtn(sh || `${key}:${k}`, dq(w))}`; })
    .replace(/⟦f:([\w-]+):([\w-]*):([^:⟧]*)(?::([^:⟧]*))?⟧/g, (_, k, sh, v, w) => { v = esc(dq(v)); w = dq(w || ""); return `<input class="gap filled" id="g-${k}" data-gap="${k}" data-share="${sh}" data-what="${esc(w)}" value="${v}" aria-label="${esc(w || v)}" size="${Math.min(Math.max(v.length, 12), 60)}">${proofBtn(sh || `${key}:${k}`, w || dq(v))}`; })
    .replace(/⟦h:([\w-]+):([\w-]*):([\w-]*):([^:⟧]*)(?::([^:⟧]*))?⟧/g, (_, k, sh, from, v, w) => { v = esc(dq(v)); w = dq(w || ""); const fd = docOf(from); return `<span class="inherited"><input class="gap filled" id="g-${k}" data-gap="${k}" data-share="${sh}" data-what="${esc(w)}" data-from="${esc(fd ? pick(fd, "name") : from)}" value="${v}" aria-label="${esc(w || v)}" size="${Math.min(Math.max(v.length, 12), 60)}"><a class="from" href="#/credits/${p.id}/docs/${from}">${t("from")} ${esc(fd ? pick(fd, "name") : from)}</a></span>${proofBtn(sh || `${key}:${k}`, w || dq(v))}`; })
    .replace(/<p>⟦img:([\w-]+):(\w+):([^:⟧]*)⟧<\/p>/g, (_, k, kind, cap) => imgSlot(p, key, k, kind, dq(cap)));
  const mailto = c => `mailto:${encodeURIComponent(c.email || "")}?subject=${encodeURIComponent(`${p.name}: ${d.name}`)}&body=${encodeURIComponent(`Dear ${c.name || ""},\n\nPlease find attached the ${d.name} for ${p.name}, for your review.\n\nKind regards`)}`;
  page(`${crumb}<p class="eyebrow">${esc(d.template)}${d.template_url ? ` · <a href="${d.template_url}" target="_blank" rel="noopener">${t("Official template")}</a>` : ""}</p>
    <div class="titlebar"><h1>${esc(pick(d, "name"))}</h1><span class="chip ${st === "reviewed" || st === "sent" ? "ok" : "watch"}">${t(DOC_STATE[st])}</span></div>
    <p class="hint doc-legend"><span class="ed-sample">${t("Underlined text")}</span> ${t("is suggested wording: click it to change it.")} <span class="gap-sample">${t("Highlighted fields")}</span> ${t("need your input. Values from your project data are fixed; change them in the project.")}</p>
    <div class="seg doc-mode" role="tablist" aria-label="${t("View")}"><button type="button" role="tab" data-mode="q">${t("Questions")}</button><button type="button" role="tab" data-mode="d">${t("Document")}</button></div>
    <div id="d-q" class="doc-q"></div>
    <div id="d-doc">
    <div class="doc-intro" lang="en" dir="ltr">${fields(mdToHtml(intro))}</div>
    ${LANG === "ar" ? `<p class="note">${t("Registry documents are written in English, as registries require.")}</p>` : ""}
    ${parts.map(sec => { const [h, ...rest] = sec.split("\n"); return `<section class="qs"><div class="qs-head"><h2 lang="en" dir="ltr">${esc(h.replace(/^## /, ""))}</h2></div>
      <div class="docsec" lang="en" dir="ltr">${fields(mdToHtml(rest.join("\n")))}</div></section>`; }).join("")}
    </div>
    <section class="qs records" id="d-proof"><div class="qs-head"><h2>${t("Proof for this document")}</h2></div><div>
      <p class="hint">${t("Attach evidence to the field it supports with the Proof button beside it, or to the whole document below. Every file goes into the project record with a date and a SHA-256 fingerprint.")}</p>
      <ul class="proofs" id="d-proofs"></ul>
      <form id="d-up" class="addgrid rec-form">
        <div><label for="d-file">${t("Proof file")}</label><input id="d-file" type="file" required accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png,.kml,.geojson,.md"></div>
        <div><label for="d-cat">${t("What it is")}</label>${otherSelect("d-cat", PROOF_KINDS, "Other")}</div>
        <div class="wide"><label for="d-note">${t("Note")}</label><input id="d-note" maxlength="500" placeholder="${t("e.g. Signed by the landholder on 3 Dec")}"></div>
        <button>${t("Attach")}</button></form></div></section>
    <div class="dock"><span id="d-left">${open ? `${open} ${t("of")} ${total} ${t("fields to complete")}` : t("Every field filled")}</span>
      ${to ? `<span class="hint">${t("Send to")} ${esc(pick(to, "name"))}: ${people.length ? people.map(c => `<a href="${mailto(c)}" data-sent>${esc(c.name || c.org || c.email)}</a>`).join(", ") : `<a href="#/credits/${p.id}/people">${t("add a contact")}</a>`}</span>` : ""}
      <a class="btn ghost" href="/api/projects/${p.id}/docs/${key}.md" download>${t("Download (Markdown)")}</a>
      <a class="btn ghost" href="#d-proof" id="d-attach">${t("Attach proof")}</a>
      <button class="ghost" id="d-save">${t("Save a version")}</button>
      <button class="ghost" id="d-preview">${t("Preview")}</button>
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
    const was = i.classList.contains("filled"), now = i.value.trim() !== "", sh = i.dataset.share;
    const prev = JSON.parse((p.doc_inputs?._shared || {})[sh] || "null");
    const shared = !sh ? {} : now ? { _shared: { [sh]: JSON.stringify({ v: i.value.trim(), doc: key }) } } : prev?.doc === key ? { _shared: { [sh]: "" } } : {};
    try {
      // A field common to several documents also sets the shared value, so the other documents fill in from this one
      await patch({ doc_inputs: { [key]: { [i.dataset.gap]: i.value.trim() }, ...shared } });
      if (shared._shared) { p.doc_inputs = p.doc_inputs || {}; p.doc_inputs._shared = { ...(p.doc_inputs._shared || {}), ...shared._shared }; }   // so a later change on this visit sees it
      const link = i.closest(".inherited")?.querySelector(".from"); if (link) link.hidden = true;
      i.classList.toggle("filled", now); left += was && !now ? 1 : !was && now ? -1 : 0;
      $("#d-left").textContent = left ? `${left} ${t("of")} ${total} ${t("fields to complete")}` : t("Every field filled");
    } catch (e) { toast(e.message); }
  });
  wireImages(p, key, patch);
  /* The finished document as it will print, from the same export, so what is previewed is what is sent. */
  const finished = async () => `<!doctype html><title>${esc(d.name)}: ${esc(p.name)}</title><style>body{font:15px/1.55 system-ui,sans-serif;max-width:780px;margin:40px auto;padding:0 20px;color:#17262a;background:#fff}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border-bottom:1px solid #cbd3cf;padding:7px 8px 7px 0;text-align:left;vertical-align:top}h1{font-size:26px;font-weight:500}h2{margin-top:28px;font-size:18px}h3{font-size:15px}img{max-width:100%;height:auto}figure{margin:16px 0}figcaption{font-size:13px;color:#50617a}@media print{body{margin:0}}</style>${mdToHtml(await (await fetch(`/api/projects/${p.id}/docs/${key}.md`)).text())}`;
  const printIt = async () => { const w = window.open("", "_blank"); w.document.write(await finished()); w.document.close();
    let done = false; const go = () => { if (!done) { done = true; w.print(); } };      // after images load, or after 2 s
    w.addEventListener("load", go); setTimeout(go, 2000); };
  $("#d-print").onclick = printIt;
  $("#d-preview").onclick = async () => {
    const dlg = document.createElement("dialog"); dlg.className = "doc preview";
    dlg.innerHTML = `<div class="pv-bar"><b>${t("Preview")}: ${esc(pick(d, "name") || d.name)}</b><span class="hint">${t("As it will print and download. Fields still to complete show as [To complete].")}</span>
      <button class="ghost" data-pv-print>${t("Print or save as PDF")}</button><button data-pv-close>${t("Close")}</button></div><iframe title="${t("Preview")}"></iframe>`;
    document.body.append(dlg);
    dlg.querySelector("iframe").srcdoc = await finished();
    dlg.querySelector("[data-pv-close]").onclick = () => dlg.close();
    dlg.querySelector("[data-pv-print]").onclick = () => dlg.querySelector("iframe").contentWindow.print();
    dlg.addEventListener("close", () => dlg.remove());
    dlg.showModal();
  };
  /* Questions view: every field the document needs, asked once. A field repeated in the document, or shared with
     other documents, is one question; answering it fills every place it appears. The answers drive the document's
     own fields, so saving and sharing work exactly as when typing in the document. */
  const qbox = $("#d-q"), docbox = $("#d-doc");
  const items = [], byId = new Map();
  $$("[data-gap]", docbox).forEach(inp => {
    const sh = inp.dataset.share, id = sh ? `s:${sh}` : `k:${inp.dataset.gap}`;
    if (byId.has(id)) { byId.get(id).inputs.push(inp); return; }
    const sec = inp.closest("section.qs")?.querySelector("h2")?.textContent.trim() || t("Introduction");
    let sub = "";
    $$(".docsec h3, .doc-intro h3", docbox).forEach(h => { if (h.compareDocumentPosition(inp) & Node.DOCUMENT_POSITION_FOLLOWING) sub = h.textContent.trim(); });
    if (!inp.closest("section.qs")) sub = "";
    // In a table, the row and column name the question; the field's own wording becomes the hint
    const what = inp.dataset.what || inp.getAttribute("placeholder") || inp.getAttribute("aria-label") || "";
    let title = what, hint = "";
    const td = inp.closest("td"), tr = inp.closest("tr");
    if (td && tr) {
      const col = [...tr.children].indexOf(td), head = tr.closest("table")?.querySelectorAll("th")[col]?.textContent.trim() || "";
      const row = col > 0 ? tr.children[0].textContent.trim() : "";
      if (row) { title = row + (head && !/^value$/i.test(head) ? `: ${head.toLowerCase()}` : ""); hint = what.toLowerCase() === head.toLowerCase() ? "" : what; }
    }
    const label = title;
    const it = { id, sh, key: inp.dataset.gap, label, what, sec, where: [sub, hint].filter(Boolean).join(" · "), from: inp.dataset.from || "", inputs: [inp] };
    byId.set(id, it); items.push(it);
  });
  const secs = [...new Set(items.map(i => i.sec))];
  const qrow = (it, i) => `<div class="dq ${it.inputs[0].value.trim() ? "done" : ""}" data-qi="${i}">
      <label for="dq-${i}"><span class="dq-label">${esc(it.label.charAt(0).toUpperCase() + it.label.slice(1))}</span>
        ${it.where ? `<span class="hint">${esc(it.where)}</span>` : ""}
        ${it.inputs.length > 1 ? `<span class="hint">${t("Used")} ${it.inputs.length} ${t("times in this document")}</span>` : ""}
        ${it.sh ? `<span class="hint">${it.from ? `${t("From")} ${esc(it.from)}. ` : ""}${t("Shared with the other documents that ask for it")}</span>` : ""}</label>
      <div class="dq-in"><input id="dq-${i}" class="gap ${it.inputs[0].value.trim() ? "filled" : ""}" value="${esc(it.inputs[0].value)}" placeholder="${esc(it.what || it.label)}">${proofBtn(it.sh || `${key}:${it.key}`, it.label)}</div></div>`;
  const answered = () => items.filter(it => it.inputs[0].value.trim()).length;
  qbox.innerHTML = items.length ? `<p class="hint dq-count" id="dq-count"></p>
    ${secs.map(sc => `<section class="qs"><div class="qs-head"><h2 lang="en" dir="ltr">${esc(sc)}</h2></div><div class="dq-list">
      ${items.map((it, i) => it.sec === sc ? qrow(it, i) : "").join("")}</div></section>`).join("")}`
    : `<p class="hint">${t("Every value in this document comes from your project data and the eligibility questions. Switch to Document to edit the wording.")}</p>`;
  const count = () => { const c = $("#dq-count"); if (c) c.textContent = `${answered()} ${t("of")} ${items.length} ${t("questions answered. Each answer fills every place it appears, in this document and the others.")}`; };
  count();
  $$("[data-qi]", qbox).forEach(row => {
    const it = items[+row.dataset.qi], q = $("input", row);
    q.onchange = () => {
      it.inputs.forEach(inp => { inp.value = q.value; inp.dispatchEvent(new Event("change")); });
      row.classList.toggle("done", !!q.value.trim()); q.classList.toggle("filled", !!q.value.trim()); count();
    };
  });
  const setMode = m => {
    localStorage.docMode = m;
    qbox.hidden = m !== "q"; docbox.hidden = m === "q";
    $$(".doc-mode [data-mode]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.mode === m)));
  };
  $$(".doc-mode [data-mode]").forEach(b => b.onclick = () => setMode(b.dataset.mode));
  setMode(localStorage.docMode === "d" ? "d" : "q");
  // typing in the document keeps the questions in step
  $$("[data-gap]", docbox).forEach(inp => inp.addEventListener("change", () => {
    const i = items.findIndex(it => it.inputs.includes(inp)), q = $(`#dq-${i}`);
    if (q && q.value !== inp.value) { q.value = inp.value; q.closest(".dq").classList.toggle("done", !!inp.value.trim()); count(); }
  }));

  const listProofs = all => {
    const rows = all.filter(r => r.doc === key);
    $("#d-proofs").innerHTML = rows.length ? rows.map(r => `<li><a href="/api/records/${r.id}" download>${esc(r.name)}</a>
      <span class="hint">${r.ref_label ? `${t("For")}: ${esc(r.ref_label)} · ` : ""}${esc(t(r.category))} · ${esc(r.date)} · ${kb(r.size)}${r.note ? ` · ${esc(r.note)}` : ""}</span></li>`).join("") : `<li class="hint">${t("Nothing attached yet.")}</li>`;
  };
  wireProofs(p, key, listProofs);
  const drawProofs = () => wireProofs(p, key, listProofs);
  wireOther($("#d-up"));
  $("#d-attach").onclick = e => { e.preventDefault(); $("#d-proof").scrollIntoView({ block: "start" }); $("#d-file").focus({ preventScroll: true }); };
  $("#d-up").onsubmit = async e => {
    e.preventDefault();
    const file = $("#d-file").files[0];
    if (!file) return;
    if (file.size > 1_000_000) { toast(t("Files up to 1 MB. Compress it or split it.")); return; }
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
    try {
      await api(`projects/${p.id}/records`, { method: "POST", body: { kind: "proof", name: file.name, data, category: $("#d-cat").value, doc: key, note: $("#d-note").value } });
      $("#d-up").reset(); toast(t("Attached, and added to the project record.")); drawProofs();
    } catch (err) { toast(err.message); }
  };
  const saveVersion = note => api(`projects/${p.id}/records`, { method: "POST", body: { kind: "version", doc: key, note } });
  $("#d-save").onclick = async () => {
    try { const r = await saveVersion(""); toast(`${t("Saved as version")} ${r.version}. ${t("It is in the project record on the Documents tab.")}`); } catch (e) { toast(e.message); }
  };
  $("#d-rev").onclick = async () => {
    await patch({ docs: { [key]: { status: "reviewed", reviewed: today() } } });
    try { await saveVersion(t("Saved when marked as reviewed")); } catch { /* the review still counts */ }
    toast(t("Marked as reviewed, and a version saved to the project record.")); again();
  };
  $$("[data-sent]").forEach(a => a.addEventListener("click", () => patch({ docs: { [key]: { status: "sent", sent: today(), sent_to: a.textContent } } })));
}

/* ---------- 2 Workflow: the board ---------- */
/** Where in Tidewise each step is done, when it is. */
const DO_IN_APP = (() => {
  const people = ["Add their contact under People", p => `#/credits/${p.id}/people`], site = ["Add site data from walks", p => `#/credits/${p.id}/derisk#site-data`];
  const field = ["Open the field app for site walks", () => "/field/"], totals = ["See the totals on Credits", () => "#/credits"];
  const elig = ["Open the eligibility questionnaire", p => `#/credits/${p.id}/docs/eligibility`];
  return {
    screen: [["Draw and check plots on the map", p => `#/projects/${p.id}`], ["See the site check results", p => `#/credits/${p.id}/derisk`]],
    method: [["Choose it in the eligibility questionnaire", p => `#/credits/${p.id}/docs/eligibility`]], eligible: [elig],
    rights: [people], permit: [people], comm: [people], meet: [["Record each meeting in the stakeholder plan", p => `#/credits/${p.id}/docs/consult`]],
    grievance: [["Name the grievance contact in the stakeholder plan", p => `#/credits/${p.id}/docs/consult`]],
    kml: [["Download the boundary file (KML)", p => `/api/projects/${p.id}/boundary.kml`], ["Check the plot outlines on the map", p => `#/projects/${p.id}`]],
    nprt: [["See the site risks", p => `#/credits/${p.id}/derisk`]], rfp: [people], contract: [people], audit: [people, field],
    implement: [field, site, ["Draw new planting on the map", p => `#/projects/${p.id}`]], mreport: [site, field], verify: [people],
    loa: [people], issue: [totals], erpa: [people], transfer: [totals], retire: [totals], again: [field, site],
  };
})();
let BOARD_EDIT = false;     // the board shows its move, add and remove controls
const newKey = () => "c-" + Math.random().toString(36).slice(2, 9);

/** The board as the project stores it, from what is on screen: order, and the stages and steps the user added. */
function boardConfig(stages) {
  return { order: stages.map(s => s.key), step_order: Object.fromEntries(stages.map(s => [s.key, s.steps.map(x => x.key)])),
    stages: stages.filter(s => s.custom).map(s => ({ key: s.key, name: s.name, summary: s.summary || "" })),
    steps: stages.flatMap(s => s.steps.filter(x => x.custom).map(x => ({ key: x.key, stage: s.key, name: x.name, what: x.what || "", to: x.to || null }))) };
}

function workflowTab(p, ctx) {
  CUR_P = p;
  const w = p.workflow_view, B = w.board.map(s => ({ ...s, steps: [...s.steps] }));
  const card = (s, x) => { const v = w.steps[x.key], to = roleOf(x.to);
    const body = `<span class="k-top"><span class="dot ${v.status}" aria-hidden="true"></span><b>${esc(pick(x, "name"))}</b>${x.custom ? `<span class="tag">${t("Yours")}</span>` : ""}</span>
      ${x.docs?.length ? `<span class="k-docs">${x.docs.map(k => `<span class="tag">${esc(pick(docOf(k) || { name: k }, "short") || pick(docOf(k) || { name: k }, "name"))}</span>`).join("")}</span>` : ""}
      <span class="k-meta">${[to ? `${x.by === "proponent" ? t("Send to") : t("Done by")} ${esc(pick(to, "name"))}` : "", v.auto ? t("from your data") : ""].filter(Boolean).join(" · ")}</span>
      ${(() => { const q = eventsOf(p, x).reduce((n, e) => n + (e.tco2e || 0), 0); return q ? `<span class="k-q">${tonnes(q)} tCO2e</span>` : ""; })()}
      <span class="sr">${t(STEP_STATE[v.status])}</span>`;
    if (!BOARD_EDIT) return `<button class="kcard ${v.status}" data-step="${x.key}">${body}</button>`;
    return `<div class="kcard edit ${v.status}">${body}<span class="k-tools">
      <button type="button" class="ghost tiny" data-mv="${s.key}:${x.key}:-1" aria-label="${t("Move up")}: ${esc(pick(x, "name"))}">${t("Up")}</button>
      <button type="button" class="ghost tiny" data-mv="${s.key}:${x.key}:1" aria-label="${t("Move down")}: ${esc(pick(x, "name"))}">${t("Down")}</button>
      ${x.custom ? `<button type="button" class="link" data-step="${x.key}">${t("Edit")}</button><button type="button" class="link" data-delstep="${s.key}:${x.key}">${t("Delete")}</button>` : ""}</span></div>`; };
  const col = (s, i) => { const steps = s.steps, n = steps.filter(x => ["done", "na"].includes(w.steps[x.key].status)).length; return `
      <section class="kcol ${i < w.stage_index ? "past" : i === w.stage_index ? "now" : ""}" role="listitem" aria-label="${esc(pick(s, "name"))}">
        <header><span class="k-n">${i + 1}</span><div>${BOARD_EDIT && s.custom ? `<input class="k-name" data-rename="${s.key}" value="${esc(s.name)}" aria-label="${t("Stage name")}">` : `<h3>${esc(pick(s, "name"))}</h3>`}
          <span class="hint">${n} / ${steps.length}${i === w.stage_index ? ` · <b>${t("You are here")}</b>` : ""}</span></div></header>
        ${BOARD_EDIT ? `<div class="k-tools"><button type="button" class="ghost tiny" data-mvs="${s.key}:-1" ${i ? "" : "disabled"}>${t("Move left")}</button><button type="button" class="ghost tiny" data-mvs="${s.key}:1" ${i < B.length - 1 ? "" : "disabled"}>${t("Move right")}</button>
          ${s.custom ? `<button type="button" class="link" data-delstage="${s.key}">${t("Delete stage")}</button>` : ""}</div>` : ""}
        ${s.summary ? `<p class="k-sum">${esc(pick(s, "summary"))}</p>` : ""}
        ${steps.map(x => card(s, x)).join("")}
        ${BOARD_EDIT ? `<form class="k-add" data-addstep="${s.key}"><input placeholder="${t("New step")}" aria-label="${t("New step in")} ${esc(pick(s, "name"))}" required><button class="small">${t("Add step")}</button></form>` : ""}
      </section>`; };
  const html = `<section class="step-intro"><div><h2>${t("Where this project is")}</h2>
      <p class="hint">${t("Every stage a project passes through, from first idea to retired credits. Open a card to see what it needs, the documents, fees, who acts, and where to do it in Tidewise.")}</p></div>
      <div class="legend"><span><span class="dot done"></span>${t("Done")}</span><span><span class="dot doing"></span>${t("In progress")}</span><span><span class="dot todo"></span>${t("To do")}</span>
        <button type="button" class="${BOARD_EDIT ? "" : "ghost"} small" id="b-edit">${BOARD_EDIT ? t("Done changing") : t("Change stages and steps")}</button></div></section>
    ${BOARD_EDIT ? `<p class="note">${t("Move stages and steps into the order you work in, and add your own. Standard steps can be marked Not needed but not deleted, so the registry path stays complete.")}</p>` : ""}
    <div class="board" role="list" aria-label="${t("Project stages")}">${B.map(col).join("")}
      ${BOARD_EDIT ? `<section class="kcol addcol"><form class="k-add" id="b-addstage"><label for="b-stage">${t("Add a stage")}</label><input id="b-stage" placeholder="${t("e.g. Nursery set-up")}" required><button class="small">${t("Add stage")}</button></form></section>` : ""}</div>`;
  const save = async () => { await ctx.patch({ board: boardConfig(B) }); ctx.again(); };
  const wire = () => {
    $("#b-edit").onclick = () => { BOARD_EDIT = !BOARD_EDIT; ctx.again(); };
    $$("[data-step]").forEach(b => b.onclick = () => stepDialog(p, b.dataset.step, ctx));
    $$("[data-mv]").forEach(b => b.onclick = () => { const [sk, xk, d] = b.dataset.mv.split(":"), s = B.find(y => y.key === sk), i = s.steps.findIndex(y => y.key === xk), j = i + +d;
      if (j < 0 || j >= s.steps.length) return; [s.steps[i], s.steps[j]] = [s.steps[j], s.steps[i]]; save(); });
    $$("[data-mvs]").forEach(b => b.onclick = () => { const [sk, d] = b.dataset.mvs.split(":"), i = B.findIndex(y => y.key === sk), j = i + +d;
      if (j < 0 || j >= B.length) return; [B[i], B[j]] = [B[j], B[i]]; save(); });
    $$("[data-addstep]").forEach(f => f.onsubmit = e => { e.preventDefault(); const name = $("input", f).value.trim(); if (!name) return;
      B.find(y => y.key === f.dataset.addstep).steps.push({ key: newKey(), name, what: "", to: null, custom: true }); save(); });
    $("#b-addstage")?.addEventListener("submit", e => { e.preventDefault(); const name = $("#b-stage").value.trim(); if (!name) return;
      B.push({ key: newKey(), name, summary: "", steps: [], custom: true }); save(); });
    $$("[data-rename]").forEach(i => i.onchange = () => { const s = B.find(y => y.key === i.dataset.rename); s.name = i.value.trim() || s.name; save(); });
    $$("[data-delstep]").forEach(b => b.onclick = () => { const [sk, xk] = b.dataset.delstep.split(":"), s = B.find(y => y.key === sk); s.steps = s.steps.filter(y => y.key !== xk); save(); });
    $$("[data-delstage]").forEach(b => b.onclick = () => { const i = B.findIndex(y => y.key === b.dataset.delstage);
      if (B[i].steps.some(x => !x.custom)) return toast(t("Move the standard steps out first.")); B.splice(i, 1); save(); });
  };
  return { html, wire };
}

/** The registry event a board step records, if any: {stage, step} in the credit record that feeds the Credits totals. */
const eventFor = x => { if (!x.auto?.startsWith("event:")) return null; const step = x.auto.slice(6), st = META.stages.find(s => s.steps.includes(step)); return st ? { stage: st.key, step } : null; };
const eventsOf = (p, x) => { const e = eventFor(x); return e ? p.credit_events.filter(v => v.stage === e.stage && v.step === e.step) : []; };
const TONNES = ["verified", "issued"];      // stages where a quantity of credits is stated

function stepDialog(p, key, ctx) {
  CUR_P = p;
  const B = p.workflow_view.board, s = B.find(s => s.steps.some(x => x.key === key)), x = s.steps.find(x => x.key === key), v = p.workflow_view.steps[key];
  const to = roleOf(x.to), people = (p.contacts || []).filter(c => c.role === x.to);
  const ev = eventFor(x), evs = eventsOf(p, x), qty = ev && TONNES.includes(ev.stage), links = DO_IN_APP[key] || [];
  const d = document.createElement("dialog");
  d.className = "wide";
  d.innerHTML = `<form method="dialog"><p class="eyebrow">${esc(pick(s, "name"))}</p>
    ${x.custom ? `<label for="cs-name">${t("Step")}</label><input id="cs-name" value="${esc(x.name)}">
      <label for="cs-what">${t("What it involves")}</label><textarea id="cs-what">${esc(x.what || "")}</textarea>
      <label for="cs-to">${t("Who it goes to")}</label><select id="cs-to"><option value="">${t("No one")}</option>${allRoles(p).map(r => `<option value="${r.key}" ${r.key === x.to ? "selected" : ""}>${esc(pick(r, "name"))}</option>`).join("")}</select>
      <div class="actions"><button type="button" class="small" id="cs-save">${t("Save step")}</button></div>`
    : `<h2>${esc(pick(x, "name"))}</h2><p>${esc(pick(x, "what"))}</p>`}
    <dl class="kv">
      ${links.length ? `<div><dt>${t("Do it in Tidewise")}</dt><dd>${links.map(([n, h]) => `<a href="${h(p)}" ${h(p).startsWith("#") ? "data-close" : 'target="_blank" rel="noopener"'}>${t(n)}</a>`).join("<br>")}</dd></div>` : ""}
      ${x.do ? `<div><dt>${t("What you do")}</dt><dd>${esc(pick(x, "do"))}</dd></div>` : ""}
      ${x.docs?.length ? `<div><dt>${t("Documents")}</dt><dd>${x.docs.map(k => { const dc = docOf(k); return dc ? `${esc(pick(dc, "name"))}${dc.generator ? ` <a href="#/credits/${p.id}/docs/${k}" data-close>${t("Open the draft")}</a>` : ""}<span class="hint">${esc(dc.template)}</span>` : esc(k); }).join("<br>")}</dd></div>` : ""}
      ${to && !x.custom ? `<div><dt>${x.by === "proponent" ? t("Send to") : t("Done by")}</dt><dd>${esc(pick(to, "name"))}<span class="hint">${esc(pick(to, "about") || "")}</span>
        ${people.length ? people.map(c => `<span>${esc(c.name || "")}${c.org ? `, ${esc(c.org)}` : ""}${c.email ? ` · <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</span>`).join("") : `<a href="#/credits/${p.id}/people" data-close>${t("Add their contact")}</a>`}</dd></div>` : ""}
      ${x.duration ? `<div><dt>${t("Typical time")}</dt><dd>${esc(pick(x, "duration"))}</dd></div>` : ""}
      ${x.fee ? `<div><dt>${t("Fees")}</dt><dd>${esc(x.fee)}</dd></div>` : ""}
      ${x.exit ? `<div><dt>${t("Done when")}</dt><dd>${esc(pick(x, "exit"))}</dd></div>` : ""}
      ${x.src?.length ? `<div><dt>${t("Source")}</dt><dd>${x.src.map(u => `<a href="${u.url}" target="_blank" rel="noopener">${esc(u.name)}</a>`).join("<br>")}</dd></div>` : ""}
    </dl>
    ${v.auto ? `<p class="note">${t("Status worked out from your project data")}: ${esc(v.auto)}</p>` : ""}
    ${ev ? `<section class="record"><h3>${t("Record this step")}</h3>
      ${evs.length ? `<table><thead><tr><th>${t("Date")}</th>${qty ? `<th class="num">tCO2e</th>` : ""}<th>${t("Evidence")}</th><th></th></tr></thead><tbody>${evs.map(e => `<tr><td>${fmtDate(e.date)}</td>${qty ? `<td class="num">${tonnes(e.tco2e)}</td>` : ""}<td>${esc(e.evidence_type || "")}${e.evidence ? `<span class="hint">${esc(e.evidence)}</span>` : ""}</td><td><button type="button" class="link" data-delev="${e.id}">${t("Remove")}</button></td></tr>`).join("")}</tbody></table>` : ""}
      <p class="hint">${qty ? t("The tonnes you record here are the verified, issued, sold and retired totals on Credits and in the exported report.") : t("Recording the date marks the step done and keeps the evidence with it.")}</p>
      <div class="row"><div><label for="e-date">${t("Date")}</label><input id="e-date" type="date" max="${today()}" value="${today()}"></div>
        ${qty ? `<div><label for="e-q">${t("Quantity")} (tCO2e)</label><input id="e-q" type="number" min="0" step="0.1" value="${p.estimate.tco2e ?? ""}"></div>` : ""}</div>
      ${qty ? `<label class="check"><input type="checkbox" id="e-conf"> ${t("A report confirms this quantity")}</label>` : ""}
      <div class="row"><div><label for="e-evt">${t("Evidence")}</label>${otherSelect("e-evt", META.evidence_types)}</div>
        <div><label for="e-ev">${t("Link or reference number")}</label><input id="e-ev"></div></div>
      <p class="err" id="e-err"></p><button type="button" id="e-save">${t("Record")}</button></section>` : ""}
    <label>${t("Status")}</label><div class="seg" role="group" aria-label="${t("Status")}">${Object.entries(STEP_STATE).map(([k, n]) => `<button type="button" data-st="${k}" class="${v.status === k ? "on" : ""}" aria-pressed="${v.status === k}">${t(n)}</button>`).join("")}</div>
    ${v.manual && !x.custom ? `<p class="note"><button type="button" class="link" data-st="">${t("Go back to the automatic status")}</button></p>` : ""}
    <div class="actions"><button value="ok" class="ghost">${t("Close")}</button></div></form>`;
  document.body.append(d); d.showModal(); wireOther(d);
  d.addEventListener("close", () => d.remove());
  $$("[data-close]", d).forEach(a => a.addEventListener("click", () => d.close()));
  $("#cs-save", d)?.addEventListener("click", async () => {
    const B2 = B.map(y => ({ ...y, steps: y.steps.map(z => z.key === key ? { ...z, name: $("#cs-name", d).value.trim() || z.name, what: $("#cs-what", d).value.trim(), to: $("#cs-to", d).value || null } : z) }));
    await ctx.patch({ board: boardConfig(B2) }); d.close(); ctx.again();
  });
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

/* ---------- Choices with your own answer: any list can take a value the user types ---------- */
const OTHER = "__other";
/** A select with the given options plus "Other (type your own)"; a saved value not in the list shows as chosen. */
function otherSelect(id, options, value, attrs = "") {
  const extra = value && !options.includes(value) ? [value] : [];
  return `<select id="${id}" ${attrs} data-other>${[...options, ...extra].map(o => `<option ${o === value ? "selected" : ""}>${esc(o)}</option>`).join("")}<option value="${OTHER}">${t("Other (type your own)")}</option></select>`;
}
/** Picking Other shows a text box in place of the list. What is typed becomes an option of the list, chosen, and the
    list's own change handler saves it, so every list works the same way. */
function wireOther(root = document) {
  $$("select[data-other]", root).forEach(sel => {
    if (sel.dataset.otherWired) return;
    sel.dataset.otherWired = 1;
    let before = sel.value;
    sel.addEventListener("focus", () => { before = sel.value; });
    sel.addEventListener("change", event => {
      if (sel.value !== OTHER) { before = sel.value; return; }
      event.stopImmediatePropagation();      // the list's own handler must not save the placeholder
      const inp = document.createElement("input");
      inp.placeholder = t("Type your own"); inp.setAttribute("aria-label", sel.getAttribute("aria-label") || t("Type your own"));
      sel.value = before; sel.hidden = true; sel.after(inp); inp.focus();
      let closed = false;
      const done = () => {
        if (closed) return;      // removing the box blurs it, which would call this again
        closed = true;
        const v = inp.value.trim(); inp.remove(); sel.hidden = false;
        if (!v) return;
        let o = [...sel.options].find(x => x.value === v);
        if (!o) { o = new Option(v, v); sel.insertBefore(o, sel.querySelector(`option[value="${OTHER}"]`)); }
        sel.value = v; before = v; sel.dispatchEvent(new Event("change"));
      };
      inp.addEventListener("change", done); inp.addEventListener("blur", done);
      inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } if (e.key === "Escape") { inp.value = ""; inp.blur(); } });
    }, true);
  });
}

/* ---------- People: your team, everyone outside it, and the roles themselves ---------- */
const TEAM = "proponent";       // the proponent's own people; every other role is outside the team
let CUR_P = null;               // the project on screen, so its own roles can be named anywhere
/** Built-in roles and the project's own, in the project's order. */
function allRoles(p) {
  const list = [...META.personas, ...(p?.roles || []).map(r => ({ ...r, custom: true }))], order = p?.role_order || [];
  const rank = k => { const i = order.indexOf(k); return i < 0 ? order.length + list.findIndex(r => r.key === k) : i; };
  return list.sort((a, b) => rank(a.key) - rank(b.key));
}
function peopleTab(p, ctx) {
  CUR_P = p;
  const cs = p.contacts || [], roles = allRoles(p), outside = roles.filter(r => r.key !== TEAM);
  const roleSel = c => `<select data-role="${c.id}" aria-label="${t("Role of")} ${esc(c.name)}">${roles.map(r => `<option value="${r.key}" ${r.key === c.role ? "selected" : ""}>${r.key === TEAM ? t("Your team") : esc(pick(r, "name"))}</option>`).join("")}</select>`;
  const rows = list => `<table class="people"><thead><tr><th>${t("Name")}</th><th>${t("Organisation")}</th><th>${t("Email")}</th><th>${t("Role")}</th><th></th></tr></thead><tbody>
    ${list.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.org || "")}</td><td>${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</td>
      <td>${roleSel(c)}</td><td><button class="link" data-delc="${c.id}">${t("Remove")}</button></td></tr>`).join("")}</tbody></table>`;
  const team = cs.filter(c => c.role === TEAM);
  const ext = outside.flatMap(r => cs.filter(c => c.role === r.key));     // in role order
  const missing = outside.filter(r => !cs.some(c => c.role === r.key));
  const form = (id, list, title) => `<form class="addrow" id="${id}"><h3>${title}</h3><div class="addgrid">
      <div><label for="${id}-name">${t("Name")}</label><input id="${id}-name" required></div>
      <div><label for="${id}-org">${t("Organisation")}</label><input id="${id}-org"></div>
      <div><label for="${id}-email">${t("Email")}</label><input id="${id}-email" type="email"></div>
      ${list ? `<div><label for="${id}-role">${t("Role")}</label><select id="${id}-role">${list.map(r => `<option value="${r.key}">${esc(pick(r, "name"))}</option>`).join("")}</select></div>` : ""}
      <div class="addbtn"><button>${t("Add")}</button></div></div>
      ${list ? `<p class="hint" id="${id}-about"></p>` : ""}<p class="err" id="${id}-err"></p></form>`;
  const html = `<section class="step-intro"><div><h2>${t("Your team")}</h2><p class="hint">${t("Everyone on the project side. They sign the documents and hold the registry account.")}</p></div></section>
    ${team.length ? rows(team) : `<p class="hint">${t("No one added yet.")}</p>`}
    ${form("ct", null, t("Add someone to your team"))}
    <section class="step-intro after"><div><h2>${t("Outside your team")}</h2><p class="hint">${t("Auditors, the registry, regulators, landholders and buyers. A role can have several people. The workflow and documents show who each item goes to, with their email ready.")}</p></div></section>
    ${ext.length ? rows(ext) : `<p class="hint">${t("No one added yet.")}</p>`}
    ${form("cx", outside, t("Add someone outside your team"))}
    ${missing.length ? `<p class="hint">${t("No one yet for")}: ${missing.map(r => esc(pick(r, "name"))).join(", ")}</p>` : ""}
    <section class="step-intro after"><div><h2>${t("Roles")}</h2><p class="hint">${t("Put the roles in the order you deal with them, and add your own, such as a nursery supplier or a drone survey firm. Your own roles can be chosen for people and for your own workflow steps.")}</p></div></section>
    <ol class="roles">${roles.map((r, i) => `<li><div>${r.custom ? `<input data-rrename="${r.key}" value="${esc(r.name)}" aria-label="${t("Role name")}"><input data-rabout="${r.key}" value="${esc(r.about || "")}" placeholder="${t("What they do")}" aria-label="${t("What they do")}">`
        : `<b>${r.key === TEAM ? t("Your team") : esc(pick(r, "name"))}</b><span class="hint">${esc(pick(r, "about") || "")}</span>`}</div>
      <span class="k-tools"><button type="button" class="ghost tiny" data-rmv="${i}:-1" ${i ? "" : "disabled"}>${t("Up")}</button><button type="button" class="ghost tiny" data-rmv="${i}:1" ${i < roles.length - 1 ? "" : "disabled"}>${t("Down")}</button>
        ${r.custom ? `<button type="button" class="link" data-rdel="${r.key}">${t("Delete")}</button>` : ""}</span></li>`).join("")}</ol>
    <form class="addrow" id="cr"><h3>${t("Add a role")}</h3><div class="addgrid two"><div><label for="cr-name">${t("Role name")}</label><input id="cr-name" required></div>
      <div><label for="cr-about">${t("What they do")}</label><input id="cr-about"></div><div class="addbtn"><button>${t("Add")}</button></div></div><p class="err" id="cr-err"></p></form>`;
  const saveRoles = async (list, order) => { await ctx.patch({ roles: list.map(({ key, name, about }) => ({ key, name, about })), role_order: order }); ctx.again(); };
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
    const mine = () => (p.roles || []).map(r => ({ ...r }));
    $("#cr").onsubmit = async e => { e.preventDefault(); const name = $("#cr-name").value.trim(); if (!name) return;
      const list = [...mine(), { key: newKey(), name, about: $("#cr-about").value.trim() }]; await saveRoles(list, [...roles.map(r => r.key), list.at(-1).key]); toast(t("Role added.")); };
    $$("[data-rmv]").forEach(b => b.onclick = () => { const [i, d] = b.dataset.rmv.split(":").map(Number), order = roles.map(r => r.key); [order[i], order[i + d]] = [order[i + d], order[i]]; saveRoles(mine(), order); });
    $$("[data-rrename], [data-rabout]").forEach(inp => inp.onchange = () => { const k = inp.dataset.rrename || inp.dataset.rabout, list = mine(), r = list.find(x => x.key === k);
      if (inp.dataset.rrename) r.name = inp.value.trim() || r.name; else r.about = inp.value.trim(); saveRoles(list, roles.map(x => x.key)); });
    $$("[data-rdel]").forEach(b => b.onclick = () => { const k = b.dataset.rdel;
      if (cs.some(c => c.role === k)) return toast(t("Give the people in this role another role first.")); saveRoles(mine().filter(r => r.key !== k), roles.map(r => r.key).filter(x => x !== k)); });
  };
  return { html, wire };
}

/* ---------- Start ---------- */
window.addEventListener("hashchange", () => $$("dialog[open]").forEach(d => d.close()));   // a dialog belongs to the screen that opened it
$("#lang").textContent = LANG === "ar" ? "English" : "العربية";
$("#lang").lang = LANG === "ar" ? "en" : "ar";
route();
