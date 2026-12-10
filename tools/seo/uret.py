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
    out.push({key: r.key, src: r.src || "", title: r.title, desc: r.desc || "", ing: r.ing || [], steps: r.steps || [],
      tip: r.tip || "", story: r.story || "", time: r.time || "", mins: r.mins || 0, serves: r.serves || "", level: r.level || "",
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

CSS = """*{box-sizing:border-box}body{margin:0;background:#F3EDE1;color:#1F2A2E;font:17px/1.6 Georgia,'Times New Roman',serif}
a{color:#A61B29}header,main,footer{max-width:760px;margin:0 auto;padding:0 18px}header{display:flex;align-items:center;justify-content:space-between;padding-top:18px;padding-bottom:6px}
.logo{font:700 15px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#1F2A2E;text-decoration:none}
.hero{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;display:block;background:#E3DBC6;margin:10px 0 4px}
.credit{font:12px/1.5 system-ui,sans-serif;color:#5d6468;margin:0 0 14px}h1{font-size:34px;line-height:1.15;margin:14px 0 6px}
.lead{font-size:18px;color:#3c4549;margin:0 0 14px}.meta{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px;padding:0;list-style:none;font:14px/1.3 system-ui,sans-serif}
.meta li{background:#fff8ec;border:1px solid #d9cfbd;border-radius:10px;padding:8px 12px}.meta b{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#6b7275}
.cta{display:inline-block;background:#A61B29;color:#fff;text-decoration:none;font:600 15px/1 system-ui,sans-serif;padding:13px 18px;border-radius:10px;margin:4px 0 22px}
h2{font-size:22px;margin:26px 0 8px}ul.ing{padding-left:20px}ul.ing li{margin:4px 0}ul.ing li.sec{list-style:none;margin-left:-20px;font-weight:700;margin-top:12px}
ol.steps{padding-left:22px}ol.steps li{margin:8px 0}.tip{background:#fff8ec;border-left:4px solid #A61B29;padding:10px 14px;border-radius:6px}
.src{font:13px/1.6 system-ui,sans-serif;color:#4d5559;background:#ece4d4;border-radius:10px;padding:12px 14px;margin-top:22px}
footer{font:13px/1.6 system-ui,sans-serif;color:#5d6468;padding-top:26px;padding-bottom:40px}.crumbs{font:13px system-ui,sans-serif;color:#5d6468}
.list a{display:block;padding:3px 0}.cols{columns:2 240px;column-gap:28px}"""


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
            credit = f'<p class="credit">📷 {L("Fotoğraf", "Photo")}: {e(a)} · <a href="{e(p)}" rel="nofollow noopener" target="_blank">{host}</a> · {e(l)}' + \
                     (L(" · Yemeği temsil eden fotoğraf.", " · Representative photo.") if ph.get("r") or rec.get("photo") else "") + "</p>"

    def ing_li(x):
        x = str(x)
        return f'<li class="sec">{e(x.lstrip("§ "))}</li>' if x.startswith("§") else f"<li>{e(x)}</li>"

    meta = [(L("Süre", "Time"), timetxt), (L("Porsiyon", "Serves"), serves), (L("Zorluk", "Difficulty"), level)]
    if rec["kcal"]:
        meta.append((L("Kalori", "Calories"), f"≈ {rec['kcal']} kcal · {L(rec['ku'], rec['kuEn'])}"))
    if diets:
        meta.append((L("Diyet", "Diet"), ", ".join((DIET_TR if tr else DIET_EN)[x] for x in diets if x in DIET_TR)))
    meta_html = "".join(f"<li><b>{e(k)}</b>{e(v)}</li>" for k, v in meta if v and v != "—")

    story = rec["story"] if tr else ""
    src = ""
    if not tr and rec["wb"]:
        src = (f'<div class="src">📖 Source: <a href="{e(rec["wb"].get("url"))}" rel="noopener" target="_blank">Wikibooks Cookbook – {e(title)}</a>, '
               'shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license noopener" target="_blank">CC BY-SA 4.0</a>. '
               'Adapted for this site\'s layout. Allergy, diet and calorie information on Dünya Mutfağı is an estimate, not medical advice.</div>')
    elif tr:
        src = '<div class="src">Kalori ve diyet bilgileri yaklaşıktır, tıbbi tavsiye değildir. Ciddi bir alerjin varsa kullandığın ürünlerin etiketlerini kontrol et.</div>'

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
<meta name="theme-color" content="#A61B29">
<link rel="icon" href="/icons/icon-192.png">
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace("</", "<\\/")}</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<header><a class="logo" href="/">🍽️ {L("Dünya Mutfağı", "World Kitchen")}</a><a href="/tarif/" style="font:14px system-ui,sans-serif">{L("Tüm tarifler", "All recipes")}</a></header>
<main>
<p class="crumbs"><a href="/">{L("Ana sayfa", "Home")}</a> › <a href="/tarif/#{e(rec['country']['id'])}">{e(country)}</a> › {e(title)}</p>
{f'<img class="hero" src="{e(img)}" alt="{e(title)}" loading="eager">' if img else ''}
{credit}
<h1>{e(title)}</h1>
<p class="lead">{e(desc)}</p>
<ul class="meta">{meta_html}</ul>
<a class="cta" href="{e(app)}">{L("▶ Sitede aç: pişirme modu, zamanlayıcı, Şef", "▶ Open in the app: cooking mode, timers, Chef")}</a>
<h2>{L("Malzemeler", "Ingredients")}</h2>
<ul class="ing">{''.join(ing_li(x) for x in ing)}</ul>
<h2>{L("Yapılışı", "Method")}</h2>
<ol class="steps">{''.join(f'<li>{e(re.sub(r"<[^>]+>", "", str(s)))}</li>' for s in steps)}</ol>
{f'<h2>{L("Püf noktası", "Tip")}</h2><p class="tip">{e(rec["tip"] if tr else (en.get("tip") or rec["tip"]))}</p>' if (rec["tip"] if tr else (en.get("tip") or rec["tip"])) else ''}
{f'<h2>Hikâyesi</h2><p>{e(story)}</p>' if story else ''}
{src}
</main>
<footer><a href="/">{L("Dünya Mutfağı", "World Kitchen")}</a> · <a href="/tarif/">{L("Tüm tarifler", "All recipes")}</a> · <a href="/kvkk.html">KVKK</a> · <a href="/gizlilik.html">{L("Gizlilik", "Privacy")}</a> · <a href="/kosullar.html">{L("Koşullar", "Terms")}</a><br>{L("© 2026 Dünya Mutfağı · Mustafa Çakmak", "© 2026 World Kitchen · Mustafa Çakmak")}</footer>
</body>
</html>
"""


def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        pg.goto(LOCAL)
        pg.wait_for_timeout(2500)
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
    used, rows = set(), []
    for r in recs:
        base = slugify(r["title"])
        slug = base if base not in used else f"{base}-{r['key']}"
        used.add(slug)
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
    body = "".join(
        f'<h2 id="{e(cid)}">{e(c["name"])} <small style="font-size:14px;color:#6b7275">({len(c["items"])})</small></h2><div class="list cols">' +
        "".join(f'<a href="/tarif/{s}.html">{e(r["title"])}</a>' for r, s in sorted(c["items"], key=lambda x: x[0]["title"])) + "</div>"
        for cid, c in order)
    idx = f"""<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tüm Tarifler – {len(rows)} tarif, {len(by)} ülke | Dünya Mutfağı</title>
<meta name="description" content="Dünya Mutfağı'ndaki {len(rows)} tarifin ülkelere göre listesi: Türk mutfağından dünya mutfaklarına malzemeler, yapılış ve hikâyeler.">
<link rel="canonical" href="{SITE}/tarif/"><link rel="icon" href="/icons/icon-192.png"><style>{CSS}</style>
<script defer src="/_vercel/insights/script.js"></script></head><body>
<header><a class="logo" href="/">🍽️ Dünya Mutfağı</a><a href="/" style="font:14px system-ui,sans-serif">Siteye git</a></header>
<main><h1>Tüm tarifler</h1><p class="lead">{len(by)} ülkeden {len(rows)} tarif. Bir tarife tıkla; pişirme modu ve zamanlayıcı için sitede açabilirsin.</p>{body}</main>
<footer><a href="/">Dünya Mutfağı</a> · <a href="/kvkk.html">KVKK</a> · <a href="/gizlilik.html">Gizlilik</a> · <a href="/kosullar.html">Koşullar</a></footer></body></html>"""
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
