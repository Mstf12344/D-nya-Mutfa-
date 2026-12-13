/* Dünya Mutfağı – hareket katmanı
   Hafif tutuldu: yalnızca transform ve opacity kullanılır.
   "Hareketi azalt" açıksa bu dosya hiçbir şey yapmaz; zayıf telefonlarda (≤2 GB bellek veya ≤2 çekirdek)
   kart→detay geçişi ve kart yeniden dizilimi kapalıdır, diğer hafif efektler kalır. */
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  var rm = matchMedia("(prefers-reduced-motion: reduce)");
  if (rm.matches) return;
  var lite = !!((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2));
  /* Dokunmatik cihazda (telefon/tablet) ağır geçişler kapalı: görünüm geçişi ve kart yeniden dizilimi gerçek telefonda takılıyor */
  if (!lite && matchMedia("(pointer: coarse)").matches) lite = true;
  if (lite) H.classList.add("dm-lite");

  /* ---------- CSS ---------- */
  var E = "cubic-bezier(.2,.8,.2,1)";
  var css = [
    "@keyframes dmUp{from{opacity:0;transform:translateY(16px)}}",
    "@keyframes dmFade{from{opacity:0}}",
    "@keyframes dmPm{from{opacity:0;transform:translate(-50%,-46%) scale(.96)}}",
    "@keyframes dmSheetUp{from{opacity:0;transform:translateY(44px)}}",
    "@keyframes dmPop{0%{transform:scale(1)}40%{transform:scale(1.4)}100%{transform:scale(1)}}",
    "@keyframes dmStar{0%{transform:scale(.7)}55%{transform:scale(1.3)}100%{transform:scale(1)}}",
    "@keyframes dmTab{0%{transform:translateY(0)}40%{transform:translateY(-4px) scale(1.15)}100%{transform:none}}",
    "@keyframes dmVtIn{from{opacity:0;transform:translateX(36px)}}",
    "@keyframes dmVtOut{to{opacity:0;transform:translateX(36px)}}",
    /* 4. ana sayfa açılışı */
    ".hero .hb-top{animation:dmUp .6s " + E + " backwards}",
    ".hero .h-l1{display:inline-block;animation:dmUp .7s " + E + " .08s backwards}",
    ".hero .h-l2{display:inline-block;animation:dmUp .7s " + E + " .2s backwards}",
    ".hero .hb-dishes{animation:dmFade .8s ease .35s backwards}",
    ".hero .hb-foot{animation:dmUp .7s " + E + " .45s backwards}",
    ".bigsearch h2{animation:dmUp .6s " + E + " .1s backwards}",
    ".bigsearch #bsSub{animation:dmUp .6s " + E + " .18s backwards}",
    ".bigsearch .bs-form{animation:dmUp .6s " + E + " .26s backwards}",
    ".bigsearch .bs-chips{animation:dmUp .6s " + E + " .34s backwards}",
    ".bs-res.dm-first .bs-item{animation:dmUp .35s " + E + " backwards}",
    ".bs-res.dm-first .bs-item:nth-child(2){animation-delay:.04s}.bs-res.dm-first .bs-item:nth-child(3){animation-delay:.08s}",
    ".bs-res.dm-first .bs-item:nth-child(4){animation-delay:.12s}.bs-res.dm-first .bs-item:nth-child(5){animation-delay:.16s}",
    ".bs-res.dm-first .bs-item:nth-child(n+6){animation-delay:.2s}",
    /* 3. kartlar: basınca küçülme, favori ve yıldız zıplaması */
    ".card:active{transform:scale(.985)!important;transition-duration:.1s!important}",
    ".card .fav,#sheetFav{transition:transform .15s}",
    ".card .fav:active,#sheetFav:active{transform:scale(.86)}",
    ".dm-pop svg{animation:dmPop .42s cubic-bezier(.3,1.6,.5,1)}",
    ".tp-sec button.on{animation:dmStar .36s cubic-bezier(.3,1.6,.5,1)}",
    /* 6. pencereler ve alt menü */
    ".pm:not([hidden]){animation:dmPm .26s " + E + "}",
    ".pm-scrim:not([hidden]),#msScrim:not([hidden]),#tpScrim:not([hidden]){animation:dmFade .22s ease}",
    ".pm.msheet:not([hidden]),.msheet:not([hidden]){animation:dmSheetUp .3s " + E + "}",
    ".mnav button[aria-current=\"page\"] .mi{animation:dmTab .42s " + E + "}",
    ".mnav{overflow:hidden}",
    ".mnav .dm-ind{position:absolute;left:0;top:0;bottom:0;background:var(--ink);z-index:0;pointer-events:none;opacity:0;will-change:transform}",
    ".mnav .dm-ind.on{opacity:1}",
    ".mnav .dm-ind.go{transition:transform .32s " + E + ",width .32s " + E + "}",
    ".mnav.dm-has button[aria-current=\"page\"]{background:transparent!important}",
    ".mnav.dm-has button{z-index:1}",
    /* 1. kart → detay geçişi (View Transitions) */
    "::view-transition-group(dm-art){animation-duration:.42s;animation-timing-function:" + E + "}",
    "::view-transition-old(dm-art),::view-transition-new(dm-art){animation-duration:.42s;height:100%;object-fit:cover}",
    "::view-transition-old(root),::view-transition-new(root){animation-duration:.3s}",
    "html.dm-vt .sheet,html.dm-vt .sheet.open{transition:none!important;view-transition-name:dm-sheet}",
    "::view-transition-group(dm-sheet){animation-duration:.4s}",
    "::view-transition-old(dm-sheet){animation:dmVtOut .3s " + E + " both}",
    "::view-transition-new(dm-sheet){animation:dmVtIn .4s " + E + " both}",
    ".dm-lite .card:active{transform:none!important}"
  ].join("\n");
  var st = D.createElement("style"); st.id = "dm-hareket"; st.textContent = css; D.head.appendChild(st);

  /* ---------- 5. filtre değişince kartlar yerine akar ---------- */
  function snap(g) {
    var m = new Map(), vh = innerHeight;
    g.querySelectorAll(".card").forEach(function (c) {
      var b = c.getBoundingClientRect();
      m.set(c.dataset.key, b.bottom > 0 && b.top < vh ? { x: b.left, y: b.top } : null);
    });
    return m;
  }
  function flip(g, old) {
    var vh = innerHeight, n = 0;
    g.querySelectorAll(".card").forEach(function (c) {
      if (!old.has(c.dataset.key)) return;
      /* eskiden var olan kart: yeniden belirme animasyonu almasın (favori ekleyince titrememesi için) */
      c.classList.add("rv", "in");
      var o = old.get(c.dataset.key); if (!o || n > 24) return;
      var b = c.getBoundingClientRect();
      if (b.bottom < 0 || b.top > vh) return;
      var dx = o.x - b.left, dy = o.y - b.top;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      n++;
      try { c.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 380, easing: E }); } catch (e) {}
    });
  }
  if (!lite && typeof window.renderGrid === "function") {
    var oGrid = window.renderGrid;
    window.renderGrid = function (keep) {
      var typing = D.activeElement && /^(INPUT|TEXTAREA)$/.test(D.activeElement.tagName);
      var g = D.getElementById("grid"), old = g && !keep && !typing ? snap(g) : null;
      var r = oGrid.apply(this, arguments);
      if (old && old.size) flip(g, old);
      return r;
    };
  }

  /* ---------- 1. kart büyüyerek detay sayfasına dönüşür ---------- */
  var canVT = !lite && typeof D.startViewTransition === "function";
  function cardArt(key) {
    var c = D.querySelector('.card[data-key="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"] .art');
    if (!c) return null;
    var b = c.getBoundingClientRect();
    return b.bottom > 0 && b.top < innerHeight ? c : null;
  }
  function vt(fn, before, after) {
    var done = false;
    function end() { if (done) return; done = true; H.classList.remove("dm-vt"); after(); }
    try {
      H.classList.add("dm-vt"); before();
      var t = D.startViewTransition(function () { fn(); });
      t.finished.then(end, end);
      setTimeout(end, 1500);
    } catch (e) { end(); fn(); }
  }
  function openedKey() { try { return typeof state !== "undefined" ? state.open : null; } catch (e) { return null; } }
  if (canVT && typeof window.openSheet === "function" && typeof window.closeSheet === "function") {
    var oOpen = window.openSheet, oClose = window.closeSheet;
    window.openSheet = function (key, tab) {
      var args = arguments, self = this;
      if (!key || openedKey()) return oOpen.apply(self, args);
      var art = cardArt(key);
      vt(function () {
        if (art) art.style.viewTransitionName = "";
        oOpen.apply(self, args);
        var cv = D.querySelector("#sheet .cover");
        if (art && cv) cv.style.viewTransitionName = "dm-art";
      }, function () { if (art) art.style.viewTransitionName = "dm-art"; }, function () {
        if (art) art.style.viewTransitionName = "";
        var cv = D.querySelector("#sheet .cover"); if (cv) cv.style.viewTransitionName = "";
      });
    };
    window.closeSheet = function () {
      var key = openedKey(), self = this, args = arguments;
      if (!key) return oClose.apply(self, args);
      var cv = D.querySelector("#sheet .cover"), art = null;
      vt(function () {
        if (cv) cv.style.viewTransitionName = "";
        oClose.apply(self, args);
        art = cardArt(key);
        if (art) art.style.viewTransitionName = "dm-art";
      }, function () { if (cv && cardArt(key)) cv.style.viewTransitionName = "dm-art"; }, function () {
        if (art) art.style.viewTransitionName = "";
        if (cv) cv.style.viewTransitionName = "";
      });
    };
    /* kapatma düğmeleri işlevi ilk haliyle saklamıştı; yenisine bağla */
    var cb = D.getElementById("closeSheet"), sc = D.getElementById("scrim");
    if (cb) cb.onclick = function () { window.closeSheet(); };
    if (sc) sc.onclick = function () { window.closeSheet(); };
  }

  /* ---------- 3. favori kalbi zıplar ---------- */
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".fav,#sheetFav"); if (!b) return;
    var k = b.getAttribute("data-fav");
    setTimeout(function () {
      var nb = k ? D.querySelector('.fav[data-fav="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]') : D.getElementById("sheetFav");
      if (nb && nb.getAttribute("aria-pressed") === "true") { nb.classList.remove("dm-pop"); void nb.offsetWidth; nb.classList.add("dm-pop"); }
    }, 40);
  }, true);

  /* ---------- 4. arama sonuçları ilk açılışta tek tek belirir ---------- */
  function watchSearch() {
    var box = D.getElementById("bsRes"); if (!box) return;
    var had = false, tm = 0;
    new MutationObserver(function () {
      var has = box.children.length > 0;
      if (has && !had) { box.classList.add("dm-first"); clearTimeout(tm); tm = setTimeout(function () { box.classList.remove("dm-first"); }, 900); }
      had = has;
    }).observe(box, { childList: true });
  }

  /* ---------- 2. bölümler kaydırırken belirir (var olan kart animasyonuna ek) ---------- */
  function extraReveal() {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    D.querySelectorAll(".bigsearch,.legends,.tp-adim,.tp-kural,footer").forEach(function (el, i) {
      if (el.classList.contains("rv")) return;
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight * .9) return; /* ilk ekranda olanlar açılış animasyonunu kullanır */
      el.classList.add("rv"); el.style.setProperty("--i", i % 4); io.observe(el);
    });
  }

  /* ---------- 6. alt menüde seçili sekme kayarak yer değiştirir ---------- */
  function tabs() {
    var nav = D.getElementById("mnav"); if (!nav) return;
    var ind = D.createElement("i"); ind.className = "dm-ind"; ind.setAttribute("aria-hidden", "true");
    nav.insertBefore(ind, nav.firstChild);
    var first = true;
    function move() {
      var a = nav.querySelector('button[aria-current="page"]');
      if (!a || !a.offsetWidth) { ind.classList.remove("on"); nav.classList.remove("dm-has"); return; }
      ind.style.width = a.offsetWidth + "px";
      ind.style.transform = "translateX(" + a.offsetLeft + "px)";
      ind.classList.add("on"); nav.classList.add("dm-has");
      if (first) { first = false; requestAnimationFrame(function () { requestAnimationFrame(function () { ind.classList.add("go"); }); }); }
    }
    new MutationObserver(move).observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    addEventListener("resize", move);
    move(); setTimeout(move, 400);
  }

  function boot() { watchSearch(); extraReveal(); tabs(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot); else boot();
})();
