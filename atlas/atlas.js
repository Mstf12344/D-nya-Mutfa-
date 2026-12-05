/* =====================================================================
   DÜNYA ATLASI — davranış katmanı
   İçerik ve bağlantılar (Supabase, tarif verisi, tıklama işleyicileri) dokunulmadan kalır.
   Bu dosya yalnızca: çizgi figürler, Ctrl+K paleti, mutfak katlama, görünürlük animasyonu,
   ilerleme çizgisi, koordinat okuması, nişangâh, bölüm rayı, simge değişimi.
   ===================================================================== */
(function(){
"use strict";
var D=document,$=function(id){return D.getElementById(id)};
var RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
var FINE=matchMedia("(pointer:fine)").matches;
function lang(){try{return LANG==="en"?"en":"tr"}catch(e){return D.documentElement.lang==="en"?"en":"tr"}}
var TXT={
  tr:{cuis:"Mutfaklar",cuisSub:"Bir atlas gibi gez: ülkeye dokun, tarifler gelsin.",find:"Mutfak ara…",all:"Tüm mutfakları göster",less:"Daha az göster",
      ph:"Tarif, mutfak veya komut ara…",acts:"Eylemler",secs:"Bölümler",cuisines:"Mutfaklar",recipes:"Tarifler",none:"Sonuç yok",
      pantry:"Mutfağımda ne var?",wheel:"Yemek çarkı",fav:"Favorilerim",voice:"Şefin sesi",theme:"Temayı değiştir",acct:"Hesap / giriş",
      top:"Başa dön",toCuis:"Mutfaklara git",toRec:"Tariflere git",hintNav:"gezin",hintOpen:"aç",hintClose:"kapat",menu:"Menü",
      rTop:"Başlangıç",rCuis:"Mutfaklar",rPan:"Dolap",rRec:"Tarifler",cap:"İmleci oynat, tabaklar sana dönsün"},
  en:{cuis:"Cuisines",cuisSub:"Browse like an atlas: touch a country, get its recipes.",find:"Find a cuisine…",all:"Show all cuisines",less:"Show fewer",
      ph:"Search recipes, cuisines or commands…",acts:"Actions",secs:"Sections",cuisines:"Cuisines",recipes:"Recipes",none:"No results",
      pantry:"What's in my kitchen?",wheel:"Food wheel",fav:"My favourites",voice:"Chef's voice",theme:"Switch theme",acct:"Account / sign in",
      top:"Back to top",toCuis:"Go to cuisines",toRec:"Go to recipes",hintNav:"navigate",hintOpen:"open",hintClose:"close",menu:"Menu",
      rTop:"Start",rCuis:"Cuisines",rPan:"Pantry",rRec:"Recipes",cap:"Move the pointer, the dishes turn"}
};
function T(k){return TXT[lang()][k]}

/* ---------- Simgeler (tek çizgi, emoji yerine) ---------- */
var IC={
  jar:'<path d="M8 3h8M7 6h10v2l1 2v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9l1-2V6Z"/><path d="M6 13h12"/>',
  voice:'<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  theme:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18" fill="currentColor"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/>',
  chef:'<path d="M7 14a4 4 0 1 1 1.5-7.7A4.5 4.5 0 0 1 16 6a4 4 0 0 1 1 8"/><path d="M7 14v5h10v-5M7 17h10"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  dish:'<path d="M3 15h18a9 9 0 0 1-18 0Z"/><path d="M12 6v3M8 8v2M16 8v2"/>',
  pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  heart:'<path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4 7.6 4c2 0 3.4 1.1 4.4 2.5C13 5.1 14.4 4 16.4 4 20 4 22.4 7.6 21.2 11.1 19.5 15.9 12 20.5 12 20.5Z"/>'
};
function svg(n,cls){return '<svg class="ln '+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>'}
function swap(sel,name){var el=D.querySelector(sel);if(!el)return;var sp=el.querySelector("span");if(sp&&!sp.dataset.at){sp.innerHTML=svg(name);sp.dataset.at=1;sp.removeAttribute("style")}}
function swapText(el,name){if(!el||el.dataset.at)return;for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i];if(n.nodeType===3&&n.textContent.trim()){var s=D.createElement("span");s.innerHTML=svg(name);s.style.display="grid";el.replaceChild(s.firstChild,n);el.dataset.at=1;return}}}
function icons(){
  swap("#pantryBtn","jar");swap("#vsBtn","voice");swap("#wheelBtn","compass");swap("#themeBtn","theme");
  var g=$("gateBtn");if(g&&!g.dataset.at){var s=g.querySelector("span");if(s){s.innerHTML=svg("key");g.dataset.at=1}}
  var f=$("aiFab");if(f&&!f.dataset.at){var s1=f.querySelector("span");if(s1){s1.innerHTML=svg("chef");s1.style.fontSize="0";f.dataset.at=1}}
  var av=D.querySelector(".ai-av");if(av&&!av.dataset.at)swapText(av,"chef");
}

/* ---------- Emoji ayıklama (etiketlerde) ---------- */
var EMO=/[\p{Extended_Pictographic}️‍]/gu;
var LEAD=/^[\s\p{Extended_Pictographic}️‍]+/u;
function clean(el,all){
  var w=D.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,done=false;
  while((n=w.nextNode())){
    var t=n.nodeValue;if(!t.trim())continue;
    var u=all?t.replace(EMO,""):(done?t:t.replace(LEAD,""));
    if(u!==t)n.nodeValue=u;done=true;if(!all)break;
  }
}
var CLEAN_SEL="#pTitle,#mdbTitle,.mdb-tag,#wheelCtaT,#gateBtnLbl,.tools .chip,#aiFabLbl,.legend-badge,.cu-head h2";
function sweep(){D.querySelectorAll(CLEAN_SEL+",#sheetBody p").forEach(function(e){clean(e,false)});D.querySelectorAll("#sheetBody .d-country,#sheetBody .actions .btn,.cook-main .lbl").forEach(function(e){clean(e,true)});D.querySelectorAll(".card .meta span").forEach(function(e){clean(e,true)})}

/* ---------- Hairline: izometrik tek çizgi figürler, imleci izler ---------- */
function hairline(){
  var host=D.querySelector(".hb-main");if(!host||host.querySelector(".hl-stage"))return;
  var stage=D.createElement("div");stage.className="hl-stage";
  stage.innerHTML='<svg viewBox="0 0 680 380" role="img" aria-label="'+(lang()==="en"?"Line drawings of a pizza, a bowl of soup, a burger and sushi":"Pizza, çorba kasesi, hamburger ve suşi çizgi çizimleri")+'"></svg><span class="hl-cap">'+T("cap")+'</span>';
  host.appendChild(stage);
  var S=stage.querySelector("svg"),NS="http://www.w3.org/2000/svg",SC=54;
  function mk(t,a){var e=D.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
  /* 3B → ekran */
  function rot(p,th){var c=Math.cos(th),s=Math.sin(th);return [p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]}
  function proj(p){return [(p[0]-p[2])*0.866*SC,((p[0]+p[2])*0.5-p[1]*1.08)*SC]}
  function depth(p){return p[0]+p[2]}
  function rp(p,pv,ry){if(!ry)return p;var q=rot([p[0]-pv[0],p[1],p[2]-pv[2]],ry);return [q[0]+pv[0],q[1],q[2]+pv[2]]}
  /* parçalar */
  function box(cx,cy,cz,sx,sy,sz,o){o=o||{};var h=[sx/2,sy/2,sz/2],v=[];
    for(var i=0;i<8;i++)v.push([cx+(i&1?h[0]:-h[0]),cy+(i&2?h[1]:-h[1]),cz+(i&4?h[2]:-h[2])]);
    var F=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
    return {t:"box",v:v,F:F,a:o.a,pv:o.pv,ry:o.ry,c:[cx,cy,cz]}}
  function cyl(cx,cy,cz,r,h,o){o=o||{};var n=26,b=[],t=[];
    for(var i=0;i<n;i++){var a=i/n*6.2832;b.push([cx+r*Math.cos(a),cy,cz+r*Math.sin(a)]);t.push([cx+r*Math.cos(a),cy+h,cz+r*Math.sin(a)])}
    return {t:"cyl",b:b,u:t,a:o.a,c:[cx,cy+h/2,cz],pv:o.pv,ry:o.ry}}
  function frus(cx,cy,cz,r0,r1,h,o){o=o||{};var n=26,b=[],t=[];
    for(var i=0;i<n;i++){var a=i/n*6.2832;b.push([cx+r0*Math.cos(a),cy,cz+r0*Math.sin(a)]);t.push([cx+r1*Math.cos(a),cy+h,cz+r1*Math.sin(a)])}
    return {t:"cyl",b:b,u:t,a:o.a,c:[cx,cy+h/2,cz],pv:o.pv,ry:o.ry}}
  function line(x1,y1,z1,x2,y2,z2,o){o=o||{};return {t:"line",p:[[x1,y1,z1],[x2,y2,z2]],a:o.a,c:[(x1+x2)/2,(y1+y2)/2+.01,(z1+z2)/2]}}
  function ring(cx,cy,cz,r,o){o=o||{};var n=26,p=[];for(var i=0;i<n;i++){var a=i/n*6.2832;p.push([cx+r*Math.cos(a),cy,cz+r*Math.sin(a)])}
    return {t:"ring",p:p,a:o.a,c:[cx,cy,cz]}}
  function grp(P,g){P.forEach(function(x){if(!x.g)x.g=g});return P}
  function pizza(){var P=[cyl(0,0,0,1.35,.12)],i,a;
    for(i=0;i<6;i++){a=i/6*6.2832+.3;P.push(line(0,.125,0,1.35*Math.cos(a),.125,1.35*Math.sin(a)))}
    [[.55,.2],[-.5,.4],[.1,-.65],[-.45,-.5],[.75,-.35]].forEach(function(q){P.push(cyl(q[0],.12,q[1],.2,.04,{a:1}))});
    P.push(ring(0,.125,0,1.12));
    return grp(P,[0,0])}
  function bowl(){var P=[frus(0,0,0,.5,1.15,.85),ring(0,.78,0,.98,{a:1}),ring(.25,.78,.2,.42),ring(-.35,.78,-.2,.3),
    box(.3,1.02,0,1.5,.07,.07,{pv:[0,0,0],ry:.5}),box(.3,1.02,.22,1.5,.07,.07,{pv:[0,0,0],ry:.5})];return grp(P,[0,0])}
  function burger(){return grp([frus(0,0,0,1.0,1.05,.28),cyl(0,.28,0,1.08,.2),box(0,.5,0,1.95,.05,1.95,{a:1,pv:[0,0,0],ry:.78}),
    cyl(0,.55,0,1.1,.07),frus(0,.62,0,1.12,.55,.55),
    cyl(-.3,1.17,.1,.07,.03,{a:0}),cyl(.2,1.14,-.25,.07,.03),cyl(.25,1.1,.3,.07,.03),cyl(-.1,1.19,-.15,.07,.03)],[0,0])}
  function maki(){var P=[],pos=[[-.62,-.5],[.62,-.5],[0,.55]];
    pos.forEach(function(q){var A=[cyl(q[0],0,q[1],.5,.55),ring(q[0],.55,q[1],.33),cyl(q[0],.55,q[1],.14,.02,{a:1})];grp(A,[q[0],q[1]]);P=P.concat(A)});
    return P}
  var OBJ=[
    {x:112,y:292,k:.0,parts:pizza(),steam:[]},
    {x:285,y:292,k:.5,parts:bowl(),steam:[[-26,-92],[8,-100]]},
    {x:452,y:296,k:1.0,parts:burger(),steam:[]},
    {x:588,y:292,k:1.5,parts:maki(),steam:[]}
  ];
  /* sabit DOM */
  OBJ.forEach(function(o){
    o.g=mk("g",{"class":"hl-g",transform:"translate("+o.x+","+o.y+")"});
    var r=1.5*SC;
    o.g.appendChild(mk("ellipse",{"class":"hl-contour",cx:0,cy:0,rx:r,ry:r*.5}));
    o.g.appendChild(mk("ellipse",{"class":"hl-contour",cx:0,cy:3,rx:r*1.25,ry:r*.62}));
    o.pool=[];for(var i=0;i<40;i++){var p=mk("path",{"class":"hl-f",d:""});o.g.appendChild(p);o.pool.push(p)}
    o.steam.forEach(function(s){o.g.appendChild(mk("path",{"class":"hl-steam",d:"M"+s[0]+" "+s[1]+"c-8 -9 8 -16 0 -26s8 -16 0 -26"}))});
    S.appendChild(o.g);
  });
  function hull(P){P=P.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
    function cr(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])}
    var lo=[],up=[],i;for(i=0;i<P.length;i++){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],P[i])<=0)lo.pop();lo.push(P[i])}
    for(i=P.length-1;i>=0;i--){while(up.length>1&&cr(up[up.length-2],up[up.length-1],P[i])<=0)up.pop();up.push(P[i])}
    lo.pop();up.pop();return lo.concat(up)}
  function path(pts,close){return "M"+pts.map(function(p){return p[0].toFixed(1)+" "+p[1].toFixed(1)}).join("L")+(close?"Z":"")}
  function draw(o,th){
    var calls=[],parts=o.parts.map(function(pt,idx){
      function T3(p){p=rp(p,pt.pv,pt.ry);return rot(p,th)}
      var c=T3(pt.g?[pt.g[0],0,pt.g[1]]:pt.c);return {pt:pt,T3:T3,d:depth(c),y:pt.c[1],idx:idx}});
    parts.sort(function(a,b){return Math.abs(a.d-b.d)>.04?a.d-b.d:(a.y-b.y||a.idx-b.idx)});
    parts.forEach(function(q){var pt=q.pt,cls=pt.a?" hl-a":"";
      if(pt.t==="box"){var V=pt.v.map(q.T3),fs=pt.F.map(function(f){var dd=0;f.forEach(function(i){dd+=depth(V[i])});return {f:f,d:dd/4}});
        fs.sort(function(a,b){return a.d-b.d});
        fs.forEach(function(f){calls.push([path(f.f.map(function(i){return proj(V[i])}),1),"hl-f"+cls])})}
      else if(pt.t==="cyl"){var B=pt.b.map(q.T3).map(proj),U=pt.u.map(q.T3).map(proj);
        calls.push([path(hull(B.concat(U)),1),"hl-f"+cls]);calls.push([path(U,1),"hl-f"+cls])}
      else if(pt.t==="line"){calls.push([path(pt.p.map(q.T3).map(proj),0),"hl-s"+cls])}else{calls.push([path(pt.p.map(q.T3).map(proj),1),"hl-s"+cls])}});
    for(var i=0;i<o.pool.length;i++){var c=calls[i];if(c){o.pool[i].setAttribute("d",c[0]);o.pool[i].setAttribute("class",c[1])}else if(o.pool[i].getAttribute("d"))o.pool[i].setAttribute("d","")}
  }
  var base=.62,yaw=base,tgt=base,px=.5,active=0,run=0,vis=1,t0=performance.now();
  function frame(t){
    if(!vis){run=0;return}
    var idle=(t-active>3500);
    tgt=idle?base+Math.sin(t/2600)*.4:base+(px-.5)*2.6;
    yaw+=(tgt-yaw)*.07;
    OBJ.forEach(function(o,i){draw(o,yaw+o.k*.18+(idle?Math.sin(t/3000+i)*.06:0))});
    run=requestAnimationFrame(frame)}
  function start(){if(!run&&!RM)run=requestAnimationFrame(frame)}
  OBJ.forEach(function(o){draw(o,base+o.k*.18)});
  if(RM)return;
  D.addEventListener("pointermove",function(e){var r=stage.getBoundingClientRect();
    if(e.clientY>r.top-220&&e.clientY<r.bottom+220){px=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));active=performance.now()}},{passive:true});
  if("IntersectionObserver" in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)start()},{threshold:.05}).observe(stage);
  start();
}


/* ---------- Gerçek yemek fotoğrafları: imleçle eğilen tabaklar ---------- */
function plates(){
  var host=D.querySelector(".hb-main");if(!host||host.querySelector(".pl-stage"))return;
  var want=[["it-2",44,0,22],["es-0",36,40,0],["tr-4",31,64,50],["it-1",27,31,60],["th-0",24,78,4]],list=[];
  try{want.forEach(function(w){var r=RECIPES.find(function(x){return x.key===w[0]});var u=r&&(r.img||photoUrl(r.key));if(u)list.push({r:r,u:u,d:w[1],x:w[2],y:w[3]})})}catch(e){}
  if(!list.length)return;
  var st=D.createElement("div");st.className="pl-stage";
  st.innerHTML=list.map(function(o,i){var nm="";try{nm=L(o.r,"title")}catch(e){nm=o.r.title}
    return '<button type="button" class="pl" data-k="'+o.r.key+'" style="--d:'+o.d+'%;left:'+o.x+'%;top:'+o.y+'%;--i:'+i+'" aria-label="'+nm.replace(/"/g,"&quot;")+'"><span class="pl-i"><img src="'+o.u+'" alt="" loading="eager"></span><span class="pl-n">'+nm.replace(/</g,"&lt;")+'</span></button>'}).join("");
  host.appendChild(st);
  st.querySelectorAll(".pl").forEach(function(b){b.addEventListener("click",function(){try{openSheet(b.dataset.k)}catch(e){}})});
  if(RM||!FINE)return;
  var px=0,py=0,run=0,cx=0,cy=0;
  function frame(){cx+=(px-cx)*.1;cy+=(py-cy)*.1;
    st.querySelectorAll(".pl").forEach(function(b,i){var k=1+i*.18;
      b.style.setProperty("--ry",(cx*16*k).toFixed(2)+"deg");b.style.setProperty("--rx",(-cy*14*k).toFixed(2)+"deg");
      b.style.setProperty("--tx",(cx*-10*k).toFixed(1)+"px");b.style.setProperty("--ty",(cy*-8*k).toFixed(1)+"px");
      b.style.setProperty("--gx",(50+cx*40)+"%");b.style.setProperty("--gy",(40+cy*40)+"%")});
    run=(Math.abs(px-cx)>.002||Math.abs(py-cy)>.002)?requestAnimationFrame(frame):0}
  D.addEventListener("pointermove",function(e){var r=st.getBoundingClientRect();
    px=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(innerWidth/2)));py=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/(innerHeight/2)));
    if(!run)run=requestAnimationFrame(frame)},{passive:true});
}

/* ---------- Mutfak bölümü: başlık, arama, katlama ---------- */
function cuisines(){
  var chips=$("chips"),f=D.querySelector(".filters");if(!chips||!f||D.querySelector(".cu-head"))return;
  var head=D.createElement("div");head.className="cu-head";head.id="cuisines";
  head.innerHTML='<div><h2>'+T("cuis")+'</h2><p>'+T("cuisSub")+'</p></div><div class="cu-find"><input type="search" id="cuQ" placeholder="'+T("find")+'" aria-label="'+T("find")+'" autocomplete="off"></div>';
  f.parentNode.insertBefore(head,f);
  chips.classList.add("cu-fold");
  var more=D.createElement("button");more.type="button";more.className="btn cu-more";more.setAttribute("aria-expanded","false");
  function label(){var n=Math.max(0,chips.querySelectorAll(".chip").length-1);more.textContent=chips.classList.contains("open")?T("less"):T("all")+(n?" ("+n+")":"")}
  more.onclick=function(){var o=chips.classList.toggle("open");more.setAttribute("aria-expanded",o);label()};
  chips.parentNode.insertBefore(more,chips.nextSibling);label();
  var q=$("cuQ");
  function norm(s){return String(s).toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i")}
  function filt(){var v=norm(q.value.trim());chips.querySelectorAll(".chip").forEach(function(c){c.style.display=!v||norm(c.textContent).indexOf(v)>-1?"":"none"});
    if(v){chips.classList.add("open");more.hidden=true}else{more.hidden=false;label()}}
  q.addEventListener("input",filt);
  new MutationObserver(function(){filt();label()}).observe(chips,{childList:true});
}

/* ---------- Görünürlük animasyonu ---------- */
function reveal(){
  if(RM||!("IntersectionObserver" in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -6% 0px"});
  function tag(root){root.querySelectorAll(".card:not(.rv),.pantry:not(.rv),.mdb:not(.rv),.cu-head:not(.rv)").forEach(function(el,i){el.classList.add("rv");el.style.setProperty("--i",i%6);io.observe(el)})}
  tag(D);var g=$("grid");if(g)new MutationObserver(function(){tag(g)}).observe(g,{childList:true});
}

/* ---------- İlerleme çizgisi, koordinat, nişangâh, ray ---------- */
function details(){
  var bar=D.createElement("div");bar.className="prog";bar.setAttribute("aria-hidden","true");D.body.appendChild(bar);
  var tick=0;function prog(){var h=D.documentElement.scrollHeight-innerHeight;bar.style.transform="scaleX("+(h>0?Math.min(1,scrollY/h):0)+")";tick=0}
  addEventListener("scroll",function(){if(!tick)tick=requestAnimationFrame(prog)},{passive:true});prog();
}
function rail(){
  var items=[["rTop",".hero"],["rCuis","#cuisines"],["rPan","#pantry"],["rRec","#count"]],nav=D.createElement("nav");nav.className="rail";nav.setAttribute("aria-label",lang()==="en"?"Page sections":"Sayfa bölümleri");
  items.forEach(function(it){var a=D.createElement("a");a.href="#";a.innerHTML="<span>"+T(it[0])+"</span>";a.onclick=function(e){e.preventDefault();var el=D.querySelector(it[1]);if(el)scrollTo({top:el.getBoundingClientRect().top+scrollY-84,behavior:RM?"auto":"smooth"})};a.dataset.sel=it[1];nav.appendChild(a)});
  D.body.appendChild(nav);
  function spy(){var cur=0;items.forEach(function(it,i){var el=D.querySelector(it[1]);if(el&&el.getBoundingClientRect().top<innerHeight*.4)cur=i});nav.querySelectorAll("a").forEach(function(a,i){a.classList.toggle("on",i===cur)})}
  addEventListener("scroll",spy,{passive:true});spy();
}

/* ---------- Komut paleti (21st/Astryx tarzı) ---------- */
function palette(){
  var scrim=D.createElement("div");scrim.className="cmdk-scrim";
  var box=D.createElement("div");box.className="cmdk";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label",T("ph"));
  box.innerHTML='<input id="cmdkQ" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdkL"><div class="cmdk-list" id="cmdkL" role="listbox"></div><div class="cmdk-hint"><span>↑↓ '+T("hintNav")+'</span><span>Enter '+T("hintOpen")+'</span><span>Esc '+T("hintClose")+'</span></div>';
  D.body.appendChild(scrim);D.body.appendChild(box);
  var inp=box.querySelector("input"),list=box.querySelector(".cmdk-list"),items=[],sel=0,opened=false,last=null,IDX=null;
  function norm(s){return String(s||"").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i")}
  function go(sel2,off){var el=D.querySelector(sel2);if(el)scrollTo({top:el.getBoundingClientRect().top+scrollY-(off||84),behavior:RM?"auto":"smooth"})}
  function click(id){var b=$(id);if(b)b.click()}
  function acts(){return [
    {n:T("pantry"),i:"jar",f:function(){click("pantryBtn")}},
    {n:T("wheel"),i:"compass",f:function(){click("wheelBtn")}},
    {n:T("fav"),i:"heart",f:function(){click("favToggle")}},
    {n:T("voice"),i:"voice",f:function(){click("vsBtn")}},
    {n:T("theme"),i:"theme",f:function(){try{applySkin(curSkin()[0]==="atlas"?"night":"atlas");if(typeof renderSkins==="function")renderSkins()}catch(e){}}},
    {n:T("acct"),i:"key",f:function(){click("gateBtn")||click("userBtn")}},
    {n:T("top"),i:"arrow",f:function(){scrollTo({top:0,behavior:RM?"auto":"smooth"})},k:"Home"},
    {n:T("toCuis"),i:"pin",f:function(){go("#cuisines")}},
    {n:T("toRec"),i:"dish",f:function(){go("#count")}}]}
  function index(){if(IDX)return IDX;try{IDX=RECIPES.map(function(r){return {k:r.key,n:r.title||"",e:(r.en&&r.en.title)||"",x:norm((r.title||"")+" "+((r.en&&r.en.title)||"")),r:r}})}catch(e){IDX=[]}return IDX}
  function build(q){
    q=norm(q.trim());var out=[],A=acts();
    var ma=A.filter(function(a){return !q||norm(a.n).indexOf(q)>-1});
    if(ma.length)out.push({g:T("acts"),it:ma.slice(0,q?5:9)});
    if(q){
      var cs=[];try{DATA.forEach(function(c){var nm=CN(c);if(norm(nm).indexOf(q)>-1||norm(c.id).indexOf(q)>-1)cs.push({n:nm,i:"pin",s:"",f:function(){state.country=c.id;renderChips();renderGrid();go("#count")},flag:(function(){try{return FL(c)}catch(e){return""}})()})})}catch(e){}
      if(cs.length)out.push({g:T("cuisines"),it:cs.slice(0,6)});
      var rs=[];index().forEach(function(x){var p=x.x.indexOf(q);if(p>-1)rs.push({x:x,s:p===0?0:(x.x.indexOf(" "+q)>-1?1:2)})});
      rs.sort(function(a,b){return a.s-b.s||a.x.n.length-b.x.n.length});
      var ri=rs.slice(0,8).map(function(h){var r=h.x.r;var cn="";try{cn=CN(r.country)}catch(e){}return {n:(lang()==="en"&&h.x.e)?h.x.e:h.x.n,i:"dish",s:cn,f:function(){openSheet(h.x.k)}}});
      if(ri.length)out.push({g:T("recipes"),it:ri});
    }
    return out}
  function render(){
    var q=inp.value,G=build(q);items=[];list.innerHTML="";
    if(!G.length){list.innerHTML='<div class="cmdk-empty">'+T("none")+'</div>';return}
    G.forEach(function(g){var h=D.createElement("div");h.className="cmdk-grp";h.textContent=g.g;list.appendChild(h);
      g.it.forEach(function(it){var b=D.createElement("button");b.type="button";b.className="cmdk-it";b.setAttribute("role","option");
        b.innerHTML=(it.flag?'<span aria-hidden="true">'+it.flag+'</span>':svg(it.i))+'<span></span><small></small>';
        b.children[1].textContent=it.n;b.children[2].textContent=it.s||it.k||"";
        b.onclick=function(){close();setTimeout(it.f,60)};b.onmousemove=function(){pick(items.indexOf(b))};
        it._b=b;items.push(b);list.appendChild(b);b._f=it.f})});
    pick(0)}
  function pick(i){if(!items.length)return;sel=(i+items.length)%items.length;items.forEach(function(b,j){b.setAttribute("aria-selected",j===sel)});items[sel].scrollIntoView({block:"nearest"})}
  function open(){if(opened)return;opened=true;last=D.activeElement;inp.placeholder=T("ph");scrim.classList.add("open");box.classList.add("open");inp.value="";render();setTimeout(function(){inp.focus()},30)}
  function close(){if(!opened)return;opened=false;scrim.classList.remove("open");box.classList.remove("open");if(last&&last.focus)try{last.focus()}catch(e){}}
  inp.addEventListener("input",render);
  box.addEventListener("keydown",function(e){
    if(e.key==="ArrowDown"){e.preventDefault();pick(sel+1)}
    else if(e.key==="ArrowUp"){e.preventDefault();pick(sel-1)}
    else if(e.key==="Enter"){e.preventDefault();if(items[sel])items[sel].click()}
    else if(e.key==="Escape"){e.preventDefault();close()}
    else if(e.key==="Tab"){e.preventDefault()}
  });
  scrim.addEventListener("click",close);
  addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();opened?close():open()}});
  var kb=D.querySelector(".search .kbd");if(kb){kb.textContent=/Mac|iPhone|iPad/.test(navigator.platform)?"⌘K":"Ctrl K";kb.style.cursor="pointer";kb.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();open()})}
  var wrap=D.querySelector(".bar .wrap");
  if(wrap&&!$("cmdBtn")){var mb=D.createElement("button");mb.type="button";mb.className="icon-btn";mb.id="cmdBtn";mb.setAttribute("aria-label",T("menu"));mb.innerHTML=svg("menu");mb.onclick=open;wrap.appendChild(mb)}
  window.atlasPalette={open:open,close:close};
}

/* ---------- Başlat ---------- */
function init(){
  try{icons()}catch(e){}
  try{plates()}catch(e){console.warn("plates",e)}
  try{cuisines()}catch(e){console.warn("cuisines",e)}
  try{palette()}catch(e){console.warn("palette",e)}
  try{reveal()}catch(e){}
  try{details()}catch(e){}
  try{rail()}catch(e){}
  sweep();
  var pend=0;new MutationObserver(function(){if(pend)return;pend=requestAnimationFrame(function(){pend=0;icons();sweep()})}).observe(D.body,{childList:true,subtree:true,characterData:true});
}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",function(){setTimeout(init,0)});else setTimeout(init,0);
})();
