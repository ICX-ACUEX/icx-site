(function () {
  "use strict";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const all = (s, el) => Array.from((el || document).querySelectorAll(s));
  const one = (s) => document.querySelector(s);
  const isAr = () => document.documentElement.dir === "rtl";

  /* logo opening: the four faces of the cube come together, then the letters */
  const logo = one(".nav .lg svg");
  let seen = false;
  try { seen = sessionStorage.getItem("icx-intro") === "1"; } catch (e) {}
  if (logo && !calm && !seen) {
    const veil = document.createElement("div");
    veil.className = "mo-intro";
    veil.setAttribute("aria-hidden", "true");
    veil.appendChild(logo.cloneNode(true));
    veil.appendChild(document.createElement("i"));
    document.body.appendChild(veil);
    const done = () => {
      veil.classList.add("out");
      setTimeout(() => veil.remove(), 600);
    };
    veil.addEventListener("click", done);
    setTimeout(done, 1900);
    try { sessionStorage.setItem("icx-intro", "1"); } catch (e) {}
  }

  /* headlines arrive word by word */
  const wio = new IntersectionObserver(
    (es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      wio.unobserve(e.target);
      e.target.classList.add("mo-go");
    }),
    { threshold: 0.3 }
  );
  function split(el) {
    if (calm || el.querySelector(".mw")) return;
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((c) => {
        if (c.nodeType === 1) return walk(c);
        if (c.nodeType !== 3 || !c.textContent.trim()) return;
        const bits = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return bits.appendChild(document.createTextNode(" "));
          const s = document.createElement("span");
          s.className = "mw";
          s.style.setProperty("--w", i++);
          s.textContent = part;
          bits.appendChild(s);
        });
        c.replaceWith(bits);
      });
    };
    walk(el);
    el.classList.remove("mo-go");
    wio.observe(el);
  }
  const heads = () => all(".page h1, .page .sec h2, .page .band h2").forEach(split);

  /* the diagram and header photo follow the pointer */
  if (fine && !calm) {
    addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      const root = document.documentElement.style;
      root.setProperty("--px", x.toFixed(3));
      root.setProperty("--py", y.toFixed(3));
    }, { passive: true });

    /* buttons lean towards the pointer */
    all(".btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = (e.clientX - r.left - r.width / 2) * 0.18 + "px " + (e.clientY - r.top - r.height / 2) * 0.3 + "px";
      });
      b.addEventListener("pointerleave", () => (b.style.translate = ""));
    });

    const glow = document.createElement("div");
    glow.className = "mo-glow";
    document.body.appendChild(glow);
    addEventListener("pointermove", (e) => (glow.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)"), { passive: true });
  }

  /* the four phases light up in turn, and can be picked */
  const steps = one("#steps");
  if (steps) {
    const list = all(".stp", steps);
    let at = 0, held = 0;
    const pick = (i) => {
      at = i;
      list.forEach((s, k) => {
        s.classList.toggle("mo-on", k === i);
        s.classList.toggle("mo-done", k < i);
      });
    };
    list.forEach((s, i) => {
      s.tabIndex = 0;
      ["pointerenter", "focus", "click"].forEach((t) => s.addEventListener(t, () => { held = Date.now(); pick(i); }));
    });
    pick(0);
    if (!calm) setInterval(() => steps.offsetParent && Date.now() - held > 5000 && pick((at + 1) % list.length), 2200);
  }

  /* practice areas change by themselves until someone touches them */
  const prac = one(".prac");
  if (prac && !calm) {
    let touched = 0, k = 0;
    ["pointermove", "pointerdown", "focusin"].forEach((t) => prac.addEventListener(t, (e) => e.isTrusted && (touched = Date.now())));
    setInterval(() => {
      const b = all("#pracL button");
      if (!prac.offsetParent || Date.now() - touched < 8000 || !b.length) return;
      k = (b.findIndex((x) => x.classList.contains("on")) + 1) % b.length;
      b[k].click();
    }, 3500);
  }

  /* filter the findings table by risk */
  const body = one("#regFull");
  if (body) {
    const table = body.closest("table");
    const bar = document.createElement("div");
    bar.className = "mo-filter";
    table.before(bar);
    let level = "";
    const paint = () => {
      const ar = isAr();
      const names = [["", ar ? "الكل" : "All"], ["h", ar ? "مخاطر عالية" : "High"], ["m", ar ? "مخاطر متوسطة" : "Medium"]];
      bar.innerHTML = names.map(([v, n]) => {
        const count = v ? body.querySelectorAll(".sev." + v).length : body.rows.length;
        return '<button type="button" data-v="' + v + '" aria-pressed="' + (v === level) + '">' + n + " <b>" + count + "</b></button>";
      }).join("");
    };
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      level = b.dataset.v;
      Array.from(body.rows).forEach((tr, i) => {
        const show = !level || tr.querySelector(".sev." + level);
        tr.hidden = !show;
        tr.classList.remove("mo-row", "fx-r");
        if (show && !calm) {
          void tr.offsetWidth;
          tr.style.setProperty("--w", i);
          tr.classList.add("mo-row");
        }
      });
      paint();
    });
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  new MutationObserver(() => setTimeout(heads, 40)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (document.querySelector(".mo-intro")) setTimeout(heads, 1700);
  else heads();
})();
