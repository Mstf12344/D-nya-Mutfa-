/* Dünya Mutfağı – tek çizgi simge takımı.
   Menüler, pencereler ve düğmelerdeki emojileri aynı kalınlıkta çizgi simgelere çevirir.
   Tarif metinlerine, yorumlara, sohbet mesajlarına ve profil resimlerine dokunmaz. */
(function () {
  "use strict";
  var D = document;
  var P = {
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    pencil: '<path d="M4 20h4L19.5 8.5l-4-4L4 16v4Z"/><path d="m13 7 4 4"/>',
    heart: '<path d="M12 20s-7.3-4.5-8.9-9.1C2 7.6 4.2 4.5 7.6 4.5c1.9 0 3.4 1 4.4 2.4 1-1.4 2.5-2.4 4.4-2.4 3.4 0 5.6 3.1 4.5 6.4C19.3 15.5 12 20 12 20Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 2.6 3.2 15.4 0 18M12 3c-3.2 2.6-3.2 15.4 0 18"/>',
    theme: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/>',
    text: '<path d="M3.5 19 8.5 6l5 13M5.3 14.5h6.4M14.5 19l3-8 3 8M15.6 16.3h3.9"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
    basket: '<path d="M4 10h16l-1.7 9.2a1 1 0 0 1-1 .8H6.7a1 1 0 0 1-1-.8L4 10Z"/><path d="m8.5 10 2-5M15.5 10l-2-5M10 13.5v3M14 13.5v3"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10.5" r="3.5"/><path d="M8.5 10.5h7M12 7c1.3 1.2 1.3 5.8 0 7M9.5 17.5h5"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 3h5"/>',
    scale: '<path d="M12 4v16M7.5 20h9M5 7h14M5 7l-2.7 6a2.9 2.9 0 0 0 5.4 0L5 7ZM19 7l-2.7 6a2.9 2.9 0 0 0 5.4 0L19 7Z"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.7M12 16.8v.1"/>',
    leaf: '<path d="M6 18c-1.5-8 4-13 14-13 0 10-5 15-14 13Z"/><path d="M4 20.5c2.5-5 5.5-8 10-10"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    speak: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M17 7a4.5 4.5 0 0 1 0 6M19.5 4.5a8 8 0 0 1 0 11"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 10 4 4M21 10l-4 4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v6.5h14V13"/>',
    copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 5.5a1.5 1.5 0 0 0-1.5-1.5H5.5A1.5 1.5 0 0 0 4 5.5V14a1.5 1.5 0 0 0 1.5 1.5"/>',
    trash: '<path d="M4 6.5h16M9 6.5V4h6v2.5M6.5 6.5l.8 13.5h9.4l.8-13.5M10 10.5v6M14 10.5v6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2ZM10 21h4"/>',
    camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4V8Z"/><circle cx="12" cy="13" r="3.3"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5v.1M15.5 8.5v.1M12 12v.1M8.5 15.5v.1M15.5 15.5v.1" stroke-width="2.2"/>',
    star: '<path d="m12 4 2.5 5.2 5.7.8-4.1 4 1 5.7L12 17l-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 4Z"/>',
    flame: '<path d="M12 3c.5 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.2 1-3.7 2.3-4.8 0 2 .7 3 1.9 3.3C12 9.5 10.5 6.5 12 3Z"/>',
    book: '<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v13H7a2 2 0 0 0-2 2V5.5ZM5 19a2 2 0 0 0 2 2h12v-4"/>',
    pan: '<circle cx="9.5" cy="10" r="6.5"/><circle cx="9.5" cy="10" r="2"/><path d="m14.5 14.5 6 6"/>',
    pot: '<path d="M5 10h14v6.5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V10ZM3 12h2M19 12h2M8 7.5c0-1.5 1-1.5 1-3M12 7.5c0-1.5 1-1.5 1-3M16 7.5c0-1.5 1-1.5 1-3"/>',
    salt: '<path d="M8 9h8l1 11H7L8 9ZM8.5 9a3.5 3.5 0 0 1 7 0M10.5 7.2v.1M13.5 7.2v.1"/>',
    chef: '<path d="M7 14a4 4 0 1 1 1.5-7.7A4.5 4.5 0 0 1 16 6a4 4 0 0 1 1 8"/><path d="M7 13.5V19h10v-5.5M7 16.5h10"/>',
    jar: '<path d="M8 3h8M7 6h10v2l1 2v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9l1-2V6Z"/><path d="M6 13h12"/>',
    save: '<path d="M12 4v10M8 10.5l4 4 4-4M5 16v4h14v-4"/>',
    up: '<path d="M12 15V5M8 9l4-4 4 4M5 16v4h14v-4"/>',
    exit: '<path d="M10 4H5v16h5M14.5 8l4 4-4 4M18 12H9.5"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4M8.5 14.5a6 6 0 1 1 7 0c-.5.5-.7 1.2-.7 3H9.2c0-1.8-.2-2.5-.7-3Z"/>',
    medal: '<circle cx="12" cy="14.5" r="5.5"/><path d="m9 9.5-3-6h4l2 4 2-4h4l-3 6"/>',
    spark: '<path d="M12 4c.7 4.8 2.7 7 8 8-5.3 1-7.3 3.2-8 8-.7-4.8-2.7-7-8-8 5.3-1 7.3-3.2 8-8Z"/>',
    back: '<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m5 17 4.5-4 3 2.5L16 12l4 4"/>',
    chat: '<path d="M4 5h16v11H10l-4 3.5V16H4V5Z"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    dish: '<path d="M3 15h18a9 9 0 0 1-18 0Z"/><path d="M12 6v3M8 8v2M16 8v2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6v.1M4.5 12v.1M4.5 18v.1"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    play: '<path d="M8 5v14l11-7L8 5Z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>'
  };
  window.IK = function (n, c) { return P[n] ? '<svg class="ik' + (c ? " " + c : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + "</svg>" : ""; };

  var M = { "🏠": "home", "🔍": "search", "🔎": "search", "📝": "pencil", "✏": "pencil", "✍": "pencil", "❤": "heart", "♥": "heart", "🤍": "heart", "⚙": "gear", "🌐": "globe", "🌍": "globe", "🌎": "globe", "🌏": "globe", "🎨": "theme", "🔠": "text", "🔑": "key", "🛒": "basket", "🛍": "basket", "📅": "calendar", "🗓": "calendar", "🛂": "passport", "⚖": "scale", "🧠": "quiz", "🥗": "leaf", "🌿": "leaf", "⏱": "timer", "⏲": "timer", "⏰": "bell", "🎡": "compass", "🧭": "compass", "🗣": "speak", "🔈": "mute", "🔉": "sound", "🔊": "sound", "🔇": "mute", "🎙": "mic", "🎤": "mic", "📤": "share", "🔗": "share", "📋": "copy", "🗑": "trash", "🧹": "trash", "✅": "check", "✔": "check", "🔔": "bell", "📷": "camera", "📸": "camera", "🎲": "dice", "⭐": "star", "🌟": "star", "🔥": "flame", "📖": "book", "📚": "book", "🍳": "pan", "🥘": "pot", "🍲": "pot", "🧂": "salt", "👨‍🍳": "chef", "👩‍🍳": "chef", "🧑‍🍳": "chef", "💾": "save", "⬇": "save", "📥": "save", "⬆": "up", "🚪": "exit", "🧺": "jar", "💡": "bulb", "🏅": "medal", "🏆": "medal", "🎖": "medal", "✨": "spark", "↩": "back", "📍": "pin", "🖼": "image", "💬": "chat", "🔒": "lock", "🔐": "lock", "🎉": "globe", "🆕": "spark", "🍽": "dish", "👤": "user", "❌": "x", "✖": "x", "✕": "x", "▶": "play", "⏸": "pause", "📌": "pin" };
  var RX = new RegExp("(" + Object.keys(M).sort(function (a, b) { return b.length - a.length; }).join("|") + ")\\uFE0F?", "gu");
  var KOK = "header.bar,#mnav,#msSheet,#shopSheet,#planSheet,#passSheet,#convSheet,#quizSheet,#dietSheet,#tmSheet,#micHelp,#pm,#skinPop,#aiVSet,#aiPanel,#whModal,#auth,#sheet,#cook,#tpBolum,#moodBox,#dayRecipe,#wheelCta,.dm-diyet,#tmChip,.tp-pencere,.tools,.pan";
  var DIS = "#aiLog .ai-msg,.pp-av,.pp-avpick,.user-btn,.mav,input,textarea,select,option,script,style,[data-emoji],.steps,.ing,.sheet-story,.pm-emoji,.tp-yorum,.p-chips,.pan-chips,.flag,#aiSugs .keep";
  /* küçük seçenek düğmelerinde simge yerine yalnız yazı */
  var SOK = ".rt-acic,#moodBox button,#dayRecipe button,#wheelCta,.tp-kutu h3,#dietSheet button,#vsPresets button,#whFilters button,#whSteps,.ai-welcome h3,#pmMain .pp-tabs button,#vsTry,.q-bar button", EMO = /[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu;
  function sok(root) {
    var l = root.matches && root.closest(SOK) ? [root] : Array.prototype.slice.call(root.querySelectorAll ? root.querySelectorAll(SOK) : []);
    l.forEach(function (e) { if (e.closest("[data-emoji]")) return; var w = D.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { var y = n.nodeValue.replace(EMO, ""); if (y !== n.nodeValue) n.nodeValue = y; } });
  }
  function cevir(root) {
    if (!root || (root.closest && root.closest(DIS))) return; sok(root);
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = w.nextNode())) { RX.lastIndex = 0; if (n.nodeValue && RX.test(n.nodeValue)) l.push(n); }
    l.forEach(function (n) {
      var p = n.parentElement; if (!p || p.closest(DIS)) return;
      var f = D.createDocumentFragment(), s = n.nodeValue, i = 0, m; RX.lastIndex = 0;
      while ((m = RX.exec(s))) { if (m.index > i) f.appendChild(D.createTextNode(s.slice(i, m.index))); var g = D.createElement("span"); g.className = "ikw"; g.innerHTML = IK(M[m[1]]); f.appendChild(g); i = m.index + m[0].length; }
      if (i < s.length) f.appendChild(D.createTextNode(s.slice(i).replace(/^\s+/, " "))); p.replaceChild(f, n);
    });
  }
  window.ikonla = cevir;
  var bek = new Set(), z = 0;
  function sur() { z = 0; var a = Array.from(bek); bek.clear(); a.forEach(function (e) { if (e.isConnected) cevir(e); }); }
  var mo = new MutationObserver(function (r) { r.forEach(function (x) { var e = x.target.nodeType === 3 ? x.target.parentElement : x.target; if (e) bek.add(e); }); if (!z && bek.size) z = requestAnimationFrame(sur); });
  var gorulen = new WeakSet();
  function bagla() { D.querySelectorAll(KOK).forEach(function (e) { if (gorulen.has(e)) return; gorulen.add(e); cevir(e); mo.observe(e, { childList: true, characterData: true, subtree: true }); }); }
  window.ikonBagla = bagla;
  bagla(); addEventListener("load", bagla); setTimeout(bagla, 2500);
})();
