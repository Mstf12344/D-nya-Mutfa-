/* Dünya Mutfağı – Tezgâh: ana sayfa girişi (kütüphanesiz).
   1) Tabakları döner tablada çevir  2) kaç kişilik yapacağını seç, üstüne malzeme düşür
   3) kaydır: malzemeler miktarlarıyla alışveriş listene girer.
   Sadece hareket varken kare çizer; durunca döngü de durur. */
(function () {
  "use strict";
  var P = "/tezgah/";
  /* e: görselin tabak çapına oranı (kulp/kaşık payı), k: tabak ölçeği, r: duruş açısı, c: zemin, t: üst malzemeler, f: malzemenin yayıldığı yarıçap */
  var DISH = [
    ["tr-10", 1.42, 0.83, 39, "#12403A", ["peynir", "maydanoz", "zeytin", "tazesogan"], 0.76],
    ["es-0", 1.02, 1, 0, "#17335E", ["limon", "biber", "maydanoz", "pulbiber"], 0.72],
    ["tr-4", 1.02, 1, 0, "#5E1B2D", ["sumak", "maydanoz", "domates", "biber"], 0.62],
    ["tr-7", 1.02, 1, 0, "#1F4A2D", ["kaymak", "fistik", "findik", "tarcin"], 0.50],
    ["kr-0", 1.02, 1, 0, "#93490F", ["tazesogan", "pulbiber", "susam", "sogan"], 0.70],
    ["it-2", 1.12, 0.98, 0, "#0F4858", ["zeytin", "mantar", "pulbiber", "sogan"], 0.68],
    ["in-1", 1.8, 0.93, -92, "#4A1E50", ["lime", "sogan", "pulbiber", "tazesogan"], 0.70],
    ["tr-1", 1.22, 0.98, 0, "#30401C", ["domates", "biber", "nane", "pulbiber"], 0.58],
    ["tr-12", 1.62, 0.86, -40, "#1E4569", ["findik", "fistik", "tarcin", "nar"], 0.68],
    ["tr-23", 1.02, 1, 0, "#6B2A16", ["maydanoz", "limon", "tazesogan", "pulbiber"], 0.50]
  ];
  /* ad TR/EN, 1x ölçüde liste satırı TR/EN, adet, parça boyu (tabak çapına oran) */
  var TOP = {
    peynir: ["Beyaz peynir", "White cheese", "100 g beyaz peynir", "100 g white cheese", 9, 0.115],
    maydanoz: ["Maydanoz", "Parsley", "¼ demet maydanoz", "¼ bunch parsley", 7, 0.175],
    zeytin: ["Siyah zeytin", "Black olives", "50 g siyah zeytin", "50 g black olives", 10, 0.092],
    tazesogan: ["Taze soğan", "Spring onion", "2 dal taze soğan", "2 spring onions", 14, 0.062],
    limon: ["Limon", "Lemon", "1 adet limon", "1 lemon", 4, 0.205],
    lime: ["Misket limonu", "Lime", "1 adet misket limonu", "1 lime", 4, 0.20],
    biber: ["Yeşil biber", "Green pepper", "1 adet yeşil biber", "1 green pepper", 7, 0.15],
    pulbiber: ["Pul biber", "Chilli flakes", "1 çay kaşığı pul biber", "1 tsp chilli flakes", 13, 0.17],
    sumak: ["Sumak", "Sumac", "1 tatlı kaşığı sumak", "2 tsp sumac", 12, 0.17],
    domates: ["Domates", "Tomato", "1 adet domates", "1 tomato", 6, 0.165],
    kaymak: ["Kaymak", "Clotted cream", "100 g kaymak", "100 g clotted cream", 4, 0.17],
    fistik: ["Antep fıstığı", "Pistachio", "30 g Antep fıstığı", "30 g pistachios", 10, 0.16],
    findik: ["Fındık", "Hazelnut", "30 g fındık", "30 g hazelnuts", 9, 0.145],
    tarcin: ["Tarçın", "Cinnamon", "1 çay kaşığı tarçın", "1 tsp cinnamon", 9, 0.26],
    susam: ["Susam", "Sesame", "1 yemek kaşığı susam", "1 tbsp sesame seeds", 13, 0.16],
    sogan: ["Kırmızı soğan", "Red onion", "½ adet kırmızı soğan", "½ red onion", 8, 0.155],
    mantar: ["Mantar", "Mushroom", "100 g mantar", "100 g mushrooms", 7, 0.15],
    nane: ["Kuru nane", "Dried mint", "1 tatlı kaşığı kuru nane", "2 tsp dried mint", 11, 0.17],
    nar: ["Nar", "Pomegranate", "½ adet nar", "½ pomegranate", 9, 0.115]
  };
  var X = {
    tr: { reg: "Tezgâh: yemek seç ve malzemelerini hazırla", stage: "Yemekler. Değiştirmek için sağ ve sol ok tuşlarını kullan.", go: "Malzemeleri hazırla", slide: "Listeye kaydır", open: "Tarifi aç",
      back: "Yemeklere dön", sizes: "Kaç kişilik", top: "üzeri için", dt: function (n) { return n + " malzeme listende"; },
      dp: function (t, s) { return t + ", " + s + " ölçüsüyle alışveriş listene eklendi."; }, list: "Listeyi aç", again: "Başka yemek seç", added: "Eklendi", removed: "Çıkarıldı" },
    en: { reg: "Counter: pick a dish and get its ingredients ready", stage: "Dishes. Use the left and right arrow keys to change.", go: "Get the ingredients", slide: "Slide to list", open: "Open recipe",
      back: "Back to dishes", sizes: "Servings", top: "for topping", dt: function (n) { return n + " items on your list"; },
      dp: function (t, s) { return t + " for " + s + " is on your shopping list."; }, list: "Open list", again: "Pick another dish", added: "Added", removed: "Removed" }
  };
  var IC = {
    ar: '<svg class="i1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ls: '<svg class="i2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10M3.5 6l1.3 1.3L7.2 5M3.5 12l1.3 1.3L7.2 11M3.5 18l1.3 1.3L7.2 17"/></svg>',
    bk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    ck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  var EN1 = { people: "person", pizzas: "pizza", trays: "tray", bowls: "bowl" }, ENN = { person: "people", pizza: "pizzas", tray: "trays", bowl: "bowls" };

  var root, el = {}, D = [], N = 0, lang = "tr", built = false, mode = "pick";
  var p = 0, v = 0, target = 0, b = 0, bT = 0, sz = 1, szT = 1, szV = 0, raf = 0, last = 0, cur = -1, bgA = -1, bgB = -1;
  var G = { W: 0, H: 0, sw: 0, sh: 0, d: 200, T: 60, Ro: 260, small: false }, RM = false, opt = [], oi = 1, picked = {}, placed = [], drag = null, busy = false, hiRes = true;
  try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function clamp(x, a, z) { return x < a ? a : x > z ? z : x; }
  function mod(a, n) { return ((a % n) + n) % n; }
  function wrap(d) { d = mod(d, N); return d > N / 2 ? d - N : d; }
  function ez(t) { return t * t * (3 - 2 * t); }
  function lerp(a, z, t) { return a + (z - a) * t; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(q) { return root.querySelector(q); }
  function rnd(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }

  /* ---------- kurulum ---------- */
  function build() {
    el.stage = $(".tz-stage"); el.c = $(".tz-c"); el.bg = $(".tz-bg"); el.path = $(".tz-bg path"); el.rect = $(".tz-bg rect");
    el.panel = $(".tz-panel"); el.name = $(".tz-name"); el.meta = $(".tz-meta"); el.desc = $(".tz-desc"); el.ctl = $(".tz-ctl"); el.knob = $(".tz-knob");
    el.list = $(".tz-list"); el.lw = $(".tz-lw"); el.act = $(".tz-act"); el.link = $(".tz-act .tz-link");
    el.panel.querySelector(".tz-v-build").innerHTML = '<div class="tz-bh"><button type="button" class="tz-back">' + IC.bk + '</button><span class="tz-bn"></span></div>' +
      '<div class="tz-sr"><div class="tz-num" aria-live="polite"><span class="tz-roll notranslate" translate="no"><span></span></span><span class="tz-un"></span></div><div class="tz-sizes" role="group"></div></div>';
    el.panel.querySelector(".tz-v-done").innerHTML = '<p class="tz-dt" tabindex="-1"></p><p class="tz-dp"></p><div class="tz-db"><button type="button" class="tz-b p" data-a="open"></button><button type="button" class="tz-b" data-a="list"></button><button type="button" class="tz-b" data-a="again"></button></div>';
    el.back = $(".tz-back"); el.bn = $(".tz-bn"); el.roll = $(".tz-roll"); el.un = $(".tz-un"); el.sizes = $(".tz-sizes");
    el.dt = $(".tz-dt"); el.dp = $(".tz-dp");
    el.knob.innerHTML = IC.ar + IC.ls;

    /* sahne katmanları */
    el.c.innerHTML = '<div class="tz-fl"></div><div class="tz-fl"></div><div class="tz-fl"></div><div class="tz-bsh"></div><img class="tz-brd" alt="" decoding="async"><div class="tz-orb"></div><div class="tz-big"></div><div class="tz-drop"></div><div class="tz-lid"><img alt="" decoding="async"></div><div class="tz-tops"></div>';
    el.brd = $(".tz-brd"); el.bsh = $(".tz-bsh"); el.orb = $(".tz-orb"); el.big = $(".tz-big"); el.drop = $(".tz-drop"); el.lid = $(".tz-lid"); el.tops = $(".tz-tops"); el.fl = root.querySelectorAll(".tz-fl");

    el.stage.addEventListener("keydown", function (e) {
      if (mode !== "pick") return;
      if (e.key === "ArrowRight") { go(Math.round(target) + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { go(Math.round(target) - 1); e.preventDefault(); }
      else if ((e.key === "Enter" || e.key === " ") && e.target === el.stage) { setMode("build"); e.preventDefault(); }
    });
    dragStage(); slider();
    el.back.addEventListener("click", function () { setMode("pick"); el.ctl.focus({ preventScroll: true }); });
    el.link.addEventListener("click", openRecipe);
    root.querySelector(".tz-db").addEventListener("click", function (e) {
      var a = e.target.closest("[data-a]"); if (!a) return; a = a.dataset.a;
      if (a === "open") { openRecipe(); setTimeout(function () { setMode("pick"); }, 500); }
      else if (a === "list") { try { window.DMListe.open(); } catch (x) {} }
      else setMode("pick");
    });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && mode !== "pick" && root.contains(document.activeElement)) { setMode("pick"); el.stage.focus({ preventScroll: true }); } });
    if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); }).observe(el.stage); else addEventListener("resize", measure);
    addEventListener("resize", hh);
    /* telefonda yüzen Şef düğmesi, kaydırma düğmesinin üstüne gelecekse kenara çekilir */
    if ("IntersectionObserver" in window) new IntersectionObserver(function (x) { document.documentElement.classList.toggle("tz-near", x[0].isIntersecting); }, { rootMargin: "-" + Math.max(0, innerHeight - 178) + "px 0px 0px 0px" }).observe(el.ctl);
    built = true;
  }
  /* sitedeki "yazı boyutu" ayarı body'yi zoom ile büyütür; ekrandan okunan ölçüler buna bölünür */
  function Z() { var w = el.stage.offsetWidth; return w ? el.stage.getBoundingClientRect().width / w || 1 : 1; }
  function hh() { var z = Z(); root.style.setProperty("--tz-vh", Math.round(innerHeight / z) + "px"); var bar = document.querySelector("header.bar"); if (bar) root.style.setProperty("--tz-hh", Math.round(bar.getBoundingClientRect().height / z) + "px"); }

  function mkDishes() {
    el.orb.innerHTML = ""; el.big.innerHTML = "";
    D.forEach(function (o, i) {
      var t = document.createElement("button"); t.type = "button"; t.className = "tz-t"; t.tabIndex = -1; t.setAttribute("aria-label", o.title);
      t.innerHTML = '<i class="tz-sh"></i><img alt="" decoding="async" src="' + P + o.key + '-s.webp"><i class="h"></i>';
      t.addEventListener("click", function () { if (mode !== "build" && !(drag && drag.moved)) { if (mode === "done") setMode("pick"); } else return; go(p + wrap(i - p)); });
      el.orb.appendChild(t); o.th = t; o.thi = t.querySelector("img"); o.ths = t.firstChild; o.hit = t.lastChild;
      var g = document.createElement("div"); g.className = "tz-d"; g.innerHTML = '<div class="tz-sh"></div>'; g.style.visibility = "hidden"; el.big.appendChild(g); o.bg = g; o.bs = g.firstChild; o.im = null;
    });
  }
  function load(o) {
    if (o.im) return; var im = new Image(); im.alt = ""; im.decoding = "async"; im.src = P + o.key + (hiRes ? "" : "-m") + ".webp"; o.im = im; o.bg.appendChild(im); place(o);
    var ok = function () { o.ok = true; kick(); }; (im.decode ? im.decode() : Promise.reject()).then(ok, function () { if (im.complete) ok(); else im.onload = ok; });
  }
  function box(im, s) { im.style.width = im.style.height = s + "px"; im.style.left = im.style.top = -s / 2 + "px"; }
  function place(o) { var dd = G.d * 2; if (o.im) box(o.im, dd * o.e); o.bs.style.cssText = "width:" + dd * 1.12 + "px;height:" + dd * 1.12 + "px;left:" + (-dd * 0.56 + dd * 0.02) + "px;top:" + (-dd * 0.56 + dd * 0.045) + "px"; }

  /* ---------- ölçü ---------- */
  function measure() {
    var r = { width: el.stage.offsetWidth, height: el.stage.offsetHeight }, z = Z(); if (!r.width) return; hh();
    G.W = root.clientWidth; G.H = root.clientHeight; G.sw = r.width; G.sh = r.height; G.small = innerWidth <= 760;
    var T = G.T = G.small ? 46 : Math.round(clamp(r.height * 0.106, 58, 88)), ts = G.ts = G.small ? 56 : Math.round(clamp(r.height * 0.1, 62, 82));
    root.classList.toggle("tz-tall", !G.small && r.height >= 690);
    /* üstte yörünge + etiket, altta tahta sapı sığacak şekilde */
    var hd = G.small ? 84 : Math.round(34 + ts * 1.18), d = (G.sh - hd - (G.small ? 8 : 16)) / 2.30;
    d = Math.min(d, G.small ? r.width * 0.33 : (r.width / 2 - T * 1.15) / 1.16);
    G.d = d; G.Ro = d * 1.16 + T * 0.76;
    /* geniş ekranda yörünge yatayda açılır, yanlar boş kalmaz */
    G.kx = G.small ? 1 : clamp((r.width / 2 - T * 0.62) / G.Ro, 1, 1.34); G.fade = G.small ? 2.45 : (G.kx > 1.03 ? 4.15 : 3.1);
    var cy = d * 1.06 + hd, free = G.sh - cy - d * 1.24; if (free > 0) cy += (free - 12) * 0.5;
    var cx = r.width / 2 - (G.small ? 0 : d * 0.05);
    el.stage.style.setProperty("--cx", cx.toFixed(1) + "px"); el.stage.style.setProperty("--cy", cy.toFixed(1) + "px");
    var q1 = el.stage.getBoundingClientRect(), q0 = root.getBoundingClientRect(); G.z = z; G.px = (q1.left - q0.left) / z + cx; G.py = (q1.top - q0.top) / z + cy;
    hiRes = d * 2 * (window.devicePixelRatio || 1) > 620;
    var br = d * 1.16 * 1.42 * 2; box(el.brd, br); var bs = d * 2.52; el.bsh.style.cssText = "width:" + bs + "px;height:" + bs + "px;left:" + (-bs / 2 + d * 0.05) + "px;top:" + (-bs / 2 + d * 0.13) + "px";
    var want = P + (br * (window.devicePixelRatio || 1) > 900 ? "tahta" : "tahta-m") + ".webp"; if (el.brd.getAttribute("src") !== want) el.brd.src = want;
    D.forEach(function (o) {
      place(o); var s = T * o.k; box(o.thi, s * o.e); o.ths.style.cssText = "width:" + s * 1.2 + "px;height:" + s * 1.2 + "px;left:" + -s * 0.6 + "px;top:" + -s * 0.55 + "px";
      o.hit.style.cssText = "width:" + T * 1.06 + "px;height:" + T * 1.06 + "px;left:" + -T * 0.53 + "px;top:" + -T * 0.53 + "px";
    });
    root.style.setProperty("--ts", ts + "px");
    el.bg.setAttribute("viewBox", "0 0 " + G.W + " " + G.H); layoutTops(); floats(); bgA = bgB = -1; draw(); if (mode === "pick" && !busy) toK(kMax(), 0);
  }

  /* ---------- hareket ---------- */
  function go(t) { target = t; kick(); }
  function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(ts) {
    raf = 0; var dt = last ? Math.min((ts - last) / 1000, 0.032) : 0.016; last = ts; var on = false;
    if (RM) { if (!drag || drag.done) p = target; v = 0; b = bT; sz = szT; }
    else {
      if (!drag || !drag.moved || drag.done) { for (var i = 0; i < 2; i++) { v += (-150 * (p - target) - 21 * v) * dt / 2; p += v * dt / 2; } if (Math.abs(p - target) < 0.0006 && Math.abs(v) < 0.006) { p = target; v = 0; } else on = true; }
      b += (bT - b) * (1 - Math.exp(-dt * 9)); if (Math.abs(b - bT) < 0.002) b = bT; else on = true;
      szV += (-240 * (sz - szT) - 17 * szV) * dt; sz += szV * dt; if (Math.abs(sz - szT) < 0.0006 && Math.abs(szV) < 0.006) { sz = szT; szV = 0; } else on = true;
    }
    draw(); if (on) raf = requestAnimationFrame(tick); else if (p === target) { p = target = mod(target, N); }
  }

  function draw() {
    if (!N || !G.sw) return;
    var i0 = Math.floor(p + 1e-6), f = p - i0; if (f < 0) f = 0; var d2 = G.d * 2, T = G.T;
    D.forEach(function (o, i) {
      var d = wrap(i - p), a = Math.abs(d), t = ez(Math.min(a, 1)), an = (-90 + d * 27) * Math.PI / 180, R = G.Ro * (1 + 0.22 * b);
      var x = Math.cos(an) * R * G.kx * t + (a < 1 ? (d < 0 ? -1 : 1) * Math.sin(a * Math.PI) * G.d * 0.34 : 0), y = Math.sin(an) * R * t;
      var small = T / d2, s = lerp(1, small, Math.min(1, t * 1.06)), rot = o.r + clamp(d, -1, 1) * 130 + (a > 1 ? (a - 1) * (d < 0 ? -1 : 1) * 27 : 0);
      var fade = G.fade, op = a < fade ? 1 : clamp(1 - (a - fade) / 0.6, 0, 1); if (a > 0.02) op *= 1 - b;
      var big = s > 0.4 && a < 1; if (a < 1.6) load(o); if (big && !o.ok) big = false;
      if (big) {
        var ss = s * o.k * (a < 0.5 ? sz : 1); o.bg.style.visibility = ""; o.bg.style.opacity = op; o.bg.style.zIndex = 20 - Math.round(a * 10);
        o.bg.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(" + ss.toFixed(4) + ")"; o.im.style.transform = "rotate(" + rot.toFixed(2) + "deg)"; o.th.style.visibility = "hidden";
      } else {
        o.bg.style.visibility = "hidden"; var vis = op > 0.01; o.th.style.visibility = vis ? "" : "hidden";
        if (vis) { o.th.style.opacity = op; o.th.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(" + (s / small).toFixed(4) + ")"; o.thi.style.transform = "rotate(" + rot.toFixed(2) + "deg)"; }
      }
    });
    el.brd.style.transform = "rotate(" + clamp(-v * 1.6, -9, 9).toFixed(2) + "deg)";
    el.drop.style.transform = "scale(" + (D[mod(Math.round(p), N)].k * sz).toFixed(4) + ")";
    /* zemin: sıradaki yemeğin rengi dalgalı bir kenarla içeri akar */
    var A = mod(i0, N), B = mod(i0 + 1, N);
    if (bgA !== A) { bgA = A; el.rect.setAttribute("fill", D[A].c); } if (bgB !== B) { bgB = B; el.path.setAttribute("fill", D[B].c); }
    var q = ez(clamp((f - 0.06) / 0.88, 0, 1));
    if (q <= 0) el.path.setAttribute("d", ""); else {
      var W = G.W, H = G.H, amp = Math.sin(q * Math.PI) * Math.min(W * 0.07, 90), bx = W + amp * 1.6 - q * (W + amp * 3.4), n = 9, pt = [], j;
      for (j = 0; j <= n; j++) { var yy = H * j / n; pt.push([bx + amp * Math.sin(j * 1.25 + q * 4.4) - amp * 1.5 * Math.exp(-Math.pow((yy - G.py) / (G.d * 0.9), 2)), yy]); }
      var s0 = "M" + (W + 2) + " 0L" + pt[0][0].toFixed(1) + " 0"; for (j = 0; j < n; j++) { var m = (pt[j][1] + pt[j + 1][1]) / 2; s0 += "C" + pt[j][0].toFixed(1) + " " + m.toFixed(1) + " " + pt[j + 1][0].toFixed(1) + " " + m.toFixed(1) + " " + pt[j + 1][0].toFixed(1) + " " + pt[j + 1][1].toFixed(1); }
      el.path.setAttribute("d", s0 + "L" + (W + 2) + " " + H + "Z");
    }
    /* yazı: tabakla birlikte kayar, ortada değişir */
    var idx = mod(Math.round(p), N), fr = p - Math.round(p); if (idx !== cur) { cur = idx; text(); }
    var to = clamp(1 - Math.abs(fr) * 2.7, 0, 1), tx = (-fr * (G.small ? 90 : 150)).toFixed(1);
    el.name.style.opacity = to; el.name.style.transform = "translate3d(" + tx + "px,0,0)"; el.meta.style.opacity = to; el.desc.style.opacity = to * 0.86; el.lw.style.opacity = mode === "pick" ? to : 1;
    el.meta.style.transform = "translate3d(" + (tx * 0.6).toFixed(1) + "px,0,0)"; el.desc.style.transform = "translate3d(" + (tx * 0.35).toFixed(1) + "px,0,0)";
    [0, 1, 2].forEach(function (k) { var u = el.fl[k], F = FL[k]; u.style.opacity = to * (1 - b); u.style.transform = "translate3d(" + (F[0] * G.d * (k ? 0.35 + 0.65 * G.kx : 1) - fr * G.d * F[3] - (F[0] < 0 ? 1 : -1) * b * 60).toFixed(1) + "px," + (F[1] * G.d + Math.abs(fr) * 40).toFixed(1) + "px,0) rotate(" + (F[4] + fr * 90).toFixed(1) + "deg)"; });
  }
  var FL = [[-1.27, 0.98, 0.40, 1.5, -18], [1.56, -1.02, 0.36, 2.0, 24], [1.66, 0.36, 0.26, 2.6, -40]];
  function floats() { var o = D[cur < 0 ? 0 : cur]; if (!o) return; var pick = o.t.filter(function (t) { return !/pulbiber|sumak|nane|susam|tarcin|findik|peynir|kaymak/.test(t); }); [0, 1, 2].forEach(function (k) { var u = el.fl[k], n = pick[k % pick.length], show = !G.small && G.sw > 520 && k < (G.fade > 4 ? 2 : 3); if (!show || !n) { u.innerHTML = ""; return; } if (u.dataset.n !== n || !u.firstChild) { u.dataset.n = n; u.innerHTML = '<img alt="" decoding="async" src="' + P + "m-" + n + '.webp">'; } box(u.firstChild, FL[k][2] * G.d); }); }

  function text() {
    var o = D[cur]; el.name.textContent = o.title; el.name.classList.toggle("l", o.title.length > 15);
    el.meta.innerHTML = "<span>" + o.flag + esc(o.country) + "</span><span>" + esc(o.time) + "</span><span>" + esc(o.level) + "</span>"; el.desc.textContent = o.desc;
    root.style.setProperty("--c", o.c); floats(); if (mode === "pick") list();
  }

  /* ---------- sürükleme ---------- */
  function dragStage() {
    var s = el.stage;
    s.addEventListener("pointerdown", function (e) { if (mode === "build" || (e.pointerType === "mouse" && e.button)) return; drag = { x: e.clientX, y: e.clientY, p: p, moved: false, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, vx: 0, onBtn: !!e.target.closest(".tz-t") }; });
    addEventListener("pointermove", function (e) {
      if (!drag || drag.done || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x;
      if (!drag.moved) { if (Math.abs(dx) < 7) return; if (Math.abs(e.clientY - drag.y) > Math.abs(dx) * 1.2 && e.pointerType !== "mouse") { drag = null; return; } drag.moved = true; if (mode === "done") setMode("pick"); drag.p = p; drag.x = e.clientX; dx = 0; s.classList.add("drag"); try { s.setPointerCapture(e.pointerId); } catch (x) {} }
      var dt = Math.max(1, e.timeStamp - drag.lt); drag.vx = drag.vx * 0.6 + (e.clientX - drag.lx) / dt * 0.4; drag.lx = e.clientX; drag.lt = e.timeStamp;
      var np = drag.p - dx / (G.d * G.z * 1.75); v = clamp((np - p) * 22, -6, 6); p = np; target = p; kick();
    }, { passive: true });
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return; var g = drag; g.done = true; s.classList.remove("drag");
      if (g.moved) { var sp = e && e.timeStamp - g.lt > 90 ? 0 : g.vx; var vel = -sp * 1000 / (G.d * G.z * 1.75); v = clamp(vel, -9, 9); target = Math.round(p + clamp(vel * 0.16, -1.4, 1.4)); if (target === Math.round(g.p) && Math.abs(p - g.p) > 0.18) target += p > g.p ? 1 : -1; kick(); setTimeout(function () { drag = null; }, 0); }
      else { drag = null; if (e && e.type === "pointerup" && !g.onBtn && mode !== "build") { var r = s.getBoundingClientRect(), x = (e.clientX - r.left) / G.z - parseFloat(s.style.getPropertyValue("--cx")), y = (e.clientY - r.top) / G.z - parseFloat(s.style.getPropertyValue("--cy")); if (Math.hypot(x, y) < G.d) setMode(mode === "done" ? "pick" : "build"); } }
    }
    addEventListener("pointerup", end); addEventListener("pointercancel", end); s.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  /* ---------- kaydırma düğmesi ---------- */
  var kx = 0, kd = null, kAn = 0;
  function kMax() { return el.ctl.clientWidth - 60; }
  function setK(x) { kx = x; el.ctl.style.setProperty("--x", x.toFixed(1) + "px"); el.ctl.style.setProperty("--q", mode === "build" ? clamp(x / (kMax() || 1), 0, 1).toFixed(3) : 0); }
  function toK(x, ms, done) {
    cancelAnimationFrame(kAn); if (RM || !ms) { setK(x); done && done(); return; } var a = kx, t0 = 0;
    (function st(ts) { if (!ts) { kAn = requestAnimationFrame(st); return; } if (!t0) t0 = ts; var t = clamp((ts - t0) / ms, 0, 1); setK(lerp(a, x, 1 - Math.pow(1 - t, 3))); if (t < 1) kAn = requestAnimationFrame(st); else done && done(); })(0);
  }
  function slider() {
    var c = el.ctl;
    c.addEventListener("pointerdown", function (e) { if (mode !== "build" || busy) return; kd = { x: e.clientX, k: kx, id: e.pointerId, m: false }; cancelAnimationFrame(kAn); try { c.setPointerCapture(e.pointerId); } catch (x) {} });
    c.addEventListener("pointermove", function (e) { if (!kd || e.pointerId !== kd.id) return; var dx = (e.clientX - kd.x) / (G.z || 1); if (Math.abs(dx) > 4) kd.m = true; if (kd.m) setK(clamp(kd.k + dx, 0, kMax())); });
    function up(e) { if (!kd) return; var g = kd; kd = null; if (!g.m) return; c._sw = 1; setTimeout(function () { c._sw = 0; }, 60); if (e.type !== "pointercancel" && kx > kMax() * 0.72) toK(kMax(), 120, finish); else toK(0, 320); }
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("click", function () { if (busy || c._sw) return; if (mode === "pick") setMode("build"); else if (mode === "build") { toK(kMax(), 420, finish); } });
  }

  /* ---------- hazırlık ---------- */
  function L() { return X[lang]; }
  function o() { return D[mod(Math.round(target), N)]; }
  function unit(n) { var u = o().unit; if (lang === "en") return n === 1 ? (EN1[u] || u) : (ENN[u] || u); return u; }
  function factor() { return opt[oi] / o().base; }
  function setMode(m) {
    if (m === mode) return; var from = mode, first = [el.panel, el.act].map(function (e) { return e.getBoundingClientRect().top; });
    if (m === "build") { target = Math.round(p === target ? p : target); prep(); }
    mode = m; root.dataset.m = m; if (m !== "build") root.classList.remove("cl"); else list(); bT = m === "build" ? 1 : 0;
    toK(m === "pick" ? kMax() : 0, from === "done" ? 0 : 420);
    el.ctl.setAttribute("aria-label", m === "build" ? L().slide : L().go);
    if (m === "pick") { szT = 1; picked = {}; list(); clearDrop(); lid(false); }
    if (!RM && !G.small && el.act.animate) [el.panel, el.act].forEach(function (e, i) { var dy = (first[i] - e.getBoundingClientRect().top) / (G.z || 1); if (Math.abs(dy) > 1 && m !== "done" && from !== "done") e.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.7,.1,1)" }); });
    if (m === "build" && document.activeElement === el.stage) el.back.focus({ preventScroll: true });
    /* telefonda düğmeye aşağıdan basıldıysa tabak yeniden görünür olsun */
    if (m === "build" && G.small) { var bar = document.querySelector("header.bar"), st = el.stage.getBoundingClientRect().top - (bar ? bar.getBoundingClientRect().bottom : 0); if (st < -50) scrollBy({ top: st, behavior: RM ? "auto" : "smooth" }); }
    kick();
  }
  function prep() {
    var d = o(), bs = d.base; picked = {}; clearDrop();
    opt = bs === 1 ? [1, 2, 3] : [Math.max(1, Math.round(bs / 2)), bs, bs * 2]; oi = opt.indexOf(bs); szT = [0.88, 1, 1.07][oi];
    el.bn.textContent = d.title; el.sizes.setAttribute("aria-label", L().sizes);
    el.sizes.innerHTML = opt.map(function (n, i) { return '<button type="button" class="tz-sz notranslate" translate="no" data-i="' + i + '" aria-pressed="' + (i === oi) + '" aria-label="' + n + " " + esc(unit(n)) + '">' + n + "</button>"; }).join("");
    el.sizes.querySelectorAll("button").forEach(function (x) { x.onclick = function () { size(+x.dataset.i); }; });
    el.roll.innerHTML = "<span>" + opt[oi] + "</span>"; el.un.textContent = unit(opt[oi]);
    el.tops.innerHTML = d.t.map(function (t, i) { var q = TOP[t]; return '<button type="button" class="tz-top ' + (i === 0 || i === 3 ? "d" : "u") + '" style="--i:' + i + '" data-t="' + t + '" aria-pressed="false"><img alt="" src="' + P + "m-" + t + '.webp"><em>' + IC.ck + "</em><span>" + esc(q[lang === "en" ? 1 : 0]) + "</span></button>"; }).join("");
    el.tops.querySelectorAll("button").forEach(function (x) { x.onclick = function () { toggle(x.dataset.t, x); }; });
    layoutTops(); void el.tops.offsetWidth; list();
    if (!el.lid.firstChild.getAttribute("src")) el.lid.firstChild.src = P + "kapak.webp";
  }
  function layoutTops() { var ts = G.ts, kx = 1 + (G.kx - 1) * 0.5, R = G.d * 1.16 + ts * (G.small ? 0.5 : 0.72), an = G.small ? [-151, -111, -69, -29] : [-160, -114, -66, -20]; el.tops.querySelectorAll(".tz-top").forEach(function (x, i) { var a = an[i] * Math.PI / 180; x.style.setProperty("--tx", (Math.cos(a) * R * kx).toFixed(1) + "px"); x.style.setProperty("--ty", (Math.sin(a) * R).toFixed(1) + "px"); }); }
  function size(i) {
    if (i === oi) return; var up = i > oi; oi = i; szT = [0.88, 1, 1.07][i]; el.sizes.querySelectorAll("button").forEach(function (x, j) { x.setAttribute("aria-pressed", j === i); });
    var old = el.roll.lastElementChild, nw = document.createElement("span"); nw.textContent = opt[i];
    if (old.animate && !RM) { el.roll.innerHTML = ""; old.className = "o"; el.roll.appendChild(old); el.roll.appendChild(nw); var h = up ? 1 : -1, op = { duration: 420, easing: "cubic-bezier(.2,.7,.1,1)", fill: "both" }; old.animate([{ transform: "none" }, { transform: "translateY(" + -110 * h + "%)" }], op).onfinish = function () { old.remove(); }; nw.animate([{ transform: "translateY(" + 110 * h + "%)" }, { transform: "none" }], op); } else { el.roll.innerHTML = ""; el.roll.appendChild(nw); }
    el.un.textContent = unit(opt[i]); list(true); kick();
  }
  function scale(s) { try { return window.DMListe.scale(s, factor()); } catch (e) { return s; } }
  function extras() { return o().t.filter(function (t) { return picked[t]; }).map(function (t) { return scale(TOP[t][lang === "en" ? 3 : 2]) + " (" + L().top + ")"; }); }
  function list(ch) {
    var pk = mode === "pick", d = pk ? D[cur < 0 ? 0 : cur] : o(), sc = pk ? function (x) { return x; } : scale, re = /^(\s*(?:\d+(?:[.,]\d+)?(?:\s*[½¼¾⅓⅔⅛])?|[½¼¾⅓⅔⅛])(?:\s*[–-]\s*\d+)?)(.*)$/, base = d.ing;
    var row = function (t, x) { var m = t.match(re); return "<li" + (x ? ' class="x"' : "") + ">" + (m ? '<b class="' + (ch ? "ch" : "") + '">' + esc(m[1]) + "</b>" + esc(m[2]) : esc(t)) + "</li>"; };
    el.list.innerHTML = base.map(function (s) { return row(sc(s)); }).join("") + (pk ? [] : extras()).map(function (s) { return row(s, !ch); }).join("");
  }

  /* malzemeler tabağın üstüne düşer */
  function spots(n, seed, rad, gap, near) { var r = rnd(seed), out = [], g = gap, tr = 0; while (out.length < n && tr < 900) { tr++; if (tr % 150 === 0) g *= 0.8; var a = r() * 6.2832, q = Math.sqrt(0.03 + r() * 0.97) * rad, x = Math.cos(a) * q, y = Math.sin(a) * q; if (out.every(function (c) { return Math.hypot(c[0] - x, c[1] - y) > g; }) && near.every(function (c) { return Math.hypot(c[0] - x, c[1] - y) > (c[2] + gap) * 0.42 * (g / gap); })) out.push([x, y, r() * 360, 0.86 + r() * 0.28]); } return out; }
  function toggle(t, btn) {
    var on = !picked[t]; picked[t] = on; btn.setAttribute("aria-pressed", on); list();
    if (!on) { placed = placed.filter(function (c) { return c[3] !== t; }); el.drop.querySelectorAll('[data-t="' + t + '"]').forEach(function (e, i) { if (!e.animate || RM) return e.remove(); e.animate([{ opacity: 1 }, { opacity: 0, transform: e.style.transform + " scale(1.5)" }], { duration: 200, delay: i * 12, fill: "both" }).onfinish = function () { e.remove(); }; }); return; }
    var d = o(), q = TOP[t], n = q[4], D2 = G.d * 2, s = q[5] * D2, ix = d.t.indexOf(t);
    spots(n, 11 + ix * 37 + d.key.length * 5 + d.key.charCodeAt(3), d.f * G.d, s * 0.98, placed).forEach(function (c, i) {
      if (n < 10) placed.push([c[0], c[1], s, t]);
      var im = new Image(); im.className = "tz-pc"; im.alt = ""; im.dataset.t = t; im.src = P + "m-" + t + ".webp"; var w = s * c[3]; box(im, w);
      var fin = "translate(" + c[0].toFixed(1) + "px," + c[1].toFixed(1) + "px) rotate(" + c[2].toFixed(0) + "deg)"; im.style.transform = fin; el.drop.appendChild(im);
      if (RM || !im.animate) return;
      im.animate([{ opacity: 0, transform: "translate(" + (c[0] * 0.7).toFixed(1) + "px," + (c[1] - G.d * 1.9).toFixed(1) + "px) rotate(" + (c[2] - 220).toFixed(0) + "deg) scale(1.9)", easing: "cubic-bezier(.45,0,.85,.6)" }, { opacity: 1, offset: 0.2 }, { transform: fin + " scale(.94)", offset: 0.72, easing: "ease-out" }, { transform: fin + " scale(1.09)", offset: 0.86, easing: "ease-in" }, { opacity: 1, transform: fin }], { duration: 560, delay: i * 38, fill: "backwards" });
    });
    if (!RM) setTimeout(function () { szV += 0.32; kick(); }, 400);
  }
  function clearDrop() { placed = []; var c = Array.prototype.slice.call(el.drop.children); c.forEach(function (e) { if (!e.animate || RM) return e.remove(); e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "both" }).onfinish = function () { e.remove(); }; }); }

  /* ---------- bitiş ---------- */
  function lid(on, cb) {
    var im = el.lid.firstChild; box(im, G.d * 2 * 1.14 * o().k * szT);
    if (!im.animate || RM) { el.lid.style.opacity = on ? 1 : 0; cb && cb(); return; }
    if (on) { el.lid.style.opacity = 1; im.animate([{ opacity: 0, transform: "translateY(" + -G.d * 1.3 + "px) scale(1.55) rotate(-24deg)", easing: "cubic-bezier(.5,0,.85,.7)" }, { opacity: 1, offset: 0.25 }, { transform: "none", offset: 0.7 }, { transform: "scale(1.022)", offset: 0.82 }, { opacity: 1, transform: "none" }], { duration: 620 }); setTimeout(function () { szV -= 0.7; kick(); cb && cb(); }, 440); }
    else if (+el.lid.style.opacity) { im.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(" + -G.d * 1.2 + "px) scale(1.4) rotate(20deg)" }], { duration: 380, easing: "cubic-bezier(.4,0,.7,.2)", fill: "forwards" }).onfinish = function (e) { el.lid.style.opacity = 0; try { this.cancel(); } catch (x) {} }; }
  }
  function finish() {
    if (busy) return; busy = true; root.classList.add("cl"); var d = o(), n = 0, ex = extras();
    try { n = window.DMListe.add(d.key, opt[oi], factor(), ex); } catch (e) { console.error(e); }
    lid(true, function () {
      el.dt.textContent = L().dt(n); el.dp.textContent = L().dp(d.title, opt[oi] + " " + unit(opt[oi]));
      setMode("done"); fly(n); busy = false; el.dt.focus({ preventScroll: true });
    });
  }
  function fly(n) {
    var to = null; ["shopBtn", "msBtn", "menuBtn", "moreBtn"].some(function (id) { var x = document.getElementById(id); if (x) { var r = x.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight) { to = [x, r]; return true; } } return false; });
    if (!to || RM || !root.animate) return; var c = el.c.getBoundingClientRect(), f = document.createElement("div"); f.className = "tz-fly notranslate"; f.setAttribute("translate", "no"); f.textContent = "+" + n; document.body.appendChild(f);
    var w = f.offsetWidth / 2, z = G.z || 1, x0 = c.left / z - w, y0 = c.top / z - 22, x1 = (to[1].left + to[1].width / 2) / z - w, y1 = (to[1].top + to[1].height / 2) / z - 22, k = [], i;
    for (i = 0; i <= 12; i++) { var t = i / 12, e = t * t * (3 - 2 * t), mx = lerp(x0, x1, 0.25), my = Math.min(y0, y1) - 30; var x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * mx + e * e * x1, y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * my + e * e * y1; k.push({ transform: "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" + lerp(1.15, 0.45, e * e).toFixed(3) + ")", opacity: i === 12 ? 0.2 : 1 }); }
    f.animate([{ transform: "translate(" + x0 + "px," + y0 + "px) scale(0)", opacity: 0 }, { transform: "translate(" + x0 + "px," + y0 + "px) scale(1.15)", opacity: 1 }], { duration: 240, easing: "cubic-bezier(.2,1.4,.4,1)", fill: "forwards" }).onfinish = function () {
      f.animate(k, { duration: 760, delay: 160, fill: "both" }).onfinish = function () { f.remove(); to[0].animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" }); };
    };
  }
  function openRecipe() { var d = o(); try { if (mode !== "pick" && window.DMListe) window.DMListe.serv(d.key, opt[oi]); openSheet(d.key); } catch (e) {} }

  /* ---------- dışa açık: dil değişince yeniden çağrılır ---------- */
  function render(rows, l) {
    root = document.getElementById("tz"); if (!root) return; var by = {}; rows.forEach(function (r) { by[r.key] = r; });
    lang = l === "en" ? "en" : "tr"; if (!built) build(); if (mode !== "pick") setMode("pick");
    D = DISH.filter(function (x) { return by[x[0]]; }).map(function (x) { var r = by[x[0]], m = String(r.serves || "").replace(/^\s*makes\s+/i, "").match(/(\d+)\s*([^\s(]+)/) || [0, 1, ""];
      return { key: x[0], e: x[1], k: x[2], r: x[3], c: x[4], t: x[5], f: x[6], title: r.title.replace(/\s*\(.*?\)\s*/g, " ").trim(), country: r.country, flag: r.flag, time: String(r.time).split(" + ")[0].replace(/\s*\(.*?\)/, ""), level: r.level, desc: r.desc, ing: r.ing, base: +m[1] || 1, unit: m[2] }; });
    N = D.length; if (!N) { root.hidden = true; return; } var t = L(); root.setAttribute("aria-label", t.reg); el.stage.setAttribute("aria-label", t.stage);
    $(".tz-l1").textContent = t.go; $(".tz-l2 span").textContent = t.slide; el.link.textContent = t.open; el.back.setAttribute("aria-label", t.back); el.ctl.setAttribute("aria-label", t.go);
    root.querySelector('[data-a="open"]').textContent = t.open; root.querySelector('[data-a="list"]').textContent = t.list; root.querySelector('[data-a="again"]').textContent = t.again;
    mkDishes(); cur = -1; hh(); measure(); toK(kMax(), 0);
    if (!render.once) { render.once = 1; if (!RM) { p = target - 1.15; v = 0; } kick(); }
  }
  window.Tezgah = { render: render, goster: function () { if (!built) return; measure(); if (mode === "pick") toK(kMax(), 0); }, bosalt: function () { if (built && mode !== "pick") setMode("pick"); }, keys: DISH.map(function (x) { return x[0]; }), bilgi: DISH.reduce(function (o, x) { o[x[0]] = { e: x[1], k: x[2], r: x[3], c: x[4] }; return o; }, {}) };
})();
