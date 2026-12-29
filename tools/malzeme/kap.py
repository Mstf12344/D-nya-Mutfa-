"""Tencere (üstten bakır tencere) ve gümüş servis kapağı: tezgah/tencere.webp, tezgah/gumus.webp"""
import numpy as np, os
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); S=1000; ax=np.linspace(-1.07,1.07,S); X,Y=np.meshgrid(ax,ax); PX=2.14/S; R=np.random.RandomState(3)
L=np.array([-.46,-.62,.64]); L/=np.linalg.norm(L); H=L+[0,0,1]; H/=np.linalg.norm(H)
hx=lambda c: np.array([int(c[i:i+2],16) for i in (1,3,5)])/255.
yum=lambda d,w=1.6: np.clip(d/(w*PX)+.5,0,1)
g=np.arctan2(Y,X); d=np.hypot(X,Y)
def ort(t,rgb,a): ta=t[...,3]; na=a+ta*(1-a); return np.dstack([(rgb*a[...,None]+t[...,:3]*(ta*(1-a))[...,None])/np.maximum(na,1e-6)[...,None],na])
def isik(h,alb,spec,parlak,amb=.45):
    gy,gx=np.gradient(h,PX); n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2)[...,None]; return np.clip(alb*(amb+.7*np.clip(n@L,0,1))[...,None]+spec*(np.clip(n@H,0,1)**parlak)[...,None],0,1)
def firca(k): # dairesel fırça izi + konik yansıma
    r=gf(R.randn(S),1.2); r=np.interp(d,np.linspace(0,1.5,S),r)*.05
    return np.clip(.5+.5*(.55*np.cos(2*(g+.93))+.28*np.cos(4*(g+.5))+.17*np.cos(6*g+1.4))+r,0,1)**k
def bosluk(): return np.zeros((S,S,4))
def golge(t,s,o,dy): a=t[...,3]; gl=np.roll(gf(a,s),(dy,int(dy*.6)),(0,1))*o; z=np.dstack([np.zeros((S,S,3)),gl]); return ort(z,t[...,:3],a)
# --- tencere: içi boş (çorba ayrı çizilir)
t=bosluk()
for sx in(-1,1): # kulplar
    u=(X*sx-.8)/.17; v=Y/.25; q=np.hypot(u,v); k=np.abs(q-.8)/.17; a=yum((1-k)*.03)*(X*sx>.7); h=.03*np.sqrt(np.clip(1-k**2,0,1)); al=hx('#C98A4B')*(0.75+.4*np.cos(3*np.arctan2(v,u)))[...,None]; t=ort(t,isik(h,al,.6,30),a)
rd,rk=.795,.7
k=np.abs(d-(rd+rk)/2)/((rd-rk)/2); a=yum((1-k)*(rd-rk)/2); h=.05*np.sqrt(np.clip(1-k**2,0,1)); m=firca(1.2)[...,None]; al=hx('#8E4E22')*(1-m)+hx('#F6C08A')*m; t=ort(t,isik(h,al,.5,26,.55),a)
ic=yum((rk-d)); m=firca(1.6)[...,None]; q=np.clip((d-.5)/(rk-.5),0,1)[...,None]; al=(hx('#3A2B25')*(1-m)+hx('#CDBBA8')*m)*(.35+.65*q)*(1-.55*np.clip((Y*-.7-X*.5)*q[...,0],0,1))[...,None]; t=ort(t,np.clip(al,0,1),ic*(1-0))
t=golge(t,20,.55,22); Image.fromarray((np.clip(t,0,1)*255).astype('uint8')).resize((820,820),Image.LANCZOS).save(f'{KOK}/tezgah/tencere.webp',quality=82,method=6)
# --- gümüş kapak
t=bosluk(); r=.86; q=d/r
h=.42*np.sqrt(np.clip(1-(q*.94)**2,0,1))+.02*np.sin(np.clip((q-.78)/.2,0,1)*np.pi*2)*(q>.78); m=firca(1.35); koy=np.clip(1-((d-.0)/.86)**8,0,1)
al=hx('#59636B')*(1-m[...,None])+hx('#FBFCFD')*m[...,None]; al=al*(.82+.18*np.cos(q*9))[...,None]; ren=isik(h,al,.55,38,.62); ren*= (1-.45*np.clip((q-.93)/.07,0,1))[...,None]; t=ort(t,ren,yum(r-d))
for a_,b_ in((.745,.012),(.3,.01)): k=np.abs(d-a_)/b_; t=ort(t,np.broadcast_to(hx('#3E474E'),(S,S,3)),np.clip(1-k,0,1)*.5); k=np.abs(d-a_-b_*1.6)/b_; t=ort(t,np.ones((S,S,3)),np.clip(1-k,0,1)*.6)
kd=np.hypot(X,Y); sg=np.clip(1-np.hypot(X-.025,Y-.04)/.2,0,1)**.8*.5; t=ort(t,np.zeros((S,S,3)),sg*(kd<.3)); hk=.16*np.sqrt(np.clip(1-(kd/.125)**2,0,1)); t=ort(t,isik(hk,hx('#8C969E')*(1-m[...,None])+hx('#FFFFFF')*m[...,None],.95,40,.5),yum(.125-kd))
Image.fromarray((np.clip(t,0,1)*255).astype('uint8')).resize((760,760),Image.LANCZOS).save(f'{KOK}/tezgah/gumus.webp',quality=84,method=6)
print([os.path.getsize(f'{KOK}/tezgah/{f}.webp')//1024 for f in('tencere','gumus')])
