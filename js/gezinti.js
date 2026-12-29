/* Dünya Mutfağı – açılan pencereler ve geri tuşu.
   Tarif, pişirme modu, liste gibi pencereler tarayıcı geçmişine eklenir: telefonda geri tuşu siteden çıkmaz,
   en üstteki pencereyi kapatır. Tarif açıkken adres /?tarif=... olur; paylaşılabilir, yenilenince aynı tarif açılır.
   Ayrıca odak pencerenin içinde kalır ve kapanınca eski yerine döner. */
(function () {
  "use strict";
  var D = document, $ = function (i) { return D.getElementById(i); };
  /* alttan üste sırayla: [kimlik, açık mı, kapat] */
  var tik = function (id) { return function () { var b = $(id); if (b) b.click(); }; };
  var gor = function (id) { return function () { var e = $(id); return !!e && !e.hidden; }; };
  var icte = function (id) { return function () { var e = $(id), b = e && e.querySelector('button[id$="Close"],button.x,.pm-x,button[aria-label="Close"],button[aria-label="Kapat"]'); if (b) b.click(); else if (e) e.hidden = true; }; };
  var KAT = [
    ["kure", function () { var e = $("kure"); return !!e && e.classList.contains("open"); }, function () { window.Kure && Kure.kapat(); }],
    ["sheet", function () { return $("sheet").classList.contains("open"); }, function () { closeSheet(); }],
    ["cook", function () { return $("cook").classList.contains("open"); }, function () { closeCook(); }],
    ["whModal", gor("whModal"), tik("whClose")]
  ];
  ["msSheet", "pm", "shopSheet", "planSheet", "passSheet", "convSheet", "quizSheet", "dietSheet", "tmSheet", "micHelp"].forEach(function (i) { KAT.push([i, gor(i), icte(i)]); });
  KAT.push(["aiPanel", gor("aiPanel"), function () { closeAi(); }]);
  KAT.push(["auth", function () { var e = $("auth"); return !!e && !e.hidden && !$("auBack").hidden; }, function () { closeAuth(); }]);

  var acik = [], derin = 0, sus = 0, t = 0, taban = null, odak = {};
  function url() {
    var k = $("sheet").classList.contains("open") && typeof state !== "undefined" && state.open;
    return k ? "/?tarif=" + encodeURIComponent(k) : "/";
  }
  function baslik() {
    if (taban == null) taban = D.title; if (/^[⏰🔔]/u.test(D.title)) return;
    var r = null; try { r = $("sheet").classList.contains("open") && RECIPES.find(function (x) { return x.key === state.open; }); } catch (e) {}
    D.title = r ? L(r, "title") + " · " + (LANG === "en" ? "World Kitchen" : "Dünya Mutfağı") : (LANG === "en" ? "World Kitchen — Recipes and Their Stories" : "Dünya Mutfağı — Tarifler ve Hikâyeleri");
  }
  function esle() {
    t = 0; var yeni = KAT.filter(function (k) { return k[1](); }).map(function (k) { return k[0]; });
    /* odak */
    yeni.forEach(function (k) { if (acik.indexOf(k) < 0) { odak[k] = odak[k] || son; var e = $(k); if (e && k !== "aiPanel" && !e.contains(D.activeElement)) { if (!e.hasAttribute("tabindex")) e.setAttribute("tabindex", "-1"); e.style.outline = "none"; e.focus({ preventScroll: true }); } } });
    acik.forEach(function (k) { if (yeni.indexOf(k) < 0) { var o = odak[k]; delete odak[k]; if (o && o.isConnected && (D.activeElement === D.body || !D.activeElement || !D.activeElement.offsetParent)) o.focus({ preventScroll: true }); } });
    acik = yeni; baslik();
    var n = acik.length;
    try {
      if (n > derin) { history.scrollRestoration = "manual"; while (derin < n) { derin++; history.pushState({ dm: derin }, "", url()); } }
      else if (n < derin) { var f = n - derin; derin = n; sus++; history.go(f); }
      else if (n && location.pathname + location.search !== url()) history.replaceState({ dm: derin }, "", url());
    } catch (e) {}
  }
  function sor() { if (!t) t = setTimeout(esle, 40); }
  var son = null; D.addEventListener("focusin", function (e) { if (!acik.some(function (k) { var x = $(k); return x && x.contains(e.target); })) son = e.target; });
  addEventListener("popstate", function (e) {
    if (!((e.state && e.state.dm) || 0)) setTimeout(function () { if (!derin) try { history.scrollRestoration = "auto"; } catch (x) {} }, 300);
    if (sus > 0) { sus--; baslik(); return; }
    var hedef = (e.state && e.state.dm) || 0;
    if (hedef < derin) {
      var kapat = KAT.filter(function (k) { return acik.indexOf(k[0]) >= 0; }).reverse().slice(0, derin - hedef);
      derin = hedef; kapat.forEach(function (k) { try { k[2](); } catch (x) {} }); sor();
    } else if (hedef > derin) { /* ileri tuşu: pencere yeniden açılamıyorsa derinliği eşitle */
      var m = /[?&]tarif=([^&]+)/.exec(location.search); derin = hedef; if (m) openSheet(decodeURIComponent(m[1])); else sor();
    }
  });
  D.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !acik.length) return; var k = acik[acik.length - 1], el = $(k); if (!el || k === "aiPanel") return;
    var f = Array.prototype.filter.call(el.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'), function (x) { return !x.disabled && x.offsetParent; });
    if (!f.length) return; var i = f.indexOf(D.activeElement);
    if (i < 0) { f[0].focus(); e.preventDefault(); } else if (e.shiftKey && i === 0) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }
  });
  function kur() {
    try { if (location.search.indexOf("tarif=") >= 0) history.replaceState(null, "", "/"); } catch (e) {}
    var g = new MutationObserver(sor); KAT.forEach(function (k) { var e = $(k[0]); if (e) g.observe(e, { attributes: true, attributeFilter: ["hidden", "class"] }); });
    var _s = window.renderSheet; if (typeof _s === "function") window.renderSheet = function () { var r = _s.apply(this, arguments); sor(); return r; };
    window.dmGezintiEkle = function (id) { var e = $(id); if (e) g.observe(e, { attributes: true, attributeFilter: ["hidden", "class"] }); };
    sor();
  }
  if (D.readyState === "complete") kur(); else addEventListener("load", kur);
})();
