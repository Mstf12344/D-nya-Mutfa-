/* Dünya Mutfağı – Topluluk
   Yorum ve puanlama, üyelerin gönderdiği tarifler ve yönetim paneli.
   Okuma herkese açıktır (yalnız onaylı içerik); gönderme yalnız Supabase hesabıyla giriş yapmış üyelere.
   Güvenlik kuralları veritabanındadır: supabase/migrations/004_yorum_ve_uye_tarifleri.sql */
(function(){
"use strict";
if(typeof SUPA_URL==="undefined"||typeof RECIPES==="undefined")return;
const API=SUPA_URL+"/rest/v1/",H={apikey:SUPA_KEY,Authorization:"Bearer "+SUPA_KEY};
const BUCKET="tarif-fotolari",PUB=SUPA_URL+"/storage/v1/object/public/"+BUCKET+"/";
const EN=()=>LANG==="en",T=(tr,en)=>EN()?en:tr,$$=id=>document.getElementById(id);
const PUAN=new Map(),YORUM=new Map();
let yonetici=null,yonUid=null,bekleyenSay=0;

/* ---------- yardımcılar ---------- */
async function get(path){const r=await fetch(API+path,{headers:H});if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}
function tarih(s){try{return new Date(s).toLocaleDateString(EN()?"en-GB":"tr-TR",{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}}
function sayi(x){return EN()?String(x):String(x).replace(".",",")}
function yildizlar(p,cls){const n=Math.min(5,Math.floor(p+.25));return `<span class="tp-st${cls?" "+cls:""}" aria-label="${esc(T(`5 üzerinden ${sayi(p)} yıldız`,`${p} out of 5 stars`))}">${"★".repeat(n)}<i>${"★".repeat(5-n)}</i></span>`}
function sureYaz(m,en){return m<60?`${m} ${en?"min":"dk"}`:`${Math.floor(m/60)} ${en?"h":"sa"}${m%60?` ${m%60} ${en?"min":"dk"}`:""}`}
function kucuk(path){return path.replace(/\.jpg$/,"-k.jpg")}
function uuid(){try{return crypto.randomUUID()}catch(e){return"10000000-1000-4000-8000-100000000000".replace(/[018]/g,c=>(c^(crypto.getRandomValues(new Uint8Array(1))[0]&15)>>c/4).toString(16))}}
function satirlar(s,max,uz){return String(s||"").split(/\r?\n/).map(x=>x.replace(/^\s*(?:[-•*]|\d+[.)])\s*/,"").trim()).filter(Boolean).slice(0,max).map(x=>x.slice(0,uz))}

/* Giriş yapmış ve sitede o hesabın profilinde olan üye; yoksa null */
async function oturum(){
  if(location.protocol==="file:")return null;
  try{if(!localStorage.getItem(SUPA_LS)&&!sbUser)return null}catch(e){return null}
  try{
    const c=await sbInit(),{data}=await c.auth.getSession(),s=data&&data.session;if(!s)return null;
    const rec=Object.values(auUsers()).find(x=>x.cloud&&x.uid===s.user.id);
    if(!rec||PROFILE!==rec.name)return null;
    return {c,user:s.user,ad:rec.name};
  }catch(e){return null}
}
async function yoneticiMi(o){
  if(!o)return false;if(yonUid===o.user.id&&yonetici!==null)return yonetici;
  try{const {data}=await o.c.rpc("yonetici_mi");yonetici=data===true}catch(e){yonetici=false}
  yonUid=o.user.id;return yonetici;
}
function girisIste(tur){try{askAccount(tur)}catch(e){toast(T("Önce üye girişi yapmalısın","Please sign in first"))}}
try{Object.assign(GT.tr.needAcc||(GT.tr.needAcc={}),{yorum:"Yorum ve puan vermek için Google ya da e-postayla üye girişi yap.",tarif:"Tarif göndermek için Google ya da e-postayla üye girişi yap."});
  Object.assign(GT.en.needAcc||(GT.en.needAcc={}),{yorum:"Sign in with Google or e-mail to rate and review.",tarif:"Sign in with Google or e-mail to share a recipe."})}catch(e){}

/* ---------- stil ---------- */
const css=`
.tp-y{color:#b7791f;font-weight:800;white-space:nowrap}.tp-y small{color:var(--muted);font-weight:600}
.tp-st{color:#e0a100;letter-spacing:1px}.tp-st i{font-style:normal;color:var(--line)}
.tp-ozet{margin:-4px 0 12px;font-size:14px}.tp-ozet button{border:0;background:none;padding:0;font:inherit;color:var(--muted);cursor:pointer;display:inline-flex;gap:8px;align-items:center}
.tp-ozet b{color:var(--ink)}
.tp-yorumlar{margin-top:28px;padding-top:18px;border-top:1px solid var(--line)}
.tp-h{font-family:var(--display);font-size:20px;margin:0 0 10px;letter-spacing:-.01em}
.tp-buyuk{display:flex;align-items:center;gap:12px;margin:0 0 14px}.tp-buyuk b{font-size:34px;font-family:var(--display);line-height:1}.tp-buyuk .tp-st{font-size:20px}
.tp-buyuk small{display:block;color:var(--muted);font-size:13px}
.tp-kutu{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:14px 16px;margin:0 0 14px}
.tp-sec{display:flex;gap:2px;margin:4px 0 10px}.tp-sec button{border:0;background:none;font-size:30px;line-height:1;cursor:pointer;color:var(--line);padding:2px 3px;border-radius:8px}
.tp-sec button.on{color:#e0a100}.tp-sec button:focus-visible{outline:2px solid var(--ink)}
.tp-kutu textarea,.tp-form textarea,.tp-form input[type=text],.tp-form input[type=number],.tp-form select{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-size:15px;padding:10px 12px}
.tp-kutu textarea{min-height:84px;resize:vertical}
.tp-sat{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}.tp-sat .btn{width:auto;flex:0 0 auto;height:42px;padding:0 18px;font-size:14px}
.tp-not{font-size:13px;color:var(--muted);margin:6px 0 0}
.tp-liste{list-style:none;margin:0;padding:0}.tp-liste li{padding:12px 0;border-top:1px solid var(--line)}
.tp-liste .tp-ust{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px}.tp-liste .tp-ust small{color:var(--muted)}
.tp-liste p{margin:6px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
.tp-rozet{display:inline-block;font-size:12px;font-weight:800;border-radius:999px;padding:3px 9px;background:var(--surface);border:1px solid var(--line)}
.tp-rozet.bekliyor{background:#fff4d6;color:#7a5200;border-color:#f0d58a}.tp-rozet.onayli{background:#e3f5e6;color:#1d6b2c;border-color:#a9dbb2}.tp-rozet.red{background:#fde4e4;color:#8f1d1d;border-color:#f1b3b3}
.tp-bos{color:var(--muted);font-size:15px;margin:0 0 12px}
.tp-adim{list-style:none;margin:4px 0 16px;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.tp-adim li{background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}
.tp-adim span{font-size:24px}.tp-adim b{font-size:15px}.tp-adim small{color:var(--muted);font-size:13px;line-height:1.4}
.tp-bolum-sat{margin:0 0 6px;align-items:flex-start}.tp-bolum-sat .btn{height:46px;font-size:15px}
.tp-kural{font-size:14px;color:var(--muted);padding-top:12px}.tp-kural summary{cursor:pointer;font-weight:700;color:var(--ink)}.tp-kural ul{margin:8px 0;padding-left:18px}.tp-kural li{margin:3px 0}
.tp-alt{font-family:var(--display);font-size:18px;margin:20px 0 10px}
.tp-iz{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(200px,230px);gap:12px;overflow-x:auto;padding:2px 2px 10px;scroll-snap-type:x mandatory;scrollbar-width:thin}
.tp-kc{scroll-snap-align:start;display:flex;flex-direction:column;text-align:left;padding:0;border:1px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);font:inherit;cursor:pointer;overflow:hidden}
.tp-kc-img{display:flex;align-items:center;justify-content:center;aspect-ratio:4/3;background:var(--surface);font-size:42px;overflow:hidden}.tp-kc-img img{width:100%;height:100%;object-fit:cover;display:block}
.tp-kc-t{display:flex;flex-direction:column;gap:2px;padding:10px 12px 12px}.tp-kc-t b{font-size:15px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tp-kc-t small{color:var(--muted);font-size:13px}
#tpBenim .tp-mini:first-of-type{border-top:0}
@media (max-width:640px){.tp-adim{grid-template-columns:1fr;gap:8px}.tp-adim li{flex-direction:row;align-items:center;gap:10px;padding:10px 12px}.tp-adim li small{flex:1}.tp-adim b{min-width:84px}.tp-iz{grid-auto-columns:minmax(170px,190px)}}
.tp-pbtn{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}.tp-pbtn .btn{width:auto;flex:1 1 auto;height:42px;font-size:14px;padding:0 14px}
.tp-pbtn .tp-say{background:#c0392b;color:#fff;border-radius:999px;font-size:12px;padding:1px 7px;margin-left:4px}
.tp-modal{width:min(600px,calc(100% - 24px));padding:24px 20px 20px}
.tp-modal h2{font-family:var(--display);margin:0 40px 6px 0;font-size:24px}
.tp-form label{display:block;font-weight:700;font-size:14px;margin:14px 0 6px}.tp-form label em{font-style:normal;color:var(--muted);font-weight:500}
.tp-form textarea{min-height:120px;resize:vertical}.tp-iki{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.tp-iki label{margin-top:10px}
.tp-foto{display:flex;gap:12px;align-items:center}.tp-foto img{width:96px;height:72px;object-fit:cover;border-radius:12px;background:var(--surface)}
.tp-onay{display:flex!important;gap:10px;align-items:flex-start;font-weight:500!important;font-size:14px!important}.tp-onay input{margin-top:3px;flex:0 0 auto;width:18px;height:18px}
.tp-hata{color:#c0392b;font-weight:700;font-size:14px;min-height:20px;margin:10px 0 0}
.tp-sekme{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 14px}.tp-sekme button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.tp-sekme button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.tp-kart{border:1px solid var(--line);border-radius:18px;padding:14px;margin:0 0 14px;background:var(--surface)}
.tp-kart>img{width:100%;max-height:300px;object-fit:cover;border-radius:12px;display:block;margin:0 0 10px;background:var(--bg)}
.tp-kart h3{margin:0 0 4px;font-size:18px}.tp-kart ul,.tp-kart ol{margin:6px 0;padding-left:20px;font-size:14px}.tp-kart p{margin:6px 0;font-size:14px;overflow-wrap:anywhere}
.tp-kart .tp-meta{color:var(--muted);font-size:13px}
.tp-mini{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}.tp-mini img{width:64px;height:48px;object-fit:cover;border-radius:10px;flex:0 0 auto;background:var(--surface)}
.tp-mini div{flex:1;min-width:0}.tp-mini b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tp-mini small{color:var(--muted)}
.tp-kredi{margin-top:14px;font-size:14px;color:var(--muted)}
.link-btn.tp-tehlike{color:#c0392b}
@media (max-width:640px){.tp-iki{grid-template-columns:1fr 1fr}.tp-iki label:first-child{grid-column:1/-1}}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- puanlar ve üye tarifleri (herkese açık) ---------- */
async function puanlariYukle(){
  try{const d=await get("tarif_puanlari?select=tarif,ortalama,sayi");PUAN.clear();d.forEach(x=>PUAN.set(x.tarif,{o:+x.ortalama,n:x.sayi}));gridYenile();bolumYenile()}catch(e){}
}
function uyeTarif(t){
  const c=DATA.find(x=>x.id===t.ulke)||DATA.find(x=>x.id==="tr");
  const ing=t.malzemeler||[],steps=t.adimlar||[];
  const r={key:"uy-"+t.id,src:"uye",uyeId:t.id,uyeAd:t.ad,uyeTarih:t.olusturma,title:t.baslik,desc:t.aciklama||"",emoji:"🍽️",
    mins:t.sure_dk,time:sureYaz(t.sure_dk,false),serves:t.porsiyon+" kişilik",level:t.zorluk,course:t.tur||undefined,
    yt:t.baslik+" tarifi",ing,steps,tip:t.ipucu||"",story:t.aciklama||"",img:PUB+t.foto,uyeKucuk:PUB+kucuk(t.foto),country:c,order:RECIPES.length};
  r.en={title:t.baslik,time:sureYaz(t.sure_dk,true),serves:t.porsiyon+(t.porsiyon>1?" servings":" serving"),yt:t.baslik+" recipe",desc:r.desc,ing,steps,tip:r.tip,story:r.story};
  try{r.diet=mdbEnrich({g:ing.map(x=>[x]),s:steps.join("\n"),c:t.tur||""},steps).diet}catch(e){}
  return r;
}
function uyeEkle(list){
  const yeni=list.filter(t=>t&&t.id&&!RECIPES.some(r=>r.key==="uy-"+t.id)).map(uyeTarif);
  if(!yeni.length)return;RECIPES.push(...yeni);
  try{renderChips()}catch(e){}gridYenile();bolumYenile();
}
function uyeCikar(id){const i=RECIPES.findIndex(r=>r.key==="uy-"+id);if(i>=0){RECIPES.splice(i,1);try{renderChips()}catch(e){}gridYenile();bolumYenile()}}
async function uyeTarifleriYukle(){
  try{uyeEkle(await get("uye_tarifleri?select=id,ad,baslik,aciklama,ulke,tur,sure_dk,porsiyon,zorluk,malzemeler,adimlar,ipucu,foto,olusturma&durum=eq.onayli&order=olusturma.desc&limit=500"))}catch(e){}
  derinBag();
}
let gridT=0;function gridYenile(){clearTimeout(gridT);gridT=setTimeout(()=>{try{if(!$$("grid").querySelector(".empty")||RECIPES.some(r=>r.src==="uye"))renderGrid(true)}catch(e){}},60)}
function derinBag(){
  try{const k=new URLSearchParams(location.search).get("tarif");
    if(k&&/^uy-/.test(k)&&RECIPES.some(r=>r.key===k)&&state.open!==k){try{sessionStorage.setItem("bm-guest","1")}catch(e){}openSheet(k)}}catch(e){}
}

/* kartlarda küçük yıldız */
function yildiz(key){const p=PUAN.get(key);return p?`<span class="tp-y" title="${esc(T(`${p.n} değerlendirme`,`${p.n} ratings`))}">★ ${sayi(p.o)} <small>(${p.n})</small></span>`:""}
function uyeEtiket(r){return r.src==="uye"?`<span class="mdb-tag">👤 ${esc(T("Üye tarifi","Member recipe"))} · ${esc(r.uyeAd||"")}</span>`:""}
function kredi(r){
  return `<div class="wb-credit tp-kredi">👤 ${T(`Bu tarifi Dünya Mutfağı üyesi <b>${esc(r.uyeAd)}</b> paylaştı`,`Shared by Dünya Mutfağı member <b>${esc(r.uyeAd)}</b>`)} · ${esc(tarih(r.uyeTarih))}. ${T("Fotoğraf ve tarif üyeye aittir.","The photo and recipe belong to the member.")}
  <br>${T("Uygunsuz bir içerik görürsen","If you see inappropriate content, e-mail")} <a href="mailto:mustafackm0808@gmail.com?subject=${encodeURIComponent("Bildirim: "+r.title)}">mustafackm0808@gmail.com</a>${T(" adresine yaz."," .")}</div>`;
}

/* ---------- tarif sayfasında yorumlar ---------- */
let sheetSira=0;
async function sheet(r){
  const sira=++sheetSira,ozet=$$("puanOzet"),alan=$$("tpYorum");if(!alan)return;
  const p=PUAN.get(r.key);
  if(ozet)ozet.innerHTML=p?`<button type="button" id="tpOzetBtn">${yildizlar(p.o)} <b>${sayi(p.o)}</b> · ${esc(T(`${p.n} değerlendirme`,`${p.n} ${p.n>1?"ratings":"rating"}`))}</button>`:"";
  const ob=$$("tpOzetBtn");if(ob)ob.onclick=()=>alan.scrollIntoView({behavior:"smooth",block:"start"});
  let veri=YORUM.get(r.key);
  if(!veri){alan.innerHTML=`<h3 class="tp-h">⭐ ${T("Yorumlar ve puanlar","Reviews and ratings")}</h3><p class="tp-bos">${T("Yükleniyor…","Loading…")}</p>`;
    try{veri={liste:await get(`yorumlar?select=id,ad,puan,metin,olusturma&tarif=eq.${encodeURIComponent(r.key)}&durum=eq.onayli&order=olusturma.desc&limit=60`)};YORUM.set(r.key,veri)}
    catch(e){veri={liste:[],hata:true}}}
  if(sira!==sheetSira||state.open!==r.key)return;
  const o=await oturum();let ben=null;
  if(o){try{const {data}=await o.c.from("yorumlar").select("id,puan,metin,durum").eq("tarif",r.key).eq("kullanici_id",o.user.id).maybeSingle();ben=data||null}catch(e){}}
  if(sira!==sheetSira||state.open!==r.key)return;
  yorumCiz(r,veri,o,ben,false);
}
function yorumCiz(r,veri,o,ben,duzenle){
  const alan=$$("tpYorum");if(!alan)return;
  const liste=veri.liste.filter(x=>!ben||x.id!==ben.id),n=veri.liste.length;
  const ort=n?veri.liste.reduce((a,x)=>a+x.puan,0)/n:0;
  let h=`<h3 class="tp-h">⭐ ${T("Yorumlar ve puanlar","Reviews and ratings")}</h3>`;
  h+=n?`<div class="tp-buyuk"><b>${sayi(Math.round(ort*10)/10)}</b><div>${yildizlar(ort)}<small>${esc(T(`${n} değerlendirme`,`${n} ${n>1?"ratings":"rating"}`))}</small></div></div>`
      :`<p class="tp-bos">${veri.hata?T("Yorumlar şu an yüklenemedi.","Reviews could not be loaded right now."):T("Henüz yorum yok. Tarifi denediysen ilk yorumu sen yaz!","No reviews yet. Tried it? Be the first to review!")}</p>`;
  if(!o){h+=`<div class="tp-kutu"><p style="margin:0 0 10px">${T("Tarifi denedin mi? Puan ver, deneyimini anlat.","Tried this recipe? Rate it and tell others how it went.")}</p><button class="btn primary" type="button" id="tpGiris">${T("Yorum yazmak için giriş yap","Sign in to write a review")}</button></div>`}
  else if(ben&&!duzenle){
    h+=`<div class="tp-kutu"><div class="tp-ust" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>${T("Senin yorumun","Your review")}</b>${yildizlar(ben.puan)}${rozet(ben.durum)}</div>
      ${ben.metin?`<p style="margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(ben.metin)}</p>`:""}
      ${ben.durum==="bekliyor"?`<p class="tp-not">${T("Yorumun onaylandıktan sonra herkese görünecek.","Your review will be visible to everyone once approved.")}</p>`:ben.durum==="red"?`<p class="tp-not">${T("Bu yorum yayınlanmadı. Düzenleyip yeniden gönderebilirsin.","This review was not published. You can edit and resubmit it.")}</p>`:""}
      <div class="tp-sat"><button class="btn" type="button" id="tpDuzenle">${T("Düzenle","Edit")}</button><button class="link-btn tp-tehlike" type="button" id="tpSil">${T("Sil","Delete")}</button></div></div>`}
  else{
    const p=ben?ben.puan:0;
    h+=`<div class="tp-kutu" id="tpFormKutu"><b>${ben?T("Yorumunu düzenle","Edit your review"):T("Puanın","Your rating")}</b>
      <div class="tp-sec" role="radiogroup" aria-label="${esc(T("Puan","Rating"))}">${[1,2,3,4,5].map(i=>`<button type="button" role="radio" aria-checked="${i===p}" data-p="${i}" class="${i<=p?"on":""}" aria-label="${i} ${T("yıldız","stars")}">★</button>`).join("")}</div>
      <textarea id="tpMetin" maxlength="1000" placeholder="${esc(T("Nasıl oldu? Neyi değiştirdin? (isteğe bağlı)","How did it turn out? Any changes? (optional)"))}">${esc(ben?ben.metin:"")}</textarea>
      <p class="tp-not">${T(`<b>${esc(o.ad)}</b> adıyla yayınlanır. Yorumlar onaydan sonra görünür.`,`Published as <b>${esc(o.ad)}</b>. Reviews appear after approval.`)}</p>
      <p class="tp-hata" id="tpHata" role="alert"></p>
      <div class="tp-sat"><button class="btn primary" type="button" id="tpGonder">${T("Gönder","Submit")}</button>${ben?`<button class="link-btn" type="button" id="tpVazgec">${T("Vazgeç","Cancel")}</button>`:""}</div></div>`}
  h+=liste.length?`<ul class="tp-liste">${liste.map(x=>`<li><div class="tp-ust"><b>${esc(x.ad)}</b>${yildizlar(x.puan)}<small>${esc(tarih(x.olusturma))}</small></div>${x.metin?`<p>${esc(x.metin)}</p>`:""}</li>`).join("")}</ul>`:"";
  alan.innerHTML=h;
  const g=$$("tpGiris");if(g)g.onclick=()=>girisIste("yorum");
  const d=$$("tpDuzenle");if(d)d.onclick=()=>yorumCiz(r,veri,o,ben,true);
  const v=$$("tpVazgec");if(v)v.onclick=()=>yorumCiz(r,veri,o,ben,false);
  const s=$$("tpSil");if(s)s.onclick=()=>{
    if(s.dataset.emin!=="1"){s.dataset.emin="1";s.textContent=T("Silmek için tekrar dokun","Tap again to delete");setTimeout(()=>{if(s.isConnected){s.dataset.emin="";s.textContent=T("Sil","Delete")}},4000);return}
    s.disabled=true;o.c.from("yorumlar").delete().eq("id",ben.id).then(({error})=>{
      if(error){toast(T("Silinemedi, tekrar dene","Could not delete, try again"));s.disabled=false;return}
      YORUM.delete(r.key);toast(T("Yorumun silindi","Your review was deleted"));puanlariYukle();sheet(r)})};
  const kutu=$$("tpFormKutu");if(!kutu)return;
  let puan=ben?ben.puan:0;
  kutu.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{puan=+b.dataset.p;kutu.querySelectorAll("[data-p]").forEach(x=>{x.classList.toggle("on",+x.dataset.p<=puan);x.setAttribute("aria-checked",+x.dataset.p===puan)})});
  $$("tpGonder").onclick=async()=>{
    const hata=$$("tpHata"),btn=$$("tpGonder"),metin=$$("tpMetin").value.trim().slice(0,1000);
    if(!puan){hata.textContent=T("Lütfen 1–5 arası yıldız seç.","Please choose 1–5 stars.");return}
    btn.disabled=true;hata.textContent="";
    const o2=await oturum();if(!o2){btn.disabled=false;girisIste("yorum");return}
    const kayit={puan,metin,ad:o2.ad.slice(0,40)};
    const res=ben?await o2.c.from("yorumlar").update(kayit).eq("id",ben.id):await o2.c.from("yorumlar").insert({...kayit,tarif:r.key});
    btn.disabled=false;
    if(res.error){hata.textContent=/sınır/i.test(res.error.message)?res.error.message:T("Gönderilemedi. Bağlantını kontrol edip tekrar dene.","Could not send. Check your connection and try again.");return}
    toast(T("Teşekkürler! Yorumun onaydan sonra görünecek.","Thanks! Your review will appear after approval."));
    YORUM.delete(r.key);sheet(r);
  };
}
function rozet(d){return `<span class="tp-rozet ${d}">${d==="onayli"?T("Yayında","Published"):d==="red"?T("Yayınlanmadı","Not published"):T("Onay bekliyor","Awaiting approval")}</span>`}

/* ---------- pencere ---------- */
function pencere(baslik,ic){
  let sc=$$("tpScrim"),m=$$("tpModal");
  if(!m){
    sc=document.createElement("div");sc.className="pm-scrim";sc.id="tpScrim";sc.hidden=true;
    m=document.createElement("section");m.className="pm tp-modal";m.id="tpModal";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-labelledby","tpBaslik");m.hidden=true;
    document.body.append(sc,m);sc.onclick=kapat;
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!m.hidden)kapat()});
  }
  m.innerHTML=`<button class="icon-btn pm-close" type="button" id="tpKapat" aria-label="${esc(T("Kapat","Close"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button><h2 id="tpBaslik">${baslik}</h2><div id="tpIc">${ic}</div>`;
  $$("tpKapat").onclick=kapat;
  try{if(!$$("pm").hidden)closeProfile()}catch(e){}
  sc.hidden=false;m.hidden=false;m.scrollTop=0;document.body.style.overflow="hidden";
  setTimeout(()=>{try{$$("tpKapat").focus()}catch(e){}},30);
  return m;
}
function kapat(){const m=$$("tpModal"),sc=$$("tpScrim");if(m)m.hidden=true;if(sc)sc.hidden=true;if(!state.open)document.body.style.overflow=""}

/* ---------- tarif gönderme ---------- */
const TURLER=[["","Seçilmedi","Not set"],["Soup","Çorba","Soup"],["Main course","Ana yemek","Main course"],["Salad","Salata / meze","Salad / meze"],["Bread","Ekmek / hamur işi","Bread / pastry"],["Dessert","Tatlı","Dessert"],["Beverage","İçecek","Drink"]];
async function tarifFormu(){
  const o=await oturum();if(!o){girisIste("tarif");return}
  const ulkeler=DATA.filter(c=>/^[a-z]{2}$|^x-[a-z-]{1,20}$/.test(c.id)).map(c=>[c.id,CN(c)]).sort((a,b)=>a[1].localeCompare(b[1],LANG));
  const m=pencere(T("📝 Tarifini paylaş","📝 Share your recipe"),`
  <p class="tp-not" style="margin-top:0">${T("Tarifin incelendikten sonra sitede adınla yayınlanır. Yıldızlı alanlar zorunlu.","Your recipe is published under your name after review. Starred fields are required.")}</p>
  <form class="tp-form" id="tpTarifForm" novalidate>
    <label for="tfBaslik">${T("Tarifin adı","Recipe name")} *</label><input type="text" id="tfBaslik" maxlength="80" required placeholder="${esc(T("ör. Anneannemin Karnıyarığı","e.g. Grandma's Stuffed Aubergines"))}">
    <label for="tfAciklama">${T("Kısa açıklama","Short description")} <em>${T("(isteğe bağlı)","(optional)")}</em></label><textarea id="tfAciklama" maxlength="300" style="min-height:70px" placeholder="${esc(T("Bu tarifin hikâyesi ya da neden sevdiğin…","The story behind it, or why you love it…"))}"></textarea>
    <div class="tp-iki">
      <label>${T("Mutfak (ülke)","Cuisine (country)")} *<select id="tfUlke">${ulkeler.map(([id,n])=>`<option value="${esc(id)}"${id==="tr"?" selected":""}>${esc(n)}</option>`).join("")}</select></label>
      <label>${T("Tür","Type")}<select id="tfTur">${TURLER.map(x=>`<option value="${x[0]}">${esc(EN()?x[2]:x[1])}</option>`).join("")}</select></label>
      <label>${T("Zorluk","Difficulty")} *<select id="tfZorluk"><option value="Kolay">${T("Kolay","Easy")}</option><option value="Orta">${T("Orta","Medium")}</option><option value="Zor">${T("Zor","Hard")}</option></select></label>
      <label>${T("Süre (dakika)","Time (minutes)")} *<input type="number" id="tfSure" min="1" max="1440" inputmode="numeric" placeholder="45"></label>
      <label>${T("Kaç kişilik","Servings")} *<input type="number" id="tfPorsiyon" min="1" max="50" inputmode="numeric" placeholder="4"></label>
    </div>
    <label for="tfMalz">${T("Malzemeler","Ingredients")} * <em>${T("(her satıra bir malzeme)","(one per line)")}</em></label><textarea id="tfMalz" placeholder="${esc(T("2 adet patlıcan\n250 g kıyma\n1 adet soğan","2 aubergines\n250 g minced meat\n1 onion"))}"></textarea>
    <label for="tfAdim">${T("Yapılışı","Method")} * <em>${T("(her satıra bir adım)","(one step per line)")}</em></label><textarea id="tfAdim" style="min-height:150px" placeholder="${esc(T("Patlıcanları alacalı soyup kızartın.\nKıymayı soğanla kavurun.","Peel the aubergines in stripes and fry them.\nBrown the mince with the onion."))}"></textarea>
    <label for="tfIpucu">${T("Püf noktası","Tip")} <em>${T("(isteğe bağlı)","(optional)")}</em></label><input type="text" id="tfIpucu" maxlength="300">
    <label for="tfFoto">${T("Yemeğin fotoğrafı","Photo of the dish")} *</label>
    <div class="tp-foto"><img id="tfOn" alt="" hidden><input type="file" id="tfFoto" accept="image/*"></div>
    <p class="tp-not">${T("Kendi çektiğin bir fotoğraf olmalı. İnternetten alınan fotoğraflar kabul edilmez.","It must be a photo you took yourself. Photos taken from the internet are not accepted.")}</p>
    <label class="tp-onay"><input type="checkbox" id="tfOnay"><span>${T(`Bu tarif ve fotoğraf bana ait (ya da paylaşma hakkım var). Dünya Mutfağı'nda <b>${esc(o.ad)}</b> adıyla yayınlanmasını ve sitede gösterilmesini kabul ediyorum. <a href="/kosullar.html" target="_blank" rel="noopener">Kullanım Koşulları</a>`,`This recipe and photo are mine (or I have the right to share them). I agree to them being published on Dünya Mutfağı under the name <b>${esc(o.ad)}</b>. <a href="/kosullar.html?lang=en" target="_blank" rel="noopener">Terms of Use</a>`)}</span></label>
    <p class="tp-hata" id="tfHata" role="alert"></p>
    <div class="tp-sat"><button class="btn primary" type="submit" id="tfGonder">${T("Gönder","Submit")}</button><button class="link-btn" type="button" id="tfVazgec">${T("Vazgeç","Cancel")}</button></div>
  </form>`);
  let foto=null;
  $$("tfVazgec").onclick=kapat;
  $$("tfFoto").onchange=async e=>{
    const f=e.target.files&&e.target.files[0],h=$$("tfHata");h.textContent="";foto=null;$$("tfOn").hidden=true;if(!f)return;
    if(!/^image\//.test(f.type)&&!/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)){h.textContent=T("Lütfen bir fotoğraf dosyası seç.","Please choose a photo file.");return}
    if(f.size>25*1024*1024){h.textContent=T("Fotoğraf çok büyük (en fazla 25 MB).","The photo is too large (max 25 MB).");return}
    try{foto=await kucult(f);$$("tfOn").src=URL.createObjectURL(foto.k);$$("tfOn").hidden=false}
    catch(err){h.textContent=T("Bu fotoğraf açılamadı. JPEG ya da PNG bir fotoğraf dene.","This photo could not be opened. Try a JPEG or PNG photo.")}
  };
  $$("tpTarifForm").onsubmit=async e=>{
    e.preventDefault();const h=$$("tfHata"),btn=$$("tfGonder");h.textContent="";
    const v=id=>$$(id).value.trim();
    const baslik=v("tfBaslik").replace(/\s+/g," "),malz=satirlar(v("tfMalz"),40,200),adim=satirlar(v("tfAdim"),30,600);
    const sure=parseInt(v("tfSure"),10),pors=parseInt(v("tfPorsiyon"),10);
    const hataVer=(msg,id)=>{h.textContent=msg;if(id)try{$$(id).focus()}catch(x){}};
    if(baslik.length<3)return hataVer(T("Tarifin adını yaz (en az 3 harf).","Enter the recipe name (at least 3 letters)."),"tfBaslik");
    if(!(sure>=1&&sure<=1440))return hataVer(T("Süreyi dakika olarak yaz (1–1440).","Enter the time in minutes (1–1440)."),"tfSure");
    if(!(pors>=1&&pors<=50))return hataVer(T("Kaç kişilik olduğunu yaz (1–50).","Enter the number of servings (1–50)."),"tfPorsiyon");
    if(malz.length<2)return hataVer(T("En az 2 malzeme yaz, her satıra bir tane.","Enter at least 2 ingredients, one per line."),"tfMalz");
    if(malz.join("|").length>4000)return hataVer(T("Malzeme listesi çok uzun.","The ingredient list is too long."),"tfMalz");
    if(!adim.length)return hataVer(T("Yapılış adımlarını yaz.","Enter the method steps."),"tfAdim");
    if(adim.join("|").length>8000)return hataVer(T("Yapılış metni çok uzun.","The method is too long."),"tfAdim");
    if(!foto)return hataVer(T("Yemeğin fotoğrafını ekle.","Add a photo of the dish."),"tfFoto");
    if(!$$("tfOnay").checked)return hataVer(T("Göndermek için onay kutusunu işaretle.","Tick the consent box to submit."),"tfOnay");
    btn.disabled=true;btn.textContent=T("Gönderiliyor…","Sending…");
    const o2=await oturum();if(!o2){btn.disabled=false;btn.textContent=T("Gönder","Submit");girisIste("tarif");return}
    const id=uuid(),yol=o2.user.id+"/"+id+".jpg",depo=o2.c.storage.from(BUCKET);
    try{
      let r=await depo.upload(yol,foto.b,{contentType:"image/jpeg",upsert:false});if(r.error)throw r.error;
      r=await depo.upload(kucuk(yol),foto.k,{contentType:"image/jpeg",upsert:false});if(r.error)throw r.error;
      const ins=await o2.c.from("uye_tarifleri").insert({id,ad:o2.ad.slice(0,40),baslik,aciklama:v("tfAciklama").slice(0,300),ulke:$$("tfUlke").value,tur:$$("tfTur").value||null,
        sure_dk:sure,porsiyon:pors,zorluk:$$("tfZorluk").value,malzemeler:malz,adimlar:adim,ipucu:v("tfIpucu").slice(0,300),foto:yol});
      if(ins.error){depo.remove([yol,kucuk(yol)]).catch(()=>{});throw ins.error}
    }catch(err){
      btn.disabled=false;btn.textContent=T("Gönder","Submit");
      h.textContent=/sınır/i.test(err&&err.message||"")?err.message:T("Gönderilemedi. Bağlantını kontrol edip tekrar dene.","Could not send. Check your connection and try again.");return}
    toast(T("Tarifin gönderildi! İncelendikten sonra yayınlanacak.","Recipe sent! It will be published after review."));bolumYenile();
    gonderdiklerim();
  };
}
/* Fotoğrafı tarayıcıda küçült: büyük (en fazla 1600 px) ve kart için küçük (480 px) JPEG */
async function kucult(f){
  let src;
  if(window.createImageBitmap){try{src=await createImageBitmap(f,{imageOrientation:"from-image"})}catch(e){src=null}}
  if(!src)src=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(f)});
  const W=src.width||src.naturalWidth,Hh=src.height||src.naturalHeight;if(!W||!Hh)throw new Error("boyut");
  const yap=(max,q)=>new Promise((ok,no)=>{const s=Math.min(1,max/Math.max(W,Hh)),c=document.createElement("canvas");c.width=Math.round(W*s);c.height=Math.round(Hh*s);
    const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(new Error("jpeg")),"image/jpeg",q)});
  const b=await yap(1600,.84),k=await yap(480,.8);
  if(b.size>3*1024*1024)throw new Error("büyük");
  return {b,k};
}

/* ---------- gönderdiklerim ---------- */
async function gonderdiklerim(){
  const o=await oturum();if(!o){girisIste("tarif");return}
  const m=pencere(T("📋 Gönderdiklerim","📋 My submissions"),`<p class="tp-bos">${T("Yükleniyor…","Loading…")}</p>`);
  const [t,y]=await Promise.all([
    o.c.from("uye_tarifleri").select("id,baslik,durum,red_nedeni,olusturma,foto").eq("kullanici_id",o.user.id).order("olusturma",{ascending:false}),
    o.c.from("yorumlar").select("id,tarif,puan,metin,durum,olusturma").eq("kullanici_id",o.user.id).order("olusturma",{ascending:false}).limit(50)]);
  if(m.hidden)return;
  const tl=t.data||[],yl=y.data||[];
  let h=`<div class="tp-sat" style="margin:0 0 6px"><button class="btn primary" type="button" id="tpYeni">${T("+ Yeni tarif gönder","+ Share a new recipe")}</button></div>`;
  h+=`<h3 class="pp-h">${T("Tariflerim","My recipes")} (${tl.length})</h3>`;
  h+=tl.length?tl.map(x=>`<div class="tp-mini" data-id="${esc(x.id)}"><img src="${esc(PUB+kucuk(x.foto))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div><b>${esc(x.baslik)}</b><small>${esc(tarih(x.olusturma))}</small> ${rozet(x.durum)}${x.durum==="red"&&x.red_nedeni?`<small style="display:block">${T("Neden","Reason")}: ${esc(x.red_nedeni)}</small>`:""}</div>
      ${x.durum==="onayli"?`<button class="link-btn" type="button" data-ac="uy-${esc(x.id)}">${T("Aç","Open")}</button>`:""}<button class="link-btn tp-tehlike" type="button" data-sil="${esc(x.id)}" data-foto="${esc(x.foto)}">${T("Sil","Delete")}</button></div>`).join("")
    :`<p class="tp-bos">${T("Henüz tarif göndermedin.","You haven't shared a recipe yet.")}</p>`;
  h+=`<h3 class="pp-h">${T("Yorumlarım","My reviews")} (${yl.length})</h3>`;
  h+=yl.length?yl.map(x=>{const r=RECIPES.find(z=>z.key===x.tarif);return `<div class="tp-mini"><div><b>${esc(r?L(r,"title"):x.tarif)}</b>${yildizlar(x.puan)} ${rozet(x.durum)}${x.metin?`<small style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.metin)}</small>`:""}</div>${r?`<button class="link-btn" type="button" data-ac="${esc(x.tarif)}">${T("Aç","Open")}</button>`:""}</div>`}).join("")
    :`<p class="tp-bos">${T("Henüz yorum yazmadın.","You haven't written a review yet.")}</p>`;
  $$("tpIc").innerHTML=h;
  $$("tpYeni").onclick=tarifFormu;
  m.querySelectorAll("[data-ac]").forEach(b=>b.onclick=()=>{kapat();openSheet(b.dataset.ac)});
  m.querySelectorAll("[data-sil]").forEach(b=>b.onclick=async()=>{
    if(b.dataset.emin!=="1"){b.dataset.emin="1";b.textContent=T("Emin misin? Tekrar dokun","Sure? Tap again");return}
    b.disabled=true;const o2=await oturum();if(!o2)return;
    const {error}=await o2.c.from("uye_tarifleri").delete().eq("id",b.dataset.sil);
    if(error){toast(T("Silinemedi","Could not delete"));b.disabled=false;return}
    o2.c.storage.from(BUCKET).remove([b.dataset.foto,kucuk(b.dataset.foto)]).catch(()=>{});
    uyeCikar(b.dataset.sil);toast(T("Tarif silindi","Recipe deleted"));gonderdiklerim();
  });
}

/* ---------- yönetim paneli ---------- */
let ySekme="tarif";
async function yonetim(sekme){
  if(sekme)ySekme=sekme;
  const o=await oturum();if(!o||!(await yoneticiMi(o))){toast(T("Bu bölüm yalnız yönetici içindir","This area is for admins only"));return}
  const m=pencere(T("🛡️ Yönetim","🛡️ Moderation"),`<div class="tp-sekme" role="group">
    <button type="button" data-s="tarif" aria-pressed="${ySekme==="tarif"}">${T("Bekleyen tarifler","Pending recipes")} <span id="ysT"></span></button>
    <button type="button" data-s="yorum" aria-pressed="${ySekme==="yorum"}">${T("Bekleyen yorumlar","Pending reviews")} <span id="ysY"></span></button>
    <button type="button" data-s="yayin" aria-pressed="${ySekme==="yayin"}">${T("Yayındakiler","Published")}</button></div><div id="ysIc"><p class="tp-bos">${T("Yükleniyor…","Loading…")}</p></div>`);
  m.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>yonetim(b.dataset.s));
  const c=o.c;
  const [bt,by]=await Promise.all([c.from("uye_tarifleri").select("id",{count:"exact",head:true}).eq("durum","bekliyor"),c.from("yorumlar").select("id",{count:"exact",head:true}).eq("durum","bekliyor")]);
  if(m.hidden)return;
  $$("ysT").textContent=`(${bt.count||0})`;$$("ysY").textContent=`(${by.count||0})`;bekleyenSay=(bt.count||0)+(by.count||0);
  const ic=$$("ysIc");
  if(ySekme==="tarif"){
    const {data,error}=await c.from("uye_tarifleri").select("*").eq("durum","bekliyor").order("olusturma").limit(30);
    if(error){ic.innerHTML=`<p class="tp-bos">${T("Yüklenemedi","Could not load")}</p>`;return}
    ic.innerHTML=data.length?data.map(x=>{const ul=DATA.find(z=>z.id===x.ulke);return `<article class="tp-kart" data-id="${esc(x.id)}">
      <img src="${esc(PUB+x.foto)}" alt="" loading="lazy">
      <h3>${esc(x.baslik)}</h3><div class="tp-meta">👤 ${esc(x.ad)} · ${esc(tarih(x.olusturma))} · ${esc(ul?CN(ul):x.ulke)} · ${x.sure_dk} ${T("dk","min")} · ${x.porsiyon} ${T("kişilik","servings")} · ${esc(x.zorluk)}${x.tur?" · "+esc(x.tur):""}</div>
      ${x.aciklama?`<p>${esc(x.aciklama)}</p>`:""}
      <b>${T("Malzemeler","Ingredients")}</b><ul>${x.malzemeler.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
      <b>${T("Yapılışı","Method")}</b><ol>${x.adimlar.map(i=>`<li>${esc(i)}</li>`).join("")}</ol>
      ${x.ipucu?`<p>💡 ${esc(x.ipucu)}</p>`:""}
      <div class="tp-sat"><button class="btn primary" type="button" data-onay>${T("✅ Yayınla","✅ Publish")}</button><button class="btn" type="button" data-red>${T("❌ Reddet","❌ Reject")}</button></div>
      <div data-redkutu hidden style="margin-top:10px"><input type="text" maxlength="300" placeholder="${esc(T("Neden? (üyeye gösterilir, isteğe bağlı)","Reason (shown to the member, optional)"))}" style="width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--bg);color:var(--ink);font:inherit">
        <div class="tp-sat"><button class="btn" type="button" data-redok>${T("Reddet ve fotoğrafı sil","Reject and delete photo")}</button></div></div></article>`}).join("")
      :`<p class="tp-bos">${T("Bekleyen tarif yok. 🎉","No pending recipes. 🎉")}</p>`;
    ic.querySelectorAll(".tp-kart").forEach(k=>{
      const id=k.dataset.id,x=data.find(z=>z.id===id);
      k.querySelector("[data-onay]").onclick=async e=>{e.target.disabled=true;
        const {error}=await c.from("uye_tarifleri").update({durum:"onayli"}).eq("id",id);
        if(error){toast(T("Olmadı: ","Failed: ")+error.message);e.target.disabled=false;return}
        uyeEkle([{...x,durum:"onayli"}]);toast(T("Tarif yayında","Recipe published"));yonetim()};
      k.querySelector("[data-red]").onclick=()=>{k.querySelector("[data-redkutu]").hidden=false};
      k.querySelector("[data-redok]").onclick=async e=>{e.target.disabled=true;
        const neden=k.querySelector("[data-redkutu] input").value.trim().slice(0,300)||null;
        const {error}=await c.from("uye_tarifleri").update({durum:"red",red_nedeni:neden}).eq("id",id);
        if(error){toast(T("Olmadı: ","Failed: ")+error.message);e.target.disabled=false;return}
        c.storage.from(BUCKET).remove([x.foto,kucuk(x.foto)]).catch(()=>{});toast(T("Tarif reddedildi","Recipe rejected"));yonetim()};
    });
  }else if(ySekme==="yorum"){
    const {data,error}=await c.from("yorumlar").select("*").eq("durum","bekliyor").order("olusturma").limit(60);
    if(error){ic.innerHTML=`<p class="tp-bos">${T("Yüklenemedi","Could not load")}</p>`;return}
    ic.innerHTML=data.length?`<ul class="tp-liste">${data.map(x=>{const r=RECIPES.find(z=>z.key===x.tarif);return `<li data-id="${esc(x.id)}"><div class="tp-ust"><b>${esc(x.ad)}</b>${yildizlar(x.puan)}<small>${esc(tarih(x.olusturma))}</small></div>
      <small>🍽️ ${r?`<button class="link-btn" type="button" data-ac="${esc(x.tarif)}" style="padding:0">${esc(L(r,"title"))}</button>`:esc(x.tarif)}</small>
      ${x.metin?`<p>${esc(x.metin)}</p>`:`<p class="tp-not">${T("(yalnız puan)","(rating only)")}</p>`}
      <div class="tp-sat"><button class="btn primary" type="button" data-onay>${T("✅ Yayınla","✅ Publish")}</button><button class="btn" type="button" data-red>${T("❌ Reddet","❌ Reject")}</button></div></li>`}).join("")}</ul>`
      :`<p class="tp-bos">${T("Bekleyen yorum yok. 🎉","No pending reviews. 🎉")}</p>`;
    ic.querySelectorAll("[data-ac]").forEach(b=>b.onclick=()=>{kapat();openSheet(b.dataset.ac)});
    ic.querySelectorAll("li[data-id]").forEach(li=>{const id=li.dataset.id,x=data.find(z=>z.id===id);
      const set=async(durum,e)=>{e.target.disabled=true;const {error}=await c.from("yorumlar").update({durum}).eq("id",id);
        if(error){toast(T("Olmadı: ","Failed: ")+error.message);e.target.disabled=false;return}
        YORUM.delete(x.tarif);if(durum==="onayli")puanlariYukle();toast(durum==="onayli"?T("Yorum yayında","Review published"):T("Yorum reddedildi","Review rejected"));yonetim()};
      li.querySelector("[data-onay]").onclick=e=>set("onayli",e);li.querySelector("[data-red]").onclick=e=>set("red",e)});
  }else{
    const [t,y]=await Promise.all([c.from("uye_tarifleri").select("id,baslik,ad,foto,olusturma").eq("durum","onayli").order("olusturma",{ascending:false}).limit(40),
      c.from("yorumlar").select("id,tarif,ad,puan,metin,olusturma").eq("durum","onayli").order("olusturma",{ascending:false}).limit(40)]);
    const tl=t.data||[],yl=y.data||[];
    ic.innerHTML=`<h3 class="pp-h">${T("Üye tarifleri","Member recipes")} (${tl.length})</h3>`+(tl.length?tl.map(x=>`<div class="tp-mini" data-t="${esc(x.id)}" data-foto="${esc(x.foto)}"><img src="${esc(PUB+kucuk(x.foto))}" alt="" loading="lazy"><div><b>${esc(x.baslik)}</b><small>👤 ${esc(x.ad)} · ${esc(tarih(x.olusturma))}</small></div><button class="link-btn tp-tehlike" type="button" data-kaldir>${T("Kaldır","Remove")}</button></div>`).join(""):`<p class="tp-bos">—</p>`)
      +`<h3 class="pp-h">${T("Yorumlar","Reviews")} (${yl.length})</h3>`+(yl.length?yl.map(x=>{const r=RECIPES.find(z=>z.key===x.tarif);return `<div class="tp-mini" data-y="${esc(x.id)}" data-tarif="${esc(x.tarif)}"><div><b>${esc(x.ad)} · ${esc(r?L(r,"title"):x.tarif)}</b>${yildizlar(x.puan)}${x.metin?`<small style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.metin)}</small>`:""}</div><button class="link-btn tp-tehlike" type="button" data-kaldir>${T("Kaldır","Remove")}</button></div>`}).join(""):`<p class="tp-bos">—</p>`);
    ic.querySelectorAll("[data-kaldir]").forEach(b=>b.onclick=async()=>{
      if(b.dataset.emin!=="1"){b.dataset.emin="1";b.textContent=T("Emin misin?","Sure?");return}
      b.disabled=true;const row=b.closest(".tp-mini");
      if(row.dataset.t){const {error}=await c.from("uye_tarifleri").delete().eq("id",row.dataset.t);if(error){toast(error.message);b.disabled=false;return}
        c.storage.from(BUCKET).remove([row.dataset.foto,kucuk(row.dataset.foto)]).catch(()=>{});uyeCikar(row.dataset.t)}
      else{const {error}=await c.from("yorumlar").delete().eq("id",row.dataset.y);if(error){toast(error.message);b.disabled=false;return}YORUM.delete(row.dataset.tarif);puanlariYukle()}
      toast(T("Kaldırıldı","Removed"));yonetim()});
  }
}
async function bekleyenSayisi(o){
  try{const [a,b]=await Promise.all([o.c.from("uye_tarifleri").select("id",{count:"exact",head:true}).eq("durum","bekliyor"),o.c.from("yorumlar").select("id",{count:"exact",head:true}).eq("durum","bekliyor")]);
    bekleyenSay=(a.count||0)+(b.count||0)}catch(e){}
  return bekleyenSay;
}

/* ---------- profil düğmeleri ve tarif çağrısı ---------- */
let profSira=0;
async function profil(){
  bolumYenile();
  const box=$$("pmTopluluk");if(!box)return;const sira=++profSira;
  if(!PROFILE){box.innerHTML="";return}
  const ciz=(yon,n)=>{box.innerHTML=`<div class="tp-pbtn"><button class="btn" type="button" id="tpPTarif">📝 ${T("Tarif gönder","Share a recipe")}</button><button class="btn" type="button" id="tpPGonder">📋 ${T("Gönderdiklerim","My submissions")}</button>${yon?`<button class="btn" type="button" id="tpPYon">🛡️ ${T("Yönetim","Moderation")}${n?`<span class="tp-say">${n}</span>`:""}</button>`:""}</div>`;
    $$("tpPTarif").onclick=tarifFormu;$$("tpPGonder").onclick=gonderdiklerim;const y=$$("tpPYon");if(y)y.onclick=()=>yonetim()};
  ciz(false,0);
  const o=await oturum();if(sira!==profSira||!o)return;
  if(await yoneticiMi(o)){const n=await bekleyenSayisi(o);if(sira===profSira)ciz(true,n)}
}
/* ---------- ana sayfadaki "Üye tarifleri" bölümü ---------- */
function kartcik(r,alt){
  const u=r.src==="uye"?r.uyeKucuk:(typeof cardImg==="function"?cardImg(thumbUrl(r)):thumbUrl(r));
  const p=PUAN.get(r.key);
  return `<button type="button" class="tp-kc" data-ac="${esc(r.key)}"><span class="tp-kc-img">${u?`<img src="${esc(u)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:esc(r.emoji||"🍽️")}</span>
    <span class="tp-kc-t"><b>${esc(L(r,"title"))}</b><small>${esc(alt)}</small>${p?`<span class="tp-y">★ ${sayi(p.o)} <small>(${p.n})</small></span>`:""}</span></button>`;
}
let bolumSira=0;
async function bolum(){
  const el=$$("tpBolum");if(!el)return;const sira=++bolumSira;
  const uye=RECIPES.filter(r=>r.src==="uye").sort((a,b)=>String(b.uyeTarih).localeCompare(String(a.uyeTarih))).slice(0,12);
  const enIyi=[...PUAN.entries()].map(([k,p])=>({r:RECIPES.find(x=>x.key===k),p})).filter(x=>x.r)
    .sort((a,b)=>(b.p.o*b.p.n+4*3.5)/(b.p.n+3.5)-(a.p.o*a.p.n+4*3.5)/(a.p.n+3.5)||b.p.n-a.p.n).slice(0,10);
  let h=`<div class="p-head"><h2 id="tpBolumBaslik">👩‍🍳 ${T("Üye tarifleri","Member recipes")}</h2><p>${T("Sevdiğin bir tarifi fotoğrafıyla paylaş; incelendikten sonra adınla yayınlansın, herkes deneyip puanlasın.","Share a recipe you love with a photo; after review it's published under your name for everyone to try and rate.")}</p></div>
  <ol class="tp-adim">
    <li><span>📝</span><b>${T("Gönder","Send")}</b><small>${T("Tarifini ve yemeğin fotoğrafını ekle.","Add your recipe and a photo of the dish.")}</small></li>
    <li><span>🔎</span><b>${T("İncelenir","Review")}</b><small>${T("Site yöneticisi tarifine göz atar.","The site admin checks your recipe.")}</small></li>
    <li><span>🎉</span><b>${T("Yayınlanır","Published")}</b><small>${T("Adınla yayına girer, herkes puan verebilir.","It goes live under your name and anyone can rate it.")}</small></li>
  </ol>
  <div class="tp-sat tp-bolum-sat"><button class="btn primary" type="button" id="tpBolumGonder">📝 ${T("Tarif gönder","Share a recipe")}</button>
    <details class="tp-kural"><summary>${T("Kurallar","Rules")}</summary><ul>
      <li>${T("Tarif ve fotoğraf sana ait olmalı; internetten alınan fotoğraf kabul edilmez.","The recipe and photo must be yours; photos taken from the internet are not accepted.")}</li>
      <li>${T("Fotoğraf gerçekten o yemeği göstermeli.","The photo must actually show the dish.")}</li>
      <li>${T("Reklam, hakaret, kişisel bilgi ya da yanıltıcı sağlık bilgisi yayınlanmaz.","Ads, insults, personal data or misleading health claims are not published.")}</li>
      <li>${T("Günde en fazla 5 tarif gönderebilirsin; tarifini istediğin zaman silebilirsin.","You can send up to 5 recipes a day and delete yours at any time.")}</li></ul>
      <a href="/kosullar.html${EN()?"?lang=en":""}" target="_blank" rel="noopener">${T("Kullanım Koşulları","Terms of Use")}</a></details></div>
  <div id="tpBenim"></div>
  <h3 class="tp-alt">🆕 ${T("Son paylaşılan tarifler","Latest member recipes")}</h3>
  ${uye.length?`<div class="tp-iz">${uye.map(r=>kartcik(r,"👤 "+r.uyeAd)).join("")}</div>`:`<p class="tp-bos">${T("Henüz üye tarifi yok. İlk tarifi sen gönder, burada ilk sen görün!","No member recipes yet. Send the first one and be featured here!")}</p>`}
  <h3 class="tp-alt">⭐ ${T("En çok puan alanlar","Top rated")}</h3>
  ${enIyi.length?`<div class="tp-iz">${enIyi.map(x=>kartcik(x.r,FLtxt(x.r))).join("")}</div>`:`<p class="tp-bos">${T("Henüz puan verilmedi. Denediğin tariflere puan ver, en sevilenler burada görünsün.","No ratings yet. Rate recipes you've tried and the favourites will show up here.")}</p>`}`;
  el.innerHTML=h;
  $$("tpBolumGonder").onclick=tarifFormu;
  el.querySelectorAll("[data-ac]").forEach(b=>b.onclick=()=>openSheet(b.dataset.ac));
  const o=await oturum();if(sira!==bolumSira||!o)return;
  const {data}=await o.c.from("uye_tarifleri").select("id,baslik,durum,red_nedeni,olusturma,foto").eq("kullanici_id",o.user.id).order("olusturma",{ascending:false}).limit(3);
  if(sira!==bolumSira)return;
  const box=$$("tpBenim");if(!box)return;
  box.innerHTML=`<h3 class="tp-alt">📋 ${T("Gönderdiklerim","My submissions")}</h3>`+((data&&data.length)?data.map(x=>`<div class="tp-mini"><img src="${esc(PUB+kucuk(x.foto))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div><b>${esc(x.baslik)}</b><small>${esc(tarih(x.olusturma))}</small> ${rozet(x.durum)}${x.durum==="red"&&x.red_nedeni?`<small style="display:block">${T("Neden","Reason")}: ${esc(x.red_nedeni)}</small>`:""}</div>${x.durum==="onayli"?`<button class="link-btn" type="button" data-ac="uy-${esc(x.id)}">${T("Aç","Open")}</button>`:""}</div>`).join("")
    +`<button class="link-btn" type="button" id="tpBenimTum">${T("Tümünü gör ve yorumlarım →","See all, including my reviews →")}</button>`
    :`<p class="tp-bos">${T("Henüz tarif göndermedin.","You haven't shared a recipe yet.")} <button class="link-btn" type="button" id="tpBenimTum" style="padding:0">${T("Yorumlarım →","My reviews →")}</button></p>`);
  box.querySelectorAll("[data-ac]").forEach(b=>b.onclick=()=>openSheet(b.dataset.ac));
  $$("tpBenimTum").onclick=gonderdiklerim;
}
function FLtxt(r){try{return CN(r.country)}catch(e){return""}}
let bolumT=0;function bolumYenile(){clearTimeout(bolumT);bolumT=setTimeout(()=>{try{bolum()}catch(e){}},80)}
/* yöneticiye oturum başında bir kez hatırlatma */
async function yoneticiHatirlat(){
  try{if(sessionStorage.getItem("tp-hatir"))return}catch(e){}
  const o=await oturum();if(!o||!(await yoneticiMi(o)))return;
  const n=await bekleyenSayisi(o);try{sessionStorage.setItem("tp-hatir","1")}catch(e){}
  if(n)toast(T(`🛡️ ${n} içerik onay bekliyor (Profil → Yönetim)`,`🛡️ ${n} item(s) awaiting approval (Profile → Moderation)`));
}

window.Topluluk={sheet,yildiz,uyeEtiket,kredi,profil,bolum,tarifFormu,gonderdiklerim,yonetim,_PUAN:PUAN};
function basla(){bolum();puanlariYukle();uyeTarifleriYukle();setTimeout(yoneticiHatirlat,4000)}
if(document.readyState==="complete")setTimeout(basla,300);else addEventListener("load",()=>setTimeout(basla,300));
const eskiDil=window.setLang;
if(typeof eskiDil==="function"&&!eskiDil._tp){const yeni=function(){const r=eskiDil.apply(this,arguments);bolumYenile();return r};yeni._tp=1;window.setLang=yeni}
})();
