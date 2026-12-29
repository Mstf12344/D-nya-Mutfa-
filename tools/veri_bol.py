#!/usr/bin/env python3
"""veri/veri.js (kaynak) -> hızlı açılış için bölünmüş dosyalar.
   veri/dizin.js        : ad, ülke, malzeme, fotoğraf (açılışta arkadan iner)
   veri/adim/NN.json    : yapılış, not, tanıtım (tarif açılınca ya da boşta iner)
   bayrak/xx.png        : ülke bayrakları
   Kullanım: python3 tools/veri_bol.py"""
import json,os,base64
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
N=24
s=open(R+'veri/veri.js',encoding='utf8').read();dec=json.JSONDecoder()
def al(ad):
    i=s.index(ad+'=JSON.parse(')+len(ad)+12;return json.loads(dec.raw_decode(s,i)[0])
W=al('WB_DATA');F=al('MDB_FLAGS')
os.makedirs(R+'bayrak',exist_ok=True);os.makedirs(R+'veri/adim',exist_ok=True)
for k,v in F.items(): open(R+f'bayrak/{k}.png','wb').write(base64.b64decode(v.split(',',1)[1]))
par=[{} for _ in range(N)];diz=[]
for o in W:
    d={k:v for k,v in o.items() if k not in('s','nt','in')};d['z']=1
    par[o['i']%N][o['i']]={k:o[k] for k in('s','nt','in') if o.get(k)};diz.append(d)
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
open(R+'veri/dizin.js','w',encoding='utf8').write('/* tools/veri_bol.py üretir; elle düzenleme */\nwindow.WB_DATA=JSON.parse('+J(J(diz)).replace('</','<\\/')+');\nif(window.wbKur)wbKur();\n')
for i,p in enumerate(par): open(R+f'veri/adim/{i}.json','w',encoding='utf8').write(J(p))
print(len(W),'tarif',len(F),'bayrak',os.path.getsize(R+'veri/dizin.js')//1024,'KB dizin')
