// Hometown Kart – the home page's behaviour. No libraries; everything degrades to a plain, readable page without it.
//  1. the store buttons: an iPhone or iPad gets the App Store, Android gets Google Play, a computer gets both. Google Play's
//     install referrer carries the visit's utm tags (the game shared from an iPhone links here with them), as before.
//  2. the hero: a silent race loop (the tall one on a phone held upright), easing back as the page scrolls
//  3. the map: a kart drives laps of Bulli on its own while the map is on screen, drawing the line and popping the places
//     on its first lap
//  4. the locals' cards, the drag-to-spin garage, the chat, the track loops and the videos
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var S = window.HK_STORES;
  var ios = !!(S && S.ios), android = /Android/i.test(navigator.userAgent);
  var io = function (cb, opts) { return "IntersectionObserver" in window ? new IntersectionObserver(cb, opts) : null; };

  // ---------------------------------------------------------------- 1. stores
  var q = new URLSearchParams(location.search), tags = [];
  ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
    var v = (q.get(k) || "").replace(/[^A-Za-z0-9_-]/g, "");
    if (v) tags.push(k + "=" + v);
  });
  var PLAY = S ? S.play(tags.length ? tags.join("&") : "utm_source=website") : "https://play.google.com/store/apps/details?id=com.hometownkart.bulli";
  var APPLE = (S && S.appStore) || "https://apps.apple.com/app/id6827880312";
  var set = function (el, sel, txt) { var x = $(sel, el); if (x) x.textContent = txt; };
  $$("[data-store]").forEach(function (el) {
    var k = el.getAttribute("data-store");
    if (k === "play") { el.href = PLAY; return; }
    if (k === "apple") { el.href = APPLE; return; }
    if (k === "other") {                                     // the hero's second button, on a computer: Google Play
      el.href = PLAY; set(el, "[data-other-line]", "Get it on"); set(el, "[data-other-label]", "Google Play"); return;
    }
    if (ios) { el.href = APPLE; set(el, "[data-store-line]", "Download on the"); set(el, "[data-store-label]", "App Store"); set(el, "[data-store-short]", "Get it"); }
    else if (android) { el.href = PLAY; set(el, "[data-store-line]", "Get it on"); set(el, "[data-store-label]", "Google Play"); set(el, "[data-store-short]", "Get it"); }
    else if ($("[data-store-short]", el)) el.href = "#get";   // a computer: the nav's button goes to both badges
    else { el.href = APPLE; set(el, "[data-store-line]", "Download on the"); set(el, "[data-store-label]", "App Store"); }
  });
  var badges = $(".badges");                                 // the phone's own store first
  if (badges && android) badges.insertBefore($(".badge-play", badges), badges.firstChild);

  // ---------------------------------------------------------------- the nav, the dock and the hero's scroll
  var nav = $("#nav"), dock = $("#dock"), hero = $(".hero"), get = $("#get"), getSeen = false;
  var gio = io(function (es) { getSeen = es[0].isIntersecting; tick(); }, { threshold: 0.15 });
  if (gio && get) gio.observe(get);

  // ---------------------------------------------------------------- 2. the hero loop
  var hv = $("#heroVideo");
  if (hv && !saveData && !reduce) {
    var tall = window.innerHeight >= window.innerWidth;
    var base = tall ? "/assets/video/hero_9x16" : "/assets/video/hero_16x9";
    hv.poster = base + ".webp";
    hv.src = base + ".mp4";
    hv.preload = "auto";
    var p = hv.play();
    if (p && p.catch) p.catch(function () { /* low-power mode: the poster stays */ });
  } else if (hv && window.innerHeight < window.innerWidth) hv.poster = "/assets/video/hero_16x9.webp";

  // ---------------------------------------------------------------- 3. the map
  var ms = $("#track"), svg = $("#mapSvg"), stage = $(".map-stage"), sprite = $("#kartSprite");
  // a different racer each visit, over a soft glow (the second layer: full size, so the sheet's position leaves it put)
  if (sprite) sprite.style.backgroundImage = "url(/assets/img/spin/" + ["sunny", "gala", "kooka", "lori"][Math.floor(Math.random() * 4)] + "-96.webp), radial-gradient(closest-side, rgba(255, 225, 110, .45), rgba(255, 225, 110, 0))";
  var M = null, len = 0, cum = [], pinEls = [], caps = $$(".map-cap"), capAt = [];
  var core = $("#rlCore"), ink = $("#rlInk"), shadow = $("#rlShadow");
  var PINS = { trinity_row: [0, -1], slacky_creek: [0, -1], sandon_point: [0, 1], princes_hwy: [0, -1], bulli_beach: [40, 1] };
  var FILL = { yellow: "#FFD21D", teal: "#1FA3A8", lori: "#2E4FD6", gala: "#F2709C", coral: "#FF5A3C" };
  function pointAtS(s) {                                     // the line's point nearest race distance s (m)
    var L = M.line, i = 0;
    while (i < L.length - 1 && L[i + 1][2] <= s) i++;
    return i;
  }
  function buildMap(data) {
    M = data;
    var d = "M" + data.line.map(function (p) { return p[0] + " " + p[1]; }).join("L") + "Z";
    [core, ink, shadow].forEach(function (el) { el.setAttribute("d", d); });
    len = core.getTotalLength();
    cum = [0];
    for (var i = 1; i < data.line.length; i++) cum.push(cum[i - 1] + Math.hypot(data.line[i][0] - data.line[i - 1][0], data.line[i][1] - data.line[i - 1][1]));
    var total = cum[cum.length - 1];
    [core, ink, shadow].forEach(function (el) { el.style.strokeDasharray = len + " " + len; el.style.strokeDashoffset = len; });
    var NS = "http://www.w3.org/2000/svg", g = $("#mapPins");
    data.pins.forEach(function (pin) {
      var o = PINS[pin.id];
      if (!o) return;
      var i = pointAtS(pin.s), x = data.line[i][0], y = data.line[i][1];
      var frac = cum[i] / total, up = o[1] < 0;
      // keep the pill inside the part of the picture this screen shows (object-fit: cover crops a tall phone's sides)
      var seen = Math.min(data.w, data.h * svg.clientWidth / Math.max(1, svg.clientHeight)), edge = (data.w - seen) / 2 + 26;
      var tw = pin.name.length * 19 + 44, th = 58, px = clamp(x + o[0] - tw / 2, edge, data.w - edge - tw), py = up ? y - 92 - th : y + 60;
      var el = document.createElementNS(NS, "g");
      el.setAttribute("class", "pin");
      el.innerHTML = '<line class="stem" x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (up ? py + th : py) + '"/>' +
        '<rect x="' + (px + 6) + '" y="' + (py + 8) + '" width="' + tw + '" height="' + th + '" rx="29" fill="#091024"/>' +
        '<rect x="' + px + '" y="' + py + '" width="' + tw + '" height="' + th + '" rx="29" fill="' + (FILL[pin.col] || "#FF5A3C") + '"/>' +
        '<text x="' + (px + tw / 2) + '" y="' + (py + 42) + '" text-anchor="middle">' + pin.name + '</text>' +
        '<circle class="dot" cx="' + x + '" cy="' + y + '" r="13" fill="' + (FILL[pin.col] || "#FF5A3C") + '"/>';
      g.appendChild(el);
      pinEls.push({ el: el, at: frac, id: pin.id });
    });
    capAt = caps.map(function (c) {
      var a = c.getAttribute("data-at");
      if (a === "0") return 0;
      if (a === "end") return 2;
      var pe = pinEls.filter(function (x) { return x.id === a; })[0];
      return pe ? pe.at : 1;
    });
    drawMap(reduce ? 1 : 0, 0, !!reduce);
    setRunning(mapVisible && !document.hidden);
  }
  if (ms && svg) fetch("/assets/map.json").then(function (r) { return r.json(); }).then(buildMap).catch(function () { ms.classList.add("no-map"); });

  // the kart sprite's frame for a screen heading: the turntable (60 frames, 6 degrees apart, frame 0 facing the camera,
  // the nose swinging to screen left first) picked as comps/opener/map_kart.js frameFor does
  function spinPos(el, f) {
    f = ((Math.round(f) % 60) + 60) % 60;
    el.style.backgroundPosition = ((f % 10) / 9 * 100) + "% " + (Math.floor(f / 10) / 5 * 100) + "%";
  }
  function headingFrame(dx, dy) {
    var yaw = Math.atan2(dx, -dy) * 180 / Math.PI;           // 0 = driving away up the screen, 90 = to the right
    return (((yaw - 180) % 360) + 360) % 360 / 6;
  }
  // the lap drives itself while the map is on screen (and stops when it isn't): the first lap draws the line behind the
  // kart and pops the places as it passes them, then the kart keeps lapping the finished line. After every lap the
  // closing caption ("Now race it.") holds for a moment. Motion turned off: the whole line, still.
  var LAP = 11000, HOLD = 2600, lapT = 0, lapN = 1, holdT = 0, lapRunning = false, mapVisible = false, lastTs = 0;
  var lapLabel = $(".lap-meter span"), lapPct = $("#lapPct"), lapBar = $("#lapBar");
  // a finger on the screen or the page moving: the lap holds still (time doesn't pass), so a swipe never waits on it
  var quietUntil = 0, hush = function () { quietUntil = performance.now() + 350; };
  ["touchstart", "touchmove", "scroll"].forEach(function (ev) { window.addEventListener(ev, hush, { passive: true }); });
  function lapTick(ts) {
    if (!lapRunning) return;
    if (ts < quietUntil) { lastTs = ts; requestAnimationFrame(lapTick); return; }
    var dt = lastTs ? Math.min(64, ts - lastTs) : 16; lastTs = ts;
    if (holdT > 0) holdT -= dt;
    else {
      lapT += dt;
      if (lapT >= LAP) { lapT -= LAP; lapN++; holdT = HOLD; }
    }
    var f = holdT > 0 ? 0 : lapT / LAP;
    var first = lapN === 1;
    // the first lap pulls away from the line, then holds speed; later laps run flat out
    var k = first ? (f < 0.06 ? f * f / 0.12 : f - 0.03) / 0.97 : f;
    drawMap(first ? k : 1, k, holdT > 0);
    requestAnimationFrame(lapTick);
  }
  function setRunning(on) {
    if (reduce || !M) { if (M) drawMap(1, 0, true); return; }
    if (on && !lapRunning) { lapRunning = true; lastTs = 0; requestAnimationFrame(lapTick); }
    if (!on) lapRunning = false;
  }
  var mio = io(function (es) { mapVisible = es[0].isIntersecting; setRunning(mapVisible && !document.hidden); }, { threshold: 0.2 });
  if (mio && ms) mio.observe(ms);
  document.addEventListener("visibilitychange", function () { setRunning(mapVisible && !document.hidden); });

  // Each frame only moves the little kart: its point comes from the line's own table (no SVG path walking), where the
  // picture lands in the stage is measured once per screen size (no layout read per frame), and the line's layer repaints
  // only while the first lap is drawing it. (The earlier version forced a layout and repainted the map every frame, which
  // made swipes that started on the map stick.)
  var lastKart = null, lastDraw = -1, geo = null;
  function measure() {                                       // preserveAspectRatio slice = object-fit: cover
    if (!M || !svg) return;
    var sr = stage.getBoundingClientRect(), vr = svg.getBoundingClientRect();
    var sc = Math.max(vr.width / M.w, vr.height / M.h);
    geo = { sc: sc, ox: vr.left - sr.left + (vr.width - M.w * sc) / 2, oy: vr.top - sr.top + (vr.height - M.h * sc) / 2 };
  }
  function along(L) {                                        // the point at length L round the line (picture pixels)
    var n = cum.length, total = cum[n - 1], lo = 0, hi = n - 1;
    L = ((L % total) + total) % total;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (cum[mid] <= L) lo = mid; else hi = mid; }
    var a = M.line[lo], b = M.line[hi], u = (L - cum[lo]) / Math.max(1e-6, cum[hi] - cum[lo]);
    return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u };
  }
  function drawMap(draw, kf, closing) {
    if (!M) return;
    if (draw >= 1 ? lastDraw < 1 : Math.abs(draw - lastDraw) > 0.004) {   // the growing line: every ~3rd frame (the kart covers its tip)
      lastDraw = draw;
      var off = len * (1 - draw);
      core.style.strokeDashoffset = off; ink.style.strokeDashoffset = off; shadow.style.strokeDashoffset = off;
    }
    var pctTxt = closing ? "100%" : Math.round(kf * 100) + "%", lapTxt = "Lap " + (closing ? Math.max(1, lapN - 1) : lapN);
    if (lapPct && lapPct.textContent !== pctTxt) lapPct.textContent = pctTxt;
    if (lapLabel && lapLabel.textContent !== lapTxt) lapLabel.textContent = lapTxt;
    if (lapBar) lapBar.style.transform = "scaleX(" + (closing ? 1 : kf).toFixed(3) + ")";
    pinEls.forEach(function (p) { var on = draw >= p.at - 0.002; if (p.on !== on) { p.on = on; p.el.classList.toggle("on", on); } });
    var ci = 0;
    if (closing) ci = caps.length - 1;
    else capAt.forEach(function (a, i) { if (i < caps.length - 1 && kf >= a) ci = i; });
    caps.forEach(function (c, i) { if (c.classList.contains("is-on") !== (i === ci)) c.classList.toggle("is-on", i === ci); });
    // the kart on the line (on its head while the first lap draws it)
    if (!sprite) return;
    if (!geo) measure();
    var total = cum[cum.length - 1], L = total * (closing ? 0 : kf);
    var pt = along(L), ah = along(L + 14), bh = along(L - 14);
    var sx = geo.ox + pt.x * geo.sc, sy = geo.oy + pt.y * geo.sc, key = Math.round(sx * 2) + "," + Math.round(sy * 2);
    if (key === lastKart) return;
    lastKart = key;
    sprite.style.transform = "translate(" + sx.toFixed(1) + "px," + sy.toFixed(1) + "px)";
    spinPos(sprite, headingFrame(ah.x - bh.x, ah.y - bh.y));
  }

  // ---------------------------------------------------------------- one scroll loop for everything that follows the scroll
  var pending = false;
  function tick() {
    pending = false;
    var y = window.scrollY || window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("solid", y > 24);
    if (hero) {
      var hh = hero.offsetHeight, hp = clamp(y / hh);
      if (!reduce) hero.style.setProperty("--hp", hp.toFixed(4));
      if (dock) dock.classList.toggle("show", y > hh * 0.7 && !getSeen);
      if (hv && hv.src) { if (hp >= 1 && !hv.paused) hv.pause(); else if (hp < 1 && hv.paused && hv.readyState > 1 && !reduce) hv.play().catch(function () {}); }
    }
  }
  function onScroll() { if (!pending) { pending = true; requestAnimationFrame(tick); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { lastKart = null; geo = null; onScroll(); if (M && !lapRunning) drawMap(reduce ? 1 : (lapN > 1 ? 1 : lapT / LAP), lapT / LAP, !!reduce || holdT > 0); });
  tick();

  // ---------------------------------------------------------------- 4a. the locals
  $$(".pips").forEach(function (p) {
    var n = +p.getAttribute("data-n"), of = +p.getAttribute("data-of");
    for (var i = 0; i < Math.max(n, of); i++) { var e = document.createElement("i"); if (i >= of) e.className = "star"; p.appendChild(e); }
  });
  var lio = io(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting || e.target.classList.contains("seen")) return;
      e.target.classList.add("seen");
      $$(".pips i", e.target).forEach(function (pip, i, all) {
        var n = +pip.parentNode.getAttribute("data-n"), of = +pip.parentNode.getAttribute("data-of");
        if (i < n) setTimeout(function () { pip.classList.add("lit"); }, reduce ? 0 : 750 + i * 120 + (i >= of ? 260 : 0));
      });
    });
  }, { threshold: 0.55 });
  $$(".local").forEach(function (c) { if (lio) lio.observe(c); else c.classList.add("seen"); });
  var cards = $("#localCards"), dots = $$("#cardDots i");
  if (cards) cards.addEventListener("scroll", function () {
    var w = cards.firstElementChild.getBoundingClientRect().width + 16, i = Math.round(cards.scrollLeft / w);
    dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
  }, { passive: true });

  // ---------------------------------------------------------------- 4b. the garage: drag to spin
  var DRV = {
    sunny: { name: "Sunny", line: "The sulphur-crested cockatoo. Loud, fast and first to the bakery.", glow: "#FFC21C" },
    gala: { name: "Gala", line: "The galah. Pink, cheeky and never brakes for a corner.", glow: "#EE6E97" },
    kooka: { name: "Kooka", line: "The kookaburra. Laughs last, usually from the front.", glow: "#C9733F" },
    lori: { name: "Lori", line: "The rainbow lorikeet. Every colour, all the speed.", glow: "#3E6BFF" },
  };
  var sp = $("#spinner"), frame = 7, vel = 0, dragging = false, lastX = 0, lastT = 0, idle = true, inView = false, hint = $("#ttHint"), cur = "sunny";
  function sheet(k) { return "/assets/img/spin/" + k + ".webp"; }
  if (sp) {
    var started = false;
    var start = function () {
      if (started) return; started = true;
      sp.style.backgroundImage = "url(" + sheet("sunny") + ")";
      spinPos(sp, frame);
      var last = performance.now();
      (function loop(t) {
        var dt = Math.min(64, t - last); last = t;
        if (!dragging) {
          if (Math.abs(vel) > 0.002) { frame += vel * dt; vel *= Math.pow(0.94, dt / 16); }
          else if (idle && inView && !reduce) frame += dt * 0.012;
          spinPos(sp, frame);
        }
        requestAnimationFrame(loop);
      })(last);
    };
    var tio = io(function (es) { inView = es[0].isIntersecting; if (inView) start(); }, { rootMargin: "300px 0px" });
    if (tio) tio.observe(sp); else start();
    sp.addEventListener("pointerdown", function (e) {
      dragging = true; idle = false; vel = 0; lastX = e.clientX; lastT = e.timeStamp; sp.classList.add("grab");
      sp.setPointerCapture(e.pointerId);
      if (hint) hint.classList.add("gone");
    });
    sp.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX, dt = Math.max(1, e.timeStamp - lastT);
      frame -= dx / 7; vel = (-dx / 7) / dt; lastX = e.clientX; lastT = e.timeStamp;
      spinPos(sp, frame);
    });
    var up = function () { if (!dragging) return; dragging = false; sp.classList.remove("grab"); setTimeout(function () { idle = true; }, 2500); };
    sp.addEventListener("pointerup", up); sp.addEventListener("pointercancel", up);
    $$(".drivers button").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-drv");
        if (k === cur) return;
        cur = k;
        $$(".drivers button").forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        var d = DRV[k], img = new Image();
        sp.classList.add("swap");
        $("#drvName").textContent = d.name; $("#drvLine").textContent = d.line;
        $("#garageGlow").style.setProperty("--drv", d.glow);
        sp.setAttribute("aria-label", d.name + "'s kart. Drag to spin it.");
        img.onload = function () { sp.style.backgroundImage = "url(" + img.src + ")"; spinPos(sp, frame); requestAnimationFrame(function () { sp.classList.remove("swap"); }); vel = 0.06; };
        img.src = sheet(k);
      });
    });
  }

  // ---------------------------------------------------------------- 4c. the chat plays itself
  var chat = $("#chat");
  var cio = io(function (es) {
    if (!es[0].isIntersecting) return;
    cio.disconnect();
    $$(".msg", chat).forEach(function (m, i) { setTimeout(function () { m.classList.add("in"); }, reduce ? 0 : 250 + i * 650); });
  }, { threshold: 0.45 });
  if (chat) { if (cio) cio.observe(chat); else $$(".msg", chat).forEach(function (m) { m.classList.add("in"); }); }

  // ---------------------------------------------------------------- 4d. the track loops (load near the screen, play on it)
  var vio = io(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.src && !saveData) { v.src = v.getAttribute("data-src"); v.load(); }
        if (!reduce && v.src) v.play().catch(function () {});
      } else if (!v.paused) v.pause();
    });
  }, { threshold: 0.3 });
  $$(".lazy-vid").forEach(function (v) { if (vio) vio.observe(v); });

  // ---------------------------------------------------------------- 4e. the videos: tap to play with sound, one at a time
  var reels = $$(".reel");
  reels.forEach(function (r) {
    var v = $("video", r), btn = $(".reel-play", r), bar = $(".reel-bar", r);
    btn.addEventListener("click", function () {
      if (!v.src) v.src = v.getAttribute("data-src");
      if (v.paused) {
        reels.forEach(function (o) { var ov = $("video", o); if (ov !== v && !ov.paused) { ov.pause(); o.classList.remove("playing"); } });
        v.muted = false; v.play().then(function () { r.classList.add("playing"); }).catch(function () {});
      } else { v.pause(); r.classList.remove("playing"); }
    });
    v.addEventListener("timeupdate", function () { bar.style.setProperty("--p", (v.currentTime / (v.duration || 15)).toFixed(3)); });
    v.addEventListener("ended", function () { r.classList.remove("playing"); v.currentTime = 0; });
  });
  var rio = io(function (es) { es.forEach(function (e) { var v = $("video", e.target); if (!e.isIntersecting && v && !v.paused) { v.pause(); e.target.classList.remove("playing"); } }); }, { threshold: 0.2 });
  reels.forEach(function (r) { if (rio) rio.observe(r); });

  // ---------------------------------------------------------------- scroll-in reveals
  var targets = $$(".locals .wrap > *, .garage-copy > *, .mates-copy > *, .tracks .wrap > *, .track, .feats .wrap > .eyebrow, .feats h2, .feat, .watch .wrap > *, .get-in > h2, .get-in > .lede");
  var rv = io(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }); }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  if (rv && !reduce) targets.forEach(function (t, i) { t.setAttribute("data-rise", ""); t.style.transitionDelay = (i % 3) * 70 + "ms"; rv.observe(t); });
})();
