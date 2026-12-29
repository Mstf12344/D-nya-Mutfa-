"""Tencere bölümünün malzeme görselleri: hepsi burada, matematikle çizilir (fotoğraf yok, telif yok).
   python3 tools/malzeme/ciz.py  ->  tezgah/malzeme.webp (atlas) + js/tencere.js içindeki sıra listesi ekrana yazılır"""
import numpy as np, re, sys, os
from scipy.ndimage import gaussian_filter as gf, map_coordinates
from PIL import Image
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); S=256; C=112; SUT=12
ax=np.linspace(-1,1,S); X,Y=np.meshgrid(ax,ax); PX=2/S
L=np.array([-.46,-.62,.64]); L/=np.linalg.norm(L); Hh=L+np.array([0,0,1]); Hh/=np.linalg.norm(Hh)
R=np.random.RandomState(7)
def hx(c): return np.array([int(c[i:i+2],16) for i in (1,3,5)])/255.
def gur(s,k=1):
    n=gf(R.randn(S,S),s,mode='wrap'); return k*n/n.std()
def yum(d,w=1.6): return np.clip(d/(w*PX)+.5,0,1)
def bos(): return np.zeros((S,S,4))
def ust(t,k,golge=.42):
    rgb,a=k[...,:3],k[...,3]
    if golge:
        g=np.roll(gf(a,7),(9,6),(0,1))*golge*(1-a*.0); ta=t[...,3]; na=g+ta*(1-g); t=np.dstack([t[...,:3]*(ta*(1-g)/np.maximum(na,1e-6))[...,None],na])
    ta=t[...,3]; na=a+ta*(1-a)
    return np.dstack([(rgb*a[...,None]+t[...,:3]*(ta*(1-a))[...,None])/np.maximum(na,1e-6)[...,None],na])
def boya(h,alb,a,spec=.25,parlak=26,amb=.5,kab=0):
    if kab is not None and not np.isscalar(kab): h=h+kab
    gy,gx=np.gradient(h,PX); n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2)[...,None]
    d=np.clip(n@L,0,1); s=np.clip(n@Hh,0,1)**parlak
    alb=np.asarray(alb,float); alb=np.broadcast_to(alb,(S,S,3)) if alb.ndim==1 else alb
    return np.dstack([np.clip(alb*(amb+.72*d)[...,None]+spec*s[...,None],0,1),a])
def don(cx,cy,r): c,s=np.cos(r),np.sin(r); u,v=X-cx,Y-cy; return u*c+v*s,-u*s+v*c
def kub(cx,cy,rx,ry,r=0,p=2,h=.5,dal=0):
    u,v=don(cx,cy,r); d=(np.abs(u/rx)**p+np.abs(v/ry)**p)**(1/p)
    if np.ndim(dal): d=d+dal
    return h*np.sqrt(np.clip(1-d**2,0,1)),yum((1-d)*min(rx,ry)),u/rx,v/ry,d
def egri(P,r,n=60):
    P=np.array(P,float); t=np.linspace(0,1,n)
    if len(P)==3: Q=np.outer((1-t)**2,P[0])+np.outer(2*t*(1-t),P[1])+np.outer(t*t,P[2])
    elif len(P)==4: Q=np.outer((1-t)**3,P[0])+np.outer(3*t*(1-t)**2,P[1])+np.outer(3*t*t*(1-t),P[2])+np.outer(t**3,P[3])
    else: Q=np.array([np.interp(t,np.linspace(0,1,len(P)),P[:,k]) for k in (0,1)]).T
    D=np.full((S,S),9.); T=np.zeros((S,S)); W=np.zeros((S,S)); rr=r if callable(r) else (lambda q:r)
    best=np.full((S,S),9.)
    for i in range(n-1):
        a,b=Q[i],Q[i+1]; ab=b-a; l=ab@ab+1e-9; q=np.clip(((X-a[0])*ab[0]+(Y-a[1])*ab[1])/l,0,1); dx,dy=X-a[0]-q*ab[0],Y-a[1]-q*ab[1]; tt=(i+q)/(n-1); d=np.hypot(dx,dy); k=d/np.maximum(rr(tt),1e-3)
        m=k<best; best=np.where(m,k,best); D=np.where(m,d,D); T=np.where(m,tt,T); W=np.where(m,np.sign(ab[0]*dy-ab[1]*dx)*k,W)
    ry=np.maximum(rr(T),1e-3); return ry*np.sqrt(np.clip(1-best**2,0,1)),yum((1-best)*ry),T,W
def kar(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def leke(c,k=.08,s=5): return np.clip(hx(c)*(1+gur(s,k)[...,None]),0,1)
def yolda(P,c,r,spec=.3,c2=None,kab=0,t=None,golge=.42,parlak=26):
    h,a,T,W=egri(P,r); alb=leke(c,.05) if c2 is None else kar(leke(c,.05),leke(c2,.05),np.clip(T,0,1)); return ust(bos() if t is None else t,boya(h,alb,a,spec,parlak,kab=kab),golge)
# --- aileler
def dilim(kab,et,rim=.1,cek=None,cekr=.55,n=0,halka=None,rx=.82,ry=.82):
    w=gur(16,.012); h,a,u,v,d=kub(0,0,rx,ry,0,2,.16,w); al=leke(et,.04,8)
    if halka is not None:
        q=(np.sin(d*halka[1]*np.pi*2)*.5+.5)**2; al=kar(al,np.broadcast_to(hx(halka[0]),(S,S,3)),q*.55)
    al=kar(al,np.broadcast_to(hx(kab),(S,S,3)),np.clip((d-(1-rim))/.03,0,1)); t=ust(bos(),boya(h,al,a,.22,18))
    for i in range(n):
        g=i/n*2*np.pi+.2; k=cekr*(rx+.0); hh,aa,*_=kub(np.cos(g)*k,np.sin(g)*k*ry/rx,.1,.042,g,2,.05); t=ust(t,boya(hh,hx(cek),aa*.9,.3),.15)
    return t
def yaprak(c,c2,en=.36,r=-.6,dal=0,loplu=0,boy=.86,t=None,cx=0,cy=0,dis=0):
    u,v=don(cx,cy,r); q=np.clip(u/boy,-1,1); w=en*np.clip(1-q**2,0,1)**.62*(1-.22*q)
    if loplu: w=w*(1+loplu*np.sin(q*13+1.2))
    if dis: w=w+dis*np.sin(q*46+gur(7,.6))
    k=np.abs(v)/np.maximum(w,1e-3); a=yum(w-np.abs(v))*(np.abs(u)<boy); dam=np.exp(-(np.abs(v)/.014)**2)+.7*np.exp(-((np.abs((u*1.0-np.abs(v)*.9)*7.5%1-.5))/.09)**2)*(k<.93)
    h=.13*np.sqrt(np.clip(1-k**2,0,1))-.022*np.clip(dam,0,1)+gur(5,.004); al=kar(leke(c,.08,6),np.broadcast_to(hx(c2),(S,S,3)),np.clip(dam,0,1)*.6)
    return ust(bos() if t is None else t,boya(h,al,a,.22,14))
def tane(n,rx,ry,c,var=.1,yay=.62,p=2,h=None,spec=.3,ek=None):
    t=bos(); P=[]
    for _ in range(6000):
        if len(P)>=n: break
        q=R.uniform(-yay,yay,2)
        if np.hypot(*q)<yay and all(np.hypot(*(q-z))>min(rx,ry)*1.5 for z in P): P.append(q)
    for x,y in P:
        g=R.uniform(0,np.pi); hh,a,u,v,d=kub(x,y,rx,ry,g,p,h or min(rx,ry)*.9); al=np.clip(hx(c)*(1+R.randn()*var),0,1); al=np.broadcast_to(al,(S,S,3))
        if ek=='yarik': al=kar(al,al*.45,np.exp(-(v/.16)**2)*(np.abs(u)<.86))
        t=ust(t,boya(hh,al,a,spec),.3)
    return t
def toz(c,k=.34,kaba=2.2):
    w=gur(12,.05)+gur(4,.03); d=np.hypot(X,Y)/.78+w; m=np.clip(1-d,0,1); a=np.clip(yum((1-d)*.6,14),0,1)
    ks=(gur(1.0)>1.55)*np.clip((1.16-d)*8,0,1)*(d>.86); a=np.maximum(a,ks*.9); return ust(bos(),boya(.42*m**.8+gur(1.7,.0052*kaba)*(m>0),leke(c,.07,2),a,.05,8,.56),.34)
SV=[0]
def sivi(c,c2=None,spec=.75,damla=1,r=.66):
    SV[0]+=1; dn=SV[0]*2.4; g=np.arctan2(Y,X)+dn; q=1+.1*np.sin(3*g+.6)+.07*np.sin(5*g+2.1)+.04*np.sin(8*g); d=np.hypot(X,Y)/(r*q); h=.2*(1-np.clip(d,0,1)**5)**.5; a=yum((1-d)*r); al=kar(leke(c2 or c,.02),leke(c,.03),np.clip(d*1.1,0,1)); t=ust(bos(),boya(h,al,a,spec,60,.62),.3)
    if damla:
        for q0,uz,z in((-.6+dn*1.7,.88,.1),(2.5+dn*1.7,.9,.075),(.9+dn*1.7,.94,.055)):
            x,y=np.cos(q0)*uz,np.sin(q0)*uz; hh,aa,*_=kub(x,y,z,z,0,2,z*.8); t=ust(t,boya(hh,hx(c),aa,spec,60,.62),.25)
    return t
def krem(c,donus=2.2,r=.72,spec=.35):
    d=np.hypot(X,Y)/r; g=np.arctan2(Y,X); d=d+.022*np.sin(3*g+1)+.014*np.sin(7*g); f=np.sin(g+d*donus*2*np.pi)*np.clip(d*3.2,0,1); h=.46*np.sqrt(np.clip(1-d**2,0,1))+.055*f*np.clip(1-d,0,1)**.3*(d>.06); return ust(bos(),boya(h,leke(c,.025),yum((1-d)*r),spec,22,.56))
def kup(n,c,b=.3,spec=.16,kab=.006,yuv=6,yer=((-.3,-.26),(.34,-.12),(-.06,.4))):
    t=bos()
    for i,(x,y) in enumerate(yer[:n]):
        g=R.uniform(-.5,.5); h,a,u,v,d=kub(x,y,b,b,g,yuv,.26); h=np.minimum(h,.2); t=ust(t,boya(h,leke(c,.04),a,spec,16,kab=gur(3,kab)),.4)
    return t
def erist(c,r,n=13,spec=.3):
    t=bos()
    for i in range(n):
        g=R.uniform(0,6.28); k=R.uniform(.34,.66); P=[(np.cos(g+z)*k*(1+.14*np.sin(3*z+i)),np.sin(g+z)*k*(1+.14*np.cos(2*z+i))) for z in np.linspace(0,R.uniform(2.6,4.6),26)]; t=ust(t,boya(*[(lambda h,a:(h,leke(c,.04),a))(*egri(P,r)[:2])][0],spec),.3)
    return t
def eski(ad,hue=None):
    im=Image.open(f'{KOK}/tezgah/m-{ad}.webp').convert('RGBA').resize((S,S),Image.LANCZOS); a=np.asarray(im)/255.
    if hue is not None: a=a.copy(); a[...,:3]=np.clip(a[...,:3]@np.array(hue),0,1)
    return a
def et(c,yag,mer=.5,kemik=0,rx=.78,ry=.58):
    w=gur(18,.07); h,a,u,v,d=kub(0,0,rx,ry,-.35,2.4,.3,w); h=np.minimum(h,.2); m=np.clip((np.abs(gur(6))<.16)*mer,0,1); m=gf(m,1); al=kar(leke(c,.1,4),np.broadcast_to(hx(yag),(S,S,3)),np.clip(m+np.clip((d-.88)/.05,0,1)*(v<.25),0,1)); t=ust(bos(),boya(h,al,a,.22,16,kab=gur(2.4,.005)))
    if kemik: hh,aa,*_=kub(.3,.1,.13,.1,.4,2,.09); t=ust(t,boya(hh,hx('#EFE2CC'),aa,.2),.3)
    return t
def but(c,c2):
    t=yolda([(.2,.16),(.62,.6)],'#F0E4D0',.075); 
    for x,y in((.6,.72),(.74,.6)): hh,a,*_=kub(x,y,.1,.09,0,2,.1); t=ust(t,boya(hh,hx('#F4EADA'),a,.25),.2)
    h,a,T,W=egri([(-.34,-.34),(-.05,-.02),(.36,.34)],lambda q:.5-.36*q**1.3); al=kar(leke(c,.1,9),leke(c2,.12,6),np.clip(gur(16,.3)+.4,0,1)); return ust(t,boya(h*.8,al,a,.42,20,kab=gur(3,.006)))
G={}
def m(ad,su):
    def f(fn): G[ad]=(fn,su); return fn
    return f
def d(ad,su,fn): G[ad]=(fn,su)
# --- sebze, meyve
d('sogan','#E9D9B8',lambda:dilim('#8E3A66','#F5EAF0',.07,halka=('#C98BB0',5.2)))
@m('sarimsak','#F0E7CF')
def _():
    t=bos()
    for x,y,r in((-.26,-.1,-.5),(.3,.06,.35),(.0,.36,1.4)):
        u,v=don(x,y,r); q=np.clip((u+.46)/.92,0,1); w=.24*np.sin(np.pi*q**.72)**.8; k=np.abs(v)/np.maximum(w,1e-3); h=w*np.sqrt(np.clip(1-k**2,0,1)); a=yum(w-np.abs(v))*(np.abs(u)<.46); al=kar(leke('#F6EEDC',.03),leke('#C9A0B4',.05),np.clip(np.sin(v*70)*.5-.1,0,1)*.6*(q<.7)); t=ust(t,boya(h,al,a,.35,24),.4)
    return t
d('domates','#D9432A',lambda:eski('domates'))
@m('patates','#E6CF95')
def _():
    h,a,u,v,q=kub(0,0,.74,.56,-.5,2.2,.5,gur(22,.05)); al=leke('#C99B5C',.09,7); al=kar(al,leke('#7E5A2E',.1),np.clip(gur(2.2)-1.9,0,1)); t=ust(bos(),boya(h,al,a,.14,12,kab=gur(5,.006)))
    for x,y in((-.3,.1),(.22,-.2),(.3,.24),(-.05,-.3)): hh,aa,*_=kub(x,y,.05,.022,-.4,2,-.03); t=ust(t,boya(hh,hx('#8A6231'),aa*.8,0),0)
    return t
@m('havuc','#E88A2C')
def _():
    t=bos()
    for z in(-.34,-.12,.12,.3): t=yolda([(-.52,-.5),(-.72+z*.3,-.72-z*.3),(-.86+z*.9,-.9+abs(z)*.3-z*.35)],'#4E8B33',.035,t=t)
    h,a,T,W=egri([(-.5,-.48),(.0,.05),(.74,.76)],lambda q:.25*(1-q)**.62+.02); return ust(t,boya(h-.012*(np.sin(T*70+W)>.86)*(np.abs(W)<.8),leke('#EE7D22',.07,6),a,.3,20))
@m('patlican','#7B4A63')
def _():
    h,a,T,W=egri([(-.44,-.42),(-.02,-.06),(.38,.36)],lambda q:.2+.24*np.sin(np.clip(q,0,1)*1.75)); t=ust(bos(),boya(h,leke('#3B1C46',.06),a,.85,40)); 
    t=yolda([(-.56,-.54),(-.78,-.8)],'#6E8B3D',.055,t=t)
    for g in(-.6,.1,.8,-1.4): t=yaprak('#5F8037','#8FAE55',.1,.78+g*.55,boy=.24,t=t,cx=-.42+g*.12,cy=-.42-g*.12)
    return t
d('biber','#9DBB4A',lambda:eski('biber'))
@m('aci_biber','#C8301C')
def _():
    t=yolda([(-.56,-.5),(-.72,-.68),(-.82,-.62)],'#5C8A2F',.045); return yolda([(-.56,-.52),(.24,-.5),(.1,.3),(.74,.62)],'#D0241A',lambda q:.17*(1-q)**.5+.012,.85,t=t,parlak=44)
d('salatalik','#B9CF8E',lambda:dilim('#2F6B2C','#D8EBB6',.08,'#F1F6DA',.42,9))
@m('ispanak','#5E8A3A')
def _(): return yaprak('#3C7A2C','#A9CC7D',.36,-.95,cx=.16,cy=.06,boy=.76,t=yaprak('#2F6B26','#9CC270',.34,-2.1,cx=-.18,cy=.0,boy=.76))
@m('lahana','#D5DDA0')
def _():
    g=np.arctan2(Y,X); q=.8*(1+.05*np.sin(9*g)+.035*np.sin(21*g+1)); d_=np.hypot(X,Y)/q; dam=np.zeros((S,S))
    for z in np.linspace(-1.25,1.25,7): u,v=don(0,.7,-np.pi/2+z*.62); dam=np.maximum(dam,np.exp(-(v/(.03*(1.3-u*.5)))**2)*(u>0))
    return ust(bos(),boya(.22*np.sqrt(np.clip(1-d_**2,0,1))+.03*dam+gur(6,.012),kar(leke('#B9D585',.06,7),leke('#EEF3D3',.02),np.clip(dam*.85+(d_<.0),0,1)),yum((1-d_)*q),.2,14))
@m('kabak','#C8D48A')
def _():
    h,a,T,W=egri([(-.6,-.52),(0,.0),(.6,.54)],lambda q:.21+.05*q); s=np.clip(np.sin(W*9)*.6+gur(5,.3),0,1); t=yolda([(-.6,-.52),(-.76,-.68)],'#8A9A4E',.085); return ust(t,boya(h,kar(leke('#3F7A2E',.06),leke('#8DB55A',.06),s),a,.4,24))
d('mantar','#CDB79A',lambda:eski('mantar'))
@m('avokado','#A9BE5A')
def _():
    u,v=don(0,0,-.5); q=np.hypot(u/.58,v/.78+.0)+.16*(-v)*(v<0)*1.1; h=.2*(1-np.clip(q,0,1)**6)**.5; al=kar(leke('#F2EBA0',.02),leke('#9CC24D',.03),np.clip((q-.42)/.45,0,1)); al=kar(al,leke('#2E3B1C',.1),np.clip((q-.93)/.03,0,1)); t=ust(bos(),boya(h,al,yum((1-q)*.6),.3)); hh,a,*_=kub(.06,.13,.25,.25,0,2,.26); return ust(t,boya(hh,leke('#7A4A25',.08),a,.55,30),.3)
@m('fasulye_filizi','#EDE9D2')
def _():
    t=bos()
    for i in range(7): x=-.6+i*.2; t=yolda([(x,-.5+R.uniform(-.1,.1)),(x+R.uniform(-.3,.3),0),(x+R.uniform(-.2,.2),.62)],'#F4F1E4',.036,t=t); hh,a,*_=kub(x,-.54+R.uniform(-.06,.06),.075,.055,R.uniform(0,3),2,.06); t=ust(t,boya(hh,hx('#E4C94F'),a,.4),.2)
    return t
@m('taze_fasulye','#7FA34A')
def _():
    t=bos()
    for i,z in enumerate((-.34,-.02,.3)): t=yolda([(-.7+z*.5,-.38+z),(.0,.12+z*.9),(.7+z*.2,-.3+z)],('#4F8F2E','#5E9F38','#478429')[i],lambda q:.075*np.sin(np.pi*np.clip(q,.04,.96))**.35,.45,kab=gur(9,.01),t=t)
    return t
@m('yesil_sogan','#9FBE62')
def _():
    t=bos()
    for z in(-.24,.0,.24): t=yolda([(-.6+z,.64+z*.4),(-.05+z*.5,.0+z),(.56+z*.9,-.72+z)],'#F6F5E6',lambda q:.085-.03*q,.35,'#2F7A2A',t=t)
    return t
d('maydanoz','#6E9A3F',lambda:eski('maydanoz')); d('kisnis','#7FAE48',lambda:eski('maydanoz',[[.9,.0,.02],[.12,1.12,.05],[0,.0,.9]])[:,::-1]); d('feslegen','#5F9440',lambda:ust(ust(bos(),np.asarray(Image.fromarray((eski('feslegen')*255).astype('uint8')).rotate(38,translate=(-34,6)))/255.),np.asarray(Image.fromarray((eski('feslegen')*255).astype('uint8')).rotate(-34,translate=(34,10)))/255.))
@m('otlar','#7C8F55')
def _():
    t=yolda([(-.6,.66),(-.1,.05),(.6,-.68)],'#7A5A35',.022)
    for i in range(13):
        q=i/12; x,y=-.52+q*1.1,.56-q*1.2
        for s in(-1,1): t=yaprak('#5C7A3C','#93AC6B',.055,-.83+s*1.05,boy=.17,t=t,cx=x+s*.1,cy=y+s*.1)
    return t
d('limon','#EBD75A',lambda:eski('limon')); d('portakal','#EE9A33',lambda:eski('limon',[[1.02,.0,.0],[0,.68,.0],[-.02,-.02,.42]])); d('nar','#B51F3A',lambda:eski('nar'))
@m('zencefil','#D9BC7C')
def _():
    t=bos()
    for x,y,a_,b_,r in((-.36,.2,.36,.2,.5),(.42,-.2,.32,.18,-.7),(.2,.42,.26,.16,.9),(.02,.04,.46,.24,-.25)): h,a,u,v,q=kub(x,y,a_,b_,r,2.2,.24,gur(14,.05)); t=ust(t,boya(h-.01*(np.sin(u*26)>.8),leke('#CFA468',.08,5),a,.12,12,kab=gur(4,.005)),.3)
    return t
@m('limon_otu','#D8D79A')
def _():
    t=bos()
    for z in(-.26,.0,.27): t=yolda([(-.62+z,.68+z*.3),(.6+z*.6,-.7+z*.7)],'#EFE6C4',lambda q:.095-.045*q,.35,'#8FB05A',t=t)
    return t
@m('asma_yapragi','#7F9446')
def _():
    g=np.arctan2(Y-.1,X); r=.5+.2*np.abs(np.cos(2.5*(g+np.pi/2)))**1.3+.025*np.sin(38*g); dd=np.hypot(X,Y-.1)/r; dam=np.zeros((S,S))
    for z in(-2.5,-1.25,0,1.25,2.5): u,v=don(0,.1,-np.pi/2+z*.98); dam=np.maximum(dam,np.exp(-(v/.014)**2)*(u>0))
    return ust(yolda([(0,.1),(.05,.6),(.0,.86)],'#A0A85A',.025),boya(.09*np.sqrt(np.clip(1-dd**2,0,1))-.014*dam+gur(5,.006),kar(leke('#6E8B35',.08,6),leke('#C2CD85',.03),dam*.8),yum((1-dd)*r),.14,12))
@m('kereviz','#C5D68A')
def _():
    t=bos()
    for z in(-.2,.2): h,a,T,W=egri([(-.6+z,.62+z*.5),(.0+z*.5,.05+z),(.52+z,-.6+z)],.15); t=ust(t,boya(h*.7+.012*np.sin(W*16),kar(leke('#DDE8B4',.03),leke('#8FBE55',.05),T),a,.35)); t=yaprak('#4F9034','#A9CC7D',.16,-.9+z,boy=.24,t=t,cx=.6+z,cy=-.68+z,dis=.02)
    return t
@m('pirasa','#C9D596')
def _():
    h,a,T,W=egri([(-.62,.6),(.6,-.6)],lambda q:.19+.05*q); al=kar(leke('#F8F6E8',.02),leke('#4C8B3A',.07),np.clip((T-.3)*1.7,0,1)); return ust(bos(),boya(h*.8+.01*np.sin(W*18)*T,al,a,.3))
@m('marul','#B9CE7C')
def _(): return yaprak('#7DB83C','#E3F0B8',.56,-1.25,boy=.84,dis=.035,loplu=.06)
@m('brokoli','#6F9A48')
def _():
    t=yolda([(.0,.74),(.0,.1)],'#A7C46A',lambda q:.17+.05*q,.2)
    for x,y,r in((-.42,-.06,.26),(.42,-.04,.26),(-.2,-.36,.28),(.24,-.36,.28),(0,-.06,.3)): hh,a,u,v,q=kub(x,y,r,r,0,2,r*.9,gur(5,.05)); t=ust(t,boya(hh,leke('#3E7D34',.14,2.4),a,.08,10,kab=gur(2.6,.016)),.35)
    return t
d('bezelye','#8DB650',lambda:tane(8,.19,.19,'#74B43A',.07,.62,spec=.5))
@m('misir','#EBCB55')
def _():
    h,a,T,W=egri([(-.58,.52),(.56,-.5)],lambda q:.27*np.sin(np.pi*np.clip(.16+q*.76,0,1))**.45); ph=np.arcsin(np.clip(W,-1,1)); k=np.abs(np.sin(T*36))**.6*np.abs(np.sin(ph*6.5+1.57))**.6; t=yaprak('#7FAE45','#BBD583',.2,2.55,boy=.5,cx=-.5,cy=.36); return ust(t,boya(h+.035*k,kar(leke('#D9A21E',.05),leke('#F8D84E',.04),k),a,.4,24))
@m('balkabagi','#E8963A')
def _():
    g=np.arctan2(Y,X); dl=np.abs(np.cos(g*5)); q=.74+.07*dl; dd=np.hypot(X,Y)/q; t=ust(bos(),boya(.42*np.sqrt(np.clip(1-dd**2,0,1))*(.72+.28*dl**.6),leke('#E77F1E',.06,6),yum((1-dd)*q),.35,20)); return yolda([(0,0),(.05,-.12),(.17,-.2)],'#7C7A3A',.075,t=t)
d('pancar','#8E1F4A',lambda:dilim('#5A1233','#A3204F',.06,halka=('#D65B8A',4.6)))
@m('tatli_patates','#E59A55')
def _():
    h,a,T,W=egri([(-.62,.46),(-.05,.0),(.62,-.44)],lambda q:.3*np.sin(np.pi*np.clip(.05+q*.9,0,1))**.7+.01); return ust(bos(),boya(h,leke('#B5583A',.1,5),a,.16,14,kab=gur(6,.01)))
d('zeytin','#6E6A38',lambda:eski('zeytin'))
@m('dereotu','#7C9F4A')
def _():
    t=yolda([(-.1,.8),(.0,.1),(.1,-.76)],'#6C9A3C',.02)
    for i in range(11):
        q=i/10; y=.5-q*1.16
        for s in(-1,1):
            u=.56*(1-q*.62); t=yolda([(.0,y),(s*u*.5,y-.1),(s*u,y-.3)],'#5F9434',.012,t=t,golge=.12)
            for z in(.45,.7,.95): t=yolda([(s*u*z,y-.28*z**1.4),(s*u*z+s*.05,y-.28*z**1.4-.15)],'#6BA23B',.009,t=t,golge=0)
    return t
@m('elma','#E2C27A')
def _():
    g=np.arctan2(Y,X); q=.72*(1+.03*np.cos(5*g)); dd=np.hypot(X,Y)/q; h=.5*np.sqrt(np.clip(1-dd**2,0,1))-.3*np.exp(-(dd/.2)**2); al=kar(leke('#C8242B',.06,4),leke('#E9C65A',.05),np.clip(gur(26,.3)+.2+np.sin(g*22+gur(8,.6))*.1,0,1)); t=ust(bos(),boya(h,al,yum((1-dd)*q),.6,30)); t=yolda([(0,.02),(.04,-.14),(.15,-.28)],'#5B3A1E',.03,t=t); return yaprak('#5F9A35','#A9CC7D',.12,-.4,boy=.25,t=t,cx=.33,cy=-.33)
@m('muz','#EBD98A')
def _(): 
    t=yolda([(-.76,-.34),(-.45,.55),(.36,.68),(.8,-.2)],'#F2CC38',lambda q:.03+.18*np.sin(np.pi*np.clip(q,0,1))**.5,.35); return yolda([(.79,-.18),(.83,-.34)],'#6B4A1E',.036,t=yolda([(-.76,-.34),(-.77,-.4)],'#4A3318',.04,t=t))
@m('cilek','#D8364A')
def _():
    u,v=X,Y-.08; w=.56*np.clip(1-((v+.1)/.72)**2,0,1)**.5*(1-.34*np.clip(v+.3,0,1)); k=np.abs(u)/np.maximum(w,1e-3); h=.44*np.sqrt(np.clip(1-k**2,0,1))*np.clip(w*2,0,1); a=yum(w-np.abs(u))*(np.abs(v+.1)<.72); sd=(np.cos(u*24)*np.cos(v*20+np.floor(u*24/np.pi+.5)*np.pi)>.9); t=ust(bos(),boya(h-.02*gf(sd*1.,1.4),kar(leke('#D31C2E',.05),leke('#F3D06B',.0),gf(sd*1.,.8)),a,.55,30))
    for g in(-2.7,-2.2,-1.57,-.95,-.45): t=yaprak('#4F8F2E','#9CC270',.09,g,boy=.24,t=t,cx=np.cos(g)*.2,cy=-.6+np.sin(g)*.1)
    return t
@m('tropik','#F0AF3E')
def _():
    h,a,u,v,q=kub(0,0,.8,.6,-.6,2.1,.26); h=np.minimum(h,.22); gx=np.abs(np.sin(u*8.6)),np.abs(np.sin(v*6.6)); k=np.minimum(*gx); al=kar(leke('#D98A16',.04),leke('#F9B92F',.03),np.clip(k*3,0,1)); al=kar(al,leke('#B9402B',.05),np.clip((q-.9)/.04,0,1)); return ust(bos(),boya(h+.05*np.clip(k*2.4,0,1)*(q<.88),al,a,.4))
# --- et
d('tavuk','#E4C07A',lambda:but('#C77A2C','#E6A34E')); d('hindi','#D3A768',lambda:but('#8E4A1E','#B86B2D'))
@m('kiyma','#B5694A')
def _():
    t=bos()
    for i in range(34): g=R.uniform(0,6.28); k=R.uniform(0,.5)**.8; x,y=np.cos(g)*k,np.sin(g)*k; b=R.uniform(-.24,.24,4); t=yolda([(x+b[0],y+b[1]),(x,y),(x+b[2],y+b[3])],('#C2504A','#D06A60','#B5423F','#E0A79C')[i%4 if i%7 else 3],.062,.35,t=t,golge=.26)
    return t
d('dana_eti','#9C4A35',lambda:et('#9E2A2B','#F1DCCB',.7)); d('kuzu','#A85A42',lambda:et('#A63A3C','#F6E6D6',.35,1,.7,.6)); d('domuz','#E2A79A',lambda:et('#E79A98','#F8E4DA',.18,1,.72,.64))
@m('pastirma','#C06A4C')
def _():
    t=bos()
    for z in(-.3,.12,.5):
        h,a,T,W=egri([(-.78,z-.1),(-.4,z-.26),(-.1,z+.12),(.3,z-.24),(.78,z+.04)],.15); s=np.clip(np.sin(W*4.2+1+gur(14,.4))*1.6,0,1); t=ust(t,boya(np.minimum(h,.07)+.03*np.sin(T*22),kar(leke('#B23B32',.08,4),leke('#F3D6C2',.04,4),s),a,.4),.4)
    return t
@m('karides','#F09A6E')
def _():
    h,a,T,W=egri([(.42,-.52),(-.74,-.62),(-.62,.62),(.34,.5)],lambda q:.24*(1-q)**.42+.05); s=np.clip(np.sin(T*44)*2-.6,0,1); t=bos()
    for g in(-.35,.1,.55): t=yaprak('#EE7446','#F9B48E',.09,g,boy=.22,t=t,cx=.5,cy=.5+g*.18)
    for z in np.linspace(.18,.6,5): t=yolda([(-.2+z*.25,-.3+z*.75),(.0+z*.3,-.2+z*.62)],'#F2A27E',.022,t=t,golge=.15)
    return ust(t,boya(h+.018*s,kar(leke('#F6A98A',.04),leke('#EA6A3E',.05),s*.8),a,.55,30))
@m('sucuk','#B5452E')
def _():
    t=bos()
    for x,y in((-.32,-.3),(.36,-.12),(-.08,.38)):
        h,a,u,v,q=kub(x,y,.36,.36,0,2,.1); b=gf((gur(3.2)>1.0)*1.,1); al=kar(leke('#A8301F',.1,3),leke('#F0CDB4',.04),np.clip(b,0,1)*.85); al=kar(al,leke('#6E1D14',.1),np.clip((q-.92)/.04,0,1)); t=ust(t,boya(h,al,a,.35))
    return t
@m('balik','#F0B49A')
def _():
    h,a,u,v,q=kub(0,0,.8,.5,-.35,3.2,.3); h=np.minimum(h,.2); s=np.exp(-((np.abs((u*4.2+np.abs(v)*1.3)%1-.5))/.075)**2); al=kar(leke('#F07F55',.04,6),leke('#FBD8C6',.02),s*.85); al=kar(al,leke('#8C8F96',.1),np.clip((v-.86)/.04,0,1)); return ust(bos(),boya(h-.012*s,al,a,.4))
@m('deniz_urunu','#E0D3BE')
def _():
    t=bos()
    for x,y,r in((-.34,-.28,.32),(.3,-.36,.26)): dd=np.hypot(X-x,Y-y); k=np.abs(dd-r*.74)/(r*.3); t=ust(t,boya(.12*np.sqrt(np.clip(1-k**2,0,1)),leke('#F6E6DA',.03),yum((1-k)*r*.3),.5))
    u,v=don(.06,.36,-.35); w=.27*np.sin(np.pi*np.clip((u+.6)/1.2,0,1)**.7)**.75; k=np.abs(v)/np.maximum(w,1e-3); q=np.clip(1-k,0,1); al=kar(leke('#1E2230',.1),leke('#4A5570',.08),np.clip(np.sin((np.hypot(u+.6,v))*44)*.5,0,1)); return ust(t,boya(w*np.sqrt(np.clip(1-k**2,0,1)),al,yum(w-np.abs(v))*(np.abs(u)<.6),.7,34))
# --- süt, yumurta
@m('yumurta','#F6E3A0')
def _():
    g=np.arctan2(Y,X); q=.72*(1+.08*np.sin(3*g+1)+.06*np.sin(5*g)); dd=np.hypot(X,Y)/q; t=ust(bos(),boya(.09*(1-np.clip(dd,0,1)**4)**.5,leke('#FDFBF4',.012),yum((1-dd)*q),.35)); h,a,*_=kub(.04,-.04,.3,.3,0,2,.24); return ust(t,boya(h,leke('#F6A81C',.03),a,.75,46),.18)
d('sut','#FBF7EC',lambda:sivi('#FBFAF5',spec=.35)); d('tereyagi','#F3DE8C',lambda:kup(2,'#F6DB72',.36,.35,.003,9,((-.26,-.16),(.28,.24)))); d('yogurt','#FAF5E8',lambda:krem('#FBF9F2')); d('krema','#FAF0D8',lambda:krem('#F9EFD6',2.8)); d('mascarpone','#FAF1DD',lambda:krem('#FBF3DE',1.6)); d('krem_peynir','#FBF6E8',lambda:krem('#FDFAF0',1.3,.66))
@m('peynir_sert','#F0D488')
def _():
    u,v=don(0,.04,-.25); w=.5*np.clip((u+.74)/1.42,0,1); k=np.abs(v)/np.maximum(w,1e-3); a=yum(np.minimum(w-np.abs(v),.68-u)); al=kar(leke('#F0CF74',.05,5),leke('#B07A2E',.08),np.clip((u-.57)/.03,0,1)); return ust(bos(),boya(.18*np.clip((1-k)*w*9,0,1)**.5,al,a,.18,14,kab=gur(3,.006)))
@m('kasar','#F4CE66')
def _():
    h,a,u,v,q=kub(0,0,.64,.56,.3,7,.3); h=np.minimum(h,.2); t=ust(bos(),boya(h,leke('#F5BE3E',.03),a,.3))
    for x,y,r in((-.26,-.12,.13),(.2,.16,.16),(.24,-.24,.08),(-.16,.28,.07)): hh,aa,*_=kub(x,y,r,r*.85,.3,2,-.1); t=ust(t,boya(hh,hx('#D9982A'),aa,.1),0)
    return t
@m('mozzarella','#FAF4E2')
def _():
    t=bos()
    for x,y,r in((-.28,-.16,.42),(.32,.22,.38)): h,a,*_=kub(x,y,r,r*.94,.3,2.2,.2,gur(20,.02)); t=ust(t,boya(np.minimum(h,.16),leke('#FCFAF2',.012),a,.5,30))
    return t
d('beyaz_peynir','#FAF6E8',lambda:kup(3,'#FBF8EE',.27,.15,.012,7))
# --- tahıl
d('un','#F4EBD6',lambda:toz('#F7F1E4')); d('nisasta','#F7F3E8',lambda:toz('#FCFAF5',.3,1)); d('kabartma','#F5F0E4',lambda:toz('#FDFCF9',.26,1.2)); d('maya','#DCC79A',lambda:tane(80,.045,.032,'#CBAF78',.12,.62)); d('pirinc','#F6EFDC',lambda:tane(46,.13,.045,'#F9F5E8',.03,.66)); d('makarna','#F2D88C',lambda:erist('#EFC75E',.042)); d('pirinc_eristesi','#F7F1E2',lambda:erist('#FAF6EA',.032,15))
@m('ekmek','#E5C48E')
def _():
    u,v=X,Y; q=np.maximum((np.abs(u/.7)**5+np.abs((v-.12)/.6)**5)**.2,0); q2=np.minimum(np.hypot((np.abs(u)-.34)/.42,(v+.34)/.36),9); dd=np.minimum(q,q2); a=yum((1-dd)*.6); al=kar(leke('#F6E3BC',.05,3),leke('#A8612A',.07),np.clip((dd-.86)/.06,0,1)); return ust(bos(),boya(.16*np.clip((1-dd)*8,0,1)**.5,al,a,.12,12,kab=-.02*np.clip(gur(3)-.9,0,1)*(dd<.84)))
@m('tortilla','#EDD9AC')
def _():
    dd=np.hypot(X,Y)/(.82+.012*np.sin(np.arctan2(Y,X)*7)); al=kar(leke('#F3E2BB',.04,6),leke('#A8702F',.1),np.clip(gur(9)-1.0,0,1)*.9); return ust(bos(),boya(.05*np.clip((1-dd)*9,0,1)**.5+gur(9,.008),al,yum((1-dd)*.8),.1,10))
d('kirmizi_mercimek','#EE9A4E',lambda:tane(52,.085,.08,'#EE8238',.07,.66)); d('sari_mercimek','#F1CB5C',lambda:tane(52,.085,.08,'#F2C53D',.06,.66)); d('yesil_mercimek','#A09A62',lambda:tane(50,.09,.085,'#8B8A4B',.12,.66)); d('nohut','#E8CB8C',lambda:tane(13,.17,.16,'#E3BE78',.05,.64)); d('kuru_fasulye','#F2EAD6',lambda:tane(12,.21,.13,'#F7F1E2',.03,.64,2.3)); d('fasulye_diger','#8E3B2C',lambda:tane(12,.21,.13,'#7D1F1C',.12,.64,2.3,spec=.6)); d('bugday','#D9B97A',lambda:tane(34,.12,.062,'#C9984E',.08,.66,ek='yarik')); d('bulgur','#D5AE6B',lambda:tane(95,.042,.036,'#C9974E',.12,.66)); d('kuskus','#EFD792',lambda:tane(120,.034,.032,'#F0D488',.07,.66)); d('yulaf','#E6D4AE',lambda:tane(26,.14,.1,'#E3CDA0',.06,.66,h=.03,ek='yarik'))
@m('pirinc_keki','#F8F3E8')
def _():
    t=bos()
    for x,y,g in((-.3,-.34,.3),(.26,-.14,-.6),(-.26,.18,.9),(.24,.42,.1)): c,s=np.cos(g)*.24,np.sin(g)*.24; t=yolda([(x-c,y-s),(x+c,y+s)],'#FBF8F1',.13,.5,t=t)
    return t
@m('kedi_dili','#E9C88A')
def _():
    t=bos()
    for z in(-.26,.24): h,a,T,W=egri([(-.5+z,.4+z),(.42+z,-.48+z)],.21); t=ust(t,boya(h*.6,kar(leke('#D99C4B',.07,6),leke('#FBF3E2',.0),np.clip(gur(1.1)-1.1,0,1)*.9),a,.15,10,kab=gur(2,.008)))
    return t
d('tofu','#F7F0DC',lambda:kup(3,'#F8F1DC',.29,.12,.004,9))
@m('yufka','#F0DDB0')
def _():
    t=bos()
    for i in range(5): h,a,u,v,q=kub(-.08+i*.04,.12-i*.06,.64,.5,-.2+i*.07,9,.2); t=ust(t,boya(np.minimum(h,.05)+gur(18,.03),leke('#F3E3BE',.03,8),a,.12,10),.3)
    return t
@m('hazir_hamur','#EBCB92')
def _():
    t=bos()
    for i in range(6): h,a,u,v,q=kub(0,.24-i*.09,.66-i*.012,.4,0,7,.2,gur(12,.02)); t=ust(t,boya(np.minimum(h,.08)+gur(12,.012),leke(('#D9A050','#F0D29A')[i%2],.06,5),a,.18,12),.35)
    return t
# --- tatlı, kuruyemiş
@m('yer_fistigi','#DDB57A')
def _():
    t=bos()
    for z,g in((-.28,.5),(.3,.8)): c,s=np.cos(g)*.36,np.sin(g)*.36; h,a,T,W=egri([(z-c,-z*.7+s),(z+c,-z*.7-s)],lambda q:.2-.06*np.exp(-((q-.5)/.16)**2)); t=ust(t,boya(h-.016*(np.abs(np.sin(W*6))<.25)-.014*(np.abs(np.sin(T*20))<.2),leke('#D3A15C',.08,4),a,.1,10,kab=gur(3,.006)))
    return t
@m('ceviz','#B98A56')
def _():
    t=bos()
    for x,y,r in((-.28,-.16,.46),(.34,.28,.4)): h,a,u,v,q=kub(x,y,r,r*.84,.4,2,r*.6,gur(9,.07)); k=np.abs(gur(6))<.22; t=ust(t,boya(h-.05*gf(k*1.,1.6)-.09*np.exp(-(v/.07)**2),kar(leke('#C79657',.08,4),leke('#7E4F24',.1),gf(k*1.,1.2)),a,.2,14))
    return t
@m('kuru_meyve','#C97A3A')
def _():
    t=bos()
    for x,y in((-.32,-.24),(.2,.26)): h,a,u,v,q=kub(x,y,.36,.3,.4,2,.2,gur(12,.05)); t=ust(t,boya(h-.06*np.exp(-(q/.2)**2),leke('#E08A25',.09,5),a,.35,18,kab=gur(5,.012)))
    for x,y in((.42,-.36),(.2,-.52),(.6,-.1),(-.4,.42),(-.2,.62)): h,a,*_=kub(x,y,.13,.1,R.uniform(0,3),2,.11); t=ust(t,boya(h,leke('#4A2430',.12,3),a,.4,18,kab=gur(2.4,.012)),.35)
    return t
d('seker','#FBF6EA',lambda:kup(3,'#FEFCF7',.27,.3,.014,10)); d('kakao','#5A3420',lambda:toz('#5B321C')); d('kahve','#4A2C1A',lambda:tane(12,.2,.14,'#5A3018',.12,.64,spec=.6,ek='yarik'))
@m('badem','#D9A566')
def _():
    t=bos()
    for x,y,g in((-.34,-.24,.6),(.34,-.3,-.5),(.04,.12,1.9),(-.34,.46,-.2),(.44,.42,.9)): u,v=don(x,y,g); q=np.clip((u+.28)/.56,0,1); w=.17*np.sin(np.pi*q**.75)**.8; k=np.abs(v)/np.maximum(w,1e-3); t=ust(t,boya(w*.8*np.sqrt(np.clip(1-k**2,0,1)),kar(leke('#B26A33',.07),leke('#8A4A20',.05),np.clip(np.sin(v*90)*.5,0,1)),yum(w-np.abs(v))*(np.abs(u)<.28),.25,16))
    return t
@m('hindistan_cevizi','#FAF5EA')
def _():
    dd=np.hypot(X,Y)/.8; al=kar(leke('#FDFBF5',.012),leke('#5B3A22',.2,1.6),np.clip((dd-.88)/.02,0,1)); h=np.where(dd<.86,-.34*np.sqrt(np.clip(1-(dd/.72)**2,0,1))+.1,.12*np.sqrt(np.clip(1-((dd-.9)/.1)**2,0,1))); return ust(bos(),boya(gf(h,1.5),al,yum((1-dd)*.8),.25,18))
d('bal','#E8A52E',lambda:sivi('#D98A12','#F6BE3F',.9))
@m('cikolata','#4A2614')
def _():
    h,a,u,v,q=kub(0,0,.7,.62,-.22,10,.3); k=np.minimum(np.abs(np.sin(u*np.pi*1.5+np.pi/2*0+np.pi/2)),np.abs(np.sin(v*np.pi+0))); return ust(bos(),boya(.12*np.clip(k*3.2,0,1)+np.minimum(h,.06),leke('#4C2614',.05),a,.5,26))
@m('vanilya','#E6D2A2')
def _():
    t=bos()
    for z in(-.2,.06,.3): t=yolda([(-.6+z*.5,.62-z*.2),(.05+z,-.02+z*.6),(.66,-.66+z)],'#3B2214',.042,.5,t=t)
    return t
d('antep_fistigi','#A9BA62',lambda:eski('fistik'))
# --- sos, baharat
d('salca','#B32A18',lambda:krem('#B4271A',1.7,.68,.6)); d('gochujang','#A32A1A',lambda:krem('#9C2314',1.3,.68,.7)); d('miso','#B98548',lambda:krem('#B27A3C',1.5,.68)); d('hardal','#DDAA2A',lambda:krem('#DDA81F',2.2,.66,.45)); d('mayonez','#F8EFCF',lambda:krem('#F8EDC6',2.4,.68,.45)); d('demirhindi','#5E3520',lambda:krem('#5A2F1B',1.2,.64,.6))
d('pul_biber','#B63A22',lambda:eski('pulbiber')); d('toz_biber','#C2401F',lambda:toz('#BE3517')); d('kimyon','#9C7440',lambda:toz('#9A6F3A')); d('zerdecal','#E2A21C',lambda:toz('#E09A12')); d('garam_masala','#8E5E34',lambda:toz('#85552C')); d('kori','#D8A02A',lambda:toz('#D2951F')); d('nane','#6F8248',lambda:eski('nane'))
@m('safran','#E8A02A')
def _():
    t=bos()
    for i in range(22): x,y,g=R.uniform(-.42,.42),R.uniform(-.42,.42),R.uniform(0,6.28); c,s=np.cos(g)*.26,np.sin(g)*.26; t=yolda([(x-c,y-s),(x+s*.3,y-c*.3),(x+c,y+s)],'#B5240F',lambda q:.014+.016*q,.3,'#E05A1A',t=t,golge=.2)
    return t
for a_,c_,e_ in(('soya','#2A140C','#4A2414'),('mirin','#E2B65A','#F2D58A'),('dashi','#D9A95A','#EBCB8A'),('balik_sosu','#A85A1E','#CB7E34'),('susam_yagi','#8E4A16','#B86C28'),('zeytinyagi','#A99A22','#D6C84A'),('sirke','#C98A5A','#E3B48A'),('et_suyu','#C98A32','#E3B25A'),('sebze_suyu','#C9A83A','#E3CB6A'),('ketcap','#BE1F14','#D8372A'),('istiridye_sosu','#3A1C10','#5E3018'),('sarap','#5E1024','#8E1F3A')): G[a_]=((lambda c,e:lambda:sivi(c,e,.85))(c_,e_),e_)
@m('yosun','#2E4A34')
def _():
    t=bos()
    for x,y,g in((-.14,-.12,.2),(.16,.18,-.25)): h,a,u,v,q=kub(x,y,.5,.42,g,10,.2); t=ust(t,boya(np.minimum(h,.03)+gur(3,.008),leke('#1E3A2A',.2,2.4),a,.3,16),.35)
    return t
@m('tarcin','#A8683A')
def _():
    t=bos()
    for z in(-.26,.04,.34): h,a,T,W=egri([(-.6+z*.7,.56+z*.4),(.56+z*.4,-.6+z*.7)],.125); t=ust(t,boya(h-.07*np.exp(-((W-.1)/.2)**2),leke('#9C5A2A',.12,3),a,.12,12,kab=gur(3,.004)))
    return t
@m('tatli_baharat','#7E5230')
def _():
    t=bos()
    for i in range(8): g=i*np.pi/4+.2; t=yaprak('#6E3F1E','#A8703E',.13,g,boy=.32,t=t,cx=np.cos(g)*.36,cy=np.sin(g)*.36); hh,a,*_=kub(np.cos(g)*.4,np.sin(g)*.4,.1,.05,g,2,.07); t=ust(t,boya(hh,hx('#B5763A'),a,.7,40),.2)
    hh,a,*_=kub(0,0,.1,.1,0,2,.08); return ust(t,boya(hh,hx('#6E3F1E'),a,.2),.3)

def sira():
    s=open(f'{KOK}/index.html',encoding='utf8').read(); i=s.index('const PANTRY=['); a=re.findall(r'\["(\w+)","(?:veg|meat|dairy|grain|sweet|sauce)"',s[i:i+12000]); b=re.findall(r'\{id:"(\w+)",cat:"(?:veg|meat|dairy|grain|sweet|sauce)"',s); return list(dict.fromkeys(a+b))
if __name__=='__main__':
    ids=sira(); eks=[i for i in ids if i not in G]; print(len(ids),'malzeme; çizimi olmayan:',eks,'fazla:',[g for g in G if g not in ids])
    ids=[i for i in ids if i in G]; n=-(-len(ids)//SUT); A=Image.new('RGBA',(SUT*C,n*C))
    for k,i in enumerate(ids):
        im=np.clip(G[i][0]()*255,0,255).astype('uint8'); im=Image.fromarray(im,'RGBA') if False else Image.fromarray(im); A.paste(im.resize((C,C),Image.LANCZOS),((k%SUT)*C,(k//SUT)*C))
    A.save(f'{KOK}/tezgah/malzeme.webp',quality=68,method=6,alpha_quality=70); print(A.size,os.path.getsize(f'{KOK}/tezgah/malzeme.webp')//1024,'KB')
    print(' '.join(i+G[i][1] for i in ids)); open('/tmp/hz/sira.txt','w').write(' '.join(i+G[i][1] for i in ids))
