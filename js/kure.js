/* Dünya Mutfağı – çevrilen 3B dünya küresi (kütüphanesiz, tuval üzerinde).
   Girişteki büyük alanı yemek tezgâhıyla paylaşır: "Yemekler / Dünya küresi" tuşu ikisi arasında geçer.
   Ülkeye dokun: yemekleri yanda açılır. Pişirdiğin mutfaklar altın renginde yanar. "Şansıma bırak" küreyi çevirip rastgele bir ülkede durur. */
window.Kure = (function () {
  "use strict";
  var D = document, $ = function (i) { return D.getElementById(i); }, RAD = Math.PI / 180;
  function T(a, b) { return LANG === "en" ? b : a; }
  var RM = false; try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  /* bölge mutfakları ve haritada küçük kalan ya da merkezi kayan ülkeler: [boylam, enlem] */
  var YER = { "x-north-american": [-100, 45], "x-african": [20, 3], "x-mediterranean": [16, 37], "x-asian": [92, 42], "x-caribbean": [-68, 17], "x-southeast-asian": [112, 8], "x-european": [14, 50], "x-east-asian": [116, 36], "x-south-asian": [79, 19], "x-middle-eastern": [45, 27], "x-north-african": [10, 28], "x-central-american": [-86, 14], "x-gibraltar": [-5.35, 36.14], "x-maltese": [14.4, 35.9], "x-american": [-98, 39], fr: [2.5, 46.6], "x-norwegian": [9, 61], "x-russian": [60, 57], "x-canadian": [-100, 56], "x-dutch": [5.5, 52.2], "x-portuguese": [-8, 39.6], es: [-3.6, 40.2], "x-chilean": [-71, -33], "x-british": [-1.8, 53], "x-danish": [9.4, 56], jp: [138, 36.4], "x-new-zealander": [172, -42] };
  var BOLGE = ["x-african", "x-asian", "x-middle-eastern", "x-mediterranean", "x-north-american", "x-south-asian", "x-caribbean", "x-european", "x-southeast-asian", "x-east-asian", "x-north-african", "x-central-american", "x-jewish", "x-unknown"];
  var kok, cv, cx2, U = [], veri = null, merkez = {}, say = {}, pisen = {}, sec = null, ust = null, acik = false;
  var lam = 25, phi = 28, zum = 1, vL = 0, vP = 0, R = 200, CX = 0, CY = 0, W = 0, H = 0, dpr = 1, raf = 0, son = 0, oto = !RM, uc = null, agir = 0, resim = {}, isaret = [], kay = 0, kayT = 0, sol = 0, gorunur = true, kaydi = 0, tek = 0, bas = 0;
  var KABA = false; try { KABA = matchMedia("(pointer:coarse)").matches; } catch (e) {}
  function dar() { return innerWidth <= 760; }

  function kur() {
    kok = $("tz"); var y = kok.querySelector(".ku-yer"); cv = $("kuTuval"); cx2 = cv.getContext("2d"); $("kuRast").lastChild.innerHTML = IK("dice"); $("kuRast").onclick = rastgele;
    y.querySelectorAll("[data-z]").forEach(function (b) { b.onclick = function () { oto = false; uc = { t: 0, d: .35, l0: lam, p0: phi, z0: zum, l1: lam, p1: phi, z1: sin(zum * +b.dataset.z, 1, 4.5) }; dur(); }; });
    y.addEventListener("keydown", function (e) { if (e.key === "Escape" && sec) { e.stopPropagation(); secim(null); cv.focus({ preventScroll: true }); } });
    var sah = y.querySelector(".ku-sahne"), yb = function () { if (acik) { boyut(); kay = kayT; ciz(); } };
    dokun(); if (window.ResizeObserver) new ResizeObserver(yb).observe(sah); else addEventListener("resize", yb);
    /* ekranda değilken ve sayfa kayarken küre kare çizmez: kaydırma takılmasın */
    if (window.IntersectionObserver) new IntersectionObserver(function (x) { gorunur = x[x.length - 1].isIntersecting; if (gorunur) dur(); }).observe(sah);
    /* tarif penceresi küreyi örterken durur, kapanınca sürer */
    if (window.MutationObserver) ["sheet", "cook"].forEach(function (id) { var e = $(id); if (e) new MutationObserver(function () { dur(); }).observe(e, { attributes: true, attributeFilter: ["class"] }); });
    addEventListener("scroll", function () { kaydi = performance.now(); }, { passive: true });
    addEventListener("dm-tarifler", function () { if (acik) { hesap(); metin(); yan(); dur(); } });
  }
  function sin(x, a, b) { return x < a ? a : x > b ? b : x; }
  function yemekler(c) { try { return whDishes(c); } catch (e) { return RECIPES.filter(function (r) { return r.country.id === c.id; }); } }
  function hesap() {
    say = {}; pisen = {}; RECIPES.forEach(function (r) { var s = say[r.country.id]; if (!s) s = say[r.country.id] = 0; }); DATA.forEach(function (c) { say[c.id] = yemekler(c).length; });
    var d = getDone(); RECIPES.forEach(function (r) { if (d[r.key] && d[r.key].length) pisen[r.country.id] = (pisen[r.country.id] || 0) + 1; });
    isaret = DATA.filter(function (c) { return say[c.id] && merkez[c.id] && BOLGE.indexOf(c.id) < 0; }).sort(function (a, b) { return (pisen[b.id] ? 1 : 0) - (pisen[a.id] ? 1 : 0) || say[b.id] - say[a.id]; });
  }
  function yukle() {
    if (veri) return veri; return (veri = fetch("/veri/dunya.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      j.forEach(function (o) {
        var hs = [], en = 0, ek = null; o[1].forEach(function (r) {
          var n = r.length / 2, a = new Float32Array(n * 3), x = 0, y = 0, sx = 0, sy = 0, sz = 0;
          for (var i = 0; i < n; i++) { x += r[2 * i]; y += r[2 * i + 1]; var lo = x / 20 * RAD, la = y / 20 * RAD, c = Math.cos(la); a[3 * i] = c * Math.sin(lo); a[3 * i + 1] = Math.sin(la); a[3 * i + 2] = c * Math.cos(lo); sx += a[3 * i]; sy += a[3 * i + 1]; sz += a[3 * i + 2]; }
          hs.push(a); if (n > en) { en = n; var m = Math.hypot(sx, sy, sz) || 1; ek = [Math.atan2(sx, sz) / RAD, Math.asin(sy / m) / RAD]; }
        });
        U.push({ id: o[0], h: hs }); if (o[0] && ek) merkez[o[0]] = ek;
      }); Object.keys(YER).forEach(function (k) { merkez[k] = YER[k]; });
    }).catch(function (e) { veri = null; toast(T("Harita yüklenemedi, bağlantını kontrol et", "Couldn't load the map, check your connection")); throw e; }));
  }

  /* ---------- çizim ---------- */
  var sL = 0, cL = 1, sP = 0, cP = 1;
  function don() { sL = Math.sin(lam * RAD); cL = Math.cos(lam * RAD); sP = Math.sin(phi * RAD); cP = Math.cos(phi * RAD); }
  function nokta(lo, la) { var c = Math.cos(la * RAD), x = c * Math.sin(lo * RAD), y = Math.sin(la * RAD), z = c * Math.cos(lo * RAD), x1 = x * cL - z * sL, z1 = x * sL + z * cL; return [CX + R * x1, CY - R * (y * cP - z1 * sP), y * sP + z1 * cP]; }
  function yol(c, u, k) {
    var r = R * k; for (var h = 0; h < u.h.length; h++) {
      var a = u.h[h], n = a.length, on = false, st = 3, i, x1, z1, y2, z2;
      for (i = 0; i < n; i += 3 * Math.max(1, (n / 90) | 0)) { z1 = a[i] * sL + a[i + 2] * cL; if (a[i + 1] * sP + z1 * cP > 0) { on = true; break; } } if (!on) continue;
      for (i = 0; i < n; i += st) { x1 = a[i] * cL - a[i + 2] * sL; z1 = a[i] * sL + a[i + 2] * cL; y2 = a[i + 1] * cP - z1 * sP; z2 = a[i + 1] * sP + z1 * cP; if (z2 < 0) { var m = Math.sqrt(x1 * x1 + y2 * y2) || 1; x1 /= m; y2 /= m; } if (i) c.lineTo(CX + r * x1, CY - r * y2); else c.moveTo(CX + r * x1, CY - r * y2); }
      c.closePath();
    }
  }
  function boyut() {
    var s = kok.querySelector(".ku-sahne"), w = s.clientWidth, h = s.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + "px"; cv.style.height = h + "px"; CY = h / 2; sol = Math.max(0, -s.offsetLeft) * (dar() ? 0 : 1); kayT = dar() ? 0 : $("kuYan").offsetWidth;
  }
  function renk(id) { if (!id || !say[id]) return 0; if (pisen[id]) return 4; var n = say[id]; return n > 60 ? 3 : n > 9 ? 2 : 1; }
  var DOLGU = ["#5C8178", "#CFC4AE", "#E4DAC6", "#F8F1E4", "#EDB04C"];
  function ciz() {
    var c = cx2; if (!W) return; CX = sol + (W - sol - kay) / 2; R = (dar() ? Math.min(W, H) * .445 : Math.min(H * .432, (W - sol - kay) * .478)) * zum; don(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    /* gölge ve hale */
    var g = c.createRadialGradient(CX, CY, R * .96, CX, CY, R * 1.14); g.addColorStop(0, "rgba(190,232,220,.32)"); g.addColorStop(1, "rgba(190,232,220,0)"); c.fillStyle = g; c.beginPath(); c.arc(CX, CY, R * 1.14, 0, 7); c.fill();
    g = c.createRadialGradient(CX - R * .35, CY - R * .42, R * .08, CX, CY, R); g.addColorStop(0, "#2F7D70"); g.addColorStop(.55, "#1A574E"); g.addColorStop(1, "#0A2C28"); c.fillStyle = g; c.beginPath(); c.arc(CX, CY, R, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(CX, CY, R * 1.008, 0, 7); c.clip();
    /* enlem boylam */
    c.strokeStyle = "rgba(255,255,255,.075)"; c.lineWidth = 1; c.beginPath(); var i, j, q, ac;
    for (i = -180; i < 180; i += 30) { ac = false; for (j = -80; j <= 80; j += 5) { q = nokta(i, j); if (q[2] > 0) { ac ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); ac = true; } else ac = false; } }
    for (j = -60; j <= 60; j += 30) { ac = false; for (i = -180; i <= 180; i += 5) { q = nokta(i, j); if (q[2] > 0) { ac ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); ac = true; } else ac = false; } } c.stroke();
    /* kabartma: önce koyu taban, üstüne açık yüzey */
    if (agir < 3) { c.beginPath(); U.forEach(function (u) { yol(c, u, .996); }); c.save(); c.translate(R * .008, R * .012); c.fillStyle = "rgba(4,24,21,.55)"; c.fill(); c.restore(); }
    for (var k = 0; k < 5; k++) { c.beginPath(); U.forEach(function (u) { if (renk(u.id) === k && u.id !== (sec && sec.id)) yol(c, u, 1); }); c.fillStyle = DOLGU[k]; c.fill(); if (k || agir < 2) { c.strokeStyle = "rgba(10,44,40,.62)"; c.lineWidth = zum > 1.8 ? 1.1 : .8; c.lineJoin = "round"; c.stroke(); } }
    if (ust && (!sec || ust !== sec.id)) boya(ust, "rgba(255,255,255,.55)"); if (sec) boya(sec.id, "#E5533F", true);
    /* ışık */
    g = c.createRadialGradient(CX - R * .4, CY - R * .48, R * .1, CX, CY, R * 1.01); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(.42, "rgba(255,255,255,0)"); g.addColorStop(.72, "rgba(0,20,18,.1)"); g.addColorStop(1, "rgba(0,16,14,.62)"); c.fillStyle = g; c.fillRect(CX - R * 1.02, CY - R * 1.02, R * 2.04, R * 2.04);
    c.restore(); tabaklar(c);
  }
  function boya(id, f, ck) { cx2.beginPath(); U.forEach(function (u) { if (u.id === id) yol(cx2, u, ck ? 1.004 : 1); }); cx2.fillStyle = f; cx2.fill(); if (ck) { cx2.strokeStyle = "#fff"; cx2.lineWidth = 1.6; cx2.stroke(); } }
  function resmi(id) {
    if (resim[id] !== undefined) return resim[id]; var kes = window.Tezgah && Tezgah.keys.find(function (k) { var r = RECIPES.find(function (x) { return x.key === k; }); return r && r.country.id === id; }), src, tam = !!kes, bilgi = kes && Tezgah.bilgi[kes];
    if (kes) src = "/tezgah/" + kes + "-s.webp"; else { var r = RECIPES.find(function (x) { return x.country.id === id && /^\/foto|^https?:/.test(thumbUrl(x) || "") && !(x.wb && x.wb.drawn); }); src = r ? cardImg(thumbUrl(r)) : null; }
    if (!src) return (resim[id] = null); var o = { i: new Image(), ok: false, tam: tam, e: bilgi ? bilgi.e : 1, r: bilgi ? bilgi.r * RAD : 0 }; o.i.onload = function () { o.ok = true; if (acik) dur(); }; o.i.onerror = function () { resim[id] = null; }; o.i.src = src; return (resim[id] = o);
  }
  function tabaklar(c) {
    var yer = [], mn = Math.min(W, H), s0 = sin(mn * .082, 34, 58), n = 0, enf = zum > 2 ? 60 : zum > 1.4 ? 34 : 20;
    isaret.forEach(function (o) { o._p = null; });
    var l = sec && merkez[sec.id] && BOLGE.indexOf(sec.id) < 0 ? [sec].concat(isaret.filter(function (o) { return o.id !== sec.id; })) : isaret;
    l.forEach(function (o) {
      if (n >= enf) return; var m = merkez[o.id], p = nokta(m[0], m[1]), sc = sec && sec.id === o.id; if (p[2] < .22) return; var s = s0 * (.55 + .45 * p[2]) * (sc ? 1.35 : 1);
      if (!sc && yer.some(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < (q[2] + s) * .56; })) return; var im = resmi(o.id); if (!im || !im.ok) return; yer.push([p[0], p[1], s]); n++; o._p = [p[0], p[1], s / 2];
    });
    l.forEach(function (o) { if (o._p && !(sec && sec.id === o.id)) tabak(c, o); }); if (sec && sec._p) tabak(c, sec);
    var ad = sec || (ust && DATA.find(function (x) { return x.id === ust; })); if (ad && merkez[ad.id]) etiket(c, ad); if (sec && ust && ust !== sec.id) { var h = DATA.find(function (x) { return x.id === ust; }); if (h && merkez[h.id]) etiket(c, h); }
  }
  function tabak(c, o) {
    var p = o._p, r = p[2], im = resim[o.id]; c.save(); c.fillStyle = "rgba(0,14,12,.42)"; c.beginPath(); c.ellipse(p[0] + r * .1, p[1] + r * .24, r * 1.02, r * .98, 0, 0, 7); c.fill();
    if (im.tam) { c.translate(p[0], p[1]); c.rotate(im.r); var w = r * 2 * im.e; c.drawImage(im.i, -w / 2, -w / 2, w, w); }
    else { c.fillStyle = "#F6F0E4"; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); c.beginPath(); c.arc(p[0], p[1], r * .84, 0, 7); c.clip(); var a = im.i.naturalWidth, b = im.i.naturalHeight, k = Math.min(a, b); c.drawImage(im.i, (a - k) / 2, (b - k) / 2, k, k, p[0] - r * .84, p[1] - r * .84, r * 1.68, r * 1.68); }
    c.restore(); if (pisen[o.id]) { c.strokeStyle = "#EDB04C"; c.lineWidth = 2.5; c.beginPath(); c.arc(p[0], p[1], r + 1.5, 0, 7); c.stroke(); }
  }
  function etiket(c, o) {
    var m = merkez[o.id], p = nokta(m[0], m[1]); if (p[2] < .05) return; var ad = CN(o), y = p[1] + (o._p ? o._p[2] : 6) + 19; c.font = "600 14px " + (getComputedStyle(kok).fontFamily || "sans-serif"); var w = c.measureText(ad).width + 22;
    c.fillStyle = "rgba(14,13,12,.86)"; c.beginPath(); if (c.roundRect) c.roundRect(p[0] - w / 2, y - 13, w, 26, 13); else c.rect(p[0] - w / 2, y - 13, w, 26); c.fill(); c.fillStyle = "#F8F3EA"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ad, p[0], y + .5);
  }

  /* ---------- hareket ---------- */
  function ortulu() { return ["sheet", "cook"].some(function (id) { var e = $(id); return e && e.classList.contains("open"); }); }
  function dur() { if (!raf && acik && gorunur && !ortulu()) { son = 0; raf = requestAnimationFrame(kare); } }
  function yumus(t) { return 1 - Math.pow(1 - t, 4); }
  function kare(ts) {
    raf = 0; if (!acik || !gorunur || ortulu()) return; if (oto && KABA && ts - bas > 30000) oto = false;
    var bos = oto && !tut && kay === kayT; if (bos && (ts - kaydi < 200 || (!uc && agir > 1 && (tek ^= 1)))) { raf = requestAnimationFrame(kare); return; }
    var dt = son ? Math.min((ts - son) / 1000, .05) : .016; son = ts; var dv = false;
    if (uc) { uc.t += dt / uc.d; var e = yumus(Math.min(1, uc.t)); lam = uc.l0 + (uc.l1 - uc.l0) * e; phi = uc.p0 + (uc.p1 - uc.p0) * e; zum = uc.z0 + (uc.z1 - uc.z0) * e; if (uc.t >= 1) { var b = uc.bit; uc = null; lam = ((lam + 540) % 360) - 180; if (b) b(); } else dv = true; }
    else if (!tut) { if (Math.abs(vL) > .3 || Math.abs(vP) > .3) { lam += vL * dt; phi = sin(phi + vP * dt, -75, 80); var f = Math.exp(-dt * 2.6); vL *= f; vP *= f; dv = true; } else if (oto) { lam += 5 * dt; dv = true; } }
    if (kay !== kayT) { kay = RM || Math.abs(kay - kayT) < .6 ? kayT : kay + (kayT - kay) * (1 - Math.exp(-dt * 8)); dv = true; }
    var t0 = performance.now(); ciz(); var s = performance.now() - t0; agir = sin(agir + (s > 15 ? .25 : -.05), 0, 3.5); if (dv || tut) raf = requestAnimationFrame(kare);
  }
  function git(id, z, bit, tur) { var m = merkez[id]; if (!m) { if (bit) bit(); return; } oto = false; vL = vP = 0; var d = ((m[0] - lam + 540) % 360 + 360) % 360 - 180; if (tur) d += 360 * tur * (d < 0 ? -1 : 1);
    var hp = sin(m[1] * .82, -60, 66); if (RM) { lam = m[0]; phi = hp; zum = z || zum; ciz(); if (bit) bit(); return; } uc = { t: 0, d: tur ? 2.9 : 1.05, l0: lam, l1: lam + d, p0: phi, p1: hp, z0: zum, z1: z || zum, bit: bit }; dur(); }

  /* ---------- dokunma ---------- */
  var tut = null, par = {}, kis = 0;
  function yer(e) { var b = cv.getBoundingClientRect(), k = b.width / W || 1; return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; }
  function vur(x, y) {
    var i, o; for (i = 0; i < isaret.length; i++) { o = isaret[i]; if (o._p && Math.hypot(o._p[0] - x, o._p[1] - y) < o._p[2] + 3) return o.id; }
    if (Math.hypot(x - CX, y - CY) > R) return null; for (i = 0; i < U.length; i++) { if (!U[i].id || !say[U[i].id]) continue; cx2.beginPath(); yol(cx2, U[i], 1); if (cx2.isPointInPath(x * dpr, y * dpr)) return U[i].id; }
    var en = 20, bu = null; isaret.forEach(function (c) { var p = nokta(merkez[c.id][0], merkez[c.id][1]); if (p[2] < .1) return; var d = Math.hypot(p[0] - x, p[1] - y); if (d < en) { en = d; bu = c.id; } }); return bu;
  }
  function dokun() {
    cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); par[e.pointerId] = yer(e); var k = Object.keys(par); oto = false; uc = null; vL = vP = 0; if (k.length === 2) { kis = Math.hypot(par[k[0]][0] - par[k[1]][0], par[k[0]][1] - par[k[1]][1]); tut = null; return; } var p = yer(e); tut = { x: p[0], y: p[1], x0: p[0], y0: p[1], t: performance.now(), oy: false }; });
    cv.addEventListener("pointermove", function (e) {
      var p = yer(e); if (par[e.pointerId]) par[e.pointerId] = p; var k = Object.keys(par);
      if (k.length === 2) { var d = Math.hypot(par[k[0]][0] - par[k[1]][0], par[k[0]][1] - par[k[1]][1]); if (kis) zum = sin(zum * d / kis, 1, 4.5); kis = d; dur(); return; }
      if (tut) { var dx = p[0] - tut.x, dy = p[1] - tut.y, n = performance.now(), s = Math.max(8, n - tut.t); if (Math.hypot(p[0] - tut.x0, p[1] - tut.y0) > 5) tut.oy = true; if (!tut.oy) return; var a = 57.3 / R, cl = Math.max(.35, Math.cos(phi * RAD)); lam -= dx * a / cl; phi = sin(phi + dy * a, -75, 80); vL = vL * .4 + -dx * a / cl / s * 1000 * .6; vP = vP * .4 + dy * a / s * 1000 * .6; tut.x = p[0]; tut.y = p[1]; tut.t = n; dur(); return; }
      if (e.pointerType === "mouse") { var u = vur(p[0], p[1]); if (u !== ust) { ust = u; cv.style.cursor = u ? "pointer" : "grab"; if (u) oto = false; dur(); } }
    });
    function birak(e) { var t = tut; delete par[e.pointerId]; kis = 0; tut = null; if (t && !t.oy && e.type === "pointerup") { vL = vP = 0; var id = vur(t.x0, t.y0); secim(id ? DATA.find(function (c) { return c.id === id; }) : null, true); } else if (t && performance.now() - t.t > 80) vL = vP = 0; dur(); }
    cv.addEventListener("pointerup", birak); cv.addEventListener("pointercancel", birak); cv.addEventListener("pointerleave", function () { if (ust) { ust = null; dur(); } });
    cv.addEventListener("wheel", function (e) { if (!e.ctrlKey) return; e.preventDefault(); oto = false; uc = null; zum = sin(zum * Math.exp(-e.deltaY * .006), 1, 4.5); dur(); }, { passive: false });
    cv.addEventListener("keydown", function (e) { var k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 9], ArrowDown: [0, -9] }[e.key]; if (k) { e.preventDefault(); oto = false; uc = null; lam += k[0]; phi = sin(phi + k[1], -75, 80); dur(); } });
  }

  /* ---------- seçim ve yan pano ---------- */
  /* telefonda aşağıdaki düğmelerden seçince küre yeniden görünsün */
  function goster() { if (!dar()) return; var b = D.querySelector("header.bar"), u = cv.getBoundingClientRect().top - (b ? Math.max(0, b.getBoundingClientRect().bottom) : 0); if (u < -30) scrollBy({ top: u, behavior: RM ? "auto" : "smooth" }); }
  function secim(c, dokunus) { sec = c; ust = null; if (c && !dokunus) goster(); if (c) git(c.id, dokunus ? Math.max(zum, 1) : zum); yan(); suz(); dur(); }
  function rastgele() {
    var l = DATA.filter(function (c) { return say[c.id] && merkez[c.id] && BOLGE.indexOf(c.id) < 0; }); if (!l.length) { toast(T("Bu süzgece uyan ülke yok", "No country matches these filters")); return; }
    var c = l[Math.random() * l.length | 0]; sec = null; yan(); goster(); $("kuRast").disabled = true; git(c.id, 1, function () { $("kuRast").disabled = false; sec = c; yan(); suz(); dur(); if (typeof chefSay === "function" && voiceOn) chefSay(T("Bugün mutfağımız ", "Tonight's kitchen: ") + CN(c)); }, 2);
  }
  function satir(r) { var u = thumbUrl(r); return '<button type="button" class="ku-y" data-k="' + r.key + '"><span class="ku-r">' + (u ? '<img src="' + cardImg(u) + '" alt="" loading="lazy" decoding="async">' : "") + "</span><span><b>" + esc(L(r, "title")) + "</b><small>" + esc([L(r, "time"), LV(r.level)].filter(function (x) { return x && x !== "—"; }).join(" · ")) + "</small></span></button>"; }
  function yan() {
    var y = $("kuYan"), n = DATA.filter(function (c) { return pisen[c.id]; }).length; kok.classList.toggle("ku-secili", !!sec); kayT = dar() ? 0 : y.offsetWidth;
    $("kuBos").innerHTML = '<p><i class="k1"></i>' + T("Tarifi olan ülkeler", "Countries with recipes") + '</p><p><i class="k2"></i>' + T("Pişirdiğin mutfaklar", "Cuisines you've cooked") + (n ? " (" + n + ")" : "") + "</p>";
    if (!sec) { y.innerHTML = '<div class="ku-bol"><h3>' + T("Bölge mutfakları", "Regional cuisines") + '</h3><div id="kuBol"></div></div>'; bolge(); return; }
    var l = yemekler(sec).slice(), foto = function (r) { var u = thumbUrl(r) || ""; return u.indexOf("data:") === 0 || !u ? 1 : 0; }; l.sort(function (a, b) { return foto(a) - foto(b); }); var p = pisen[sec.id] || 0;
    y.innerHTML = '<div class="ku-bas">' + FL(sec, "big") + "<div><h3>" + esc(CN(sec)) + "</h3><p>" + T(l.length + " tarif", l.length + (l.length === 1 ? " recipe" : " recipes")) + (p ? " · " + T(p + " yemeğini pişirdin", "you cooked " + p) : "") + '</p></div><button type="button" class="icon-btn ku-birak" aria-label="' + T("Seçimi bırak", "Clear selection") + '">' + IK("x") + "</button></div>" +
      (l.length > 1 ? '<div class="ku-is"><button type="button" class="btn" id="kuZar">' + T("Benim için seç", "Pick one for me") + '</button><button type="button" class="btn" id="kuTum">' + T("Tümünü listele", "List them all") + "</button></div>" : "") + '<div class="ku-l">' + l.slice(0, 40).map(satir).join("") + "</div>";
    y.scrollTop = 0; y.querySelectorAll("[data-k]").forEach(function (b) { b.onclick = function () { openSheet(b.dataset.k); }; });
    y.querySelector(".ku-birak").onclick = function () { secim(null); };
    var z = $("kuZar"); if (z) z.onclick = function () { openSheet(l[Math.random() * l.length | 0].key); };
    var t = $("kuTum"); if (t) t.onclick = function () { var c = sec; state.country = c.id; if (typeof renderChips === "function") renderChips(); renderGrid(); setTimeout(function () { $("count").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); }, 120); };
  }
  function suz() {
    var f = WH.f; $("kuSuz").innerHTML = [["fast", T("30 dk altı", "Under 30 min")], ["easy", T("Kolay", "Easy")], ["veg", T("Vejetaryen", "Vegetarian")]].map(function (x) { return '<button type="button" data-f="' + x[0] + '" aria-pressed="' + !!f[x[0]] + '">' + x[1] + "</button>"; }).join("");
    $("kuSuz").querySelectorAll("button").forEach(function (x) { x.onclick = function () { f[x.dataset.f] = !f[x.dataset.f]; hesap(); if (sec && !say[sec.id]) sec = null; suz(); yan(); dur(); }; });
  }
  function bolge() {
    var b = $("kuBol"); b.innerHTML = BOLGE.filter(function (k) { return say[k]; }).map(function (k) { var c = DATA.find(function (x) { return x.id === k; }); return '<button type="button" data-b="' + k + '">' + esc(CN(c)) + " <small>" + say[k] + "</small></button>"; }).join("");
    b.querySelectorAll("button").forEach(function (x) { x.onclick = function () { secim(DATA.find(function (c) { return c.id === x.dataset.b; })); }; });
  }
  function metin() {
    $("kuBas").textContent = T("Dünyayı çevir, mutfağını seç", "Spin the world, pick a kitchen"); $("kuAcik").textContent = T("Bir ülkeye dokun, yemekleri açılsın.", "Tap a country to see its dishes."); $("kuRast").firstChild.textContent = T("Şansıma bırak", "Surprise me");
    cv.setAttribute("aria-label", T("Dünya küresi. Ok tuşlarıyla çevir.", "Globe. Use arrow keys to rotate.")); suz();
  }
  /* büyük alan: yemekler <-> küre */
  function tus() { D.querySelectorAll("#tzSec button").forEach(function (b) { b.setAttribute("aria-pressed", String((b.dataset.y === "kure") === acik)); }); $("tz").dataset.y = acik ? "kure" : "yemek"; }
  function ac(id) {
    if (!kok) kur(); var ilk = !acik; if (ilk && window.Tezgah) Tezgah.bosalt(); acik = true; tus(); sec = null; ust = null; zum = 1; hesap(); metin(); yan(); boyut();
    if (ilk) { kay = kayT; oto = !RM; bas = performance.now(); var sh = kok.querySelector(".ku-sahne"); sh.classList.remove("gel"); sh.offsetWidth; sh.classList.add("gel"); if (!RM && !id) { uc = { t: 0, d: 1.9, l0: lam - 130, l1: lam, p0: 6, p1: 28, z0: 1, z1: 1 }; lam -= 130; phi = 6; } }
    ciz(); dur();
    yukle().then(function () { if (!acik) return; hesap(); if (id) secim(DATA.find(function (c) { return c.id === id; })); dur(); }).catch(function () {});
  }
  function kapat() { if (!acik) return; acik = false; cancelAnimationFrame(raf); raf = 0; uc = null; sec = null; kok.classList.remove("ku-secili"); tus(); if (window.Tezgah && Tezgah.goster) Tezgah.goster(); }
  /* sitenin başka yerinden açılınca giriş bölümüne götürür */
  function git2(id) { ac(id); scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); }

  function bagla() {
    var w = $("wheelBtn"); if (w) w.onclick = function () { git2(); };
    var s = $("tzSec"); if (s && !s._b) { s._b = 1; s.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.y === "kure") { if (!acik) ac(); } else kapat(); }); s.addEventListener("pointerover", function () { yukle().catch(function () {}); }, { once: true }); }
    var ps = $("passSheet"); if (ps && !$("kuPas")) { var b = D.createElement("button"); b.type = "button"; b.id = "kuPas"; b.className = "btn"; b.onclick = function () { var x = ps.querySelector('[id$="Close"]'); if (x) x.click(); setTimeout(git2, 60); }; var h = ps.querySelector("h2"); h.parentNode.insertBefore(b, h.nextSibling); }
    var ch = D.querySelector(".cu-head") || $("cuisines"); if (ch && !$("kuMut")) { var m = D.createElement("button"); m.type = "button"; m.id = "kuMut"; m.className = "btn"; m.onclick = function () { git2(state.country || undefined); }; ch.appendChild(m); }
    yaz();
  }
  function yaz() { var p = $("kuPas"); if (p) p.textContent = T("Kürede gör", "See on the globe"); var m = $("kuMut"); if (m) m.innerHTML = IK("globe") + T("Dünya küresi", "World globe"); var w = $("wheelBtn"); if (w) { w.title = T("Dünya küresi", "World globe"); } if (acik) { metin(); yan(); dur(); } }
  var _s = whStatic; whStatic = function () { _s.apply(this, arguments); yaz(); };
  /* site küreyle açılır */
  try { ac(); } catch (e) { console.error("kure", e); $("tz").dataset.y = "yemek"; }
  if (D.readyState === "complete") bagla(); else addEventListener("load", bagla); setTimeout(bagla, 0);
  return { ac: ac, kapat: kapat, _d: function () { return { lam: lam, phi: phi, zum: zum, sec: sec && sec.id, n: U.length, say: say, agir: agir }; } };
})();
