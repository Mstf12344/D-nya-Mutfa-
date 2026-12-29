"""tools/ceviri/*  +  Wikibooks kaynağı -> tools/ceviri/tr.json  {id:{t:ad, T:[malzeme], s:[adım], n:ipucu, a:tanıtım, v:kaç kişilik}}"""
import json,os,re,sys,glob
B=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,B)
from malzeme import cevir
def kaynak():
    s=open(B+'../../veri/veri.js',encoding='utf8').read();i=s.index('WB_DATA=JSON.parse(')+19
    return json.loads(json.JSONDecoder().raw_decode(s,i)[0])
def baslik():return dict(x.split('=',1) for x in open(B+'baslik.txt',encoding='utf8').read().strip().split(';'))
def malzeme():
    M=json.load(open(B+'elle.json',encoding='utf8'));C={}
    def f(l):
        if l in M:return M[l]
        if l not in C:C[l]=cevir(l)[0].replace(' / tel tel','')
        return C[l]
    return f
SV={'Varies':'Değişir','varies':'Değişir','1 or more':'1+ kişilik','6 or more':'6+ kişilik','5 or more':'5+ kişilik','10+':'10+ kişilik','depends on loaf size':'Ekmek boyuna göre','depends on portion size':'Porsiyona göre',
 '9 pcs.':'9 adet','20 hallacas':'20 adet','25 fritters':'25 adet','3 as a meal':'3 kişilik','8 litres':'8 litre','2 cups':'480 ml','Several':'Birkaç kişilik','About 1 cup or 8 oz (250 g)':'yaklaşık 250 g','16 (or 8, twice!)':'16 kişilik',
 '6 people for 2-3 days':'6 kişilik, 2–3 gün','5.3 ea. 3 oz servings':'5 kişilik','4 or 5':'4–5 kişilik','5 or 6 persons':'5–6 kişilik'}
def kisi(s):
    """kaç kişilik -> (Türkçe, İngilizce)"""
    s=s.strip();e=s
    if s in SV:t=SV[s]
    else:
        x=re.sub(r'\s*\(.*?\)|,.*$','',s);x=re.sub(r'^(Serves|About|about)\s+','',x);x=re.sub(r'\s*(servings?|persons?|people|as main course)$','',x,flags=re.I).replace(' to ','–').replace('-','–')
        t=x+' kişilik' if re.fullmatch(r'[\d–+]+',x) else ''
    m=re.fullmatch(r'(?:Serves )?([\d]+(?:\s*(?:–|-|to|or)\s*\d+)?\+?)(?: servings?| persons?| people)?',s,re.I)
    e='Serves '+m[1].replace('-','–').replace(' to ','–') if m else s[0].upper()+s[1:]
    return t,e
def duz(t):
    t=t.replace(' (Parmigiano-Reggiano)','')
    if re.match(r'(damla|parça|dilim|tutam|dal|yaprak) ',t):t='birkaç '+t
    return ({'i':'İ','ı':'I'}.get(t[0],t[0].upper())+t[1:]) if t else t
def adimlar():
    """tools/ceviri/adim/*.txt :  #kimlik  /  i: tanıtım  /  n: ipucu  /  her satır bir adım (§ başlık)"""
    R={}
    for p in sorted(glob.glob(B+'adim/*.txt')):
        c=None
        for l in open(p,encoding='utf8'):
            l=l.strip()
            if not l:continue
            if l[0]=='#':
                k=int(l[1:].split()[0]);assert k not in R,(p,k);c=R[k]={'s':[]}
            elif l.startswith('i: '):c['a']=l[3:]
            elif l.startswith('n: '):c['n']=l[3:]
            else:c['s'].append(l)
    return R
def kur():
    W=kaynak();A=json.load(open(B+'ad.json',encoding='utf8'));H=baslik();f=malzeme();S=adimlar();O={};eks=[]
    for o in W:
        r={'t':A[str(o['i'])],'T':['§ '+H[l[2:]] if l[:2]=='§ ' else duz(f(l)) for l in o['L']]}
        if o.get('sv'):
            t,e=kisi(o['sv']);r['v']=t;r['e']=e
            if not t:eks.append(o['sv'])
        a=S.get(o['i'])
        if a:
            n=lambda L:len([x for x in L if x[:2]!='§ '])
            assert n(a['s'])==n(o.get('s',[])),('adım sayısı farklı',o['i'],o['n'],n(a['s']),n(o.get('s',[])))
            r['s']=[('§ '+H.get(x[2:],x[2:])) if x[:2]=='§ ' else x for x in a['s']]
            for k in('n','a'):
                if a.get(k):r[k]=a[k]
        O[o['i']]=r
    if eks:print('kişi sayısı çevrilemedi:',eks)
    return W,O
if __name__=='__main__':
    W,O=kur();print(len(O),'tarif;',sum('s' in r for r in O.values()),'yapılışı Türkçe')
