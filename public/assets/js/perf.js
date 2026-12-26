/* Smoothness (added for the live site, not part of Satria's design files). Works with assets/css/perf.css.
   1. Decorative animations pause while their section is off screen.
   2. A thin loading bar shows when the next page takes a moment to open. */
(function () {
  "use strict";

  /* 1. pause what is off screen: sections get data-off while they are well outside the screen */
  if ("IntersectionObserver" in window) {
    var parts = document.querySelectorAll("main > section, footer");
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) e.target.removeAttribute("data-off");
          else e.target.setAttribute("data-off", "");
        });
      },
      { rootMargin: "200px 0px" },
    );
    parts.forEach(function (p) {
      io.observe(p);
    });
  }

  /* 2. loading bar: a click on a link to another page of the site starts it after a short wait, so a page that
     opens at once (cached or prepared in advance) shows no bar at all */
  var bar = document.createElement("div");
  bar.className = "icx-loading";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var wait = 0;
  addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented && !a.closest(".nav")) return;
    if (a.target || a.hasAttribute("download") || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    clearTimeout(wait);
    wait = setTimeout(function () {
      bar.classList.add("go");
    }, 150);
  });
  /* coming back with the Back button shows the page from memory: clear the bar it was left with */
  addEventListener("pageshow", function () {
    clearTimeout(wait);
    bar.classList.remove("go");
  });
})();
