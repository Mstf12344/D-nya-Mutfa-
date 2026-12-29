/* Dünya Mutfağı – kaydırmalı "dönen tabak" girişi (kütüphanesiz).
   Sayfa kaydırıldıkça sıradaki yemeğin adı dev yazı olarak kayar, fotoğrafı yuvarlak tabak gibi döner,
   arka plan rengi yemeğe göre değişir. Sadece kaydırma olayında çalışır; sürekli animasyon döngüsü yok. */
(function () {
  "use strict";
  var ORDER = ["tr-10","fr-0","tr-11","tr-2","jp-0","mx-1","kr-0","cn-1","tr-7","it-2","kr-1","tr-6","it-0","tr-3",
    "jp-1","th-0","mx-0","tr-4","in-1","fr-1","tr-8","es-1","tr-12","cn-0","tr-1","it-1","th-1","in-0","tr-0","es-0",
    "tr-5","tr-9","tr-23","tr-42"];
  var COL = {"tr-10":"#b02a14","fr-0":"#1f4e79","tr-11":"#2a5f2a","tr-2":"#7a1f3a","jp-0":"#1c3f7a","mx-1":"#9a3a10",
    "kr-0":"#1f5f4a","cn-1":"#7a1530","tr-7":"#1f5a4a","it-2":"#8a1f1f","kr-1":"#2a3f6a","tr-6":"#b0560a","it-0":"#1f5a3a",
    "tr-3":"#6b1f1f","jp-1":"#5a2a14","th-0":"#b04a1a","mx-0":"#2f6b1f","tr-4":"#8a2a14","in-1":"#9a6a05","fr-1":"#6b3a14",
    "tr-8":"#3a2418","es-1":"#b0391a","tr-12":"#3a4a6a","cn-0":"#8a1c1c","tr-1":"#7a2a14","it-1":"#4a2a1a","th-1":"#a31f1f",
    "in-0":"#a3430f","tr-0":"#a35a0a","es-0":"#a14a0c","tr-5":"#4a3a2a","tr-9":"#6a4a1a","tr-23":"#a33a14","tr-42":"#b0560a"};

  var CSS = "#tabak{position:relative;display:block;background:#111}" +
    "#tabak .tb-stage{position:sticky;top:var(--tb-hh,64px);height:calc(100vh - var(--tb-hh,64px));height:calc(100svh - var(--tb-hh,64px));overflow:hidden;background:#7a2a14;color:#fff;isolation:isolate}" +
    "#tabak .tb-w{position:absolute;left:0;right:0;top:34%;transform:translateY(-50%);text-align:center;font-family:Impact,'Arial Narrow','Arial Black',system-ui,sans-serif;font-weight:900;text-transform:uppercase;line-height:.86;letter-spacing:-.01em;font-size:calc(var(--fs,16) * min(1vw,1.7vh));padding:0 3vw;pointer-events:none;will-change:transform,opacity;z-index:1;word-break:keep-all;overflow-wrap:normal;text-shadow:0 .02em 0 rgba(0,0,0,.12)}" +
    "#tabak .tb-p{position:absolute;left:50%;top:56%;width:var(--ps);height:var(--ps);margin:calc(var(--ps) / -2) 0 0 calc(var(--ps) / -2);z-index:2;will-change:transform,opacity;cursor:pointer;border:0;padding:0;background:none;-webkit-tap-highlight-color:transparent}" +
    "#tabak .tb-p span{display:block;width:100%;height:100%;border-radius:50%;overflow:hidden;border:clamp(6px,1.4vmin,12px) solid rgba(255,255,255,.94);box-shadow:0 2.5vmin 6vmin rgba(0,0,0,.45),inset 0 0 0 2px rgba(0,0,0,.08);background:#222}" +
    "#tabak .tb-p img{display:block;width:100%;height:100%;object-fit:cover}" +
    "#tabak .tb-info{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:0 max(16px,3vw) calc(max(18px,3vh) + var(--tb-bh,0px));background:linear-gradient(to top,rgba(0,0,0,.34),transparent)}" +
    "#tabak .tb-it{min-width:0;max-width:100%;padding-top:34px}#tabak .tb-no{font:700 12px/1 system-ui,sans-serif;letter-spacing:.18em;opacity:.82}" +
    "#tabak .tb-name{display:block;margin-top:6px;font:italic 600 clamp(20px,3.4vmin,32px)/1.1 Georgia,'Times New Roman',serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#tabak .tb-sub{display:flex;align-items:center;gap:6px;margin-top:4px;font:500 13px/1.2 system-ui,sans-serif;opacity:.9}#tabak .tb-sub .flg{width:18px;height:auto;border-radius:2px}" +
    "#tabak .tb-open{flex:none;border:0;border-radius:999px;background:#fff;color:#1a1a1a;font:700 14px/1 system-ui,sans-serif;padding:13px 20px;cursor:pointer;min-height:44px}" +
    "#tabak .tb-skip{position:absolute;right:max(14px,2.5vw);top:14px;z-index:4;border:1.5px solid rgba(255,255,255,.7);border-radius:999px;background:rgba(0,0,0,.18);color:#fff;font:700 13px/1 system-ui,sans-serif;padding:11px 16px;min-height:40px;cursor:pointer}" +
    "#tabak .tb-prog{position:absolute;left:0;top:0;right:0;height:3px;z-index:4;background:rgba(255,255,255,.18)}#tabak .tb-prog i{display:block;height:100%;width:100%;background:#fff;transform-origin:0 50%;transform:scaleX(0)}" +
    "#tabak .tb-hint{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:4;font:600 12px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.85;pointer-events:none;transition:opacity .3s}" +
    "@media (max-width:700px){#tabak .tb-open{padding:12px 16px}#tabak .tb-hint{display:none}}" +
    "@media (prefers-reduced-motion:reduce){#tabak .tb-hint{transition:none}}";

  var T = { tr: { open: "Tarifi aç", skip: "Atla ↓", hint: "Kaydır ↓", lbl: "Yemek vitrini" },
            en: { open: "Open recipe", skip: "Skip ↓", hint: "Scroll ↓", lbl: "Dish showcase" } };

  var sec, stage, els = {}, items = [], N = 0, step = 300, hh = 64, lang = "tr", raf = 0, lastA = -1, lastB = -1, cur = -1,
      rm = false, built = false, pLast = -1;
  try { rm = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return "rgb(" + Math.round(x[0] + (y[0] - x[0]) * t) + "," + Math.round(x[1] + (y[1] - x[1]) * t) + "," + Math.round(x[2] + (y[2] - x[2]) * t) + ")"; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function up(s) { return lang === "en" ? s.toLocaleUpperCase("en") : s.toLocaleUpperCase("tr"); }

  /* uzun adları iki satıra böler; yazı boyutunu (vw biriminde) uzunluğa göre ayarlar */
  function fit(title) {
    var t = up(title.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim()), lines = [t];
    if (t.length > 11 && t.indexOf(" ") > 0) {
      var mid = t.length / 2, best = -1, bd = 1e9, i;
      for (i = 0; i < t.length; i++) if (t[i] === " " && Math.abs(i - mid) < bd) { bd = Math.abs(i - mid); best = i; }
      lines = [t.slice(0, best), t.slice(best + 1)];
    }
    var longest = Math.max.apply(null, lines.map(function (l) { return l.length; }));
    var fs = clamp(88 / (longest * 0.74), 11, lines.length > 1 ? 26 : 30);
    return { html: lines.map(esc).join("<br>"), fs: fs };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function setLayer(w, p, i) {
    var it = items[i];
    if (!it) { w.style.visibility = "hidden"; p.style.visibility = "hidden"; return; }
    w.style.visibility = p.style.visibility = "";
    var f = fit(it.title); w.innerHTML = f.html; w.style.setProperty("--fs", f.fs.toFixed(1));
    var im = p.querySelector("img"); if (im.getAttribute("src") !== it.img) im.src = it.img;
    im.alt = it.title; p.dataset.key = it.key;
  }

  function measure() {
    var bar = document.querySelector("header.bar");
    hh = bar ? Math.round(bar.getBoundingClientRect().height) : 64;
    sec.style.setProperty("--tb-hh", hh + "px");
    var mn = document.getElementById("mnav"), bh = 0;
    if (mn) { var cs = getComputedStyle(mn); if (cs.display !== "none" && cs.position === "fixed") bh = Math.round(mn.getBoundingClientRect().height); }
    sec.style.setProperty("--tb-bh", bh + "px");
    var ih = window.innerHeight, small = window.innerWidth < 700;
    var ps = Math.min(window.innerWidth * (small ? 0.74 : 0.46), (ih - hh - bh) * (small ? 0.5 : 0.62));
    stage.style.setProperty("--ps", Math.round(ps) + "px");
    step = clamp(ih * 0.34, 210, 360);
    sec.style.height = Math.round((ih - hh) + (N - 1) * step) + "px";
  }

  function update() {
    raf = 0;
    var top = sec.getBoundingClientRect().top - hh;       /* bölüm üstü, sabitlenme çizgisine göre */
    var p = clamp(-top / step, 0, N - 1);
    if (Math.abs(p - pLast) < 0.0005) return; pLast = p;
    var i = Math.min(Math.floor(p), N - 1), f = p - i; if (i >= N - 1) { i = N - 1; f = 0; }
    var ab = i % 2 === 0;                                     /* iki katman sırayla A/B olur: içerik yeniden yazılmaz */
    var A = ab ? els.l0 : els.l1, B = ab ? els.l1 : els.l0;
    if (lastA !== i || A.owner !== i) { setLayer(A.w, A.p, i); A.owner = i; lastA = i; }
    if (B.owner !== i + 1) { setLayer(B.w, B.p, i + 1); B.owner = i + 1; }
    /* sıradaki 2 fotoğrafı önceden indir */
    for (var k = 2; k <= 3; k++) if (items[i + k] && !items[i + k]._pre) { items[i + k]._pre = 1; (new Image()).src = items[i + k].img; }
    var e = f * f * (3 - 2 * f), spin = p * 28;
    if (rm) {
      A.w.style.opacity = A.p.style.opacity = String(1 - e); B.w.style.opacity = B.p.style.opacity = String(e);
      A.w.style.transform = B.w.style.transform = "translateY(-50%)"; A.p.style.transform = B.p.style.transform = "none";
    } else {
      A.p.style.transform = "translate3d(" + (-e * 62) + "%,0,0) rotate(" + (spin - e * 110) + "deg) scale(" + (1 - e * 0.3) + ")";
      A.p.style.opacity = String(clamp(1 - e * 1.5, 0, 1));
      B.p.style.transform = "translate3d(" + ((1 - e) * 62) + "%,0,0) rotate(" + (spin + (1 - e) * 110) + "deg) scale(" + (0.7 + e * 0.3) + ")";
      B.p.style.opacity = String(clamp(e * 1.5 - 0.35, 0, 1));
      A.w.style.transform = "translate3d(" + (-e * 38) + "%,-50%,0)"; A.w.style.opacity = String(clamp(1 - e * 1.7, 0, 1));
      B.w.style.transform = "translate3d(" + ((1 - e) * 38) + "%,-50%,0)"; B.w.style.opacity = String(clamp(e * 1.7 - 0.7, 0, 1));
    }
    var c0 = COL[items[i].key] || "#7a2a14", c1 = items[i + 1] ? (COL[items[i + 1].key] || c0) : c0;
    stage.style.backgroundColor = mix(c0, c1, e);
    var near = e > 0.5 && items[i + 1] ? items[i + 1] : items[i], idx = (e > 0.5 && items[i + 1] ? i + 1 : i);
    if (cur !== idx) {
      cur = idx; els.no.textContent = (idx + 1 < 10 ? "0" : "") + (idx + 1) + " / " + N; els.name.textContent = near.title;
      els.sub.innerHTML = (near.flag || "") + "<span>" + esc(near.sub || "") + "</span>"; els.open.dataset.key = near.key;
    }
    els.prog.style.transform = "scaleX(" + (p / (N - 1)).toFixed(4) + ")";
    els.hint.style.opacity = p > 0.15 ? "0" : "";
  }
  function req() { if (!raf) raf = requestAnimationFrame(update); }

  function openKey(k) { try { if (k && typeof openSheet === "function") openSheet(k); } catch (e) {} }

  function build() {
    var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
    sec.innerHTML = '<div class="tb-stage"><div class="tb-prog"><i></i></div>' +
      '<div class="tb-w" data-l="0"></div><div class="tb-w" data-l="1"></div>' +
      '<button type="button" class="tb-p" data-l="0"><span><img decoding="async" alt=""></span></button>' +
      '<button type="button" class="tb-p" data-l="1"><span><img decoding="async" alt=""></span></button>' +
      '<div class="tb-hint"></div><button type="button" class="tb-skip"></button>' +
      '<div class="tb-info"><div class="tb-it"><span class="tb-no"></span><b class="tb-name"></b><span class="tb-sub"></span></div>' +
      '<button type="button" class="tb-open"></button></div></div>';
    stage = sec.querySelector(".tb-stage");
    var w = sec.querySelectorAll(".tb-w"), p = sec.querySelectorAll(".tb-p");
    els = { l0: { w: w[0], p: p[0], owner: -1 }, l1: { w: w[1], p: p[1], owner: -1 }, no: sec.querySelector(".tb-no"),
      name: sec.querySelector(".tb-name"), sub: sec.querySelector(".tb-sub"), open: sec.querySelector(".tb-open"),
      skip: sec.querySelector(".tb-skip"), prog: sec.querySelector(".tb-prog i"), hint: sec.querySelector(".tb-hint") };
    w[1].setAttribute("aria-hidden", "true"); p[1].setAttribute("aria-hidden", "true"); p[1].tabIndex = -1;
    p[0].addEventListener("click", function () { openKey(p[0].dataset.key); });
    p[1].addEventListener("click", function () { openKey(p[1].dataset.key); });
    els.open.addEventListener("click", function () { openKey(els.open.dataset.key); });
    els.skip.addEventListener("click", function () {
      var m = document.querySelector("main.wrap"); if (m) m.scrollIntoView({ behavior: rm ? "auto" : "smooth", block: "start" });
    });
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", function () { measure(); pLast = -1; req(); });
    addEventListener("orientationchange", function () { setTimeout(function () { measure(); pLast = -1; req(); }, 250); });
    built = true;
  }

  /* list: [{key,title,sub,flag,img}]; site dili değişince yeniden çağrılır */
  function render(list, l) {
    sec = document.getElementById("tabak"); if (!sec) return;
    var by = {}; list.forEach(function (x) { if (x && x.img) by[x.key] = x; });
    items = ORDER.map(function (k) { return by[k]; }).filter(Boolean); N = items.length;
    if (N < 3) { sec.style.display = "none"; return; }
    lang = l === "en" ? "en" : "tr";
    if (!built) build();
    var tx = T[lang];
    els.open.textContent = tx.open; els.skip.textContent = tx.skip; els.hint.textContent = tx.hint;
    sec.setAttribute("role", "region"); sec.setAttribute("aria-label", tx.lbl);
    els.l0.owner = els.l1.owner = -1; lastA = -1; cur = -1; pLast = -1;
    measure(); req();
  }
  window.TabakHero = { render: render, ORDER: ORDER };
})();
