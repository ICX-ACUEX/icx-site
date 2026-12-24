// Behaviour for every page. Everything here is an enhancement: with no JavaScript
// the content is still all there and visible.

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const isAr = document.documentElement.lang === 'ar';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canObserve = 'IntersectionObserver' in window;

/* ---------- Menu ---------- */
const burger = $('.burger');
const menu = $('#menu');
// Phones and tablets: the open menu fills the screen, so the page behind it stays still.
// On phones it covers the page completely, so the page behind it is also made inert.
const phone = matchMedia('(max-width: 600px)');
const setMenu = (open: boolean) => {
  menu?.classList.toggle('open', open);
  burger?.setAttribute('aria-expanded', String(open));
  document.documentElement.classList.toggle('menu-lock', open);
  const covers = open && phone.matches;
  $$('main, footer, .actions').forEach((el) => (el.inert = covers));
};
burger?.addEventListener('click', () => setMenu(!menu?.classList.contains('open')));
// A tap outside the menu's items closes it: the header bar, the empty part of the
// full-screen panel on phones, or the page below the menu on tablets. A tap on the page
// only closes the menu, so it cannot open a link underneath by accident; the header's
// logo and language link still work as usual.
document.addEventListener(
  'click',
  (e) => {
    if (!menu?.classList.contains('open')) return;
    const t = e.target as Element;
    if (burger?.contains(t) || (menu.contains(t) && t !== menu)) return;
    setMenu(false);
    if (!t.closest('header')) {
      e.preventDefault();
      e.stopPropagation();
    }
  },
  true,
);
phone.addEventListener('change', () => setMenu(false));
matchMedia('(min-width: 1141px)').addEventListener('change', (e) => e.matches && setMenu(false));
addEventListener('pageshow', (e) => e.persisted && setMenu(false));

const closeDrops = (except?: Element) =>
  $$('.drop.open').forEach((d) => {
    if (d === except) return;
    d.classList.remove('open');
    $('button', d)?.setAttribute('aria-expanded', 'false');
  });
$$('.drop > button').forEach((b) =>
  b.addEventListener('click', () => {
    const d = b.parentElement!;
    const open = !d.classList.contains('open');
    closeDrops(d);
    d.classList.toggle('open', open);
    b.setAttribute('aria-expanded', String(open));
  }),
);
document.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('.drop')) closeDrops();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const open = $('.drop.open');
  if (open) {
    closeDrops();
    $('button', open)?.focus();
  } else if (menu?.classList.contains('open')) {
    setMenu(false);
    burger?.focus();
  }
});

/* ---------- Phone action bar ---------- */
// Hidden while the page's own buttons (hero, closing block) or the footer are on screen.
const bar = $('.actions');
if (bar && canObserve) {
  const inView = new Set<Element>();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
    bar.classList.toggle('show', inView.size === 0);
  });
  $$('.hero .btns, .cta, footer').forEach((el) => io.observe(el));
}

/* ---------- Short notes (the WhatsApp number is not set yet) ---------- */
let toastEl: HTMLElement | null = null;
let toastTimer = 0;
function toast(msg: string) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.hidden = true;
    document.body.append(toastEl);
  }
  const el = toastEl;
  el.hidden = false;
  el.textContent = '';
  requestAnimationFrame(() => (el.textContent = msg));
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (el.hidden = true), 4000);
}
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-wa]');
  if (b?.dataset.wa) toast(b.dataset.wa);
});

/* ---------- Tabs (Virtual Office demo) ---------- */
$$('[role=tablist]').forEach((list) => {
  const tabs = $$('[role=tab]', list);
  const select = (tab: HTMLElement) =>
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('on', on);
      const pane = document.getElementById(t.getAttribute('aria-controls') ?? '');
      if (pane) pane.hidden = !on;
    });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const rtl = getComputedStyle(list).direction === 'rtl';
      const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      let j: number | null = step === undefined ? null : i + step;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      const next = tabs[(j + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
});

/* ---------- Booking: the next ten working days, Riyadh time ---------- */
const days = $('[data-days]');
if (days) {
  $('[data-nojs]')?.remove();
  $('[data-js]')!.hidden = false;
  const locale = isAr ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' });
  const short = fmt({ weekday: 'short' });
  const date = fmt({ day: 'numeric', month: 'short' });
  const long = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
  let d = Date.UTC(part('year'), part('month') - 1, part('day'));
  for (let n = 0; n < 10; ) {
    d += 864e5;
    const day = new Date(d);
    if (day.getUTCDay() === 5 || day.getUTCDay() === 6) continue; // Friday and Saturday
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'day', value: long.format(day), required: true });
    const small = document.createElement('small');
    small.textContent = date.format(day);
    label.append(input, short.format(day), small);
    days.append(label);
    n++;
  }
}

/* ---------- Demo forms: nothing is sent ---------- */
$$<HTMLFormElement>('form[data-demo]').forEach((form) =>
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const chosen = $('[data-chosen]', form);
    if (chosen) {
      const fd = new FormData(form);
      chosen.textContent = [fd.get('day') ?? fd.get('date'), fd.get('time')].filter(Boolean).join(' · ');
    }
    const ok = $('[data-ok]', form);
    if (ok) {
      ok.hidden = false;
      ok.focus();
    }
  }),
);

/* ---------- Motion ---------- */
// Home Services cards: a one-time entrance where each card glides in from 20% of the
// way toward the centre of the grid. Above 900px wide this grid is taken out of the
// general fade-up below, so the two never run on the same cards.
const convergeGrid = $('[data-converge]');
const wide = matchMedia('(min-width: 901px)');
const convergeOwnsGrid = !!convergeGrid && wide.matches;

function converge(grid: HTMLElement) {
  const supported = canObserve && typeof grid.animate === 'function' && !!window.CSS?.supports?.('translate', '1px 0');
  if (reduced || !supported) return; // cards simply stay visible
  const r = grid.getBoundingClientRect();
  if (r.top < innerHeight) return; // already on screen or scrolled past: no animation

  const cards = $$(':scope > .card', grid);
  const anims = new Map<HTMLElement, Animation>();
  const done = new Set<HTMLElement>();
  // Horizontal distance from each card's centre to 20% of the way toward the grid's centre.
  // offsetLeft is physical in both directions, so this is the same in Arabic and English.
  const offsets = () =>
    cards.map((c) => {
      const left = c.offsetParent === grid ? c.offsetLeft : c.offsetLeft - grid.offsetLeft;
      return (grid.offsetWidth / 2 - (left + c.offsetWidth / 2)) * 0.2;
    });
  const clear = (c: HTMLElement) => {
    c.style.removeProperty('opacity');
    c.style.removeProperty('translate');
  };
  const finish = (c: HTMLElement) => {
    clear(c);
    anims.get(c)?.cancel();
    anims.delete(c);
    done.add(c);
  };

  offsets().forEach((dx, i) => {
    cards[i].style.opacity = '0';
    cards[i].style.translate = `${dx}px 0`;
  });

  const play = () => {
    io.disconnect();
    const dx = offsets();
    cards.forEach((c, i) => {
      if (done.has(c)) return;
      const a = c.animate(
        [{ opacity: 0, translate: `${dx[i]}px 0` }, { opacity: 1, translate: '0px 0' }],
        { duration: 800, delay: 200, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' },
      );
      anims.set(c, a);
      clear(c); // the animation now holds the start values
      a.finished.then(() => finish(c), () => {});
    });
  };
  const io = new IntersectionObserver(
    (entries) => {
      const e = entries[entries.length - 1];
      if (e.isIntersecting && (e.intersectionRatio >= 0.45 || e.intersectionRect.height >= innerHeight * 0.45)) play();
    },
    { threshold: [0, 0.45] },
  );
  io.observe(grid);

  // A card that gets keyboard focus shows at once.
  grid.addEventListener('focusin', (e) => {
    const c = (e.target as Element).closest<HTMLElement>('.card');
    if (!c || !cards.includes(c) || done.has(c)) return;
    const a = anims.get(c);
    if (a) a.finish();
    else finish(c);
  });
  // Narrowed to 900px or less before it finished: show everything as it is.
  wide.addEventListener('change', (e) => {
    if (e.matches) return;
    io.disconnect();
    cards.forEach((c) => (anims.get(c) ? anims.get(c)!.finish() : finish(c)));
  });
}

if (convergeGrid && convergeOwnsGrid) {
  // Wait for load, when the browser has restored any earlier scroll position.
  const start = () => requestAnimationFrame(() => converge(convergeGrid));
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}

// Scroll reveal from the design. Content stays visible if this cannot run or motion is reduced.
if (!reduced && canObserve) {
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 },
  );
  $$('main .head, main .card, main .plain, main .grid>div, main .grid>li, main .split>*, main .flow, main .phone, main .cta h2').forEach((el) => {
    if (convergeOwnsGrid && convergeGrid!.contains(el)) return;
    el.classList.add('rv');
    el.style.setProperty('--d', ([...el.parentNode!.children].indexOf(el) % 4) * 90 + 'ms');
    io.observe(el);
  });
}

// Soft light that follows the pointer on cards and panels.
document.addEventListener(
  'pointermove',
  (e) => {
    const c = (e.target as Element).closest?.<HTMLElement>('.card,.panel');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  },
  { passive: true },
);
