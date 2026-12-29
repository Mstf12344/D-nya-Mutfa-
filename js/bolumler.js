/* Dünya Mutfağı – ana sayfanın dört canlı bölümü: günün tarifi (kapaklı servis), dönen tepsi, tencere, ülke şeridi.
   Zemin: her bölümün rengi bir öncekinin renginden yumuşakça başlar (bant-z); renk değişince de akarak geçer. */
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  function $(i) { return D.getElementById(i); }
  function mm(q) { try { return matchMedia(q).matches; } catch (e) { return false; } }
  var RM = mm("(prefers-reduced-motion:reduce)"), KABA = mm("(pointer:coarse)");
  function T(a, b) { return LANG === "en" ? b : a; }
  function sin(x, a, b) { return x < a ? a : x > b ? b : x; }
  function gor(e, f, o) { if (!window.IntersectionObserver) return f(true); new IntersectionObserver(function (l) { f(l[l.length - 1].isIntersecting); }, o || {}).observe(e); }

  /* ---------- renk ---------- */
  function koyu(hex, l, smax) {
    var m = /^#?([0-9a-f]{6}|[0-9a-f]{3})/i.exec(String(hex).trim()); if (!m) return "#123A35"; var x = m[1]; if (x.length === 3) x = x.replace(/./g, "$&$&");
    var r = parseInt(x.slice(0, 2), 16) / 255, g = parseInt(x.slice(2, 4), 16) / 255, b = parseInt(x.slice(4), 16) / 255, M = Math.max(r, g, b), n = Math.min(r, g, b), L1 = (M + n) / 2, d = M - n, h = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * L1 - 1)); h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    s = Math.min(s, smax || .55); var c = (1 - Math.abs(2 * l - 1)) * s, z = c * (1 - Math.abs(h / 60 % 2 - 1)), k = l - c / 2, q = [[c, z, 0], [z, c, 0], [0, c, z], [0, z, c], [z, 0, c], [c, 0, z]][Math.floor(h / 60) % 6];
    return "#" + q.map(function (v) { return ("0" + Math.round((v + k) * 255).toString(16)).slice(-2); }).join("");
  }
  var SONRA = { moodBox: "pantry", pantry: "ulkeler" }, YESIL = "#123A35";
  function renk(id, c) {
    var e = $(id), n = SONRA[id] && $(SONRA[id]); e.querySelector(".bant-z").style.setProperty("--bz", c); e.style.setProperty("--koyu", c);
    if (n) n.querySelector(".bant-z").style.setProperty("--on", c);
  }
  function tema() { renk("pantry", koyu(getComputedStyle(H).getPropertyValue("--accent") || "#B2361B", .165, .58)); }

  function foto(r) { var u = thumbUrl(r); return u ? smallImgHTML(u, "") : '<b class="em">' + esc(r.emoji || "🍽️") + "</b>"; }
  function gercek(r) { var u = thumbUrl(r); return !!u && u.indexOf("data:") !== 0 && !(r.wb && r.wb.drawn); }

  /* ========== 1. günün tarifi: gümüş kapak kalkar ========== */
  var KESIK = { "tr-10": 1.42, "es-0": 1.02, "tr-4": 1.02, "tr-7": 1.02, "kr-0": 1.02, "it-2": 1.12, "in-1": 1.8, "tr-1": 1.22, "tr-12": 1.62, "tr-23": 1.02 };
  function gun() {
    var g = window.dmGun, e = $("dayRecipe"), r = g && g.sec(); if (!r) return; renk("dayRecipe", koyu(r.country.color, .19, .5));
    var a = r.key + LANG; if (e._a === a) return; e._a = a; var k = KESIK[r.key], ds = L(r, "desc") || "", u = thumbUrl(r);
    $("gnIc").innerHTML = '<div class="ik-yazi"><p class="gn-ust">' + esc(g.ad()) + '</p><h2>' + esc(L(r, "title")) + '</h2><p class="gn-bil">' + FL(r.country) + " " + esc(CN(r.country)) + " · " + esc(L(r, "time")) + "</p>" + (ds ? '<p class="ik-ac">' + esc(ds) + "</p>" : "") +
      '<div class="ik-bt"><button type="button" class="bt p" id="drOpen">' + esc(g.ac()) + '</button><span class="ik-ek"><button type="button" class="ik-link" id="drPlan">' + esc(g.planAd()) + '</button><button type="button" class="ik-link" id="drPass">' + T("Mutfak pasaportu", "Kitchen passport") + "</button></span></div></div>" +
      '<div class="gn-sahne"><span class="gn-golge"></span><button type="button" class="gn-tabak' + (k ? " kesik" : "") + '" id="gnTabak" aria-label="' + esc(L(r, "title")) + '"' + (k ? ' style="--k:' + k + '"' : "") + ">" + (k ? '<img src="/tezgah/' + r.key + '-m.webp" alt="" decoding="async">' : '<img src="' + u + '" alt="" decoding="async">') +
      '</button><span class="buhar" aria-hidden="true"><i></i><i></i><i></i></span><button type="button" class="gn-kapak" id="gnKapak"><img src="/tezgah/gumus.webp" alt="" decoding="async"></button></div>';
    $("drOpen").onclick = $("gnTabak").onclick = function () { openSheet(r.key); }; $("drPlan").onclick = g.plan; $("drPass").onclick = function () { window.dmRuh && dmRuh.pasAc(); };
    function ad() { $("gnKapak").setAttribute("aria-label", e.classList.contains("acik") ? T("Kapağı kapat", "Put the lid back") : T("Kapağı kaldır", "Lift the lid")); }
    $("gnKapak").onclick = function () { e.classList.toggle("acik"); ad(); }; ad();
    if (!e._g) { e._g = 1; if (RM) e.classList.add("acik"); else gor(e.querySelector(".gn-sahne"), function (v) { if (v && !e._ac) { e._ac = 1; setTimeout(function () { e.classList.add("acik"); ad(); }, 260); } }, { threshold: .55 }); }
  }

  /* ========== 2. dönen tepsi ========== */
  var RUH = { tired: "#2A2E58", guests: "#5E1B2D", quick: "#7E3A0E", sick: "#35503F", sweet: "#74294A", light: "#33501C", adv: "#0F4858" };
  var te = { m: "adv", l: [], p: 0, h: 0, d: [], raf: 0, e: null }, B = 7;
  function tepsi() {
    var q = window.dmRuh, e = $("moodBox"); if (!q || !RECIPES.length) return; e.hidden = false; var ic = $("teIc");
    if (!te.e) {
      ic.innerHTML = '<div class="te-ust"><div><h2></h2><p></p></div><div class="te-ruh" role="group"></div></div><div class="te-sahne" id="teSahne" tabindex="0" role="group"><span class="te-tepsi"></span></div><div class="te-alt"><button type="button" class="yn" id="teG"></button><div class="te-yazi" aria-live="polite"><h3></h3><p></p><div class="te-bt"><button type="button" class="bt p" id="teAc"></button><button type="button" class="bt" id="teCevir"></button></div></div><button type="button" class="yn" id="teI"></button></div>';
      te.e = ic; te.s = $("teSahne"); for (var i = 0; i < B; i++) { var b = D.createElement("button"); b.type = "button"; b.className = "te-t"; b.tabIndex = -1; b.innerHTML = '<span class="te-d"></span><span class="te-n"></span>'; te.s.appendChild(b); te.d.push(b); }
      $("teG").innerHTML = OK(-1); $("teI").innerHTML = OK(1); $("teG").onclick = function () { don(-1); }; $("teI").onclick = function () { don(1); }; $("teCevir").onclick = function () { don(3); }; $("teAc").onclick = function () { var r = oge(te.h); r && openSheet(r.key); };
      tutTepsi(); if (window.ResizeObserver) new ResizeObserver(function () { olcTepsi(); yerTepsi(); }).observe(te.s);
      gor(te.s, function (v) { if (v && !te.geldi) { te.geldi = 1; gir(); } }, { threshold: .3 });
    }
    ic.querySelector("h2").textContent = q.ad(); ic.querySelector(".te-ust p").textContent = q.alt(); $("teAc").textContent = T("Tarifi aç", "Open recipe"); $("teCevir").textContent = T("Tepsiyi çevir", "Spin the tray"); $("teG").setAttribute("aria-label", T("Önceki yemek", "Previous dish")); $("teI").setAttribute("aria-label", T("Sonraki yemek", "Next dish")); te.s.setAttribute("aria-label", T("Yemek tepsisi: sağ ve sol okla çevir", "Dish tray: spin with the arrow keys"));
    var rh = ic.querySelector(".te-ruh"); rh.innerHTML = q.liste().map(function (x) { return '<button type="button" data-m="' + x[0] + '" aria-pressed="' + (x[0] === te.m) + '">' + esc(x[1]) + "</button>"; }).join("");
    rh.querySelectorAll("button").forEach(function (b) { b.onclick = function () { if (te.m === b.dataset.m) return don(3); te.m = b.dataset.m; rh.querySelectorAll("button").forEach(function (z) { z.setAttribute("aria-pressed", z === b); }); doldur(); gir(); }; });
    doldur();
  }
  function OK(y) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (y < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>'; }
  function doldur() { var gr = window.dmGun && dmGun.sec(); te.l = dmRuh.havuz(te.m).filter(function (r) { return r !== gr; }); te.p = te.h = 0; te.d.forEach(function (n) { n._i = null; }); renk("moodBox", RUH[te.m]); olcTepsi(); yerTepsi(); yaziTepsi(); }
  function oge(i) { var n = te.l.length; return n ? te.l[(i % n + n) % n] : null; }
  function olcTepsi() { var w = te.s.clientWidth, dr = w < 700; te.w = w; te.P = dr ? Math.min(190, w * .48) : sin(w * .155, 170, 250); te.R = dr ? w * 1.25 : Math.max(w * .8, 760); te.A = te.P * (dr ? 1.06 : 1.32) / te.R; te.s.style.setProperty("--p", te.P + "px"); te.s.style.setProperty("--r", te.R + "px"); te.s.style.height = Math.round(te.P * (dr ? 1.32 : 1.42) + (dr ? 8 : 40)) + "px"; }
  function yerTepsi() {
    var c = Math.round(te.p), fark = sin(te.h - te.p, -4, 4), dr = te.w < 700;
    for (var k = -3; k <= 3; k++) {
      var i = c + k, n = te.d[((i % B) + B) % B], d = i - te.p, a = d * te.A, q = Math.min(1, Math.abs(d)), r;
      if (n._i !== i) { n._i = i; r = oge(i); n._r = r; n.firstChild.innerHTML = r ? foto(r) : ""; n.lastChild.textContent = r ? L(r, "title") : ""; n.onclick = tikla(n); }
      n.style.transform = "translate3d(" + (Math.sin(a) * te.R).toFixed(1) + "px," + ((1 - Math.cos(a)) * te.R).toFixed(1) + "px,0) scale(" + (1.1 - .26 * q).toFixed(3) + ")";
      n.firstChild.style.transform = "rotate(" + (a * 57.3 * .7 - fark * 100).toFixed(1) + "deg)"; n.style.opacity = sin(3.1 - Math.abs(d), 0, 1).toFixed(2); n.style.zIndex = 10 - Math.round(Math.abs(d) * 2); n.lastChild.style.opacity = dr ? 0 : sin(1.7 - Math.abs(d), 0, 1) * sin(Math.abs(d) * 2 - .6, 0, 1);
    }
  }
  function tikla(n) { return function () { if (te.suruk) return; if (n._i === te.h) n._r && openSheet(n._r.key); else don(n._i - te.h); }; }
  function yaziTepsi() { var r = oge(te.h), y = te.e.querySelector(".te-yazi"); if (te.yr === r && te.yl === LANG) return; te.yr = r; te.yl = LANG; y.querySelector("h3").textContent = r ? L(r, "title") : dmRuh.bos(); y.querySelector("p").innerHTML = r ? FL(r.country) + " " + esc(CN(r.country)) + " · " + esc(L(r, "time")) : ""; if (!RM && y.animate) y.querySelectorAll("h3,p").forEach(function (z, i) { z.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: i * 50, easing: "cubic-bezier(.2,.7,.1,1)", fill: "backwards" }); }); }
  function git(sure) { var p0 = te.p, t0 = performance.now(), h = te.h; cancelAnimationFrame(te.raf); if (RM || !sure) { te.p = h; yerTepsi(); return; } (function f(t) { var u = sin((t - t0) / sure, 0, 1); te.p = p0 + (h - p0) * (1 - Math.pow(1 - u, 3.4)); if (u >= 1) te.p = h; yerTepsi(); if (u < 1) te.raf = requestAnimationFrame(f); })(t0); }
  function don(n) { te.h += n; git(Math.abs(n) > 1 ? 1100 : 620); yaziTepsi(); }
  function gir() { if (RM) return; te.p = te.h - 3.2; git(1250); }
  function tutTepsi() {
    var s = te.s, x0 = 0, p0 = 0, id = null, vx = 0, xl = 0, tl = 0;
    s.addEventListener("pointerdown", function (e) { if (e.button) return; id = e.pointerId; x0 = xl = e.clientX; p0 = te.p; vx = 0; tl = e.timeStamp; te.suruk = false; });
    s.addEventListener("pointermove", function (e) { if (e.pointerId !== id) return; var dx = e.clientX - x0; if (!te.suruk) { if (Math.abs(dx) < 7) return; te.suruk = true; cancelAnimationFrame(te.raf); p0 = te.p; x0 = e.clientX; dx = 0; try { s.setPointerCapture(id); } catch (z) {} } var dt = Math.max(1, e.timeStamp - tl); vx = vx * .6 + (e.clientX - xl) / dt * .4; xl = e.clientX; tl = e.timeStamp; te.p = p0 - dx / (te.P * 1.2); te.h = te.p; yerTepsi(); });
    function bit(e) { if (e.pointerId !== id) return; id = null; if (!te.suruk) return; te.h = Math.round(te.p - sin(vx * 1.1, -2.4, 2.4)); git(620); yaziTepsi(); setTimeout(function () { te.suruk = false; }, 60); }
    s.addEventListener("pointerup", bit); s.addEventListener("pointercancel", bit);
    s.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") don(1); else if (e.key === "ArrowLeft") don(-1); else if (e.key === "Enter" && e.target === s) $("teAc").click(); else return; e.preventDefault(); });
  }

  /* ========== 3. tencere ========== */
  var SIRA = "sogan#E9D9B8 sarimsak#F0E7CF domates#D9432A patates#E6CF95 havuc#E88A2C patlican#7B4A63 biber#9DBB4A aci_biber#C8301C salatalik#B9CF8E ispanak#5E8A3A lahana#D5DDA0 kabak#C8D48A mantar#CDB79A avokado#A9BE5A fasulye_filizi#EDE9D2 taze_fasulye#7FA34A yesil_sogan#9FBE62 maydanoz#6E9A3F kisnis#7FAE48 feslegen#5F9440 otlar#7C8F55 limon#EBD75A portakal#EE9A33 nar#B51F3A zencefil#D9BC7C limon_otu#D8D79A tavuk#E4C07A kiyma#B5694A dana_eti#9C4A35 pastirma#C06A4C karides#F09A6E yumurta#F6E3A0 sut#FBF7EC tereyagi#F3DE8C yogurt#FAF5E8 krema#FAF0D8 peynir_sert#F0D488 kasar#F4CE66 mozzarella#FAF4E2 mascarpone#FAF1DD un#F4EBD6 maya#DCC79A pirinc#F6EFDC makarna#F2D88C ekmek#E5C48E tortilla#EDD9AC kirmizi_mercimek#EE9A4E sari_mercimek#F1CB5C nohut#E8CB8C kuru_fasulye#F2EAD6 bugday#D9B97A pirinc_eristesi#F7F1E2 pirinc_keki#F8F3E8 kedi_dili#E9C88A tofu#F7F0DC yer_fistigi#DDB57A ceviz#B98A56 kuru_meyve#C97A3A seker#FBF6EA kakao#5A3420 kahve#4A2C1A salca#B32A18 pul_biber#B63A22 toz_biber#C2401F kimyon#9C7440 zerdecal#E2A21C garam_masala#8E5E34 safran#E8A02A soya#4A2414 mirin#F2D58A dashi#EBCB8A miso#B98548 yosun#2E4A34 balik_sosu#CB7E34 demirhindi#5E3520 gochujang#A32A1A susam_yagi#B86C28 zeytinyagi#D6C84A sirke#E3B48A nisasta#F7F3E8 et_suyu#E3B25A asma_yapragi#7F9446 nane#6F8248 bulgur#D5AE6B yufka#F0DDB0 antep_fistigi#A9BA62 kereviz#C5D68A pirasa#C9D596 marul#B9CE7C brokoli#6F9A48 bezelye#8DB650 misir#EBCB55 balkabagi#E8963A pancar#8E1F4A tatli_patates#E59A55 zeytin#6E6A38 dereotu#7C9F4A elma#E2C27A muz#EBD98A cilek#D8364A tropik#F0AF3E kuzu#A85A42 domuz#E2A79A sucuk#B5452E hindi#D3A768 balik#F0B49A deniz_urunu#E0D3BE beyaz_peynir#FAF6E8 krem_peynir#FBF6E8 kabartma#F5F0E4 hazir_hamur#EBCB92 yesil_mercimek#A09A62 fasulye_diger#8E3B2C kuskus#EFD792 yulaf#E6D4AE badem#D9A566 hindistan_cevizi#FAF5EA bal#E8A52E cikolata#4A2614 vanilya#E6D2A2 tarcin#A8683A tatli_baharat#7E5230 kori#D8A02A hardal#DDAA2A mayonez#F8EFCF ketcap#D8372A istiridye_sosu#5E3018 sebze_suyu#E3CB6A sarap#8E1F3A".split(" "), YERI = {}, SUREN = {}, SUT = 12, SAT = Math.ceil(SIRA.length / SUT);
  SIRA.forEach(function (s, i) { var a = s.split("#"); YERI[a[0]] = i; SUREN[a[0]] = [parseInt(a[1].slice(0, 2), 16), parseInt(a[1].slice(2, 4), 16), parseInt(a[1].slice(4), 16)]; });
  var SIK = "sogan sarimsak domates biber patates havuc patlican yumurta tavuk kiyma dana_eti kasar beyaz_peynir sut yogurt tereyagi un pirinc makarna ekmek kirmizi_mercimek nohut salca zeytinyagi limon maydanoz mantar ispanak".split(" ");
  function mz(id) { var i = YERI[id]; return i == null ? '<span class="mz-e">' + ((PANTRY_BY[id] || {}).e || "") + "</span>" : '<span class="mz" style="background-position:' + (i % SUT) / (SUT - 1) * 100 + "% " + Math.floor(i / SUT) / (SAT - 1) * 100 + '%"></span>'; }
  var tn = { kat: "sik", kur: 0, n: [], dal: [], kb: [], su: [214, 164, 92], sv: 0, raf: 0, gor: false, son: 0, ilk: 1 };
  function tencere() {
    if (!tn.kur) kurTencere(); $("pTitle").textContent = String(t("pTitle")).replace(/^[^\p{L}]+/u, ""); $("pDesc").textContent = t("pDesc"); $("pNote").textContent = t("pNote"); $("pq").placeholder = t("pSearch"); $("pSearchLbl").textContent = t("pSearchLbl"); $("pClear").textContent = T("Tencereyi boşalt", "Empty the pot"); D.querySelectorAll(".tn-alt .yn").forEach(function (b, i) { b.setAttribute("aria-label", i ? T("Sonraki malzemeler", "More ingredients") : T("Önceki malzemeler", "Previous ingredients")); });
    secenek(); esit(); tabaklar(); listeTencere();
  }
  function listeTencere() { var b = $("pResults"); if (!b.hidden) renderPantryResults(); }
  function secenek() {
    var q = norm(String(pantryQ || "").trim()), l, k = [["sik", T("Sık kullanılan", "Common")]].concat(PANTRY_CATS.map(function (c) { return [c.id, T({ veg: "Sebze ve meyve", meat: "Et ve balık", dairy: "Süt ve yumurta", grain: "Tahıl ve bakliyat", sweet: "Kuruyemiş ve tatlı", sauce: "Sos ve baharat" }[c.id], { veg: "Veg & fruit", meat: "Meat & fish", dairy: "Dairy & eggs", grain: "Grains & pulses", sweet: "Nuts & sweets", sauce: "Sauces & spices" }[c.id])]; })), kb = $("tnKat");
    kb.innerHTML = k.map(function (x) { return '<button type="button" data-k="' + x[0] + '" aria-pressed="' + (!q && tn.kat === x[0]) + '">' + esc(x[1]) + "</button>"; }).join("");
    kb.querySelectorAll("button").forEach(function (b) { b.onclick = function () { tn.kat = b.dataset.k; if (pantryQ) { pantryQ = ""; $("pq").value = ""; } secenek(); }; });
    l = q ? PANTRY.filter(function (p) { return norm(p.tr + " " + p.en).indexOf(q) > -1; }) : tn.kat === "sik" ? SIK.map(function (i) { return PANTRY_BY[i]; }).filter(Boolean) : PANTRY.filter(function (p) { return p.cat === tn.kat; });
    var bx = $("pBox"), im = tn.kat + "|" + q; if (bx._im !== im) { bx._im = im; bx.scrollLeft = 0; } bx.innerHTML = l.length ? '<div class="tn-ml">' + l.map(function (p) { return '<button type="button" class="tn-m" data-id="' + p.id + '" aria-pressed="' + pantrySel.has(p.id) + '">' + mz(p.id) + "<span>" + esc(PN(p)) + "</span></button>"; }).join("") + "</div>" : '<p class="p-empty">' + t("pNoMatch") + "</p>";
    bx.querySelectorAll(".tn-m").forEach(function (b) { b.onclick = function () { if (ul.suruk) return; degis(b.dataset.id, b); }; }); okTn();
  }
  /* malzeme kutusu yana kayar: tekerlek ve dikey parmak hareketi sayfada kalsın */
  function okTn() { var bx = $("pBox"), o = D.querySelectorAll(".tn-alt .yn"), f = bx.scrollWidth - bx.clientWidth; o[0].disabled = bx.scrollLeft < 8; o[1].disabled = bx.scrollLeft > f - 8; o[0].parentNode.classList.toggle("tek", f < 8); }
  function kaydet() { store.set(K("bm-pantry"), Array.from(pantrySel)); say(); D.querySelectorAll("#pBox .tn-m").forEach(function (b) { b.setAttribute("aria-pressed", pantrySel.has(b.dataset.id)); }); }
  function degis(id, b) {
    if (pantrySel.has(id)) { pantrySel.delete(id); kaydet(); cikar(id); tabaklar(); listeTencere(); return; }
    pantrySel.add(id); kaydet(); var s = ucur(id, b); clearTimeout(tn.zt); tn.zt = setTimeout(function () { tabaklar(); listeTencere(); }, s);
  }
  function say() { var n = pantrySel.size; $("pSel").textContent = n ? T(n + " malzeme tencerede", n + " in the pot") : T("Tencere boş, bir malzeme seç", "The pot is empty, pick an ingredient"); $("pClear").hidden = !n; $("tnTuval").setAttribute("aria-label", n ? T("Tenceredekiler: ", "In the pot: ") + Array.from(pantrySel).map(function (i) { return PN(PANTRY_BY[i]); }).join(", ") : T("Boş tencere", "Empty pot")); }
  function kurTencere() {
    tn.kur = 1; tn.c = $("tnTuval"); surukle($("pBox")); $("pBox").addEventListener("scroll", okTn, { passive: true }); D.querySelectorAll(".tn-alt .yn").forEach(function (b, i) { b.innerHTML = OK(i ? 1 : -1); b.onclick = function () { var bx = $("pBox"); bx.scrollBy({ left: (i ? 1 : -1) * bx.clientWidth, behavior: RM ? "auto" : "smooth" }); }; }); tn.x = tn.c.getContext("2d"); var k = $("tnKap");
    if (window.ResizeObserver) new ResizeObserver(olcTn).observe(k); else addEventListener("resize", olcTn);
    gor($("pantry"), function (v) { if (v && !tn.im) { $("pantry").classList.add("yakin"); tn.im = new Image(); tn.im.onload = function () { tn.imh = tn.im.width / SUT; dur(); }; tn.im.src = "/tezgah/malzeme.webp"; } }, { rootMargin: "900px 0px" });
    gor(k, function (v) { tn.gor = v; if (v) { if (tn.ilk) { tn.ilk = 0; esit(); } tn.son = performance.now(); dur(); } }, { threshold: .15 });
    $("pClear").onclick = function () { pantrySel.clear(); kaydet(); esit(); tabaklar(); listeTencere(); };
    tn.c.addEventListener("click", function (e) { var r = tn.c.getBoundingClientRect(), q = tn.W / r.width, x = (e.clientX - r.left) * q - tn.W / 2, y = (e.clientY - r.top) * q - tn.W / 2, en = null, ed = 1e9; tn.n.forEach(function (b) { var d = Math.hypot(b.x - x, b.y - y); if (!b.cik && d < b.r * 1.15 && d < ed) { ed = d; en = b; } }); if (en) degis(en.id); else { tn.dal.push({ x: x, y: y, t: 0, b: .5 }); it(x, y, 2.4); tn.son = performance.now(); dur(); } });
    tn.c.addEventListener("pointermove", function (e) { if (KABA || !tn.n.length) return; var r = tn.c.getBoundingClientRect(), q = tn.W / r.width; it((e.clientX - r.left) * q - tn.W / 2, (e.clientY - r.top) * q - tn.W / 2, .22); tn.son = performance.now(); dur(); });
  }
  function it(x, y, g) { tn.n.forEach(function (b) { var dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1, k = tn.r * .45; if (d < k) { b.vx += dx / d * g * (1 - d / k); b.vy += dy / d * g * (1 - d / k); b.va += (dx > 0 ? 1 : -1) * g * .004; } }); }
  function olcTn() { var k = $("tnKap"), w = k.clientWidth, q = Math.min(KABA ? 2 : 2, window.devicePixelRatio || 1); if (!w || (w === tn.W && q === tn.q)) return; var o = tn.W ? w / tn.W : 1; tn.W = w; tn.q = q; tn.c.width = tn.c.height = Math.round(w * q); tn.r = w / 2 * .648; tn.n.forEach(function (b) { b.x *= o; b.y *= o; }); boylar(); tn.son = performance.now(); if (tn.im) { ciz(0); dur(); } }
  function kac(id) { var n = pantrySel.size; return n <= 3 ? 3 : n <= 8 ? 2 : 1; }
  function boylar() { var n = tn.n.filter(function (b) { return !b.cik; }).length, r = tn.r * sin(.94 / Math.sqrt(n + 1.4), .1, .33); tn.n.forEach(function (b) { b.hr = r * b.k; }); }
  function ekle(id, i, x, y, yk) { var g = Math.random() * 6.28, d = Math.sqrt(Math.random()) * tn.r * .55; tn.n.push({ id: id, k: i ? .72 + Math.random() * .12 : 1, x: x == null ? Math.cos(g) * d : x, y: y == null ? Math.sin(g) * d : y, vx: 0, vy: 0, a: Math.random() * 6.28, va: (Math.random() - .5) * .01, r: 4, hr: 20, z: yk || 0, vz: 0, w: Math.random() * 6.28, cik: 0 }); }
  /* seçim ile tenceredekileri eşitler (ilk açılış, temizleme, hesap değişimi) */
  function esit() {
    if (!tn.kur) return; say(); if (tn.ilk && !RM) return; var v = {}; tn.n.forEach(function (b) { if (!b.cik) { if (!pantrySel.has(b.id)) b.cik = .001; else v[b.id] = 1; } }); var j = 0;
    pantrySel.forEach(function (id) { if (v[id] || (tn.uc || {})[id]) return; for (var i = 0; i < kac(id); i++) ekle(id, i, null, null, RM ? 0 : 1 + j++ * .22); }); boylar(); tn.son = performance.now(); dur();
  }
  function cikar(id) { tn.n.forEach(function (b) { if (b.id === id && !b.cik) b.cik = .001; }); azalt(); boylar(); tn.son = performance.now(); dur(); }
  function azalt() { var s = {}; tn.n.forEach(function (b) { if (b.cik) return; s[b.id] = (s[b.id] || 0) + 1; if (s[b.id] > kac(b.id)) b.cik = .001; }); }
  function kon(id, x, y) { for (var i = 0; i < kac(id); i++) ekle(id, i, x + (i ? (Math.random() - .5) * 30 : 0), y + (i ? (Math.random() - .5) * 30 : 0), i ? i * .16 : 0); azalt(); boylar(); tn.dal.push({ x: x, y: y, t: 0, b: 1 }); it(x, y, 4.2); tn.son = performance.now(); dur(); }
  /* seçilen malzeme düğmeden havalanıp tencereye düşer */
  function ucur(id, b) {
    var k = $("tnKap").getBoundingClientRect(), g = Math.random() * 6.28, d = tn.r * .4 * Math.random(), x = Math.cos(g) * d, y = Math.sin(g) * d, o = k.width / (tn.W || 1);
    if (RM || !b || !b.animate || k.bottom < 60 || k.top > innerHeight - 40) { kon(id, x, y); return 60; }
    var s = (b.querySelector(".mz") || b).getBoundingClientRect(), e = D.createElement("div"), sz = Math.min(92, k.width * .22), x0 = s.left + s.width / 2, y0 = s.top + s.height / 2, x1 = k.left + k.width / 2 + x * o, y1 = k.top + k.height / 2 + y * o, tp = Math.min(y0, y1) - Math.max(70, k.height * .3), S = 680;
    e.className = "tn-uc yakin"; e.innerHTML = "<div>" + mz(id) + "</div>"; e.style.cssText = "width:" + sz + "px;height:" + sz + "px;margin:" + -sz / 2 + "px"; H.appendChild(e); tn.uc = tn.uc || {}; tn.uc[id] = 1;
    e.animate([{ transform: "translateX(" + x0 + "px)" }, { transform: "translateX(" + x1 + "px)" }], { duration: S, easing: "linear", fill: "forwards" });
    var a = e.firstChild.animate([{ transform: "translateY(" + y0 + "px) scale(" + Math.max(.4, s.width / sz) + ") rotate(0)", easing: "cubic-bezier(.2,.6,.35,1)" }, { transform: "translateY(" + tp + "px) scale(1.25) rotate(150deg)", offset: .5, easing: "cubic-bezier(.6,0,.85,.45)" }, { transform: "translateY(" + y1 + "px) scale(.72) rotate(330deg)" }], { duration: S, fill: "forwards" }), bt = 0;
    function son() { if (bt) return; bt = 1; e.remove(); delete tn.uc[id]; if (pantrySel.has(id)) kon(id, x, y); } a.onfinish = son; setTimeout(son, S + 120); return S + 90;
  }
  function dur() { if (!tn.raf && tn.gor && tn.im && tn.im.complete && tn.W) { tn.tk = performance.now(); tn.raf = requestAnimationFrame(kare); } }
  function kare(ts) {
    tn.raf = 0; if (!tn.gor) return; var dt = Math.min(50, ts - tn.tk); if (dt < (KABA ? 28 : 15)) { tn.raf = requestAnimationFrame(kare); return; } tn.tk = ts;
    ciz(dt / 16.7); var bos = !tn.n.length && !tn.dal.length && tn.sv < .004, sus = ts - tn.son > (KABA ? 5000 : 16000); if (!bos && !(sus || (RM && ts - tn.son > 900))) tn.raf = requestAnimationFrame(kare);
  }
  function ciz(f) {
    var x = tn.x, W = tn.W, r = tn.r, n = tn.n, i, j, a, b, ts = performance.now() / 1000; if (!W) return;
    /* hareket */
    for (i = n.length - 1; i >= 0; i--) {
      b = n[i]; if (b.cik) { b.cik += f * .055; if (b.cik >= 1) { n.splice(i, 1); continue; } }
      if (b.z > 0) { b.vz += .0052 * f; b.z -= b.vz * f; if (b.z <= 0) { b.z = 0; tn.dal.push({ x: b.x, y: b.y, t: 0, b: .7 }); it(b.x, b.y, 2.2); } }
      b.r += (b.hr - b.r) * Math.min(1, .16 * f); var d = Math.hypot(b.x, b.y) || 1; b.vx += (-b.y / d * .010 - b.x / r * .010) * f; b.vy += (b.x / d * .010 - b.y / r * .010) * f; b.vx *= Math.pow(.95, f); b.vy *= Math.pow(.95, f); b.va *= Math.pow(.97, f); b.x += b.vx * f; b.y += b.vy * f; b.a += (b.va + .0012) * f;
    }
    for (i = 0; i < n.length; i++) for (j = i + 1; j < n.length; j++) { a = n[i]; b = n[j]; if (a.z > .35 || b.z > .35 || a.cik || b.cik) continue; var dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || .01, m = (a.r + b.r) * .8 - dd; if (m > 0) { m *= .5 * Math.min(1, .22 * f); dx /= dd; dy /= dd; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; } }
    n.forEach(function (b) { var d = Math.hypot(b.x, b.y), l = r * .95 - b.r * .8; if (d > l && l > 0) { b.x *= l / d; b.y *= l / d; b.vx *= .8; b.vy *= .8; } });
    /* çorbanın rengi ve seviyesi */
    var h = [222 * .9, 150 * .9, 62 * .9], k = .9; pantrySel.forEach(function (id) { var c = SUREN[id], w; if (c) { w = (Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2])) / 255; w = .12 + w * w * 1.7; h[0] += c[0] * w; h[1] += c[1] * w; h[2] += c[2] * w; k += w; } }); h = h.map(function (v) { return v / k; }); var hz = Math.min(1, .05 * f || 1); for (i = 0; i < 3; i++) tn.su[i] += (h[i] - tn.su[i]) * hz;
    var sv = n.some(function (b) { return !b.cik && b.z < .1; }) ? Math.min(1, .72 + pantrySel.size * .035) : 0; tn.sv += (sv - tn.sv) * Math.min(1, .07 * f || 1);
    /* çizim */
    x.setTransform(tn.q, 0, 0, tn.q, 0, 0); x.clearRect(0, 0, W, W); x.translate(W / 2, W / 2);
    if (tn.sv > .01) {
      var R1 = r * (.8 + .2 * tn.sv), s = tn.su, g = x.createRadialGradient(-R1 * .25, -R1 * .3, R1 * .1, 0, 0, R1), c = function (m, al) { return "rgba(" + s.map(function (v) { return Math.round(sin(v * m, 0, 255)); }).join(",") + "," + al + ")"; }; x.globalAlpha = Math.min(1, tn.sv * 1.5);
      g.addColorStop(0, c(1.02, 1)); g.addColorStop(.6, c(.86, 1)); g.addColorStop(1, c(.56, 1)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R1, 0, 7); x.fill();
      x.strokeStyle = c(1.35, .5); x.lineWidth = Math.max(1, W * .004); x.beginPath(); x.arc(0, 0, R1 * .985, 2.5, 4.6); x.stroke();
      for (i = 0; i < 5; i++) { var q = ts * .22 + i * 2.1, u = R1 * (.3 + .13 * i); x.strokeStyle = "rgba(255,250,235," + (.10 + .05 * Math.sin(ts + i)) + ")"; x.beginPath(); x.arc(0, 0, u, q, q + .7 + .25 * Math.sin(ts * .7 + i)); x.stroke(); }
      if (!RM && tn.sv > .5 && Math.random() < .06 * f && tn.kb.length < 14) { var kg = Math.random() * 6.28, kd = Math.random() * R1 * .92; tn.kb.push({ x: Math.cos(kg) * kd, y: Math.sin(kg) * kd, t: 0, r: W * (.006 + Math.random() * .011) }); }
      x.globalAlpha = 1;
    }
    for (i = tn.dal.length - 1; i >= 0; i--) { a = tn.dal[i]; a.t += .028 * f; if (a.t >= 1) { tn.dal.splice(i, 1); continue; } if (tn.sv < .05) continue; x.save(); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip(); for (j = 0; j < 2; j++) { var z = a.t - j * .18; if (z <= 0) continue; x.strokeStyle = "rgba(255,252,240," + (.6 * a.b * (1 - z)) + ")"; x.lineWidth = W * .009 * (1 - z) + .5; x.beginPath(); x.arc(a.x, a.y, r * .62 * a.b * Math.pow(z, .7), 0, 7); x.stroke(); } x.restore(); }
    n.slice().sort(function (p, q) { return p.z - q.z || q.r - p.r; }).forEach(function (b) {
      if (b.z > 1) return; var i = YERI[b.id]; if (i == null) return; var bob = 1 + .025 * Math.sin(ts * 1.6 + b.w), e = b.cik ? 1 + b.cik * .7 : 1, sz = b.r * 2.35 * bob * (1 + b.z * 1.7) * e, u = tn.imh; x.save(); x.globalAlpha = b.cik ? 1 - b.cik : sin((1 - b.z) * 4, 0, 1); x.translate(b.x, b.y - (b.cik || 0) * r * .5); x.rotate(b.a); x.drawImage(tn.im, i % SUT * u, Math.floor(i / SUT) * u, u, u, -sz / 2, -sz / 2, sz, sz); x.restore();
    });
    for (i = tn.kb.length - 1; i >= 0; i--) { a = tn.kb[i]; a.t += .03 * f; if (a.t >= 1) { tn.kb.splice(i, 1); continue; } var br = a.r * (.4 + a.t); x.globalAlpha = Math.sin(a.t * Math.PI) * .8; x.strokeStyle = "rgba(255,252,240,.8)"; x.lineWidth = 1; x.beginPath(); x.arc(a.x, a.y, br, 0, 7); x.stroke(); x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.arc(a.x - br * .35, a.y - br * .35, br * .26, 0, 7); x.fill(); x.globalAlpha = 1; }
    $("tnKap").classList.toggle("dolu", tn.sv > .6);
  }

  /* yapılabilecek yemekler: tabak tabak */
  function tabaklar() {
    var s = $("tnSag"); if (!s || !tn.kur) return; var hep = pantryMatch(), tam = hep.filter(function (z) { return !z.miss.length; }), bas = tam.filter(function (z) { return z.have > 1; }), puan = function (z) { return z.have / (z.total + 2) + (z.r.src !== "wb" ? .16 : 0) + (gercek(z.r) ? .1 : -.1); }, sirala = function (l) { return l.slice(0, 80).sort(function (a, b) { return puan(b) - puan(a); }); }, iyi = sirala(bas).slice(0, 4), sec = iyi.concat(sirala(hep.filter(function (z) { return iyi.indexOf(z) < 0 && (z.miss.length || z.have > 1); }))).slice(0, 6);
    sec.sort(function (a, b) { return a.miss.length - b.miss.length; });
    if (!s.firstChild) s.innerHTML = '<h3 id="tnBas" aria-live="polite"></h3><div class="tn-tab" id="tnTab"></div><button type="button" class="bt" id="tnTum"></button>';
    var tb = $("tnTab"), tu = $("tnTum"), h = $("tnBas"); $("pantry").classList.toggle("bos", !hep.length);
    h.textContent = !pantrySel.size ? T("Yapabileceğin yemekler buraya dizilecek", "Dishes you can make will line up here") : !hep.length ? T("Bu malzemelerle eşleşen tarif yok", "No recipe matches these ingredients") : tam.length ? T(tam.length + " yemeğin malzemesi tamam", tam.length + (tam.length === 1 ? " dish is ready to cook" : " dishes are ready to cook")) : T("Az kaldı, bunlara yaklaştın", "Almost there");
    tu.hidden = hep.length < 7; tu.textContent = $("pResults").hidden ? T("Tümünü gör (" + hep.length + ")", "See all (" + hep.length + ")") : T("Listeyi kapat", "Close the list");
    tu.onclick = function () { var b = $("pResults"); b.hidden = !b.hidden; if (!b.hidden) { renderPantryResults(); setTimeout(function () { b.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); }, 60); } tu.textContent = b.hidden ? T("Tümünü gör (" + hep.length + ")", "See all (" + hep.length + ")") : T("Listeyi kapat", "Close the list"); };
    if (!hep.length) { $("pResults").hidden = true; }
    var es = {}, yer = {}; Array.prototype.forEach.call(tb.children, function (n) { es[n.dataset.key] = n; yer[n.dataset.key] = n.getBoundingClientRect(); }); var yeni = [];
    var el = sec.map(function (z) {
      var n = es[z.r.key]; if (!n) { n = D.createElement("button"); n.type = "button"; n.className = "tn-y"; n.dataset.key = z.r.key; n.innerHTML = '<span class="tn-d">' + foto(z.r) + '</span><span class="tn-a"><b></b><small></small></span>'; n.onclick = function () { openSheet(z.r.key, "ing"); }; yeni.push(n); }
      var m = z.miss.length; n.classList.toggle("tam", !m); n.style.setProperty("--o", m ? (m < 2 ? .55 : m < 4 ? .42 : .3) : 1); n.querySelector("b").textContent = L(z.r, "title"); n.querySelector("small").textContent = !m ? T("Hepsi var", "All in") : m === 1 ? T("Eksik: ", "Missing: ") + reqLabel(z.miss[0]) : T(m + " malzeme eksik", m + " missing"); return n;
    });
    Object.keys(es).forEach(function (q) { if (el.indexOf(es[q]) < 0) es[q].remove(); }); el.forEach(function (n) { tb.appendChild(n); });
    if (RM || !tn.gor || !tb.animate) return;
    el.forEach(function (n, i) {
      var r = n.getBoundingClientRect(), o = yer[n.dataset.key];
      if (yeni.indexOf(n) > -1) { n.animate([{ opacity: 0, transform: "translateX(-70px) scale(.6)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: i * 55, easing: "cubic-bezier(.2,.8,.15,1)", fill: "backwards" }); n.firstChild.animate([{ transform: "rotate(-190deg)" }, { transform: "none" }], { duration: 640, delay: i * 55, easing: "cubic-bezier(.2,.8,.15,1)", fill: "backwards" }); }
      else if (o && (Math.abs(o.left - r.left) > 2 || Math.abs(o.top - r.top) > 2)) n.animate([{ transform: "translate(" + (o.left - r.left) + "px," + (o.top - r.top) + "px)" }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,.8,.15,1)" });
    });
  }

  /* ========== 4. ülke şeridi ========== */
  var ul = { q: "", n: 0, f: {}, say: {}, ac: false, sec: null };
  function ozet() { if (ul.n === RECIPES.length) return; ul.n = RECIPES.length; ul.f = {}; ul.say = {}; RECIPES.forEach(function (r) { var c = r.country.id, o = ul.f[c]; ul.say[c] = (ul.say[c] || 0) + 1; var p = !gercek(r) ? 0 : r.src !== "wb" ? 3 : 2; if (!o || p > o.p) ul.f[c] = { r: r, p: p }; }); }
  function serit() {
    var ch = $("chips"), hd = $("cuisines"); if (!ch || !hd) return; ozet();
    if (!hd.querySelector("h2")) {
      hd.insertAdjacentHTML("afterbegin", '<div class="ul-bas"><h2></h2><p></p></div><div class="cu-find"><input type="search" id="cuQ" autocomplete="off"></div>'); $("cuQ").oninput = function () { ul.q = norm(this.value.trim()); suz(); };
      ch.parentNode.insertAdjacentHTML("beforeend", '<button type="button" class="yn sol" data-y="-1">' + OK(-1) + '</button><button type="button" class="yn sag" data-y="1">' + OK(1) + "</button>"); ch.parentNode.querySelectorAll(".yn").forEach(function (b) { b.onclick = function () { ch.scrollBy({ left: +b.dataset.y * ch.clientWidth * .8, behavior: RM ? "auto" : "smooth" }); }; });
      hd.insertAdjacentHTML("beforeend", '<button type="button" class="bt ul-tum" id="ulTum" aria-expanded="false"></button>'); $("ulTum").onclick = function () { ul.ac = !ul.ac; ch.classList.toggle("acik", ul.ac); this.setAttribute("aria-expanded", ul.ac); ulYazi(); if (!ul.ac) ortala(); }; surukle(ch); renk("ulkeler", YESIL); ch.addEventListener("scroll", uclar, { passive: true });
    }
    $("cuQ").placeholder = T("Mutfak ara…", "Find a cuisine…"); $("cuQ").setAttribute("aria-label", T("Mutfak ara", "Find a cuisine")); ch.parentNode.querySelector(".sol").setAttribute("aria-label", T("Geri kaydır", "Scroll back")); ch.parentNode.querySelector(".sag").setAttribute("aria-label", T("İleri kaydır", "Scroll on"));
    var im = LANG + ul.n; if (ch._im !== im) {
      ch._im = im; ch.innerHTML = [{ id: "all" }].concat(DATA.filter(function (c) { return ul.say[c.id]; })).map(function (c) { var o = ul.f[c.id], a = c.id === "all"; return '<button type="button" class="chip" data-id="' + c.id + '"><span class="ul-t">' + (a ? (window.IK ? IK("globe") : "") : o && o.p ? foto(o.r) : "") + (a ? "" : '<span class="ul-b">' + FL(c) + "</span>") + '</span><span class="ul-a">' + esc(a ? t("all") : CN(c)) + '</span><small>' + (a ? ul.n : ul.say[c.id]) + "</small></button>"; }).join("");
      ch.querySelectorAll(".chip").forEach(function (b) { b.onclick = function () { if (ul.suruk) return; var id = b.dataset.id; if (state.country === id && id !== "all") id = "all"; state.country = id; serit(); renderGrid(); }; }); suz();
    }
    ch.querySelectorAll(".chip").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === state.country); });
    ulYazi(); if (ul.sec !== state.country) { var ilk = ul.sec === null; ul.sec = state.country; yay(ilk); if (!ilk || state.country !== "all") ortala(); }
  }
  function ulke() { return state.country === "all" ? null : DATA.find(function (c) { return c.id === state.country; }); }
  function ulYazi() { var c = ulke(), h = $("cuisines"); h.querySelector("h2").textContent = c ? CN(c) : T("Mutfaklar", "Cuisines"); h.querySelector("p").textContent = c ? T((ul.say[c.id] || 0) + " tarif aşağıda. Aynı tabağa yeniden dokunursan hepsi geri gelir.", (ul.say[c.id] || 0) + " recipes below. Tap the plate again to see them all.") : T("Bir tabağa dokun, o ülkenin tarifleri gelsin.", "Touch a plate to get that country's recipes."); $("ulTum").textContent = ul.ac ? T("Şeride dön", "Back to the strip") : T("Tüm mutfaklar (" + Object.keys(ul.say).length + ")", "All cuisines (" + Object.keys(ul.say).length + ")"); }
  function suz() { var ch = $("chips"), n = 0; ch.querySelectorAll(".chip").forEach(function (b) { var v = !ul.q || norm(b.querySelector(".ul-a").textContent).indexOf(ul.q) > -1; b.hidden = !v; if (v) n++; }); ch.classList.toggle("az", n < 6); if (ul.q) ch.scrollLeft = 0; uclar(); }
  function uclar() { var ch = $("chips"); ch.classList.toggle("basta", ch.scrollLeft < 8); ch.classList.toggle("sonda", ch.scrollLeft > ch.scrollWidth - ch.clientWidth - 8); }
  function ortala() { var ch = $("chips"), b = ch.querySelector('[aria-pressed="true"]'); if (!b || ul.ac) return; ch.scrollTo({ left: b.offsetLeft - (ch.clientWidth - b.offsetWidth) / 2, behavior: RM ? "auto" : "smooth" }); }
  /* seçilen ülkenin rengi, dokunulan tabaktan başlayıp zemine yayılır */
  function yay(ilk) {
    var c = ulke(), hed = c ? koyu(c.color, .2, .55) : YESIL, e = $("ulkeler"), z = e.querySelector(".bant-z"), b = e.querySelector('.chip[aria-pressed="true"]'); if (ilk || RM || !z.animate || !b) { renk("ulkeler", hed); return; }
    var y = z.cloneNode(false), r = z.getBoundingClientRect(), k = b.getBoundingClientRect(), o = z.offsetWidth / r.width, x = sin((k.left + k.width / 2 - r.left) * o, 0, z.offsetWidth), yy = (k.top + k.height / 2 - r.top) * o; e.querySelectorAll(".bant-z.y").forEach(function (q) { q.remove(); });
    y.classList.add("y"); y.style.setProperty("--bz", hed); z.after(y); y.animate([{ clipPath: "circle(0px at " + x + "px " + yy + "px)" }, { clipPath: "circle(" + Math.max(innerWidth, innerHeight) * 1.2 * o + "px at " + x + "px " + yy + "px)" }], { duration: 900, easing: "cubic-bezier(.4,.1,.2,1)" }).onfinish = function () { z.classList.add("hemen"); renk("ulkeler", hed); z.offsetWidth; y.remove(); setTimeout(function () { z.classList.remove("hemen"); }, 40); };
  }
  function surukle(ch) {
    var x0, s0, id = null; ch.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button) return; id = e.pointerId; x0 = e.clientX; s0 = ch.scrollLeft; ul.suruk = false; });
    addEventListener("pointermove", function (e) { if (e.pointerId !== id) return; var d = e.clientX - x0; if (!ul.suruk && Math.abs(d) < 6) return; ul.suruk = true; ch.classList.add("tut"); ch.scrollLeft = s0 - d; });
    addEventListener("pointerup", function (e) { if (e.pointerId !== id) return; id = null; ch.classList.remove("tut"); setTimeout(function () { ul.suruk = false; }, 30); }); ch.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  window.Bolum = { gun: gun, tepsi: tepsi, tencere: tencere, secenek: secenek, tabaklar: tabaklar, serit: serit, _d: function () { return { tn: tn, te: te, ul: ul }; } };
  function hepsi() { [tema, gun, tepsi, tencere, serit].forEach(function (f) { try { f(); } catch (e) { console.error("bolum", e); } }); }
  hepsi(); new MutationObserver(tema).observe(H, { attributes: true, attributeFilter: ["data-skin"] });
  addEventListener("dm-tarifler", function () { setTimeout(hepsi, 0); });
})();
