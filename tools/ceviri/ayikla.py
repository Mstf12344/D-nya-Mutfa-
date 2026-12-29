"""Wikibooks malzeme satırlarını parçalar: miktar, ölçü, ad, hazırlık, ayraç içi"""
import re
Q=r'(?:\d+\s+\d+/\d+|\d+/\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔⅛⅜⅝⅞⅙⅕]|\d+(?:[.,]\d+)?|[½¼¾⅓⅔⅛⅜⅝⅞⅙⅕])'
UN=[('kg',r'kgs?|kilo(?:gram)?s?|kilos?'),('mg','mg'),('g',r'g|gr|grams?|gm|gms'),('lb',r'lbs?\.?|pounds?|#'),('floz',r'fl\.? ?oz\.?|fluid ounces?'),('oz',r'oz\.?|ounces?'),('ml',r'ml|mls|millilit(?:er|re)s?|cc'),('cl','cl|centilit(?:er|re)s?'),('dl','dl|decilit(?:er|re)s?'),('L',r'l|lit(?:er|re)s?'),('pint',r'pints?|pt\.?'),('quart',r'quarts?|qts?\.?'),('gal',r'gallons?|gal\.?'),
('cup',r'[Cc]ups?|CUPS?|c\.|C'),('tbsp',r'[Tt]bsps?\.?|TBSP|TBS|[Tt]able ?spoons?|[Tt]ablespoonfuls?|[Tt]bs\.?|Tbl\.?|T'),('dsp',r'dessertspoons?|dessert spoons?'),('tsp',r'[Tt]sps?\.?|TSP|[Tt]ea ?spoons?|[Tt]easpoonfuls?|t'),
('clove',r'cloves?'),('bunch',r'bunch(?:es)?'),('sprig',r'sprigs?'),('stalk',r'stalks?|ribs?|sticks?(?= (?:of )?(?:celery|lemon ?grass|cinnamon|rhubarb))'),('butterstick',r'sticks?(?= )'),('slice',r'slices?|rashers?'),('pinch',r'pinch(?:es)?|dash(?:es)?'),('can',r'cans?|tins?'),('jar',r'jars?'),('bottle',r'bottles?'),('packet',r'packets?|packages?|pkgs?\.?|envelopes?|sachets?|pack|packs|bags?|box(?:es)?|cartons?|containers?|tubs?'),('handful',r'handfuls?'),('ea',r'ea\.?|each|units?|nos?\.|count'),('piece',r'pieces?|chunks?|knobs?|lumps?|nubs?|strips?|cubes?(?= of)'),('head',r'heads?'),('leaf',r'leaves|leaf(?= of)'),('drop',r'drops?'),('sheet',r'sheets?'),('ear',r'ears?'),('cm',r'cm|centimet(?:er|re)s?'),('inch',r'(?:-)?inch(?:es)?|in\.|”|"'),('part',r'parts?'),('scoop',r'scoops?'),('wrap',r'wraps?|nylons?|mudus?|derica'),('fillet',r'fillets?(?= of)'),('loaf',r'loa(?:f|ves)(?= of)'),('glass',r'glass(?:es)?'),('serving',r'servings?|portions?')]
UR=[(k,re.compile(r'^(?:'+v+r')(?=$|[\s,.(/])\.?\s*',re.I if k not in('tbsp','tsp','cup') else 0)) for k,v in UN]
SZ=re.compile(r'^(?:(heaping|heaped|level|scant|generous|good|large|medium|small|big|medium-sized?|large-sized?|small-sized?|medium sized|medium-large|small-medium|extra[- ]large|jumbo|whole|full|thick|thin|thumb-size|very large|very small)\s+)',re.I)
WQ={'a few':'few','few':'few','several':'few','some':'some','half a':.5,'half an':.5,'half':.5,'a':1,'an':1,'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'eight':8,'ten':10,'dozen':12,'a dozen':12,'one dozen':12,'a couple':2,'a couple of':2}
def parca(l):
    o={'ham':l};l=re.sub(r'(?i)\b(green)/(spring) (onions?)',r'spring \3',l);l=re.sub(r'^[-*•]\s*','',l);s=re.sub(r'\s+',' ',l.replace('⁄','/').replace(' ',' ')).strip().rstrip('.')
    s=re.sub(r'^(?:about|approx(?:imately|\.)?|approx|around|~|≈|roughly|at least|up to)\s+',lambda m:o.__setitem__('yak',1) or '',s,flags=re.I)
    par=re.findall(r'\(([^()]*)\)',s);s=re.sub(r'\s*\([^()]*\)','',s).strip();o['par']=par
    m=re.match(r'^('+Q+r')(?:\s*(?:–|—|-|to|or)\s*('+Q+r'))?\s*(?:[x×]\s*)?(?=[^\d]|$)',s)
    if m: o['q']=[m.group(1),m.group(2)];s=s[m.end():]
    else:
        m=re.match(r'^(a couple of|a couple|a few|half an?|a dozen|one dozen|several|some|few|half|one|two|three|four|five|six|eight|ten|dozen|an?)\s+',s,re.I)
        if m: o['q']=[WQ[m.group(1).lower()],None];s=s[m.end():]
    s=re.sub(r'^dozen\s+',lambda m:o.__setitem__('duz',1) or '',s)
    for _ in range(3):
        m=SZ.match(s)
        if m: o.setdefault('sz',[]).append(m.group(1).lower());s=s[m.end():]
        else:break
    if 'q' in o or re.match(r'^(pinch|dash|handful|bunch|sprig|clove|knob|drop|slice)',s,re.I):
        for k,r in UR:
            m=r.match(s)
            if m and (m.end()<len(s) or k in('clove',)): 
                o['u']=k;s=s[m.end():];break
        # ikinci ölçü: "1 lb / 450 g" veya "/ 200 g"
        m=re.match(r'^(?:/|or|,)\s*('+Q+r')(?:\s*[–-]\s*'+Q+r')?\s*(kg|g|ml|L|l|grams?)\b\s*',s)
        if m: o['metr']=(m.group(1),m.group(2));s=s[m.end():]
        m=re.match(r'^(?:plus|\+|and|&)\s*('+Q+r')\s*',s)
        if m:
            t=s[m.end():]
            for k,r in UR:
                n=r.match(t)
                if n:o['ek']=(m.group(1),k);s=t[n.end():];break
    s=re.sub(r'^(?:of the|of)\s+','',s,flags=re.I)
    for _ in range(3):
        m=SZ.match(s)
        if m: o.setdefault('sz',[]).append(m.group(1).lower());s=s[m.end():]
        else:break
    p=[x.strip() for x in re.split(r'\s*(?:,|;| – | — | - |: )\s*',s) if x.strip()]
    o['ad']=(p[0] if p else '');o['hz']=p[1:]
    return o
