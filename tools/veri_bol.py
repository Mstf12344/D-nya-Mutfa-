#!/usr/bin/env python3
"""veri/veri.js (kaynak) -> hızlı açılış için bölünmüş dosyalar.
   veri/dizin.js        : ad, ülke, malzeme, fotoğraf (açılışta arkadan iner)
   veri/adim/NN.json    : yapılış, not, tanıtım (tarif açılınca ya da boşta iner)
   bayrak/xx.png        : ülke bayrakları
   Türkçe ad, malzeme ve yapılışlar tools/ceviri/ klasöründen gelir (t, T, vt, S / adımda S, N, A).
   Kullanım: python3 tools/veri_bol.py"""
import json,os,re,sys,base64
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
N=24
s=open(R+'veri/veri.js',encoding='utf8').read();dec=json.JSONDecoder()
def al(ad):
    i=s.index(ad+'=JSON.parse(')+len(ad)+12;return json.loads(dec.raw_decode(s,i)[0])
W=al('WB_DATA');F=al('MDB_FLAGS')
# siteden kaldırılanlar (index.html'deki WB_HIDE) dosyalara hiç yazılmaz
GIZLI={int(x) for x in re.search(r'const WB_HIDE=new Set\(\[([\d,]+)\]\)',open(R+'index.html',encoding='utf8').read()).group(1).split(',')}
W=[o for o in W if o['i'] not in GIZLI]
sys.path.insert(0,R+'tools/ceviri')
import kur
TR=kur.kur()[1]
os.makedirs(R+'bayrak',exist_ok=True);os.makedirs(R+'veri/adim',exist_ok=True)
for k,v in F.items(): open(R+f'bayrak/{k}.png','wb').write(base64.b64decode(v.split(',',1)[1]))
par=[{} for _ in range(N)];diz=[]
for o in W:
    d={k:v for k,v in o.items() if k not in('s','nt','in')};d['z']=1;t=TR[o['i']]
    d['t']=t['t'];d['T']=t['T']
    if t.get('v'):d['vt']=t['v']
    if t.get('e') and t['e']!='Serves '+str(o['sv']):d['ve']=t['e']
    a={k:o[k] for k in('s','nt','in') if o.get(k)}
    if t.get('s'):d['S']=1;a['S']=t['s']
    if t.get('n'):a['N']=t['n']
    if t.get('a'):a['A']=t['a']
    par[o['i']%N][o['i']]=a;diz.append(d)
diz.sort(key=lambda d:0 if 'S' in d else 1)  # yapılışı Türkçe olanlar listede önce
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
open(R+'veri/dizin.js','w',encoding='utf8').write('/* tools/veri_bol.py üretir; elle düzenleme */\nwindow.WB_DATA=JSON.parse('+J(J(diz)).replace('</','<\\/')+');\nif(window.wbKur)wbKur();\n')
for i,p in enumerate(par): open(R+f'veri/adim/{i}.json','w',encoding='utf8').write(J(p))
print(sum('S' in d for d in diz),'yapılışı Türkçe;',len(W),'tarif',len(F),'bayrak',os.path.getsize(R+'veri/dizin.js')//1024,'KB dizin')
