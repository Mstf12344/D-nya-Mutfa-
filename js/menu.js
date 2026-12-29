/* Dünya Mutfağı – sade üst menü.
   Üst çubukta dört düğme kalır (Tarif ekle, Favoriler, Liste, Profil) ve bir Menü düğmesi. Geri kalan araçlar menüde gruplanır.
   Telefonda alt çubuktaki "Ayarlar" yerini Şef'e bırakır; menü üst çubuktan açılır. */
(function () {
  "use strict";
  var D = document, $ = function (i) { return D.getElementById(i); };
  var bar = D.querySelector("header.bar .wrap"), ms = $("msSheet"), ml = ms && ms.querySelector(".ms-list"); if (!bar || !ml || !window.IK) return;
  function en() { return LANG === "en"; }
  function T(a, b) { return en() ? b : a; }
  function tik(id) { return function () { closeMs(); setTimeout(function () { var b = $(id); if (b) b.click(); }, 30); }; }

  /* üst çubuk */
  var mb = D.createElement("button"); mb.type = "button"; mb.className = "icon-btn"; mb.id = "menuBtn"; mb.setAttribute("aria-haspopup", "dialog"); mb.setAttribute("aria-controls", "msSheet");
  mb.innerHTML = IK("menu") + '<span class="bl"></span>'; mb.onclick = function (e) { e.stopPropagation(); ms.hidden ? openMs() : closeMs(); }; bar.appendChild(mb);
  function yazi(id, ic) { var b = $(id); if (!b) return; var s = b.querySelector("span:not(.badge):not(.sb)"); if (ic && s) { s.innerHTML = IK(ic); s.removeAttribute("style"); } if (!b.querySelector(".bl")) { var l = D.createElement("span"); l.className = "bl"; b.appendChild(l); } }
  yazi("shopBtn", "basket"); yazi("favToggle"); 
  var te = $("tarifEkleBtn"); if (te) { var s = te.querySelector("span[aria-hidden]"); if (s) s.innerHTML = IK("pencil"); }
  /* sıra: arama, tarif ekle, favoriler, liste, profil, menü */
  ["favToggle", "shopBtn", "langBtn", "userBtn", "menuBtn"].forEach(function (i) { var b = $(i); if (b) bar.appendChild(b); });

  /* menü satırları */
  function satir(id, ic, f) { var b = $(id); if (!b) { b = D.createElement("button"); b.type = "button"; b.className = "ms-row"; b.id = id; b.innerHTML = "<span></span><b></b><em>›</em>"; b.onclick = f; } b.querySelector("span").innerHTML = IK(ic); return b; }
  var G = [
    ["mutfak", [["msPan", "jar", tik("pantryBtn")], ["msShop", "basket"], ["msPlan", "calendar"], ["msTm", "timer"], ["msConv", "scale"], ["msDiet", "leaf"]]],
    ["kesfet", [["msWheel", "globe", tik("wheelBtn")], ["msPass", "passport"], ["msQuiz", "quiz"]]],
    ["gorunum", [["msLang", "speak"], ["msTheme", "theme"], ["msSize", "text"], ["msVoice", "sound", tik("vsBtn")], ["msGate", "key"]]]
  ];
  window.menuKur = function () {
    G.forEach(function (g) {
      var k = $("msG-" + g[0]); if (!k) { k = D.createElement("div"); k.className = "ms-grp"; k.id = "msG-" + g[0]; k.innerHTML = '<h3></h3><div class="ms-kutu"></div>'; ml.appendChild(k); }
      g[1].forEach(function (r) { if (!r[2] && !$(r[0])) return; var b = satir(r[0], r[1], r[2]); if (b.parentNode !== k.lastChild) k.lastChild.appendChild(b); });
    });
    metin();
  };
  function metin() {
    var o = { "msG-mutfak": T("Mutfağın", "Your kitchen"), "msG-kesfet": T("Keşfet", "Explore"), "msG-gorunum": T("Site", "Site") };
    Object.keys(o).forEach(function (k) { var e = $(k); if (e) e.firstChild.textContent = o[k]; });
    var y = { msPan: T("Elimde ne var?", "What's in my kitchen?"), msWheel: T("Dünya küresi", "World globe"), msVoice: T("Şefin sesi", "Chef's voice"), msGate: typeof PROFILE !== "undefined" && PROFILE ? T("Hesabı değiştir", "Switch account") : T("Giriş yap / Kayıt ol", "Sign in / Sign up") };
    Object.keys(y).forEach(function (k) { var e = $(k); if (e) e.querySelector("b").textContent = y[k]; });
    $("msTitle").textContent = T("Menü", "Menu");
    var bl = function (i, a, b) { var e = $(i); if (!e) return; var l = e.querySelector(".bl"); if (l) l.textContent = T(a, b); e.title = T(a, b); e.setAttribute("aria-label", T(a, b)); };
    bl("menuBtn", "Menü", "Menu"); bl("shopBtn", "Liste", "List"); bl("favToggle", "Favoriler", "Favourites");
    var sf = $("mnSet"); if (sf) sf.textContent = T("Şef", "Chef");
    var pg = $("pmGuestTxt"); if (pg && pg.textContent) pg.textContent = gt("guestCta");
  }
  var _r = msRender; msRender = function () { _r(); menuKur(); };
  var _u = mnavUpdate; mnavUpdate = function () { _u(); var sf = $("mnSet"); if (sf) sf.textContent = T("Şef", "Chef"); };
  var _l = setLang; setLang = function () { var r = _l.apply(this, arguments); metin(); return r; };

  /* telefon alt çubuğu */
  var im = { home: "home", search: "search", tarif: "pencil", fav: "heart", settings: "chef" };
  D.querySelectorAll("#mnav button").forEach(function (b) { var k = im[b.dataset.go], i = b.querySelector(".mi"); if (k && i) i.innerHTML = IK(k); });
  var sb = D.querySelector('#mnav [data-go="settings"]');
  if (sb) sb.onclick = function () { if ($("aiPanel").hidden) { if (typeof openAi === "function") openAi(); else $("aiFab").click(); } else closeAi(); };

  /* menü dışına tıklayınca ve Esc ile kapanır */
  D.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ms.hidden) { closeMs(); mb.focus(); } });
  menuKur(); mnavUpdate(); metin();
  setTimeout(menuKur, 1500);
})();
