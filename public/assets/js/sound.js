(function () {
  'use strict';

  var SOURCES = {
    click: 'data:audio/wav;base64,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'
  };
  var LEVELS = { click: 0.3 };
  var KEY = 'icx-sound-muted';
  var TARGETS = '.nav ul a';

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var buffers = {};
  var muted = false;
  try { muted = localStorage.getItem(KEY) === '1'; } catch (e) {}

  function decode(uri) {
    var bin = atob(uri.slice(uri.indexOf(',') + 1));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Promise(function (resolve, reject) {
      ctx.decodeAudioData(bytes.buffer, resolve, reject);
    });
  }

  function unlock() {
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      Object.keys(SOURCES).forEach(function (name) {
        buffers[name] = decode(SOURCES[name]).catch(function () { return null; });
      });
    }
    if (ctx.state !== 'running') ctx.resume().catch(function () {});
  }

  function play(name) {
    if (muted) return;
    unlock();
    if (!ctx) return;
    var asked = Date.now();
    buffers[name].then(function (buffer) {
      if (!buffer || muted || Date.now() - asked > 400) return;
      var source = ctx.createBufferSource();
      var gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = LEVELS[name];
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    });
  }

  ['pointerdown', 'touchend', 'keydown'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (e.isTrusted && !muted) unlock();
    }, true);
  });

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'sound-toggle';
  toggle.style.cssText = 'position:fixed;bottom:calc(16px + env(safe-area-inset-bottom,0px));inset-inline-start:16px;z-index:90;width:44px;height:44px;padding:0;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.22);border-radius:50%;background:rgba(14,22,44,.88);color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer';

  function paint() {
    var ar = document.documentElement.lang === 'ar';
    var label = muted ? (ar ? 'تشغيل الصوت' : 'Unmute sound') : (ar ? 'كتم الصوت' : 'Mute sound');
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/>' +
      (muted ? '<path d="m16 9 6 6M22 9l-6 6"/>' : '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>') + '</svg>';
  }

  document.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.target.closest) return;
    var el = e.target.closest(TARGETS);
    if (!el || el === toggle) return;
    play('click');
    /* multi-page site: the menu links open another page, so give the click a moment to be heard first */
    if (muted || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || el.target || !el.href) return;
    var href = el.href;
    if (new URL(href).pathname === location.pathname) return;
    e.preventDefault();
    setTimeout(function () { location.href = href; }, 120);
  }, true);

  toggle.addEventListener('click', function () {
    muted = !muted;
    try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) {}
    paint();
  });

  paint();
  var small = window.matchMedia('(max-width: 900px)');
  function place() {
    var bar = document.querySelector('.nav .r');
    if (small.matches && bar) bar.insertBefore(toggle, bar.firstChild);
    else document.body.appendChild(toggle);
  }
  small.addEventListener('change', place);
  place();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
