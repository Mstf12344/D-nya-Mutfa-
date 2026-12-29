"""İngilizce malzeme satırı -> Türkçe satır (gram, ml, °C, cm)"""
import re,os,json,collections
from ayikla import parca,Q,UR
from cekirdek import MOD,ML
from haz import haz
B=os.path.dirname(os.path.abspath(__file__))
S={}
for f in ('sozluk.txt','sozluk2.txt'):
    p=os.path.join(B,f)
    if os.path.exists(p):
        for x in open(p,encoding='utf8').read().replace('\n',';').split(';'):
            if '=' in x: k,v=x.split('=',1);S[k.strip().lower()]=v.strip()
FR={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3,'⅛':.125,'⅜':.375,'⅝':.625,'⅞':.875,'⅙':1/6,'⅕':.2}
def say(t):
    if isinstance(t,(int,float)): return float(t)
    t=t.strip().replace(',','.')
    m=re.match(r'^(\d+)\s+(\d+)/(\d+)$',t)
    if m:return int(m[1])+int(m[2])/int(m[3])
    m=re.match(r'^(\d+)/(\d+)$',t)
    if m:return int(m[1])/int(m[2])
    m=re.match(r'^(\d+(?:\.\d+)?)\s*([½¼¾⅓⅔⅛⅜⅝⅞⅙⅕])$',t)
    if m:return float(m[1])+FR[m[2]]
    if t in FR:return FR[t]
    return float(t)
def yaz(v):
    if v>=10:return str(int(round(v)))
    w=int(v+.02);f=v-w;G=[(0,''),(.125,'⅛'),(.25,'¼'),(1/3,'⅓'),(.5,'½'),(2/3,'⅔'),(.75,'¾'),(1,'')]
    g=min(G,key=lambda x:abs(x[0]-f))
    if g[0]==1:w+=1
    return (str(w) if w or not g[1] else '')+g[1]
def yuv(v): # g / ml
    if v>=1000:return round(v/50)*50
    if v>=250:return round(v/10)*10
    if v>=25:return round(v/5)*5
    return max(1,round(v))
def olcu(v,u): # u: g|ml
    v=yuv(v)
    if v>=1000:
        k=('%.2f'%(v/1000)).rstrip('0').rstrip('.').replace('.',',');return k,('kg' if u=='g' else 'L')
    return str(int(v)),u
def aralik(q,k,u):
    a=say(q[0])*k
    if q[1] is None:return ' '.join(olcu(a,u))
    b=say(q[1])*k;x,y=olcu(a,u),olcu(b,u)
    return f"{x[0]}–{y[0]} {y[1]}" if x[1]==y[1] else f"{x[0]} {x[1]} – {y[0]} {y[1]}"
def adetyaz(q):
    if q[1] is None:return yaz(say(q[0]))
    return yaz(say(q[0]))+'–'+yaz(say(q[1]))
# 1 bardak (cup, 240 ml) kaç gram
YOG=[(r'coconut(?! (milk|water|cream|oil))',85),(r'\b(cocoa)',85),(r'(powdered|icing|confection).*sugar',120),(r'brown sugar|jaggery|palm sugar',210),(r'sugar',200),(r'(rolled |)oat',90),(r'(cake|pastry) flour',115),(r'(almond|coconut) flour',100),(r'rice flour|corn ?starch|potato starch|tapioca',150),(r'cornmeal|corn ?meal|polenta|semolina|grits|masa',165),(r'flour|maida|besan',125),(r'butter(?!milk)|margarine|shortening|lard|ghee',225),(r'rice(?! (vinegar|wine|paper|noodle))',190),(r'lentil|dal\b|dhal|split pea|bulgur|couscous|millet|barley|quinoa',190),(r'(dried |dry |black |white |kidney |pinto |navy |lima |red |fava )*beans?$|chickpea|black.eyed',180),(r'bread ?crumb|panko|cracker crumb|matzo meal',110),(r'(mozzarella|cheddar|jack|gruy|swiss|provolone|american).*|^cheese|white cheese',110),(r'parmesan|pecorino|parmigiano',95),(r'cottage|ricotta|curd cheese|cream cheese|mascarpone',240),(r'feta',150),(r'peanut butter|tahini|groundnut paste',255),(r'honey|syrup|molasses|jam|jelly',320),(r'(sour cream|yogh?urt|mayonnaise|crème fraîche)',240),(r'walnut|pecan|almond|hazelnut|cashew|pistachio|peanut|groundnut|nut\b|nuts\b',125),(r'raisin|currant|sultana|cranberr|dates?\b',150),(r'chocolate',170),(r'peas|corn\b|corn kernel',150),(r'ground (beef|pork|lamb|meat|turkey|chicken|veal)|minced',225),(r'(chicken|beef|pork|lamb|turkey|meat|ham|bacon|shrimp|prawn|crab)\b(?!.*(stock|broth|fat|soup))',150),(r'tomato(?!.*(sauce|paste|pur|juice|ketchup|passata))',180),(r'onion|celery|carrot|pepper(?!corn)|potato|cabbage|cucumber|zucchini|eggplant|mushroom|squash|pumpkin(?! p)',130),(r'spinach|lettuce|kale|greens|leaves|leaf',35),(r'parsley|cilantro|basil|mint|dill',30),(r'berr|pineapple|mango|apple(?! (sauce|cider))|peach|papaya|banana',150)]
SIVI=re.compile(r'\b(water|milk|cream(?! (cheese|of tartar))|stock|broth|juice|oil|wine|vinegar|beer|coffee|tea|rum|brandy|sake|mirin|sherry|buttermilk|soda|cider|passata|tomato (?:sauce|pur[eé]e)|salsa|sauce|pur[eé]e|dashi|liqueur|bourbon|vodka|tequila|lemonade|kefir|condensed|evaporated)\b')
OL={'kg':('g',1000),'mg':('g',.001),'g':('g',1),'lb':('g',453.6),'oz':('g',28.35),'floz':('ml',29.57),'ml':('ml',1),'cl':('ml',10),'dl':('ml',100),'L':('ml',1000),'pint':('ml',473),'quart':('ml',946),'gal':('ml',3785)}
AD={'ea':'adet','tbsp':'yemek kaşığı','dsp':'tatlı kaşığı','tsp':'çay kaşığı','clove':'diş','bunch':'demet','sprig':'dal','stalk':'sap','slice':'dilim','pinch':'tutam','can':'kutu konserve','jar':'kavanoz','bottle':'şişe','packet':'paket','handful':'avuç','piece':'parça','head':'baş','leaf':'yaprak','drop':'damla','sheet':'yaprak','ear':'koçan','part':'ölçü','scoop':'kepçe','wrap':'paket','fillet':'fileto','loaf':'somun','glass':'bardak','serving':'porsiyon'}
def tek(s):
    s=s.strip()
    if s in S:return s
    for a,b in ((r'ies$','y'),(r'(ch|sh|x|ss|o)es$',r'\1'),(r'ves$','f'),(r'ves$','fe'),(r's$','')):
        t=re.sub(a,b,s)
        if t!=s and t in S:return t
    return None
# "X leaves" gibi baş ad + belirtisiz tamlama
BASLAR=[('leaves','yaprağı'),('leaf','yaprağı'),('seeds','tohumu'),('seed','tohumu'),('powder','tozu'),('sauce','sosu'),('flour','unu'),('oil','yağı'),('juice','suyu'),('paste','ezmesi'),('cheese','peyniri'),('vinegar','sirkesi'),('root','kökü'),('slices','dilimi'),('slice','dilimi'),('cubes','küpü'),('broth','suyu'),('stock','suyu'),('zest','kabuğu rendesi'),('peel','kabuğu'),('rind','kabuğu'),('extract','özütü'),('essence','esansı'),('syrup','şurubu'),('bread','ekmeği'),('jam','reçeli'),('purée','püresi'),('puree','püresi'),('noodles','eriştesi'),('nuts','kuruyemişi'),('rice','pirinci'),('soup','çorbası'),('fillets','fileto'),('fillet','fileto'),('fruit','meyvesi'),('spice blend','baharat karışımı'),('spice mix','baharat karışımı'),('spice','baharatı'),('spices','baharatı'),('seasoning','baharatı'),('sausage','sosisi'),('wine','şarabı'),('starch','nişastası'),('dough','hamuru'),('mix','karışımı'),('mixture','karışımı'),('steak','bifteği'),('bones','kemiği'),('chunks','parçası'),('pieces','parçası'),('wedges','dilimi'),('strips','şeridi'),('florets','çiçeği'),('sprigs','dalı'),('stalks','sapı'),('salad','salatası'),('tea','çayı'),('liqueur','likörü'),('butter','ezmesi'),('chips','cipsi'),('crumbs','kırıntısı'),('filling','harcı'),('dressing','sosu'),('milk','sütü'),('water','suyu'),('beans','fasulyesi'),('peppers','biberi'),('pepper','biberi'),('fish','balığı'),('greens','yeşilliği'),('meat','eti'),('honey','balı'),('sugar','şekeri'),('cream','kreması'),('flakes','gevreği'),('mushrooms','mantarı'),('salt','tuzu'),('soda','sodası'),('potatoes','patatesi'),('berries','meyvesi'),('candy','şekerlemesi'),('rub','baharatı'),('chile','biberi'),('chiles','biberi')]
BIL=collections.Counter()
SON=[(r'\s*\(optional\)$','isteğe bağlı'),(r'\s+to taste$','damak tadına göre'),(r'\s+(?:as (?:needed|required|necessary|desired)|if needed)$','gerektiği kadar'),(r'\s+if desired$','isteğe bağlı'),(r'\s+optional$','isteğe bağlı'),(r'\s+(?:for|to) (?:deep[- ]|shallow |pan[- ])?fry(?:ing)?$','kızartmak için'),(r'\s+(?:for garnish(?:ing)?|to garnish|for decorat(?:ion|ing)|to decorate)$','süslemek için'),(r'\s+(?:for serving|to serve)$','servis için'),(r'\s+(?:for (?:greasing|brushing)(?: .*)?|to grease(?: .*)?)$','yağlamak için'),(r'\s+(?:for (?:dusting|sprinkling)|to sprinkle)$','serpmek için'),(r'\s+for (?:coating|rolling|dredging)$','bulamak için'),(r'\s+for (?:topping|the top)$','üzeri için'),(r'\s+for (?:cooking|saut[ée]ing|boiling)$','pişirmek için'),(r'\s+at room temperature$','oda sıcaklığında')]
HZ={}
p=os.path.join(B,'hazirlik.txt')
if os.path.exists(p):
    for l in open(p,encoding='utf8'):
        if '=' in l:k,v=l.rstrip('\n').split('=',1);HZ[k.strip().lower()]=v.strip()
def adcevir(a):
    """ad öbeği -> (önek, ad, hazırlık listesi, bilindi mi)"""
    s=re.sub(r'\s+',' ',a.lower().replace('’',"'")).strip(' .*†');h=[];o=[];g=False
    for r,t in SON:
        n=re.sub(r,'',s,flags=re.I)
        if n!=s:s=n;h.append(t)
    if not s:return o,'',h,True
    for _ in range(8):
        k=tek(s)
        if k:return o,S[k],h,True
        for m in ML:
            mm=re.match(re.escape(m).replace(r'\ ','[ -]').replace(r'\-','[ -]')+r'(?:,? and |, | )(?=\S)',s)
            if mm:
                v=MOD[m]
                if v.startswith('g:'):
                    r=s[mm.end():]
                    if tek(r) and re.search(r'cumin|coriander|cinnamon|ginger|cardamom|turmeric|nutmeg|clove|allspice|fennel|mustard|mace|thyme|sage|oregano|anise|fenugreek|sumac|caraway|star|bay|pepper|sugar|milk|garlic|onion|paprika|vanilla|chil',r):
                        s2=S[tek(r)]
                        if re.search(r'pepper',r):h.append('çekilmiş')
                        else:o.append('toz')
                        return o,s2,h,True
                    if tek(r):h.append('çekilmiş');return o,S[tek(r)],h,True
                    g=True
                elif v.startswith('h:'):
                    for x in v[2:].split('|'):
                        (h if x!='taze' else o).append(x)
                elif v[2:]:o.append(v[2:])
                s=s[mm.end():];break
        else:break
    k=tek(s)
    if k:return o,S[k],h,True
    m=re.match(r'^(?:juice|zest|rind|peel|grated zest) (?:of|from) (?:('+Q+r'|one|a|an|half a) )?(lemons?|limes?|oranges?)$',s)
    if m:
        n={'one':'1','a':'1','an':'1','half a':'½',None:'1'}.get(m[1],m[1]);f={'lemon':'limon','lime':'misket limonu','orange':'portakal'}[m[2].rstrip('s')]
        return o,(f"{n} adet {f}"+({'j':' suyu'}.get(s[0],' kabuğu rendesi'))),h,True
    for son,tr in BASLAR:
        if s.endswith(' '+son):
            r=s[:-len(son)-1];k=tek(r)
            if k:
                b=re.sub(r'\s*\([^)]*\)','',S[k])
                return o,b+' '+tr,h,True
            if len(r.split())<=2 and re.match(r"^[a-zà-ÿọẹ'’ -]+$",r):BIL[r+' +'+son]+=1;return o,r+' '+tr,h,'yari'
    BIL[s]+=1
    return o,a.strip(),h,False
def ayrac(x):
    """ayraç içi ve hazırlık metni"""
    t=x.strip().lower().rstrip('.')
    if t in HZ:return HZ[t]
    y=haz(t)
    if y is not None:return y
    if re.match(r'^(about |approx\.? ?|approximately |~|≈)?'+Q+r'.*\b(kg|g|gm|ml|l|cl|oz|ounces?|lbs?|pounds?|cups?|tbsp|tsp|fl|grams?|litres?|liters?|pints?|cm|inch(es)?|in|mm)\b',t):return ''
    bag=' veya ' if ' or ' in t and ' and ' not in t else ', '
    p=re.split(r'\s*(?:,|;| and | & | or )\s*',t);o=[]
    for q in p:
        y=haz(q)
        if y is not None:o.append(y);continue
        if q in HZ:o.append(HZ[q]);continue
        if q in MOD and MOD[q][:2] in('h:','o:'):o.append(MOD[q][2:].split('|')[0]);continue
        k=tek(q)
        if k:o.append(S[k]);continue
        m=re.match(r'^(or|or use|or substitute) (.+)$',q)
        if m:
            a=adcevir(m[2])
            if a[3] is True:o.append('veya '+' '.join(a[0]+[a[1]]));continue
        return None
    return bag.join(x for x in o if x)
def cevir(l):
    import html
    l=html.unescape(l).replace('½ ½','½')
    p=parca(l);notlar=[];ok=True;ad=p['ad']
    par=[]
    for x in p['par']:
        y=ayrac(x)
        if y is None:BIL['()'+x.lower()]+=1;ok=ok and 'yari'
        elif y:par.append(y)
    # ayraçta metrik varsa onu kullan
    met=p.get('metr')
    if not met:
        for x in p['par']:
            m=re.match(r'^(?:about |approx\.? ?|approximately |~|≈|around )?('+Q+r')(?:\s*(?:–|-|to)\s*'+Q+r')?\s*(kg|g|gm|grams?|ml|mL|l|L|dl)\b',x.strip())
            if m:met=(m[1],m[2]);break
    alt=re.split(r'\s+(?:or|and/or)\s+|\s*/\s*(?=[a-z])',ad) if not tek(ad.lower()) else [ad]
    ve=None
    if len(alt)==1:
        v=re.split(r'\s+(?:and|&|\+|plus)\s+',ad)
        if len(v)>1 and not tek(ad.lower()) and not re.match(r'^(peeled|washed|cleaned|seeded|chopped|cored|cooked|trimmed|boneless|soaked|deveined|shelled|rinsed|drained|toasted|crushed|skinned|minced|pitted|sliced|grated|roasted|dried|fresh|finely|deseeded|diced|cooled|softened|melted|salted)$',v[0].strip().lower()):alt=v;ve=1
    R=[]
    for i,x in enumerate(alt):
        if i and re.match(r'^(?:'+Q+r'|a |an |some |one )',x) and not re.match(r'^a (?:few|little)',x):
            y=cevir(x);R.append(([],y[0][0].lower()+y[0][1:] if y[0] else '',[],y[1]))
        else:R.append(adcevir(x))
    if any(r[3] is False for r in R):ok=False
    if len(alt)>1:
        # ortak son hazırlık ilk/son öbekten
        h=[x for r in R for x in r[2]]
        isim=(' ve ' if ve else ' veya ').join(' '.join(dict.fromkeys(r[0]+[r[1]])).strip() for r in R if r[1])
        if ve and len(alt)>2:isim=', '.join(' '.join(r[0]+[r[1]]) for r in R[:-1])+' ve '+' '.join(R[-1][0]+[R[-1][1]])
    else:h=list(R[0][2]);isim=' '.join(dict.fromkeys(R[0][0]+[R[0][1]])).strip()
    for x in p['hz']:
        y=ayrac(x)
        if y is None:
            for r0,t0 in SON:
                n0=re.sub(r0,'',x,flags=re.I)
                if n0!=x:
                    y0=ayrac(n0)
                    if y0 is not None:y=', '.join(z for z in(y0,t0) if z);break
        if y is None:
            r=adcevir(x)
            if r[3] is True and (r[1] or r[2]):y=', '.join(z for z in [' '.join(r[0]+[r[1]]).strip()]+r[2] if z)
        if y is None:BIL['~'+x.lower()]+=1;ok=ok and 'yari';y=''
        if y:h.append(y)
    liste=[]
    if p['hz'] and all(tek(x.lower()) for x in p['hz']) and R[0][3] is True and not re.search(r'preferably',l):
        liste=[S[tek(x.lower())] for x in p['hz']];h=[x for x in h if x not in liste]
    h+=[x for x in par if x]
    sz=[MOD.get(z,'o:')[2:] for z in p.get('sz',[]) if MOD.get(z,'').startswith('o:')]
    boy=[z for z in sz if z in('büyük','orta boy','küçük','çok büyük','jumbo','bütün','kalın','ince','tepeleme','bolca')]
    mik=''
    q=p.get('q');u=p.get('u');low=ad.lower()
    if q and q[0]=='few':mik='birkaç';q=None
    elif q and q[0]=='some':mik='biraz';q=None
    if met and (u in('cup','lb','oz','floz','pint','quart','gal','can','packet','piece','butterstick','jar','inch',None,'tbsp') ) and not (u=='tbsp') and not(u is None and q):
        k={'kg':('g',1000),'l':('ml',1000),'dl':('ml',100),'ml':('ml',1)}.get(met[1].lower(),('g',1))
        if u in('can','packet','jar','piece') and q:mik=adetyaz(q)+' '+AD[u];h.insert(0,' '.join(olcu(say(met[0])*k[1],k[0])))
        else:mik=aralik([met[0],None],k[1],k[0])
    elif q and u in OL:mik=aralik(q,OL[u][1],OL[u][0])
    elif q and u=='cup':
        c=low
        if SIVI.search(c) and not re.search(r'cheese|flour|chocolate',c):mik=aralik(q,240,'ml')
        else:
            for r,k in YOG:
                if re.search(r,c):mik=aralik(q,k,'g');break
            else:mik=(adetyaz([say(q[0])*1.2,None if q[1] is None else say(q[1])*1.2]))+' su bardağı'
    elif q and u=='butterstick':mik=aralik(q,113,'g')
    elif q and u in('inch','cm'):
        v=say(q[0])*(2.5 if u=='inch' else 1);mik=f"{yaz(round(v*2)/2)} cm'lik"
        if not isim.startswith('parça'):isim='parça '+isim
    elif q and u:mik=adetyaz(q)+' '+AD[u]
    elif u:mik=AD[u] if u not in('clove',) else ''
    elif q:
        n=adetyaz(q);mik=n if re.match(r'^(diş|tel|çay kaşığı|yarım|parça|\d|kare|pişirme|küp ekmek|kaşık)',isim) else n+' adet'
    if u=='clove' and not ad:isim='karanfil';mik=(adetyaz(q)+' adet') if q else '';ok=True
    if u=='head' and 'garlic' in low:mik=adetyaz(q)+' baş' if q else 'baş'
    if u=='can' and met is None:
        for x in p['par']:
            m=re.match(r'^(\d+(?:\.\d+)?)[- ]?(?:oz|ounce)',x)
            if m:h.insert(0,' '.join(olcu(float(m[1])*28.35,'g')));break
    if p.get('ek') and mik:
        a=p['ek'];k=a[1]
        if k in OL:mik+=' + '+aralik([a[0],None],OL[k][1],OL[k][0])
        elif k=='cup':mik+=' + '+aralik([a[0],None],240,'ml')
        elif k in AD:mik+=' + '+yaz(say(a[0]))+' '+AD[k]
    boyh=[z for z in boy if z not in isim]
    if boyh and (not u or u in('bunch','head','slice','clove','handful','piece','sprig','can')):mik=(mik+' '+' '.join(boyh)).strip() if u in('bunch','handful') else mik;isim=isim if u in('bunch','handful') else ' '.join(boyh+[isim])
    elif boyh and u in('tbsp','tsp') and boyh[0]=='tepeleme':mik=mik.replace('yemek kaşığı','tepeleme yemek kaşığı').replace('çay kaşığı','tepeleme çay kaşığı')
    if p.get('yak') and mik:mik='yaklaşık '+mik
    h=[x for x in dict.fromkeys(h) if x and x.lower() not in isim.lower()]
    t=(mik+' '+isim).strip()
    if liste:t+=', '+', '.join(liste)
    if h:t+=' ('+', '.join(h)+')'
    if not mik and t:t=t[0].replace('i','İ').upper()+t[1:] if t[0]!='i' else 'İ'+t[1:]
    return t,ok
if __name__=='__main__':
    import sys,random
    w=json.load(open('/tmp/aud/wb.json'))
    L=[x for r in w for x in r['L'] if not x.startswith('§')];c=collections.Counter()
    O=[(x,)+cevir(x) for x in L]
    for x in O:c[str(x[2])]+=1
    print(c);random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
    for x in random.sample(O,60):print(('' if x[2] is True else '?? ')+x[0]+'  →  '+x[1])
    json.dump(BIL.most_common(),open('/tmp/ce/bil.json','w'),ensure_ascii=False)
