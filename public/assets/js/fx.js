/* Satria's effects (Alternative 5). Changed for the multi-page site: the Home slider reads the four practice
   page headers from the page itself (#fx-slides, written at build time), and the sweep plays when you arrive
   from another page of the site instead of on a #route change. */
(function () {
  "use strict";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const all = (s, el) => Array.from((el || document).querySelectorAll(s));
  const isAr = () => document.documentElement.dir === "rtl";

  const submit = document.querySelector("#bookForm [type=submit]");
  if (submit) submit.setAttribute("data-send", "");

  /* brand geometry: the cube from the logo, its faces and 60 degree lines */
  const FACES = ["M0 -50L-40 -26.91L0 -3.81L40 -26.91Z", "M43.3 -21.19L6.6 0L43.3 21.19Z", "M0 50L40 26.91L0 3.81L-40 26.91Z", "M-43.3 21.19L-6.6 0L-43.3 -21.19Z"];
  const cube = (cls) =>
    '<svg class="' + cls + '" viewBox="-60 -60 120 120">' + FACES.map((d, i) => '<path class="f' + i + '" d="' + d + '"/>').join("") + "</svg>";
  all(".page > .hero, .page > .ph").forEach((head) => {
    const box = document.createElement("div");
    box.className = "fx-art";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = cube("c1") + "<i></i><i></i><i></i>";
    head.prepend(box);
  });

  /* slider on the home page, built from the four practice pages */
  /* arrows are drawn (not the characters ‹ ›, which Arabic text flips on its own, so they ended up facing each
     other); "previous" points back in the reading direction, and perf.css turns them around on Arabic pages */
  const chevron = (way) =>
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' +
    (way === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") +
    '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const slideData = document.getElementById("fx-slides");
  const SLIDE_INFO = slideData ? JSON.parse(slideData.textContent) : [];
  const SLIDES = SLIDE_INFO.map((s) => s.page);
  const ART = {
    consulting: [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 21h18M5 21V10M9.7 21V10M14.3 21V10M19 21V10M3 10h18"/></g><g stroke="#E3A72F"><path d="M3.5 7 12 3l8.5 4z"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><circle cx="12" cy="12" r="9"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21"/></g><g stroke="#E3A72F"><path d="M15.5 8.5 13.4 13.4 8.5 15.5l2.1-4.9z"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 21h18M6 21v-6M11 21v-9M16 21v-5"/></g><g stroke="#E3A72F"><path d="M4 9.5 9.5 5l4 3L20 3M16.5 3H20v3.5"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M5 10.5h14V21H5zM8 10.5V7.5a4 4 0 0 1 8 0v3"/></g><g stroke="#E3A72F"><path d="M12 14.5v3"/></g></svg>`],
    odoo: [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 3h7.5v7.5H3zM13.5 13.5H21V21h-7.5zM3 13.5h7.5V21H3z"/></g><g stroke="#E3A72F"><path d="M13.5 3H21v7.5h-7.5z"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M5 3h14v18l-2.3-1.6L14.3 21 12 19.4 9.7 21l-2.4-1.6L5 21z"/><path d="M8.5 8h7M8.5 11.5h7"/></g><g stroke="#E3A72F"><path d="M12.5 15h3"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M5 3h9.5L19 7.5V21H5zM14.5 3v4.5H19"/><path d="M8.5 17.5v-3M12 17.5v-5.5"/></g><g stroke="#E3A72F"><path d="M15.5 17.5v-2"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5"/></g><g stroke="#E3A72F"><path d="M12 12v9M7.5 5.2l9 4.6"/></g></svg>`],
    projects: [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 3h6.5v6.5H3zM14.5 14.5H21V21h-6.5z"/><path d="M9.5 6.2H14M17.8 10v4.5"/></g><g stroke="#E3A72F"><path d="M14 3.5h6.5V10H14z"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 3.5h6v5H3zM15 15.5h6v5h-6z"/><path d="M6 8.5V18h5.5"/></g><g stroke="#E3A72F"><path d="M9 6h9v6M15.3 9.6 18 12.3l2.7-2.7"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 4h18v16H3zM3 9h18"/><path d="M6.5 16.5v-3M10 16.5v-5"/></g><g stroke="#E3A72F"><path d="M13.5 13h4.5M13.5 16.5h4.5"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><circle cx="8.5" cy="8" r="3.4"/><path d="M2.5 20.5v-2.2a6 6 0 0 1 12 0v2.2"/></g><g stroke="#E3A72F"><circle cx="17" cy="9.2" r="2.6"/><path d="M17 14.3a4.6 4.6 0 0 1 4.5 4.6v1.6"/></g></svg>`],
    ai: [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M6 6h12v12H6zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></g><g stroke="#E3A72F"><path d="M12 8.8 13.1 10.9 15.2 12 13.1 13.1 12 15.2 10.9 13.1 8.8 12 10.9 10.9z"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 4h18v12.5h-9.5L6.5 21v-4.5H3z"/></g><g stroke="#E3A72F"><path d="M7.5 9h9M7.5 12.2h5.5"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 4h18v12H3zM8 20.5h8M12 16v4.5"/><path d="M3 8h18"/></g><g stroke="#E3A72F"><path d="M6.5 11h4v2.5h-4zM13.5 11h4"/></g></svg>`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><g stroke="#FFFFFF"><path d="M3 5.5h18V21H3zM3 10h18M7.5 3v5M16.5 3v5"/></g><g stroke="#E3A72F"><path d="M8 15.2l2.6 2.6L16 12.6"/></g></svg>`],
  };

  let slider, at = 0, timer;
  function buildSlider() {
    const cred = document.querySelector("#p-home > .cred");
    if (!cred || !SLIDES.length) return;
    if (!slider) {
      slider = document.createElement("section");
      slider.className = "fx-slider";
      cred.after(slider);
      let x0 = null;
      slider.addEventListener("pointerdown", (e) => (x0 = e.clientX));
      slider.addEventListener("pointerup", (e) => {
        if (x0 === null || Math.abs(e.clientX - x0) < 40) return;
        show(at + ((e.clientX < x0) !== isAr() ? 1 : -1));
        play();
      });
      slider.addEventListener("click", (e) => {
        const b = e.target.closest("[data-slide]");
        if (!b) return;
        const v = b.dataset.slide;
        show(v === "next" ? at + 1 : v === "prev" ? at - 1 : +v);
        play();
      });
      slider.addEventListener("mouseenter", () => clearInterval(timer));
      slider.addEventListener("mouseleave", play);
    }
    const ar = isAr();
    slider.innerHTML =
      SLIDE_INFO.map(({ page, href, ey, h }) => {
        return (
          '<article class="s-' + page + '"><div class="art" aria-hidden="true">' + cube("big") + '<div class="core">' + ART[page][0] + "</div>" +
          ART[page].slice(1).map((svg, k) => '<span class="sat" style="--k:' + k + '">' + svg + "</span>").join("") + '</div><div class="wrap"><div class="tx">' +
          '<div class="ey">' + ey + "</div><h2>" + h + "</h2>" +
          '<a class="btn" href="' + href + '">' + (ar ? "اعرف المزيد" : "Learn more") + "</a></div></div></article>"
        );
      }).join("") +
      '<div class="ctl"><button type="button" data-slide="prev" aria-label="' + (ar ? "السابق" : "Previous") + '">' + chevron("prev") + "</button>" +
      SLIDES.map((s, i) => '<button type="button" class="dot" data-slide="' + i + '" aria-label="' + (i + 1) + '"><u></u></button>').join("") +
      '<button type="button" data-slide="next" aria-label="' + (ar ? "التالي" : "Next") + '">' + chevron("next") + "</button></div>";
    show(at);
  }
  function show(i) {
    at = (i + SLIDES.length) % SLIDES.length;
    all("article", slider).forEach((a, k) => {
      a.classList.toggle("on", k === at);
      a.inert = k !== at;
    });
    all(".dot", slider).forEach((d, k) => d.classList.toggle("on", k === at));
  }
  function play() {
    clearInterval(timer);
    if (!calm) timer = setInterval(() => slider && slider.offsetParent && show(at + 1), 6000);
  }

  /* scroll progress */
  const bar = document.createElement("div");
  bar.className = "fx-bar";
  document.body.appendChild(bar);
  const progress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
  };
  addEventListener("scroll", progress, { passive: true });

  /* page sweep: a click on a link to another page of the site leaves a note, and the next page plays the sweep */
  const sweep = document.createElement("div");
  sweep.className = "fx-sweep";
  document.body.appendChild(sweep);
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname) return;
    try { sessionStorage.setItem("icx-sweep", "1"); } catch (err) {}
  });
  let arrived = false;
  try {
    arrived = sessionStorage.getItem("icx-sweep") === "1";
    sessionStorage.removeItem("icx-sweep");
  } catch (err) {}
  if (arrived && !calm) sweep.classList.add("go");

  /* staggered entrances */
  const ITEMS = ".sec .lead, .sec li, .sec tbody tr, .cols > *, .prin > *, .steps > *, .pts > *, .pp > *, .cp > *, .c3 > *, .c4 > *, .grid2 > *, .tags > *, .tl > *, .notice, .stmt > *, .cred .wrap > div";
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.classList.add("fx-in");
        /* drop the classes once played so hover transforms work again */
        setTimeout(() => e.target.classList.remove("fx-r", "fx-in", "fx-left", "fx-zoom"), 1600);
      }),
    { threshold: 0.12 }
  );
  function prepare() {
    if (calm) return;
    all(".page.on " + ITEMS.split(", ").join(", .page.on ")).forEach((el) => {
      if (el.dataset.fx) return;
      el.dataset.fx = "1";
      const n = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--d", (n % 8) * 80 + "ms");
      el.classList.add("fx-r");
      if (el.matches("li, tbody tr")) el.classList.add("fx-left");
      else if (el.matches(".c3 > *, .c4 > *, .tags > *, .cred .wrap > div")) el.classList.add("fx-zoom");
      io.observe(el);
    });
  }

  /* numbers count up */
  const nio = new IntersectionObserver((es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      nio.unobserve(e.target);
      const el = e.target, end = el.textContent, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 1400);
        el.textContent = end.replace(/\d+/g, (d) => Math.round(d * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    })
  );
  if (!calm) all("b").filter((b) => /^\s*\d+(%| \/ \d+)\s*$/.test(b.textContent)).forEach((b) => nio.observe(b));

  /* card tilt and spotlight */
  const CARDS = ".c3 > *, .c4 > *, .grid2 > *, .cp > *, .pp > *, .prin > *, .opm, .form";
  if (fine && !calm) {
    let last;
    addEventListener("pointermove", (e) => {
      const c = e.target.closest && e.target.closest(CARDS);
      if (last && last !== c) last.style.transform = "";
      last = c;
      if (!c) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add("fx-card");
      c.style.setProperty("--mx", x * 100 + "%");
      c.style.setProperty("--my", y * 100 + "%");
      if (!c.matches(".form"))
        c.style.transform = "perspective(900px) rotateX(" + (0.5 - y) * 5 + "deg) rotateY(" + (x - 0.5) * 6 + "deg) translateY(-4px)";
    }, { passive: true });
  }

  /* button ripple */
  addEventListener("pointerdown", (e) => {
    const b = e.target.closest && e.target.closest(".btn");
    if (!b || calm) return;
    const r = b.getBoundingClientRect(), s = document.createElement("s");
    s.className = "fx-rip";
    s.style.left = e.clientX - r.left + "px";
    s.style.top = e.clientY - r.top + "px";
    b.appendChild(s);
    setTimeout(() => s.remove(), 700);
  });

  /* gold dust in the headers */
  if (!calm)
    all(".hero, .ph, .band").forEach((h) => {
      const d = document.createElement("div");
      d.className = "fx-dust";
      d.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 26; i++) {
        const p = document.createElement("i");
        p.style.cssText = "left:" + ((i * 37) % 100) + "%;top:" + ((i * 61) % 100) + "%;animation-delay:-" + (i % 9) + "s;animation-duration:" + (7 + (i % 6)) + "s";
        d.appendChild(p);
      }
      h.appendChild(d);
    });

  function refresh() {
    buildSlider();
    play();
    prepare();
    progress();
  }
  new MutationObserver(() => setTimeout(refresh, 30)).observe(document.documentElement, { attributes: true, attributeFilter: ["dir", "lang"] });
  refresh();
})();
