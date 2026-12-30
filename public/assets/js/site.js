/* ICX website script (Satria's Alternative 5).
   Loaded after the settings (CONFIG, PATHS) that the page writes from src/config.ts. No dependencies.

   Changed for the multi-page site: each page and language has its own address, built from Satria's markup
   (Arabic at "/", English under "/en"), so the language switch and the #routes are links now, the footer and
   contact details are filled in at build time, and every demo starts only on the page that has it.

   Sections, in order:
     language ................ read from <html lang>
     small-screen menu
     reveal .................. fade-in of .rv elements on scroll
     animated faceted background (canvas.bg)
     demo 1: operating model . hero diagram and its event log (OPN, OPX, OPE)
     agents by department .... job descriptions (AG) and the home directory
     a working day ........... day log (DAY)
     demo 2: chat agent ...... (CHAT)
     demo 3: virtual office .. (DESKS)
     practice areas, demo 4: photo to draft, authority matrix
     booking form ............ builds a WhatsApp message; it sends and stores nothing itself
   Every text that appears in both languages is written as T('Arabic', 'English'). */

const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* ---------- language: each language has its own pages; the EN / عربي link opens the same page in the other one ---------- */
const LANG = document.documentElement.lang === "en" ? "en" : "ar";
const T = (ar, en) => (LANG === "ar" ? ar : en);

/* ---------- small-screen menu ---------- */
const menuBtn = $("#menuBtn"),
  closeMenu = () => {
    $(".nav").classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  };
menuBtn.onclick = () => {
  const o = $(".nav").classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", o);
};
addEventListener("click", (e) => {
  if (!e.target.closest(".nav")) closeMenu();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});

/* ---------- reveal ---------- */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12 },
);
function observe() {
  $$(".page.on .rv:not(.in)").forEach((e, i) => {
    e.style.transitionDelay = (i % 4) * 80 + "ms";
    io.observe(e);
  });
}

/* ---------- animated faceted background ----------
   Smoothness (added for the live site): a canvas is drawn only while it is on screen, at most about 30 times a
   second (the motion is slow, so it looks the same), at no more than 1.5x pixel density, and not at all while the
   tab is hidden. With "reduce motion" switched on it is drawn once and stays still. */
const mouse = { x: -999, y: -999 };
addEventListener(
  "pointermove",
  (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  },
  { passive: true },
);
const stillBg = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fields = $$("canvas.bg").map((c) => ({ c, x: c.getContext("2d"), cells: [], seen: false }));
const bgSeen = new IntersectionObserver((es) => {
  es.forEach((e) => {
    const f = fields.find((g) => g.c === e.target);
    if (f) f.seen = e.isIntersecting;
  });
  wake();
});
fields.forEach((f) => bgSeen.observe(f.c));
let bgLoop = 0,
  bgLast = 0;
function wake() {
  if (!bgLoop && !document.hidden && fields.some((f) => f.seen)) bgLoop = requestAnimationFrame(draw);
}
document.addEventListener("visibilitychange", wake);
function sizeAll() {
  fields.forEach((f) => {
    const r = f.c.getBoundingClientRect();
    if (!r.width) return;
    const d = Math.min(devicePixelRatio || 1, 1.5);
    f.c.width = r.width * d;
    f.c.height = r.height * d;
    f.x.setTransform(d, 0, 0, d, 0, 0);
    f.w = r.width;
    f.h = r.height;
    const R = 58,
      dx = R * Math.sqrt(3) + 8,
      dy = R * 1.5 + 7;
    f.R = R;
    f.cells = [];
    let row = 0;
    for (let y = -R * 0.3; y < f.h + R; y += dy, row++)
      for (let x = (row % 2 ? dx / 2 : 0) - dx * 0.3; x < f.w + R; x += dx)
        f.cells.push({
          x,
          y,
          p: Math.random() * 6.28,
          s: 0.25 + Math.random() * 0.55,
          k: Math.random() < 0.05 ? "y" : Math.random() < 0.28 ? "b" : "n",
        });
  });
}
const V = [90, 30, -30, -90, -150, 150].map((a) => [Math.cos((a * Math.PI) / 180), -Math.sin((a * Math.PI) / 180)]);
function facet(x, cx, cy, R, ids, fill) {
  x.beginPath();
  ids.forEach((i, n) => {
    const p = i < 0 ? [0, 0] : V[i];
    x[n ? "lineTo" : "moveTo"](cx + p[0] * R, cy + p[1] * R);
  });
  x.closePath();
  x.fillStyle = fill;
  x.fill();
}
function draw(t) {
  bgLoop = 0;
  if (document.hidden) return;
  const on = fields.filter((f) => f.seen && f.w && f.c.offsetParent !== null);
  if (!on.length) return;
  if (!stillBg) bgLoop = requestAnimationFrame(draw);
  if (t - bgLast < 32 && !stillBg) return;
  bgLast = t;
  on.forEach((f) => {
    const x = f.x,
      R = f.R,
      b = f.c.getBoundingClientRect();
    x.clearRect(0, 0, f.w, f.h);
    f.cells.forEach((c) => {
      const md = Math.hypot(mouse.x - b.left - c.x, mouse.y - b.top - c.y),
        near = Math.max(0, 1 - md / 260),
        w = (Math.sin(t * 0.0006 * c.s + c.p) + 1) / 2,
        a = 0.035 + near * 0.16;
      x.strokeStyle = "rgba(255,255,255," + a * 1.6 + ")";
      x.lineWidth = 1;
      x.beginPath();
      V.forEach((p, i) => x[i ? "lineTo" : "moveTo"](c.x + p[0] * R, c.y + p[1] * R));
      x.closePath();
      x.moveTo(c.x + V[5][0] * R, c.y + V[5][1] * R);
      x.lineTo(c.x + V[2][0] * R, c.y + V[2][1] * R);
      x.moveTo(c.x + V[4][0] * R, c.y + V[4][1] * R);
      x.lineTo(c.x + V[1][0] * R, c.y + V[1][1] * R);
      x.stroke();
      if (c.k === "b") facet(x, c.x, c.y, R, [5, 0, 1, -1], "rgba(47,111,222," + (w * 0.34 + near * 0.3) + ")");
      if (c.k === "y") facet(x, c.x, c.y, R, [1, 2, -1], "rgba(227,167,47," + (w * 0.3 + near * 0.45) + ")");
      if (near > 0.05) facet(x, c.x, c.y, R, [2, 3, 4, -1], "rgba(255,255,255," + near * 0.08 + ")");
    });
  });
}
let resizing = 0;
addEventListener("resize", () => {
  clearTimeout(resizing);
  resizing = setTimeout(() => {
    sizeAll();
    bgLast = 0;
    wake();
  }, 150);
});

/* ---------- demo 1: operating model ---------- */
const OPC = [280, 372],
  OPA = [60, 0, -60, -120, 180, 120],
  OPN = [
    [
      ["المبيعات", "والتسويق"],
      ["Sales &", "marketing"],
    ],
    [["المالية"], ["Finance"]],
    [
      ["المخزون", "والمشتريات"],
      ["Supply", "chain"],
    ],
    [
      ["الموارد", "البشرية"],
      ["Human", "resources"],
    ],
    [
      ["المشاريع", "والمهام"],
      ["Projects", "& tasks"],
    ],
    [
      ["خدمة", "العملاء"],
      ["Customer", "care"],
    ],
  ],
  OPX = [
    [["واتساب · المتجر"], ["WhatsApp · Store"]],
    [
      ["فاتورة", "البنوك"],
      ["Fatoora", "Banks"],
    ],
    [["الشحن · المورّدون"], ["Carriers · Suppliers"]],
    [["قوى · مدد"], ["Qiwa · Mudad"]],
    [
      ["البريد", "التقويم"],
      ["Email", "Calendar"],
    ],
    [["واتساب · البوابة"], ["WhatsApp · Portal"]],
  ],
  OPG = [
    ["الامتثال", "Compliance", 132, 64],
    ["الرقابة", "Control", 280, 150],
    ["المخاطر", "Risk", 428, 64],
  ],
  OPT = [
    ["حوكمة", "GOVERNANCE"],
    ["تكامل", "INTEGRATION"],
    ["وكيل المالية", "FINANCE AGENT"],
    ["سجل الامتثال", "COMPLIANCE REGISTER"],
    ["سجل الرقابة", "CONTROL REGISTER"],
    ["سجل المخاطر", "RISK REGISTER"],
    ["وكيل المبيعات", "SALES AGENT"],
    ["وكيل التسويق", "MARKETING AGENT"],
    ["وكيل خدمة العملاء", "CUSTOMER CARE AGENT"],
    ["وكيل المهام", "TASK AGENT"],
    ["وكيل الإمداد", "SUPPLY AGENT"],
    ["وكيل الموارد البشرية", "HR AGENT"],
    ["المساعد التنفيذي", "EXECUTIVE ASSISTANT"],
  ],
  OPE = [
    {
      t: 12,
      p: "-a -b -c1",
      g: -1,
      ar: "الموجز الصباحي أُرسل إلى الإدارة: المبيعات، والتحصيل، والسيولة.",
      en: "The morning brief was sent to management: sales, collection and liquidity.",
    },
    {
      t: 6,
      p: "x0 c0 b a",
      g: -1,
      ar: "استفسار وارد عبر واتساب أُهِّل وأُسند إلى مندوب المنطقة.",
      en: "An enquiry received on WhatsApp was qualified and assigned to the area representative.",
    },
    {
      t: 0,
      p: "c2 b a",
      g: 1,
      ar: "أمر شراء بقيمة 72,000 ريال أُحيل إلى المدير العام وفق مصفوفة الصلاحيات.",
      en: "A SAR 72,000 purchase order was routed to the general manager under the authority matrix.",
    },
    {
      t: 8,
      p: "x5 c5 -c5 -x5",
      g: -1,
      ar: "عميل سأل عن شحنته بعد انتهاء الدوام، وأُجيب من بيانات النظام.",
      en: "A customer asked about a shipment after hours and was answered from system data.",
    },
    {
      t: 1,
      p: "x1 c1",
      g: -1,
      ar: "فاتورة ضريبية اعتُمدت من منصة «فاتورة» لحظة إصدارها.",
      en: "A tax invoice was cleared by Fatoora at the moment of issue.",
    },
    {
      t: 9,
      p: "-a -b -c4 -x4",
      g: -1,
      ar: "مهمة تأخرت يومين: ذُكّر صاحبها، ثم صُعّدت إلى مديره المباشر.",
      en: "A task two days overdue: the owner was reminded, then it was escalated to the line manager.",
    },
    {
      t: 2,
      p: "x0 c0 -c1",
      g: -1,
      ar: "إيصال مصوَّر عبر واتساب تحوّل إلى مسودة سند قبض بانتظار اعتماد المراجع.",
      en: "A receipt photographed on WhatsApp became a draft voucher awaiting the reviewer.",
    },
    {
      t: 5,
      p: "c0 b a g2",
      g: 2,
      ar: "عميل تجاوز حدّه الائتماني، وعُلّق أمر البيع آلياً.",
      en: "A customer exceeded the credit limit; the sales order was held automatically.",
    },
    {
      t: 7,
      p: "-a -b -c0",
      g: -1,
      ar: "حملة للعملاء المتوقفين عن الشراء أُعدّت، وتنتظر اعتماد مدير التسويق.",
      en: "A campaign for lapsed customers was drafted and awaits the marketing manager.",
    },
    {
      t: 1,
      p: "x2 c2",
      g: -1,
      ar: "حالة الحاوية حُدّثت من شركة الشحن، وعُدّل موعد الاستلام في المستودع.",
      en: "Container status was updated by the carrier and the warehouse receipt date adjusted.",
    },
    {
      t: 2,
      p: "c1 -c0 -x0",
      g: -1,
      ar: "تذكير بفاتورة مستحقة أُرسل إلى العميل، وأُبلغ مندوبه.",
      en: "A reminder of an invoice due was sent to the customer and the representative informed.",
    },
    {
      t: 4,
      p: "c0 b a",
      g: 1,
      ar: "محاولة تصدير قائمة العملاء رُفضت وسُجّلت باسم المستخدم ووقتها.",
      en: "An attempt to export the customer list was refused and logged with user and time.",
    },
    {
      t: 8,
      p: "x5 c5 -c4",
      g: -1,
      ar: "شكوى عميل سُجّلت تذكرة، وأُسندت إلى مسؤول له موعد إغلاق.",
      en: "A customer complaint was logged as a ticket and assigned to an owner with a closing date.",
    },
    {
      t: 3,
      p: "a g0 -b -c3 -x3",
      g: 0,
      ar: "ملف حماية الأجور رُفع إلى «مدد» مطابقاً لمسير الرواتب.",
      en: "The wage-protection file was submitted to Mudad, matching the payroll run.",
    },
    {
      t: 6,
      p: "x0 c0 -c0 -x0",
      g: -1,
      ar: "عرض سعر أُعدّ من طلب عبر واتساب، وأُرسل إلى المندوب للاعتماد.",
      en: "A quotation was prepared from a WhatsApp request and sent to the representative for approval.",
    },
    {
      t: 10,
      p: "c2 b a g2",
      g: 2,
      ar: "صنف سينفد خلال ستة أيام ومدة توريده تسعة: رُفع تنبيه واقتُرح أمر شراء.",
      en: "An item will run out in six days against a nine-day lead time: alert raised, purchase order proposed.",
    },
    {
      t: 9,
      p: "x4 c4",
      g: -1,
      ar: "محضر اجتماع تحوّل إلى مهام، لكل مهمة مسؤول وموعد.",
      en: "Meeting minutes were turned into tasks, each with an owner and a date.",
    },
    {
      t: 11,
      p: "c3 b a g0",
      g: 0,
      ar: "إقامة موظف تنتهي خلال ثلاثين يوماً: نُبّه مدير الموارد البشرية.",
      en: "An employee’s residence permit expires in thirty days: the HR manager was alerted.",
    },
    {
      t: 10,
      p: "-a -b -c2 -x2",
      g: -1,
      ar: "مورّد ذُكّر بموعد توريد يحلّ بعد ثلاثة أيام.",
      en: "A supplier was reminded of a delivery due in three days.",
    },
    {
      t: 4,
      p: "c1 b a",
      g: 1,
      ar: "قيد عُدّل بعد اعتماده: أُعيد إلى المراجع مع بيان التغيير.",
      en: "An entry was changed after approval: returned to the reviewer with the change shown.",
    },
    {
      t: 1,
      p: "x1 c1",
      g: -1,
      ar: "كشف الحساب البنكي استُورد وطُوبق مع الدفاتر آلياً.",
      en: "The bank statement was imported and reconciled with the books automatically.",
    },
  ];
const HX = (cx, cy, r) =>
  [90, 30, -30, -90, -150, 150]
    .map((a) => (cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1) + "," + (cy - r * Math.sin((a * Math.PI) / 180)).toFixed(1))
    .join(" ");
const OPS = {};
let OPW = [];
/* Phones get their own arrangement: the ring shrinks to 6 to 8 px words on a small screen. Here one unit is about one
   pixel, and each system stands above or below its department. Same parts and ids, so the events work on both. */
const opPhone = matchMedia("(max-width: 600px)");
const OPM = {
  core: [180, 356, 54],
  hub: [180, 66, 46],
  r: 47,
  nd: [[284, 244], [306, 356], [284, 514], [76, 514], [54, 356], [76, 244]],
  gv: [[56, 66], [180, 138], [304, 66]],
};
function opInit() {
  if (!$("#opSvg")) return;
  const ph = opPhone.matches,
    core = ph ? OPM.core : [...OPC, 50],
    hub = ph ? OPM.hub : [280, 64, 43],
    nr = ph ? OPM.r : 41,
    gp = OPG.map((g, i) => (ph ? OPM.gv[i] : [g[2], g[3]]));
  $("#opSvg").setAttribute("viewBox", ph ? "0 -14 360 650" : "0 -14 560 622");
  $("#opSvg").classList.toggle("phone", ph);
  /* the point just outside a hexagon, on the way to another point */
  const rim = (x, y, r, to) => {
    const a = Math.atan2(to[1] - y, to[0] - x),
      d = (r * 0.866) / Math.cos(a - (Math.round((a * 3) / Math.PI) * Math.PI) / 3) + 3;
    return [x + d * Math.cos(a), y + d * Math.sin(a)];
  };
  const P = (r, a) => [OPC[0] + r * Math.cos((a * Math.PI) / 180), OPC[1] - r * Math.sin((a * Math.PI) / 180)],
    L = (id, a, b) => {
      OPS[id] = [a[0], a[1], b[0], b[1]];
      return (
        '<line class="lk" id="l' +
        id +
        '" x1="' +
        a[0].toFixed(1) +
        '" y1="' +
        a[1].toFixed(1) +
        '" x2="' +
        b[0].toFixed(1) +
        '" y2="' +
        b[1].toFixed(1) +
        '"/>'
      );
    };
  const tx = (x, y, lines, fs) =>
    lines
      .map(
        (l, i) =>
          '<text x="' +
          x +
          '" y="' +
          (y + fs * 0.36 + (i - (lines.length - 1) / 2) * (fs + 3)).toFixed(1) +
          '" text-anchor="middle" font-size="' +
          fs +
          '">' +
          l +
          "</text>",
      )
      .join("");
  const wOf = (s) => (ph ? s.length * 6.3 + 20 : s.length * (LANG === "ar" ? 6.9 : 6.6) + 26),
    XL = (i) => T(OPX[i][0], OPX[i][1]);
  let s = ph ? "" : '<circle class="ring" cx="280" cy="372" r="212"/>';
  const nd = OPA.map((a, i) => (ph ? OPM.nd[i] : P(114, a))),
    exH = (i) => (XL(i).length > 1 ? (ph ? 42 : 46) : ph ? 26 : 28),
    ex = OPA.map((a, i) => {
      if (!ph) return P(212, a);
      const w = Math.max(...XL(i).map(wOf)),
        up = OPM.nd[i][1] < core[1];
      return [Math.min(352 - w / 2, Math.max(8 + w / 2, nd[i][0])), nd[i][1] + (up ? -1 : 1) * (nr + 14 + exH(i) / 2)];
    });
  /* links end at the edge of each shape, never under it */
  OPA.forEach((a, i) => {
    const horiz = a === 0 || a === 180,
      w = Math.max(...XL(i).map(wOf));
    OPW[i] = w;
    if (ph) {
      const n = nd[i],
        up = ex[i][1] < n[1] ? -1 : 1;
      s += L("c" + i, rim(n[0], n[1], nr, core), rim(...core, n)) + L("x" + i, [n[0], ex[i][1] - up * (exH(i) / 2 + 2)], [n[0], n[1] + up * (nr + 2)]);
      return;
    }
    s += L("c" + i, P(114 - 38.5, a), P(46.3, a));
    s += L("x" + i, P(212 - (horiz ? w / 2 + 3 : 19), a), P(114 + 38.5, a));
  });
  const wc = OPG.map((g) => wOf(T(g[0], g[1])));
  s += ph
    ? L("b", [core[0], core[1] - core[2] - 3], [core[0], gp[1][1] + 16]) +
      L("a", [core[0], gp[1][1] - 16], [core[0], hub[1] + hub[2] + 2]) +
      L("g0", rim(...hub, gp[0]), [gp[0][0] + wc[0] / 2 + 3, gp[0][1]]) +
      L("g2", rim(...hub, gp[2]), [gp[2][0] - wc[2] / 2 - 3, gp[2][1]])
    : L("b", [280, 319], [280, 167]) +
      L("a", [280, 133], [280, 107]) +
      L("g0", [242.4, 64], [OPG[0][2] + wc[0] / 2 + 3, 64]) +
      L("g2", [317.6, 64], [OPG[2][2] - wc[2] / 2 - 3, 64]);
  OPA.forEach((a, i) => {
    const p = ex[i],
      w = OPW[i],
      ls = XL(i),
      h = exH(i);
    s +=
      '<g class="ex" id="ex' +
      i +
      '"><rect x="' +
      (p[0] - w / 2).toFixed(1) +
      '" y="' +
      (p[1] - h / 2).toFixed(1) +
      '" width="' +
      w.toFixed(1) +
      '" height="' +
      h +
      '" rx="14"/>' +
      tx(p[0].toFixed(1), p[1], ls, 12) +
      "</g>";
  });
  /* every department carries its own agent: the yellow marker on its corner */
  OPA.forEach((a, i) => {
    const p = nd[i],
      bx = (p[0] + nr * 0.866).toFixed(1),
      by = (p[1] - nr / 2).toFixed(1);
    s +=
      '<g class="nd" id="nd' +
      i +
      '"><polygon points="' +
      HX(p[0], p[1], nr) +
      '"/>' +
      tx(p[0].toFixed(1), p[1], T(OPN[i][0], OPN[i][1]), 13) +
      '<circle class="bdr" cx="' +
      bx +
      '" cy="' +
      by +
      '" r="7" style="animation-delay:' +
      i * 0.45 +
      's"/><circle class="bd" cx="' +
      bx +
      '" cy="' +
      by +
      '" r="6"/></g>';
  });
  OPG.forEach((g, i) => {
    s +=
      '<g class="gv" id="gv' +
      i +
      '"><rect x="' +
      (gp[i][0] - wc[i] / 2).toFixed(1) +
      '" y="' +
      (gp[i][1] - 14) +
      '" width="' +
      wc[i].toFixed(1) +
      '" height="28" rx="5"/>' +
      tx(...gp[i], [T(g[0], g[1])], 12.5) +
      "</g>";
  });
  s +=
    '<g class="core"><polygon points="' +
    HX(...core) +
    '"/><text x="' +
    core[0] +
    '" y="' +
    (core[1] - 1) +
    '" text-anchor="middle" font-size="21">ERP</text><text x="' +
    core[0] +
    '" y="' +
    (core[1] + (ph ? 18 : 16)) +
    '" text-anchor="middle" font-size="' +
    (ph ? 12 : 9) +
    '">' +
    T("أي نظام مؤسسي", "any system") +
    "</text></g>";
  s +=
    '<g class="ag" id="opAg"><circle class="halo" cx="' +
    hub[0] +
    '" cy="' +
    hub[1] +
    '" r="' +
    (hub[2] + 1) +
    '"/><polygon points="' +
    HX(...hub) +
    '"/>' +
    tx(hub[0], hub[1], T(["وكيل ذكي", "مخصّص"], ["Custom", "AI agent"]), 12.5) +
    '</g><text class="agc" x="' +
    hub[0] +
    '" y="' +
    (ph ? 6 : 2) +
    '" text-anchor="middle">' +
    T("مركز معلومات المنشأة", "Company information centre") +
    "</text>";
  s +=
    '<g class="lg"><circle class="bd" cx="' +
    (ph ? T(280, 52) : T(388, 146)) +
    '" cy="' +
    (ph ? 622 : 596) +
    '" r="5"/><text x="' +
    core[0] +
    '" y="' +
    (ph ? 626 : 600) +
    '" text-anchor="middle">' +
    T("وكيل ذكاء اصطناعي يعمل داخل الإدارة", "An AI agent working inside the department") +
    "</text></g>";
  s += '<circle id="opDot" r="5" fill="#E3A72F" opacity="0"><animateMotion id="opMo" dur="2s" repeatCount="indefinite" path="M0 0"/></circle>';
  $("#opSvg").innerHTML = s;
  $("#opReg").innerHTML = "";
}
let di = 0,
  dT = [];
function opmodel() {
  if (!$("#opSvg")) return;
  const ev = OPE[di % OPE.length];
  di++;
  $$("#opSvg .hot").forEach((e) => e.classList.remove("hot"));
  const hot = (id) => {
    const e = document.getElementById(id);
    e && e.classList.add("hot");
  };
  let path = "";
  ev.p.split(" ").forEach((k) => {
    const rev = k[0] === "-",
      id = rev ? k.slice(1) : k,
      q = OPS[id];
    if (!q) return;
    hot("l" + id);
    path += (rev ? "M" + q[2] + " " + q[3] + "L" + q[0] + " " + q[1] : "M" + q[0] + " " + q[1] + "L" + q[2] + " " + q[3]) + " ";
    if (id[0] === "c" || id[0] === "x") hot("nd" + id[1]);
    if (id[0] === "x") hot("ex" + id[1]);
    if (id === "a") hot("opAg");
  });
  if (ev.g >= 0) hot("gv" + ev.g);
  const dot = $("#opDot"),
    mo = $("#opMo");
  mo.setAttribute("path", path.trim());
  dot.setAttribute("opacity", "1");
  try {
    mo.beginElement();
  } catch (e) {}
  const now = new Date(),
    row = document.createElement("div");
  row.innerHTML =
    "<small>" +
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0") +
    " · " +
    T(OPT[ev.t][0], OPT[ev.t][1]) +
    "</small><p>" +
    T(ev.ar, ev.en) +
    "</p>";
  const reg = $("#opReg");
  reg.insertBefore(row, reg.firstChild);
  while (reg.children.length > 3) reg.lastChild.remove();
  dT.push(setTimeout(opmodel, 4300));
}
/* a phone turned on its side, or a resized window: draw the other arrangement */
opPhone.addEventListener("change", () => {
  dT.forEach(clearTimeout);
  dT.length = 0;
  opInit();
  opmodel();
});
/* the panel follows the pointer a little */
(() => {
  const h = $(".hero"),
    b = $("#board");
  if (!h || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  h.addEventListener("pointermove", (e) => {
    const r = h.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    b.style.transform = "perspective(1300px) rotateY(" + (x * 9).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)";
  });
  h.addEventListener("pointerleave", () => (b.style.transform = ""));
})();
/* ---------- agents by department ---------- */
const AG = [
  {
    n: ["المبيعات", "Sales"],
    r: ["وكيل المبيعات", "Sales agent"],
    to: ["مدير المبيعات", "Sales manager"],
    ch: ["واتساب · البريد · النظام المؤسسي", "WhatsApp · Email · ERP"],
    s: ["يؤهّل الاستفسارات، ويُعدّ عروض الأسعار ويتابعها حتى تُغلق.", "Qualifies enquiries, prepares quotations and follows them to a close."],
    d: [
      [
        "استقبال الاستفسارات الواردة وتأهيلها وإسنادها إلى المندوب المختص",
        "Receives incoming enquiries, qualifies them and assigns them to the right representative",
      ],
      ["إعداد عروض الأسعار من الأصناف والأسعار المعتمدة في النظام", "Prepares quotations from the items and prices approved in the system"],
      ["متابعة العروض المفتوحة وتذكير العميل والمندوب بها", "Follows up open quotations and reminds the customer and the representative"],
      ["تسجيل أوامر البيع من الرسائل والمستندات المصوَّرة", "Records sales orders from messages and photographed documents"],
      ["تقرير يومي بالمبيعات والفرص المتوقفة", "A daily report on sales and stalled opportunities"],
    ],
    h: [
      ["الخصومات خارج حدود الصلاحية", "Discounts beyond delegated limits"],
      ["العملاء المتجاوزون لحدّهم الائتماني", "Customers over their credit limit"],
      ["التفاوض والشروط الخاصة", "Negotiation and special terms"],
    ],
    k: [
      ["زمن الرد على الاستفسار", "Enquiry response time"],
      ["العروض المتابَعة", "Quotations followed up"],
      ["الفرص المتوقفة", "Stalled opportunities"],
    ],
  },
  {
    n: ["التسويق", "Marketing"],
    r: ["وكيل التسويق", "Marketing agent"],
    to: ["مدير التسويق", "Marketing manager"],
    ch: ["واتساب · البريد · الرسائل النصية", "WhatsApp · Email · SMS"],
    s: [
      "يقسّم العملاء من سجل الشراء، ويُعدّ الحملات ويقيس نتائجها.",
      "Segments customers from purchase history, prepares campaigns and measures results.",
    ],
    d: [
      ["تقسيم العملاء إلى شرائح بحسب سجل الشراء في النظام", "Segments customers by their purchase history in the system"],
      ["إعداد مسودات الحملات والرسائل، وجدولتها بعد الاعتماد", "Drafts campaigns and messages and schedules them once approved"],
      ["حملات إعادة التفعيل للعملاء المتوقفين عن الشراء", "Reactivation campaigns for customers who have stopped buying"],
      ["متابعة الردود وتحويل المهتمين إلى وكيل المبيعات", "Tracks replies and passes interested customers to the sales agent"],
      ["تقرير نتائج الحملة: المُرسَل، والردود، والطلبات الناتجة", "A campaign report: messages sent, replies and resulting orders"],
    ],
    h: [
      ["اعتماد المحتوى قبل الإرسال", "Approval of content before sending"],
      ["العروض والأسعار الترويجية", "Promotional offers and prices"],
      ["قوائم الإرسال الجديدة", "New mailing lists"],
    ],
    k: [
      ["نسبة الرد", "Reply rate"],
      ["الطلبات الناتجة عن الحملة", "Orders from the campaign"],
      ["طلبات إلغاء الاستلام", "Opt-out requests"],
    ],
  },
  {
    n: ["خدمة العملاء", "Customer care"],
    r: ["وكيل خدمة العملاء", "Customer care agent"],
    to: ["مدير خدمة العملاء", "Customer care manager"],
    ch: ["واتساب · البريد · بوابة العملاء", "WhatsApp · Email · Customer portal"],
    s: [
      "يجيب العملاء من بيانات النظام على مدار الساعة، ويتابع الشكاوى حتى تُغلق.",
      "Answers customers from system data around the clock and follows complaints to closure.",
    ],
    d: [
      ["الرد على استفسارات العملاء من بيانات النظام على مدار الساعة", "Answers customer enquiries from system data around the clock"],
      ["حالة الطلب والشحنة وكشف الحساب عند الطلب", "Order status, shipment status and account statements on request"],
      ["تسجيل الشكوى تذكرةً لها مسؤول وموعد إغلاق", "Logs each complaint as a ticket with an owner and a closing date"],
      ["متابعة التذاكر المفتوحة حتى الإغلاق", "Follows open tickets until they are closed"],
      ["قياس رضا العميل بعد إغلاق الطلب", "Measures customer satisfaction after closure"],
    ],
    h: [
      ["شكاوى الجودة وطلبات التعويض", "Quality complaints and compensation claims"],
      ["طلب العميل التحدث إلى موظف", "A customer asking to speak to a member of staff"],
      ["ما لا تغطيه السياسة المعتمدة", "Anything outside the approved policy"],
    ],
    k: [
      ["زمن الرد الأول", "First response time"],
      ["الحل دون إحالة", "Resolved without referral"],
      ["التذاكر المتأخرة", "Overdue tickets"],
    ],
  },
  {
    n: ["المالية والتحصيل", "Finance & collection"],
    r: ["وكيل المالية والتحصيل", "Finance and collection agent"],
    to: ["المدير المالي", "Finance manager"],
    ch: ["واتساب · النظام المؤسسي · كشوف البنك", "WhatsApp · ERP · Bank statements"],
    s: [
      "يُعدّ القيود من الرسائل والصور، ويطابق البنك، ويذكّر بالمستحقات.",
      "Prepares entries from messages and photos, reconciles the bank and chases receivables.",
    ],
    d: [
      ["مسودات الفواتير وسندات القبض والمرتجعات من الرسائل والصور", "Draft invoices, receipt vouchers and returns from messages and photos"],
      ["تذكيرات التحصيل المجدولة للعميل ولمندوبه", "Scheduled collection reminders to the customer and the representative"],
      ["مطابقة كشف البنك مع الدفاتر", "Reconciles the bank statement with the books"],
      ["فحص كل قيد عند تسجيله وتنبيه المراجع إلى الاستثناءات", "Checks every entry as posted and flags exceptions to the reviewer"],
      ["تقارير الربحية وأعمار الديون والتدفق النقدي عند الطلب", "Profitability, ageing and cash-flow reports on request"],
    ],
    h: [
      ["اعتماد القيد قبل ترحيله", "Approval of an entry before posting"],
      ["الإعفاءات والتسويات", "Write-offs and settlements"],
      ["تعديل قيد معتمد", "Changes to an approved entry"],
    ],
    k: [
      ["متوسط أيام التحصيل", "Average collection days"],
      ["القيود المعلّقة", "Entries pending"],
      ["الاستثناءات المفتوحة", "Open exceptions"],
    ],
  },
  {
    n: ["المشتريات والمخزون", "Purchasing & inventory"],
    r: ["وكيل الإمداد", "Supply agent"],
    to: ["مدير سلسلة الإمداد", "Supply chain manager"],
    ch: ["النظام المؤسسي · البريد · شركات الشحن", "ERP · Email · Carriers"],
    s: ["ينبّه إلى النواقص، ويقارن عروض المورّدين، ويتتبّع الشحنات.", "Flags shortages, compares supplier quotations and tracks shipments."],
    d: [
      ["تنبيهات حدود إعادة الطلب واقتراح أوامر الشراء", "Reorder-point alerts and proposed purchase orders"],
      ["طلب عروض الأسعار من المورّدين ومقارنتها", "Requests supplier quotations and compares them"],
      ["متابعة مواعيد التوريد وتذكير المورّد قبل الموعد", "Tracks delivery dates and reminds the supplier ahead of time"],
      ["تتبّع الشحنات والحاويات وتحديث مواعيد الاستلام", "Tracks shipments and containers and updates receipt dates"],
      ["مطابقة الاستلام مع أمر الشراء والفاتورة", "Matches receipts against the purchase order and the invoice"],
    ],
    h: [
      ["اعتماد أمر الشراء وفق المصفوفة", "Purchase order approval under the matrix"],
      ["اختيار المورّد", "Supplier selection"],
      ["فروقات الاستلام", "Receiving discrepancies"],
    ],
    k: [
      ["الأصناف المهددة بالنفاد", "Items at risk of running out"],
      ["التزام المورّدين بالمواعيد", "Supplier on-time delivery"],
      ["فروقات المطابقة", "Matching differences"],
    ],
  },
  {
    n: ["الموارد البشرية", "Human resources"],
    r: ["وكيل الموارد البشرية", "HR agent"],
    to: ["مدير الموارد البشرية", "HR manager"],
    ch: ["واتساب · النظام المؤسسي", "WhatsApp · ERP"],
    s: [
      "يستقبل طلبات الموظفين، وينبّه إلى الوثائق المنتهية، ويُعدّ مسير الرواتب للمراجعة.",
      "Handles employee requests, flags expiring documents and prepares payroll for review.",
    ],
    d: [
      ["استقبال طلبات الإجازات والسلف وإحالتها للاعتماد", "Receives leave and advance requests and routes them for approval"],
      ["تنبيهات انتهاء الإقامات والعقود والتأمين الطبي", "Alerts on expiring residence permits, contracts and medical insurance"],
      ["إعداد مسير الرواتب للمراجعة ومطابقته مع ملف حماية الأجور", "Prepares payroll for review and matches it to the wage-protection file"],
      ["الرد على استفسارات الموظفين عن الأرصدة والسياسات", "Answers employee questions on balances and policies"],
      ["متابعة الحضور ورفع الاستثناءات إلى المدير المباشر", "Monitors attendance and raises exceptions to the line manager"],
    ],
    h: [
      ["اعتماد الرواتب", "Payroll approval"],
      ["الجزاءات وإنهاء الخدمة", "Disciplinary action and termination"],
      ["البيانات الشخصية الحساسة", "Sensitive personal data"],
    ],
    k: [
      ["الوثائق القريبة من الانتهاء", "Documents near expiry"],
      ["الطلبات المعلّقة", "Requests pending"],
      ["فروقات المسير", "Payroll differences"],
    ],
  },
  {
    n: ["المشاريع والمهام", "Projects & tasks"],
    r: ["وكيل المهام والمتابعة", "Task and follow-up agent"],
    to: ["مدير مكتب المشاريع", "Project office manager"],
    ch: ["واتساب · البريد · التقويم", "WhatsApp · Email · Calendar"],
    s: [
      "يحوّل الرسائل والمحاضر إلى مهام، ويذكّر أصحابها، ويصعّد المتأخر منها.",
      "Turns messages and minutes into tasks, reminds their owners and escalates what is late.",
    ],
    d: [
      ["تحويل الرسائل ومحاضر الاجتماعات إلى مهام لها مسؤول وموعد", "Turns messages and meeting minutes into tasks with an owner and a date"],
      ["تذكير صاحب المهمة قبل الموعد وعنده", "Reminds the owner before the due date and on it"],
      ["تصعيد المهمة المتأخرة إلى المدير المباشر", "Escalates an overdue task to the line manager"],
      ["تذكير الأطراف الخارجية: العملاء والمورّدون والمقاولون", "Reminds external parties: customers, suppliers and contractors"],
      ["تقرير أسبوعي بما أُنجز وما تأخر وسبب تأخره", "A weekly report on what was done, what is late and why"],
    ],
    h: [
      ["تغيير الأولويات والمواعيد", "Changes to priorities and dates"],
      ["إعادة توزيع المهام", "Reassignment of tasks"],
      ["إغلاق المراحل", "Closing a phase"],
    ],
    k: [
      ["المهام المنجزة في موعدها", "Tasks completed on time"],
      ["المهام المصعَّدة", "Tasks escalated"],
      ["متوسط التأخير", "Average delay"],
    ],
  },
  {
    n: ["الإدارة العليا", "Executive office"],
    r: ["المساعد التنفيذي", "Executive assistant"],
    to: ["الرئيس التنفيذي", "Chief executive"],
    ch: ["واتساب · البريد", "WhatsApp · Email"],
    s: [
      "يرفع الموجز اليومي، ويجيب عن أسئلة الإدارة من بيانات النظام، ويحفظ السجلات الثلاثة.",
      "Sends the daily brief, answers management questions from system data and keeps the three registers.",
    ],
    d: [
      ["موجز صباحي: المبيعات، والتحصيل، والسيولة، والاستثناءات", "A morning brief: sales, collection, liquidity and exceptions"],
      ["الإجابة عن أسئلة الإدارة من بيانات النظام مباشرة", "Answers management questions directly from system data"],
      ["متابعة تنفيذ قرارات الاجتماعات", "Follows up the execution of meeting decisions"],
      ["تنبيه فوري عند تجاوز الحدود التي تضعها الإدارة", "Immediate alerts when limits set by management are exceeded"],
      ["حفظ سجلات الامتثال والرقابة والمخاطر", "Keeps the compliance, control and risk registers"],
    ],
    h: [
      ["القرار نفسه: الوكيل يعرض ولا يقرّر", "The decision itself: the agent presents, it does not decide"],
      ["تغيير الحدود والسياسات", "Changes to limits and policies"],
      ["ما يخص مجلس الإدارة والملّاك", "Matters for the board and the owners"],
    ],
    k: [
      ["القرارات المنفَّذة", "Decisions executed"],
      ["الاستثناءات المفتوحة", "Open exceptions"],
      ["الالتزامات القادمة", "Upcoming obligations"],
    ],
  },
];
let agI = 0;
function sheet() {
  const a = AG[agI],
    S = $("#rosS");
  if (!S) return;
  const li = (x) => x.map((v) => "<li>" + T(v[0], v[1]) + "</li>").join("");
  S.innerHTML =
    '<div class="in"><header><small>' +
    T("بطاقة وصف وظيفي · وكيل ذكاء اصطناعي", "JOB DESCRIPTION · AI AGENT") +
    '</small><small dir="ltr">AG-0' +
    (agI + 1) +
    "</small></header><h3>" +
    T(a.r[0], a.r[1]) +
    "</h3>" +
    "<dl><div><dt>" +
    T("الإدارة", "Department") +
    "</dt><dd>" +
    T(a.n[0], a.n[1]) +
    "</dd></div><div><dt>" +
    T("يتبع", "Reports to") +
    "</dt><dd>" +
    T(a.to[0], a.to[1]) +
    "</dd></div><div><dt>" +
    T("القنوات", "Channels") +
    "</dt><dd>" +
    T(a.ch[0], a.ch[1]) +
    "</dd></div></dl>" +
    '<div class="ros-b"><div><h4>' +
    T("المهام", "Duties") +
    "</h4><ol>" +
    li(a.d) +
    "</ol></div><div><h4>" +
    T("يُحال إلى الإنسان", "Referred to a person") +
    '</h4><ul class="hum">' +
    li(a.h) +
    '</ul><h4 style="margin-top:22px">' +
    T("مؤشرات المتابعة", "Measures tracked") +
    '</h4><p class="kp">' +
    a.k.map((v) => "<span>" + T(v[0], v[1]) + "</span>").join("") +
    "</p></div></div>" +
    '<div class="ft"><span>' +
    T(
      "يعمل بحساب مستقل في النظام وبصلاحيات وظيفته، وكل إجراء مسجَّل.",
      "Works under its own system account with the permissions of its role; every action is recorded.",
    ) +
    '</span><a href="' +
    PATHS.book +
    '">' +
    T("طلب عرض", "Request a demonstration") +
    "</a></div></div>";
}
function roster() {
  const L = $("#rosL");
  if (!L) return;
  L.innerHTML = AG.map(
    (a, i) =>
      '<button type="button"' + (i === agI ? ' class="on"' : "") + "><small>0" + (i + 1) + "</small><span>" + T(a.n[0], a.n[1]) + "</span></button>",
  ).join("");
  $$("#rosL button").forEach((b, i) => {
    const on = () => {
      if (agI === i) return;
      agI = i;
      $$("#rosL button").forEach((x, n) => x.classList.toggle("on", n === i));
      sheet();
    };
    b.onmouseenter = on;
    b.onfocus = on;
    b.onclick = on;
  });
  sheet();
}
/* on Home, each agent links to its job description on the AI page (/ai#agent-3) */
function directory() {
  const D = $("#dirHome");
  if (D) {
    D.innerHTML = AG.map(
      (a, i) =>
        '<a href="' + PATHS.ai + "#agent-" + (i + 1) + '"><i>0' + (i + 1) + "</i><b>" + T(a.r[0], a.r[1]) + "</b><span>" + T(a.s[0], a.s[1]) + "</span></a>",
    ).join("");
  }
}
/* arriving from Home with /ai#agent-3: open that agent and bring the job descriptions into view */
(() => {
  const m = /^#agent-([1-8])$/.exec(location.hash);
  if (!m || !$("#rosL")) return;
  agI = +m[1] - 1;
  addEventListener("load", () => $("#rosL").closest("section").scrollIntoView({ block: "start" }));
})();

/* ---------- a working day ---------- */
const DST = [
    ["نُفِّذ", "Done"],
    ["بانتظار الاعتماد", "Awaiting approval"],
    ["أُحيل إلى موظف", "Referred to staff"],
    ["صُعِّد", "Escalated"],
    ["سُجِّل", "Recorded"],
  ],
  DAY = [
    [
      7,
      0,
      7,
      0,
      "الموجز الصباحي أُرسل إلى الإدارة: المبيعات، والتحصيل، والسيولة.",
      "The morning brief was sent to management: sales, collection and liquidity.",
    ],
    [7, 30, 6, 0, "مهام اليوم أُرسلت إلى أصحابها مع مواعيدها.", "Today’s tasks were sent to their owners with their due times."],
    [
      8,
      10,
      3,
      1,
      "كشف البنك استُورد وطوبق، وثلاث حركات غير مطابقة تنتظر المحاسب.",
      "The bank statement was imported and reconciled; three unmatched items await the accountant.",
    ],
    [
      9,
      20,
      0,
      0,
      "استفسار وارد عبر واتساب أُهِّل وأُسند إلى مندوب المنطقة.",
      "An enquiry received on WhatsApp was qualified and assigned to the area representative.",
    ],
    [
      10,
      5,
      0,
      1,
      "عرض سعر أُعدّ من طلب العميل، وينتظر اعتماد المندوب.",
      "A quotation was prepared from the customer request and awaits the representative.",
    ],
    [
      11,
      0,
      3,
      0,
      "تذكير بالفواتير المستحقة أُرسل إلى العملاء وإلى مندوبيهم.",
      "Reminders of invoices due were sent to customers and their representatives.",
    ],
    [12, 15, 4, 1, "صنف بلغ حدّ إعادة الطلب، واقتُرح أمر شراء.", "An item reached its reorder point and a purchase order was proposed."],
    [
      13,
      30,
      1,
      1,
      "حملة لإعادة تفعيل العملاء المتوقفين أُعدّت، وتنتظر اعتماد المحتوى.",
      "A reactivation campaign for lapsed customers was drafted and awaits content approval.",
    ],
    [
      14,
      40,
      2,
      2,
      "شكوى جودة سُجّلت تذكرة، وأُحيلت إلى المسؤول المختص.",
      "A quality complaint was logged as a ticket and referred to the responsible officer.",
    ],
    [16, 0, 6, 3, "مهمة تأخرت يومين عن موعدها صُعّدت إلى المدير المباشر.", "A task two days overdue was escalated to the line manager."],
    [
      17,
      30,
      5,
      0,
      "تنبيه إلى مدير الموارد البشرية: إقامة موظف تنتهي خلال ثلاثين يوماً.",
      "Alert to the HR manager: an employee’s residence permit expires in thirty days.",
    ],
    [
      19,
      45,
      2,
      0,
      "عميل سأل عن شحنته بعد انتهاء الدوام، وأُجيب من بيانات النظام.",
      "A customer asked about a shipment after hours and was answered from system data.",
    ],
    [
      22,
      10,
      3,
      4,
      "فحص قيود اليوم: قيد غير اعتيادي أُدرج في سجل الرقابة.",
      "Review of the day’s entries: one unusual entry was added to the control register.",
    ],
    [
      23,
      0,
      7,
      0,
      "ملخص اليوم أُرسل إلى الإدارة، ومعه ما ينتظر قرارها غداً.",
      "The day’s summary was sent to management with what awaits its decision tomorrow.",
    ],
  ];
let dayI = 0,
  aT = [];
const dpos = (e) => (((e[0] + e[1] / 60 - 6) / 18) * 100).toFixed(2);
function daylog() {
  const B = $("#dayBar"),
    R = $("#dayRows");
  if (!B) return;
  const hh = (e) => String(e[0]).padStart(2, "0") + ":" + String(e[1]).padStart(2, "0");
  let s = '<i class="wk" style="inset-inline-start:11.11%;width:50%"><em>' + T("ساعات الدوام", "Working hours") + "</em></i>";
  for (let h = 6; h <= 24; h += 2)
    s += '<span style="inset-inline-start:' + (((h - 6) / 18) * 100).toFixed(2) + '%">' + String(h % 24).padStart(2, "0") + ":00</span>";
  s +=
    DAY.map((e, i) => '<b id="dm' + i + '" class="s' + e[3] + '" style="inset-inline-start:' + dpos(e) + '%"></b>').join("") + '<u id="dayCur"></u>';
  B.innerHTML = s;
  R.innerHTML = DAY.map(
    (e, i) =>
      '<tr id="dr' +
      i +
      '"><td dir="ltr">' +
      hh(e) +
      "</td><td>" +
      T(AG[e[2]].r[0], AG[e[2]].r[1]) +
      "</td><td>" +
      T(e[4], e[5]) +
      '</td><td><span class="st s' +
      e[3] +
      '">' +
      T(DST[e[3]][0], DST[e[3]][1]) +
      "</span></td></tr>",
  ).join("");
  dayI = 0;
  dayTick();
}
function dayTick() {
  if (dayI >= DAY.length) {
    dayI = 0;
    aT.push(
      setTimeout(() => {
        $$("#dayRows tr,#dayBar b").forEach((e) => e.classList.remove("on", "now"));
        dayTick();
      }, 5200),
    );
    return;
  }
  $$("#dayRows .now,#dayBar .now").forEach((e) => e.classList.remove("now"));
  const r = $("#dr" + dayI),
    m = $("#dm" + dayI);
  r.classList.add("on", "now");
  m.classList.add("on", "now");
  $("#dayCur").style.insetInlineStart = dpos(DAY[dayI]) + "%";
  dayI++;
  aT.push(setTimeout(dayTick, 1700));
}

/* ---------- demo 2: chat agent ---------- */
const CHAT = [
  ["u", "سجّل فاتورة مبيعات لمؤسسة النخبة: 40 كرتون من الصنف 114", "Record a sales invoice for Al-Nukhba Est.: 40 cartons of item 114"],
  [
    "a",
    "تم إنشاء الفاتورة INV/2027/0142 بقيمة 9,200 ريال شاملة الضريبة. بانتظار اعتماد المراجع.",
    "Invoice INV/2027/0142 created for SAR 9,200 incl. VAT. Waiting for the reviewer.",
  ],
  ["s", "المراجع اعتمد ✓", "Reviewer approved ✓"],
  ["a", "رُحّلت في Odoo، وأُرسلت نسخة PDF للعميل.", "Posted in Odoo. A PDF copy went to the customer."],
  ["u", "كم ربحية الصنف 114 هذا الشهر؟", "What is the margin on item 114 this month?"],
  ["a", "هامش 18.4٪ على 312 كرتون. أعلى من الشهر الماضي بـ 2.1 نقطة.", "18.4% margin on 312 cartons, up 2.1 points on last month."],
  ["u", "سجّل سند قبض 5,000 من مؤسسة النخبة", "Record a receipt voucher of 5,000 from Al-Nukhba Est."],
  ["a", "سُجّل سند القبض وخُصم من رصيد العميل. المتبقي عليه 4,200 ريال.", "Receipt recorded against the customer balance. SAR 4,200 remaining."],
];
let cT = [];
function chat() {
  const box = $("#msgs");
  if (!box) return;
  box.innerHTML = "";
  let t = 500;
  CHAT.forEach(([k, ar, en]) => {
    if (k === "a") {
      cT.push(
        setTimeout(() => {
          const d = document.createElement("div");
          d.className = "m a t";
          d.innerHTML = "<i></i><i></i><i></i>";
          box.appendChild(d);
        }, t),
      );
      t += 1100;
    }
    cT.push(
      setTimeout(() => {
        const ty = $(".t", box);
        if (ty) ty.remove();
        const d = document.createElement("div");
        d.className = "m " + k;
        d.textContent = T(ar, en);
        box.appendChild(d);
        while (box.children.length > 6) box.firstChild.remove();
      }, t),
    );
    t += k === "s" ? 1300 : 2100;
  });
  cT.push(setTimeout(chat, t + 2600));
}

/* ---------- demo 3: virtual office ---------- */
const DESKS = [
  [
    "المدير التنفيذي",
    "Chief of staff",
    ["يجهّز ملخص الصباح لصاحب الشركة", "Preparing the owner's morning brief"],
    ["رفع قراراً واحداً يحتاج اعتمادك", "Escalated one decision for approval"],
  ],
  [
    "المبيعات",
    "Sales",
    ["يتابع 4 عروض أسعار مفتوحة", "Following up 4 open quotations"],
    ["حوّل عرض السعر 0231 إلى أمر بيع", "Converted quotation 0231 to an order"],
  ],
  [
    "المحاسبة",
    "Accounting",
    ["يطابق كشف البنك مع الدفاتر", "Reconciling the bank statement"],
    ["سجّل 12 قيداً بانتظار المراجع", "Booked 12 entries for review"],
  ],
  [
    "المخزون",
    "Inventory",
    ["يحسب أيام التغطية لكل صنف", "Calculating days of cover per item"],
    ["نبّه: الصنف 114 تحت الحد", "Alert: item 114 below minimum"],
  ],
  ["المشتريات", "Purchasing", ["يقارن أسعار 3 مورّدين", "Comparing 3 supplier prices"], ["جهّز أمر شراء للاعتماد", "Drafted a purchase order"]],
  [
    "خدمة العملاء",
    "Customer care",
    ["يرد على استفسارات الطلبات", "Answering order enquiries"],
    ["أغلق 9 محادثات اليوم", "Closed 9 conversations today"],
  ],
  [
    "التسويق",
    "Marketing",
    ["يُعدّ حملة للعملاء المتوقفين عن الشراء", "Preparing a campaign for lapsed customers"],
    ["أرسل مسودة الحملة للاعتماد", "Sent the campaign draft for approval"],
  ],
  [
    "الموارد البشرية",
    "Human resources",
    ["يراجع الإقامات والعقود القريبة من الانتهاء", "Reviewing permits and contracts near expiry"],
    ["نبّه إلى إقامة تنتهي خلال 30 يوماً", "Alert: a residence permit expires in 30 days"],
  ],
  [
    "المهام والمتابعة",
    "Tasks",
    ["يذكّر أصحاب مهام اليوم", "Reminding the owners of tasks due today"],
    ["صعّد مهمة متأخرة إلى مديرها", "Escalated an overdue task to its manager"],
  ],
];
let oT = [],
  oi = 0;
function buildOffice() {
  if (!$("#office")) return;
  $("#office").innerHTML = DESKS.map(
    (d, i) =>
      '<div class="dk" id="dk' +
      i +
      '"><h4><i></i>' +
      T(d[0], d[1]) +
      "</h4><p>" +
      T(d[2][0], d[2][1]) +
      "</p><small>" +
      T("وكيل ذكاء اصطناعي", "AI AGENT") +
      "</small></div>",
  ).join("");
  $("#feed").innerHTML = "";
}
function office() {
  const i = [3, 6, 0, 8, 2, 5, 1, 7, 4][oi % 9],
    d = DESKS[i],
    step = Math.floor(oi / 9) % 2;
  oi++;
  $$(".dk").forEach((e) => e.classList.remove("act"));
  const el = $("#dk" + i);
  if (!el) return;
  el.classList.add("act");
  const txt = d[2 + step];
  $("p", el).textContent = T(txt[0], txt[1]);
  const f = $("#feed"),
    l = document.createElement("div"),
    now = new Date();
  l.innerHTML =
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0") +
    ":" +
    String(now.getSeconds()).padStart(2, "0") +
    "  <b>" +
    T(d[0], d[1].toLowerCase().replace(/ /g, "_")) +
    "</b>  " +
    T(txt[0], txt[1]);
  f.appendChild(l);
  while (f.children.length > 5) f.firstChild.remove();
  oT.push(setTimeout(office, 1900));
}
function restartDemos() {
  [dT, cT, oT, pT, aT].forEach((a) => {
    a.forEach(clearTimeout);
    a.length = 0;
  });
  opInit();
  opmodel();
  chat();
  office();
  capture();
  matrix();
  roster();
  directory();
  daylog();
}

/* ---------- practice areas ---------- */
$$("#pracL button").forEach((b, i) => {
  const on = () => {
    $$("#pracL button").forEach((x, n) => x.classList.toggle("on", n === i));
    $$("#pracP .pp").forEach((x, n) => x.classList.toggle("on", n === i));
    $$("#pracSvg polygon").forEach((x, n) => x.classList.toggle("on", n === i));
  };
  b.onmouseenter = on;
  b.onfocus = on;
  b.onclick = on;
});

/* ---------- demo 4: photo to draft ---------- */
let pT = [];
function capture() {
  if (!$("#capf")) return;
  const cs = $$("#capf .cp"),
    fs = $$("#capFields div"),
    chip = $("#capChip"),
    ref = $("#capRef"),
    note = $("#capNote");
  cs.forEach((c) => c.classList.remove("on"));
  fs.forEach((f) => f.classList.remove("in"));
  chip.className = "chip";
  chip.textContent = "—";
  ref.textContent = "";
  note.textContent = "";
  const at = (ms, f) => pT.push(setTimeout(f, ms));
  at(300, () => cs[0].classList.add("on"));
  at(2300, () => cs[1].classList.add("on"));
  fs.forEach((f, i) => at(2700 + i * 520, () => f.classList.add("in")));
  at(5200, () => {
    cs[2].classList.add("on");
    chip.textContent = T("مسودة", "Draft");
    ref.textContent = "RCV/2027/0087";
  });
  at(6700, () => {
    chip.className = "chip w";
    chip.textContent = T("بانتظار المراجع", "Awaiting reviewer");
  });
  at(8600, () => {
    chip.className = "chip ok";
    chip.textContent = T("معتمد", "Approved");
    note.textContent = T("أُرسلت نسخة من السند إلى العميل.", "A copy of the voucher was sent to the customer.");
  });
  at(12500, capture);
}

/* ---------- authority matrix ---------- */
function matrix() {
  if (!$("#mxRange")) return;
  const v = +$("#mxRange").value,
    i = v <= 5000 ? 0 : v <= 50000 ? 1 : 2,
    rows = $$("#mxRows tr");
  $("#mxAmt").textContent = v.toLocaleString("en-US");
  rows.forEach((r, n) => r.classList.toggle("on", n === i));
  const who = rows[i].children[1].textContent;
  $("#mxOut").textContent = T(
    "يُحال أمر الشراء إلى " + who + "، ولا يتقدّم قبل اعتماده.",
    "The order is routed to the " + who.toLowerCase() + " and does not proceed until approved.",
  );
}
$("#mxRange")?.addEventListener("input", matrix);

/* ---------- forms: a copy of every request goes to the ICX inbox, only when emailCopy is on (src/config.ts) ---------- */
/* Delivery uses FormSubmit (formsubmit.co). The first request sends an activation e-mail to the inbox below;
   it starts delivering only after the link in that e-mail is clicked. */
const FORM_ENDPOINT = "https://formsubmit.co/ajax/" + CONFIG.email;
const FORM_WAIT = 20000; // after 20 seconds without an answer, the visitor is told to use WhatsApp or write to us
const digits = (s) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (d) => d.charCodeAt(0) & 15);
async function sendToInbox(subject, data, note) {
  note.hidden = false;
  note.textContent = T("جارٍ إرسال نسخة إلى بريدنا…", "Sending a copy to our inbox…");
  const limit = new AbortController();
  const timer = setTimeout(() => limit.abort(), FORM_WAIT);
  try {
    const r = await fetch(FORM_ENDPOINT, {
      method: "POST",
      keepalive: true,
      signal: limit.signal,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.assign({ _subject: subject, _template: "table", Page: location.href }, data)),
    });
    const j = await r.json();
    if (!r.ok || String(j.success) !== "true") throw new Error(j.message || r.status);
    note.textContent = T("وصل طلبك إلى بريدنا.", "Your request has reached our inbox.");
  } catch (e) {
    note.textContent = T("تعذّر الإرسال إلى البريد. أرسل رسالتك عبر واتساب أو راسلنا على " + CONFIG.email, "We could not send it by email. Please use WhatsApp or write to " + CONFIG.email);
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- booking form: builds a WhatsApp message and e-mails a copy ---------- */
$("#bookForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = (id) => $("#" + id).value.trim(),
    need = ["fName", "fCo", "fTel"];
  let ok = true;
  let first = null;
  need.forEach((id) => {
    const el = $("#" + id),
      bad = !v(id) || (id === "fTel" && digits(v(id)).replace(/\D/g, "").length < 9);
    el.style.borderColor = bad ? "#d9534f" : "";
    el.setAttribute("aria-invalid", bad);
    if (bad) {
      ok = false;
      first = first || el;
    }
  });
  $("#ferr").hidden = ok;
  if (!ok) {
    $("#res").classList.remove("on");
    first.focus();
    return;
  }
  const msg =
    T("السلام عليكم، أرغب في حجز جلسة تشخيص مع ICX.", "Hello, I would like to book a diagnostic session with ICX.") +
    "\n" +
    T("الاسم: ", "Name: ") +
    v("fName") +
    "\n" +
    T("الشركة: ", "Company: ") +
    v("fCo") +
    "\n" +
    T("الجوال: ", "Mobile: ") +
    digits(v("fTel")) +
    "\n" +
    T("القطاع: ", "Sector: ") +
    $("#fSec").value +
    "\n" +
    T("الموضوع: ", "Topic: ") +
    $("#fInt").value +
    (v("fNote") ? "\n" + T("ملاحظة: ", "Note: ") + v("fNote") : "");
  $("#resMsg").textContent = msg;
  $("#waLink").href = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg);
  $("#res").classList.add("on");
  $("#res").scrollIntoView({ behavior: "smooth", block: "center" });
  if (CONFIG.emailCopy && !$("#fHp")?.value && msg !== $("#bookForm").dataset.sent) {
    $("#bookForm").dataset.sent = msg;
    sendToInbox("ICX website: diagnostic session, " + v("fName"), { Name: v("fName"), Company: v("fCo"), Mobile: digits(v("fTel")), Sector: $("#fSec").value, Topic: $("#fInt").value, Note: v("fNote") }, $("#bSent"));
  }
});
if ($("#copyBtn")) $("#copyBtn").onclick = async () => {
  const b = $("#copyBtn");
  try {
    await navigator.clipboard.writeText($("#resMsg").textContent);
    b.textContent = T("تم النسخ ✓", "Copied ✓");
  } catch (e) {
    b.textContent = T("حدّد النص وانسخه يدوياً", "Select the text and copy it manually");
  }
};

/* ---------- start ---------- */
if ($("#steps")) new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.3 }).observe($("#steps"));
buildOffice();
restartDemos();
sizeAll();
observe();
wake();

/* ---------- added pages: "More" menu, contact form ---------- */
const moreBtn = $("#moreBtn");
if (moreBtn) {
  const closeMore = () => {
    moreBtn.parentNode.classList.remove("open");
    moreBtn.setAttribute("aria-expanded", "false");
  };
  moreBtn.onclick = () => moreBtn.setAttribute("aria-expanded", moreBtn.parentNode.classList.toggle("open"));
  addEventListener("click", (e) => e.target.closest("#moreBtn") || closeMore());
  addEventListener("keydown", (e) => e.key === "Escape" && closeMore());
}
/* the contact form opens WhatsApp with the message and e-mails a copy, like the booking form */
$("#ctForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = (id) => $("#" + id).value.trim();
  const bad = ["cName", "cTel", "cMsg"].filter((id) => !v(id) || (id === "cTel" && digits(v(id)).replace(/\D/g, "").length < 9));
  if (v("cMail") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("cMail"))) bad.push("cMail");
  ["cName", "cTel", "cMsg", "cMail"].forEach((id) => $("#" + id).setAttribute("aria-invalid", bad.includes(id)));
  $("#cErr").hidden = !bad.length;
  if (bad.length) return $("#" + bad[0]).focus();
  const line = (ar, en, id) => (v(id) ? "\n" + T(ar, en) + v(id) : "");
  const msg =
    T("السلام عليكم،", "Hello,") +
    line("الاسم: ", "Name: ", "cName") +
    line("الشركة: ", "Company: ", "cCo") +
    (v("cTel") ? "\n" + T("الجوال: ", "Mobile: ") + digits(v("cTel")) : "") +
    line("البريد: ", "Email: ", "cMail") +
    line("الخدمة: ", "Service: ", "cSvc") +
    line("الرسالة: ", "Message: ", "cMsg");
  window.open("https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  if (CONFIG.emailCopy && !$("#cHp").value) sendToInbox("ICX website: enquiry, " + v("cName"), { Name: v("cName"), Company: v("cCo"), Mobile: digits(v("cTel")), email: v("cMail"), Service: v("cSvc"), Message: v("cMsg") }, $("#cSent"));
});
