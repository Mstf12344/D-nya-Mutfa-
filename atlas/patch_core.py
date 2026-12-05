#!/usr/bin/env python3
"""Çekirdek düzenlemeler (bir kez): tema listesi, yazı tipleri, viewport."""
import re,pathlib
p=pathlib.Path(__file__).resolve().parent.parent/'index.html'
s=p.read_text(encoding='utf8')
def sub(pat,rep,s,flags=0,count=1):
    n,c=re.subn(pat,lambda m:rep,s,count=count,flags=flags); assert c,pat[:40]; return n
if 'data-skin="atlas">' not in s:
    s=sub(r'<meta name="viewport" content="[^"]*">','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',s)
    s=sub(r'<html lang="en" data-theme="dark">','<html lang="en" data-theme="light" data-skin="atlas">',s)
    s=sub(r'<link href="https://fonts.googleapis.com/css2\?family=Bricolage[^"]*" rel="stylesheet">','<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,300;1,9..144,400&family=Figtree:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">',s)
    s=sub(r'const SKINS=\[.*?\]\]\];','const SKINS=[["atlas","Atlas","Atlas",0,["#F1ECDE","#FAF7EE","#B2361B"]],["night","Gece Haritası","Night Chart",1,["#0E1C21","#14262C","#F2885A"]]];',s,flags=re.S)
    s=sub(r'\nSKINS\.find\(x=>x\[0\]==="red"\)\[4\]=\[[^\n]*\n','\n',s)
    s=sub(r'SKINS\.find\(x=>x\[0\]==="light"\)\)\}','SKINS[0])}',s)
    s=sub(r'applySkin\(store\.get\("bm-skin",store\.get\("bm-theme2","dark"\)==="light"\?"light":"red"\)\)','applySkin(store.get("bm-skin","atlas"))',s)
p.write_text(s,encoding='utf8'); print('core ok')

# --- 2. tur: Wikibooks çizimlerinin arka planı (ülke rengi yerine kâğıt tonu)
s=p.read_text(encoding='utf8')
for a,b in [('const base=(r.country&&r.country.color)||"#8a3b2e";','const base="#E3DBC6";'),
            ('<rect width="400" height="400" fill="#1d1210"/>',''),
            ('r="${6+rnd(26)}" fill="#fff" opacity=".07"/>','r="${6+rnd(26)}" fill="#14262B" opacity=".05"/>')]:
    if a in s: s=s.replace(a,b)
p.write_text(s,encoding='utf8'); print('core2 ok')
