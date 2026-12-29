#!/usr/bin/env python3
"""Dünya Mutfağı – arama motorları için statik tarif sayfaları üretir.

Kullanım (proje kökünde):
    python3 -m http.server 8777 &          # siteyi yerelde aç
    python3 tools/seo/uret.py              # tarif/, sitemap.xml, robots.txt üretilir

Tarif verisi sitenin kendisinden (index.html + veri/*.js) okunur; böylece siteye
yeni tarif eklendiğinde bu betiği yeniden çalıştırmak yeterlidir.
Alan adı değişirse aşağıdaki SITE değerini güncelleyip yeniden çalıştır.
"""
import html, json, os, re, shutil, unicodedata, datetime
from playwright.sync_api import sync_playwright

SITE = "https://dunya-mutfagi.vercel.app"
LOCAL = "http://localhost:8777/index.html"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "tarif")
TODAY = datetime.date.today().isoformat()
OLD_DATE, OLD_HTML, OLD_LASTMOD, SAME = {}, {}, {}, set()

DUMP = r"""
() => {
  const out = [];
  const cour = r => r.course || r.wbCourse || "";
  for (const r of RECIPES) {
    let img = null;
    try { img = thumbUrl(r); } catch (e) {}
    if (img && img.startsWith("data:")) img = null;
    const wb = r.src === "wb" ? {url: r.wb && r.wb.url, img: r.wb && r.wb.img, drawn: r.wb && r.wb.drawn} : null;
    const X = r.src === "wb" ? r.en : r; // Wikibooks sayfaları İngilizce kalır, adresleri değişmez
    out.push({key: r.key, src: r.src || "", title: X.title, desc: r.desc || "", ing: X.ing || [], steps: X.steps || [],
      tip: X.tip || "", story: r.story || "", time: r.time || "", mins: r.mins || 0, serves: r.serves || "", level: r.level || "",
      en: r.en || null, country: {id: r.country.id, tr: r.country.name, en: (EN_COUNTRY[r.country.id] || {}).name || r.country.name},
      img, photo: r.photo || null, wb, kcal: r.kcal || 0, ku: r.kcalUnit || "", kuEn: r.kcalUnitEn || "",
      course: cour(r), diet: (r.diet && r.diet.d) || []});
  }
  return out;
}
"""

TR_MAP = str.maketrans({"ç": "c", "ğ": "g", "ı": "i", "İ": "i", "ö": "o", "ş": "s", "ü": "u", "Ç": "c", "Ğ": "g", "Ö": "o", "Ş": "s", "Ü": "u", "â": "a", "î": "i", "û": "u"})


def slugify(s):
    s = s.translate(TR_MAP)
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()
    return s[:70].strip("-") or "tarif"


def e(s):
    return html.escape(str(s or ""), quote=True)


def iso_dur(m):
    try:
        m = int(m)
    except Exception:
        return None
    if m <= 0:
        return None
    h, mm = divmod(m, 60)
    return "PT" + (f"{h}H" if h else "") + (f"{mm}M" if mm else "")


COURSE_TR = {"Soup": "Çorba", "Main course": "Ana yemek", "Dessert": "Tatlı", "Salad": "Salata / meze", "Bread": "Hamur işi",
             "Beverage": "İçecek", "Side dish": "Yan yemek", "Breakfast": "Kahvaltı", "Appetizer": "Başlangıç", "Snack": "Atıştırmalık"}
LEVEL_EN = {"Kolay": "Easy", "Orta": "Medium", "Zor": "Hard"}
DIET_TR = {"veg": "Vejetaryen", "vegan": "Vegan", "gf": "Glutensiz", "df": "Sütsüz"}
DIET_EN = {"veg": "Vegetarian", "vegan": "Vegan", "gf": "Gluten-free", "df": "Dairy-free"}

# görünüm: tools/seo/s.css -> tarif/s.css (bütün sayfalar aynı dosyayı kullanır)
FONT = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
        '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">')
LOGO = '''<i><svg class="lg-mark" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="9.3" stroke-width="1.4" opacity=".6"/><circle cx="16" cy="16" r="6.4" fill="var(--lg-dot,#E8A86A)" fill-opacity=".22"/><ellipse cx="16" cy="16" rx="2.8" ry="6.4"/><path d="M9.6 16h12.8M10.6 12.8h10.8M10.6 19.2h10.8"/><path d="M2.4 5.5v4.2M4.2 5.5v4.2M6 5.5v4.2M2.4 9.7c0 1.6.8 2.5 1.8 2.5S6 11.3 6 9.7M4.2 12.2V26.5"/><path d="M28.6 26.5V5.5c-1.9 1.1-2.8 3.9-2.8 6.9 0 1.5.9 2.4 2.8 2.6"/></svg></i>'''
OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
PAL = ["#12403A", "#17335E", "#5E1B2D", "#1F4A2D", "#7A3A0C", "#0F4858", "#4A1E50", "#30401C", "#1E4569", "#6B2A16"]
MIK = re.compile(r"^\s*((?:\d+\s+\d+/\d+|\d+/\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛]|Yarım|Half)(?:\s*[–-]\s*\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔⅛]?)?(?:\s*(?:kg|g|gr|ml|l|lt|oz|lbs?|tbsp|tsp|cups?|teaspoons?|tablespoons?|su bardağı|çay bardağı|yemek kaşığı|tatlı kaşığı|çay kaşığı|adet|diş|demet|dal|dilim|tutam|paket)(?=[\s.,(]|$)\.?)?)(?=\s|$)", re.I)


def renk(cid):
    """ülkenin zemin rengi (js/tarif.js ile aynı hesap)"""
    h = 7
    for ch in cid:
        h = (h * 33 + ord(ch)) & 0xFFFFFFFF
    return PAL[h % len(PAL)]


def kucuk(u):
    """küçük boy fotoğraf"""
    u = u.replace("/960px-", "/330px-")
    return re.sub(r"(staticflickr\.com/.+)_b\.jpg$", r"\1_n.jpg", u)


BENZER = {}


def page(rec, slug):
    tr = rec["src"] != "wb"
    en = rec.get("en") or {}
    lang = "tr" if tr else "en"
    title = rec["title"]
    desc = rec["desc"] if tr else (en.get("desc") or rec["desc"])
    if not tr and not desc:
        desc = f"{rec['country']['en']} recipe"
    country = rec["country"]["tr"] if tr else rec["country"]["en"]
    ing, steps = rec["ing"], rec["steps"]
    timetxt, serves = rec["time"], rec["serves"]
    if not tr:
        timetxt = en.get("time") or timetxt
        serves = en.get("serves") or serves
    level = rec["level"] if tr else LEVEL_EN.get(rec["level"], rec["level"])
    course = (COURSE_TR.get(rec["course"], rec["course"]) if tr else rec["course"]) or ""
    url = f"{SITE}/tarif/{slug}.html"
    app = f"{SITE}/?tarif={rec['key']}&dil={lang}"
    img = rec["img"]
    if not img:  # betik çalışırken fotoğraf sunucusuna ulaşılamadıysa eski sayfadaki adresi koru
        m0 = re.search(r'<meta property="og:image" content="([^"]+)">', OLD_HTML.get(slug, ""))
        img = rec["img"] = html.unescape(m0.group(1)).replace(SITE, "") if m0 else None
    yerel = img
    if img and img.startswith("/"):
        img = SITE + img
    L = (lambda a, b: a) if tr else (lambda a, b: b)

    # JSON-LD (Google tarif kartı)
    ld = {"@context": "https://schema.org", "@type": "Recipe", "name": title, "description": desc, "inLanguage": lang,
          "url": url, "datePublished": OLD_DATE.get(slug, TODAY), "recipeCuisine": country,
          "recipeIngredient": [x for x in ing if not str(x).startswith("§")],
          "recipeInstructions": [{"@type": "HowToStep", "position": i + 1, "text": re.sub(r"<[^>]+>", "", str(s))} for i, s in enumerate(steps)],
          "author": ({"@type": "Organization", "name": "Dünya Mutfağı", "url": SITE + "/"} if tr else
                     {"@type": "Organization", "name": "Wikibooks Cookbook contributors", "url": "https://en.wikibooks.org/wiki/Cookbook"})}
    if img:
        ld["image"] = [img]
    d = iso_dur(rec["mins"])
    if d:
        ld["totalTime"] = d
    if serves and serves != "—":
        ld["recipeYield"] = serves
    if course:
        ld["recipeCategory"] = course
    if rec["kcal"]:
        ld["nutrition"] = {"@type": "NutritionInformation", "calories": f"{rec['kcal']} kcal", "servingSize": L(rec["ku"], rec["kuEn"]) or ""}
    diets = rec.get("diet") or []
    sd = {"vegan": "https://schema.org/VeganDiet", "veg": "https://schema.org/VegetarianDiet", "gf": "https://schema.org/GlutenFreeDiet"}
    if diets:
        ld["suitableForDiet"] = [sd[x] for x in diets if x in sd]
        if not ld["suitableForDiet"]:
            del ld["suitableForDiet"]
    if not tr and rec["wb"] and rec["wb"].get("url"):
        ld["isBasedOn"] = rec["wb"]["url"]
        ld["license"] = "https://creativecommons.org/licenses/by-sa/4.0/"
    ld["keywords"] = ", ".join(x for x in [title, L(f"{title} tarifi", f"{title} recipe"), country, course] if x)

    # fotoğraf notu
    credit = ""
    ph = rec.get("photo") or (rec["wb"] or {}).get("img")
    if img and ph:
        a, l, p = ph.get("a", ""), ph.get("l", ""), ph.get("p") or ph.get("u") or ""
        if a or l:
            host = "Flickr" if "flickr" in p else "Wikimedia Commons"
            credit = f'{L("Fotoğraf", "Photo")}: {e(a)} · <a href="{e(p)}" rel="nofollow noopener" target="_blank">{host}</a> · {e(l)}' + \
                     (L(" · Yemeği temsil eden fotoğraf.", " · Representative photo.") if ph.get("r") or rec.get("photo") else "") + "<br>"

    def ing_li(x):
        x = str(x)
        if x.startswith("§"):
            return f'<li class="sec">{e(x.lstrip("§ "))}</li>'
        m = MIK.match(x)
        return f"<li><b>{e(m.group(1))}</b>{e(x[m.end(1):])}</li>" if m else f"<li>{e(x)}</li>"

    meta = [(L("Süre", "Time"), timetxt), (L("Porsiyon", "Serves"), serves), (L("Zorluk", "Difficulty"), level)]
    if rec["kcal"]:
        meta.append((L("Kalori", "Calories"), f"≈ {rec['kcal']} kcal · {L(rec['ku'], rec['kuEn'])}"))
    if diets:
        meta.append((L("Diyet", "Diet"), ", ".join((DIET_TR if tr else DIET_EN)[x] for x in diets if x in DIET_TR)))
    meta_html = "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in meta if v and v != "—")

    story = rec["story"] if tr else ""
    src = ""
    if not tr and rec["wb"]:
        src = (f'Source: <a href="{e(rec["wb"].get("url"))}" rel="noopener" target="_blank">Wikibooks Cookbook – {e(title)}</a>, '
               'shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license noopener" target="_blank">CC BY-SA 4.0</a>. '
               'Adapted for this site\'s layout. Allergy, diet and calorie information on Dünya Mutfağı is an estimate, not medical advice.')
    elif tr:
        src = 'Kalori ve diyet bilgileri yaklaşıktır, tıbbi tavsiye değildir. Ciddi bir alerjin varsa kullandığın ürünlerin etiketlerini kontrol et.'

    rz = renk(rec["country"]["id"])
    bl = BENZER.get(slug) or []
    benzer = ""
    if bl:
        benzer = f'<section class="ic bn"><h2>{L("Aynı mutfaktan", "From the same cuisine")}</h2><ul>' + "".join(
            f'<li><a href="/tarif/{s2}.html"><span>' + (f'<img src="{e(kucuk(r2["img"]))}" alt="" loading="lazy" width="50" height="50">' if r2["img"] else "") + f'</span>{e(r2["title"])}</a></li>' for r2, s2 in bl) + "</ul></section>"
    page_title = L(f"{title} Tarifi – Malzemeler ve Yapılışı | Dünya Mutfağı", f"{title} – Recipe | World Kitchen (Dünya Mutfağı)")
    meta_desc = (desc + " " + L(f"Süre: {timetxt}. {serves}.", f"Time: {timetxt}.")).strip()[:300]
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(page_title)}</title>
<meta name="description" content="{e(meta_desc)}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="article">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{e(url)}">
{f'<meta property="og:image" content="{e(img)}">' if img else ''}
<meta name="theme-color" content="{rz}">
<link rel="icon" href="/icons/icon-192.png">
{FONT}
<link rel="stylesheet" href="/tarif/s.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace("</", "<\\/")}</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body style="--rz:{rz}">
<div class="u">
<header class="ic"><a class="lg" href="/">{LOGO}{L("Dünya Mutfağı", "World Kitchen")}</a><a class="h g1" href="/tarif/">{L("Tüm tarifler", "All recipes")}</a><a class="h p" href="/">{L("Siteyi aç", "Open the site")}</a></header>
<div class="ic g"><div>
<p class="cr"><a href="/tarif/">{L("Tarifler", "Recipes")}</a> / <a href="/tarif/#{e(rec['country']['id'])}">{e(country)}</a></p>
<h1{' class="z"' if len(title) > 22 else ''}>{e(title)}</h1>
<p class="ld">{e(desc)}</p>
<dl>{meta_html}</dl>
<a class="b" href="{e(app)}">{L("Pişirmeye başla", "Start cooking")}<i>{OK}</i></a>
</div>
{f'<div class="t"><img class="th" src="/tezgah/tahta-m.webp" alt="" width="700" height="700"><div class="po"><img src="{e(yerel)}" alt="{e(title)}" fetchpriority="high"></div></div>' if img else '<div class="t"><img class="th" src="/tezgah/tahta-m.webp" alt="" width="700" height="700"></div>'}
</div></div>
<main>
<div class="ic m">
<section class="i"><h2>{L("Malzemeler", "Ingredients")}</h2>
<ul>{''.join(ing_li(x) for x in ing)}</ul></section>
<section class="y"><h2>{L("Yapılışı", "Method")}</h2>
<ol>{''.join(f'<li>{e(re.sub(r"<[^>]+>", "", str(s)))}</li>' for s in steps)}</ol>
{f'<p class="ip"><b>{L("Püf noktası", "Tip")}:</b> {e(rec["tip"] if tr else (en.get("tip") or rec["tip"]))}</p>' if (rec["tip"] if tr else (en.get("tip") or rec["tip"])) else ''}
{'' if story else f'<p class="sr">{credit}{src}</p>'}
</section></div>
{f'<section class="hk"><div class="ic">' + (f'<img src="{e(yerel)}" alt="" loading="lazy">' if img else '') + f'<div><h2>Hikâyesi</h2><p>{e(story)}</p><div class="sr">{credit}{src}</div></div></div></section>' if story else ''}
{benzer}
</main>
<footer class="ic"><a href="/">{L("Dünya Mutfağı", "World Kitchen")}</a> · <a href="/tarif/">{L("Tüm tarifler", "All recipes")}</a> · <a href="/kvkk.html">KVKK</a> · <a href="/gizlilik.html">{L("Gizlilik", "Privacy")}</a> · <a href="/kosullar.html">{L("Koşullar", "Terms")}</a><br>{L("© 2026 Dünya Mutfağı · Mustafa Çakmak", "© 2026 World Kitchen · Mustafa Çakmak")}</footer>
</body>
</html>
"""


def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        pg.goto(LOCAL)
        pg.wait_for_function("RECIPES.length > 1500", timeout=60000)
        pg.evaluate("WB_ADIM.hepsi()")
        pg.wait_for_function("RECIPES.every(r => r.steps && r.steps.length)", timeout=60000)
        pg.evaluate('setLang("tr")')
        recs = pg.evaluate(DUMP)
        b.close()

    # yayın tarihi ve sitemap lastmod'u koru: yeniden üretim değişmeyen sayfaların tarihini bugüne çekmesin
    import re as _re
    if os.path.isdir(OUT):
        for fn in os.listdir(OUT):
            if fn.endswith(".html") and fn != "index.html":
                with open(os.path.join(OUT, fn), encoding="utf-8") as f:
                    old = f.read()
                OLD_HTML[fn[:-5]] = old
                m = _re.search(r'"datePublished": "(\d{4}-\d{2}-\d{2})"', old)
                if m:
                    OLD_DATE[fn[:-5]] = m.group(1)
    smp = os.path.join(ROOT, "sitemap.xml")
    if os.path.exists(smp):
        with open(smp, encoding="utf-8") as f:
            for loc, lm in _re.findall(r"<loc>(.*?)</loc><lastmod>(.*?)</lastmod>", f.read()):
                OLD_LASTMOD[html.unescape(loc)] = lm
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), "s.css"), os.path.join(OUT, "s.css"))
    used, rows, adlar = set(), [], []
    for r in recs:
        base = slugify(r["title"])
        slug = base if base not in used else f"{base}-{r['key']}"
        used.add(slug)
        adlar.append((r, slug))
    # aynı ülkeden, aynı dilde altı tarif (fotoğraflılar önce; her sayfada farklı olsun diye sırayla kayar)
    grup = {}
    for r, sl in adlar:
        grup.setdefault((r["country"]["id"], r["src"] == "wb"), []).append((r, sl))
    for g in grup.values():
        g.sort(key=lambda x: not x[0]["img"])
        ft = [x for x in g if x[0]["img"]] or g
        for i, (r, sl) in enumerate(g):
            BENZER[sl] = [x for x in (ft[(i + k) % len(ft)] for k in range(1, 8)) if x[1] != sl][:6]
            BENZER[sl] = list({x[1]: x for x in BENZER[sl]}.values())
    for r, slug in adlar:
        txt = page(r, slug)
        if OLD_HTML.get(slug) == txt:
            SAME.add(f"{SITE}/tarif/{slug}.html")
        with open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8") as f:
            f.write(txt)
        rows.append((r, slug))

    # tüm tarifler dizini (ülkelere göre)
    by = {}
    for r, s in rows:
        by.setdefault(r["country"]["id"], {"name": r["country"]["tr"], "items": []})["items"].append((r, s))
    order = sorted(by.items(), key=lambda kv: (kv[0] != "tr", kv[1]["name"]))
    nav = "".join(f'<a href="#{e(cid)}">{e(c["name"])} <small>{len(c["items"])}</small></a>' for cid, c in order)
    body = "".join(
        f'<section class="ls"><h2 id="{e(cid)}">{e(c["name"])} <small>{len(c["items"])} tarif</small></h2><div>' +
        "".join(f'<a href="/tarif/{s}.html">{e(r["title"])}</a>' for r, s in sorted(c["items"], key=lambda x: x[0]["title"])) + "</div></section>"
        for cid, c in order)
    idx = f"""<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tüm Tarifler – {len(rows)} tarif, {len(by)} ülke | Dünya Mutfağı</title>
<meta name="description" content="Dünya Mutfağı'ndaki {len(rows)} tarifin ülkelere göre listesi: Türk mutfağından dünya mutfaklarına malzemeler, yapılış ve hikâyeler.">
<link rel="canonical" href="{SITE}/tarif/"><link rel="icon" href="/icons/icon-192.png"><meta name="theme-color" content="#12403A">{FONT}<link rel="stylesheet" href="/tarif/s.css">
<script defer src="/_vercel/insights/script.js"></script></head><body>
<div class="u"><header class="ic"><a class="lg" href="/">{LOGO}Dünya Mutfağı</a><a class="h p" href="/">Siteyi aç</a></header>
<div class="ic" style="padding-top:34px;padding-bottom:56px"><h1>Tüm tarifler</h1><p class="ld">{len(by)} ülkeden {len(rows)} tarif. Bir ülke seç ya da aşağı kaydır.</p></div></div>
<main class="ic"><nav class="nv" aria-label="Ülkeler">{nav}</nav>{body}</main>
<footer class="ic"><a href="/">Dünya Mutfağı</a> · <a href="/kvkk.html">KVKK</a> · <a href="/gizlilik.html">Gizlilik</a> · <a href="/kosullar.html">Koşullar</a></footer></body></html>"""
    with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as f:
        f.write(idx)

    urls = [f"{SITE}/", f"{SITE}/tarif/"] + [f"{SITE}/tarif/{s}.html" for _, s in rows] + \
           [f"{SITE}/{x}.html" for x in ("kvkk", "gizlilik", "kosullar", "acik-riza")]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         "".join(f"<url><loc>{html.escape(u)}</loc><lastmod>{OLD_LASTMOD.get(u, TODAY) if (u in SAME or not u.endswith('.html') or '/tarif/' not in u) and u in OLD_LASTMOD else TODAY}</lastmod></url>\n" for u in urls) + "</urlset>\n"
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sm)
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(f"User-agent: *\nAllow: /\nDisallow: /tools/\nDisallow: /veritabani/\nDisallow: /supabase/\n\nSitemap: {SITE}/sitemap.xml\n")
    print(len(rows), "tarif sayfası,", len(by), "ülke,", len(urls), "adres sitemap'te")


if __name__ == "__main__":
    main()
