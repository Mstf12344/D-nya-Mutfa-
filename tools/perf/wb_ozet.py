"""Wikibooks tariflerinin alerjen/diyet/süre/zorluk özetini önceden hesaplar.
Sayfa açılışında 2000 tarif için yapılan ağır metin taramasını (mdbEnrich) atlamak için
veri/wb-ozet.js dosyasını üretir. veri/veri.js ya da WB_EXTRA değişince yeniden çalıştır:
  python3 -m http.server 8777 &   (depo kökünde)
  python3 tools/perf/wb_ozet.py
"""
import json,os,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8777/index.html'
JS=r"""()=>{const out={};WB_DATA.concat(WB_EXTRA).forEach(o=>{if(!o||!o.i)return;
 const ing=(o.L||[]).filter(x=>!x.startsWith("§ ")),steps=(o.s||[]).filter(x=>!x.startsWith("§ "));
 const ad={g:[...ing,...(o.k||[])].map(x=>[x]),s:steps.join("\n"),c:o.c||""};const E=mdbEnrich(ad,steps);
 out[o.i]=[E.diet.a.join(" "),E.diet.m.join(" "),E.diet.d.join(" "),E.mins,E.level==="Orta"?1:0]});return out}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.add_init_script("window.__WB_OZET_OFF=1")
    pg.goto(URL,wait_until='load');pg.wait_for_timeout(1500)
    data=pg.evaluate(JS);b.close()
s='/* Otomatik üretildi: tools/perf/wb_ozet.py. Elle düzenleme. [alerjen, olası alerjen, diyet, dakika, orta?] */\nwindow.WB_OZET='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'
open(os.path.join(ROOT,'veri','wb-ozet.js'),'w',encoding='utf-8').write(s)
print(len(data),'tarif,',len(s)//1024,'KB')
