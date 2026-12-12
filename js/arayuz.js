/* Dünya Mutfağı – arayüz katmanı
   1. tarif detayında sabit "Pişirme modunu başlat" çubuğu ve sıkı özet kutuları
   3. pişirme modu: ekran açık kalır, sesli komut, kaydırarak adım değiştirme, daha büyük sayaç
   4. ana sayfa: arama en üstte, "Günün önerisi"
   6. kartlarda rozetler (Hızlı, Çok beğenilen, Yeni)
   7. dokunsal geri bildirim (titreşim)
   8. giriş yapanlar için "Son baktıkların" ve "Favorilerin"
   Hepsi var olan işlevlere eklenir; hata olursa sayfa eskisi gibi çalışmaya devam eder. */
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  function $(id) { return D.getElementById(id); }
  function safe(fn) { try { return fn(); } catch (e) { if (window.dmHata) { try { window.dmHata("arayuz: " + (e && e.message), "arayuz") } catch (x) {} } } }
  function en() { try { return LANG === "en"; } catch (e) { return false; } }
  function T(tr, e) { return en() ? e : tr; }
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- CSS ---------- */
  var css = [
    /* 1. detay */
    ".sheet #startCook{display:none}",
    ".d-bar{display:flex;gap:10px;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));background:var(--bg);border-top:1px solid var(--line)}",
    ".d-bar .btn{flex:1;justify-content:center;height:54px;font-size:17px}",
    "body.is-guest #dBarStart{opacity:.5}",
    ".sheet-scroll{padding-bottom:20px!important}",
    ".stats{gap:8px}",
    "@media (max-width:760px){.stats{grid-template-columns:repeat(2,1fr)}.stat{padding:9px 12px}.stat small{font-size:12px}.stat b{font-size:16px}.stat .kcal-u{display:none}.cover{height:250px}.d-inner{padding:20px 18px 0}.d-inner h2{font-size:clamp(28px,8vw,36px)}.d-desc{font-size:16px;margin-bottom:14px}}",
    /* 3. pişirme modu */
    ".cook-main p{font-size:clamp(28px,6.4vw,50px)!important;line-height:1.28!important}",
    ".timer .clock{font-size:clamp(56px,17vw,96px)!important}",
    ".cook-nav .btn{height:64px!important;font-size:18px!important}",
    ".cook-mic{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-weight:700;font-size:14px;cursor:pointer}",
    ".cook-mic[aria-pressed=\"true\"]{background:var(--accent,#B2361B);color:var(--on-accent,#fff);border-color:transparent}",
    "@media (max-width:640px){.cook-mic span{display:none}.cook-mic{padding:0 12px;width:44px;justify-content:center}}",
    ".cook-hint{max-width:900px;width:100%;margin:6px auto 0;color:var(--muted);font-size:13.5px;min-height:20px}",
    /* 4. günün önerisi */
    ".dm-gun{margin:18px 0 6px}",
    ".dm-gun-in{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);border:1px solid var(--line);background:var(--surface);overflow:hidden;cursor:pointer;border-radius:var(--r-lg,12px)}",
    ".dm-gun-img{position:relative;min-height:190px;background:var(--surface-2)}",
    ".dm-gun-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}",
    ".dm-gun-img .em{position:absolute;inset:0;display:grid;place-items:center;font-size:72px}",
    ".dm-gun-tx{padding:16px 18px;display:flex;flex-direction:column;gap:6px;justify-content:center;min-width:0}",
    ".dm-gun-tx small{color:var(--accent,var(--c));font-weight:800;font-size:13px}",
    ".dm-gun-tx h3{font-family:var(--display);font-weight:700;font-size:clamp(21px,5.4vw,28px);line-height:1.12;margin:0;letter-spacing:-.015em}",
    ".dm-gun-tx p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
    ".dm-gun-tx .m{color:var(--muted);font-size:13px;font-weight:600}",
    ".dm-gun-tx .btn{align-self:flex-start;margin-top:6px;height:42px}",
    "@media (max-width:640px){.dm-gun-in{grid-template-columns:1fr}.dm-gun-img{min-height:170px}}",
    /* 8. kişisel satırlar */
    ".dm-kisisel{margin:14px 0 4px}",
    ".dm-kisisel[hidden]{display:none}",
    ".dm-kisisel h3{font-family:var(--display);font-size:19px;margin:12px 0 8px}",
    ".dm-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;padding:2px 2px 8px;-webkit-overflow-scrolling:touch;scrollbar-width:none}",
    ".dm-row::-webkit-scrollbar{display:none}",
    ".dm-mini{flex:0 0 auto;width:150px;scroll-snap-align:start;text-align:left;border:1px solid var(--line);background:var(--surface);border-radius:var(--r-md,10px);overflow:hidden;padding:0;cursor:pointer;color:var(--ink);font:inherit}",
    ".dm-mini .i{display:block;position:relative;height:92px;background:var(--surface-2)}",
    ".dm-mini .i img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}",
    ".dm-mini .i .em{position:absolute;inset:0;display:grid;place-items:center;font-size:40px}",
    ".dm-mini b{display:block;padding:8px 10px 10px;font-size:13.5px;line-height:1.25;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
    /* 6. rozetler */
    ".dm-rz{display:flex;gap:6px;flex-wrap:wrap}",
    ".dm-rz span{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);white-space:nowrap}",
    ".dm-rz .q{border-color:color-mix(in srgb,#2e9d57 55%,var(--line))}",
    ".dm-rz .t{border-color:color-mix(in srgb,#e0a100 60%,var(--line))}",
    ".dm-rz .n{border-color:color-mix(in srgb,var(--accent,#B2361B) 60%,var(--line))}"
  ].join("\n");
  var st = D.createElement("style"); st.id = "dm-arayuz"; st.textContent = css; D.head.appendChild(st);

  /* ---------- 7. titreşim ---------- */
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  D.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest) return;
    var f = t.closest(".fav,#sheetFav");
    if (f) { setTimeout(function () { var k = f.getAttribute("data-fav"); var n = k ? D.querySelector('.fav[data-fav="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]') : $("sheetFav"); if (n && n.getAttribute("aria-pressed") === "true") buzz(14); }, 60); return; }
    if (t.closest("#nextStep,#prevStep,.tp-sec button")) buzz(10);
  }, true);
  D.addEventListener("change", function (e) { if (e.target.matches && e.target.matches(".ing input")) buzz(8); }, true);

  /* ---------- 1. sabit başlat çubuğu ---------- */
  function bar() {
    var sh = $("sheet"); if (!sh) return;
    var b = $("dBar");
    if (!b) {
      b = D.createElement("div"); b.className = "d-bar"; b.id = "dBar";
      b.innerHTML = '<button type="button" class="btn primary" id="dBarStart"></button>';
      var sc = sh.querySelector(".sheet-scroll"); if (sc && sc.nextSibling) sh.insertBefore(b, sc.nextSibling); else sh.appendChild(b);
      $("dBarStart").onclick = function () { safe(function () { openCook(); }); };
    }
    safe(function () { $("dBarStart").innerHTML = (typeof ICON_PLAY !== "undefined" ? ICON_PLAY : "▶") + t("startCook"); });
  }
  function onSheet() {
    var sh = $("sheet"); if (!sh) return;
    bar();
    new MutationObserver(function () {
      if (sh.classList.contains("open")) { bar(); safe(function () { sonEkle(state.open); }); }
      else safe(personal);
    }).observe(sh, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- 3. pişirme modu ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, listening = false, wl = null;
  function cookOpen() { var c = $("cook"); return !!(c && c.classList.contains("open")); }
  function click(id) { var b = $(id); if (b && !b.disabled) b.click(); }
  function hint(msg) { var h = $("cookHint"); if (h) h.textContent = msg || ""; }
  function command(txt) {
    var s = txt.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim();
    if (!s || s.split(" ").length > 3) return;
    function has(list) { return list.some(function (w) { return s === w || s.indexOf(w + " ") === 0 || s.indexOf(" " + w) > -1 && s.split(" ").length <= 2; }); }
    if (has(["sonraki", "ileri", "devam", "next", "continue"])) { click("nextStep"); hint("✓ " + T("Sonraki adım", "Next step")); }
    else if (has(["önceki", "geri", "back", "previous"])) { click("prevStep"); hint("✓ " + T("Önceki adım", "Previous step")); }
    else if (has(["tekrar", "oku", "repeat", "again"])) { click("readAgain"); hint("✓ " + T("Tekrar okunuyor", "Reading again")); }
    else if (has(["başlat", "sayaç", "zamanlayıcı", "start", "timer", "durdur", "dur", "pause", "stop"])) { click("tBtn"); hint("✓ " + T("Sayaç", "Timer")); }
    else if (has(["kapat", "çık", "bitir", "close", "exit"])) { click("closeCook"); }
  }
  function startRec() {
    if (!SR || rec) return;
    try {
      rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.lang = en() ? "en-US" : "tr-TR";
      rec.onresult = function (ev) { for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) command(ev.results[i][0].transcript || ""); };
      rec.onerror = function (ev) {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") { stopRec(); hint(T("Mikrofon izni verilmedi.", "Microphone permission was denied.")); }
      };
      rec.onend = function () { if (listening && cookOpen()) setTimeout(function () { try { rec && rec.start(); } catch (e) {} }, 300); };
      listening = true; rec.start();
      hint("🎙️ " + T("Dinliyorum: “sonraki”, “geri”, “tekrar”, “başlat”, “kapat”", "Listening: “next”, “back”, “repeat”, “start”, “close”"));
    } catch (e) { rec = null; listening = false; hint(T("Sesli komut bu tarayıcıda çalışmıyor.", "Voice commands don't work in this browser.")); }
    var m = $("cookMic"); if (m) m.setAttribute("aria-pressed", listening ? "true" : "false");
  }
  function stopRec() {
    listening = false;
    try { rec && rec.stop(); } catch (e) {} rec = null;
    var m = $("cookMic"); if (m) m.setAttribute("aria-pressed", "false"); hint("");
  }
  async function lock() { try { if ("wakeLock" in navigator && !wl) { wl = await navigator.wakeLock.request("screen"); wl.addEventListener("release", function () { wl = null; }); } } catch (e) { wl = null; } }
  function unlock() { try { wl && wl.release(); } catch (e) {} wl = null; }
  function cook() {
    var c = $("cook"); if (!c) return;
    var top = c.querySelector(".cook-top");
    if (SR && top && !$("cookMic")) {
      var mic = D.createElement("button"); mic.type = "button"; mic.className = "cook-mic"; mic.id = "cookMic"; mic.setAttribute("aria-pressed", "false");
      mic.innerHTML = "🎙️ <span></span>"; mic.setAttribute("aria-label", T("Sesli komut", "Voice commands"));
      mic.onclick = function () { listening ? stopRec() : startRec(); };
      var vb = $("voiceBtn"); if (vb) top.insertBefore(mic, vb); else top.appendChild(mic);
    }
    if (!$("cookHint")) { var h = D.createElement("div"); h.id = "cookHint"; h.className = "cook-hint"; h.setAttribute("aria-live", "polite"); var dots = $("dots"); if (dots) dots.parentNode.insertBefore(h, dots); }
    function label() { var m = $("cookMic"); if (m) { m.lastChild.textContent = T("Sesli komut", "Voice commands"); m.setAttribute("aria-label", T("Sesli komut", "Voice commands")); } }
    label();
    new MutationObserver(function () {
      if (cookOpen()) { lock(); label(); } else { unlock(); stopRec(); }
    }).observe(c, { attributes: true, attributeFilter: ["class"] });
    D.addEventListener("visibilitychange", function () { if (D.visibilityState === "visible" && cookOpen()) lock(); });
    /* kaydırarak adım değiştir */
    var sx = 0, sy = 0, main = $("cookMain");
    if (main) {
      main.addEventListener("touchstart", function (e) { var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
      main.addEventListener("touchend", function (e) {
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) > 70 && Math.abs(dy) < 45) click(dx < 0 ? "nextStep" : "prevStep");
      }, { passive: true });
    }
  }

  /* ---------- yardımcılar: tarif verisi ---------- */
  function recs() { try { return RECIPES; } catch (e) { return []; } }
  function find(key) { var a = recs(); for (var i = 0; i < a.length; i++) if (a[i].key === key) return a[i]; return null; }
  function img(r) {
    var u = null; try { u = thumbUrl(r); } catch (e) {}
    if (u) { try { return '<img src="' + (typeof cardImg === "function" ? cardImg(u) : u) + '" alt="" loading="lazy" decoding="async">'; } catch (e) { return '<img src="' + u + '" alt="" loading="lazy">'; } }
    return '<span class="em">' + (r.emoji || "🍽️") + "</span>";
  }
  function title(r) { try { return L(r, "title"); } catch (e) { return r.title; } }
  function esc2(s) { try { return esc(s); } catch (e) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); } }

  /* ---------- 4. günün önerisi ---------- */
  function gunun() {
    var a = recs().filter(function (r) { return r.src !== "wb" && r.src !== "uye"; }); if (!a.length) return null;
    var d = new Date(); var day = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return a[day % a.length];
  }
  function renderGun() {
    var s = $("dmGun"); if (!s) return;
    var r = gunun(); if (!r) { s.hidden = true; return; }
    var kc = r.kcal ? " · 🔥 " + r.kcal + " kcal" : "";
    var tm = ""; try { tm = L(r, "time"); } catch (e) {}
    var lv = ""; try { lv = LV(r.level); } catch (e) {}
    s.hidden = false;
    s.innerHTML = '<div class="dm-gun-in" role="button" tabindex="0"><div class="dm-gun-img">' + img(r) + '</div><div class="dm-gun-tx"><small>🍽️ ' + T("Günün önerisi", "Today's pick") + "</small><h3>" + esc2(title(r)) + "</h3><p>" + esc2((function () { try { return L(r, "desc"); } catch (e) { return r.desc || ""; } })()) + '</p><span class="m">' + esc2(tm) + (lv ? " · " + esc2(lv) : "") + kc + '</span><button type="button" class="btn primary">' + T("Tarifi aç", "Open recipe") + "</button></div></div>";
    var box = s.firstChild, go = function () { safe(function () { openSheet(r.key); }); };
    box.onclick = go; box.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
  }
  function layout() {
    var hero = D.querySelector(".hero"), bs = $("bigSearch"); if (!hero || !bs) return;
    hero.parentNode.insertBefore(bs, hero); /* arama en üstte */
    var gun = D.createElement("section"); gun.className = "dm-gun"; gun.id = "dmGun"; gun.setAttribute("aria-label", "Günün önerisi"); gun.hidden = true;
    var kis = D.createElement("section"); kis.className = "dm-kisisel"; kis.id = "dmKisisel"; kis.hidden = true;
    bs.parentNode.insertBefore(gun, bs.nextSibling);
    bs.parentNode.insertBefore(kis, gun.nextSibling);
    renderGun();
  }

  /* ---------- 8. son baktıkların / favorilerin ---------- */
  function recentKey() { try { return K("dm-son"); } catch (e) { return "dm-son"; } }
  function recent() { try { var v = store.get(recentKey(), []); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function sonEkle(key) {
    if (!key) return;
    var a = recent().filter(function (k) { return k !== key; }); a.unshift(key);
    try { store.set(recentKey(), a.slice(0, 12)); } catch (e) {}
  }
  function row(h, keys) {
    var items = keys.map(find).filter(Boolean).slice(0, 12);
    if (!items.length) return "";
    return "<h3>" + h + '</h3><div class="dm-row">' + items.map(function (r) { return '<button type="button" class="dm-mini" data-k="' + esc2(r.key) + '"><span class="i">' + img(r) + "</span><b>" + esc2(title(r)) + "</b></button>"; }).join("") + "</div>";
  }
  var lastP = "";
  function personal() {
    var s = $("dmKisisel"); if (!s) return;
    var on = false; try { on = !!PROFILE; } catch (e) {}
    if (!on) { s.hidden = true; s.innerHTML = ""; lastP = ""; return; }
    var fav = []; try { fav = Array.from(favs); } catch (e) {}
    var cur = ""; try { cur = state.open; } catch (e) {}
    var son = recent().filter(function (k) { return k !== cur; });
    var html = row("🕘 " + T("Son baktıkların", "Recently viewed"), son) + row("❤️ " + T("Favorilerin", "Your favourites"), fav.reverse());
    if (!html) { s.hidden = true; s.innerHTML = ""; lastP = ""; return; }
    if (html === lastP && !s.hidden) return; lastP = html;
    s.hidden = false; s.innerHTML = html;
    s.querySelectorAll(".dm-mini").forEach(function (b) { b.onclick = function () { safe(function () { openSheet(b.dataset.k); }); }; });
  }

  /* ---------- 6. kart rozetleri ---------- */
  function mins(r) {
    if (typeof r.mins === "number") return r.mins;
    var t = String(r.time || "").toLowerCase();
    if (!t || /gece|overnight|bekle|soak|ferment|marin|rest/.test(t)) return null;
    var tot = 0, ok = false, h = t.match(/(\d+(?:[.,]\d+)?)\s*(saat|sa\b|hours?|hrs?|h\b)/), m = t.match(/(\d+)\s*(dk|dakika|min|minutes?|m\b)/);
    if (h) { tot += parseFloat(h[1].replace(",", ".")) * 60; ok = true; }
    if (m) { tot += +m[1]; ok = true; }
    return ok ? tot : null;
  }
  function rozetler(r) {
    var out = [];
    var p = null; try { p = window.Topluluk && Topluluk._PUAN && Topluluk._PUAN.get(r.key); } catch (e) {}
    if (p && p.n >= 3 && p.o >= 4.5) out.push('<span class="t">⭐ ' + T("Çok beğenilen", "Top rated") + "</span>");
    if (r.src === "uye" && r.uyeTarih && Date.now() - new Date(r.uyeTarih).getTime() < 7 * 864e5) out.push('<span class="n">🆕 ' + T("Yeni", "New") + "</span>");
    var m = mins(r);
    if (m !== null && m > 0 && m <= 30) out.push('<span class="q">⚡ ' + T("30 dk altı", "Under 30 min") + "</span>");
    return out.slice(0, 2).join("");
  }
  var map = null, mapN = -1;
  function addBadges() {
    var g = $("grid"); if (!g) return;
    var a = recs(); if (!map || mapN !== a.length) { map = new Map(); a.forEach(function (r) { map.set(r.key, r); }); mapN = a.length; }
    g.querySelectorAll(".card:not([data-rz])").forEach(function (c) {
      c.setAttribute("data-rz", "1");
      var r = map.get(c.dataset.key); if (!r) return;
      var h = rozetler(r); if (!h) return;
      var host = c.querySelector(".body"), h3 = host && host.querySelector("h3"); if (!host || !h3) return;
      var d = D.createElement("div"); d.className = "dm-rz"; d.innerHTML = h; host.insertBefore(d, h3);
    });
  }
  if (typeof window.renderGrid === "function") {
    var oG = window.renderGrid;
    window.renderGrid = function () { var r = oG.apply(this, arguments); safe(addBadges); return r; };
  }

  /* ---------- başlat ---------- */
  function boot() {
    safe(layout); safe(onSheet); safe(cook); safe(personal); safe(addBadges);
    /* favori sayısı veya profil değişince kişisel satırı yenile */
    var fc = $("favCount"); if (fc) new MutationObserver(function () { safe(personal); }).observe(fc, { childList: true, characterData: true, subtree: true });
    new MutationObserver(function () { safe(personal); }).observe(D.body, { attributes: true, attributeFilter: ["class"] });
    /* dil değişince yeniden yaz */
    new MutationObserver(function () { safe(renderGun); safe(personal); safe(bar); var m = $("cookMic"); if (m) m.lastChild.textContent = T("Sesli komut", "Voice commands"); }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot); else boot();
})();
