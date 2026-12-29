/* Dünya Mutfağı – tarif sayfası ve pişirme modu (Tezgâh dili).
   Tarif: üstte büyük tabak, altta bir yanda malzemeler bir yanda yapılış; hikâye, mekânlar, diyet ve yorumlar aynı sayfada.
   Pişirme: adımın malzemeleri yanında, bir adımda birden çok sayaç, sonunda puan / not / fotoğraf ekranı. */
window.Tarif = (function () {
  "use strict";
  var D = document, $ = function (i) { return D.getElementById(i); };
  function en() { return LANG === "en"; }
  function T(a, b) { return en() ? b : a; }
  function bul(k) { return RECIPES.find(function (x) { return x.key === k; }); }
  var PAL = ["#12403A", "#17335E", "#5E1B2D", "#1F4A2D", "#7A3A0C", "#0F4858", "#4A1E50", "#30401C", "#1E4569", "#6B2A16"];
  function kes(r) { return (window.Tezgah && Tezgah.bilgi && Tezgah.bilgi[r.key]) || null; }
  function renk(r) { var k = kes(r); if (k) return k.c; var h = 7, s = r.country.id; for (var i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return PAL[h % PAL.length]; }
  function tabak(r) {
    var k = kes(r), u = thumbUrl(r), ad = esc(L(r, "title"));
    return '<img class="rt-tahta" src="/tezgah/tahta-m.webp" alt="" decoding="async"><span class="rt-golge"></span>' + (k
      ? '<img class="rt-kes" src="/tezgah/' + r.key + '.webp" alt="' + ad + '" style="width:' + (k.k * k.e * 100).toFixed(1) + "%;transform:translate(-50%,-50%) rotate(" + k.r + 'deg)">'
      : '<span class="rt-por"><span class="rt-foto">' + (u ? '<img src="' + u + '" alt="' + ad + '" decoding="async">' : "<i>" + r.emoji + "</i>") + "</span></span>");
  }
  /* satır başındaki miktarı kalın yaz */
  var MIK = /^(\s*(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛]|Yarım|Half|Birkaç|Biraz|Bir|A few)(?:\s*(?:–|-|to)\s*(?:\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛]))?(?:\s*(?:kg|g|gr|ml|l|lt|oz|lb|lbs|tbsp|tsp|cups?|teaspoons?|tablespoons?|su bardağı|çay bardağı|yemek kaşığı|tatlı kaşığı|çay kaşığı|adet|diş|demet|dal|dilim|tutam|paket|kutu|avuç|parça|baş|sap|şişe|kaşık|bardak|yaprak|kavanoz|somun|top|damla|kepçe)(?=[\s.,(]|$)\.?)?)(?=\s|$)/i;
  function mal(t) { var m = MIK.exec(t); return m ? "<b>" + esc(m[1]) + "</b>" + esc(t.slice(m[1].length)) : esc(t); }

  /* ---------- süreler ---------- */
  function sureler(s) {
    var o = [], m, rx = /(\d+(?:[.,]\d+)?|yarım|half an|an|one)(?:\s*(?:[–-]|ila|to)\s*(\d+(?:[.,]\d+)?))?\s*(saat|hours?|hrs?|dakika|dk|minutes?|mins?|saniye|seconds?|secs?)(?![a-zçğışöü]*(?:az|less))/gi;
    while ((m = rx.exec(s))) { var n = /^(yarım|half)/i.test(m[1]) ? .5 : /^(an|one)$/i.test(m[1]) ? 1 : parseFloat(String(m[2] || m[1]).replace(",", ".")), b = m[3].toLowerCase(); var d = /^(saat|h)/.test(b) ? n * 60 : /^(san|sec)/.test(b) ? n / 60 : n; if (d >= .25 && d <= 24 * 60 && !o.some(function (x) { return Math.abs(x - d) < .01; })) o.push(d); }
    return o.slice(0, 4);
  }
  function sureYaz(d) { return d >= 60 ? (Math.floor(d / 60) + T(" sa", " h") + (d % 60 ? " " + Math.round(d % 60) + T(" dk", " min") : "")) : d < 1 ? Math.round(d * 60) + T(" sn", " sec") : (+d.toFixed(1)) + T(" dk", " min"); }

  /* ---------- adımda geçen malzemeler ---------- */
  function olcek(r) { try { return window.DMListe && DMListe.kat ? DMListe.kat(r) : 1; } catch (e) { return 1; } }
  function adimlar(r) { var A = L(r, "steps") || []; return !en() && r.trAdim === false ? A.map(derece) : A; }
  function malzemeler(r) { var f = olcek(r); return L(r, "ing").map(function (x) { return window.DMListe ? DMListe.scale(x, f) : x; }); }
  function adimMalzeme(r, s) { var A = window.AkilliListe; if (!A || !A.gecenler) return []; return !en() && r.trAdim === false ? A.gecenler(r.en.ing, s, malzemeler(r)) : A.gecenler(malzemeler(r), s); }
  /* yapılışı henüz çevrilmemiş tarifte: açıklama, Google Çeviri bağlantısı ve °F → °C */
  function ingNot(r) { return !en() && r.trAdim === false ? '<p class="rt-ingnot">Bu tarifin yapılışı henüz Türkçeye çevrilmedi; aşağıda İngilizce aslı var. <a href="https://translate.google.com/translate?sl=en&tl=tr&u=' + encodeURIComponent(r.wb.url) + '" target="_blank" rel="noopener">Google Çeviri ile oku</a></p>' : ""; }
  function derece(s) { return String(s).replace(/(\d{2,3})(\s*(?:°|º|degrees)\s*F(?:ahrenheit)?\b)(?![^.]{0,18}°?\s*C\b)/g, function (m, n) { return m + " (" + Math.round((n - 32) / 9) * 5 + " °C)"; }); }

  /* ---------- kişisel: puan, not, fotoğraf (cihazda) ---------- */
  function puanlar() { return store.get(K("bm-puanim"), {}) || {}; }
  function puanla(k, n) { var p = puanlar(); if (n) p[k] = n; else delete p[k]; store.set(K("bm-puanim"), p); }
  var db = null;
  function idb() { return db || (db = new Promise(function (ok, no) { var q = indexedDB.open("dm-foto", 1); q.onupgradeneeded = function () { q.result.createObjectStore("f"); }; q.onsuccess = function () { ok(q.result); }; q.onerror = function () { db = null; no(q.error); }; })); }
  function fotoIs(tur, k, v) { return idb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction("f", tur === "get" ? "readonly" : "readwrite"), s = t.objectStore("f"), q = tur === "get" ? s.get(k) : tur === "put" ? s.put(v, k) : s.delete(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { no(q.error); }; }); }); }
  var FK = function (r) { return (typeof PROFILE !== "undefined" && PROFILE ? PROFILE + "|" : "") + r.key; };
  function yildiz(r) { var n = puanlar()[r.key] || 0; return '<div class="kn-yil" role="radiogroup" aria-label="' + T("Puanın", "Your rating") + '">' + [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" role="radio" aria-checked="' + (i === n) + '" data-y="' + i + '" class="' + (i <= n ? "on" : "") + '" aria-label="' + i + " " + T("yıldız", "stars") + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17.3l-5.38 2.85 1.03-6L3.3 9.9l6-.9L12 3.5Z"/></svg></button>'; }).join("") + "</div>"; }
  function kisisel(r, bit) {
    var n = (getDone()[r.key] || []).length, not = getNotes()[r.key] || "";
    return '<div class="kn" data-k="' + r.key + '">' + yildiz(r) +
      '<label class="kn-not"><span>' + T("Notun", "Your note") + ' <em id="noteSaved"></em></span><textarea id="' + (bit ? "bitNot" : "recipeNote") + '" rows="3" maxlength="500" placeholder="' + esc(T("Tuzu az gelmişti, bir dahaki sefere…", "Needed more salt, next time…")) + '">' + esc(not) + "</textarea></label>" +
      '<div class="kn-fo" data-fo></div>' +
      (bit ? "" : '<button class="btn done-btn' + (n ? " on" : "") + '" id="markDone" type="button">' + esc(n ? gt("doneAgain", n) : gt("done")) + "</button>") +
      '<p class="kn-ip">' + T("Puan, not ve fotoğraf yalnızca bu cihazda saklanır.", "Rating, note and photo stay on this device only.") + "</p></div>";
  }
  function kisiselBagla(kok, r) {
    var kn = kok.querySelector(".kn"); if (!kn) return;
    kn.querySelectorAll("[data-y]").forEach(function (b) { b.onclick = function () { var y = +b.dataset.y, e = puanlar()[r.key]; puanla(r.key, e === y ? 0 : y); var n = puanlar()[r.key] || 0; kn.querySelectorAll("[data-y]").forEach(function (x) { x.classList.toggle("on", +x.dataset.y <= n); x.setAttribute("aria-checked", +x.dataset.y === n); }); }; });
    var ta = kn.querySelector("textarea"), t = 0;
    if (ta) ta.oninput = function () { clearTimeout(t); t = setTimeout(function () { var n = getNotes(), v = ta.value.trim(); if (v) n[r.key] = ta.value; else delete n[r.key]; store.set(K("bm-notes"), n); var s = kn.querySelector("em"); if (s) { s.textContent = "· " + gt("noteSaved"); setTimeout(function () { s.textContent = ""; }, 1500); } }, 400); };
    var fo = kn.querySelector("[data-fo]");
    function ciz(b) {
      fo.innerHTML = b ? '<img alt="' + T("Senin tabağın", "Your plate") + '"><button type="button" class="link-btn" data-sil>' + T("Fotoğrafı kaldır", "Remove photo") + "</button>" : '<button type="button" class="kn-ek">' + (window.IK ? IK("camera") : "") + T("Tabağının fotoğrafını ekle", "Add a photo of your plate") + '</button><input type="file" accept="image/*" hidden>';
      if (b) { var i = fo.querySelector("img"); i.src = URL.createObjectURL(b); i.onload = function () { URL.revokeObjectURL(i.src); }; fo.querySelector("[data-sil]").onclick = function () { fotoIs("delete", FK(r)).then(function () { ciz(null); }); }; }
      else { var g = fo.querySelector("input"); fo.querySelector(".kn-ek").onclick = function () { g.click(); }; g.onchange = function () { var f = g.files[0]; if (!f) return; if (f.type.indexOf("image/")) { toast(t18("pickImage")); return; } shrink(f).then(function (x) { return fotoIs("put", FK(r), x).then(function () { ciz(x); }); }).catch(function () { toast(T("Fotoğraf kaydedilemedi", "Couldn't save the photo")); }); }; }
    }
    ciz(null); try { fotoIs("get", FK(r)).then(function (b) { if (b && fo.isConnected) ciz(b); }).catch(function () {}); } catch (e) {}
  }
  function t18(k) { return t(k); }

  /* ---------- tarif sayfası ---------- */
  var ilk = null;
  function ciz(r) {
    var git = state.tab; state.tab = "ing";
    var sh = $("sheet"), bd = $("sheetBody"), rz = renk(r), yeni = ilk !== r.key || !sh.classList.contains("open"), eski = bd.scrollTop;
    sh.style.setProperty("--c", col(r.country)); sh.style.setProperty("--rz", rz);
    $("sheetFav").setAttribute("aria-pressed", favs.has(r.key));
    var ck = checks[r.key] || [], done = ck.length, total = r.ing.length;
    var yt = r.ytUrl || "https://www.youtube.com/results?search_query=" + encodeURIComponent(L(r, "yt"));
    var ST = adimlar(r), hik = L(r, "story"), oz = [];
    if (r.time) oz.push([T("Süre", "Time"), L(r, "time")]);
    if (r.serves && r.serves !== "—") oz.push([T("Porsiyon", "Serves"), L(r, "serves")]);
    if (r.level) oz.push([T("Zorluk", "Level"), LV(r.level)]);
    if (r.kcal) oz.push([T("Kalori", "Calories"), "≈ " + r.kcal + " kcal", KU(r)]);
    var ok = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'.replace("2.200", "2.2");
    var et = !yeni && bd.querySelector(".rt-tabak");
    bd.innerHTML =
      '<section class="rt-ust"><div class="rt-ic"><div class="rt-yazi">' +
        '<div class="d-country">' + FL(r.country) + " " + esc(t("cuisine", r.country)) + "</div>" +
        '<h2 id="dTitle"' + (L(r, "title").length > 22 ? ' class="u"' : "") + ">" + esc(L(r, "title")) + "</h2>" +
        '<p class="d-desc">' + esc(L(r, "desc")) + "</p>" +
        '<div class="tp-ozet" id="puanOzet"></div>' +
        '<dl class="rt-oz">' + oz.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + (x[2] ? " <small>" + esc(x[2]) + "</small>" : "") + "</dd></div>"; }).join("") + "</dl>" +
        '<div class="actions"><button class="rt-bas" id="startCook" type="button"><span>' + T("Pişirmeye başla", "Start cooking") + "</span><i>" + ok + "</i></button>" +
        '<a class="btn yt" href="' + yt + '" target="_blank" rel="noopener">' + T("Videosunu izle", "Watch a video") + "</a>" +
        (typeof aiSample !== "undefined" && aiSample ? '<button class="btn" id="sheetAsk" type="button">' + T("Şef'e sor", "Ask the Chef") + "</button>" : "") + "</div>" +
      '</div><div class="rt-tabak cover' + (yeni ? " gir" : "") + '">' + tabak(r) + "</div></div></section>" +
      '<nav class="rt-nav"><div class="rt-ic"><a href="#rt-ing" data-g="ing">' + T("Malzemeler", "Ingredients") + '</a><a href="#rt-steps" data-g="steps">' + T("Yapılışı", "Method") + "</a>" + (hik ? '<a href="#rt-story" data-g="story">' + T("Hikâyesi", "Story") + "</a>" : "") + '<a href="#rt-where" data-g="where">' + T("Nerede yenir?", "Where to eat") + '</a><a href="#rt-diet" data-g="diet">' + T("Diyet ve alerji", "Diet and allergies") + '</a><a href="#tpYorum" data-g="yorum">' + T("Yorumlar", "Reviews") + '</a><button type="button" class="rt-bas2">' + T("Pişirmeye başla", "Start cooking") + "</button></div></nav>" +
      '<div class="rt-ic rt-govde"><section class="rt-mal" id="rt-ing"><h3>' + T("Malzemeler", "Ingredients") + "</h3>" +
        '<ul class="ing">' + L(r, "ing").map(function (x, i) { var b = (L(r, "bolum") || {})[i]; return "<li" + (b ? ' data-b="' + esc(b) + '"' : "") + '><label><input type="checkbox" data-i="' + i + '" ' + (ck.includes(i) ? "checked" : "") + "><span>" + mal(x) + "</span></label></li>"; }).join("") + "</ul>" +
        '<div class="progress"><span>' + t("ready", done, total) + '</span><button class="link-btn" id="clearChecks" type="button"' + (done ? "" : " hidden") + ">" + t("clearChecks") + "</button></div></section>" +
      '<section class="rt-yap" id="rt-steps"><h3>' + T("Yapılışı", "Method") + "</h3>" + ingNot(r) +
        (ST.length ? '<ol class="steps">' + ST.map(function (s, i) { var z = sureler(s); return '<li><span class="num">' + (i + 1) + "</span><div><span>" + esc(s) + "</span>" + (z.length ? '<div class="rt-sure">' + z.map(function (d) { return '<button type="button" data-d="' + d + '" data-a="' + i + '">' + (window.IK ? IK("timer") : "") + sureYaz(d) + "</button>"; }).join("") + "</div>" : "") + "</div></li>"; }).join("") + "</ol>" : '<p class="rt-bek">' + T("Yapılışı yükleniyor…", "Loading the method…") + "</p>") +
        (L(r, "tip") ? '<div class="tip"><div><b>' + t("tip") + "</b> " + esc(L(r, "tip")) + "</div></div>" : "") + "</section></div>" +
      (hik ? '<section class="rt-hik" id="rt-story"><div class="rt-ic">' + (thumbUrl(r) ? '<figure><img src="' + thumbUrl(r) + '" alt="" loading="lazy" decoding="async"></figure>' : "") + "<div><h3>" + (r.legend ? T("Tarihî hikâyesi", "Its history") : T("Hikâyesi", "The story")) + '</h3><div class="story"><p>' + esc(hik) + "</p>" + wbCredit(r) + "</div></div></div></section>" : '<div class="rt-ic">' + wbCredit(r) + "</div>") +
      '<div class="rt-ic rt-ac"><details id="rt-where"><summary>' + T("Nerede yenir?", "Where to eat") + '</summary><div class="rt-acic">' + whereHTML(r) + '</div></details><details id="rt-diet"><summary>' + T("Diyet ve alerji", "Diet and allergies") + '</summary><div class="rt-acic">' + dietHTML(r) + (r.kcal ? '<p class="kcal-note">' + t("kcalNote") + "</p>" : "") + "</div></details></div>" +
      '<div class="rt-ic rt-son"><section class="rt-sen"><h3>' + T("Senin mutfağından", "From your kitchen") + "</h3>" + kisisel(r) + '</section><section class="tp-yorumlar" id="tpYorum" aria-label="' + T("Yorumlar", "Reviews") + '"></section></div>';
    if (et) { var ye = bd.querySelector(".rt-tabak"); ye.parentNode.replaceChild(et, ye); }
    /* bağlantılar */
    $("startCook").onclick = bd.querySelector(".rt-bas2").onclick = function () { openCook(); };
    bd.querySelectorAll(".rt-nav a").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); gitBolum(a.dataset.g, true); }; });
    bd.querySelectorAll(".rt-sure button").forEach(function (b) { b.onclick = function () { addTimer(+b.dataset.d, L(r, "title") + " · " + T("Adım", "Step") + " " + (+b.dataset.a + 1)); toast(sureYaz(+b.dataset.d) + " " + T("sayaç başladı", "timer started")); }; });
    bd.querySelectorAll("ul.ing input").forEach(function (inp) { inp.onchange = function () {
      var set = new Set(checks[r.key] || []), i = +inp.dataset.i; inp.checked ? set.add(i) : set.delete(i); checks[r.key] = Array.from(set); store.set(K("bm-checks"), checks);
      var d = checks[r.key].length; bd.querySelector(".progress span").textContent = t("ready", d, total); $("clearChecks").hidden = !d; if (d === total) toast(t("allReady"));
    }; });
    $("clearChecks").onclick = function () { checks[r.key] = []; store.set(K("bm-checks"), checks); renderSheet(); };
    var sa = $("sheetAsk"); if (sa) sa.onclick = function () { openAi(); };
    var md = $("markDone"); if (md) md.onclick = function () { markDone(r.key); };
    kisiselBagla(bd, r); gozle(bd, r);
    if (window.Topluluk) Topluluk.sheet(r);
    if (typeof aiRenderSugs === "function" && !$("aiPanel").hidden) aiRenderSugs();
    if (yeni) { ilk = r.key; bd.scrollTop = 0; } else bd.scrollTop = eski;
    if (git && git !== "ing") setTimeout(function () { gitBolum(git, false); }, 60);
  }
  function gitBolum(g, yumusak) {
    var bd = $("sheetBody"), h = $(g === "yorum" ? "tpYorum" : "rt-" + g); if (!h) return; if (h.tagName === "DETAILS") h.open = true;
    var z = parseFloat(getComputedStyle(D.body).zoom) || 1, y = (h.getBoundingClientRect().top - bd.getBoundingClientRect().top) / z + bd.scrollTop - bd.querySelector(".rt-nav").offsetHeight - 14;
    bd.scrollTo({ top: Math.max(0, y), behavior: yumusak && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  }
  var io = null, hikSay = {};
  function gozle(bd, r) {
    if (io) io.disconnect(); if (!("IntersectionObserver" in window)) return;
    io = new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (!e.isIntersecting) return; var id = e.target.id, g = id === "tpYorum" ? "yorum" : id.replace("rt-", "");
      bd.querySelectorAll(".rt-nav a").forEach(function (a) { a.classList.toggle("on", a.dataset.g === g); });
      if (g === "story" && !hikSay[r.key]) { hikSay[r.key] = 1; if (typeof trackStory === "function") trackStory(); }
    }); }, { root: bd, rootMargin: "-25% 0px -60% 0px" });
    ["rt-ing", "rt-steps", "rt-story", "rt-where", "rt-diet", "tpYorum"].forEach(function (i) { var e = $(i); if (e) io.observe(e); });
  }

  /* ---------- pişirme modu ---------- */
  function saat(s) { s = Math.max(0, s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = function (n) { return String(n).padStart(2, "0"); }; return (h ? h + ":" : "") + p(m) + ":" + p(x); }
  var cz = 0;
  function pisir() {
    var r = bul(state.open); if (!r) return; var A = adimlar(r), n = A.length, ck = $("cook"), i = state.step;
    ck.style.setProperty("--c", col(r.country)); ck.style.setProperty("--rz", renk(r)); ck.classList.toggle("bitti", i >= n);
    $("cookTitle").innerHTML = esc(L(r, "title")) + "<small>" + (i < n ? t("stepOf", i + 1, n) : T("Tamamlandı", "Done")) + "</small>";
    $("dots").innerHTML = A.map(function (_, j) { return '<i class="' + (j < i ? "on" : j === i ? "on su" : "") + '"></i>'; }).join("");
    $("prevStep").disabled = i === 0;
    if (i >= n) return bitti(r);
    var s = A[i], z = sureler(s), m = adimMalzeme(r, s), ad = L(r, "title") + " · " + T("Adım", "Step") + " " + (i + 1);
    $("cookMain").innerHTML = '<div class="ck-ic"><div class="ck-metin"><div class="lbl">' + t("step", i + 1) + (canSpeak ? ' <button class="link-btn again" id="readAgain" type="button">' + t("readAgain") + "</button>" : "") + '</div><p class="' + (s.length > 260 ? "cu" : s.length > 130 ? "u" : "") + '">' + esc(s) + "</p>" +
      (z.length ? '<div class="ck-sure">' + z.map(function (d, k) { var et = z.length > 1 ? ad + " (" + sureYaz(d) + ")" : ad; return '<div class="ck-sz" data-et="' + esc(et) + '" data-d="' + d + '"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="d" cx="50" cy="50" r="46" pathLength="100"/></svg><span class="clock"' + (k ? "" : ' id="clock"') + ">" + saat(d * 60) + '</span><button type="button" class="ck-b"' + (k ? "" : ' id="tBtn"') + "><span></span></button><button type=\"button\" class=\"ck-r\"" + (k ? "" : ' id="tReset"') + ">" + t("reset") + "</button></div>"; }).join("") + "</div>" : "") +
      '</div><aside class="ck-yan">' + (m.length ? "<h3>" + T("Bu adımda", "In this step") + "</h3><ul>" + m.map(function (x) { return "<li>" + mal(x) + "</li>"; }).join("") + "</ul>" : "") + '<div class="ck-dig"></div></aside></div>';
    var ra = $("readAgain"); if (ra) ra.onclick = function () { if (!voiceOn) { voiceOn = true; store.set("bm-voice", true); updateVoiceBtn(); } speak(currentStepText()); };
    updateVoiceBtn(); speak(currentStepText());
    $("nextStep").textContent = i === n - 1 ? t("finish") : t("next"); $("prevStep").textContent = T("Önceki adım", "Previous step");
    sayacBagla();
  }
  function sayacBagla() {
    var S = window.Sayac, main = $("cookMain"); if (!S) return;
    main.querySelectorAll(".ck-sz").forEach(function (q) {
      var et = q.dataset.et, d = +q.dataset.d;
      q.querySelector(".ck-b").onclick = function () { S.degistir(et, d); guncel(); }; q.querySelector(".ck-r").onclick = function () { S.sil(et); guncel(); };
    });
    clearInterval(cz); cz = setInterval(guncel, 300); guncel();
  }
  function guncel() {
    var S = window.Sayac, main = $("cookMain"); if (!S || !$("cook").classList.contains("open")) { clearInterval(cz); return; }
    var bu = [];
    main.querySelectorAll(".ck-sz").forEach(function (q) {
      var et = q.dataset.et, d = +q.dataset.d * 60, x = S.bul(et), k = x ? (x.done ? 0 : S.kalan(x)) : d; bu.push(et);
      q.querySelector(".clock").textContent = saat(k); q.querySelector(".d").style.strokeDashoffset = 100 - (x ? (1 - k / x.dur) * 100 : 0);
      q.querySelector(".ck-b span").textContent = !x ? t("timerStart") : x.done ? t("restart") : x.paused ? t("resume") : t("pause"); q.querySelector(".ck-r").hidden = !x; q.classList.toggle("ac", !!x && !x.paused && !x.done); q.classList.toggle("bt", !!x && x.done);
    });
    var o = S.liste().filter(function (x) { return !x.ack && bu.indexOf(x.label) < 0; }), dg = main.querySelector(".ck-dig"); if (!dg) return;
    var im = o.map(function (x) { return x.id; }).join(); if (dg.dataset.im !== im) { dg.dataset.im = im; dg.innerHTML = o.length ? "<h3>" + T("Çalışan sayaçlar", "Running timers") + "</h3>" + o.map(function (x) { return '<button type="button" data-id="' + x.id + '"><span>' + esc(x.label || T("Zamanlayıcı", "Timer")) + "</span><b></b></button>"; }).join("") : ""; dg.querySelectorAll("button").forEach(function (b) { b.onclick = function () { $("tmChip").click(); }; }); }
    o.forEach(function (x) { var b = dg.querySelector('[data-id="' + x.id + '"] b'); if (b) b.textContent = x.done ? T("Bitti", "Done") : saat(S.kalan(x)); });
  }
  function bitti(r) {
    clearInterval(cz); stopSpeak();
    $("cookMain").innerHTML = '<div class="ck-son"><div class="rt-tabak gir">' + tabak(r) + '</div><div><h2>' + T("Afiyet olsun!", "Enjoy your meal!") + "</h2><p>" + esc(T(L(r, "title") + " hazır. Nasıl oldu?", L(r, "title") + " is ready. How did it turn out?")) + "</p>" + kisisel(r, true) + "</div></div>";
    kisiselBagla($("cookMain"), r); updateVoiceBtn();
    $("nextStep").textContent = T("Pişirdim, kaydet", "I cooked it, save"); $("prevStep").textContent = T("Son adıma dön", "Back to last step");
    if (voiceOn) setTimeout(function () { speak(t("enjoyVoice")); }, 200);
  }
  function ileri() {
    var r = bul(state.open); if (!r) return; var n = r.steps.length;
    if (state.step < n) { state.step++; renderCook(); return; }
    var ta = $("bitNot"); if (ta) { var no = getNotes(), v = ta.value.trim(); if (v) no[r.key] = ta.value; else delete no[r.key]; store.set(K("bm-notes"), no); }
    closeCook(); markDone(r.key);
  }
  return { ciz: ciz, pisir: pisir, ileri: ileri, renk: renk, tabak: tabak, mal: mal, sureler: sureler, git: gitBolum };
})();
