/* Virtual Office demo (/demo): a small clickable copy of the real system's screens.
   Everything here is made-up sample data. It connects to nothing, sends nothing and saves nothing.
   Texts are pairs: [Arabic, English]. The sample figures agree with each other across the screens, so when one
   changes, check the others (overdue 81,400 + 50,100 + 38,800 = 170,300; reps' sales add up to 389,100; and so on). */
(function () {
  "use strict";
  const root = document.getElementById("vo-demo");
  if (!root) return;
  const EN = document.documentElement.lang === "en";
  const t = (p) => (Array.isArray(p) ? p[EN ? 1 : 0] : p);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const n = (v) => v.toLocaleString("en-US");
  /** 81,400 as "SAR 81,400" or "81,400 ر.س". */
  const sar = (v) => (EN ? "SAR " + n(v) : n(v) + " ر.س");
  /** The short form of the big figures: 170.3K, 2.2M. */
  const big = (v) => {
    const m = v >= 1e6, x = (v / (m ? 1e6 : 1e3)).toFixed(1).replace(/\.0$/, "");
    if (v < 1e3) return EN ? `<small>SAR</small> <b>${v}</b>` : `<b>${v}</b> <small>ر.س</small>`;
    return EN ? `<small>SAR</small> <b>${x}${m ? "M" : "K"}</b>` : `<b>${x}</b> <small>${m ? "مليون" : "ألف"} ر.س</small>`;
  };

  /* ---------- sample data ---------- */
  const CUST = { a: ["العميل أ", "Customer A"], b: ["العميل ب", "Customer B"], c: ["العميل ج", "Customer C"], d: ["العميل د", "Customer D"], e: ["العميل هـ", "Customer E"], f: ["العميل و", "Customer F"], g: ["العميل ز", "Customer G"] };
  const ROLES = {
    manager: { n: ["المدير", "Manager"], sub: ["المالك", "Owner"], see: ["home", "ahmed", "messages", "tasks", "approvals", "reports", "team"] },
    accountant: { n: ["المحاسب", "Accountant"], sub: ["المالية", "Finance"], see: ["home", "ahmed", "messages", "tasks", "approvals", "reports", "team"] },
    rep: { n: ["مندوب المبيعات", "Sales rep"], sub: ["المبيعات", "Sales"], see: ["home", "ahmed", "messages", "tasks", "approvals", "reports"] },
  };
  const PEOPLE = { manager: ROLES.manager.n, accountant: ROLES.accountant.n, rep: ROLES.rep.n, sales: ["مدير المبيعات", "Sales manager"], store: ["أمين المستودع", "Storekeeper"] };
  const LATE = [
    { c: "b", v: 81400, inv: 2, days: 52 },
    { c: "e", v: 50100, inv: 1, days: 12 },
    { c: "f", v: 38800, inv: 1, days: 9, rep: true },
  ];
  const AGES = [[["1–30 يومًا", "1–30 days"], 131100, 3], [["31–60 يومًا", "31–60 days"], 39200, 1], [["61–90 يومًا", "61–90 days"], 0, 0], [["أكثر من 90 يومًا", "Over 90 days"], 0, 0]];
  const MONTHS = [[["يناير", "Jan"], 312], [["فبراير", "Feb"], 298], [["مارس", "Mar"], 341], [["أبريل", "Apr"], 326], [["مايو", "May"], 355], [["يونيو", "Jun"], 372], [["يوليو", "Jul"], 338], [["أغسطس", "Aug"], 349], [["سبتمبر", "Sep"], 381], [["أكتوبر", "Oct"], 402], [["نوفمبر", "Nov"], 418], [["ديسمبر", "Dec"], 389.1]];
  const TOP = [["a", 1012000], ["b", 884000], ["c", 731000], ["d", 604000], ["e", 498000]];
  const REPS = [[["مندوب 1", "Rep 1"], 83, 103600, 114100], [["مندوب 2", "Rep 2"], 76, 148900, 121400], [["مندوب 3", "Rep 3"], 71, 136600, 88400]];
  /** The AI team, as in the walkthrough: live teammates first, with what they do today. NAMES false shows job titles only. */
  const NAMES = true;
  const TEAM = [
    { id: "exec", name: ["أحمد", "Ahmed"], job: ["مدير المكتب الافتراضي", "Office Director"], can: ["يستلم أي طلب ويحوّله إلى مهمة، ويوزّع العمل على الفريق، ويعود بإجابة واحدة", "Takes any request, turns it into a task, hands it to the team and comes back with one answer"] },
    { id: "sec", name: ["مهند", "Muhannad"], job: ["السكرتير التنفيذي", "Executive Secretary"], dept: ["المهام", "Tasks"], can: ["المهام والمتابعات، والتذكيرات في وقتها، وملخص الصباح", "Tasks and follow-ups, reminders on time, the morning summary"] },
    { id: "bi", name: ["رامي", "Rami"], job: ["محلل الأعمال", "Business Analyst"], dept: ["التحليل", "Analysis"], can: ["مؤشرات الأداء والمقارنات، وقراءة الأرقام بلغة بسيطة", "KPIs and comparisons, and the numbers in plain words"] },
    { id: "sales", name: ["خليل", "Khalil"], job: ["مدير المبيعات", "Sales Manager"], dept: ["المبيعات", "Sales"], can: ["المبيعات حسب الفترة والعميل، وأداء المناديب، ومن توقف عن الشراء", "Sales by period and customer, the reps' performance, and who stopped buying"] },
    { id: "coll", name: ["عماد", "Imad"], job: ["مسؤول التحصيل", "Collections Officer"], dept: ["التحصيل", "Collections"], can: ["المتأخرون في السداد وأعمار الديون، وكشوف حساب العملاء", "Overdue customers and the age of debts, customer statements"] },
    { id: "fin", name: ["سميح", "Samih"], job: ["المدير المالي", "Chief Financial Officer"], dept: ["المالية", "Finance"], can: ["الفواتير والدفعات، والقوائم المالية، والقيود التي تحتاج مراجعة", "Invoices and payments, financial statements, entries that need review"] },
    { id: "treas", name: ["وسام", "Wisam"], job: ["أمين الخزينة", "Treasurer"], dept: ["الخزينة", "Treasury"], can: ["أرصدة النقد والبنوك، والداخل والخارج في أي فترة", "Cash and bank balances, money in and out over any period"] },
    { id: "it", name: ["طارق", "Tariq"], job: ["مسؤول الأنظمة", "Systems Officer"], dept: ["الأنظمة", "Systems"], can: ["مطابقة البيانات مع Odoo، وصحة الأنظمة", "Keeps the data matched with Odoo and the systems healthy"] },
  ];
  const nameOf = (a) => (NAMES || a.id === "exec" ? t(a.name) : EN ? "the " + t(a.job) : t(a.job));
  const SOON = [["خدمة العملاء", "Customer care"], ["التسويق", "Marketing"], ["كتابة المحتوى", "Content"], ["المشتريات", "Procurement"], ["الاستيراد", "Imports"], ["المستودع", "Warehouse"], ["التوصيل", "Delivery"], ["التدقيق الداخلي", "Internal audit"], ["الموارد البشرية", "HR"], ["الشؤون القانونية", "Legal"]];
  const FLOW = [["أحمد استلم الطلب", "Ahmed has it"], ["تم التكليف", "Assigned"], ["قيد التنفيذ", "In progress"], ["قيد المراجعة", "In review"], ["تم التسليم", "Delivered"]];
  const NEXT = [["تكليف", "Assign"], ["بدء العمل", "Start"], ["إرسال للمراجعة", "Send for review"], ["إنهاء المهمة", "Mark as done"]];

  /** Questions for Ahmed: who answers, and what each role gets back. */
  const QUESTIONS = {
    late: { q: ["من المتأخر في السداد، وبكم؟", "Who is late paying, and by how much?"], who: "coll" },
    sales: { q: ["قارن مبيعات ديسمبر بنوفمبر", "Compare December sales with November"], who: "bi" },
    cash: { q: ["كم رصيد النقد والبنوك؟", "What are the cash and bank balances?"], who: "treas" },
    sign: { q: ["ما الذي يحتاج توقيعي اليوم؟", "What do I need to sign today?"], who: "sec", only: "manager" },
  };

  /* ---------- state ---------- */
  const fresh = () => ({
    role: "manager", screen: "home", report: "sales", filter: "all", chat: "sales", asks: { manager: [], accountant: [], rep: [] }, busy: null, num: 9, fresh: null, said: [], done: {},
    approvals: [
      { id: "A-1", kind: ["خصم", "Discount"], title: ["خصم 15% للعميل أ", "15% discount for Customer A"], by: "sales", v: 41000, why: ["طلب 120 وحدة من المنتج أ. العميل يسدد في موعده.", "Order of 120 units of Product A. The customer pays on time."], rule: ["أعلى من الحد المسموح (10%)", "Above the 10% limit"], rec: ["الموافقة، لأن الهامش يبقى أعلى من الحد الأدنى", "Approve, because the margin stays above the minimum"], st: "" },
      { id: "A-2", kind: ["دفعة", "Payment"], title: ["سداد المورّد أ، فاتورة تستحق هذا الأسبوع", "Pay Supplier A, bill due this week"], by: "accountant", v: 27600, why: ["تم استلام البضاعة وفحصها.", "Goods received and checked."], rule: ["كل دفعة تحتاج موافقة", "Every payment needs an approval"], st: "" },
    ],
    tasks: [
      { id: "M-8", title: ["تحديث قائمة الأسعار", "Update the price list"], who: "sales", due: ["خلال 5 أيام", "in 5 days"], at: 0 },
      { id: "M-7", title: ["إرسال عرض سعر إلى العميل د", "Send a quotation to Customer D"], who: "rep", due: ["خلال يومين", "in 2 days"], at: 1 },
      { id: "M-6", title: ["مراجعة فواتير الموردين غير المدفوعة", "Review the unpaid supplier bills"], who: "accountant", due: ["غدًا", "tomorrow"], at: 3 },
      { id: "M-5", title: ["تحديث بيانات التواصل للعميل أ", "Update Customer A's contact details"], who: "rep", due: ["خلال 3 أيام", "in 3 days"], at: 2 },
      { id: "M-4", title: ["الجرد الشهري للمخزون", "Monthly stock count"], who: "store", due: ["خلال 3 أيام", "in 3 days"], at: 2 },
      { id: "M-3", title: ["تحديث الرقم الضريبي للعميل ج", "Update Customer C's VAT number"], who: "accountant", due: ["خلال 4 أيام", "in 4 days"], at: 2, wait: true },
      { id: "M-2", title: ["زيارة العميل د", "Visit Customer D"], who: "rep", due: ["أُنجزت أمس", "done yesterday"], at: 4 },
      { id: "M-1", title: ["إقفال مبيعات نوفمبر", "Close the November sales"], who: "accountant", due: ["أُنجزت أمس", "done yesterday"], at: 4 },
    ],
  });
  let S = fresh();
  const STEPS = [
    { id: "approve", n: ["قرّر في خصم 15%", "Decide on a 15% discount"], role: "manager", screen: "approvals" },
    { id: "ask", n: ["اسأل من المتأخر في السداد", "Ask who is late paying"], screen: "ahmed" },
    { id: "task", n: ["حوّل الإجابة إلى مهمة", "Turn the answer into a task"], screen: "ahmed" },
    { id: "move", n: ["حرّك مهمة على اللوحة", "Move a task on the board"], screen: "tasks" },
    { id: "report", n: ["افتح تقرير أعمار الديون", "Open the report on late debts"], role: "manager", screen: "reports", report: "money" },
    { id: "role", n: ["ادخل بصفة مندوب المبيعات", "Sign in as the sales rep"], role: "rep", screen: "home" },
  ];
  const SCREENS = {
    home: ["الرئيسية", "Home"], ahmed: ["أحمد", "Ahmed"], messages: ["المراسلات", "Messages"], tasks: ["المهام", "Tasks"], approvals: ["الموافقات", "Approvals"], reports: ["التقارير", "Reports"], team: ["الفريق", "AI team"],
  };
  const ICON = {
    home: "M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-6h4v6", ahmed: "M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 20c.8-3.4 3.6-5 7-5s6.200 1.600 7 5", messages: "M4 5h11v8H8l-4 3V5ZM18 9h2v10l-3-2.500h-6V16",
    tasks: "M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z", approvals: "M7 5h10v15H7zM9.500 3.500h5v3h-5zM9.500 13l2 2 3.500-4", reports: "M5 20V11M12 20V5M19 20v-6", team: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.500 19c.500-3 2.700-4.500 5.500-4.500s5 1.500 5.500 4.500M16 11a2.500 2.500 0 1 0-1-4.800M16.500 14.600c2.200.200 3.600 1.700 4 4.400",
    check: "M5 12.500 10 17l9-10", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

  /* ---------- small parts ---------- */
  const key = (k) => `data-k="${k}"`;
  const btn = (act, arg, label, cls = "") => `<button type="button" class="b ${cls}" data-act="${act}" data-arg="${arg}" ${key(act + ":" + arg)}>${label}</button>`;
  const link = (act, arg, label) => `<button type="button" class="v-lk" data-act="${act}" data-arg="${arg}" ${key("l:" + act + ":" + arg)}>${label}</button>`;
  const title = (h, p, side = "") => `<header class="v-hd"><div><h2 tabindex="-1" class="ttl">${h}</h2>${p ? `<p>${p}</p>` : ""}</div>${side}</header>`;
  const kpi = (name, value, note, cls = "") => `<div class="v-kpi ${cls}"><span>${name}</span><div class="v">${value}</div><p>${note}</p></div>`;
  const up = (pct, than) => `<i class="up">▲ ${pct}%</i> ${than}`;
  const waiting = () => S.approvals.filter((a) => !a.st || a.st === "ask");
  /** Home: the manager follows everyone's open tasks, the others their own (as in the real system). */
  const open = () => S.tasks.filter((x) => x.at < 4 && (S.role === "manager" || x.who === S.role));
  const flow = (at) => `<div class="flow" role="img" aria-label="${t(FLOW[at])}">${FLOW.map((_, i) => `<i class="${i <= at ? "v-on" : ""}"></i>`).join("")}</div>`;
  /** Horizontal bars, one colour: name, bar, value. */
  const bars = (rows, fmt) => {
    const max = Math.max(...rows.map((r) => r[1]), 1);
    return `<ul class="v-bars">${rows.map((r) => `<li><span>${t(r[0])}</span><div><i style="width:${(r[1] / max) * 100}%"></i></div><b>${fmt(r[1])}</b>${r[2] === undefined ? "" : `<small>${r[2]}</small>`}</li>`).join("")}</ul>`;
  };
  const invoices = (c) => (EN ? (c === 1 ? "1 invoice" : c + " invoices") : c === 0 ? "لا فواتير" : c === 1 ? "فاتورة واحدة" : c === 2 ? "فاتورتان" : c + " فواتير");
  const days = (d) => (EN ? d + " days" : d + (d < 11 ? " أيام" : " يومًا"));
  const lateFor = () => LATE.filter((l) => S.role !== "rep" || l.rep);
  const lateTable = () => `<div class="tb"><table><thead><tr><th>${t(["العميل", "Customer"])}</th><th class="num">${t(["المتأخر", "Overdue"])}</th><th class="num">${t(["الأقدم", "Oldest"])}</th></tr></thead><tbody>${lateFor().map((l) => `<tr><td>${t(CUST[l.c])} <small>${invoices(l.inv)}</small></td><td class="num">${sar(l.v)}</td><td class="num"><em class="${l.days > 30 ? "bad" : "warn"}">${days(l.days)}</em></td></tr>`).join("")}</tbody></table></div>`;
  const source = () => t(["المصدر: Odoo · محدَّث قبل 5 دقائق", "Source: Odoo · updated 5 minutes ago"]);

  /** Ahmed in the middle, the seven live teammates around him, the ten coming ones as faint dots. */
  function orb() {
    const live = TEAM.slice(1), at = (i, k, rx, ry, off) => { const a = ((i / k) * 360 - 90 + off) * (Math.PI / 180); return [240 + rx * Math.cos(a), 160 + ry * Math.sin(a)]; };
    const mine = S.busy ? QUESTIONS[S.busy].who : "";
    let s = "";
    SOON.forEach((_, i) => { const [x, y] = at(i, 10, 118, 88, 18); s += `<line class="soon" x1="240" y1="160" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><circle class="soon" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`; });
    live.forEach((a, i) => { const [x, y] = at(i, 7, 178, 122, 0); const hot = mine === a.id ? " v-hot" : ""; s += `<line class="v-live${hot}" x1="240" y1="160" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><circle class="v-live${hot}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/><text x="${x.toFixed(1)}" y="${(y + (y < 160 ? -16 : 26)).toFixed(1)}">${NAMES ? `${t(a.name)}<tspan class="dp"> · ${t(a.dept)}</tspan>` : t(a.dept)}</text>`; });
    return `<svg class="orb" viewBox="0 0 480 326" role="img" aria-label="${t(["أحمد في الوسط، وحوله سبعة أعضاء نشطين من فريق الذكاء الاصطناعي", "Ahmed in the centre with seven active AI teammates around him"])}"><defs><radialGradient id="vo-core" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#d8fbff"/><stop offset=".28" stop-color="#3fd6ee"/><stop offset="1" stop-color="#0b5876"/></radialGradient></defs>${s}<circle class="v-ring" cx="240" cy="160" r="68"/><circle cx="240" cy="160" r="58" fill="url(#vo-core)"/><g class="wave"><path d="M222 152v16M231 144v32M240 136v48M249 144v32M258 152v16"/></g></svg>`;
  }

  const askList = (cls = "") => `<div class="asks ${cls}">${Object.keys(QUESTIONS).filter((q) => !QUESTIONS[q].only || QUESTIONS[q].only === S.role).map((q) => btn("ask", q, t(QUESTIONS[q].q), "ask")).join("")}</div>`;
  const taskRow = (x) => `<li class="${x.id === S.fresh ? "new" : ""}"><div><b>${t(x.title)}</b><small>${x.id}</small></div>${flow(x.at)}<p>${t(PEOPLE[x.who])} · ${x.wait ? t(["بانتظار شخص", "Waiting on someone"]) : t(FLOW[x.at])}</p></li>`;

  /* ---------- screens ---------- */
  const VIEW = {
    home() {
      const w = waiting().length, r = S.role, tasks = open();
      const count = EN ? (tasks.length === 1 ? "1 task is running" : `${tasks.length} tasks are running`) : tasks.length === 1 ? "مهمة واحدة قيد العمل" : tasks.length === 2 ? "مهمتان قيد العمل" : tasks.length ? `${tasks.length} مهام قيد العمل` : "لا مهام جارية";
      const need = r !== "manager" ? "" : " · " + (EN ? (w ? `${w} ${w === 1 ? "request needs" : "requests need"} your decision` : "nothing needs your decision") : w === 2 ? "طلبان ينتظران قرارك" : w === 1 ? "طلب واحد ينتظر قرارك" : "لا شيء ينتظر قرارك");
      const K = {
        manager: [kpi(t(["مبيعات اليوم", "Sales today"]), big(46200), t(["أمس 38.5 ألف", "Yesterday 38.5K"]), "blue"), kpi(t(["تحصيل اليوم", "Collected today"]), big(131300), t(["دفعتان", "2 payments"]), "green"), kpi(t(["المستحق لنا", "Owed to us"]), big(486400), t(["منها 170.3 ألف متأخرة", "170.3K of it is late"]), "amber"), kpi(t(["النقد والبنوك", "Cash and bank"]), big(2204000), t(["3 حسابات", "3 accounts"]), "cyan")],
        accountant: [kpi(t(["إجمالي المتأخر", "Overdue"]), big(170300), t(["4 فواتير", "4 invoices"]), "amber"), kpi(t(["تحصيل اليوم", "Collected today"]), big(131300), t(["دفعتان", "2 payments"]), "green"), kpi(t(["فواتير موردين هذا الأسبوع", "Supplier bills this week"]), big(27600), t(["فاتورة واحدة", "1 bill"]), "blue"), kpi(t(["النقد والبنوك", "Cash and bank"]), big(2204000), t(["3 حسابات", "3 accounts"]), "cyan")],
        rep: [kpi(t(["نقاطي", "My score"]), "<b>83</b>", t(["آخر 30 يومًا", "Last 30 days"]), "cyan"), kpi(t(["تحصيلي هذا الشهر", "My collections this month"]), big(114100), up(9, t(["عن الشهر الماضي", "on last month"])), "green"), kpi(t(["مبيعاتي هذا الشهر", "My sales this month"]), big(103600), up(9, t(["عن الشهر الماضي", "on last month"])), "blue"), kpi(t(["عملائي المتأخرون", "My late customers"]), big(38800), t(["عميل واحد", "1 customer"]), "amber")],
      }[r];
      const mine = r === "manager" ? waiting() : S.approvals.filter((a) => a.by === r);
      const side = r === "manager"
        ? mine.length ? mine.map((a) => `<div class="ap"><b>${t(a.title)}</b><p>${t(PEOPLE[a.by])} · ${sar(a.v)}</p><div class="row">${btn("ok", a.id, t(["موافقة", "Approve"]), "pri")}${btn("no", a.id, t(["رفض", "Reject"]))}</div></div>`).join("") : `<p class="none">${t(["لا شيء ينتظر قرارك.", "Nothing is waiting for you."])}</p>`
        : mine.length ? mine.map((a) => `<div class="ap"><b>${t(a.title)}</b><p>${sar(a.v)}</p>${status(a)}</div>`).join("") : `<p class="none">${t(["لا طلبات لديك اليوم.", "You have no requests today."])}</p>`;
      const brief = {
        manager: [["مبيعات ديسمبر حتى الآن 389.1 ألف ر.س، أعلى 7% من الأيام نفسها في نوفمبر.", "December sales so far are SAR 389.1K, 7% above the same days of November."], ["3 عملاء متأخرون، وأقدمهم العميل ب منذ 52 يومًا.", "3 customers are late. Customer B is the oldest, at 52 days."], ["العميل ز لم يشترِ منذ 96 يومًا.", "Customer G has not bought for 96 days."]],
        accountant: [["المتأخر 170.3 ألف ر.س على 3 عملاء.", "SAR 170.3K is late, from 3 customers."], ["فاتورة المورّد أ تستحق هذا الأسبوع وتنتظر موافقة المدير.", "Supplier A's bill is due this week and waits for the manager."]],
        rep: [["العميل و متأخر 9 أيام بمبلغ 38.8 ألف ر.س.", "Customer F is 9 days late with SAR 38.8K."], ["عرض السعر للعميل د مطلوب خلال يومين.", "The quotation for Customer D is due in 2 days."]],
      }[r];
      if (r === "accountant" && S.approvals[1].st && S.approvals[1].st !== "ask") brief.pop();
      return title(t(["صباح الخير", "Good morning"]), count + need, `<span class="v-src">${source()}</span>`) +
        `<div class="home"><section class="v-kpis" aria-label="${t(["أرقام اليوم", "Today's figures"])}">${K.join("")}</section>
        <section class="v-core"><p class="say">${S.busy ? t(["أحمد يحوّل سؤالك إلى الفريق…", "Ahmed is passing your question to the team…"]) : t(["اسأل أحمد، وهو يوزّع العمل على الفريق", "Ask Ahmed. He hands the work to the team."])}</p>${orb()}${askList("mid")}</section>
        <aside><section class="pn"><h3>${t(["الموافقات", "Approvals"])}${r === "manager" && w ? `<span class="ct">${w}</span>` : ""}</h3>${side}</section>
        <section class="pn"><h3>${t(["المهام الجارية", "Tasks in progress"])}<span class="ct">${tasks.length}</span></h3><ul class="tk">${tasks.slice(0, 3).map(taskRow).join("")}</ul>${link("go", "tasks", t(["كل المهام", "All tasks"]))}</section></aside>
        <section class="pn brief"><h3>${t(["ملخص الصباح", "Morning summary"])}</h3><ul>${brief.map((b) => `<li>${t(b)}</li>`).join("")}</ul></section></div>`;
    },

    ahmed() {
      const list = S.asks[S.role];
      const body = list.length ? list.map((a) => `<div class="v-me">${t(QUESTIONS[a.q].q)}</div><div class="he"><span class="av">${t(["أ", "A"])}</span><div class="an">${a.wait ? passed(a.q) + `<p class="dots" aria-hidden="true"><i></i><i></i><i></i></p>` : answer(a)}</div></div>`).join("")
        : `<div class="he"><span class="av">${t(["أ", "A"])}</span><div class="an"><p>${t(["أهلًا، أنا أحمد. أحوّل سؤالك إلى الشخص المناسب في الفريق وأعود لك بإجابة من بيانات Odoo.", "Hello, I'm Ahmed. I pass your question to the right teammate and come back with an answer from your Odoo data."])}</p></div></div>`;
      return title(t(["أحمد", "Ahmed"]), t(["كل سؤال يصبح مهمة لها رقم. في النظام الفعلي تكتب ما تريد أو تتحدث معه بالصوت.", "Every question becomes a numbered task. In the real system you type anything, or talk to him by voice."])) +
        `<div class="v-chat"><div class="talk">${body}</div><div class="pn pick"><h3>${t(["اختر سؤالًا", "Pick a question"])}</h3>${askList()}</div></div>`;
    },

    messages() {
      const list = S.role === "rep" ? ["sales"] : ["sales", "coll"], cur = list.includes(S.chat) ? S.chat : "sales";
      const C = {
        sales: { n: ["فريق المبيعات", "Sales team"], d: ["عروض الأسعار والطلبات والعملاء", "Quotations, orders and customers"], m: [["sales", ["صباح الخير. سيُرسل عرض السعر إلى العميل د اليوم.", "Good morning. The quotation for Customer D goes out today."]], ["rep", ["طلب العميل أ 120 وحدة من المنتج أ، ويريد خصم 15%.", "Customer A asked for 120 units of Product A. They want a 15% discount."]], ["sales", ["هذا أعلى من حدّنا البالغ 10%، فأرسلته للموافقة.", "That is above our 10% limit, so I have sent it for approval."]]] },
        coll: { n: ["التحصيل", "Collections"], d: ["المحاسبة والمناديب، ومعهم عضو من فريق الذكاء الاصطناعي", "Accounting and reps, with one of the AI team"], m: [["accountant", ["من نتصل به أولًا هذا الأسبوع؟", "Who should we call first this week?"]], ["ai", ["العميل ب: 81,400 ر.س على فاتورتين، والأقدم متأخرة 52 يومًا.", "Customer B: SAR 81,400 on 2 invoices, the oldest 52 days late."]], ["accountant", ["سأتصل بهم اليوم.", "I will call them today."]]] },
      };
      const c = C[cur], who = (p) => (p === "ai" ? NAMES ? ["عماد · فريق الذكاء الاصطناعي", "Imad · AI team"] : ["مسؤول التحصيل · فريق الذكاء الاصطناعي", "Collections Officer · AI team"] : PEOPLE[p]);
      const said = S.said.filter((x) => x.c === cur), a1 = S.approvals[0].st;
      const reply = cur === "coll" ? (S.role === "manager" ? ["thanks", ["شكرًا، أبلغوني بالنتيجة.", "Thank you. Let me know how it goes."]] : null) : S.role === "manager" ? (a1 === "ok" ? ["go", ["تمت الموافقة على الخصم، أكملوا الطلب.", "The discount is approved. Go ahead with the order."]] : a1 === "no" ? ["nogo", ["لن نعطي هذا الخصم. اعرضوا 10%.", "We will not give this discount. Offer 10%."]] : ["look", ["سأراجع الخصم الآن.", "I will look at the discount now."]]) : ["ok", ["وصلت، شكرًا.", "Got it, thank you."]];
      const canSay = reply && !said.some((x) => x.id === reply[0] && x.by === S.role);
      const bubble = (by, text) => `<li class="${by === S.role ? "mine" : ""} ${by === "ai" ? "ai" : ""}"><small>${t(who(by))}</small><p>${t(text)}</p></li>`;
      return title(t(["المراسلات", "Messages"]), t(["محادثات الفريق في مكان واحد مع العمل نفسه.", "The team's conversations, next to the work itself."])) +
        `<div class="msg"><nav class="pn chs" aria-label="${t(["المحادثات", "Conversations"])}">${list.map((k) => `<button type="button" data-act="chat" data-arg="${k}" ${key("chat:" + k)} aria-current="${k === cur}"><b>${t(C[k].n)}</b><small>${t(C[k].d)}</small></button>`).join("")}</nav>
        <section class="pn th"><h3>${t(c.n)}</h3><ul>${c.m.map((m) => bubble(m[0], m[1])).join("")}${said.map((x) => bubble(x.by, x.x)).join("")}</ul>${canSay ? `<div class="rp"><span>${t(["ردّ جاهز", "Ready reply"])}</span>${btn("say", reply[0], t(reply[1]))}</div>` : ""}</section></div>`;
    },

    tasks() {
      const cols = [[["الجديدة", "New"], (x) => x.at < 2 && !x.wait], [["قيد التنفيذ", "In progress"], (x) => x.at > 1 && x.at < 4 && !x.wait], [["بانتظار شخص", "Waiting on someone"], (x) => x.wait], [["منجزة", "Done"], (x) => x.at === 4]];
      const own = S.role === "rep", list = S.tasks.filter((x) => (!own && S.filter === "all") || x.who === S.role);
      const card = (x) => `<li class="${x.id === S.fresh ? "new" : ""}"><b>${t(x.title)}</b>${x.high ? `<em class="warn">${t(["عالية", "High"])}</em>` : ""}<p>${t(PEOPLE[x.who])}</p><p class="due">${icon("clock")}${t(x.due)}<small>${x.id}</small></p>${flow(x.at)}<small class="v-st">${t(FLOW[x.at])}</small>${x.at < 4 ? btn("move", x.id, x.wait ? t(["وصل الرد، تابع", "Reply received, continue"]) : t(NEXT[x.at])) : ""}</li>`;
      return title(t(["المهام", "Tasks"]), own ? t(["المندوب يرى مهامه فقط.", "A rep sees only their own tasks."]) : t(["لكل عمل مسؤول وموعد وخطوات حتى التسليم.", "Every piece of work has an owner, a date and steps to delivery."]), own ? "" : `<div class="seg" role="group" aria-label="${t(["عرض", "Show"])}">${["all", "mine"].map((f) => `<button type="button" data-act="filter" data-arg="${f}" ${key("filter:" + f)} aria-pressed="${S.filter === f}">${f === "all" ? t(["الكل", "All"]) : t(["مهامي", "Mine"])}</button>`).join("")}</div>`) +
        `<div class="v-board">${cols.map(([name, test]) => { const l = list.filter(test); return `<section><h3>${t(name)}<span>${l.length}</span></h3>${l.length ? `<ul>${l.map(card).join("")}</ul>` : `<p class="none">${t(["لا مهام هنا", "No tasks here"])}</p>`}</section>`; }).join("")}</div>`;
    },

    approvals() {
      const boss = S.role === "manager", list = boss ? waiting() : S.approvals.filter((a) => a.by === S.role), log = S.approvals.filter((a) => a.st === "ok" || a.st === "no");
      const card = (a) => `<article class="pn apv"><div class="v-top"><div><p><em>${t(a.kind)}</em> <small>${a.id}</small></p><h3>${t(a.title)}</h3><p>${t(["من", "From"])} ${t(PEOPLE[a.by])}</p></div><strong>${sar(a.v)}</strong></div><p>${t(a.why)}</p><dl><dt>${t(["السبب", "Why it is here"])}</dt><dd>${t(a.rule)}</dd>${a.rec ? `<dt>${t(["توصية أحمد", "Ahmed suggests"])}</dt><dd>${t(a.rec)}</dd>` : ""}</dl>${boss ? `${a.st === "ask" ? `<p class="stt">${t(["أُرسل سؤالك إلى", "Your question went to"])} ${t(PEOPLE[a.by])}.</p>` : ""}<div class="row">${btn("ok", a.id, t(["موافقة", "Approve"]), "pri")}${btn("no", a.id, t(["رفض", "Reject"]), "red")}${a.st === "ask" ? "" : btn("qs", a.id, t(["استفسار", "Ask"]))}</div>` : status(a)}</article>`;
      return title(t(["الموافقات", "Approvals"]), boss ? t(["الخصومات فوق 10% وكل الدفعات تنتظر قرارك. لا يُنفَّذ شيء قبله.", "Discounts above 10% and every payment wait for your decision. Nothing happens before it."]) : t(["يمكنك طلب الموافقة، والمدير هو من يقرر.", "You can ask for an approval. The manager decides."])) +
        (list.length ? `<div class="apvs">${list.map(card).join("")}</div>` : `<div class="pn none v-big">${boss ? t(["انتهيت. لا شيء ينتظر قرارك.", "All done. Nothing is waiting for your decision."]) : t(["ليس لديك طلبات موافقة.", "You have no approval requests."])}</div>`) +
        (boss ? `<section class="pn log"><h3>${t(["السجل", "Log"])}</h3>${log.length ? `<ul>${log.map((a) => `<li><span>${a.id}</span><b>${t(a.title)}</b>${status(a)}</li>`).join("")}</ul>` : `<p class="none">${t(["كل قرار يُسجَّل هنا باسم صاحبه ووقته.", "Every decision is recorded here with who made it and when."])}</p>`}</section>` : "");
    },

    reports() {
      if (S.role === "rep")
        return title(t(["بطاقتي", "My card"]), t(["المندوب يرى عملاءه وأرقامه فقط.", "A rep sees only their own customers and figures."])) +
          `<div class="k4">${kpi(t(["نقاطي", "My score"]), "<b>83</b>", t(["آخر 30 يومًا", "Last 30 days"]), "cyan")}${kpi(t(["مبيعاتي هذا الشهر", "My sales this month"]), big(103600), up(9, t(["عن الشهر الماضي", "on last month"])), "blue")}${kpi(t(["تحصيلي هذا الشهر", "My collections this month"]), big(114100), up(9, t(["عن الشهر الماضي", "on last month"])), "green")}${kpi(t(["عملائي المتأخرون", "My late customers"]), big(38800), invoices(1), "amber")}</div><section class="pn"><h3>${t(["عملائي المتأخرون", "My late customers"])}</h3>${lateTable()}</section>`;
      const tabs = { sales: ["المبيعات والعملاء", "Sales & customers"], money: ["المحاسبة والتحصيل", "Accounting & collections"], reps: ["بطاقات أداء المناديب", "Rep scorecards"] };
      const nav = `<div class="seg wide" role="group" aria-label="${t(["التقارير", "Reports"])}">${Object.keys(tabs).map((k) => `<button type="button" data-act="report" data-arg="${k}" ${key("report:" + k)} aria-pressed="${S.report === k}">${t(tabs[k])}</button>`).join("")}</div>`;
      const max = 418;
      const V = {
        sales: () => `<div class="k4 k3">${kpi(t(["مبيعات هذا الشهر", "Sales this month"]), big(389100), up(7, t(["عن الأيام نفسها من نوفمبر", "on the same days of November"])), "blue")}${kpi(t(["مبيعات هذا العام", "Sales this year"]), big(4281100), t(["قبل الضريبة", "Before VAT"]), "cyan")}${kpi(t(["توقفوا عن الشراء", "Stopped buying"]), `<b>1</b>`, t(["العميل ز، آخر شراء قبل 96 يومًا", "Customer G, last order 96 days ago"]), "amber")}</div>
          <div class="two"><section class="pn"><h3>${t(["المبيعات حسب الشهر", "Sales by month"])} <small>${t(["ألف ر.س", "SAR thousand"])}</small></h3><div class="v-cols" aria-hidden="true">${MONTHS.map(([m, v], i) => `<div class="c ${i === 11 ? "v-now" : ""}" tabindex="-1" data-tip="${t(m)}: ${v}"><i style="height:${(v / max) * 100}%">${i > 9 ? `<b>${v}</b>` : ""}</i><span>${t(m)}</span></div>`).join("")}</div><p class="nt">${t(["ديسمبر حتى 29 من الشهر", "December up to the 29th"])}</p><table class="sr"><caption>${t(["المبيعات حسب الشهر، ألف ر.س", "Sales by month, SAR thousand"])}</caption>${MONTHS.map(([m, v]) => `<tr><th scope="row">${t(m)}</th><td>${v}</td></tr>`).join("")}</table></section>
          <section class="pn"><h3>${t(["أكبر العملاء هذا العام", "Top customers this year"])}</h3>${bars(TOP.map(([c, v]) => [CUST[c], v]), (v) => (EN ? (v >= 1e6 ? (v / 1e6).toFixed(2) + "M" : v / 1e3 + "K") : v >= 1e6 ? (v / 1e6).toFixed(2) + " مليون" : v / 1e3 + " ألف"))}</section></div>`,
        money: () => `<div class="k4">${kpi(t(["إجمالي المتأخر", "Overdue"]), big(170300), t(["4 فواتير تجاوزت موعدها", "4 invoices past their date"]), "amber")}${kpi(t(["محصّل اليوم", "Collected today"]), big(131300), t(["دفعتان", "2 payments"]), "green")}${kpi(t(["محصّل هذا الشهر", "Collected this month"]), big(323900), t(["من كل المناديب", "By all reps"]), "green")}${kpi(t(["لم يستحق بعد", "Not yet due"]), big(316100), t(["يستحق لاحقًا", "Open, due later"]), "blue")}</div>
          <div class="two"><section class="pn"><h3>${t(["أعمار الديون", "Late debts by age"])}</h3>${bars(AGES.map((a) => [a[0], a[1], invoices(a[2])]), (v) => n(v))}</section><section class="pn"><h3>${t(["أكبر المتأخرين", "Largest overdue"])}</h3>${lateTable()}</section></div>`,
        reps: () => `<section class="pn"><h3>${t(["أداء المناديب هذا الشهر", "The reps this month"])}</h3><div class="tb"><table class="rp3"><thead><tr><th>${t(["المندوب", "Rep"])}</th><th>${t(["النقاط من 100", "Score out of 100"])}</th><th class="num">${t(["المبيعات", "Sales"])}</th><th class="num">${t(["التحصيل", "Collected"])}</th></tr></thead><tbody>${REPS.map((r) => `<tr><td>${t(r[0])}</td><td><div class="sc"><b>${r[1]}</b><div><i style="width:${r[1]}%"></i></div></div></td><td class="num">${sar(r[2])}</td><td class="num">${sar(r[3])}</td></tr>`).join("")}</tbody><tfoot><tr><th>${t(["المجموع", "Total"])}</th><td></td><td class="num">${sar(389100)}</td><td class="num">${sar(323900)}</td></tr></tfoot></table></div></section>`,
      };
      return title(t(["التقارير", "Reports"]), source() + t([" · في النظام الفعلي تُصدَّر إلى PDF وExcel", " · the real system exports them to PDF and Excel"])) + nav + V[S.report]();
    },

    team() {
      return title(t(["فريق الذكاء الاصطناعي", "The AI team"]), t(["أحمد في المقدمة، وخلفه فريق لكل منهم عمل محدد.", "Ahmed is at the front, with a team behind him. Each one has a set job."])) +
        `<section class="pn"><h3>${t(["يعملون اليوم", "Working today"])}<span class="ct">8</span></h3><ul class="tm">${TEAM.map((a) => `<li><b>${NAMES || a.id === "exec" ? `${t(a.name)} <small>${t(a.job)}</small>` : t(a.job)}</b><p>${t(a.can)}</p></li>`).join("")}</ul></section><section class="pn"><h3>${t(["قريبًا", "Coming soon"])}<span class="ct off">10</span></h3><p class="sn">${SOON.map(t).join(EN ? ", " : "، ")}</p></section>`;
    },
  };

  /* ---------- approvals and answers ---------- */
  function status(a) {
    const k = a.st || "wait", L = { wait: ["بانتظار المدير", "Waiting for the manager"], ask: ["المدير لديه سؤال", "The manager has a question"], ok: ["وافق المدير", "Approved by the manager"], no: ["رفض المدير", "Rejected by the manager"] };
    return `<p class="stt v-${k}">${t(L[k])}${a.at ? ` · <bdi>${a.at}</bdi>` : ""}</p>`;
  }
  const mate = (id) => TEAM.find((x) => x.id === id);
  const passed = (q) => `<p class="ps">${EN ? `Sure. I've passed it to ${nameOf(mate(QUESTIONS[q].who))}.` : `تمام، حوّلتها ${NAMES ? "ل" : "إلى "}${nameOf(mate(QUESTIONS[q].who))}.`}</p>`;
  function answer(a) {
    const rep = S.role === "rep", foot = (no) => `<p class="v-ft"><span>${t(["من", "From"])} ${nameOf(mate(QUESTIONS[a.q].who))} · ${t(mate(QUESTIONS[a.q].who).dept)}</span><span>${source()}</span><span>${a.id} · ${t(["تم التسليم", "Delivered"])}</span></p>`;
    if (a.q === "late") {
      const text = rep ? ["لديك <b>عميل واحد</b> متأخر، بمبلغ <b>38,800 ر.س</b>. تظهر لك بيانات عملائك فقط.", "You have <b>1 customer</b> who is late, with <b>SAR 38,800</b>. You see your own customers only."] : ["<b>3 عملاء</b> متأخرون، والمجموع <b>170,300 ر.س</b>. الأكبر هو العميل ب.", "<b>3 customers</b> are late, <b>SAR 170,300</b> in total. The largest is Customer B."];
      const cust = rep ? CUST.f : CUST.b, who = rep ? "rep" : "accountant";
      const card = a.card === "ok" ? `<div class="cd v-ok"><p>${icon("check")} ${t(["أُنشئت المهمة", "Task created"])} <b>${a.task}</b></p>${link("go", "tasks", t(["افتحها على اللوحة", "See it on the board"]))}</div>` : a.card === "no" ? `<div class="cd"><p>${t(["تم التجاهل، ولم يُنشأ شيء.", "Dismissed. Nothing was created."])}</p></div>`
        : `<div class="cd"><p><em>${t(["مهمة مقترحة", "Suggested task"])}</em></p><h4>${t([`الاتصال ب${t(cust)} بخصوص المتأخرات`, `Call ${t(cust)} about the late invoices`])}</h4><dl><dt>${t(["المسؤول", "Owner"])}</dt><dd>${t(PEOPLE[who])}</dd><dt>${t(["الموعد", "Due"])}</dt><dd>${t(["غدًا، 10:00 صباحًا", "Tomorrow, 10:00 AM"])}</dd></dl><div class="row">${btn("confirm", a.id, t(["تأكيد", "Confirm"]), "pri")}${btn("dismiss", a.id, t(["تجاهل", "Dismiss"]))}</div><small>${t(["لا يُنشأ شيء قبل أن تؤكد.", "Nothing is created until you confirm."])}</small></div>`;
      return passed(a.q) + `<p>${t(text)}</p>${lateTable()}${foot()}${card}`;
    }
    if (a.q === "sales") {
      const rows = rep ? [51800, 31100, 20700] : [194600, 116700, 77800];
      return passed(a.q) + `<p>${t(rep ? ["مبيعاتك في ديسمبر حتى الآن <b>103,600 ر.س</b>، مقابل 95,000 في الأيام نفسها من نوفمبر، أي <b>أعلى 9%</b>.", "Your December sales so far are <b>SAR 103,600</b>, against 95,000 on the same days of November: <b>up 9%</b>."] : ["مبيعات ديسمبر حتى الآن <b>389,100 ر.س</b>، مقابل 363,600 في الأيام نفسها من نوفمبر، أي <b>أعلى 7%</b>.", "December sales so far are <b>SAR 389,100</b>, against 363,600 on the same days of November: <b>up 7%</b>."])}</p>${bars([[["المنتج أ", "Product A"], rows[0]], [["المنتج ب", "Product B"], rows[1]], [["المنتج ج", "Product C"], rows[2]]], sar)}${foot()}`;
    }
    if (a.q === "cash") {
      if (rep) return `<p>${t(["هذه الأرقام خارج صلاحياتك، فلا أستطيع عرضها. يمكنك أن تسأل عن عملائك ومبيعاتك.", "Those figures are outside your access, so I can't show them. You can ask about your own customers and sales."])}</p>`;
      return passed(a.q) + `<p>${t(["الرصيد المتاح <b>2,204,000 ر.س</b> في 3 حسابات.", "You have <b>SAR 2,204,000</b> across 3 accounts."])}</p>${bars([[["البنك الرئيسي", "Main bank"], 1540000], [["البنك الثاني", "Second bank"], 618000], [["الصندوق", "Cash box"], 46000]], sar)}${foot()}`;
    }
    const w = waiting();
    return passed(a.q) + (w.length ? `<p>${EN ? (w.length === 1 ? "<b>1 request</b> is" : `<b>${w.length} requests</b> are`) + " waiting for you." : w.length === 1 ? "ينتظرك <b>طلب واحد</b>." : "ينتظرك <b>طلبان</b>."}</p><ul class="ls">${w.map((x) => `<li><b>${t(x.title)}</b> <span>${sar(x.v)}</span></li>`).join("")}</ul>${link("go", "approvals", t(["افتح الموافقات", "Open Approvals"]))}` : `<p>${t(["لا شيء. أنهيت كل الموافقات.", "Nothing. You have decided everything."])}</p>`) + foot();
  }

  /* ---------- drawing ---------- */
  root.innerHTML = `<div class="wrap"><div class="vo-body"></div><p class="sr" aria-live="polite"></p></div>`;
  const body = root.querySelector(".vo-body"), live = root.querySelector("[aria-live]");
  function draw(focusTitle) {
    const kept = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    const r = ROLES[S.role], doneN = STEPS.filter((s) => S.done[s.id]).length, next = STEPS.find((s) => !S.done[s.id]);
    const count = { approvals: S.role === "manager" ? waiting().length : 0 };
    body.innerHTML = `
      <div class="lead2"><div class="v-who" role="group" aria-label="${t(["ادخل بصفة", "Sign in as"])}"><span>${t(["ادخل بصفة", "Sign in as"])}</span>${Object.keys(ROLES).map((k) => `<button type="button" data-act="role" data-arg="${k}" ${key("role:" + k)} aria-pressed="${k === S.role}">${t(ROLES[k].n)}</button>`).join("")}</div>
      <p class="pg">${doneN === STEPS.length ? t(["جرّبت كل الخطوات", "You tried every step"]) : EN ? `${doneN} of ${STEPS.length} steps tried` : `جرّبت ${doneN} من ${STEPS.length}`}</p></div>
      <ol class="steps2">${STEPS.map((s) => `<li class="${S.done[s.id] ? "v-ok" : ""} ${s === next ? "next" : ""}"><button type="button" data-act="step" data-arg="${s.id}" ${key("step:" + s.id)}><i>${S.done[s.id] ? icon("check") : STEPS.indexOf(s) + 1}</i><span>${t(s.n)}</span></button></li>`).join("")}</ol>
      <div class="vo-app"><div class="bar"><b>${t(["المكتب الافتراضي", "Virtual Office"])}</b><span>${t(["شركة تجارية تجريبية", "Sample trading company"])}</span><em>${t(["بيانات تجريبية", "Sample data"])}</em><strong>${t(r.n)}<small>${t(r.sub)}</small></strong></div>
      <nav class="rail" aria-label="${t(["شاشات المكتب", "Office screens"])}">${r.see.map((k) => `<button type="button" data-act="go" data-arg="${k}" ${key("nav:" + k)} aria-current="${k === S.screen ? "page" : "false"}">${icon(k)}<span>${t(SCREENS[k])}</span>${count[k] ? `<i class="ct">${count[k]}</i>` : ""}</button>`).join("")}</nav>
      <div class="scr s-${S.screen}">${VIEW[S.screen]()}</div></div>
      <div class="end"><p>${t(["نسخة مبسّطة من النظام الفعلي. لا تتصل بأي نظام ولا ترسل شيئًا.", "A simplified copy of the real system. It connects to nothing and sends nothing."])}</p><div>${btn("reset", "all", t(["ابدأ من جديد", "Start again"]))}<a class="btn" href="${typeof PATHS === "object" ? PATHS.book : "/diagnostic-session"}">${t(["احجز عرضًا لشركتك", "Book a demo for your company"])}</a></div></div>`;
    if (focusTitle) body.querySelector(".ttl")?.focus({ preventScroll: true });
    else if (kept) [...body.querySelectorAll("[data-k]")].find((e) => e.dataset.k === kept)?.focus({ preventScroll: true });
    S.fresh = null;
  }
  const say = (p) => { live.textContent = ""; setTimeout(() => (live.textContent = t(p)), 60); };
  /** Brings the top of the app onto the screen when a change of screen would happen above it. */
  function show() {
    const top = body.querySelector(".vo-app").getBoundingClientRect().top;
    if (top < 60 || top > innerHeight * 0.6) scrollTo({ top: scrollY + top - 104, behavior: calm ? "auto" : "smooth" });
  }
  const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const go = (screen) => { S.screen = ROLES[S.role].see.includes(screen) ? screen : "home"; if (S.screen === "reports" && S.report === "money" && S.role !== "rep") S.done.report = 1; };

  let timer = 0;
  const ACT = {
    go(k) { go(k); draw(true); show(); },
    role(k) { S.role = k; if (k === "rep") S.done.role = 1; go(S.screen); draw(); say([`دخلت بصفة ${ROLES[k].n[0]}`, `Signed in as ${ROLES[k].n[1]}`]); },
    step(id) { const s = STEPS.find((x) => x.id === id); if (s.role) S.role = s.role; if (s.report) S.report = s.report; if (id === "role") S.done.role = 1; go(s.screen); draw(true); show(); },
    ask(q) {
      clearTimeout(timer);
      S.asks[S.role] = S.asks[S.role].filter((x) => x.q !== q && !x.wait);
      const a = { q, id: "M-" + S.num++, wait: true }, role = S.role;
      S.asks[role].push(a);
      const finish = () => { a.wait = false; S.busy = null; if (q === "late") S.done.ask = 1; S.role === role && go("ahmed"); draw(); reveal(); say(["وصلت الإجابة", "The answer is ready"]); };
      if (calm) return finish();
      S.busy = q;
      draw();
      if (S.screen === "ahmed") reveal();
      timer = setTimeout(finish, 1100);
    },
    confirm(id) {
      const a = S.asks[S.role].find((x) => x.id === id), rep = S.role === "rep";
      a.card = "ok"; a.task = "M-" + S.num++;
      S.tasks.unshift({ id: a.task, title: rep ? ["الاتصال بالعميل و بخصوص المتأخرات", "Call Customer F about the late invoices"] : ["الاتصال بالعميل ب بخصوص المتأخرات", "Call Customer B about the late invoices"], who: rep ? "rep" : "accountant", due: ["غدًا", "tomorrow"], at: 1, high: true });
      S.done.task = 1; S.fresh = a.task; draw(); say(["أُنشئت المهمة " + a.task, "Task " + a.task + " created"]);
    },
    dismiss(id) { S.asks[S.role].find((x) => x.id === id).card = "no"; draw(); },
    move(id) { const x = S.tasks.find((y) => y.id === id); if (x.wait) x.wait = false; else x.at++; if (x.at === 4) x.due = ["أُنجزت الآن", "done just now"]; S.done.move = 1; S.fresh = id; draw(); say([`${t(x.title)}: ${FLOW[x.at][0]}`, `${t(x.title)}: ${FLOW[x.at][1]}`]); },
    ok(id) { decide(id, "ok"); }, no(id) { decide(id, "no"); }, qs(id) { S.approvals.find((a) => a.id === id).st = "ask"; draw(); say(["أُرسل السؤال", "Question sent"]); },
    say(id) { const L = { thanks: ["شكرًا، أبلغوني بالنتيجة.", "Thank you. Let me know how it goes."], go: ["تمت الموافقة على الخصم، أكملوا الطلب.", "The discount is approved. Go ahead with the order."], nogo: ["لن نعطي هذا الخصم. اعرضوا 10%.", "We will not give this discount. Offer 10%."], look: ["سأراجع الخصم الآن.", "I will look at the discount now."], ok: ["وصلت، شكرًا.", "Got it, thank you."] }; S.said.push({ id, by: S.role, c: S.role === "rep" ? "sales" : S.chat, x: L[id] }); draw(); },
    chat(k) { S.chat = k; draw(); }, filter(f) { S.filter = f; draw(); },
    report(k) { S.report = k; go("reports"); draw(); },
    reset() { clearTimeout(timer); S = fresh(); draw(true); show(); },
  };
  function decide(id, st) {
    const a = S.approvals.find((x) => x.id === id);
    a.st = st; a.at = clock();
    if (id === "A-1") S.done.approve = 1;
    draw(); say(st === "ok" ? ["تمت الموافقة", "Approved"] : ["تم الرفض", "Rejected"]);
  }
  /** Shows the newest question at the top of the screen, so its answer is read from the start. */
  function reveal() {
    const last = [...body.querySelectorAll(".v-me")].pop();
    if (!last) return;
    const y = last.getBoundingClientRect().top;
    if (y < 90 || y > innerHeight * 0.55) scrollTo({ top: scrollY + y - 110, behavior: calm ? "auto" : "smooth" });
  }
  body.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b) ACT[b.dataset.act](b.dataset.arg); });
  draw();
})();
