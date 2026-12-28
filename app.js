// Aile bütçe defteri: Firebase (Auth + Firestore) ile çalışan, Claude'dan bağımsız uygulama.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,sendPasswordResetEmail,signOut}
  from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,getDoc,setDoc,updateDoc,
  onSnapshot,getDocs,query,where,orderBy,limit,arrayUnion,serverTimestamp,increment,writeBatch,FieldPath}
  from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

/* ---------- sabitler ---------- */
const IC={
 fatura:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
 market:'M3 4h2l2.4 11h10.2l2-8H6.2M9 20h.01M17 20h.01',
 pazar:'M4 10h16l-2 10H6zM8 10l4-6 4 6M9 14v3M15 14v3',
 ulasim:'M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h4',
 sigara:'M2 15h15v3H2zM19.5 15v3M18 11c0-2-2-2-2-4M21 11c0-2-2-2-2-4',
 alisveris:'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
 online:'M3 7.5l9-4.5 9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9',
 saglik:'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20zM12 10v5M9.5 12.5h5',
 egitim:'M4 5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 1 2-2h14v3H6',
 ev:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
 diger:'M5 12h.01M12 12h.01M19 12h.01',
 maas:'M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h2',
 ek:'M3 17l6-6 4 4 8-8M15 7h6v6',
 digergelir:'M12 5v14M5 12h14',
 xfer:'M4 8h13l-3-3M20 16H7l3 3',
 adj:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
 card:'M2.5 5h19v14h-19zM2.5 10h19M6.5 15h4',
 kahve:'M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 4h-2M8 2v3M12 2v3',
 cocuk:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21a7 7 0 0 1 14 0M10 8h.01M14 8h.01',
 evcil:'M5 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM15 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 12c-3 0-5 4-5 6a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2c0-2-2-6-5-6z',
 hediye:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C9 8 7 4 9.5 4S12 8 12 8zM12 8c3 0 5-4 2.5-4S12 8 12 8',
 tatil:'M2 16l20-6-1.5-2L13 10 7 4H5l3 7-4 1.2L2.5 10H1z',
 telefon:'M7 2h10v20H7zM11 18h2',
 giyim:'M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z',
 spor:'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12',
 araba:'M5 16v3M19 16v3M3 16h18v-4l-2-5H5l-2 5zM7 13h.01M17 13h.01',
 banka:'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18',
 eglence:'M4 6h16v12H4zM10 9.5v5l4-2.5z',
 bakim:'M12 3c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 9.5 9 7 12 3z',
 cash:'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01'};
const DEF_OUT=[
 {id:'fatura',em:'🧾',n:'Fatura',c:'#c8371e'},{id:'market',em:'🛒',n:'Market',c:'#2f7d4f'},{id:'pazar',em:'🧺',n:'Pazar',c:'#7a9a1f'},
 {id:'ulasim',em:'⛽',n:'Araç Yakıt',c:'#d98c00'},{id:'sigara',em:'🚬',n:'Sigara',c:'#8a7f73',qty:true},{id:'alisveris',em:'🛍️',n:'Genel alışveriş',c:'#3b5bdb'},
 {id:'online',em:'📦',n:'İnternet alışverişi',c:'#0e7fc0'},{id:'saglik',em:'💊',n:'Sağlık',c:'#0f8a8a'},{id:'egitim',em:'📚',n:'Eğitim',c:'#7a4bc2'},
 {id:'ev',em:'🏠',n:'Ev & kira',c:'#8a5a3b'},{id:'abonelik',em:'🔁',n:'Abonelikler',c:'#c2255c'},{id:'diger',em:'📌',n:'Diğer',c:'#6b645d'}].map(c=>({...c,kind:'out'}));
const DEF_IN=[{id:'maas',em:'💰',n:'Maaş',c:'#1f7a4d'},{id:'ek',em:'📈',n:'Ek gelir',c:'#2e9e6a'},{id:'digergelir',em:'💵',n:'Diğer gelir',c:'#57a37e'}].map(c=>({...c,kind:'in'}));
let ALLCATS=[...DEF_OUT,...DEF_IN],CATS_OUT=[],CATS_IN=[],CAT={};
function rebuildCats(h){
 ALLCATS=Array.isArray(h?.cats)&&h.cats.length?h.cats:[...DEF_OUT,...DEF_IN];
 if(!ALLCATS.some(c=>c.id==='abonelik'))ALLCATS=[...ALLCATS,{id:'abonelik',em:'🔁',n:'Abonelikler',c:'#c2255c',kind:'out'}];
 CATS_OUT=ALLCATS.filter(c=>c.kind==='out'&&!c.hidden);CATS_IN=ALLCATS.filter(c=>c.kind==='in'&&!c.hidden);
 CAT={};ALLCATS.forEach(c=>CAT[c.id]=c);
 CAT.xfer={id:'xfer',n:'Kart borcu ödemesi',c:'#6f6860'};CAT.goal={id:'goal',n:'Birikim',c:'#1f7a4d',em:'🎯'};CAT.adj={id:'adj',n:'Bakiye düzeltme',c:'#6f6860'};
 if(!CAT.diger)CAT.diger={id:'diger',n:'Diğer',c:'#6b645d'}}
rebuildCats();
const EMOJIS=['🧾','💡','💧','🔥','📶','📱','🏠','🔑','🛒','🧺','🥖','🥩','🍎','🥦','🧀','🍼','⛽','🚗','🚌','🚕','🅿️','🔧','🚬','☕','🍽️','🍔','🍕','🛍️','👕','👟','💄','📦','💻','🎮','🎬','🎁','💊','🏥','🦷','📚','✏️','🎓','👶','🧸','🐶','🐱','✈️','🏖️','⚽','🏋️','💇','🧹','🧴','🔌','📌','💳','🏦','💰','💵','📈','🪙','🎉','❤️','⭐'];
const SWATCH=['#c8371e','#e8590c','#d98c00','#7a9a1f','#2f7d4f','#0f8a8a','#0e7fc0','#3b5bdb','#7a4bc2','#c2255c','#8a5a3b','#6b645d'];
const MONTHS=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const VIEWS=['ozet','hareketler','liste','hesaplar','faturalar','ayarlar'];
const PCOL=['#c8371e','#3b5bdb','#1f7a4d','#7a4bc2','#d98c00','#0f8a8a'];

/* ---------- yardımcılar ---------- */
const $=id=>document.getElementById(id);
// İçerik değişmediyse DOM'a dokunma: eşitleme bildirimlerinde gereksiz yeniden çizimi önler
const setH=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h}},H=(id,h)=>setH($(id),h);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Biçimlendiriciler bir kez kurulur (her tutar için yeniden kurmak telefonda yavaştı)
const NF0=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0}),NF2=new Intl.NumberFormat('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2}),NF1=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:1});
const fmt=n=>{n=n||0;const v=(Math.abs(n)%1?NF2:NF0).format(Math.abs(n));return (n<0?'−':'')+v+'\u00A0₺'};
const sfmt=n=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n));
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const mKey=(y,m)=>y+'-'+pad(m+1);
const shift=(key,k)=>{let [y,m]=key.split('-').map(Number);m=m-1+k;y+=Math.floor(m/12);m=((m%12)+12)%12;return mKey(y,m)};
const mLabel=key=>{const [y,m]=key.split('-');return MONTHS[+m-1]+' '+y};
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)&&x>=0?Math.round(x*100)/100:0};
const snum=v=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)?Math.round(x*100)/100:0};
const hm=ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
const dShort=s=>{const d=new Date(s+'T12:00');return d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3)};
const dLong=ms=>{const d=new Date(ms);return d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()+', '+hm(ms)};
const dayKey=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const dayLbl=k=>{const t=today();if(k===t)return 'Bugün';const y=new Date();y.setDate(y.getDate()-1);if(k===dayKey(y))return 'Dün';const d=new Date(k+'T12:00');return d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()};
const hideSplash=()=>{const e=$('splash');if(!e||e.classList.contains('off'))return;e.classList.add('off');setTimeout(()=>e.remove(),400);if(pendNew){pendNew=false;setTimeout(showNew,600)}};
const spSave=o=>{try{const v=JSON.parse(localStorage.getItem('splash')||'{}');localStorage.setItem('splash',JSON.stringify(Object.assign(v,o)))}catch(e){}};
/* ---------- sürüm (sw.js ile aynı) ---------- */
const SURUM='1.0.11';
const YENILIK={'1.0.11':['Alışveriş listesi artık alt menüde kendi sayfasında; menüdeki sayı alınacak ürün sayısını gösterir.','Birikim hedefleri Hesaplar sayfasının altına taşındı.'],'1.0.10':['Bildirimler daha güvenilir: uygulama her açılışta telefonun bildirim kaydını kontrol eder, değişmişse kendiliğinden günceller. Böylece eşinizin işlemleri bildirimi kaçmaz.'],'1.0.9':['Zamanlı hatırlatmalar: fatura ve kart son ödeme günü yaklaşınca, abonelik ödemesinden bir gün önce, bütçenin %80’i ve %100’ü dolunca ve haftalık özet için telefonunuza bildirim gelir. Saati ve günleri Ayarlar › Profil › Bildirimler’den ikiniz birlikte ayarlayabilirsiniz.'],'1.0.8':['Telefon bildirimleri: eşiniz kayıt eklediğinde, fatura ödediğinde, listeye ürün eklediğinde ya da kaydınıza tepki verdiğinde telefonunuza bildirim gelir; simgede okunmamış sayısı görünür. Ayarlar › Profil › Bildirimler’den açın.'],'1.0.7':['Emojiyle tepki: eşinizin eklediği bir kayda bir kez dokunun ve ❤️ 👍 😂 gibi bir tepki seçin; tepki kaydın yanında küçük olarak görünür.','Düzenleme artık her yerde aynı: kayıt, fatura, abonelik ve hedef satırını sola kaydırıp “Düzenle”ye dokunun.','Açılan pencereler artık yana kaymıyor, yalnızca aşağı-yukarı hareket ediyor.','Pencerelerdeki × kapatma düğmesi daha büyük ve daha belirgin.'],'1.0.6':['Alışveriş listesi bildirimi artık ekranın üstünden kayarak açılır, birkaç saniye sonra kendiliğinden kapanır (yukarı kaydırarak da kapatabilirsiniz). × ya da listeyi açmak bildirimi tamamen kapatır.','Kesilen bilgi satırları (kart kesim günü, taksit, hedef birikimi, abonelik günü) artık sığmazsa iki satıra iner, tamamı okunur.'],'1.0.5':['Alışveriş listesi bildirimi düzeltildi: eşinizin son 3 günde eklediği ürünler ana ekranda bildirilir.'],'1.0.4':['Üyeler: “Henüz görülmedi” hatası düzeltildi; son görülme zamanı artık son yapılan işlemden de alınır.'],'1.0.3':['Ayarlar › Üyeler: her üyenin yanında yeşil “Çevrimiçi” işareti ya da son görülme zamanı görünür.','Faturalar: ödenen faturalar artık “Bu ay ödenecek” listesinde ve toplamında yer almaz; ayrı “Bu ay ödenenler” bölümünde gerçekten ödenen tutarla görünür.'],'1.0.2':['Büyük tutarlar artık kutulardan taşmıyor: sığmayan rakamlar otomatik küçülür.','Hedefler: yeni hedef kaydedilemiyordu, düzeltildi.','Alışveriş listesi: eşiniz ürün eklediğinde ana ekranda bildirim çıkar; × ile kapatabilirsiniz.'],'1.0.1':['Test güncellemesi: otomatik güncelleme sistemi telefonunuzda çalışıyor ✓','Ayarlar › Profil\'de sürüm numarası artık 1.0.1 görünür.'],'1.0.0':['Yeni açılış ekranı: uygulama, veriler ve görseller hazır olunca açılır; sekmeler arası geçiş anında.','Yenilenen giriş ve kayıt ekranı; yalnızca aile e-postaları hesap açabilir.','Bir kez giriş yeterli: çıkış yapmadıkça tekrar sorulmaz.','Otomatik güncelleme: yeni sürümler kendiliğinden gelir.']};
const cmpV=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
let swReg=null,updReady=false,updWant=false,pendNew=false;
try{const seen=localStorage.getItem('surum');pendNew=!!(seen&&seen!==SURUM&&YENILIK[SURUM]);localStorage.setItem('surum',SURUM)}catch(e){}
document.querySelectorAll('.gImg').forEach(i=>{if(!i.src)i.src=document.getElementById('spImg')?.src||document.getElementById('bImg')?.src||''});
/* Açılış: ekran, tüm veriler + yazı tipleri + görseller hazır olana ve sekmeler önceden çizilene kadar kalır */
let boot=null;
function bootStart(){boot={need:new Set(['house','tx','bills','accounts','recur','goals','subs']),done:false};const b=boot;setTimeout(()=>bootEnd(b),6000)}
function bootMark(k){if(!boot||boot.done)return;boot.need.delete(k);if(!boot.need.size)bootEnd(boot)}
async function bootEnd(b){if(!b||b.done||b!==boot)return;b.done=true;
 const cap=(pr,ms)=>Promise.race([pr,new Promise(r=>setTimeout(r,ms))]);
 try{await cap(document.fonts?.ready||Promise.resolve(),1200)}catch(e){}
 if(b!==boot)return;
 try{if(house&&me){cancelAnimationFrame(rq);rq=0;const v0=view;
  for(const v of ['hareketler','faturalar','hesaplar','liste'])if(v!==v0){view=v;try{renderNow()}catch(e){console.error(e)}}
  view=v0;renderNow()}}catch(e){console.error(e)}
 try{await cap(Promise.all([...document.querySelectorAll('header img,main img,#brand img')].filter(i=>i.loading!=='lazy'&&i.getAttribute('src')).map(i=>i.decode?i.decode().catch(()=>{}):0)),1500)}catch(e){}
 requestAnimationFrame(()=>requestAnimationFrame(hideSplash));subsSoon()}
const gate=id=>{['gSetup','gAuth','gHouse'].forEach(g=>$(g).classList.toggle('on',g===id));if(id)hideSplash()};
const svg=(p,c)=>'<svg viewBox="0 0 24 24">'+(p===IC.diger?'<path d="'+p+'" stroke-width="3.2"/>':'<path d="'+p+'"/>')+'</svg>';
const ci=(cat,col)=>{const c=CAT[cat]||CAT.diger;col=col||c.c;if(c.em)return '<span class="ci em" style="background:var(--soft);background:color-mix(in srgb,'+col+' 16%,transparent)">'+esc(c.em)+'</span>';return '<span class="ci" style="background:var(--soft);background:color-mix(in srgb,'+col+' 14%,transparent);color:'+col+'">'+svg(IC[c.ic||c.id]||IC.diger)+'</span>'};


/* fatura simgeleri: adına göre otomatik (Elektrik ⚡, Su 💧, Doğalgaz 🔥, İnternet 🌐, Telefon 📱 …) ya da elle seçilen */
const BILL_IC=[[/elektri|enerji|ck enerji|bedaş|ayedaş|enerjisa/i,'⚡','#e0a100'],[/^su\b|\bsu fat|\bsu$|iski|aski|izsu|suyu/i,'💧','#1e88e5'],
 [/doğal ?gaz|dogal ?gaz|\bgaz\b|igdaş|başkentgaz|kombi/i,'🔥','#f4511e'],[/telefon|mobil|gsm|\bhat\b|turkcell|vodafone/i,'📱','#2e7d32'],
 [/internet|wifi|wi-fi|fiber|modem|adsl|superonline|turknet|türk ?telekom/i,'🌐','#7a4bc2'],[/aidat|site|apartman|yönetim/i,'🏢','#6d4c41'],
 [/kira/i,'🏠','#8d6e63'],[/\btv\b|netflix|dijital|spotify|youtube|disney|exxen|blutv|tabii|abonelik|digiturk|tivibu/i,'📺','#c62828'],
 [/sigorta|kasko/i,'🛡️','#00897b'],[/kredi|banka|taksit/i,'🏦','#455a64'],[/okul|kurs|eğitim|servis/i,'🎓','#3949ab'],[/spor|gym|fitness/i,'🏋️','#ef6c00']];
const BILL_PICK=['⚡','💧','🔥','🌐','📱','🏢','🏠','📺','🛡️','🏦','🎓','🏋️','🧾'];
function billIc(name,em){if(em){const m=BILL_IC.find(x=>x[1]===em);return {e:em,c:m?m[2]:'#8a8178'}}const nm=(name||'').trim().toLocaleLowerCase('tr');const m=BILL_IC.find(x=>x[0].test(nm));return m?{e:m[1],c:m[2]}:{e:'🧾',c:CAT.fatura?.c||'#8a8178'}}
const billCi=(name,em)=>{const b=billIc(name,em);return '<span class="ci em" style="background:var(--soft);background:color-mix(in srgb,'+b.c+' 18%,transparent)">'+esc(b.e)+'</span>'};
const billOf=t=>t&&t.bill?bills.find(b=>b.id===t.bill):null;
const txCi=t=>{const b=billOf(t);return billCi(b?b.name:t.note,b?.em)};
/* ---------- Firebase ---------- */
const cfgOk=window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey&&!/BURAYA/.test(window.FIREBASE_CONFIG.apiKey);
if(!cfgOk){gate('gSetup');throw new Error('firebase-config.js doldurulmamış')}
const fb=initializeApp(window.FIREBASE_CONFIG);
const auth=getAuth(fb);
let fs;
try{fs=initializeFirestore(fb,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}
catch(e){fs=initializeFirestore(fb,{})}

let me=null,hid=null,house=null,myTheme=null,TD=null,PN=null,PA=null,avSex='m';
const themeKey=()=>'theme-'+(me?.uid||'');
function cachedTheme(){try{const v=localStorage.getItem(themeKey());return v?JSON.parse(v):null}catch(e){return null}}
let month=today().slice(0,7);
let tx=[],bills=[],accts=[],logs=[];
let view='ozet',filter='all',listMode='tx',logWho='all';
let unsubs=[],unsubTx=null,unsubAv=null,recurs=[],goals=[],subs=[];
const hRef=()=>doc(fs,'households',hid);
const col=n=>collection(fs,'households',hid,n);
const acc=id=>accts.find(a=>a.id===id);

/* davet bağlantısı: ...#katil-<kod> */
const pendingJoin=(location.hash.match(/^#katil-([A-Za-z0-9]{10,40})$/)||[])[1];
if(pendingJoin)try{sessionStorage.setItem('join',pendingJoin)}catch(e){}

/* ---------- giriş ---------- */
let authMode='in',signingUp=false;
const IZIN=(window.IZINLI_EPOSTALAR||[]).map(x=>String(x).trim().toLowerCase()).filter(Boolean);
const izinli=m=>!IZIN.length||IZIN.includes(m);
try{const m=localStorage.getItem('last-mail');if(m)$('aMail').value=m}catch(e){}
function setAuthMode(m){authMode=m;const up=m==='up';
 document.querySelectorAll('#authSeg button').forEach(x=>x.classList.toggle('on',x.dataset.m===m));
 $('nameWrap').hidden=!up;$('pass2Wrap').hidden=!up;$('aReset').hidden=up;$('aGo').textContent=up?'Hesap oluştur':'Giriş yap';
 $('aPass').autocomplete=up?'new-password':'current-password';$('aErr').textContent='';$('aErr').classList.remove('okMsg')}
$('authSeg').onclick=e=>{const b=e.target.closest('[data-m]');if(b)setAuthMode(b.dataset.m)};
document.querySelectorAll('.pwEye').forEach(b=>b.onclick=()=>{const show=$('aPass').type==='password';['aPass','aPass2'].forEach(id=>$(id).type=show?'text':'password');
 document.querySelectorAll('.pwEye').forEach(x=>{x.textContent=show?'Gizle':'Göster';x.setAttribute('aria-label',show?'Şifreyi gizle':'Şifreyi göster')})});
$('aPass2').oninput=$('aPass').oninput=()=>{if(authMode!=='up')return;const p=$('aPass').value,q=$('aPass2').value,h=$('pwHint');
 const bad=(p&&p.length<6)?'Şifre en az 6 karakter olmalı.':(q&&p!==q)?'İki şifre aynı değil.':'';
 h.textContent=bad||'En az 6 karakter. Harf ve rakam karışık, uzun bir şifre daha güvenlidir.';h.classList.toggle('bad',!!bad)};
const authMsg=e=>({'auth/invalid-credential':'E-posta veya şifre hatalı.','auth/wrong-password':'E-posta veya şifre hatalı.','auth/user-not-found':'E-posta veya şifre hatalı.',
 'auth/invalid-login-credentials':'E-posta veya şifre hatalı.','auth/missing-password':'Şifrenizi yazın.','auth/missing-email':'E-posta adresinizi yazın.',
 'auth/email-already-in-use':'Bu e-postayla zaten hesap var. "Giriş yap" sekmesinden girin.','auth/weak-password':'Şifre en az 6 karakter olmalı.','auth/invalid-email':'E-posta adresi geçersiz.',
 'auth/user-disabled':'Bu hesap kapatılmış.','auth/operation-not-allowed':'E-posta ile giriş Firebase\'de açılmamış (KURULUM.md, adım 2).',
 'auth/too-many-requests':'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin ya da şifrenizi sıfırlayın.','auth/network-request-failed':'İnternet bağlantısı yok. Bağlanınca tekrar deneyin.',
 'izin':'Bu e-posta bu aile defterine kayıtlı değil.','demo':'Demoda yeni hesap açılamaz; herhangi bir e-postayla giriş yapın.'}[e?.code]||'Bir sorun oldu ('+(e?.code||e)+'). Tekrar deneyin.');
$('authForm').onsubmit=async e=>{e.preventDefault();const er=$('aErr');er.textContent='';er.classList.remove('okMsg');
 const mail=$('aMail').value.trim().toLowerCase(),pass=$('aPass').value,go=$('aGo'),lbl=go.textContent;
 const fail=m=>{er.textContent=m};
 if(!mail)return fail('E-posta adresinizi yazın.');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail))return fail('E-posta adresi geçersiz.');
 if(!pass)return fail('Şifrenizi yazın.');
 if(authMode==='up'){if(!$('aName').value.trim())return fail('Adınızı yazın.');if(pass.length<6)return fail('Şifre en az 6 karakter olmalı.');
  if(pass!==$('aPass2').value)return fail('İki şifre aynı değil.');if(!izinli(mail))return fail(authMsg({code:'izin'}))}
 go.disabled=true;go.textContent=authMode==='up'?'Hesap açılıyor…':'Giriş yapılıyor…';
 try{localStorage.setItem('last-mail',mail)}catch(x){}
 try{if(authMode==='up'){const name=$('aName').value.trim();
   signingUp=true;const c=await createUserWithEmailAndPassword(auth,mail,pass);await updateProfile(c.user,{displayName:name});
   await setDoc(doc(fs,'users',c.user.uid),{name,hid:null});start(c.user)}
  else{if(!izinli(mail))throw{code:'izin'};await signInWithEmailAndPassword(auth,mail,pass)}}
 catch(err){fail(authMsg(err));if(signingUp&&auth.currentUser)start(auth.currentUser)}
 finally{signingUp=false;go.disabled=false;go.textContent=lbl}};
$('aReset').onclick=async()=>{const mail=$('aMail').value.trim().toLowerCase(),er=$('aErr');er.classList.remove('okMsg');
 if(!mail){er.textContent='Önce e-posta adresinizi yazın.';$('aMail').focus();return}
 try{await sendPasswordResetEmail(auth,mail)}catch(err){if(err?.code==='auth/network-request-failed'||err?.code==='auth/invalid-email'||err?.code==='auth/too-many-requests'){er.textContent=authMsg(err);return}}
 er.classList.add('okMsg');er.textContent='Bu e-postayla hesap varsa şifre sıfırlama bağlantısı gönderildi. Gelen kutunuza (ve gereksiz klasörüne) bakın.'};
const doLogout=()=>{stopAll();signOut(auth)};
$('hOut').onclick=doLogout;
// Profil > Çıkış yap: önce onay sorulur
$('logout').onclick=()=>{$('outWho').textContent=me?.email||'';openSheet('outSheet')};
$('outGo').onclick=()=>{$('outSheet').classList.remove('on');doLogout()};

let started=null;
onAuthStateChanged(auth,u=>{if(u){if(!signingUp)start(u)}else{started=null;me=null;stopAll();gate('gAuth')}});

async function start(u){
 if(started===u.uid)return;
 if(u.email&&!izinli(u.email.toLowerCase())){signOut(auth);gate('gAuth');$('aErr').textContent=authMsg({code:'izin'});return}
 started=u.uid;me=u;
 let prof={};
 myTheme=cachedTheme();TD=null;if(myTheme)applyTheme();
 try{const s=await getDoc(doc(fs,'users',u.uid));prof=s.exists()?s.data():{}}catch(e){}
 if(!prof.hid){try{const h=localStorage.getItem('hid-'+u.uid);if(h&&!navigator.onLine)prof.hid=h}catch(e){}}
 if(prof.theme){myTheme=prof.theme;try{localStorage.setItem(themeKey(),JSON.stringify(myTheme))}catch(e){}}applyTheme();
 let j=null;try{j=sessionStorage.getItem('join')}catch(e){}
 if(j&&j!==prof.hid){$('hCode').value=j;gate('gHouse');return}
 if(prof.hid)openHouse(prof.hid);else gate('gHouse');
}

/* ---------- defter aç / katıl ---------- */
const myName=()=>me.displayName||(me.email||'').split('@')[0];
function newId(){const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';let s='';crypto.getRandomValues(new Uint32Array(16)).forEach(x=>s+=a[x%a.length]);return s}
$('hCreate').onclick=async()=>{$('hErr').textContent='';const id=newId();
 try{await setDoc(doc(fs,'households',id),{name:$('hName').value.trim()||'Ailemizin bütçesi',members:[me.uid],memberNames:{[me.uid]:myName()},limit:0,catLimits:{},created:serverTimestamp()});
  const b=writeBatch(fs);
  b.set(doc(fs,'households',id,'accounts','nakit'),{type:'cash',name:'Nakit / Maaş',balance:0,order:0});
  b.set(doc(fs,'households',id,'accounts','kart'),{type:'card',name:'Kredi kartı',limit:0,debt:0,order:1});
  b.set(doc(fs,'users',me.uid),{name:myName(),hid:id},{merge:true});
  await b.commit();openHouse(id)}
 catch(e){$('hErr').textContent='Defter açılamadı: '+(e.code||e)}};
$('hJoin').onclick=async()=>{$('hErr').textContent='';const code=$('hCode').value.trim();
 if(!/^[A-Za-z0-9]{10,40}$/.test(code)){$('hErr').textContent='Davet kodu geçersiz.';return}
 try{await updateDoc(doc(fs,'households',code),{members:arrayUnion(me.uid),[`memberNames.${me.uid}`]:myName()});
  await setDoc(doc(fs,'users',me.uid),{name:myName(),hid:code},{merge:true});
  try{sessionStorage.removeItem('join')}catch(e){};history.replaceState(null,'','#ozet');openHouse(code)}
 catch(e){$('hErr').textContent=e.code==='not-found'||e.code==='permission-denied'?'Bu kodla bir defter bulunamadı.':'Katılınamadı: '+(e.code||e)}};

function stopAll(){NET.pend={};TD=null;PN=null;PA=null;[...unsubs,unsubTx,unsubAv,unsubFa].forEach(f=>f&&f());unsubs=[];unsubTx=unsubAv=unsubFa=null;faTx=null;recurs=[];goals=[];subs=[];futTx=[];shop=[];shopDone=null;hid=null;house=null;tx=[];bills=[];accts=[];logs=[]}

// Bir alt pencere açıkken arka sayfa kaymasın (iPhone'da panellerin birbirine karışmasını önler)
{const mo=new MutationObserver(()=>document.documentElement.classList.toggle('lock',!!document.querySelector('.sheetBg.on')));document.querySelectorAll('.sheetBg').forEach(x=>mo.observe(x,{attributes:true,attributeFilter:['class']}))}
let loadT;
/* ---------- bağlantı ve eşitleme durumu ---------- */
// Firestore çevrimdışıyken yazılanları telefonda saklar ve bağlantı gelince kendisi gönderir; burada yalnızca durumu izleyip gösteriyoruz.
const NET={t0:Date.now(),online:navigator.onLine!==false,server:false,pend:{},lastSrv:0,wasPend:0,shown:''};
function syncTrack(k,s){const p=s.docs?s.docs.filter(d=>d.metadata?.hasPendingWrites).length:(s.metadata?.hasPendingWrites?1:0);NET.pend[k]=p;
 if(s.metadata&&!s.metadata.fromCache){NET.server=true;NET.lastSrv=Date.now()}else if(s.metadata?.fromCache&&k==='house')NET.server=false;netUI()}
// Kullanıcının yaptığı değişiklik sayısı: işlem kaydı (log) ve kaydın hesaba etkisi ayrıca sayılmaz
const pendN=()=>{const p=NET.pend;let n=0;for(const k in p)if(k!=='log'&&!(k==='accounts'&&p.tx))n+=p[k];return n||(p.log?1:0)};
function netState(){const p=pendN();if(!NET.online)return{k:'off',t:'Çevrimdışı',d:'İnternet bağlantısı yok.',p};
 if(!NET.server)return{k:'wait',t:'Bağlanıyor',d:'Sunucuya bağlanılıyor…',p};
 if(p)return{k:'sync',t:'Eşitleniyor',d:'Değişiklikler sunucuya gönderiliyor.',p};return{k:'ok',t:'Bağlı',d:'Bağlantı sağlıklı. Tüm değişiklikler sunucuda ve iki telefonda da güncel.',p}}
function netUI(){const st=netState();const b=$('netBtn');if(!b)return;b.dataset.k=st.k;$('netTxt').textContent=st.k==='ok'?'Bağlı':st.p?st.p+' bekliyor':st.t;
 {const nb=$('netBar');nb.hidden=st.k==='ok'||(st.k==='wait'&&!st.p&&Date.now()-NET.t0<8000);nb.className='netBar'+(st.k==='off'?'':' sync');nb.textContent=(st.k==='off'?'🔴 İnternet yok':st.k==='wait'?'🟠 Sunucuya ulaşılamıyor':'🟠 Eşitleniyor')+(st.p?' · '+st.p+' değişiklik telefonda saklandı, bağlantı gelince gönderilecek':st.k==='off'?' · yeni kayıtlar telefonda saklanır':'')}
 b.setAttribute('aria-label','Bağlantı durumu: '+st.t+(st.p?', '+st.p+' değişiklik bekliyor':''));
 if($('netSheet').classList.contains('on'))netDetail();
 if(NET.wasPend&&!st.p&&st.k==='ok')toast(NET.wasPend+' değişiklik eşitlendi ✓');NET.wasPend=st.k==='ok'?0:Math.max(NET.wasPend,st.p);
 if(st.k!==NET.shown){if(st.k==='off'&&NET.shown)toast('İnternet yok. Girdiğiniz kayıtlar telefonda saklanacak, bağlantı gelince gönderilecek.');NET.shown=st.k}}
function netDetail(){const st=netState();const row=(e,l,v)=>'<div class="netRow"><span>'+e+'</span><b>'+l+'</b><small>'+v+'</small></div>';
 H('netInfo',row(NET.online?'🟢':'🔴','İnternet',NET.online?'Bağlı':'Yok')+row(NET.server?'🟢':(NET.online?'🟠':'🔴'),'Sunucu',NET.server?'Bağlı':'Ulaşılamıyor')+
  row(st.p?'⏳':'✅','Bekleyen değişiklik',st.p?st.p+' kayıt telefonda, gönderilecek':'Yok, hepsi eşitlendi')+
  (NET.lastSrv?row('🕒','Son eşitleme',new Date(NET.lastSrv).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})):''));
 $('netNote').textContent=st.k==='ok'?st.d:'İnternet ya da sunucu bağlantısı yokken yaptığınız kayıt, düzenleme ve ayar değişiklikleri bu telefonda saklanır. Bağlantı gelince otomatik gönderilir ve eşinizin telefonunda da hemen görünür.'}
addEventListener('online',()=>{NET.online=true;netUI()});addEventListener('offline',()=>{NET.online=false;NET.server=false;if($('status').textContent==='Veriler yükleniyor…')setStatus('');netUI()});
setInterval(()=>{if(hid)netUI()},5000);
function setStatus(t){const s=$('status');s.textContent=t||'';s.hidden=!t}
// Yalnızca eşitleme durumu (metadata) değiştiyse yeniden çizmeye gerek yok
const metaOnly=s=>typeof s.docChanges==='function'&&!s.docChanges().length;let lastHJ='';
function openHouse(id){
 stopAll();lastHJ='';hid=id;bootStart();try{localStorage.setItem('hid-'+me.uid,id)}catch(e){}gate(null);setStatus('Veriler yükleniyor…');
 clearTimeout(loadT);loadT=setTimeout(()=>setStatus('Sunucuya ulaşılamıyor; çevrimdışı kayıtlar gösteriliyor. Eklediğiniz kayıtlar bağlantı gelince gönderilir.'),10000);
 unsubs.push(onSnapshot(hRef(),{includeMetadataChanges:true},s=>{syncTrack('house',s);bootMark('house');
  if(!s.exists()){stopAll();gate('gHouse');$('hErr').textContent='Defterinize ulaşılamadı. Yeniden açın ya da katılın.';return}
  {const hj=JSON.stringify(s.data());if(hj===lastHJ)return;lastHJ=hj}
  house={id:s.id,...s.data()};$('gUpd').classList.toggle('on',!!(house.minSurum&&cmpV(SURUM,house.minSurum)<0));house.catLimits=house.catLimits||{};house.memberNames=house.memberNames||{};rebuildCats(house);applyTheme();$('brandName').textContent=house.name||'Ailemizin bütçesi';{const ns=(house.members||[]).map(id=>first(pName(id))).filter(Boolean);$('brandSub').textContent=(ns.length>1?ns.slice(0,-1).join(', ')+' & '+ns[ns.length-1]:ns[0]||'')+' · Aile Bütçe Defteri';spSave({t:house.name||'Ailemizin bütçesi',s:ns.length>1?ns.slice(0,-1).join(', ')+' & '+ns[ns.length-1]:ns[0]||''})}
  if(!limDirty&&!document.activeElement?.closest('#v-ayarlar'))renderLimits();renderSettings();render()},
  e=>{bootMark('house');stopAll();gate('gHouse');$('hErr').textContent='Bu deftere erişim izniniz yok.'}));
 subTx();
 unsubs.push(onSnapshot(col('push'),s=>{pushDocs={};s.docs.forEach(d=>pushDocs[d.id]=d.data());drawPush();pushSeen();pushSync()},()=>{}));
 unsubs.push(onSnapshot(col('presence'),s=>{pres={};s.docs.forEach(d=>pres[d.id]=d.data());if(view==='ayarlar')renderMembers()},()=>{}));presStart();
 unsubs.push(onSnapshot(col('list'),s=>{shop=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.name);renderShop()},()=>{}));
 unsubs.push(onSnapshot(query(col('tx'),where('month','>',today().slice(0,7))),s=>{futTx=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number');if(view==='hesaplar')render()},()=>{}));
 unsubs.push(onSnapshot(col('goals'),{includeMetadataChanges:true},s=>{syncTrack('goals',s);bootMark('goals');if(metaOnly(s))return;goals=s.docs.map(d=>({id:d.id,...d.data()})).filter(g=>g.name);render()},()=>bootMark('goals')));
 unsubs.push(onSnapshot(col('recur'),{includeMetadataChanges:true},s=>{syncTrack('recur',s);bootMark('recur');if(metaOnly(s))return;recurs=s.docs.map(d=>({id:d.id,...d.data()})).filter(r=>r.amount);render()},()=>bootMark('recur')));
 unsubs.push(onSnapshot(col('subs'),{includeMetadataChanges:true},s=>{syncTrack('subs',s);bootMark('subs');if(metaOnly(s))return;subs=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.name);render();subsSoon()},()=>bootMark('subs')));
 unsubs.push(onSnapshot(col('bills'),{includeMetadataChanges:true},s=>{syncTrack('bills',s);bootMark('bills');if(metaOnly(s))return;bills=s.docs.map(d=>({id:d.id,...d.data()})).filter(b=>b.name);render()},()=>bootMark('bills')));
 unsubs.push(onSnapshot(col('accounts'),{includeMetadataChanges:true},s=>{syncTrack('accounts',s);bootMark('accounts');if(metaOnly(s))return;accts=s.docs.map(d=>({id:d.id,...d.data()})).filter(a=>a.name).sort((a,b)=>(a.order??9)-(b.order??9));render();if(avId)renderAccView()},()=>bootMark('accounts')));
 unsubs.push(onSnapshot(query(col('log'),orderBy('at','desc'),limit(300)),{includeMetadataChanges:true},s=>{syncTrack('log',s);if(metaOnly(s))return;logs=s.docs.map(d=>({id:d.id,...d.data()}));if(view==='hareketler')renderLog();if(view==='ayarlar')renderMembers()},()=>{}));
}
function subTx(){
 if(!hid)return;unsubTx&&unsubTx();
 const ms=[...Array(6)].map((_,i)=>shift(month,i-5));
 unsubTx=onSnapshot(query(col('tx'),where('month','in',ms)),{includeMetadataChanges:true},s=>{
  syncTrack('tx',s);if(!s.metadata.fromCache||!navigator.onLine){clearTimeout(loadT);setStatus('')}
  if(typeof s.docChanges==='function'&&!s.docChanges({includeMetadataChanges:true}).length&&tx.length===s.size){bootMark('tx');return}
  tx=s.docs.map(d=>({id:d.id,...d.data(),_p:!!d.metadata?.hasPendingWrites})).filter(t=>typeof t.amount==='number'&&typeof t.date==='string');
  bootMark('tx');render()},
  e=>{clearTimeout(loadT);bootMark('tx');setStatus('Veriler alınamadı ('+(e.code||'hata')+').')});
}

/* ---------- hesap etkileri: her kayıt hangi hesabı ne kadar değiştirir ---------- */
function eff(t){
 // d: hesaba giren (+) / çıkan (−) para. Kartta borç ters yönde değişir.
 const r={};if(!t)return r;
 const put=(id,d)=>{const a=acc(id);if(!a||!d)return;r[id]=r[id]||{};if(a.type==='card')r[id].debt=(r[id].debt||0)-d;else r[id].balance=(r[id].balance||0)+d};
 if(t.kind==='out')put(t.acc,-(t.inst?(t.inst.i===1?t.inst.total:0):t.amount));
 if(t.kind==='in')put(t.acc,t.amount);
 if(t.kind==='xfer'){put(t.acc,-t.amount);put(t.to,t.amount)}
 if(t.kind==='goal')put(t.acc,-t.amount);
 if(t.kind==='adj'){const a=acc(t.acc);if(a)put(t.acc,a.type==='card'?-t.amount:t.amount)}
 return r}
function applyEff(b,oldT,newT){
 const o=eff(oldT),n=eff(newT),ids=new Set([...Object.keys(o),...Object.keys(n)]);
 ids.forEach(id=>{const up={};['debt','balance'].forEach(k=>{const d=Math.round(((n[id]?.[k]||0)-(o[id]?.[k]||0))*100)/100;if(d)up[k]=increment(d)});
  if(Object.keys(up).length)b.update(doc(col('accounts'),id),up)})}
/* bir kaydın belirli bir hesaptaki görünen etkisi (+ para girdi / − para çıktı, kartta limit) */
function accDelta(t,id){const e=eff(t)[id];if(!e)return 0;const a=acc(id);return a?.type==='card'?-(e.debt||0):(e.balance||0)}

/* ---------- işlem kaydı ---------- */
const kindWord=t=>t.kind==='in'?'gelir':t.kind==='xfer'?'kart ödemesi':t.kind==='adj'?'bakiye düzeltmesi':'gider';
// İşlem bildirimi metni: "Zeynep kayıt ekledi" · "Market gider: Migros · 450 ₺"
function pushTx(act,t){if(!t||t.auto)return;const nm=first(pName(me.uid))||'Eşiniz',kind=t.bill&&act==='add'?'bill':'tx';
 const v={add:'kayıt ekledi',edit:'bir kaydı düzenledi',del:'bir kaydı sildi'}[act]||'kayıt ekledi';
 const tt=kind==='bill'?nm+' fatura ödedi':nm+' '+v;let d='';try{d=describe(t)}catch(e){}
 notifyPartner(kind,{t:tt,b:d+(t.amount?' · '+fmt(Math.abs(t.amount)):'')},'tx')}
function describe(t){if(t.kind==='goal'){const g=goals.find(x=>x.id===t.goal);return 'Birikim hedefi: '+(g?.name||'?')+(t.amount>0?' (para eklendi)':' (para çekildi)')+' · '+(acc(t.acc)?.name||'')}
 const c=CAT[t.kind==='xfer'?'xfer':t.kind==='adj'?'adj':t.cat]||CAT.diger;
 let s=t.kind==='xfer'?c.n:c.n+' '+kindWord(t);if(t.note&&t.note!==c.n)s+=': '+t.note;
 if(t.qty&&t.unit)s+=' ('+t.qty+' × '+fmt(t.unit)+')';
 if(t.inst)s+=' · '+t.inst.n+' taksit ('+t.inst.n+' × '+fmt(t.amount)+', toplam '+fmt(t.inst.total)+')';
 const a=acc(t.acc);if(t.kind==='xfer'){const to=acc(t.to);s+=' ('+(a?.name||'?')+' → '+(to?.name||'?')+')'}else if(a)s+=' · '+a.name;
 return s}
function logIt(b,act,t,extra){pushTx(act,t);b.set(doc(col('log')),{at:Date.now(),by:me.uid,act,kind:t.kind,cat:t.cat||null,amount:t.amount,text:describe(t)+(extra||'')})}

/* ---------- gezinme ---------- */
function go(v){view=v;document.body.classList.forEach(c=>c.startsWith('v-')&&document.body.classList.remove(c));document.body.classList.add('v-'+v);document.querySelectorAll('main section').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
 document.querySelectorAll('#nav [data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===v));document.querySelector('.gear').classList.toggle('on',v==='ayarlar');
 if(view!=='ayarlar'&&(D||limDirty))setTimeout(()=>toast('Ayarlarda kaydedilmemiş değişiklikler var'),50);
 if(location.hash.slice(1)!==v)history.replaceState(null,'','#'+v);window.scrollTo(0,0);if(house&&me){renderNow();if(v==='ayarlar')renderMembers();if(v==='liste')shopMarkSeen()}}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();closeSheets();go(g.dataset.go)}
 const c=e.target.closest('[data-close]');if(c){const s=c.closest('.sheetBg');s.classList.remove('on');if(s.id==='accView')closeAccView()}});
document.querySelectorAll('.sheetBg').forEach(s=>s.addEventListener('click',e=>{if(e.target===s){s.classList.remove('on');if(s.id==='accView')closeAccView()}}));
const closeSheets=()=>{document.querySelectorAll('.sheetBg.on').forEach(s=>s.classList.remove('on'));closeAccView()};
const openSheet=id=>$(id).classList.add('on');
// Büyük tutarlar kutusuna sığmazsa yazıyı kademeli küçült (taşma olmasın)
const FIT=[['.big,.tile b,.accMini b,.wkSum b,.abnSum b',null],['.stmt .r,.fcB .r','b'],['.faScroll','.faT']];
function fitAll(){for(const [bs,ch] of FIT)for(const box of document.querySelectorAll(bs)){const els=ch?box.querySelectorAll(':scope>'+ch):[box];if(!els.length)continue;
 els.forEach(e=>e.style.fontSize='');if(!box.clientWidth||box.scrollWidth<=box.clientWidth+1)continue;
 const fs=[...els].map(e=>parseFloat(getComputedStyle(e).fontSize));
 for(let k=0.94;k>=0.6&&box.scrollWidth>box.clientWidth+1;k-=0.04)els.forEach((e,i)=>e.style.fontSize=(fs[i]*k).toFixed(1)+'px')}}
let fitRq=0;const fitSoon=()=>{if(!fitRq)fitRq=requestAnimationFrame(()=>{fitRq=0;fitAll()})};
new MutationObserver(fitSoon).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden']});
addEventListener('resize',fitSoon);document.fonts&&document.fonts.ready.then(fitSoon);
// adres #hareketler gibi bir sekmeyle açılırsa: tüm tanımlar bittikten sonra o sekmeye geç (aksi halde açılış yarıda kalır)
setTimeout(()=>{{const h=location.hash.slice(1)==='hedefler'?'hesaplar':location.hash.slice(1);if(VIEWS.includes(h))go(h)}},0);
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(VIEWS.includes(h)&&h!==view)go(h)});
$('prev').onclick=()=>{month=shift(month,-1);dayF=null;subTx();render()};
$('next').onclick=()=>{month=shift(month,1);dayF=null;subTx();render()};
/* ---------- takvim: ay etiketine dokununca yıl / ay / gün seçerek o tarihe gidilir ---------- */
let dayF=null,calM=null,calSel=null;
const WD=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const kfmt=n=>n>=1e6?NF1.format(Math.round(n/1e5)/10)+'M':n>=1e3?NF1.format(Math.round(n/100)/10)+'B':String(Math.round(n));
function openCal(){calM=month;calSel=dayF;drawCal();openSheet('calSheet')}
function drawCal(){const [y,m]=calM.split('-').map(Number);const cur=today().slice(0,7);
 $('calYr').textContent=y;
 H('calMs',MONTHS.map((n,i)=>{const k=mKey(y,i);return '<button type="button" data-cm="'+k+'" class="'+(k===calM?'on':'')+(k===cur?' cur':'')+'">'+n.slice(0,3)+'</button>'}).join(''));
 $('calMl').textContent=mLabel(calM);
 // gün başına gider: yalnızca yüklü aylar için (seçili ay ve önceki 5 ay)
 const loaded=[...Array(6)].map((_,i)=>shift(month,i-5)).includes(calM);
 const ds={},dc={};if(loaded)tx.forEach(t=>{if(t.date.slice(0,7)!==calM)return;dc[t.date]=(dc[t.date]||0)+1;if(t.kind==='out')ds[t.date]=(ds[t.date]||0)+(t.amount||0)});
 const tot=Object.values(ds).reduce((a,b)=>a+b,0),cnt=Object.values(dc).reduce((a,b)=>a+b,0);
 $('calMs2').textContent=loaded?(cnt?cnt+' kayıt · gider '+fmt(tot):'Kayıt yok'):'';
 const first=(new Date(y,m-1,1).getDay()+6)%7,n=daysIn(calM),td=today();let h='';
 for(let i=0;i<first;i++)h+='<span></span>';
 for(let d=1;d<=n;d++){const k=calM+'-'+pad(d);const has=dc[k];
  h+='<button type="button" data-cd="'+k+'" class="'+(has?'has':'')+(k===td?' td':'')+(k===calSel?' sel':'')+(k>td?' fut':'')+'" aria-label="'+d+' '+MONTHS[m-1]+'">'+d+(ds[k]?'<small>'+kfmt(ds[k])+'</small>':has?'<i></i>':'')+'</button>'}
 H('calD',h);$('calGo').textContent=calM===month&&!dayF?'Kapat':'Bu aya git'}
function goMonth(k,day){const ch=k!==month;month=k;dayF=day||null;if(ch)subTx();$('calSheet').classList.remove('on');
 if(day){if(view!=='hareketler')go('hareketler');if(listMode!=='tx')$('listSeg').querySelector('[data-l=tx]').click();scrollTo({top:0})}
 render()}
$('monLbl').onclick=openCal;$('monLbl').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openCal()}};
$('calYP').onclick=()=>{calM=shift(calM,-12);drawCal()};$('calYN').onclick=()=>{calM=shift(calM,12);drawCal()};
$('calMs').onclick=e=>{const b=e.target.closest('[data-cm]');if(b){calM=b.dataset.cm;drawCal()}};
$('calD').onclick=e=>{const b=e.target.closest('[data-cd]');if(b)goMonth(calM,b.dataset.cd)};
$('calGo').onclick=()=>goMonth(calM,null);
$('calToday').onclick=()=>{calM=today().slice(0,7);goMonth(calM,today())};
$('dayFx').onclick=()=>{dayF=null;render()};
$('listSeg').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;listMode=b.dataset.l;
 document.querySelectorAll('#listSeg button').forEach(x=>x.classList.toggle('on',x===b));$('txPane').hidden=listMode!=='tx';$('logPane').hidden=listMode!=='log';renderNow()};

/* ---------- bildirim ---------- */
let toastT;
function toast(msg,undo){$('toastMsg').textContent=msg;const u=$('toastUndo');u.hidden=!undo;u.onclick=()=>{undo();hideToast()};
 $('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(hideToast,5000)}
function hideToast(){$('toast').classList.remove('on')}
function fail(e){toast(e?.code==='permission-denied'?'Bu işlem için izniniz yok.':'Kaydedilemedi, tekrar deneyin')}
const commit=b=>b.commit().catch(fail);

/* ---------- hesaplar ---------- */
const monthTx=()=>tx.filter(t=>t.month===month);
function sums(list){let i=0,o=0;list.forEach(t=>{if(t.kind==='in')i+=t.amount;else if(t.kind==='out')o+=t.amount});return{i,o}}
function daysIn(key){const [y,m]=key.split('-').map(Number);return new Date(y,m,0).getDate()}
function billState(b){
 if(b.paid&&b.paid[month])return{k:'paid',t:'Ödendi',d:99};
 const nowKey=today().slice(0,7),day=Math.min(b.dueDay,daysIn(month));
 if(month<nowKey)return{k:'late',t:'Ödenmedi',d:-99};
 if(month>nowKey)return{k:'ok',t:day+' '+MONTHS[+month.split('-')[1]-1],d:50};
 const diff=day-new Date().getDate();
 if(diff<0)return{k:'late',t:(-diff)+' gün gecikti',d:diff};
 if(diff===0)return{k:'soon',t:'Bugün son gün',d:0};
 if(diff<=5)return{k:'soon',t:diff+' gün kaldı',d:diff};
 return{k:'ok',t:diff+' gün kaldı',d:diff};
}
const pIdx=id=>Math.max(0,(house?.members||[]).indexOf(id));
const pCol=id=>PCOL[pIdx(id)%PCOL.length];
const pName=id=>house?.memberNames?.[id]||'Aile üyesi';
const first=n=>(n||'').trim().split(/\s+/)[0]||n;
const inits=n=>{const w=(n||'').trim().split(/\s+/).filter(Boolean);return ((w[0]?.[0]||'?')+(w.length>1?w[w.length-1][0]:'')).toLocaleUpperCase('tr')};
const AV_SETS={m:12,w:12,a:12};
const avUrl=k=>(window.AV_DATA&&window.AV_DATA[k])||('icons/av/'+k+'.webp');
const avOk=k=>/^[mwa]([1-9]|1[0-2])$/.test(k||'');
const avOf=id=>(PA!==null&&id===me?.uid)?PA:(house?.memberAv?.[id]||null);
function avInner(id,name){const a=avOf(id);if(a?.t==='img'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(a.d||''))return '<img src="'+a.d+'" alt="">';
 if(a?.t==='av'&&avOk(a.k))return '<img src="'+avUrl(a.k)+'" alt="">';
 if(a?.t==='em'&&a.e)return '<span class="avE">'+esc(a.e)+'</span>';return esc(inits(name??pName(id)))}
const avHtml=(id,cls)=>'<span class="av'+(cls?' '+cls:'')+(['img','av'].includes(avOf(id)?.t)?' pic':'')+'" style="background:'+pCol(id)+'">'+avInner(id)+'</span>';
const who=id=>id&&id===me?.uid?'Siz':first(pName(id));
const avail=a=>a.type==='card'?(a.limit||0)-(a.debt||0):(a.balance||0);

/* ---------- çizim ---------- */
// Emojiyle tepki: tx.rx = {uid: '❤️'}; yalnızca başkasının kaydına verilir, satırda küçük rozet olarak görünür
const RX=['❤️','👍','😂','😮','😢','👏','🔥','🙄','💸'];
const rxList=t=>Object.entries(t.rx||{}).filter(([u,e])=>e&&RX.includes(e));
const rxBadge=t=>{const l=rxList(t);return l.length?'<span class="rxB" title="'+esc(l.map(([u,e])=>who(u)+' '+e).join(', '))+'">'+l.map(([,e])=>esc(e)).join('')+'</span>':''};
function drawRx(t){const w=$('rxW');if(!t||!t.id||!me){w.hidden=true;return}const l=rxList(t);
 if(!l.length){w.hidden=true;return}w.hidden=false;
 if(0){const cur=t.rx?.[me.uid]||'';$('rxHd').textContent=who(t.by)+' bu kaydı ekledi · tepki ver';
  H('rxPick',RX.map(e=>'<button type="button" class="rxE'+(e===cur?' on':'')+'" data-rx="'+e+'" aria-label="Tepki '+e+'">'+e+'</button>').join(''))}
 else{$('rxHd').textContent='Tepkiler';H('rxPick',l.map(([u,e])=>'<span class="rxGot">'+esc(e)+' <small>'+esc(who(u))+'</small></span>').join(''))}}
$('rxPick').addEventListener('click',e=>{const bt=e.target.closest('[data-rx]');if(!bt||!editing?.id||editing.by===me.uid)return;
 const cur=editing.rx?.[me.uid]||null,v=bt.dataset.rx===cur?null:bt.dataset.rx;const b=writeBatch(fs);b.update(doc(col('tx'),editing.id),new FieldPath('rx',me.uid),v);commit(b);
 editing={...editing,rx:{...(editing.rx||{}),[me.uid]:v}};drawRx(editing);if(navigator.vibrate)navigator.vibrate(8);toast(v?'Tepki gönderildi '+v:'Tepki kaldırıldı')});
function txRow(t,opt={}){
 const cid=t.kind==='xfer'?'xfer':t.kind==='adj'?'adj':t.kind==='goal'?'goal':t.cat;const c=CAT[cid]||CAT.diger;const a=acc(t.acc);
 const title=t.kind==='goal'?(goals.find(x=>x.id===t.goal)?.name||'Birikim'):(t.note||c.n);const qty=(t.qty&&t.unit?' · '+t.qty+' × '+fmt(t.unit):'')+(t.inst?' · Taksit '+t.inst.i+'/'+t.inst.n:'')+(t.rec?' · düzenli':'')+(t.auto?' · otomatik':'');
 const when=opt.full?dShort(t.date)+(t.at?' '+hm(t.at):''):(t.at?hm(t.at):dShort(t.date));
 let amt,cls='';
 if(opt.acc){const d=accDelta(t,opt.acc);amt=sfmt(d);cls=d>0?'in':d<0?'out':''}
 else if(t.kind==='in'){amt='+'+fmt(t.amount);cls='in'}else if(t.kind==='out'){amt='−'+fmt(t.amount);cls='out'}else amt=fmt(t.amount);
 return '<div class="swW"><button class="tapRow swR" data-tx="'+esc(t.id)+'">'+(t.sub&&subOf(t)?subCi(subOf(t)):cid==='fatura'&&t.kind==='out'?txCi(t):ci(cid))+'<span class="mid"><b>'+esc(title)+rxBadge(t)+'</b><small>'+esc(c.n+qty)+'</small><small><span class="dot" style="background:'+pCol(t.by)+'"></span>'+esc(who(t.by))+' · '+esc(when)+(t._p?'<span class="pend" title="Gönderilmeyi bekliyor">⏳</span>':'')+'</small></span><span class="amt '+cls+'">'+esc(amt)+(a&&!opt.acc?'<small>'+esc(a.name)+'</small>':'')+'</span></button><button type="button" class="swAct" data-swedit="tx:'+esc(t.id)+'" tabindex="-1" aria-label="Düzenle"><b>✏️</b>Düzenle</button></div>'}

// Karşılama: 04-12 Günaydın, 12-16 Tünaydın, 16-22 İyi akşamlar, 22-04 İyi geceler
function setGreet(){const d=new Date(),h=d.getHours(),g=h>=4&&h<12?'🌅 Günaydın':h>=12&&h<16?'☀️ Tünaydın':h>=16&&h<22?'🌇 İyi akşamlar':'🌙 İyi geceler';
 $('greet').textContent=g;$('greet2').textContent=g;$('meName2').textContent=me?first(myName()):'';
 $('todayLbl').textContent=d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})}
setInterval(setGreet,60000);
let rq=0;
function render(){if(!rq)rq=requestAnimationFrame(()=>{rq=0;renderNow();badgeSoon();subsSoon()})}
function renderNow(){
 {const [yy,mm]=month.split('-');H('monLbl','<b class="lg" style="font-weight:600">'+mLabel(month)+'</b><b class="sm" style="font-weight:600">'+MONTHS[+mm-1].slice(0,3)+' '+yy+'</b>')}
 if(!house||!me)return;
 setGreet();
 $('meName').textContent=first(myName());H('meAv',avInner(me.uid,myName()));$('meAv').classList.toggle('pic',['img','av'].includes(avOf(me.uid)?.t));$('meAv').style.background=pCol(me.uid);
 const mt=monthTx(),s=sums(mt),lim=num(house.limit),catLim=house.catLimits;
 const sortTx=()=>[...mt].filter(t=>t.kind!=='adj').sort((a,b)=>b.date.localeCompare(a.date)||(b.at||0)-(a.at||0));
 renderRec();
 if(view==='ozet'){
 $('hSpent').textContent=fmt(s.o);
 {const pv=sums(tx.filter(t=>t.month===shift(month,-1)));const el=$('hCmp');if(pv.o){const ch=Math.round((s.o-pv.o)/pv.o*100);el.textContent=(ch>0?'▲ %':ch<0?'▼ %':'= %')+Math.abs(ch)+' geçen aya göre';el.style.color=ch>0?'var(--out)':'var(--good)'}else el.textContent=''}
 $('hInc').textContent=fmt(s.i);$('hNet').textContent=sfmt(s.i-s.o);
 const nowKey=today().slice(0,7);
 if(lim){const left=lim-s.o,pct=s.o/lim*100;$('heroLbl').textContent=left>=0?mLabel(month)+' · kalan bütçe':mLabel(month)+' · bütçe aşıldı';$('heroBig').textContent=fmt(Math.abs(left));
  $('meterBar').style.width=Math.min(100,pct)+'%';$('meter').className='meter'+(pct>100?' over':pct>80?' warn':'');
  $('mLeft').textContent='%'+Math.round(pct)+' kullanıldı';
  if(month===nowKey){const dl=daysIn(month)-new Date().getDate()+1;$('mRight').textContent=left>0?'Günlük '+fmt(Math.floor(left/dl))+' · '+dl+' gün':'Limit '+fmt(lim)}else $('mRight').textContent='Limit '+fmt(lim)}
 else{$('heroLbl').textContent=mLabel(month)+' · net';$('heroBig').textContent=sfmt(s.i-s.o);$('meterBar').style.width='0';$('meter').className='meter';$('mLeft').textContent='Bütçe limiti yok';$('mRight').textContent='Ayarlar\'dan ekleyin'}

 const fc=renderFcast(lim);renderBkRem();
 H('accMinis',accts.map(a=>{const av=avail(a);
  return '<button class="accMini" data-acc="'+esc(a.id)+'"><small>'+esc(a.name)+'</small><b>'+esc(fmt(a.type==='card'&&!a.limit?(a.debt||0):av))+'</b>'+(a.type==='card'?'<small>'+(a.limit?'kullanılabilir limit':'borç · limit girilmedi')+'</small><div class="track"><i style="width:'+(a.limit?Math.min(100,Math.max(0,(a.debt||0)/a.limit*100)):0)+'%;background:var(--acc)"></i></div>':'<small>bakiye</small>')+'</button>'}).join(''));

 const up=bills.map(b=>({b,s:billState(b)})).filter(x=>x.s.k!=='paid'&&x.s.d<=7).sort((a,b)=>a.s.d-b.s.d);
 const cd=cardDueRows();$('upcomingWrap').hidden=!up.length&&!cd;H('upcoming',cd+up.map(x=>billRow(x.b,x.s)).join('')+subUpRows());if(subUpRows())$('upcomingWrap').hidden=false;

 const by={};mt.filter(t=>t.kind==='out').forEach(t=>by[t.cat]=(by[t.cat]||0)+t.amount);
 const cats=CATS_OUT.filter(c=>by[c.id]||catLim[c.id]).sort((a,b)=>(by[b.id]||0)-(by[a.id]||0));
 drawDonut(cats.map(c=>({c:c.c,v:by[c.id]||0})),s.o);
 H('catBars',cats.length?cats.map(c=>{const v=by[c.id]||0,l=num(catLim[c.id]);const w=l?Math.min(100,v/l*100):(s.o?v/s.o*100:0);
  const pj=fc&&l?fc.cat[c.id]:0,risk=pj>l&&v<=l;
  return '<div class="b"><div class="lab"><span><i style="background:'+c.c+'"></i>'+esc(c.n)+'</span><span>'+esc(fmt(v))+(l?' / '+esc(fmt(l)):'')+'</span></div><div class="track'+(l&&v>l?' over':'')+'">'+(risk?'<i class="gh" style="width:100%;background:'+c.c+'"></i>':'')+'<i style="width:'+w+'%;background:'+c.c+'"></i></div>'+(risk?'<div class="fcw">⚠ Bu hızla ay sonunda ~'+esc(fmt(pj))+'</div>':'')+'</div>'}).join('')
  :'<p class="empty">Bu ay henüz harcama yok.</p>');

 const ms=[...Array(6)].map((_,i)=>shift(month,i-5));
 const ts=ms.map(k=>sums(tx.filter(t=>t.month===k)));
 const mx=Math.max(1,...ts.map(x=>Math.max(x.i,x.o)));
 renderWeek();
 H('trend',ms.map((k,i)=>'<div class="c'+(k===month?' cur':'')+'" title="'+esc(mLabel(k)+': gelir '+fmt(ts[i].i)+', gider '+fmt(ts[i].o))+'"><div class="pair"><i style="height:'+(ts[i].i/mx*100)+'%;background:var(--good)"></i><i style="height:'+(ts[i].o/mx*100)+'%;background:var(--out)"></i></div><small>'+MONTHS[+k.split('-')[1]-1].slice(0,3)+'</small></div>').join(''));

 const bw={};mt.filter(t=>t.kind==='out').forEach(t=>bw[t.by||'?']=(bw[t.by||'?']||0)+t.amount);
 const ws=Object.entries(bw).sort((a,b)=>b[1]-a[1]);
 H('whoBars',ws.length?ws.map(([id,v])=>'<div class="b"><div class="lab"><span><i style="background:'+pCol(id)+';border-radius:50%"></i>'+esc(who(id))+'</span><span>'+esc(fmt(v))+' · %'+Math.round(v/s.o*100)+'</span></div><div class="track"><i style="width:'+(v/s.o*100)+'%;background:'+pCol(id)+'"></i></div></div>').join(''):'<p class="empty">Bu ay henüz harcama yok.</p>');

 const sorted=sortTx();
 H('recent',sorted.length?sorted.slice(0,6).map(t=>txRow(t,{full:true})).join(''):'<p class="empty">Kayıt eklemek için aşağıdaki + düğmesine dokunun.</p>');
 }
 // Yalnızca açık olan ekran çizilir; diğerleri o ekrana geçildiğinde çizilir (iPhone'da daha akıcı)
 if(view==='hareketler'){if(listMode==='log')renderLog();else renderList(sortTx())}
 else if(view==='faturalar'){renderBills();renderSubs();renderFa()}
 else if(view==='hesaplar'){renderAccounts();renderDebt();renderGoals()}
 else if(view==='liste')renderShop();
}

function drawDonut(parts,total){
 let a=0,h='<circle cx="50" cy="50" r="38" fill="none" stroke="var(--soft)" stroke-width="12"/>';const C=2*Math.PI*38;
 if(total>0)parts.forEach(p=>{const len=p.v/total*C;if(len>0){h+='<circle cx="50" cy="50" r="38" fill="none" stroke="'+p.c+'" stroke-width="12" stroke-dasharray="'+Math.max(0,len-0.8)+' '+(C-len+0.8)+'" stroke-dashoffset="'+(-a)+'" transform="rotate(-90 50 50)"/>';a+=len}});
 h+='<text x="50" y="46" text-anchor="middle" font-size="7" fill="var(--mute)">Toplam gider</text><text x="50" y="58" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ink)">'+esc(fmt(total))+'</text>';
 H('donut',h)}

function renderList(sorted){
 const opts=[{id:'all',n:'Tümü'},{id:'in',n:'Gelirler'},...CATS_OUT.map(c=>({id:c.id,n:c.n})),...accts.map(a=>({id:'a:'+a.id,n:a.name}))];
 H('filt',opts.map(o=>'<button class="chip'+(filter===o.id?' on':'')+'" data-f="'+esc(o.id)+'">'+esc(o.n)+'</button>').join(''));
 const q=$('q').value.trim().toLocaleLowerCase('tr');
 $('dayF').hidden=!dayF;if(dayF){const d=new Date(dayF+'T12:00');$('dayFt').textContent='📅 '+d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()+' '+WD[d.getDay()]}
 const list=sorted.filter(t=>(!dayF||t.date===dayF)&&(filter==='all'||(filter==='in'?t.kind==='in':filter.startsWith('a:')?(t.acc===filter.slice(2)||t.to===filter.slice(2)):t.cat===filter&&t.kind==='out'))&&(!q||((t.note||'')+' '+(CAT[t.cat]?.n||'')).toLocaleLowerCase('tr').includes(q)));
 if(!list.length){H('txList','<p class="empty">'+esc(dayF?$('dayFt').textContent.slice(3)+' günü':mLabel(month))+' için '+(dayF?'kayıt yok.':'eşleşen kayıt yok.')+'</p>');return}
 const dsum={};list.forEach(x=>{if(x.kind==='out')dsum[x.date]=(dsum[x.date]||0)+x.amount});let h='',last='';list.forEach(t=>{if(t.date!==last){last=t.date;const ds=dsum[t.date]||0;h+='<div class="day"><span>'+esc(dayLbl(t.date))+'</span><span>'+(ds?'−'+esc(fmt(ds)):'')+'</span></div>'}h+=txRow(t)});
 const s=sums(list);h+='<p class="note" style="margin:10px 0">Toplam gider '+esc(fmt(s.o))+(s.i?' · gelir '+esc(fmt(s.i)):'')+'</p>';
 H('txList',h)}
{let qt=0;$('q').addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(render,120)})}
$('filt').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){filter=b.dataset.f;render()}});

function renderLog(){
 if(!house||listMode!=='log')return;
 const ppl=[{id:'all',n:'Herkes'},...(house.members||[]).map(id=>({id,n:who(id)}))];
 H('logFilt',ppl.map(p=>'<button class="chip'+(logWho===p.id?' on':'')+'" data-w="'+esc(p.id)+'">'+esc(p.n)+'</button>').join(''));
 const list=logs.filter(l=>logWho==='all'||l.by===logWho);
 if(!list.length){H('logList','<p class="empty">Henüz kayıt yok.</p>');return}
 const W={add:['add','ekledi'],edit:['edit','düzenledi'],del:['del','sildi']};
 let h='',last='';list.forEach(l=>{const k=dayKey(l.at);if(k!==last){last=k;h+='<div class="day"><span>'+esc(dayLbl(k))+'</span></div>'}
  const w=W[l.act]||W.add;
  h+='<div class="logRow">'+avHtml(l.by,'sm')+'<span class="mid"><b><strong>'+esc(who(l.by))+'</strong> <span class="tag '+w[0]+'">'+w[1]+'</span>'+esc(l.text||'')+'</b>'+(l.amount?'<small>'+esc(sfmt(l.kind==='in'?l.amount:l.kind==='out'?-l.amount:l.amount))+'</small>':'')+'</span><time>'+esc(hm(l.at))+'</time></div>'});
 H('logList',h)}
$('logFilt').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){logWho=b.dataset.w;renderLog()}});

function billRow(b,s){return '<div class="swW"><div class="row swR">'+billCi(b.name,b.em)+'<button class="billMid" data-bill="'+esc(b.id)+'"><span class="mid"><b>'+esc(b.name)+'</b><small>'+esc(fmt(b.amount))+'</small><small>Son gün: '+esc(b.dueDay)+'</small></span></button>'+
 (s.k==='paid'?'<span class="pill paid">Ödendi</span>':'<span class="pill '+s.k+'">'+esc(s.t)+'</span><button class="payBtn" data-pay="'+esc(b.id)+'">Öde</button>')+'</div><button type="button" class="swAct" data-swedit="bill:'+esc(b.id)+'" tabindex="-1" aria-label="Düzenle"><b>✏️</b>Düzenle</button></div>'}
function renderBills(){
 const list=bills.map(b=>({b,s:billState(b)})).sort((a,b)=>a.s.d-b.s.d);
 // Ödenenler "bu ay ödenecek" listesinde ve toplamında yer almaz; ayrı bölümde, gerçekten ödenen tutarla gösterilir
 const due=list.filter(x=>x.s.k!=='paid'),paid=list.filter(x=>x.s.k==='paid');
 const paidAmt=b=>{const t=tx.find(y=>y.id===b.paid[month]);return t?(t.amount||0):(b.amount||0)};
 H('billList',due.length?due.map(x=>billRow(x.b,x.s)).join(''):bills.length?'<p class="empty">🎉 Bu ayın tüm faturaları ödendi.</p>':'<p class="empty">Elektrik, su, doğalgaz, internet gibi düzenli faturalarınızı ekleyin.</p>');
 $('billPaidW').hidden=!paid.length;H('billPaid',paid.map(x=>billRow({...x.b,amount:paidAmt(x.b)},x.s)).join(''));
 $('bTotal').textContent=fmt(due.reduce((a,x)=>a+(x.b.amount||0),0));$('bTotalN').textContent=due.length?due.length+' fatura':'Hepsi ödendi';
 $('bLeft').textContent=fmt(paid.reduce((a,x)=>a+paidAmt(x.b),0));$('bLeftN').textContent=paid.length?paid.length+' fatura':'Henüz yok'}

const SKINS=[{k:'yesil',n:'Zümrüt'},{k:'mor',n:'Mor'},{k:'siyah',n:'Siyah'},{k:'lacivert',n:'Lacivert'},{k:'turkuaz',n:'Turkuaz'},{k:'altin',n:'Altın'},{k:'bordo',n:'Bordo'}];
let acSkin='mor';
function drawSkins(){H('acSkins',SKINS.map(x=>'<button type="button" class="skinB sk-'+x.k+(x.k===acSkin?' on':'')+'" data-sk="'+x.k+'" aria-label="'+x.n+'"><span>'+x.n+'</span></button>').join(''))}
$('acSkins').onclick=e=>{const b=e.target.closest('[data-sk]');if(b){acSkin=b.dataset.sk;drawSkins()}};
function plastic(a){
 if(a.type==='card'){const used=a.limit?Math.min(100,Math.max(0,(a.debt||0)/a.limit*100)):0;
  const sk=SKINS.some(x=>x.k===a.skin)?a.skin:'mor';
  return '<div class="plastic card-t sk-'+sk+'"><div class="top"><span>'+esc(a.name)+'</span><small>Kredi kartı</small></div><div class="chipRow" aria-hidden="true"><span class="emv"></span><svg class="nfc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8.5 8.5a5 5 0 0 1 0 7"/><path d="M12 6a8.5 8.5 0 0 1 0 12"/><path d="M15.5 3.5a12 12 0 0 1 0 17"/></svg></div><div class="lbl">'+(a.limit?'Kullanılabilir limit':'Kart borcu')+'</div><div class="val">'+esc(fmt(a.limit?avail(a):(a.debt||0)))+'</div><div class="meter'+(used>90?' over':used>70?' warn':'')+'"><i style="width:'+used+'%"></i></div><div class="mline"><span>Borç '+esc(fmt(a.debt||0))+'</span><span>'+(a.limit?'Limit '+esc(fmt(a.limit)):'Limit girilmedi · Düzenle')+'</span></div></div>'}
 const sk=SKINS.some(x=>x.k===a.skin)?a.skin:'yesil';
 const mi=monthTx().filter(t=>t.acc===a.id||t.to===a.id);let inn=0,out=0;mi.forEach(t=>{const e=eff(t)[a.id];if(e&&e.balance){if(e.balance>0)inn+=e.balance;else out-=e.balance}});
 return '<div class="plastic card-t cash-t sk-'+sk+'"><div class="top"><span>'+esc(a.name)+'</span><small>Nakit / banka</small></div><div class="chipRow" aria-hidden="true"><span class="cashIc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg></span><span class="cashTag">₺ hesabı</span></div><div class="lbl">Bakiye</div><div class="val">'+esc(fmt(a.balance||0))+'</div><div class="flow"><span><i>↓</i>Bu ay giren <b>'+esc(fmt(inn))+'</b></span><span><i>↑</i>Bu ay çıkan <b>'+esc(fmt(out))+'</b></span></div></div>'}
function renderAccounts(){
 H('accList',accts.length?accts.map(a=>'<button class="plastic" style="padding:0;background:none;box-shadow:none;aspect-ratio:auto;max-height:none" data-acc="'+esc(a.id)+'">'+plastic(a)+'</button>').join(''):'<div class="card"><p class="empty">Henüz hesap yok. Kredi kartınızı ve Nakit / Maaş hesabınızı ekleyin.</p></div>');
 const cards=accts.filter(a=>a.type==='card');
 if(cards.length>1||accts.length>2){}
}

/* ---------- kart ekstresi ---------- */
const MIN_RATE=l=>l>100000?0.4:0.2; // BDDK, 1 Ekim 2026: limit 100.000 TL'ye kadar %20, üzeri %40
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dayOf=(y,m,d)=>new Date(y,m,Math.min(d,new Date(y,m+1,0).getDate()));
function stmtInfo(a,list){
 if(!a||a.type!=='card'||!a.cut)return null;
 const t=new Date(),y=t.getFullYear(),m=t.getMonth();
 let cut=dayOf(y,m,a.cut);if(cut>=new Date(y,m,t.getDate()+1))cut=dayOf(y,m-1,a.cut);
 const prev=dayOf(cut.getFullYear(),cut.getMonth()-1,a.cut);
 const due=a.due?(a.due>a.cut?dayOf(cut.getFullYear(),cut.getMonth(),a.due):dayOf(cut.getFullYear(),cut.getMonth()+1,a.due)):null;
 const next=dayOf(cut.getFullYear(),cut.getMonth()+1,a.cut);
 const C=ymd(cut),P=ymd(prev),T=ymd(t);
 const mine=list.filter(x=>x.acc===a.id||x.to===a.id);
 const charges=mine.filter(x=>x.kind==='out'&&x.acc===a.id&&x.date>P&&x.date<=C).reduce((s,x)=>s+x.amount,0)-mine.filter(x=>x.kind==='in'&&x.acc===a.id&&x.date>P&&x.date<=C).reduce((s,x)=>s+x.amount,0);
 const paid=mine.filter(x=>x.kind==='xfer'&&x.to===a.id&&x.date>C).reduce((s,x)=>s+x.amount,0);
 const cur=mine.filter(x=>x.kind==='out'&&x.acc===a.id&&x.date>C&&x.date<=T).reduce((s,x)=>s+x.amount,0);
 const future=mine.filter(x=>x.kind==='out'&&x.acc===a.id&&x.inst&&x.date>T).reduce((s,x)=>s+x.amount,0);
 const st=Math.max(0,Math.round(charges*100)/100),left=Math.max(0,Math.round((st-paid)*100)/100),min=Math.max(0,Math.round((st*MIN_RATE(a.limit||0)-paid)*100)/100);
 const dLeft=due?Math.round((new Date(due.getFullYear(),due.getMonth(),due.getDate())-new Date(y,m,t.getDate()))/864e5):null;
 return{cut,prev,due,next,st,paid,left,min,cur,future,dLeft}}
const dTxt=d=>d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3);
function stmtHtml(a,list){const s=stmtInfo(a,list);
 if(!s)return '<div class="stmt"><div class="hd">Ekstre takibi kapalı</div><div class="r"><span>Hesap kesim ve son ödeme günlerini "Düzenle"den girin; dönem borcu ve asgari ödeme otomatik hesaplansın.</span></div></div>';
 const pill=s.left<=0?'<span class="pill paid">Ödendi</span>':s.dLeft==null?'':s.dLeft<0?'<span class="pill late">'+(-s.dLeft)+' gün gecikti</span>':s.dLeft<=5?'<span class="pill soon">'+(s.dLeft?s.dLeft+' gün kaldı':'Bugün son gün')+'</span>':'<span class="pill ok">'+s.dLeft+' gün kaldı</span>';
 return '<div class="stmt"><div class="hd"><span>Son ekstre · '+esc(dTxt(new Date(s.prev.getTime()+864e5)))+' – '+esc(dTxt(s.cut))+'</span>'+pill+'</div>'+
  '<div class="r"><span>Dönem borcu</span><b>'+esc(fmt(s.st))+'</b></div>'+
  '<div class="r"><span>Asgari ödeme (%'+Math.round(MIN_RATE(a.limit||0)*100)+')</span><b>'+esc(fmt(s.min))+'</b></div>'+
  '<div class="r"><span>Ödenen</span><b>'+esc(fmt(s.paid))+'</b></div>'+
  '<div class="r"><span>Kalan dönem borcu</span><b>'+esc(fmt(s.left))+'</b></div>'+
  (s.due?'<div class="r"><span>Son ödeme tarihi</span><b>'+esc(dTxt(s.due))+'</b></div>':'')+
  '<div class="r" style="border-top:1px solid var(--line);margin-top:6px;padding-top:9px"><span>Bu dönem harcama (kesim '+esc(dTxt(s.next))+')</span><b>'+esc(fmt(s.cur))+'</b></div>'+
  (s.future?'<div class="r"><span>Gelecek aylara ait taksitler</span><b>'+esc(fmt(s.future))+'</b></div>':'')+'</div>'}
function cardDueRows(){if(month!==today().slice(0,7))return '';
 return accts.filter(a=>a.type==='card').map(a=>({a,s:stmtInfo(a,tx)})).filter(x=>x.s&&x.s.left>0&&x.s.dLeft!=null&&x.s.dLeft<=7).map(({a,s})=>
  '<div class="row"><span class="ci em" style="background:color-mix(in srgb,var(--acc) 14%,transparent)">💳</span><span class="mid"><b>'+esc(a.name)+' ekstresi</b><small>'+esc(fmt(s.left))+' · asgari '+esc(fmt(s.min))+' · son gün '+esc(dTxt(s.due))+'</small></span><span class="pill '+(s.dLeft<0?'late':s.dLeft<=5?'soon':'ok')+'">'+(s.dLeft<0?(-s.dLeft)+' gün gecikti':s.dLeft?s.dLeft+' gün':'Bugün')+'</span><button class="payBtn" data-cardpay="'+esc(a.id)+'">Öde</button></div>').join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cardpay]');if(b){const a=acc(b.dataset.cardpay);if(a){openXfer(a);const s=stmtInfo(a,tx);if(s)$('xfAmt').value=s.left}}});

/* ---------- ay sonu tahmini (H3) ----------
   tahmin = şu ana kadar harcanan + bu ay ödenmesi beklenen fatura/abonelik/düzenli giderler
          + sabit olmayan harcamaların günlük hızı × kalan gün (ayın ilk 10 gününde geçen ayın hızıyla harmanlanır) */
const isFixed=t=>!!(t.bill||t.sub||t.rec||t.inst||t.cat==='fatura'||t.cat==='abonelik');
function forecast(){const nk=today().slice(0,7);if(month!==nk)return null;
 const d=new Date().getDate(),rest=daysIn(nk)-d;
 const out=monthTx().filter(t=>t.kind==='out'),pm=shift(nk,-1),pdim=daysIn(pm);
 const pout=tx.filter(t=>t.month===pm&&t.kind==='out'&&!isFixed(t));
 const w=Math.min(1,d/10),pace=(v,pv)=>pout.length?w*(v/d)+(1-w)*(pv/pdim):v/d;
 const up={},upL={fatura:0,abonelik:0,duzenli:0};let upTot=0;const U=(cat,v,k)=>{if(v>0){up[cat]=(up[cat]||0)+v;upTot+=v;upL[k]+=v}};
 bills.forEach(b=>{if(!(b.paid&&b.paid[nk]))U('fatura',b.amount||0,'fatura')});
 subs.forEach(s=>{if(s.active===false||s.paid?.[nk]||(s.since||'')>nk||subDue(s,nk)==null)return;U('abonelik',s.amount,'abonelik')});
 recurs.forEach(r=>{if(r.kind!=='out'||r.active===false||r.done?.[nk]||(r.since||'')>nk)return;U(r.cat,r.amount,'duzenli')});
 const sum=l=>l.reduce((a,t)=>a+t.amount,0);
 const spent=sum(out),daily=pace(sum(out.filter(t=>!isFixed(t))),sum(pout)),varRest=daily*rest;
 const cat={};CATS_OUT.forEach(c=>{const co=out.filter(t=>t.cat===c.id);cat[c.id]=Math.round(sum(co)+pace(sum(co.filter(t=>!isFixed(t))),sum(pout.filter(t=>t.cat===c.id)))*rest+(up[c.id]||0))});
 return{total:Math.round(spent+varRest+upTot),spent,daily,rest,varRest:Math.round(varRest),upL,cat}}
function renderFcast(lim){const f=forecast(),el=$('fcast');if(!f||(!f.spent&&!f.total)){el.hidden=true;return f}
 const over=lim&&f.total>lim,diff=lim?Math.abs(lim-f.total):0;el.hidden=false;el.className='fcast'+(over?' over':'');
 H('fcast','<span><small>📈 Ay sonu tahmini</small><b>'+esc(fmt(f.total))+'</b></span><em>'+(lim?(over?'⚠ Limiti '+esc(fmt(diff))+' aşabilir':'✓ Limitin '+esc(fmt(diff))+' altında'):'Ayrıntı')+' ›</em>');return f}
$('fcast').onclick=()=>{const f=forecast();if(!f)return;const lim=num(house?.limit),cl=house?.catLimits||{};
 const r=(a,b,c)=>'<div class="r'+(c?' '+c:'')+'"><span>'+a+'</span><b>'+b+'</b></div>';
 let h='<div class="stmt fcB">'+r('Şu ana kadar harcanan',esc(fmt(f.spent)))+
  (f.upL.fatura?r('Ödenmemiş faturalar','+ '+esc(fmt(f.upL.fatura))):'')+(f.upL.abonelik?r('Bekleyen abonelikler','+ '+esc(fmt(f.upL.abonelik))):'')+(f.upL.duzenli?r('Bekleyen düzenli giderler','+ '+esc(fmt(f.upL.duzenli))):'')+
  r('Günlük ort. '+esc(fmt(Math.round(f.daily)))+' × kalan '+f.rest+' gün','+ '+esc(fmt(f.varRest)))+
  r('Tahmini ay sonu toplamı',esc(fmt(f.total)),'tot')+(lim?r('Aylık limit',esc(fmt(lim)))+r(f.total>lim?'Aşım':'Kalacak pay',esc(fmt(Math.abs(lim-f.total))),f.total>lim?'bad':'good'):'')+'</div>';
 const risk=CATS_OUT.filter(c=>num(cl[c.id])&&f.cat[c.id]>num(cl[c.id]));
 if(risk.length)h+='<div class="faHd" style="margin:16px 2px 6px">Limiti aşabilecek kategoriler</div><div class="card" style="box-shadow:none;border:1px solid var(--line)">'+risk.map(c=>'<div class="row">'+ci(c.id)+'<span class="mid"><b>'+esc(c.n)+'</b><small>Tahmin '+esc(fmt(f.cat[c.id]))+' · limit '+esc(fmt(num(cl[c.id])))+'</small></span><span class="pill late">+'+esc(fmt(f.cat[c.id]-num(cl[c.id])))+'</span></div>').join('')+'</div>';
 H('fcBody',h);openSheet('fcSheet')};

/* ---------- borç ve taksit planı (P4) ---------- */
let futTx=[];
function debtPlan(){const nk=today().slice(0,7),G={};
 const add=t=>{if(!t.inst||!t.grp||t.kind!=='out')return;const g=G[t.grp]||(G[t.grp]={grp:t.grp,note:t.note,cat:t.cat,acc:t.acc,n:t.inst.n,total:t.inst.total,parts:{}});g.parts[t.month]=t};
 tx.forEach(add);futTx.forEach(add);
 const list=Object.values(G).map(g=>{const ms=Object.keys(g.parts).sort(),fut=ms.filter(m=>m>nk);
  return{...g,fut,last:shift(ms[0],g.n-(g.parts[ms[0]].inst.i)),left:fut.reduce((a,m)=>a+g.parts[m].amount,0),per:g.parts[ms[ms.length-1]].amount,doneN:g.n-fut.length}}).filter(g=>g.fut.length).sort((a,b)=>a.last.localeCompare(b.last)||b.left-a.left);
 const byM={};futTx.forEach(t=>{if(t.inst&&t.kind==='out')byM[t.month]=(byM[t.month]||0)+t.amount});
 return{list,byM}}
const mShort=k=>MONTHS[+k.slice(5)-1]+' '+k.slice(0,4);
function renderDebt(){const cards=accts.filter(a=>a.type==='card'),{list,byM}=debtPlan();
 $('debtWrap').hidden=!cards.length&&!list.length;if($('debtWrap').hidden)return;
 const debt=cards.reduce((a,c)=>a+Math.max(0,c.debt||0),0),instLeft=list.reduce((a,g)=>a+g.left,0),last=list.reduce((a,g)=>g.last>a?g.last:a,'');
 $('dbDebt').textContent=fmt(Math.round(debt));$('dbInst').textContent=fmt(Math.round(instLeft));$('dbEnd').textContent=last?mShort(last):'Taksit yok';
 H('dbCards',cards.map(a=>{const s=stmtInfo(a,tx);const sub=a.cut?'Hesap kesim her ayın '+a.cut+"'i"+(a.due?' · son ödeme '+a.due+"'i":''):'Kesim ve son ödeme günü girilmemiş';
  const st=s&&s.left>0&&s.dLeft!=null?'<small class="dbSt '+(s.dLeft<0?'late':s.dLeft<=5?'soon':'')+'">Ekstre '+esc(fmt(s.left))+' · '+(s.dLeft<0?(-s.dLeft)+' gün gecikti':s.dLeft?'son gün '+esc(dTxt(s.due))+' ('+s.dLeft+' gün)':'son gün bugün')+'</small>':s&&s.st>0?'<small class="dbSt ok">Son ekstre ödendi</small>':'';
  return '<div class="row"><span class="ci em" style="background:color-mix(in srgb,var(--acc) 14%,transparent)">💳</span><span class="mid"><b>'+esc(a.name)+'</b><small>'+esc(sub)+'</small>'+st+'</span><span class="amt">'+esc(fmt(Math.max(0,a.debt||0)))+'<small>borç</small></span></div>'}).join('')||'<p class="empty">Kredi kartı eklenmemiş.</p>');
 H('dbList',list.length?list.map(g=>{const a=acc(g.acc),pct=Math.round(g.doneN/g.n*100);
  return '<div class="row">'+ci(g.cat)+'<span class="mid"><b>'+esc(g.note||CAT[g.cat]?.n||'Taksit')+'</b><small>'+g.doneN+'/'+g.n+' taksit · ayda '+esc(fmt(g.per))+(a?' · '+esc(a.name):'')+'</small><small>Son taksit: '+esc(mShort(g.last))+"</small><div class=\"track\"><i style=\"width:"+pct+'%;background:var(--acc)"></i></div></span><span class="amt">'+esc(fmt(Math.round(g.left)))+'<small>kalan</small></span></div>'}).join(''):'<p class="empty">Devam eden taksitli alışveriş yok.</p>');
 const ms=Object.keys(byM).sort().slice(0,12),mx=Math.max(1,...ms.map(m=>byM[m]));
 $('dbMonW').hidden=!ms.length;
 if(ms.length){let txt='Yeni taksitli alışveriş yapılmazsa karta yansıyacak taksit tutarı '+mShort(ms[0])+' ayında '+fmt(Math.round(byM[ms[0]]));
  const drop=ms.find((m,i)=>i&&byM[m]<byM[ms[i-1]]-0.5);if(drop)txt+=', '+mShort(drop)+' ayında '+fmt(Math.round(byM[drop]))+' olur';
  txt+='. '+mShort(shift(ms[ms.length-1],1))+' ayından itibaren taksit kalmıyor.';
  H('dbMon','<p class="dbTxt">'+esc(txt)+'</p>'+ms.map(m=>'<div class="b"><div class="lab"><span>'+esc(mShort(m))+'</span><span>'+esc(fmt(Math.round(byM[m])))+'</span></div><div class="track"><i style="width:'+(byM[m]/mx*100)+'%;background:var(--acc)"></i></div></div>').join(''))}}

/* ---------- ana ekran simgesinde rozet (H1) ----------
   iOS 16.4+ ana ekrana eklenmiş uygulamada, bildirim izni verildiğinde çalışır. 3 gün içinde son günü gelen ya da geciken ödeme sayısı. */
const badgeOK='setAppBadge' in navigator&&'Notification' in window;
const badgeOn=()=>{try{return localStorage.getItem('rozet')==='1'}catch(e){return false}};
function badgeCount(){if(!house)return 0;const nk=today().slice(0,7),d=new Date().getDate();let n=0;
 bills.forEach(b=>{if(!(b.paid&&b.paid[nk])&&Math.min(b.dueDay,daysIn(nk))-d<=3)n++});
 accts.filter(a=>a.type==='card').forEach(a=>{const s=stmtInfo(a,tx);if(s&&s.left>0&&s.dLeft!=null&&s.dLeft<=3)n++});
 return n}
let badgeT=0;
function badgeSoon(){if(!badgeOK)return;clearTimeout(badgeT);badgeT=setTimeout(()=>{const n=badgeOn()&&Notification.permission==='granted'?badgeCount():0;
 try{(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{})}catch(e){}},700)}
function drawBadgeTg(){const tg=$('badgeTg');tg.disabled=!badgeOK;tg.checked=badgeOK&&badgeOn()&&Notification.permission==='granted';
 $('badgeNote').textContent=!badgeOK?'Bu özellik uygulama ana ekrana eklenip oradan açıldığında çalışır (iOS 16.4 ve sonrası).':
  Notification.permission==='denied'?'Bildirim izni kapalı. iPhone Ayarlar › Bildirimler › Aile Bütçesi\'nden açabilirsiniz.':
  'Son günü 3 gün içinde olan ya da geciken fatura ve kart ödemelerinin sayısı uygulama simgesinde görünür. İlk açışta bildirim izni istenir.'}
$('badgeTg').onchange=async e=>{const on=e.target.checked;
 if(on&&Notification.permission!=='granted'){let p='denied';try{p=await Notification.requestPermission()}catch(err){}if(p!=='granted'){e.target.checked=false;drawBadgeTg();toast('Bildirim izni verilmedi');return}}
 try{localStorage.setItem('rozet',on?'1':'0')}catch(err){}drawBadgeTg();badgeSoon();toast(on?'Simgede rozet açıldı':'Simgede rozet kapatıldı')};
drawBadgeTg();

/* ---------- telefon bildirimleri (Web Push) ----------
   Eşiniz bir işlem yaptığında telefonunuza bildirim gelir ve simgede sayı görünür (uygulama kapalıyken bile).
   Gönderim, ücretsiz Cloudflare Workers üzerindeki küçük bir aracıyla yapılır (butce-dev/bildirim/worker.js).
   Abonelik bilgisi households/{hid}/push/{uid} belgesinde durur: {sub, prefs, unseen}. */
const PUSH_URL='https://morning-tooth-64cdbutce-bildirim.hakancanalsaat.workers.dev/';   // Cloudflare Worker adresi
const VAPID_PUB='BHnvYEqno52sj5wcfkf-4qxpFBh3nOAy14ANsgmdl-4GrXUAaOJyCOejlqV4ebBPSoGL4sgL9sEz865dRQxDuVE';
const PUSH_KINDS=[['tx','Yeni, düzenlenen ve silinen kayıtlar'],['bill','Fatura ödemeleri'],['list','Alışveriş listesine eklenenler'],['rx','Kayıtlarınıza gelen emoji tepkileri'],['hat','Zamanlı hatırlatmalar (aşağıdaki kurallar)']];
const pushOK=()=>!!PUSH_URL&&!window.FBDEMO&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let pushDocs={};
const myPush=()=>pushDocs[me?.uid]||null;
function drawPush(){const w=$('pushW');if(!w)return;const mp=myPush(),on=!!(mp&&mp.sub)&&Notification?.permission==='granted';
 $('pushTg').checked=on;$('pushTg').disabled=!pushOK();
 $('pushNote').textContent=!PUSH_URL?'Bildirim sunucusu henüz kurulmadı.':window.FBDEMO?'Demoda bildirim gönderilmez; gerçek uygulamada eşinizin işlemleri telefonunuza bildirim olarak gelir.':!pushOK()?'Bildirimler, uygulama ana ekrana eklenip oradan açıldığında çalışır (iOS 16.4 ve sonrası).':
  Notification.permission==='denied'?'Bildirim izni kapalı. iPhone Ayarlar › Bildirimler › Aile Bütçesi\'nden açabilirsiniz.':
  on?'Eşiniz aşağıda seçtiğiniz işlemleri yaptığında telefonunuza bildirim gelir, simgede okunmamış sayısı görünür.':'Açarsanız eşinizin yaptığı işlemler telefonunuza bildirim olarak gelir; uygulama kapalıyken de.';
 const pf=mp?.prefs||{};H('pushPrefs',on?PUSH_KINDS.map(([k,t])=>'<label class="tg sm"><input type="checkbox" data-pk="'+k+'"'+(pf[k]===false?'':' checked')+'> '+esc(t)+'</label>').join(''):'');
 $('pushTest').hidden=!on;drawHat(on&&pf.hat!==false)}
// Her açılışta bir kez: telefondaki gerçek abonelik ile kayıtlı olan farklıysa (iOS bazen yeniler) kayıt güncellenir; yoksa sessizce yeniden abone olunur
let pushSynced=false;
async function pushSync(){if(pushSynced||!pushOK()||!me||!hid||Notification.permission!=='granted')return;const mp=myPush();if(!mp?.sub)return;pushSynced=true;
 try{const reg=swReg||await navigator.serviceWorker.ready;let cur=await reg.pushManager.getSubscription();
  if(!cur)cur=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(VAPID_PUB.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((VAPID_PUB.length+3)%4)),c=>c.charCodeAt(0))});
  const j=cur.toJSON();if(j.endpoint!==mp.sub.endpoint||j.keys?.auth!==mp.sub.keys?.auth)await setDoc(doc(col('push'),me.uid),{sub:{endpoint:j.endpoint,keys:j.keys},at:Date.now()},{merge:true})}catch(e){pushSynced=false}}
// Tanı: kendi telefonuna deneme bildirimi; zincirin nerede koptuğunu açıkça yazar
$('pushTest').onclick=async e=>{const b=e.currentTarget,o=$('pushDiag');b.disabled=true;o.hidden=false;o.textContent='Gönderiliyor…';
 const say=t=>{o.textContent=t;b.disabled=false};
 try{const reg=swReg||await navigator.serviceWorker.ready;const cur=await reg.pushManager.getSubscription();
  if(!cur){say('Bu telefonda bildirim aboneliği yok. Bildirimleri kapatıp yeniden açın.');return}
  const j=cur.toJSON();if(myPush()?.sub?.endpoint!==j.endpoint)await setDoc(doc(col('push'),me.uid),{sub:{endpoint:j.endpoint,keys:j.keys},at:Date.now()},{merge:true});
  let r;try{const tok=await auth.currentUser.getIdToken();r=await fetch(PUSH_URL,{method:'POST',headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({to:[{endpoint:j.endpoint,keys:j.keys}],title:'Deneme bildirimi ✅',body:'Bildirimler bu telefonda çalışıyor.',badge:0,tag:'deneme'})})}
  catch(err){say('Bildirim sunucusuna ulaşılamadı (ağ ya da sunucu adresi). Hata: '+(err?.message||err));return}
  if(r.status===401){say('Sunucu girişinizi tanımadı (kod 401): e-postanız sunucudaki izinli listede olmayabilir.');return}
  const d=await r.json().catch(()=>({}));const x=(d.res||[])[0]||{};
  if(!r.ok||!d.ok){say('Sunucu hatası (kod '+r.status+').');return}
  if(x.ok)say('Sunucu bildirimi Apple’a iletti ✓ (kod '+x.status+'). Birkaç saniye içinde gelmediyse iPhone Ayarlar › Bildirimler › Aile Bütçesi’nde izinleri ve Odak/Rahatsız Etme modunu kontrol edin.');
  else say('Apple bildirimi kabul etmedi (kod '+x.status+(x.reason?', '+x.reason:'')+'). Bildirimleri kapatıp yeniden açın, sonra tekrar deneyin.')}
 catch(err){say('Deneme yapılamadı: '+(err?.message||err))}}
// Zamanlı hatırlatma kuralları: push/_kurallar belgesinde, iki kullanıcı için ortak; sunucu her saat başı okur
const HAT_DEF={on:true,hour:10,bill:1,card:2,sub:true,budget:true,weekly:0};
const hatR=()=>({...HAT_DEF,...(pushDocs._kurallar||{})});
function drawHat(show){const w=$('hatW');if(!w)return;w.hidden=!(show||window.FBDEMO);if(w.hidden)return;const r=hatR();
 if(!$('hHour').options.length)H('hHour',Array.from({length:16},(_,i)=>i+7).map(h=>'<option value="'+h+'">'+String(h).padStart(2,'0')+':00</option>').join(''));
 const sv=(id,v)=>{const e=$(id);if(document.activeElement!==e)e.value=String(v)};sv('hHour',r.hour);sv('hBill',r.bill);sv('hCard',r.card);sv('hWeek',r.weekly);$('hSub').checked=!!r.sub;$('hBud').checked=!!r.budget}
function hatSave(k,v){setDoc(doc(col('push'),'_kurallar'),{[k]:v,by:me.uid,at:Date.now()},{merge:true}).then(()=>toast('Hatırlatma ayarı kaydedildi')).catch(()=>toast('Kaydedilemedi, tekrar deneyin'))}
[['hHour','hour'],['hBill','bill'],['hCard','card'],['hWeek','weekly']].forEach(([id,k])=>$(id).onchange=e=>hatSave(k,+e.target.value));
$('hSub').onchange=e=>hatSave('sub',e.target.checked);$('hBud').onchange=e=>hatSave('budget',e.target.checked);
$('hTest').onclick=async e=>{if(window.FBDEMO||!PUSH_URL){toast('Demoda bildirim gönderilmez');return}const b=e.currentTarget;b.disabled=true;$('hNote').textContent='Gönderiliyor…';
 try{const tok=await auth.currentUser.getIdToken();const r=await fetch(PUSH_URL,{method:'POST',headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({action:'hatirlatma-dene'})}).then(x=>x.json());
  $('hNote').textContent=r.error==='GCP_SA'?'Sunucuda hatırlatma anahtarı henüz eklenmemiş (kurulum adımı).':!r.ok?'Sunucu hatası: '+(r.error||'bilinmiyor'):!(r.res||[]).length?'Bu telefona gönderilmedi: bildirimler ve “Zamanlı hatırlatmalar” açık olmalı.':(r.res.some(x=>x.kind==='yok')?'Bugün hatırlatılacak bir şey yok; deneme bildirimi gönderildi ✓':r.res.length+' hatırlatma bu telefona gönderildi ✓')}
 catch(err){$('hNote').textContent='Sunucuya ulaşılamadı, internet bağlantısını kontrol edin.'}b.disabled=false}
async function pushSubscribe(){const perm=await Notification.requestPermission().catch(()=>'denied');if(perm!=='granted')throw new Error('izin');
 const reg=swReg||await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(VAPID_PUB.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((VAPID_PUB.length+3)%4)),c=>c.charCodeAt(0))});
 const j=sub.toJSON();await setDoc(doc(col('push'),me.uid),{sub:{endpoint:j.endpoint,keys:j.keys},prefs:myPush()?.prefs||{},unseen:0,at:Date.now(),name:myName()||''},{merge:true})}
$('pushTg').onchange=async e=>{const on=e.target.checked;e.target.disabled=true;
 try{if(on){await pushSubscribe();toast('Bildirimler açıldı 🔔')}else{const reg=swReg||await navigator.serviceWorker.ready;const sb=await reg.pushManager.getSubscription();if(sb)await sb.unsubscribe().catch(()=>{});
   await setDoc(doc(col('push'),me.uid),{sub:null,unseen:0},{merge:true});toast('Bildirimler kapatıldı')}}
 catch(err){e.target.checked=false;toast(err?.message==='izin'?'Bildirim izni verilmedi':'Bildirim açılamadı, tekrar deneyin')}
 e.target.disabled=false;drawPush()};
$('pushPrefs').addEventListener('change',e=>{const c=e.target.closest('[data-pk]');if(!c)return;setDoc(doc(col('push'),me.uid),{prefs:{[c.dataset.pk]:c.checked}},{merge:true}).catch(()=>{})});
// Eşe bildirim: kısa sürede yapılan işlemler tek bildirimde toplanır (ör. taksitler)
let pushQ=[],pushT=0;
function notifyPartner(kind,text,tag){if(!PUSH_URL||window.FBDEMO||!me||!hid||!navigator.onLine)return;pushQ.push({kind,text,tag});clearTimeout(pushT);pushT=setTimeout(pushFlush,1200)}
async function pushFlush(){const q=pushQ;pushQ=[];if(!q.length)return;const nm=first(pName(me.uid))||'Eşiniz';
 for(const id of (house?.members||[])){if(id===me.uid)continue;const pd=pushDocs[id];if(!pd?.sub)continue;const its=q.filter(x=>(pd.prefs||{})[x.kind]!==false);if(!its.length)continue;
  const unseen=(+pd.unseen||0)+its.length;
  try{await setDoc(doc(col('push'),id),{unseen:increment(its.length)},{merge:true})}catch(e){}
  const title=its.length===1?its[0].text.t:nm+' '+its.length+' işlem yaptı';const body=its.length===1?its[0].text.b:its.map(x=>x.text.t.replace(nm+' ','')).slice(0,4).join(' · ');
  try{const tok=await auth.currentUser.getIdToken();fetch(PUSH_URL,{method:'POST',headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({to:[pd.sub],title,body,badge:unseen,tag:its.length===1?its[0].tag||'':''})}).catch(()=>{})}catch(e){}}}
// Uygulama açılınca: okunmamış sayısı sıfırlanır, bildirim merkezindeki eski bildirimler kalkar
function pushSeen(){if(!me||!hid||document.visibilityState!=='visible')return;const mp=myPush();if(mp&&+mp.unseen>0)setDoc(doc(col('push'),me.uid),{unseen:0},{merge:true}).catch(()=>{});
 (swReg?.getNotifications?.()||Promise.resolve([])).then(ns=>ns.forEach(n=>n.close())).catch(()=>{});badgeSoon()}
document.addEventListener('visibilitychange',pushSeen);

/* ---------- sık kullanılanlar (H5): son 6 ayda en az 2 kez girilen kayıtlar tek dokunuşla hazır gelir ---------- */
let catTouched=false;
const favKey=t=>(t.note||'').trim().toLocaleLowerCase('tr')+'|'+t.cat;
function favList(k){const m={};
 tx.forEach(t=>{if(t.kind!==k||isFixed(t)||!(t.note||'').trim())return;const key=favKey(t),e=m[key]||(m[key]={n:0,t});e.n++;if((t.at||0)>(e.t.at||0))e.t=t});
 return Object.values(m).filter(e=>e.n>=2).sort((a,b)=>b.n-a.n||(b.t.at||0)-(a.t.at||0)).slice(0,8).map(e=>e.t)}
function drawFavs(){const L=editing?[]:favList(kind);$('favW').hidden=!L.length;if(!L.length)return;
 H('favs',L.map(t=>'<button type="button" data-fav="'+esc(t.id)+'">'+esc(CAT[t.cat]?.em||'•')+'<span>'+esc(t.note.trim())+'</span><small>'+esc(fmt(t.amount))+'</small></button>').join(''))}
$('favs').onclick=e=>{const b=e.target.closest('[data-fav]');if(!b)return;const t=tx.find(x=>x.id===b.dataset.fav);if(!t)return;
 cat=t.cat;catTouched=true;if(acc(t.acc))payAcc=t.acc;drawCats();drawPays();updInst();
 $('fNote').value=t.note.trim();if(t.qty&&t.unit){showQty(true);$('fQty').value=t.qty;$('fUnit').value=t.unit}else showQty(false);$('fAmt').value=t.amount;
 $('favs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
 const i=$('fAmt');i.focus();try{i.select()}catch(err){}};
// açıklamadan kategori öğrenme: "Migros" daha önce hep Market'e girildiyse, kategori seçilmemişse Market'e geçer
$('fNote').addEventListener('change',()=>{if(editing||catTouched)return;const n=$('fNote').value.trim().toLocaleLowerCase('tr');if(n.length<2)return;
 const c={};tx.forEach(t=>{if(t.kind===kind&&(t.note||'').trim().toLocaleLowerCase('tr')===n)c[t.cat]=(c[t.cat]||0)+1});
 const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(best&&best[0]!==cat&&CAT[best[0]]){cat=best[0];drawCats();toast('Kategori: '+CAT[cat].n+' (önceki kayıtlarınıza göre)')}});

/* ---------- yıllık görünüm (P2): seçilen yılın 12 ayı tek seferde okunur ---------- */
let yr=null;const yrCache={};
async function loadYear(y){if(yrCache[y])return yrCache[y];const ms=[...Array(12)].map((_,i)=>y+'-'+pad(i+1));
 const s=await getDocs(query(col('tx'),where('month','in',ms)));const L=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&typeof t.month==='string');
 yrCache[y]=L;setTimeout(()=>{delete yrCache[y]},60e3);return L}
async function openYear(y){yr=y;$('yrLbl').textContent=y;$('yrNext').disabled=y>=new Date().getFullYear();H('yrBody','<p class="empty">Yükleniyor…</p>');openSheet('yrSheet');
 let L;try{L=await loadYear(y)}catch(e){H('yrBody','<p class="empty">Yüklenemedi. Bağlantınızı kontrol edin.</p>');return}if(yr!==y)return;
 const nk=today().slice(0,7),ms=[...Array(12)].map((_,i)=>y+'-'+pad(i+1)),S=ms.map(k=>sums(L.filter(t=>t.month===k)));
 const act=ms.map((k,i)=>i).filter(i=>ms[i]<=nk&&(S[i].i||S[i].o));
 if(!act.length){H('yrBody','<p class="empty">'+esc(y)+' yılında kayıt yok.</p>');return}
 const ti=act.reduce((a,i)=>a+S[i].i,0),to=act.reduce((a,i)=>a+S[i].o,0),n=act.length,mx=Math.max(1,...S.map(x=>Math.max(x.i,x.o)));
 const oi=act.filter(i=>S[i].o>0&&(ms[i]!==nk||act.length<2)).sort((a,b)=>S[b].o-S[a].o);
 const by={};L.filter(t=>t.kind==='out'&&t.month<=nk).forEach(t=>by[t.cat]=(by[t.cat]||0)+t.amount);
 const cats=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 const hi=['Aylık ortalama gider <b>'+esc(fmt(Math.round(to/n)))+'</b>',
  oi.length?'En çok harcanan ay <b>'+esc(MONTHS[oi[0]]+' · '+fmt(Math.round(S[oi[0]].o)))+'</b>':'',
  oi.length>1?'En az harcanan ay <b>'+esc(MONTHS[oi[oi.length-1]]+' · '+fmt(Math.round(S[oi[oi.length-1]].o)))+'</b>':'',
  ti?(ti>=to?'Gelirden artan pay <b>%'+Math.round((ti-to)/ti*100)+'</b>':'Giderler geliri <b>'+esc(fmt(Math.round(to-ti)))+'</b> aştı'):''].filter(Boolean);
 let h='<div class="abnSum"><div><small>Gelir</small><b style="color:var(--good)">'+esc(fmt(Math.round(ti)))+'</b></div><div><small>Gider</small><b style="color:var(--out)">'+esc(fmt(Math.round(to)))+'</b></div><div><small>Net</small><b>'+esc(sfmt(Math.round(ti-to)))+'</b></div></div>';
 h+='<div class="yrHi">'+hi.map(x=>'<span>'+x+'</span>').join('')+'</div>';
 h+='<div class="card pad"><div class="faHd">Aylara göre gelir ve gider</div><div class="trend y12">'+ms.map((k,i)=>'<button type="button" class="c'+(k===nk?' cur':'')+'" data-ym="'+k+'"'+(k>nk?' disabled':'')+'><div class="pair"><i style="height:'+(S[i].i/mx*100)+'%;background:var(--good)"></i><i style="height:'+(S[i].o/mx*100)+'%;background:var(--out)"></i></div><small>'+MONTHS[i].slice(0,3)+'</small></button>').join('')+'</div>'+
  '<div class="key"><span><i style="background:var(--good)"></i>Gelir</span><span><i style="background:var(--out)"></i>Gider</span></div></div>';
 h+='<div class="card"><div class="faScroll"><table class="faT yrT"><tr><th>Ay</th><th>Gelir</th><th>Gider</th><th>Net</th></tr>'+act.map(i=>'<tr data-ym="'+ms[i]+'"><td>'+MONTHS[i]+'</td><td>'+esc(fmt(Math.round(S[i].i)))+'</td><td>'+esc(fmt(Math.round(S[i].o)))+'</td><td class="'+(S[i].i-S[i].o<0?'neg':'pos')+'">'+esc(sfmt(Math.round(S[i].i-S[i].o)))+'</td></tr>').join('')+
  '<tr class="tot"><td>Toplam</td><td>'+esc(fmt(Math.round(ti)))+'</td><td>'+esc(fmt(Math.round(to)))+'</td><td>'+esc(sfmt(Math.round(ti-to)))+'</td></tr></table></div></div>';
 if(cats.length)h+='<div class="faHd" style="margin:16px 4px 8px">Kategorilere göre yıllık gider</div><div class="card">'+cats.map(([c,v])=>'<div class="row">'+ci(c)+'<span class="mid"><b>'+esc(CAT[c]?.n||'Diğer')+'</b><small>%'+Math.round(v/to*100)+' · aylık ort. '+esc(fmt(Math.round(v/n)))+'</small></span><span class="amt">'+esc(fmt(Math.round(v)))+'</span></div>').join('')+'</div>';
 H('yrBody',h)}
$('yrBtn').onclick=()=>openYear(+month.slice(0,4));
$('yrPrev').onclick=()=>openYear(yr-1);$('yrNext').onclick=()=>openYear(yr+1);
$('yrBody').onclick=e=>{const b=e.target.closest('[data-ym]');if(b&&!b.disabled){$('yrSheet').classList.remove('on');goMonth(b.dataset.ym);go('ozet')}};

/* ---------- ortak alışveriş listesi (P5): ikiniz aynı anda düzenlersiniz; alınanlar tek dokunuşla gider kaydına döner ---------- */
let shop=[],shopDone=null;
const shopSort=()=>[...shop].sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(a.done?(b.doneAt||0)-(a.doneAt||0):(a.at||0)-(b.at||0)));
// Eşin listeye eklediği yeni ürünler: ana ekranda bildirim (× ile kapanır, bu telefonda hatırlanır)
const shopSeenK=()=>'shop-seen2-'+(me?.uid||'');
// İlk kurulumda son 3 günde eşin eklediği ürünler de bildirilir (önceden kurulum anı alınıyordu, eklenenler hiç görünmüyordu)
function shopSeen(){let v=0;try{v=+localStorage.getItem(shopSeenK())||0}catch(e){}return v||Date.now()-3*864e5}
// Üstten kayarak açılan bildirim penceresi
let tnT=0;function topNote(show){if(!show)clearTimeout(tnAuto);const el=$('shopNew');clearTimeout(tnT);
 if(show&&$('splash')){tnT=setTimeout(()=>topNote(true),500);return}
 if(show){if(el.hidden){el.hidden=false;void el.offsetWidth}el.classList.add('on')}
 else if(!el.hidden){el.classList.remove('on');tnT=setTimeout(()=>{if(!el.classList.contains('on'))el.hidden=true},450)}}
function renderShopNew(){const el=$('shopNew');if(!el)return;if(!me){topNote(false);return}
 // Alışveriş sayfası açıkken bildirim çıkmaz; ürünler zaten ekranda, görüldü sayılır
 if($('v-liste').classList.contains('on')&&document.visibilityState==='visible'){try{localStorage.setItem(shopSeenK(),String(Math.max(Date.now(),...shop.map(x=>+x.at||0))))}catch(e){}tnSig='';topNote(false);return}
 const seen=shopSeen();
 const nw=shop.filter(x=>!x.done&&x.by&&x.by!==me.uid&&(+x.at||0)>seen).sort((a,b)=>(a.at||0)-(b.at||0));
 if(!nw.length){tnSig='';topNote(false);return}const ppl=[...new Set(nw.map(x=>x.by))].map(who).join(' ve ');
 $('shopNewT').textContent=ppl+' listeye '+nw.length+' ürün ekledi';
 $('shopNewL').textContent=nw.slice(0,4).map(x=>x.name).join(', ')+(nw.length>4?' +'+(nw.length-4):'');
 // iOS bildirimi gibi: açılır, 8 sn sonra kendiliğinden kapanır; uygulamaya her dönüşte ya da yeni ürün eklenince yeniden açılır (× veya listeyi açınca tamamen biter)
 const sig=nw.map(x=>x.id).join();if(sig===tnSig)return;tnSig=sig;topNote(true);clearTimeout(tnAuto);tnAuto=setTimeout(()=>topNote(false),8000)}
let tnSig='',tnAuto=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){tnSig='';renderShopNew()}});
// yukarı kaydırarak da kapatılır
{let y0=null;const el=$('shopNew');el.addEventListener('touchstart',e=>{y0=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchmove',e=>{if(y0==null)return;const dy=Math.min(0,e.touches[0].clientY-y0);el.style.transition='none';el.style.transform='translateY('+dy+'px)'},{passive:true});
 el.addEventListener('touchend',e=>{if(y0==null)return;const dy=(e.changedTouches[0].clientY-y0);y0=null;el.style.transition='';el.style.transform='';if(dy<-40)topNote(false)})}
const shopMarkSeen=()=>{const mx=Math.max(Date.now(),...shop.map(x=>+x.at||0));try{localStorage.setItem(shopSeenK(),String(mx))}catch(e){}renderShopNew()};
$('shopNewX').onclick=shopMarkSeen;
$('shopNewGo').onclick=()=>{shopMarkSeen();closeSheets();go('liste')};
function renderShop(){renderShopNew();const open=shop.filter(x=>!x.done),got=shop.filter(x=>x.done);
 $('shopCnt').textContent=shop.length?open.length+' alınacak'+(got.length?' · '+got.length+' alındı':''):'';
 {const n=$('navShop');n.hidden=!open.length;n.textContent=open.length>99?'99+':open.length}
 if(view!=='liste')return;
 H('shopList',shop.length?shopSort().map(x=>'<div class="shR'+(x.done?' done':'')+'"><button type="button" class="shChk" data-shchk="'+esc(x.id)+'" aria-label="'+(x.done?'Alınmadı yap':'Alındı')+'">'+(x.done?'✓':'')+'</button><span class="mid"><b>'+esc(x.name)+'</b><small><span class="dot" style="background:'+pCol(x.by)+'"></span>'+esc(who(x.by))+(x.done&&x.doneBy?' · aldı: '+esc(who(x.doneBy)):'')+'</small></span><button type="button" class="shDel" data-shdel="'+esc(x.id)+'" aria-label="Sil">×</button></div>').join(''):'<p class="empty">Liste boş. Yukarıdan ürün ekleyin.</p>');
 $('shopFin').hidden=!got.length;$('shopClr').hidden=!got.length;$('shopFin').textContent='Alınanları gider olarak kaydet ('+got.length+')'}
$('shopForm').onsubmit=e=>{e.preventDefault();const v=$('shopIn').value.trim();if(!v)return;
 const b=writeBatch(fs);{const ns=v.split(/[,\n]+/).map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,20);ns.forEach(n=>b.set(doc(col('list')),{name:n,done:false,by:me.uid,at:Date.now()}));commit(b);
  if(ns.length)notifyPartner('list',{t:(first(pName(me.uid))||'Eşiniz')+' alışveriş listesine ekledi',b:ns.join(', ')},'list')}$('shopIn').value='';$('shopIn').focus()};
$('shopList').onclick=e=>{const c=e.target.closest('[data-shchk]'),d=e.target.closest('[data-shdel]');
 if(c){const x=shop.find(y=>y.id===c.dataset.shchk);if(!x)return;const b=writeBatch(fs);b.update(doc(col('list'),x.id),x.done?{done:false,doneBy:null,doneAt:null}:{done:true,doneBy:me.uid,doneAt:Date.now()});commit(b)}
 if(d){const x=shop.find(y=>y.id===d.dataset.shdel);if(!x)return;const {id,...body}=x;const b=writeBatch(fs);b.delete(doc(col('list'),id));commit(b);
  toast(x.name+' listeden silindi',()=>{const b2=writeBatch(fs);b2.set(doc(col('list'),id),body);commit(b2)})}};
$('shopFin').onclick=()=>{const got=shop.filter(x=>x.done);if(!got.length)return;shopDone=got.map(x=>x.id);
 openTx(null,{kind:'out',cat:'market',shop:true,note:got.map(x=>x.name).join(', ').slice(0,80)})};
$('shopClr').onclick=()=>{const got=shop.filter(x=>x.done);if(!got.length)return;const b=writeBatch(fs);got.forEach(x=>b.delete(doc(col('list'),x.id)));commit(b);toast(got.length+' alınan ürün listeden kaldırıldı')};

/* ---------- birikim hedefleri ---------- */
function goalCalc(g){const left=Math.max(0,(g.target||0)-(g.saved||0));let per=null,ml=null;
 if(g.by&&left>0){const [y,m]=g.by.split('-').map(Number);const n=new Date();ml=(y-n.getFullYear())*12+(m-1-n.getMonth())+1;per=ml>0?Math.ceil(left/ml):left}
 return{left,per,ml,pct:g.target?Math.min(100,Math.round((g.saved||0)/g.target*100)):0}}
function renderGoals(){
 {const sv=goals.reduce((a,g)=>a+(g.saved||0),0),tg=goals.reduce((a,g)=>a+(g.target||0),0),pc=tg?Math.min(100,Math.round(sv/tg*100)):0;
  $('gSaved').textContent=fmt(sv);$('gBar').style.width=pc+'%';$('gPct').textContent=goals.length?'%'+pc+' tamamlandı · '+goals.length+' hedef':'Henüz hedef yok';$('gTgt').textContent=tg?'Hedef '+fmt(tg):''}
 H('goalList',goals.length?goals.map(g=>{const c=goalCalc(g);
  return '<div class="swW"><div class="goal swR"><span class="ci em" style="background:color-mix(in srgb,var(--good) 14%,transparent)">'+esc(g.em||'🎯')+'</span><button class="billMid" data-gedit="'+esc(g.id)+'"><span class="mid"><b>'+esc(g.name)+'</b><small>'+esc(fmt(g.saved||0))+' / '+esc(fmt(g.target||0))+' · %'+c.pct+'</small>'+
   '<small>'+(c.left<=0?'Hedefe ulaşıldı 🎉':c.per?'Ayda '+esc(fmt(c.per))+' biriktirmelisiniz ('+esc(c.ml)+' ay)':'Kalan '+esc(fmt(c.left)))+'</small><div class="track"><i style="width:'+c.pct+'%;background:var(--good)"></i></div></span></button>'+
   '<span class="gb"><button class="payBtn" data-gmove="'+esc(g.id)+'">Para ekle</button></span></div><button type="button" class="swAct" data-swedit="goal:'+esc(g.id)+'" tabindex="-1" aria-label="Düzenle"><b>✏️</b>Düzenle</button></div>'}).join(''):'<p class="empty">Tatil, araba, acil durum fonu gibi hedefler ekleyin.</p>')}
let editGoal=null,gEm='🎯';
const GEMS=['🎯','🏖️','✈️','🚗','🏠','💍','🎓','👶','💻','📱','🛋️','🩺','🛟','🎁','🎉','💰'];
function drawGoalForm(){H('gPrev','<span class="ci em" style="background:color-mix(in srgb,var(--good) 14%,transparent)">'+esc(gEm)+'</span>');
 H('gEm',GEMS.map(x=>'<button type="button" data-gem="'+x+'" class="'+(x===gEm?'on':'')+'">'+x+'</button>').join(''))}
function openGoal(g){editGoal=g||null;$('goalTitle').textContent=g?'Hedefi düzenle':'Yeni birikim hedefi';$('gDel').hidden=!g;
 $('gName').value=g?.name||'';$('gTarget').value=g?.target||'';$('gDate').value=g?.by||'';gEm=g?.em||'🎯';drawGoalForm();openSheet('goalSheet')}
$('addGoal').onclick=()=>openGoal();
$('gEm').onclick=e=>{const b=e.target.closest('[data-gem]');if(b){gEm=b.dataset.gem;drawGoalForm()}};
$('goalForm').onsubmit=e=>{e.preventDefault();const name=$('gName').value.trim().slice(0,30),target=num($('gTarget').value);if(!name||!target){toast(!name?'Hedefe bir ad verin':'Hedef tutarı girin');return}
 const f={name,target,em:gEm,by:$('gDate').value||null};const b=writeBatch(fs);
 if(editGoal)b.update(doc(col('goals'),editGoal.id),f);else b.set(doc(col('goals')),{...f,saved:0,at:Date.now(),by_user:me.uid});
 commit(b);$('goalSheet').classList.remove('on');toast(editGoal?'Hedef güncellendi':'Hedef eklendi')};
let gDelArm=false;
$('gDel').onclick=()=>{const g=editGoal;if(!g)return;
 if(!gDelArm){gDelArm=true;$('gDel').textContent=(g.saved>0?'Biriken '+fmt(g.saved)+' hesaba iade edilecek. ':'')+'Emin misiniz?';setTimeout(()=>{gDelArm=false;$('gDel').textContent='Hedefi sil'},3500);return}
 gDelArm=false;$('gDel').textContent='Hedefi sil';const b=writeBatch(fs);
 if(g.saved>0){const ca=accts.find(a=>a.type!=='card');if(ca){const t={kind:'goal',amount:-g.saved,acc:ca.id,accs:[ca.id],goal:g.id,date:today(),month:today().slice(0,7),note:g.name,by:me.uid,at:Date.now()};b.set(doc(col('tx')),t);applyEff(b,null,t);logIt(b,'add',t)}}
 b.delete(doc(col('goals'),g.id));commit(b);$('goalSheet').classList.remove('on');toast('Hedef silindi')};
let gmGoal=null,gmDir=1,gmAcc=null;
function drawGm(){document.querySelectorAll('#gmSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.gm===gmDir));
 $('gmLbl').textContent=gmDir>0?'Hangi hesaptan':'Hangi hesaba';payGrid('gmAcc',gmAcc,a=>a.type!=='card');
 const c=goalCalc(gmGoal);$('gmNote').textContent=gmDir>0?(c.per?'Bu hedef için ayda '+fmt(c.per)+' öneriliyor.':'Kalan '+fmt(c.left)+'.'):'Hedefte '+fmt(gmGoal.saved||0)+' var.'}
document.addEventListener('click',e=>{const m=e.target.closest('[data-gmove]');if(m){gmGoal=goals.find(g=>g.id===m.dataset.gmove);if(!gmGoal)return;gmDir=1;gmAcc=accts.find(a=>a.type!=='card')?.id||null;$('gmTitle').textContent=(gmGoal.em||'🎯')+' '+gmGoal.name;$('gmAmt').value='';drawGm();openSheet('goalMove')}
 const g=e.target.closest('[data-gedit]');if(g)swPeek(g)});
$('gmSeg').onclick=e=>{const b=e.target.closest('[data-gm]');if(b){gmDir=+b.dataset.gm;drawGm()}};
$('gmAcc').onclick=e=>{const b=e.target.closest('[data-p]');if(b){gmAcc=b.dataset.p;drawGm()}};
$('gmForm').onsubmit=e=>{e.preventDefault();const g=gmGoal;let amount=num($('gmAmt').value);if(!g||!amount||!gmAcc)return;
 if(gmDir<0&&amount>(g.saved||0)){toast('Hedefte '+fmt(g.saved||0)+' var');return}
 const t={kind:'goal',amount:gmDir*amount,acc:gmAcc,accs:[gmAcc],goal:g.id,date:today(),month:today().slice(0,7),note:g.name,by:me.uid,at:Date.now()};
 const b=writeBatch(fs);b.set(doc(col('tx')),t);applyEff(b,null,t);b.update(doc(col('goals'),g.id),{saved:increment(gmDir*amount)});logIt(b,'add',t);commit(b);
 $('goalMove').classList.remove('on');const c=goalCalc({...g,saved:(g.saved||0)+gmDir*amount});toast(gmDir>0?(c.left<=0?'Tebrikler, hedefe ulaştınız!':fmt(amount)+' hedefe eklendi · %'+c.pct):fmt(amount)+' hedeften çekildi')};

/* ---------- hesap ayrıntısı ---------- */
let avId=null,avTx=[];
document.addEventListener('click',e=>{const b=e.target.closest('[data-acc]');if(b)openAccView(b.dataset.acc)});
function openAccView(id){avId=id;avTx=[];renderAccView();openSheet('accView');
 unsubAv&&unsubAv();unsubAv=onSnapshot(query(col('tx'),where('accs','array-contains',id),limit(400)),s=>{avTx=s.docs.map(d=>({id:d.id,...d.data()}));renderAccView()},()=>{})}
function closeAccView(){avId=null;unsubAv&&unsubAv();unsubAv=null}
function renderAccView(){
 const a=acc(avId);if(!a){H('avCard','');H('avList','');return}
 $('avTitle').textContent=a.name;H('avCard',plastic(a));H('avStmt',a.type==='card'?stmtHtml(a,avTx):'');
 H('avBtns',(a.type==='card'?'<button class="go half" id="avPay" type="button">Kart borcu öde</button>':'<button class="go half" id="avInc" type="button" style="background:var(--good)">Gelir ekle</button>')+'<button class="go alt half" id="avEdit" type="button">Düzenle</button>');
 const list=[...avTx].sort((x,y)=>(y.at||0)-(x.at||0)||y.date.localeCompare(x.date));
 if(!list.length){H('avList','<div class="card"><p class="empty">Bu hesapta henüz hareket yok.</p></div>');return}
 let h='',last='';list.forEach(t=>{const k=t.at?dayKey(t.at):t.date;if(k!==last){last=k;h+='<div class="day"><span>'+esc(dayLbl(k))+'</span></div>'}h+=txRow(t,{acc:avId})});
 H('avList','<div class="card">'+h+'</div>')}
$('avBtns').addEventListener('click',e=>{const a=acc(avId);if(!a)return;
 if(e.target.id==='avPay')openXfer(a);if(e.target.id==='avEdit')openAcc(a);
 if(e.target.id==='avInc'){openTx(null,{kind:'in',acc:a.id})}});

/* hesap ekle / düzenle */
let editAcc=null,accType='card';
function setAccType(t){if(accType!==t&&(acSkin==='mor'||acSkin==='yesil'))acSkin=t==='card'?'mor':'yesil';accType=t;if($('acSkins').childElementCount)drawSkins();document.querySelectorAll('#accTypeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$('acCardF').hidden=t!=='card';$('acCashF').hidden=t==='card'}
$('accTypeSeg').onclick=e=>{const b=e.target.closest('[data-t]');if(b&&!editAcc)setAccType(b.dataset.t)};
function openAcc(a){editAcc=a||null;$('accTitle').textContent=a?'Hesabı düzenle':'Hesap ekle';$('acDel').hidden=!a;
 setAccType(a?a.type:'card');acSkin=a?.skin||((a?a.type:'card')==='card'?'mor':'yesil');drawSkins();$('acName').value=a?.name||'';$('acLimit').value=a?.limit||'';$('acDebt').value=a?(a.debt||0):'';$('acDue').value=a?.due||'';$('acCut').value=a?.cut||'';$('acBal').value=a?(a.balance||0):'';
 $('acNote').hidden=!a;openSheet('accSheet')}
$('addAcc').onclick=()=>openAcc();
$('accForm').onsubmit=e=>{e.preventDefault();const name=$('acName').value.trim().slice(0,30);if(!name)return;
 const b=writeBatch(fs);const isCard=accType==='card';
 const ref=editAcc?doc(col('accounts'),editAcc.id):doc(col('accounts'));
 const fields=isCard?{name,skin:acSkin,limit:num($('acLimit').value),cut:Math.min(31,parseInt($('acCut').value)||0)||null,due:Math.min(31,parseInt($('acDue').value)||0)||null}:{name,skin:acSkin};
 if(editAcc)b.update(ref,fields);else b.set(ref,{type:accType,...fields,order:accts.length+1,...(isCard?{debt:0}:{balance:0})});
 const target=isCard?num($('acDebt').value):snum($('acBal').value);const cur=editAcc?(isCard?editAcc.debt||0:editAcc.balance||0):0;
 const diff=Math.round((target-cur)*100)/100;
 if(diff){const t={kind:'adj',amount:diff,acc:ref.id,accs:[ref.id],date:today(),month:today().slice(0,7),note:editAcc?'Bakiye düzeltme':'Açılış bakiyesi',by:me.uid,at:Date.now()};
  b.set(doc(col('tx')),t);b.update(ref,{[isCard?'debt':'balance']:increment(diff)});
  if(!editAcc)accts.push({id:ref.id,type:accType,name});logIt(b,editAcc?'edit':'add',t,' → '+(isCard?'borç ':'bakiye ')+fmt(target))}
 commit(b);$('accSheet').classList.remove('on');toast(editAcc?'Hesap güncellendi':'Hesap eklendi')};
let delArm=false;
$('acDel').onclick=()=>{if(!editAcc)return;if(!delArm){delArm=true;$('acDel').textContent='Emin misiniz? Tekrar dokunun';setTimeout(()=>{delArm=false;$('acDel').textContent='Hesabı kaldır'},3000);return}
 const b=writeBatch(fs);b.delete(doc(col('accounts'),editAcc.id));commit(b);delArm=false;$('acDel').textContent='Hesabı kaldır';closeSheets();toast('Hesap kaldırıldı')};

/* kart borcu ödeme */
let xfTo=null,xfFrom=null;
function payGrid(el,sel,filterFn){const list=accts.filter(filterFn||(()=>true));
 setH($(el),list.length?list.map(a=>'<button type="button" data-p="'+esc(a.id)+'" class="'+(a.id===sel?'on':'')+'"><b>'+esc(a.name)+'</b><small>'+(a.type==='card'?(a.limit?'Limit '+esc(fmt(avail(a))):'Borç '+esc(fmt(a.debt||0))):'Bakiye '+esc(fmt(a.balance||0)))+'</small></button>').join(''):'<p class="note" style="grid-column:1/-1;margin:0">Önce Hesaplar\'dan bir hesap ekleyin.</p>')}
function openXfer(a){xfTo=a.id;const cash=accts.filter(x=>x.type!=='card');xfFrom=cash[0]?.id||null;$('xfTitle').textContent=a.name+' borcu öde';$('xfAmt').value=a.debt>0?a.debt:'';
 payGrid('xfFrom',xfFrom,x=>x.type!=='card');openSheet('xferSheet')}
$('xfFrom').onclick=e=>{const b=e.target.closest('[data-p]');if(b){xfFrom=b.dataset.p;payGrid('xfFrom',xfFrom,x=>x.type!=='card')}};
$('xferForm').onsubmit=e=>{e.preventDefault();const amount=num($('xfAmt').value);if(!amount||!xfFrom||!xfTo)return;
 const t={kind:'xfer',amount,acc:xfFrom,to:xfTo,accs:[xfFrom,xfTo],cat:'xfer',date:today(),month:today().slice(0,7),note:'Kart borcu ödemesi',by:me.uid,at:Date.now()};
 const b=writeBatch(fs);b.set(doc(col('tx')),t);applyEff(b,null,t);logIt(b,'add',t);commit(b);
 $('xferSheet').classList.remove('on');toast('Kart ödemesi kaydedildi: '+fmt(amount))};

/* ---------- admin paneli ---------- */
const admins=()=>Array.isArray(house?.admins)&&house.admins.length?house.admins:(house?.members||[]).slice(0,1);
const isAdmin=()=>!!(me&&admins().includes(me.uid));
/* taslak: admin değişiklikleri "Kaydet"e basılana kadar burada bekler */
let D=null,limDirty=false;
const dCats=()=>D?.cats||ALLCATS,dAdmins=()=>D?.admins||admins(),dTheme=()=>TD||myTheme||house?.theme||{};
function touch(){if(!D)D={cats:JSON.parse(JSON.stringify(ALLCATS)),admins:[...admins()]};updBar()}
function updBar(){const dirty=!!TD||PN!==null||PA!==null||(isAdmin()&&(!!D||limDirty));$('admSave').disabled=!dirty;$('admUndo').hidden=!dirty;$('saveBar').classList.toggle('dirty',dirty);
 $('saveTxt').textContent='Kaydedilmemiş değişiklikler var';$('saveBar').hidden=!dirty}
$('v-ayarlar').addEventListener('input',e=>{if(e.target.id==='pfNameE'){PN=e.target.value;$('pfName').textContent=PN||'—';H('pfAv',avInner(me.uid,PN));updBar();return}if(e.target.closest('#adm-genel')&&e.target.matches('input')&&e.target.id!=='kEmC'){limDirty=true;updBar()}});
$('admUndo').onclick=()=>{D=null;TD=null;PN=null;PA=null;limDirty=false;applyTheme();renderLimits();renderSettings();updBar();toast('Değişiklikler geri alındı')};
$('admSave').onclick=()=>{
 if(TD){myTheme=TD;TD=null;try{localStorage.setItem(themeKey(),JSON.stringify(myTheme))}catch(e){}setDoc(doc(fs,'users',me.uid),{theme:myTheme},{merge:true}).catch(fail)}
 if(PA!==null){const v=PA.t==='none'?null:PA;PA=null;house.memberAv={...(house.memberAv||{}),[me.uid]:v};updateDoc(hRef(),new FieldPath('memberAv',me.uid),v).catch(fail)}
 if(PN!==null){const n=PN.trim().replace(/\s+/g,' ').slice(0,40);PN=null;
  if(n&&n!==myName()){me.displayName=n;house.memberNames[me.uid]=n;try{updateProfile(auth.currentUser,{displayName:n}).catch(()=>{})}catch(e){}
   setDoc(doc(fs,'users',me.uid),{name:n},{merge:true}).catch(fail);updateDoc(hRef(),new FieldPath('memberNames',me.uid),n).catch(fail)}}
 if(!isAdmin()||(!D&&!limDirty)){applyTheme();render();renderSettings();updBar();toast('Kaydedildi');return}
 const up={};
 if(D){up.cats=D.cats;up.admins=D.admins}
 if(limDirty){const catLimits={};document.querySelectorAll('[data-lim]').forEach(i=>{const v=num(i.value);if(v)catLimits[i.dataset.lim]=v});
  up.name=$('hNameE').value.trim().slice(0,30)||'Ailemizin bütçesi';up.limit=num($('limTotal').value);up.catLimits=catLimits}
 Object.assign(house,up);rebuildCats(house);D=null;limDirty=false;applyTheme();render();renderLimits();renderSettings();updBar();
 updateDoc(hRef(),up).catch(fail);toast('Ayarlar kaydedildi')};
let admTab='genel',katKind='out';
function drawAvPick(){const cur=avOf(me.uid);
 document.querySelectorAll('#avSex button').forEach(b=>b.classList.toggle('on',b.dataset.sx===avSex));
 H('avGrid',Array.from({length:AV_SETS[avSex]},(_,i)=>avSex+(i+1)).map(k=>'<button type="button" data-av="'+k+'" class="'+(cur?.t==='av'&&cur.k===k?'on':'')+'" aria-label="Avatar '+k+'"><img src="'+avUrl(k)+'" alt="" loading="lazy"></button>').join(''));
 $('avDel').hidden=!cur||cur.t==='none'}
function setPA(v){PA=v;H('pfAv',avInner(me.uid,PN??myName()));$('pfAv').classList.toggle('pic',['img','av'].includes(v.t));drawAvPick();updBar()}
$('avSex').onclick=e=>{const b=e.target.closest('[data-sx]');if(b){avSex=b.dataset.sx;drawAvPick()}};
$('avGrid').onclick=e=>{const b=e.target.closest('[data-av]');if(b&&avOk(b.dataset.av))setPA({t:'av',k:b.dataset.av})};
$('avDel').onclick=()=>setPA({t:'none'});
$('avFile').onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{const url=URL.createObjectURL(f);const img=new Image();img.decoding='async';
  await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});
  const S=192,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  const m=Math.min(img.naturalWidth,img.naturalHeight);x.drawImage(img,(img.naturalWidth-m)/2,(img.naturalHeight-m)/2,m,m,0,0,S,S);URL.revokeObjectURL(url);
  setPA({t:'img',d:c.toDataURL('image/jpeg',.82)})}catch(err){toast('Bu fotoğraf açılamadı, başka bir fotoğraf deneyin')}};
function setAdmTab(t){admTab=t;document.querySelectorAll('#admTabs .chip').forEach(x=>x.classList.toggle('on',x.dataset.at===t));document.querySelectorAll('.admP').forEach(p=>p.hidden=p.id!=='adm-'+t)}
document.querySelector('.hello').addEventListener('click',()=>setAdmTab('profil'));document.querySelector('.gear').addEventListener('click',()=>{if(admTab==='profil')setAdmTab('genel')});
$('admTabs').onclick=e=>{const b=e.target.closest('[data-at]');if(!b)return;admTab=b.dataset.at;
 document.querySelectorAll('#admTabs .chip').forEach(x=>x.classList.toggle('on',x===b));
 document.querySelectorAll('.admP').forEach(p=>p.hidden=p.id!=='adm-'+admTab)};
function lockUI(){updBar();const a=isAdmin();$('rstW').hidden=!a;$('admRO').hidden=a;document.querySelectorAll('#v-ayarlar .aOnly,#limCats input').forEach(x=>x.disabled=!a)}
function renderLimits(){
 if(!house)return;$('limTotal').value=house.limit||'';$('hNameE').value=house.name||'';
 H('limCats',CATS_OUT.map(c=>'<div class="limRow">'+ci(c.id)+'<span class="mid">'+esc(c.n)+'</span><input class="inp" type="number" inputmode="decimal" min="0" data-lim="'+esc(c.id)+'" placeholder="Limit yok" value="'+esc(house.catLimits[c.id]||'')+'"></div>').join(''));lockUI()}
// Üyelerin çevrimiçi durumu: uygulama açıkken dakikada bir presence/{uid} güncellenir (ücretsiz planda günde ~1.500 yazma sınırının çok altında)
let pres={},presT=0;
const presOn=id=>{if(id===me?.uid)return document.visibilityState==='visible';const p=pres[id];return !!(p&&p.on&&Date.now()-(+p.at||0)<150000)};
function seenTxt(at){if(!at)return 'Henüz uygulamayı açmadı';const m=Math.floor((Date.now()-at)/60000);if(m<1)return 'Az önce görüldü';if(m<60)return m+' dk önce görüldü';
 const d=new Date(at),t=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),day=x=>new Date(x).toDateString(),now=Date.now();
 if(day(at)===day(now))return 'Bugün '+t+' görüldü';if(day(at)===day(now-864e5))return 'Dün '+t+' görüldü';return 'Son görülme '+d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3)+' '+t}
// Durum bilgisi henüz gelmediyse (ör. eşin telefonu eski sürümde) son işlem kaydının zamanı kullanılır
const lastSeen=id=>Math.max(+pres[id]?.at||0,...logs.filter(l=>l.by===id).slice(0,1).map(l=>+l.at||0));
function presBeat(on){if(!me||!hid)return;setDoc(doc(col('presence'),me.uid),{at:Date.now(),on}).catch(()=>{})}
function presStart(){clearInterval(presT);presBeat(document.visibilityState==='visible');presT=setInterval(()=>{if(document.visibilityState==='visible'){presBeat(true);if(view==='ayarlar')renderMembers()}},60000)}
document.addEventListener('visibilitychange',()=>{if(me&&hid)presBeat(document.visibilityState==='visible')});
addEventListener('pagehide',()=>{if(me&&hid)presBeat(false)});
function renderMembers(){if(!house||!me)return;const ad=dAdmins();
 H('members',(house.members||[]).map(id=>{const on=presOn(id);return '<div class="memb">'+avHtml(id,'sm')+'<span class="mid"><b>'+esc(pName(id))+(id===me.uid?' (siz)':'')+'</b><small>'+(ad.includes(id)?'Admin':'Üye')+' · '+(on?'<span class="onl">Çevrimiçi</span>':esc(seenTxt(lastSeen(id))))+'</small></span>'+
  (isAdmin()&&id!==me.uid?'<button class="roleBtn'+(ad.includes(id)?' on':'')+'" data-role="'+esc(id)+'">'+(ad.includes(id)?'Admin':'Admin yap')+'</button>':'')+'</div>'}).join(''))}
function renderSettings(){
 renderMembers();
 $('inviteCode').textContent=hid;bkShow();$('acct').textContent=me.email||'';
 const nm=PN??myName();H('pfAv',avInner(me.uid,nm));$('pfAv').classList.toggle('pic',['img','av'].includes(avOf(me.uid)?.t));drawAvPick();$('pfAv').style.background=pCol(me.uid);$('pfName').textContent=nm||'—';$('pfMail').textContent=me.email||'';
 $('pfRole').textContent=isAdmin()?'Admin':'Üye';if(document.activeElement!==$('pfNameE'))$('pfNameE').value=nm;
 renderKats();renderTheme();lockUI()}
$('members').onclick=e=>{const b=e.target.closest('[data-role]');if(!b||!isAdmin())return;const id=b.dataset.role;
 let ad=[...dAdmins()];ad=ad.includes(id)?ad.filter(x=>x!==id):[...ad,id];if(!ad.length)return;
 touch();D.admins=ad;renderSettings()};
$('copyInvite').onclick=async()=>{const link=location.origin+location.pathname+'#katil-'+hid;
 try{await navigator.clipboard.writeText(link);toast('Davet bağlantısı kopyalandı')}catch(e){toast('Kopyalanamadı. Kodu basılı tutup kopyalayın.')}};
/* kategoriler */
$('katSeg').onclick=e=>{const b=e.target.closest('[data-kk]');if(!b)return;katKind=b.dataset.kk;document.querySelectorAll('#katSeg button').forEach(x=>x.classList.toggle('on',x===b));renderKats()};
function renderKats(){
 const list=dCats().filter(c=>c.kind===katKind),a=isAdmin();
 H('katList',list.map((c,i)=>'<div class="katRow'+(c.hidden?' hid':'')+'">'+ci(c.id)+'<span class="mid"><b>'+esc(c.n)+'</b><small>'+(c.hidden?'Gizli':c.qty?'Adet × fiyat açık':'Görünür')+'</small></span>'+
  (a?'<button class="mv" data-mv="'+esc(c.id)+'" data-d="-1" '+(i?'':'disabled')+' aria-label="Yukarı">↑</button><button class="mv" data-mv="'+esc(c.id)+'" data-d="1" '+(i<list.length-1?'':'disabled')+' aria-label="Aşağı">↓</button><button class="edB" data-ked="'+esc(c.id)+'" aria-label="Düzenle"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>':'')+'</div>').join(''))}
function saveCats(next,msg){touch();D.cats=next;renderKats();if(msg)toast(msg+' · kaydetmeyi unutmayın')}
$('katList').onclick=e=>{if(!isAdmin())return;
 const m=e.target.closest('[data-mv]');if(m){const all=[...dCats()];const same=all.filter(c=>c.kind===katKind);const i=same.findIndex(c=>c.id===m.dataset.mv),j=i+(+m.dataset.d);
  if(j<0||j>=same.length)return;[same[i],same[j]]=[same[j],same[i]];const other=all.filter(c=>c.kind!==katKind);saveCats(katKind==='out'?[...same,...other]:[...other,...same]);return}
 const ed=e.target.closest('[data-ked]');if(ed)openKat(dCats().find(c=>c.id===ed.dataset.ked))};
let editKat=null,kCol=SWATCH[0],kIc='diger',kEm='';
function drawKatForm(){
 H('katPrev',kEm?'<span class="ci em" style="background:color-mix(in srgb,'+kCol+' 16%,transparent)">'+esc(kEm)+'</span>':'<span class="ci" style="background:color-mix(in srgb,'+kCol+' 14%,transparent);color:'+kCol+'">'+svg(IC[kIc]||IC.diger)+'</span>');
 H('kEm',EMOJIS.map(x=>'<button type="button" data-em="'+x+'" class="'+(x===kEm?'on':'')+'">'+x+'</button>').join(''));
 $('kEmC').value=kEm&&!EMOJIS.includes(kEm)?kEm:'';
 H('kSw',SWATCH.map(c=>'<button type="button" data-sw="'+c+'" class="'+(c===kCol?'on':'')+'" style="background:'+c+'" aria-label="Renk '+c+'"></button>').join(''));
 const icons=Object.keys(IC).filter(k=>!['xfer','adj','card','cash','digergelir'].includes(k));
 H('kIc',icons.map(k=>'<button type="button" data-ic="'+k+'" class="'+(!kEm&&k===kIc?'on':'')+'" style="color:'+kCol+'">'+svg(IC[k])+'</button>').join(''));
 document.querySelectorAll('#kTypeSeg button').forEach(b=>b.classList.toggle('on',(b.dataset.ty==='em')===!!kEm));$('kEmW').hidden=!kEm;$('kIcW').hidden=!!kEm}
function openKat(c){editKat=c||null;$('katTitle').textContent=c?'Kategoriyi düzenle':'Yeni '+(katKind==='in'?'gelir':'gider')+' kategorisi';
 $('kName').value=c?.n||'';kCol=c?.c||SWATCH[(dCats().length)%SWATCH.length];kIc=c?.ic||c?.id||'diger';if(!IC[kIc])kIc='diger';kEm=c?(c.em||''):'📌';
 $('kQty').checked=!!c?.qty;$('kHide').checked=!!c?.hidden;$('kQtyW').hidden=(c?c.kind:katKind)==='in';drawKatForm();openSheet('katSheet')}
$('katAdd').onclick=()=>{if(isAdmin())openKat()};
$('kSw').onclick=e=>{const b=e.target.closest('[data-sw]');if(b){kCol=b.dataset.sw;drawKatForm()}};
$('kIc').onclick=e=>{const b=e.target.closest('[data-ic]');if(b){kIc=b.dataset.ic;kEm='';drawKatForm()}};
$('kEm').onclick=e=>{const b=e.target.closest('[data-em]');if(b){kEm=b.dataset.em;drawKatForm()}};
$('kEmC').oninput=e=>{const v=[...e.target.value.trim()].slice(0,2).join('');if(v){kEm=v;const p=$('katPrev');p._h=null;p.innerHTML='<span class="ci em" style="background:color-mix(in srgb,'+kCol+' 16%,transparent)">'+esc(kEm)+'</span>'}};
$('kTypeSeg').onclick=e=>{const b=e.target.closest('[data-ty]');if(!b)return;if(b.dataset.ty==='em'){if(!kEm)kEm=EMOJIS[0]}else kEm='';drawKatForm()};
$('katForm').onsubmit=e=>{e.preventDefault();const n=$('kName').value.trim().slice(0,24);if(!n)return;
 const base={n,c:kCol,ic:kIc,em:kEm||null,qty:$('kQty').checked,hidden:$('kHide').checked};
 let next;if(editKat)next=dCats().map(c=>c.id===editKat.id?{...c,...base}:c);
 else{const id='k'+Date.now().toString(36);next=[...dCats(),{id,kind:katKind,...base}]}
 if(next.filter(c=>c.kind==='out'&&!c.hidden).length===0||next.filter(c=>c.kind==='in'&&!c.hidden).length===0){toast('En az bir görünür gider ve gelir kategorisi kalmalı');return}
 $('katSheet').classList.remove('on');saveCats(next,editKat?'Kategori güncellendi':'Kategori eklendi')};

/* tema */
const ACCENTS=['#c8371e','#f26a0f','#e8590c','#2f7d4f','#0e9f9b','#0f8a8a','#3b5bdb','#7a4bc2','#c2255c','#44403c'];
const CARDS=['#16140f','#e8590c','#0b4f5a','#1f2a44','#14432d','#3a1810','#2d1f45','#3c3a36'];
const PRESET={teal:{accent:'#0e9f9b',card:'#0b4f5a'},orange:{accent:'#f26a0f',card:'#e8590c'}},DEF={accent:'#c8371e',card:'#16140f'};
function applyTheme(){const t=dTheme();const r=document.documentElement;const pr=PRESET[t.mode];
 if(t.mode==='light'||t.mode==='dark'||pr)r.dataset.theme=t.mode;else if(r.dataset.theme)delete r.dataset.theme;
 const ac=t.accent&&!(pr&&t.accent===DEF.accent)?t.accent:(pr?pr.accent:DEF.accent);r.style.setProperty('--acc',ac);
 if(t.card&&!(pr&&t.card===DEF.card))r.style.setProperty('--card',t.card);else r.style.removeProperty('--card');
 {const c={orange:'#ffc996',teal:'#d9f1f0',dark:'#121110',light:'#f4f2ef'}[t.mode];document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=c||(m.media.includes('dark')?'#121110':'#f4f2ef'))}
 spSave({m:t.mode||'auto',a:ac!==DEF.accent||pr?ac:'',c:t.card&&!(pr&&t.card===DEF.card)?t.card:''})}
function renderTheme(){const t=dTheme();const a=true;
 document.querySelectorAll('#modeSeg button').forEach(b=>{b.classList.toggle('on',b.dataset.md===(t.mode||'auto'));b.disabled=!a});
 H('accSw',ACCENTS.map(c=>'<button type="button" data-ac="'+c+'" class="'+(c===(t.accent||'#c8371e')?'on':'')+'" style="background:'+c+'" '+(a?'':'disabled')+' aria-label="Vurgu '+c+'"></button>').join(''));
 H('cardSw',CARDS.map(c=>'<button type="button" data-cd="'+c+'" class="'+(c===(t.card||'#16140f')?'on':'')+'" style="background:'+c+'" '+(a?'':'disabled')+' aria-label="Kart '+c+'"></button>').join(''))}
function setTheme(p){TD={...dTheme(),...p};applyTheme();renderTheme();updBar()}
$('modeSeg').onclick=e=>{const b=e.target.closest('[data-md]');if(!b)return;const t=dTheme();const p={mode:b.dataset.md};
 // hazır temaya geçerken (Turkuaz, Turuncu) kendi renklerini al; çıkarken o temanın renklerini varsayılana döndür
 const known=c=>[DEF,...Object.values(PRESET)];const isStock=(k,v)=>!v||known().some(x=>x[k]===v);
 const to=PRESET[p.mode]||DEF;if(PRESET[p.mode]||PRESET[t.mode]){if(isStock('accent',t.accent))p.accent=to.accent;if(isStock('card',t.card))p.card=to.card}
 setTheme(p)};
$('accSw').onclick=e=>{const b=e.target.closest('[data-ac]');if(b)setTheme({accent:b.dataset.ac})};
$('cardSw').onclick=e=>{const b=e.target.closest('[data-cd]');if(b)setTheme({card:b.dataset.cd})};

/* ---------- kayıt ekle / düzenle ---------- */
let kind='out',cat='market',payAcc=null,editing=null;
const lastPay=k=>{try{return localStorage.getItem('pay-'+k)}catch(e){return null}};
function defPay(k){const l=lastPay(k);if(l&&acc(l))return l;return (k==='in'?accts.find(a=>a.type!=='card'):accts.find(a=>a.type==='card')||accts[0])?.id||null}
function drawCats(){let list=kind==='in'?CATS_IN:CATS_OUT;if(editing&&CAT[cat]&&!list.some(c=>c.id===cat)&&CAT[cat].kind===kind)list=[...list,CAT[cat]];if(!list.some(c=>c.id===cat))cat=list[0].id;
 H('fCats',list.map(c=>'<button type="button" data-cat="'+c.id+'" class="'+(c.id===cat?'on':'')+'">'+ci(c.id)+esc(c.n)+'</button>').join(''))}
function drawPays(){$('payLbl').textContent=kind==='in'?'Hangi hesaba':'Ödeme şekli';payGrid('fPays',payAcc,kind==='in'?(a=>a.type!=='card'):null)}
function setKind(k,keepPay){kind=k;document.querySelectorAll('#kindSeg button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 if(!keepPay)payAcc=defPay(k);drawCats();drawPays();drawFavs();$('qtyT').hidden=k==='in';if(k==='in')showQty(false);updInst()}
function showQty(on){$('qtyBox').hidden=!on;$('qtyT').textContent=on?'− Adet ve birim fiyatı kaldır':'+ Adet ve birim fiyatla gir';if(!on){$('fQty').value='';$('fUnit').value=''}}
$('qtyT').onclick=()=>showQty($('qtyBox').hidden);
const calcQty=()=>{const q=num($('fQty').value),u=num($('fUnit').value);if(q&&u)$('fAmt').value=Math.round(q*u*100)/100};
$('fQty').oninput=calcQty;$('fUnit').oninput=calcQty;
$('kindSeg').onclick=e=>{const b=e.target.closest('[data-k]');if(b)setKind(b.dataset.k)};
$('fCats').onclick=e=>{const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;catTouched=true;drawCats();if(CAT[cat]?.qty&&$('qtyBox').hidden)showQty(true)}};
$('fPays').onclick=e=>{const b=e.target.closest('[data-p]');if(b){payAcc=b.dataset.p;drawPays();updInst()}};
$('fCopy').onclick=()=>{const t=editing;if(!t)return;openTx(null,{kind:t.kind,acc:t.acc,cat:t.cat,amount:t.amount,note:t.note,date:today()});if(t.qty){showQty(true);$('fQty').value=t.qty;$('fUnit').value=t.unit}};
function openTx(t,pre={}){
 if(t&&(t.kind==='xfer'||t.kind==='adj'||t.kind==='goal'||t.inst)){openTxInfo(t);return}
 if(!pre.fromRec)recFrom=null;if(!pre.shop||t)shopDone=null;
 editing=t||null;catTouched=!!(t||pre.cat);$('txTitle').textContent=t?'Kaydı düzenle':'Yeni kayıt';$('fDel').hidden=!t;$('fDel').textContent='Bu kaydı sil';
 cat=t?t.cat:(pre.cat||'market');payAcc=t?t.acc:(pre.acc||null);setKind(t?t.kind:(pre.kind||'out'),!!(t||pre.acc));
 $('fAmt').value=t?t.amount:(pre.amount||'');$('fRec').checked=false;$('fInst').value='1';$('fCopy').hidden=!t;showQty(!!(t&&t.qty));if(t&&t.qty){$('fQty').value=t.qty;$('fUnit').value=t.unit}
 $('fDate').value=t?t.date:(pre.date||(month===today().slice(0,7)?today():month+'-01'));$('fNote').value=t?.note||pre.note||'';
 const au=$('fAudit');au._h=null;au.hidden=!t;if(t)au.innerHTML='Ekleyen: <b>'+esc(who(t.by))+'</b>'+(t.at?' · '+esc(dLong(t.at)):'')+(t.upAt?'<br>Son düzenleyen: <b>'+esc(who(t.upBy))+'</b> · '+esc(dLong(t.upAt)):'');
 $('txSheet').querySelectorAll('input,button').forEach(x=>x.disabled=false);
 updInst();$('recW').hidden=!!t||!!pre.fromRec;drawRx(t);
 openSheet('txSheet');if(!t&&!pre.amount)setTimeout(()=>$('fAmt').focus(),60)}
function openTxInfo(t){ // kart ödemesi / düzeltme: bilgi göster, yalnızca silinebilir
 editing=t;$('txTitle').textContent=t.inst?'Taksitli harcama':(CAT[t.kind]?.n||'Kayıt');$('fDel').hidden=false;$('fDel').textContent=t.inst?'Tüm taksitleri sil':'Bu kaydı sil';$('fCopy').hidden=true;$('recW').hidden=true;$('instW').hidden=true;
 setKind('out');$('fAmt').value=Math.abs(t.amount);$('fNote').value=t.note||'';$('fDate').value=t.date;
 const au=$('fAudit');au._h=null;au.hidden=false;au.innerHTML=esc(describe(t))+'<br>Ekleyen: <b>'+esc(who(t.by))+'</b>'+(t.at?' · '+esc(dLong(t.at)):'');
 $('txSheet').querySelectorAll('input,#fCats button,#fPays button,#kindSeg button,#fSave,#qtyT').forEach(x=>x.disabled=true);drawRx(t);openSheet('txSheet')}
$('addBtn').onclick=()=>{if(hid)openTx()};
const findTx=id=>tx.find(x=>x.id===id)||avTx.find(x=>x.id===id)||(faTx||[]).find(x=>x.id===id);
// Satıra bir kez dokun: emoji tepki penceresi · sola kaydır: Düzenle (fatura arşivindeki satırlar doğrudan düzenlemeyi açar)
// Düzenleme yalnızca satır sola kaydırılıp "Düzenle"ye dokunulunca açılır (kayıt, fatura, abonelik, hedef)
document.addEventListener('click',e=>{const ed=e.target.closest('[data-swedit]');if(ed){swClose();rxClose();const [k,id]=ed.dataset.swedit.split(':');
  if(k==='tx'){const t=findTx(id);if(t)openTx(t)}else if(k==='bill'){const x=bills.find(y=>y.id===id);if(x)openBill(x)}else if(k==='sub'){const x=subs.find(y=>y.id===id);if(x)openSub(x)}else if(k==='goal'){const x=goals.find(y=>y.id===id);if(x)openGoal(x)}return}
 const r=e.target.closest('[data-tx]');if(!r)return;if(swJust){swJust=false;return}
 const w=r.closest('.swW');if(w&&w.classList.contains('open')){swClose();return}swClose();
 const t=findTx(r.dataset.tx);if(!t)return;if(r.closest('#faList'))swPeek(r);else rxOpen(t,r)});
// Dokununca satır hafifçe sola kayıp "Düzenle"yi gösterir: nasıl düzenleneceğini öğretir
let peekT=0;function swPeek(el){if(swJust){swJust=false;return}const w=el.closest('.swW');if(!w)return;if(w.classList.contains('open')){swClose();return}swClose();const r=w.querySelector('.swR');
 r.style.transform='translateX(-34px)';clearTimeout(peekT);peekT=setTimeout(()=>{if(!w.classList.contains('open'))r.style.transform=''},420);toast('Düzenlemek için satırı sola kaydırın')}
let swOpen=null,swJust=false;const SW=92;
function swClose(){if(swOpen){swOpen.classList.remove('open');swOpen.querySelector('.swR').style.transform='';swOpen=null}}
{let st=null;
 document.addEventListener('pointerdown',e=>{if(e.target.closest('.payBtn,.swAct,input')){st=null;return}const r=e.target.closest('.swW>.swR');if(!r||e.button>0){st=null;return}st={r,w:r.parentElement,x:e.clientX,y:e.clientY,on:false,base:r.parentElement.classList.contains('open')?-SW:0}},{passive:true});
 document.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){st=null;return}if(Math.abs(dx)<10)return;st.on=true;rxClose();if(swOpen&&swOpen!==st.w)swClose();st.r.style.transition='none'}
  const v=Math.max(-SW*1.25,Math.min(0,st.base+dx));st.r.style.transform='translateX('+v+'px)'},{passive:true});
 const end=e=>{if(!st)return;const s0=st;st=null;if(!s0.on)return;swJust=true;setTimeout(()=>swJust=false,350);s0.r.style.transition='';
  const dx=(e.clientX??s0.x)-s0.x,v=s0.base+dx;if(v<-SW/2){s0.w.classList.add('open');s0.r.style.transform='translateX(-'+SW+'px)';swOpen=s0.w}else{s0.w.classList.remove('open');s0.r.style.transform='';if(swOpen===s0.w)swOpen=null}};
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
 addEventListener('scroll',()=>{rxClose()},{passive:true})}
// Tepki penceresi: satırın altında açılır
let rxT=null;
function rxClose(){const p=$('rxPop');if(!p.hidden){p.classList.remove('on');setTimeout(()=>{if(!p.classList.contains('on'))p.hidden=true},180)}rxT=null}
function rxOpen(t,row){const p=$('rxPop');rxT=t;const other=t.by!==me?.uid,l=rxList(t),cur=t.rx?.[me?.uid]||'';
 let h='';if(other)h+='<div class="rxPh">'+esc(who(t.by))+' bu kaydı ekledi · tepki ver</div><div class="rxRow">'+RX.map(e=>'<button type="button" class="rxE'+(e===cur?' on':'')+'" data-rxp="'+e+'">'+e+'</button>').join('')+'</div>';
 else h+='<div class="rxPh">'+(l.length?'Bu kayda gelen tepkiler':'Kendi kaydınız · henüz tepki yok')+'</div>'+(l.length?'<div class="rxRow got">'+l.map(([u,e])=>'<span class="rxGot">'+esc(e)+' <small>'+esc(who(u))+'</small></span>').join('')+'</div>':'');
 h+='<div class="rxHint">✏️ Düzenlemek için satırı sola kaydırın</div>';
 H('rxPop',h);p.hidden=false;const rc=row.getBoundingClientRect(),ph=p.offsetHeight,vh=innerHeight,nav=$('nav')?.getBoundingClientRect().top||vh;
 let top=rc.bottom+6;if(top+ph>nav-8)top=Math.max(8,rc.top-ph-6);p.style.top=top+'px';requestAnimationFrame(()=>p.classList.add('on'))}
$('rxPop').addEventListener('click',e=>{const bt=e.target.closest('[data-rxp]');if(!bt||!rxT||rxT.by===me.uid)return;e.stopPropagation();
 const cur=rxT.rx?.[me.uid]||null,v=bt.dataset.rxp===cur?null:bt.dataset.rxp;const b=writeBatch(fs);b.update(doc(col('tx'),rxT.id),new FieldPath('rx',me.uid),v);commit(b);
 if(navigator.vibrate)navigator.vibrate(8);rxClose();toast(v?'Tepki gönderildi '+v:'Tepki kaldırıldı');
 if(v&&rxT){let d='';try{d=describe(rxT)}catch(e){}notifyPartner('rx',{t:(first(pName(me.uid))||'Eşiniz')+' kaydınıza '+v+' tepkisi verdi',b:d+(rxT.amount?' · '+fmt(Math.abs(rxT.amount)):'')},'rx')}})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#rxPop,.swW .swR'))rxClose();if(swOpen&&!e.target.closest('.swW.open'))swClose()},{capture:true,passive:true});

$('txForm').onsubmit=e=>{e.preventDefault();
 const amount=num($('fAmt').value);if(!amount)return $('fAmt').focus();
 if(!payAcc){toast('Önce Hesaplar\'dan bir hesap ekleyin');return}
 const date=$('fDate').value||today(),now=Date.now();
 const data={kind,amount,cat,date,month:date.slice(0,7),acc:payAcc,accs:[payAcc],note:$('fNote').value.trim().slice(0,80),
  by:editing?.by||me.uid,at:editing?.at||now};
 const q=num($('fQty').value),u=num($('fUnit').value);if(!$('qtyBox').hidden&&q&&u){data.qty=q;data.unit=u}
 if(editing){data.upAt=now;data.upBy=me.uid}
 if(editing?.bill)data.bill=editing.bill;
 if(editing?.sub)data.sub=editing.sub;
 try{localStorage.setItem('pay-'+kind,payAcc)}catch(e){}
 const b=writeBatch(fs);let alert=budgetNote(data);
 {const ca=acc(payAcc);if(kind==='out'&&ca?.type==='card'&&ca.limit&&amount-(editing&&editing.acc===payAcc?editing.amount:0)>avail(ca))alert+=' · Uyarı: kart limiti yetersiz'}
 const n=kind==='out'&&!$('instW').hidden?(+$('fInst').value||1):1;
 if(!editing&&n>1&&kind==='out'&&acc(payAcc)?.type==='card'){
  const grp=newId(),per=Math.floor(amount/n*100)/100,[y,mo,dd]=date.split('-').map(Number);let first=null;
  for(let i=0;i<n;i++){const mk=shift(date.slice(0,7),i);const dt=mk+'-'+pad(Math.min(dd,daysIn(mk)));
   const t={...data,amount:i===n-1?Math.round((amount-per*(n-1))*100)/100:per,date:dt,month:mk,grp,inst:{n,i:i+1,total:amount}};
   b.set(doc(col('tx')),t);if(!i)first=t}
  applyEff(b,null,first);logIt(b,'add',first);
 }else{
  const ref=editing?doc(col('tx'),editing.id):doc(col('tx'));
  if(recFrom){data.rec=recFrom.id;b.update(doc(col('recur'),recFrom.id),new FieldPath('done',data.month),ref.id)}
  if(editing?.rx)data.rx=editing.rx; // düzenlemede tepkiler korunur
  b.set(ref,data);applyEff(b,editing,data);
  logIt(b,editing?'edit':'add',data,editing&&editing.amount!==amount?' ('+fmt(editing.amount)+' → '+fmt(amount)+')':'');
  if(!editing&&$('fRec').checked){const r=doc(col('recur'));data.rec=r.id;b.set(ref,data);
   b.set(r,{kind,amount,cat,acc:payAcc,note:data.note,day:+date.slice(8),since:data.month,active:true,by:me.uid,at:data.at,done:{[data.month]:ref.id}})}
 }
 recFrom=null;if(shopDone&&!editing){shopDone.forEach(id=>b.delete(doc(col('list'),id)))}shopDone=null;commit(b);$('txSheet').classList.remove('on');
 const a=acc(payAcc);toast((editing?'Kayıt güncellendi':fmt(amount)+' · '+(a?a.name:'')+(a&&kind==='out'?(a.type==='card'?' ile ödendi':' ile ödendi'):''))+(n>1&&!editing?' · '+n+' taksit':'')+alert)};
$('fDel').onclick=async()=>{const t=editing;if(!t)return;const {id,...body}=t;
 if(t.grp){try{const g=await getDocs(query(col('tx'),where('grp','==',t.grp)));const docs=g.docs.map(d=>({id:d.id,...d.data()}));
  const b=writeBatch(fs);docs.forEach(d=>{b.delete(doc(col('tx'),d.id));applyEff(b,d,null)});logIt(b,'del',docs.find(d=>d.inst?.i===1)||t);commit(b);
  $('txSheet').classList.remove('on');toast(docs.length+' taksit silindi, kart limiti geri yüklendi')}catch(e){fail(e)}return}
 const b=writeBatch(fs);b.delete(doc(col('tx'),id));applyEff(b,t,null);logIt(b,'del',t);
 if(t.kind==='goal'&&goals.some(g=>g.id===t.goal))b.update(doc(col('goals'),t.goal),{saved:increment(-t.amount)});
 if(t.bill){const bl=bills.find(x=>x.id===t.bill);if(bl&&bl.paid?.[t.month]===id)b.update(doc(col('bills'),t.bill),new FieldPath('paid',t.month),null)}
 commit(b);$('txSheet').classList.remove('on');
 toast('Kayıt silindi',()=>{const b2=writeBatch(fs);b2.set(doc(col('tx'),id),body);applyEff(b2,null,body);logIt(b2,'add',body,' (geri alındı)');commit(b2)})};

/* ---------- abonelikler (fatura mantığında, ayrı gösterilir; günü gelince seçilen hesaptan kendiliğinden düşülür) ---------- */
const ABN_GRP=[['video','🎬','Dizi & film'],['muzik','🎵','Müzik & podcast'],['bulut','☁️','Bulut & depolama'],['yazilim','💻','Yazılım & yapay zekâ'],
 ['oyun','🎮','Oyun'],['alisveris','🛍️','Alışveriş & üyelik'],['okuma','📚','Kitap, dil & haber'],['spor','🏋️','Spor & sağlık'],['diger','✨','Diğer']];
// [anahtar, ad, kısa yazı, renk, grup] · logo yerine marka renginde kısa yazı kullanılır
const ABN=[
 ['netflix','Netflix','N','#e50914','video'],['youtube','YouTube Premium','▶','#ff0033','video'],['disney','Disney+','D+','#113ccf','video'],
 ['prime','Amazon Prime','P','#00a8e1','video'],['hbomax','HBO Max','HBO','#2a2aa6','video'],['appletv','Apple TV+','tv','#1d1d1f','video'],
 ['exxen','Exxen','EX','#f5b800','video'],['gain','Gain','G','#ff3d6e','video'],['tod','TOD','TOD','#5a1fd1','video'],['tvplus','TV+','TV+','#ffb300','video'],
 ['tabii','tabii','t','#e3262e','video'],['mubi','MUBI','M','#001489','video'],
 ['spotify','Spotify','S','#1db954','muzik'],['applemusic','Apple Music','♫','#fa243c','muzik'],['ytmusic','YouTube Music','♪','#ff0000','muzik'],
 ['fizy','fizy','fz','#ffc72c','muzik'],['deezer','Deezer','dz','#a238ff','muzik'],['tidal','TIDAL','T','#1d1d1f','muzik'],['amzmusic','Amazon Music','am','#25d1da','muzik'],
 ['icloud','iCloud+','☁','#3693f3','bulut'],['googleone','Google One','1','#4285f4','bulut'],['dropbox','Dropbox','Db','#0061ff','bulut'],['onedrive','OneDrive','OD','#0078d4','bulut'],
 ['appleone','Apple One','A1','#1d1d1f','bulut'],
 ['m365','Microsoft 365','365','#d83b01','yazilim'],['adobe','Adobe Creative Cloud','Ai','#fa0f00','yazilim'],['canva','Canva','C','#00c4cc','yazilim'],
 ['chatgpt','ChatGPT','GPT','#10a37f','yazilim'],['claude','Claude','Cl','#d97757','yazilim'],['gemini','Google Gemini','✦','#4b6fe0','yazilim'],
 ['notion','Notion','No','#1d1d1f','yazilim'],['vpn','VPN','VPN','#3b5bdb','yazilim'],
 ['gamepass','Xbox Game Pass','X','#107c10','oyun'],['psplus','PlayStation Plus','PS','#0070d1','oyun'],['nintendo','Nintendo Switch Online','NS','#e60012','oyun'],
 ['eaplay','EA Play','EA','#ff4747','oyun'],['arcade','Apple Arcade','🕹','#1d1d1f','oyun'],
 ['hbpremium','Hepsiburada Premium','hb','#ff6000','alisveris'],['yemeksepeti','Yemeksepeti Club','ys','#ea004b','alisveris'],['amazonprime2','Amazon Prime üyeliği','a','#ff9900','alisveris'],
 ['storytel','Storytel','St','#ff5c28','okuma'],['audible','Audible','Au','#f8991d','okuma'],['kindle','Kindle Unlimited','K','#232f3e','okuma'],
 ['duolingo','Duolingo Super','du','#58cc02','okuma'],['gazete','Gazete / dergi','📰','#6b645d','okuma'],
 ['gym','Spor salonu','🏋','#2f7d4f','spor'],['strava','Strava','St','#fc4c02','spor'],['fitness','Apple Fitness+','F+','#9be12a','spor']];
const ABN_BY={};ABN.forEach(p=>ABN_BY[p[0]]=p);
// resmi logolar: simple-icons (CC0) · üretici: butce-dev/simge/abn-logolar.mjs · [zemin, logo rengi, svg yolu]
const ABN_SVG={"netflix":["#000000","#E50914","m5.398 0 8.348 23.602c2.346.059 4.856.398 4.856.398L10.113 0H5.398zm8.489 0v9.172l4.715 13.33V0h-4.715zM5.398 1.5V24c1.873-.225 2.81-.312 4.715-.398V14.83L5.398 1.5z"],"youtube":["#FFFFFF","#FF0000","M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"],"hbomax":["#000000","#FFFFFF","M3.784 8.716c-.655 0-1.32.29-2.173.946v-.78H0v6.236h1.715V11.24c.749-.592 1.091-.78 1.372-.78.333 0 .551.209.551.729v3.928h1.715V11.23c.748-.582 1.081-.769 1.372-.769.333 0 .55.208.55.728v3.928H8.99v-4.53c0-1.403-.8-1.871-1.57-1.871-.654 0-1.32.27-2.192.936-.28-.697-.894-.936-1.444-.936zm8.689 0c-1.705 0-3.118 1.466-3.118 3.284 0 1.82 1.413 3.285 3.118 3.285.842 0 1.57-.312 2.131-.988v.82h1.632V8.883h-1.632v.822c-.561-.676-1.29-.988-2.131-.988zm4.064.166c.707 1.102 1.507 2.09 2.443 3.077a26.593 26.593 0 0 0-2.443 3.16h2.069a13.603 13.603 0 0 1 1.673-2.183 14.067 14.067 0 0 1 1.632 2.182H24a25.142 25.142 0 0 0-2.432-3.16A23.918 23.918 0 0 0 24 8.883h-2.047a14.65 14.65 0 0 1-1.674 2.11 13.357 13.357 0 0 1-1.674-2.11zm-3.804 1.279c1.018 0 1.84.82 1.84 1.84a1.837 1.837 0 0 1-1.84 1.839c-1.019 0-1.84-.82-1.84-1.84 0-1.018.821-1.84 1.84-1.84zm0 .415c-.78 0-1.414.633-1.414 1.423s.634 1.424 1.413 1.424c.78 0 1.414-.634 1.414-1.424s-.634-1.424-1.414-1.424z"],"appletv":["#000000","#FFFFFF","M20.57 17.735h-1.815l-3.34-9.203h1.633l2.02 5.987c.075.231.273.9.586 2.012l.297-.997.33-1.006 2.094-6.004H24zm-5.344-.066a5.76 5.76 0 0 1-1.55.207c-1.23 0-1.84-.693-1.84-2.087V9.646h-1.063V8.532h1.121V7.081l1.476-.602v2.062h1.707v1.113H13.38v5.805c0 .446.074.75.214.932.14.182.396.264.75.264.207 0 .495-.041.883-.115zm-7.29-5.343c.017 1.764 1.55 2.358 1.567 2.366-.017.042-.248.842-.808 1.658-.487.71-.99 1.418-1.79 1.435-.783.016-1.03-.462-1.93-.462-.89 0-1.17.445-1.913.478-.758.025-1.344-.775-1.838-1.484-.998-1.451-1.765-4.098-.734-5.88.51-.89 1.426-1.451 2.416-1.46.75-.016 1.468.512 1.93.512.461 0 1.327-.627 2.234-.536.38.016 1.452.157 2.136 1.154-.058.033-1.278.743-1.27 2.219M6.468 7.988c.404-.495.685-1.18.61-1.864-.585.025-1.294.388-1.723.883-.38.437-.71 1.138-.619 1.806.652.05 1.328-.338 1.732-.825Z"],"mubi":["#000000","#FFFFFF","M3.357.033A3.357 3.357 0 0 0 0 3.39a3.357 3.357 0 0 0 3.357 3.357A3.357 3.357 0 0 0 6.713 3.39 3.357 3.357 0 0 0 3.357.033Zm8.643 0A3.357 3.357 0 0 0 8.645 3.39 3.357 3.357 0 0 0 12 6.746a3.357 3.357 0 0 0 3.357-3.357A3.357 3.357 0 0 0 12 .033Zm-8.643 8.61A3.357 3.357 0 0 0 0 12a3.357 3.357 0 0 0 3.357 3.355A3.357 3.357 0 0 0 6.713 12a3.357 3.357 0 0 0-3.356-3.357Zm8.643 0A3.357 3.357 0 0 0 8.645 12 3.357 3.357 0 0 0 12 15.355 3.357 3.357 0 0 0 15.357 12 3.357 3.357 0 0 0 12 8.643zm8.643 0A3.357 3.357 0 0 0 17.287 12a3.357 3.357 0 0 0 3.356 3.355A3.357 3.357 0 0 0 24 12a3.357 3.357 0 0 0-3.357-3.357Zm-17.286 8.61A3.357 3.357 0 0 0 0 20.612a3.357 3.357 0 0 0 3.357 3.356 3.357 3.357 0 0 0 3.356-3.356 3.357 3.357 0 0 0-3.356-3.357Zm8.643 0a3.357 3.357 0 0 0-3.355 3.358A3.357 3.357 0 0 0 12 23.967a3.357 3.357 0 0 0 3.357-3.356A3.357 3.357 0 0 0 12 17.254z"],"spotify":["#000000","#1ED760","M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"],"applemusic":["#FA243C","#FFFFFF","M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z"],"ytmusic":["#FFFFFF","#FF0000","M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm0 19.104c-3.924 0-7.104-3.18-7.104-7.104S8.076 4.896 12 4.896s7.104 3.18 7.104 7.104-3.18 7.104-7.104 7.104zm0-13.332c-3.432 0-6.228 2.796-6.228 6.228S8.568 18.228 12 18.228s6.228-2.796 6.228-6.228S15.432 5.772 12 5.772zM9.684 15.54V8.46L15.816 12l-6.132 3.54z"],"deezer":["#FFFFFF","#A238FF","M.693 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807C.312 4.41 0 5.666 0 7.217s.312 2.808.693 2.808ZM21.038 1.56c-.364 0-.684.805-.91 2.096C19.765 1.446 19.184 0 18.526 0c-.78 0-1.464 2.036-1.784 5-.312-2.158-.788-3.536-1.325-3.536-.745 0-1.386 2.704-1.62 6.472-.442-1.932-1.083-3.145-1.793-3.145s-1.35 1.213-1.793 3.145c-.242-3.76-.874-6.463-1.628-6.463-.537 0-1.013 1.378-1.325 3.535C6.938 2.036 6.262 0 5.474 0c-.658 0-1.247 1.447-1.602 3.665-.217-1.291-.546-2.105-.91-2.105-.675 0-1.221 2.807-1.221 6.272 0 3.466.546 6.273 1.221 6.273.277 0 .537-.476.736-1.273.32 2.928.996 4.938 1.776 4.938.606 0 1.143-1.204 1.507-3.11.251 3.622.875 6.195 1.602 6.195.46 0 .875-1.023 1.187-2.677C10.142 21.6 11 24 12.004 24c1.005 0 1.863-2.4 2.235-5.822.312 1.654.727 2.677 1.186 2.677.728 0 1.352-2.573 1.603-6.195.364 1.906.9 3.11 1.507 3.11.78 0 1.455-2.01 1.775-4.938.208.797.46 1.273.737 1.273.675 0 1.22-2.807 1.22-6.273-.008-3.457-.553-6.272-1.23-6.272ZM23.307 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807-.381 0-.693 1.256-.693 2.807s.312 2.808.693 2.808Z"],"tidal":["#000000","#FFFFFF","M12.012 3.992L8.008 7.996 4.004 3.992 0 7.996 4.004 12l4.004-4.004L12.012 12l-4.004 4.004 4.004 4.004 4.004-4.004L12.012 12l4.004-4.004-4.004-4.004zM16.042 7.996l3.979-3.979L24 7.996l-3.979 3.979z"],"icloud":["#FFFFFF","#3693F3","M13.762 4.29a6.51 6.51 0 0 0-5.669 3.332 3.571 3.571 0 0 0-1.558-.36 3.571 3.571 0 0 0-3.516 3A4.918 4.918 0 0 0 0 14.796a4.918 4.918 0 0 0 4.92 4.914 4.93 4.93 0 0 0 .617-.045h14.42c2.305-.272 4.041-2.258 4.043-4.589v-.009a4.594 4.594 0 0 0-3.727-4.508 6.51 6.51 0 0 0-6.511-6.27z"],"googleone":["#FFFFFF","#4285F4","M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"],"dropbox":["#0061FF","#FFFFFF","M6 1.807L0 5.629l6 3.822 6.001-3.822L6 1.807zM18 1.807l-6 3.822 6 3.822 6-3.822-6-3.822zM0 13.274l6 3.822 6.001-3.822L6 9.452l-6 3.822zM18 9.452l-6 3.822 6 3.822 6-3.822-6-3.822zM6 18.371l6.001 3.822 6-3.822-6-3.822L6 18.371z"],"appleone":["#000000","#FFFFFF","M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"],"claude":["#F4EFE6","#D97757","m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"],"gemini":["#FFFFFF","#4B6FE0","M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"],"notion":["#FFFFFF","#000000","M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z"],"psplus":["#0070D1","#FFFFFF","M8.984 2.596v17.547l3.915 1.261V6.688c0-.69.304-1.151.794-.991.636.18.76.814.76 1.505v5.875c2.441 1.193 4.362-.002 4.362-3.152 0-3.237-1.126-4.675-4.438-5.827-1.307-.448-3.728-1.186-5.39-1.502zm4.656 16.241l6.296-2.275c.715-.258.826-.625.246-.818-.586-.192-1.637-.139-2.357.123l-4.205 1.5V14.98l.24-.085s1.201-.42 2.913-.615c1.696-.18 3.785.03 5.437.661 1.848.601 2.04 1.472 1.576 2.072-.465.6-1.622 1.036-1.622 1.036l-8.544 3.107V18.86zM1.807 18.6c-1.9-.545-2.214-1.668-1.352-2.32.801-.586 2.16-1.052 2.16-1.052l5.615-2.013v2.313L4.205 17c-.705.271-.825.632-.239.826.586.195 1.637.15 2.343-.12L8.247 17v2.074c-.12.03-.256.044-.39.073-1.939.331-3.996.196-6.038-.479z"],"eaplay":["#000000","#FFFFFF","M16.635 6.162l-5.928 9.377H4.24l1.508-2.3h4.024l1.474-2.335H2.264L.79 13.239h2.156L0 17.84h12.072l4.563-7.259 1.652 2.66h-1.401l-1.473 2.299h4.347l1.473 2.3H24zm-11.461.107L3.7 8.604l9.52-.035 1.474-2.3z"],"arcade":["#000000","#FFFFFF","M.198 18.24a.966.966 0 0 1-.194-.571v-.955s0-.571.563-.313c0 0 6.919 3.135 8.033 3.626a7.832 7.832 0 0 0 3.408.729 8.216 8.216 0 0 0 3.396-.729l8.037-3.626c.559-.258.559.313.559.313v.955a1.038 1.038 0 0 1-.198.575c-.19.258-.515.539-1.411.959-.713.337-6.23 2.818-6.995 3.17a8.008 8.008 0 0 1-3.4.729 8.336 8.336 0 0 1-3.82-.927c-1.435-.65-5.849-2.631-6.567-2.972-.9-.428-1.153-.654-1.411-.963zm1.411-5.973l6.987-3.17a7.975 7.975 0 0 1 2.164-.634v5.707c0 .396.571.697 1.236.697s1.141-.313 1.141-.697V8.479c.778.105 1.54.313 2.263.618l6.987 3.17c.579.273 1.609.761 1.609 1.538s-1.011 1.236-1.609 1.53l-6.987 3.17a8.2 8.2 0 0 1-3.396.729 7.832 7.832 0 0 1-3.408-.729l-6.987-3.17C1.011 15.042 0 14.574 0 13.801s1.03-1.264 1.609-1.534zm1.807 2.247c.77.396 1.683.396 2.453 0 .682-.396.686-1.026 0-1.419a2.705 2.705 0 0 0-2.453 0c-.68.392-.666 1.02 0 1.419zM12 7.595a3.35 3.35 0 1 1 3.349-3.351v.003c0 1.849-1.5 3.348-3.349 3.348z"],"audible":["#F8991C","#FFFFFF","M12.008 17.362L24 9.885v2.028l-11.992 7.509L0 11.912V9.886l12.008 7.477zm0-9.378c-2.709 0-5.085 1.363-6.448 3.47.111-.111.175-.175.286-.254 3.374-2.804 8.237-2.17 10.883 1.362l1.758-1.124c-1.394-2.044-3.786-3.454-6.48-3.454m0 3.47a4.392 4.392 0 0 0-3.548 1.821 3.597 3.597 0 0 1 2.139-.697c1.299 0 2.455.666 3.232 1.79l1.679-1.045c-.729-1.157-2.028-1.87-3.501-1.87M3.897 8.412c4.943-3.897 11.929-2.836 15.652 2.344l.031.032 1.822-1.125a11.214 11.214 0 0 0-9.394-5.085c-3.897 0-7.366 1.996-9.394 5.085.364-.412.824-.903 1.283-1.251"],"duolingo":["#58CC02","#FFFFFF","M14.484 18.213c1.142 1.033 2.657 1.662 4.316 1.662l.294-.001c1.985-.038 3.749-.976 4.905-2.422v1.98c0 2.522-2.043 4.568-4.567 4.568H4.569C2.045 23.998.002 21.954.002 19.43v-1.92c1.181 1.443 2.976 2.365 4.985 2.365l.35-.001c1.61-.027 3.076-.646 4.191-1.648.555.764 1.456 1.26 2.473 1.26 1.023 0 1.928-.502 2.483-1.273zm-5.349-.996c-.989 1.022-2.375 1.658-3.909 1.658h-.239c-2.229 0-4.146-1.343-4.987-3.262v-7.16c.281-.64.68-1.216 1.169-1.699-.035-.731.132-1.469.511-2.128.256-.44.867-.504 1.21-.124l.766.851c.007-.003.014-.003.021-.005-.098-.78.037-1.587.419-2.308.24-.45.757-.53 1.114-.164 0 0 3.939 3.979 4.035 4.084 1.542 1.348 4.066 1.287 5.686-.18.002-.003.007-.005.009-.007.042-.042 3.855-3.9 3.855-3.9.3361-.3451.8619-.3101 1.113.164.385.724.518 1.535.417 2.32.002.001.003.001.004.002l.007.002c.001 0 .002 0 .003.001l.776-.86c.342-.38.954-.316 1.207.124.387.673.553 1.427.509 2.173.496.501.897 1.099 1.169 1.762v6.941c-.816 1.978-2.761 3.373-5.032 3.373H18.8c-1.547 0-2.945-.648-3.936-1.686a.8386.8386 0 0 0-.009-.067c.313-.017.528-.162.688-.33.152-.16.299-.397.299-.776 0 0-.022-.312-.024-.324.693.767 1.696 1.249 2.811 1.249 2.092 0 3.787-1.696 3.787-3.787v-2.243c0-2.092-1.697-3.787-3.787-3.787-2.093 0-3.787 1.695-3.787 3.787v2.243c0 .266.027.526.079.776-.712-.784-1.744-1.278-2.842-1.278-1.239 0-2.339.523-3.064 1.355.063-.274.097-.56.097-.853v-2.243c0-2.092-1.697-3.787-3.788-3.787-2.09 0-3.787 1.695-3.787 3.787v2.243c0 2.093 1.697 3.787 3.787 3.787 1.151 0 2.182-.513 2.876-1.322-.008.035-.039.395-.039.395 0 .378.147.616.298.775.16.168.374.312.688.331a.7783.7783 0 0 0-.012.097zm.997.073c.729.131 1.733.305 1.792.305h.157c.059 0 1.789-.303 1.789-.303-.327.705-1.041 1.194-1.869 1.194-.829 0-1.543-.49-1.869-1.196zm-.971-1.379c.246-1.313 1.462-2.259 2.918-2.259 1.324 0 2.521.97 2.763 2.259v.105c0 .082-.029.115-.103.106l-2.658.473h-.157l-2.66-.476c-.075.01-.103-.023-.103-.105Zm8.023-6.392c.255-.14.549-.22.861-.22.992 0 1.798.804 1.798 1.798v1.919c0 .991-.804 1.797-1.798 1.797-.991 0-1.797-.803-1.797-1.797v-1.542c.034.003.068.005.103.005.64 0 1.16-.518 1.16-1.156 0-.312-.125-.596-.327-.804zM5.162 9.461c.227-.104.48-.162.746-.162.991 0 1.798.804 1.798 1.798v1.919c0 .991-.804 1.797-1.798 1.797-.991 0-1.797-.803-1.797-1.797v-1.571c.089.022.182.034.278.034.641 0 1.16-.518 1.16-1.156 0-.342-.149-.65-.387-.862ZM.002 6.554V4.568C.002 2.044 2.045 0 4.569 0h14.865c2.522 0 4.565 2.044 4.565 4.568v2.041a5.1847 5.1847 0 0 0-.164-.197 4.8592 4.8592 0 0 0-.646-2.284c-.433-.754-1.315-1.037-2.07-.786a4.785 4.785 0 0 0-.327-.774h-.001c-.287-.54-.758-.835-1.248-.908-.493-.073-1.033.072-1.464.515l-3.82 3.864c-1.226 1.11-3.127 1.199-4.313.205-.103-.109-4.025-4.071-4.025-4.071-.427-.438-.966-.584-1.46-.51-.489.073-.961.367-1.248.907v.002c-.133.25-.241.508-.327.771-.753-.252-1.635.029-2.071.782 0 0-.001.001-.001.002-.4.694-.613 1.459-.645 2.23-.057.065-.113.13-.167.197z"],"strava":["#FC4C02","#FFFFFF","M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"],"fitness":["#000000","#9BE12A","M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"]};
const subGrp=s=>s.grp||ABN_BY[s.plat]?.[4]||'diger';
function subCi(s){const p=ABN_BY[s.plat];
 const L=p&&ABN_SVG[s.plat];if(L)return '<span class="ci abnLogo" style="background:'+L[0]+';color:'+L[1]+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+L[2]+'"/></svg></span>';
 if(!p&&s.em)return '<span class="ci em" style="background:var(--soft);background:color-mix(in srgb,'+(s.c||'#c2255c')+' 16%,transparent)">'+esc(s.em)+'</span>';
 const k=p?p[2]:((s.name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('')||'?');const c=s.c||p?.[3]||'#c2255c';
 return '<span class="ci abnL'+(k.length>2?' s3':'')+'" style="background:'+c+'">'+esc(k)+'</span>'}
const subOf=t=>t&&t.sub?subs.find(s=>s.id===t.sub):null;
const subMonthly=s=>s.per==='y'?s.amount/12:s.amount;
const subWhen=s=>s.per==='y'?'Her yıl '+s.day+' '+MONTHS[(s.mon||1)-1]:'Her ayın '+s.day+'. günü';
const dTr=k=>{const [y,m,d]=k.split('-').map(Number);return d+' '+MONTHS[m-1]+(y!==new Date().getFullYear()?' '+y:'')};
function subDue(s,m){if(s.per==='y'&&+m.slice(5)!==+(s.mon||1))return null;return Math.min(s.day,daysIn(m))}
// sıradaki çekim tarihi (YYYY-MM-DD)
function subNext(s){const nowKey=today().slice(0,7),d=new Date().getDate();let m=(s.since||nowKey)>nowKey?s.since:nowKey;
 for(let i=0;i<14;i++,m=shift(m,1)){const day=subDue(s,m);if(day==null||s.paid?.[m])continue;if(m===nowKey&&day<d)continue;return m+'-'+pad(day)}return null}
const dayDiff=k=>Math.round((new Date(k+'T12:00')-new Date(today()+'T12:00'))/864e5);
function subState(s){if(s.active===false)return{k:'ok',t:'Duraklatıldı',d:99};
 const nowKey=today().slice(0,7);if(s.paid?.[nowKey])return{k:'paid',t:'Bu ay ödendi',d:80};
 const nx=subNext(s);if(!nx)return{k:'ok',t:'—',d:90};const df=dayDiff(nx);
 if(df<=0)return{k:'soon',t:'Bugün',d:0};if(df===1)return{k:'soon',t:'Yarın',d:1};
 if(df<=5)return{k:'soon',t:df+' gün sonra',d:df};return{k:'ok',t:dTr(nx),d:df}}
function subSince(day,per,mon,now){const nowKey=today().slice(0,7),d=new Date().getDate();
 const due=per==='y'?+nowKey.slice(5)===mon:true;return due&&Math.min(day,daysIn(nowKey))<d&&!now?shift(nowKey,1):nowKey}

/* otomatik düşme: günü gelen her abonelik için bir kez gider kaydı yazılır (kayıt kimliği abn_<abonelik>_<ay>; iki telefon aynı anda denese de kurallar ikinciyi reddeder) */
const subDone=new Set();let subT=0;
function subsSoon(){clearTimeout(subT);subT=setTimeout(subsRun,400)}
function subsRun(){if(!hid||!me||!boot?.done||!subs.length)return;
 const nowKey=today().slice(0,7),d=new Date().getDate(),made=[];
 subs.forEach(s=>{if(s.active===false||!s.amount||!acc(s.acc))return;
  let m=s.since||nowKey;
  for(let i=0;i<24&&m<=nowKey;i++,m=shift(m,1)){const day=subDue(s,m);
   if(day==null||s.paid?.[m]||subDone.has(s.id+m)||(m===nowKey&&day>d))continue;
   subDone.add(s.id+m);const id='abn_'+s.id+'_'+m;
   const t={kind:'out',amount:s.amount,cat:'abonelik',date:m+'-'+pad(day),month:m,acc:s.acc,accs:[s.acc],note:s.name,by:s.by||me.uid,at:Date.now(),sub:s.id,auto:true};
   const b=writeBatch(fs);b.set(doc(col('tx'),id),t);applyEff(b,null,t);b.update(doc(col('subs'),s.id),new FieldPath('paid',m),id);logIt(b,'add',t,' · otomatik abonelik');
   b.commit().catch(()=>{});made.push(t)}});
 if(made.length){const tot=made.reduce((x,t)=>x+t.amount,0),a=acc(made[0].acc),same=made.every(t=>t.acc===made[0].acc);
  toast('🔁 '+(made.length===1?made[0].note:made.length+' abonelik')+' · '+fmt(tot)+(same&&a?' · '+a.name+(a.type==='card'?' kartından ödendi':' hesabından ödendi'):' otomatik ödendi'))}}
setInterval(subsSoon,10*60e3);

function subRow(s){const st=subState(s),a=acc(s.acc);
 return '<div class="swW"><button type="button" class="row abnR swR'+(s.active===false?' off':'')+'" data-sub="'+esc(s.id)+'">'+subCi(s)+'<span class="mid"><b>'+esc(s.name)+'</b><small>'+esc(subWhen(s))+(a?' · '+esc(a.name):'')+'</small></span><span class="abnE"><b>'+esc(fmt(s.amount))+(s.per==='y'?'<i>/yıl</i>':'')+'</b><span class="pill '+st.k+'">'+esc(st.t)+'</span></span></button><button type="button" class="swAct" data-swedit="sub:'+esc(s.id)+'" tabindex="-1" aria-label="Düzenle"><b>✏️</b>Düzenle</button></div>'}
function subUpRows(){return subs.filter(s=>{if(s.active===false)return false;const st=subState(s);return st.k==='soon'}).sort((a,b)=>subState(a).d-subState(b).d).map(subRow).join('')}
function renderSubs(){const act=subs.filter(s=>s.active!==false),mo=act.reduce((x,s)=>x+subMonthly(s),0),nowKey=today().slice(0,7);
 $('sMon').textContent=fmt(Math.round(mo));$('sYear').textContent=fmt(Math.round(mo*12));
 const paid=act.filter(s=>s.paid?.[nowKey]).reduce((x,s)=>x+s.amount,0);$('sPaid').textContent=fmt(paid);
 $('subCnt').textContent=subs.length?act.length+' aktif'+(subs.length>act.length?' · '+(subs.length-act.length)+' duraklatıldı':''):'';
 if(!subs.length){H('subList','<p class="empty">Netflix, Spotify, iCloud gibi aboneliklerinizi ekleyin. Günü gelince seçtiğiniz hesaptan kendiliğinden ödenir.</p>');return}
 let h='';ABN_GRP.forEach(([g,em,n])=>{const L=subs.filter(s=>subGrp(s)===g).sort((x,y)=>(x.active===false)-(y.active===false)||x.day-y.day);if(!L.length)return;
  h+='<div class="abnG"><span>'+em+' '+esc(n)+'</span><small>'+esc(fmt(Math.round(L.filter(s=>s.active!==false).reduce((x,s)=>x+subMonthly(s),0))))+' / ay</small></div>'+L.map(subRow).join('')});
 H('subList',h)}

let editSub=null,subAcc=null,subPick=null,subPer='m',subGrpF='all';
function subStep(k){$('sPick').hidden=k!=='pick';$('subForm').hidden=k!=='form';$('subTitle').textContent=editSub?'Aboneliği düzenle':k==='pick'?'Abonelik ekle':'Abonelik bilgileri'}
function openSub(s){editSub=s||null;$('sDel').hidden=!s;$('sActW').hidden=!s;$('sBack').hidden=!!s;
 if(s){subFill({plat:s.plat,name:s.name,grp:subGrp(s),c:s.c,em:s.em});$('sAmt').value=s.amount;$('sDay').value=s.day;subPer=s.per||'m';$('sMonSel').value=s.mon||1;subAcc=acc(s.acc)?s.acc:subAcc;$('sActive').checked=s.active!==false;subDraw();subStep('form')}
 else{$('sQ').value='';subGrpF='all';drawPick();subStep('pick')}
 openSheet('subSheet')}
function subFill(p){const pl=ABN_BY[p.plat];subPick={plat:pl?p.plat:null,c:p.c||pl?.[3]||null,em:p.em||null};
 $('sName').value=p.name||pl?.[1]||'';$('sGrp').value=p.grp||pl?.[4]||'diger';
 if(!editSub){$('sAmt').value='';$('sDay').value='';subPer='m';$('sMonSel').value=new Date().getMonth()+1;$('sNow').checked=false;
  subAcc=(accts.find(a=>a.type!=='card'&&/maa[sş]/i.test(a.name))||accts.find(a=>a.type!=='card')||accts[0])?.id||null}
 subDraw()}
function subDraw(){$('sPrev').innerHTML=subCi({...subPick,name:$('sName').value});
 $('sPerSeg').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.per===subPer));$('sMonW').hidden=subPer!=='y';
 payGrid('sPays',subAcc);subInfo()}
function subInfo(){const day=parseInt($('sDay').value),amt=num($('sAmt').value),mon=+$('sMonSel').value||1,a=acc(subAcc);
 const nowKey=today().slice(0,7),d=new Date().getDate(),due=subPer==='y'?+nowKey.slice(5)===mon:true;
 const missed=!editSub&&day>=1&&due&&Math.min(day,daysIn(nowKey))<d;$('sNowW').hidden=!missed;
 if(missed)$('sNowT').textContent='Bu ayın ödemesi ('+dTr(nowKey+'-'+pad(Math.min(day,daysIn(nowKey))))+') yapıldı, ödendi olarak işlensin';
 if(!(day>=1&&day<=31)){$('sInfo').textContent='Ödeme gününü yazın; o gün geldiğinde tutar seçtiğiniz hesaptan kendiliğinden ödenir.';return}
 const tmp={day:Math.min(31,day),per:subPer,mon,paid:editSub?.paid||{},since:editSub&&editSub.active!==false?editSub.since:subSince(day,subPer,mon,$('sNow').checked)};
 const nx=subNext(tmp);const df=nx?dayDiff(nx):0;
 const nowNote=missed&&$('sNow').checked?'Bu ayın ödemesi kaydedince hemen işlenir.<br>':'';
 $('sInfo').innerHTML=nowNote+(nx?(editSub||nowNote?'Sıradaki ödeme: ':'İlk otomatik ödeme: ')+'<b>'+esc(df<=0?'bugün (kaydedince hemen)':dTr(nx))+'</b>'+(amt?' · '+esc(fmt(amt)):'')+(a?' · '+esc(a.name)+(a.type==='card'?' kartından ödenir':' hesabından ödenir'):''):'')}
function drawPick(){const qv=$('sQ').value.trim(),q=qv.toLocaleLowerCase('tr');
 H('sGrps','<button type="button" class="chip'+(subGrpF==='all'?' on':'')+'" data-sg="all">Tümü</button>'+ABN_GRP.filter(g=>g[0]!=='diger').map(g=>'<button type="button" class="chip'+(subGrpF===g[0]?' on':'')+'" data-sg="'+g[0]+'">'+g[1]+' '+esc(g[2])+'</button>').join(''));
 let h='';ABN_GRP.forEach(([g,em,n])=>{if(subGrpF!=='all'&&subGrpF!==g&&!q)return;const L=ABN.filter(p=>p[4]===g&&(!q||p[1].toLocaleLowerCase('tr').includes(q)));if(!L.length)return;
  h+='<div class="abnG"><span>'+em+' '+esc(n)+'</span></div><div class="abnPick">'+L.map(p=>'<button type="button" data-pl="'+p[0]+'">'+subCi({plat:p[0]})+'<span>'+esc(p[1])+'</span>'+(subs.some(s=>s.plat===p[0])?'<i>Ekli</i>':'')+'</button>').join('')+'</div>'});
 if(q&&!h)h='<p class="empty">“'+esc(qv)+'” listede yok.</p>';
 h+='<button type="button" class="go alt abnOwn" data-pl="">✍️ '+(q?'“'+esc(qv)+'” olarak kendim ekleyeyim':'Listede yok, kendim yazacağım')+'</button>';
 H('sPickList',h)}
H('sGrp',ABN_GRP.map(g=>'<option value="'+g[0]+'">'+g[1]+' '+g[2]+'</option>').join(''));
H('sMonSel',MONTHS.map((m,i)=>'<option value="'+(i+1)+'">'+m+'</option>').join(''));
$('addSub').onclick=()=>openSub();
$('sQ').oninput=drawPick;
$('sGrps').onclick=e=>{const b=e.target.closest('[data-sg]');if(b){subGrpF=b.dataset.sg;drawPick()}};
$('sPickList').onclick=e=>{const b=e.target.closest('[data-pl]');if(!b)return;const k=b.dataset.pl;
 subFill(k?{plat:k}:{plat:null,name:$('sQ').value.trim(),grp:subGrpF!=='all'?subGrpF:'diger',c:'#c2255c'});subStep('form');
 setTimeout(()=>$(k?'sAmt':'sName').focus(),60)};
$('sBack').onclick=()=>{drawPick();subStep('pick')};
$('sName').oninput=()=>{$('sPrev').innerHTML=subCi({...subPick,name:$('sName').value})};
['sDay','sAmt','sMonSel','sNow'].forEach(id=>$(id).addEventListener(id==='sMonSel'||id==='sNow'?'change':'input',subInfo));
$('sPerSeg').onclick=e=>{const b=e.target.closest('[data-per]');if(b){subPer=b.dataset.per;subDraw()}};
$('sPays').onclick=e=>{const b=e.target.closest('[data-p]');if(b){subAcc=b.dataset.p;payGrid('sPays',subAcc);subInfo()}};
document.addEventListener('click',e=>{const r=e.target.closest('[data-sub]');if(r)swPeek(r)});
$('subForm').onsubmit=e=>{e.preventDefault();
 const name=$('sName').value.trim().slice(0,30),amount=num($('sAmt').value),dv=parseInt($('sDay').value);
 if(!name)return $('sName').focus();if(!amount)return $('sAmt').focus();if(!(dv>=1&&dv<=31))return $('sDay').focus();
 if(!subAcc){toast('Önce Hesaplar\'dan bir hesap ekleyin');return}
 const day=dv,mon=+$('sMonSel').value||1,on=editSub?$('sActive').checked:true;
 const since=!editSub?subSince(day,subPer,mon,$('sNow').checked):(editSub.active===false&&on)?subSince(day,subPer,mon,false):editSub.since;
 const data={name,amount,day,per:subPer,mon:subPer==='y'?mon:null,acc:subAcc,grp:$('sGrp').value,plat:subPick?.plat||null,c:subPick?.c||null,em:subPick?.em||null,
  active:on,since,paid:editSub?.paid?{...editSub.paid}:{},by:editSub?.by||me.uid,at:editSub?.at||Date.now()};
 const b=writeBatch(fs);b.set(editSub?doc(col('subs'),editSub.id):doc(col('subs')),data);
 b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:editSub?'edit':'add',kind:'out',cat:'abonelik',amount,text:'Abonelik '+(editSub?(editSub.active!==false&&!on?'duraklatıldı':'güncellendi'):'eklendi')+': '+name+' · '+subWhen(data)+' · '+(acc(subAcc)?.name||'')});
 commit(b);$('subSheet').classList.remove('on');toast(name+(on?' kaydedildi':' duraklatıldı'));subsSoon()};
$('sDel').onclick=()=>{const s=editSub;if(!s)return;const {id,...body}=s;const b=writeBatch(fs);b.delete(doc(col('subs'),id));commit(b);
 $('subSheet').classList.remove('on');toast(s.name+' silindi. Geçmiş ödemeler duruyor.',()=>{const b2=writeBatch(fs);b2.set(doc(col('subs'),id),body);commit(b2)})};

/* ---------- düzenli (tekrarlayan) işlemler ---------- */
let recFrom=null;
function recDueList(){const nowKey=today().slice(0,7),d=new Date().getDate();
 return recurs.filter(r=>r.active!==false&&!(r.done&&r.done[nowKey])&&(r.since||'')<=nowKey&&Math.min(r.day,daysIn(nowKey))<=d+3).sort((a,b)=>a.day-b.day)}
function renderRec(){
 const due=recDueList();$('recWrap').hidden=!due.length||month!==today().slice(0,7);
 H('recDue',due.map(r=>'<div class="row">'+ci(r.cat)+'<span class="mid"><b>'+esc(r.note||CAT[r.cat]?.n||'')+'</b><small>'+esc(fmt(r.amount))+' · '+esc(acc(r.acc)?.name||'')+'</small><small>Her ayın '+esc(r.day)+'. günü</small></span><button class="payBtn" data-recadd="'+esc(r.id)+'">Ekle</button></div>').join(''));
 H('recList',recurs.length?recurs.sort((a,b)=>a.day-b.day).map(r=>'<div class="row">'+ci(r.cat)+'<span class="mid"><b>'+esc(r.note||CAT[r.cat]?.n||'')+'</b><small>'+(r.kind==='in'?'Gelir':'Gider')+' · '+esc(fmt(r.amount))+'</small><small>Her ayın '+esc(r.day)+'. günü</small></span><button class="edB wide" data-recdel="'+esc(r.id)+'">Kaldır</button></div>').join(''):'<p class="empty">Henüz düzenli işlem yok.</p>')}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-recadd]');if(a){const r=recurs.find(x=>x.id===a.dataset.recadd);if(r){recFrom=r;openTx(null,{kind:r.kind,acc:r.acc,cat:r.cat,amount:r.amount,note:r.note,date:today().slice(0,8)+pad(Math.min(r.day,daysIn(today().slice(0,7)))),fromRec:true})}}
 const d=e.target.closest('[data-recdel]');if(d){const r=recurs.find(x=>x.id===d.dataset.recdel);if(!r)return;
  if(d.dataset.arm!=='1'){d.dataset.arm='1';d.textContent='Emin misiniz?';setTimeout(()=>{d.dataset.arm='';d.textContent='Kaldır'},3000);return}
  const b=writeBatch(fs);b.delete(doc(col('recur'),r.id));commit(b);toast('Düzenli işlem kaldırıldı. Geçmiş kayıtlar duruyor.')}});

/* ---------- taksit ---------- */
function updInst(){const a=acc(payAcc);const show=kind==='out'&&a?.type==='card'&&!editing;$('instW').hidden=!show;if(!show)$('fInst').value='1';
 const n=+$('fInst').value,amt=num($('fAmt').value);const nt=$('instNote');nt.hidden=!(n>1&&amt);
 if(n>1&&amt)nt.textContent=n+' × '+fmt(Math.round(amt/n*100)/100)+'. Kart limitinden '+fmt(amt)+' hemen düşer; gider her aya bir taksit olarak yazılır.';
 $('recW').hidden=!!editing||n>1}
$('fInst').onchange=updInst;$('fAmt').addEventListener('input',updInst);

/* ---------- bütçe uyarısı ---------- */
function budgetNote(t){if(t.kind!=='out'||!house)return '';
 const m=t.month,spent=tx.filter(x=>x.month===m&&x.kind==='out'&&x.cat===t.cat&&x.id!==editing?.id).reduce((a,x)=>a+x.amount,0)+t.amount;
 const l=num(house.catLimits?.[t.cat]);let msg='';
 if(l){const p=spent/l*100,p0=(spent-t.amount)/l*100;if(p>=100&&p0<100)msg=' · Dikkat: '+CAT[t.cat].n+' limiti aşıldı';else if(p>=80&&p0<80)msg=' · '+CAT[t.cat].n+' limitinin %'+Math.round(p)+'\'i doldu'}
 const tot=tx.filter(x=>x.month===m&&x.kind==='out'&&x.id!==editing?.id).reduce((a,x)=>a+x.amount,0)+t.amount,L=num(house.limit);
 if(!msg&&L){const p=tot/L*100,p0=(tot-t.amount)/L*100;if(p>=100&&p0<100)msg=' · Dikkat: aylık bütçe aşıldı';else if(p>=80&&p0<80)msg=' · Aylık bütçenin %'+Math.round(p)+'\'i kullanıldı'}
 return msg}

/* ---------- Excel'e aktar ---------- */
$('netBtn').onclick=$('netBar').onclick=()=>{netDetail();openSheet('netSheet')};
/* ---------- yedekleme ---------- */
// Dosyayı telefona verir: iPhone'da paylaş menüsü (Dosyalar'a Kaydet), olmazsa indirme.
async function saveFile(name,text,type,linkOnly){
 if(window.SAVE_FILE)return window.SAVE_FILE(name,text,type);
 const blob=new Blob([text],{type});
 if(!linkOnly)try{const f=new File([blob],name,{type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true}}
 catch(e){if(e?.name==='AbortError')return false}
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);return true}
const BK_COLS=['tx','bills','accounts','recur','goals','subs','list'];
const BK_HOUSE=['name','limit','catLimits','cats','memberAv'];
/* yedek hatırlatma (G4): son yedek (ikinizden kim aldıysa) 30 günü geçince Özet'te hatırlatılır */
function bkLastAt(){let t=0;try{t=+localStorage.getItem('bk-last-'+hid)||0}catch(e){}const hb=house?.lastBk;return hb&&hb.at>t?{at:hb.at,by:hb.by}:{at:t,by:t?me?.uid:null}}
function bkShow(){const l=bkLastAt();$('bkLast').textContent=l.at?'Son yedek: '+new Date(l.at).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'})+(l.by?' · '+who(l.by):''):'Henüz yedek alınmadı.'}
function renderBkRem(){const el=$('bkRem');if(!house||!hid){el.hidden=true;return}const l=bkLastAt(),now=Date.now();let snooze=0;try{snooze=+localStorage.getItem('bk-snooze')||0}catch(e){}
 const days=l.at?Math.floor((now-l.at)/864e5):null,due=l.at?days>=30:tx.length>=30;
 el.hidden=!due||snooze>now;if(el.hidden)return;
 $('bkRemT').textContent=l.at?'Son yedek '+days+' gün önce alındı.':'Henüz hiç yedek alınmadı.'}
$('bkRemGo').onclick=()=>{go('ayarlar');document.querySelector('[data-at=genel]')?.click();setTimeout(()=>{$('bkSave').scrollIntoView({block:'center'});$('bkSave').click()},120)};
$('bkRemX').onclick=()=>{try{localStorage.setItem('bk-snooze',String(Date.now()+3*864e5))}catch(e){}renderBkRem();toast('3 gün sonra tekrar hatırlatılır')};
$('bkSave').onclick=async()=>{const btn=$('bkSave');if(btn.disabled)return;btn.disabled=true;btn.textContent='Hazırlanıyor…';
 try{const data={};let n=0;
  for(const c of BK_COLS){const snap=await getDocs(col(c));data[c]=snap.docs.map(d=>({id:d.id,...d.data()}));n+=data[c].length}
  const h={};BK_HOUSE.forEach(k=>{if(house[k]!==undefined)h[k]=house[k]});
  const out={app:'aile-butce-defteri',format:1,created:new Date().toISOString(),by:myName(),house:h,data};
  const ok=await saveFile('aile-butce-yedek-'+today()+'.json',JSON.stringify(out),'application/json');
  if(ok!==false){try{localStorage.setItem('bk-last-'+hid,String(Date.now()))}catch(e){}updateDoc(hRef(),{lastBk:{at:Date.now(),by:me.uid}}).catch(()=>{});bkShow();renderBkRem();toast('Yedek hazır: '+n+' kayıt')}}
 catch(e){fail(e)}finally{btn.disabled=false;btn.textContent='Yedekle'}};
let bkData=null;
$('bkFile').onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;
 if(!isAdmin()){toast('Yedeği yalnızca adminler yükleyebilir');return}
 try{const j=JSON.parse(await f.text());
  if(j?.app!=='aile-butce-defteri'||!j.data||typeof j.data!=='object')throw new Error('bad');
  for(const c of BK_COLS)if(j.data[c]!==undefined&&!Array.isArray(j.data[c]))throw new Error('bad');
  bkData=j;const cnt=c=>(j.data[c]||[]).length;
  H('bkInfo','<b>'+esc(f.name)+'</b><small style="display:block;color:var(--mute);margin-top:4px">'+esc(j.created?new Date(j.created).toLocaleString('tr-TR',{dateStyle:'long',timeStyle:'short'}):'')+(j.by?' · '+esc(j.by):'')+'</small>'+
   '<div class="bkCnt"><span>'+cnt('tx')+' kayıt</span><span>'+cnt('accounts')+' hesap</span><span>'+cnt('bills')+' fatura</span><span>'+cnt('subs')+' abonelik</span><span>'+cnt('recur')+' düzenli işlem</span><span>'+cnt('goals')+' hedef</span></div>');
  openSheet('bkSheet')}catch(err){toast('Bu dosya geçerli bir bütçe yedeği değil')}};
$('bkGo').onclick=async()=>{const j=bkData;if(!j||!isAdmin())return;if(!liveOK())return;const btn=$('bkGo');btn.disabled=true;btn.textContent='Yükleniyor…';
 try{const ops=[];
  for(const c of BK_COLS){const snap=await getDocs(col(c));snap.docs.forEach(d=>ops.push(b=>b.delete(doc(col(c),d.id))))}
  for(const c of BK_COLS)(j.data[c]||[]).forEach(r=>{if(!r||typeof r!=='object'||typeof r.id!=='string'||!r.id||r.id.includes('/'))return;const {id,...body}=r;ops.push(b=>b.set(doc(col(c),id),body))});
  for(let i=0;i<ops.length;i+=400){const b=writeBatch(fs);ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}
  const up={};BK_HOUSE.forEach(k=>{if(j.house&&j.house[k]!==undefined)up[k]=j.house[k]});
  if(up.memberAv){const m={};(house.members||[]).forEach(id=>{if(up.memberAv[id])m[id]=up.memberAv[id]});up.memberAv=m}
  const b=writeBatch(fs);if(Object.keys(up).length)b.update(hRef(),up);
  b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:'edit',kind:'adj',cat:null,amount:0,text:'Yedek yüklendi ('+(j.created?new Date(j.created).toLocaleDateString('tr-TR'):'tarih yok')+', '+(j.data.tx||[]).length+' kayıt)'});
  await b.commit();
  if(Object.keys(up).length){Object.assign(house,up);rebuildCats(house)}
  bkData=null;$('bkSheet').classList.remove('on');render();renderSettings();toast('Yedek yüklendi')}
 catch(e){fail(e)}finally{btn.disabled=false;btn.textContent='Yedeği yükle'}};

function liveOK(){if(!NET.online||!navigator.onLine||!NET.server){toast('Bu işlem için sunucu bağlantısı gerekli. İnternet gelince tekrar deneyin.');return false}return true}
$('rstBtn').onclick=()=>{if(!isAdmin())return;$('rstIn').value='';$('rstGo').disabled=true;openSheet('rstSheet')};
$('rstIn').addEventListener('input',()=>{$('rstGo').disabled=$('rstIn').value.trim().toLocaleUpperCase('tr')!=='SIFIRLA'});
$('rstBk').onclick=()=>$('bkSave').click();
$('rstGo').onclick=async()=>{if(!isAdmin()||$('rstIn').value.trim().toLocaleUpperCase('tr')!=='SIFIRLA')return;if(!liveOK())return;const btn=$('rstGo');btn.disabled=true;btn.textContent='Siliniyor…';
 try{const ops=[];let n=0;
  for(const c of ['tx','bills','recur','goals','subs','list']){const snap=await getDocs(col(c));snap.docs.forEach(d=>{ops.push(b=>b.delete(doc(col(c),d.id)));if(c==='tx')n++})}
  const as=await getDocs(col('accounts'));as.docs.forEach(d=>{const a=d.data();ops.push(b=>b.update(doc(col('accounts'),d.id),a.type==='card'?{debt:0}:{balance:0}))});
  for(let i=0;i<ops.length;i+=400){const b=writeBatch(fs);ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}
  const b=writeBatch(fs);b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:'del',kind:'adj',cat:null,amount:0,text:'Defter sıfırlandı ('+n+' kayıt silindi)'});await b.commit();
  $('rstSheet').classList.remove('on');render();toast('Defter sıfırlandı')}
 catch(e){fail(e)}finally{btn.textContent='Tüm verileri sil ve sıfırla';btn.disabled=true}};

$('csvBtn').onclick=async()=>{
 try{const snap=await getDocs(col('tx'));const rows=snap.docs.map(d=>({id:d.id,...d.data()})).filter(t=>t.kind!=='adj').sort((a,b)=>a.date.localeCompare(b.date)||(a.at||0)-(b.at||0));
  const q=v=>{v=String(v??'');return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const n2=v=>v===''||v==null?'':String(v).replace('.',',');
  const head=['Tarih','Saat','Tür','Kategori','Açıklama','Adet','Birim fiyat','Tutar','Hesap','Taksit','Giren kişi'];
  const lines=[head.join(';'),...rows.map(t=>[t.date,t.at?hm(t.at):'',t.kind==='in'?'Gelir':t.kind==='xfer'?'Kart ödemesi':'Gider',t.kind==='xfer'?'':(CAT[t.cat]?.n||''),t.note||'',n2(t.qty),n2(t.unit),n2(t.kind==='out'?-t.amount:t.amount),acc(t.acc)?.name||'',t.inst?t.inst.i+'/'+t.inst.n:'',pName(t.by)].map(q).join(';'))];
  await saveFile('aile-butce-'+today()+'.csv','﻿'+lines.join('\r\n'),'text/csv;charset=utf-8');
  toast(rows.length+' kayıt dışa aktarıldı')}catch(e){fail(e)}};

/* ---------- faturalar ---------- */
let editBill=null,payBill=null,billAcc=null;
function openBill(bl){editBill=bl||null;$('billTitle').textContent=bl?'Faturayı düzenle':'Fatura ekle';$('bDel').hidden=!bl;
 $('bName').value=bl?.name||'';bEm=bl?.em||'';drawBEm();$('bAmt').value=bl?.amount||'';$('bDay').value=bl?.dueDay||'';openSheet('billSheet')}
$('addBill').onclick=()=>openBill();
let bEm='';
function drawBEm(){const auto=billIc($('bName').value,'').e;H('bEms','<button type="button" data-be="" class="'+(bEm?'':'on')+'">Otomatik '+esc(auto)+'</button>'+BILL_PICK.map(e=>'<button type="button" data-be="'+e+'" class="'+(bEm===e?'on':'')+'">'+e+'</button>').join(''))}
$('bEms').onclick=e=>{const b=e.target.closest('[data-be]');if(b){bEm=b.dataset.be;drawBEm()}};
$('bName').addEventListener('input',()=>{if(!bEm)drawBEm()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-bill]');if(b)swPeek(b)
 const p=e.target.closest('[data-pay]');if(p){const x=bills.find(y=>y.id===p.dataset.pay);if(x){payBill=x;billAcc=defPay('bill')||accts.find(a=>a.type!=='card')?.id||accts[0]?.id;
  $('payTitle').textContent=x.name+' Fatura Ödemesi';$('pAmt').value=x.amount;payGrid('pPays',billAcc);openSheet('paySheet')}}});
$('pPays').onclick=e=>{const b=e.target.closest('[data-p]');if(b){billAcc=b.dataset.p;payGrid('pPays',billAcc)}};
$('billForm').onsubmit=e=>{e.preventDefault();
 const data={name:$('bName').value.trim().slice(0,40),amount:num($('bAmt').value),dueDay:Math.min(31,Math.max(1,parseInt($('bDay').value)||1)),em:bEm||null,paid:editBill?.paid?{...editBill.paid}:{}};
 if(!data.name)return;const b=writeBatch(fs);b.set(editBill?doc(col('bills'),editBill.id):doc(col('bills')),data);commit(b);
 $('billSheet').classList.remove('on');toast('Fatura kaydedildi')};
$('bDel').onclick=()=>{const bl=editBill;if(!bl)return;const {id,...body}=bl;
 const b=writeBatch(fs);b.delete(doc(col('bills'),id));commit(b);$('billSheet').classList.remove('on');
 toast('Fatura silindi',()=>{const b2=writeBatch(fs);b2.set(doc(col('bills'),id),body);commit(b2)})};
$('payForm').onsubmit=e=>{e.preventDefault();const bl=payBill;if(!bl||!billAcc)return;
 const amount=num($('pAmt').value);
 const date=month===today().slice(0,7)?today():month+'-'+pad(Math.min(bl.dueDay,daysIn(month)));
 const ref=doc(col('tx'));
 const t={kind:'out',amount,cat:'fatura',date,month,acc:billAcc,accs:[billAcc],note:bl.name,by:me.uid,at:Date.now(),bill:bl.id};
 try{localStorage.setItem('pay-bill',billAcc)}catch(e){}
 const b=writeBatch(fs);b.set(ref,t);applyEff(b,null,t);b.update(doc(col('bills'),bl.id),new FieldPath('paid',month),ref.id);logIt(b,'add',t);commit(b);
 $('paySheet').classList.remove('on');toast(bl.name+' ödendi olarak işaretlendi')};



/* ---------- haftalık harcama: Pazartesi–Pazar, her hafta kendiliğinden bu haftaya geçer ---------- */
let wkStart=null,wkAuto=true,wkMonth=null;
const dKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const monOf=k=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return dKey(d)};
const addD=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return dKey(d)};
const DSH=['Pt','Sa','Ça','Pe','Cu','Ct','Pz'];
function renderWeek(){
 const td=today();
 // ay değişince o ayın son haftasına (bu ay ise bu haftaya) geç; elle seçilmemişse her hafta otomatik yenilenir
 if(wkMonth!==month||wkAuto){if(wkMonth!==month)wkAuto=month===td.slice(0,7);wkMonth=month;const last=month+'-'+pad(daysIn(month));wkStart=monOf(month===td.slice(0,7)?td:(last<td?last:td))}
 const minD=shift(month,-5)+'-01',days=[...Array(7)].map((_,i)=>addD(wkStart,i)),end=days[6];
 const isNow=wkStart===monOf(td),inWk=t=>t.date>=wkStart&&t.date<=end,wl=tx.filter(inWk),s=sums(wl);
 const pS=addD(wkStart,-7),nd=days.filter(k=>k<=td).length,pE=addD(pS,Math.max(1,nd)-1),pl=tx.filter(t=>t.date>=pS&&t.date<=pE),ps=sums(pl);
 const d0=new Date(wkStart+'T12:00'),d6=new Date(end+'T12:00');
 $('wkLbl').textContent=d0.getDate()+(d0.getMonth()!==d6.getMonth()?' '+MONTHS[d0.getMonth()]:'')+' – '+d6.getDate()+' '+MONTHS[d6.getMonth()]+(d6.getFullYear()!==new Date().getFullYear()?' '+d6.getFullYear():'');
  $('wkSub').textContent=isNow?'Bu hafta':wkStart===addD(monOf(td),-7)?'Geçen hafta':'';
 if(ps.o&&pS>=minD){const ch=Math.round((s.o-ps.o)/ps.o*100);$('wkCmp').textContent='Gider '+(ch>0?'▲ %'+ch:ch<0?'▼ %'+(-ch):'aynı')+(nd<7?' · geçen haftanın aynı günlerine göre':' · önceki haftaya göre');$('wkCmp').style.color=ch>0?'var(--out)':ch<0?'var(--good)':''}else{$('wkCmp').textContent=wl.length?wl.length+' kayıt':'Bu hafta kayıt yok';$('wkCmp').style.color=''}
 $('wkIn').textContent=fmt(s.i);$('wkOut').textContent=fmt(s.o);$('wkNet').textContent=sfmt(s.i-s.o);$('wkNet').style.color=s.i-s.o<0?'var(--out)':s.i-s.o>0?'var(--good)':'';
 const per=days.map(k=>{const l=wl.filter(t=>t.date===k);return{k,...sums(l),n:l.length}});
 const mx=Math.max(1,...per.map(x=>Math.max(x.o,x.i)));
 H('wkBars',per.map((x,i)=>'<button type="button" data-wd="'+x.k+'" class="'+(x.k===td?'td':'')+(x.k>td?' fut':'')+'" aria-label="'+esc(dayLbl(x.k))+'"><em>'+(x.o?kfmt(x.o):'')+'</em><span class="bx">'+(x.i?'<i style="height:'+(x.i/mx*100).toFixed(1)+'%;background:var(--good)"></i>':'')+'<i style="height:'+(x.o/mx*100).toFixed(1)+'%;background:var(--out)"></i></span><small>'+DSH[i]+'</small></button>').join(''));
 H('wkT','<tr><th>Gün</th><th>Gelir</th><th>Gider</th></tr>'+per.map((x,i)=>{const d=new Date(x.k+'T12:00');return '<tr data-wd="'+x.k+'" class="'+(x.k===td?'tdy':'')+'"><td>'+WD[d.getDay()]+'<small>'+d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3)+(x.n?' · '+x.n+' kayıt':'')+'</small></td><td class="'+(x.i?'i':'')+'">'+(x.i?esc(fmt(x.i)):'—')+'</td><td class="'+(x.o?'o':'')+'">'+(x.o?esc(fmt(x.o)):'—')+'</td></tr>'}).join('')+
  '<tr class="tot"><td>Toplam<small>'+wl.length+' kayıt</small></td><td>'+esc(fmt(s.i))+'</td><td>'+esc(fmt(s.o))+'</td></tr>'+
  (s.o?'<tr class="avg"><td colspan="2">Günlük ortalama gider</td><td>'+esc(fmt(Math.round(s.o/Math.max(1,days.filter(k=>k<=td).length))))+'</td></tr>':''));
 const bc={};wl.forEach(t=>{if(t.kind==='out')bc[t.cat]=(bc[t.cat]||0)+t.amount});const cs=Object.entries(bc).sort((a,b)=>b[1]-a[1]);
 H('wkCats',cs.length?cs.map(([c,v])=>{const p=Math.round(v/s.o*100),cc=CAT[c]||CAT.diger;return '<div class="wkC">'+ci(c)+'<div><b>'+esc(cc.n)+'</b><div class="tr"><i style="width:'+p+'%;background:var(--out)"></i></div></div><span class="v">'+esc(fmt(v))+'<small>%'+p+'</small></span></div>'}).join(''):'<p class="empty" style="padding:8px 0">Bu hafta gider yok.</p>');
 $('wkPrev').disabled=addD(wkStart,-7)<monOf(minD);$('wkNext').disabled=addD(wkStart,7)>td;$('wkNow').hidden=isNow}
$('wkPrev').onclick=()=>{wkAuto=false;wkStart=addD(wkStart,-7);renderWeek()};
$('wkNext').onclick=()=>{wkStart=addD(wkStart,7);wkAuto=wkStart===monOf(today());renderWeek()};
$('wkNow').onclick=()=>{wkAuto=true;if(month!==today().slice(0,7)){month=today().slice(0,7);subTx()}render()};
$('wkCard').addEventListener('click',e=>{const r=e.target.closest('[data-wd]');if(r&&r.dataset.wd<=today())goMonth(r.dataset.wd.slice(0,7),r.dataset.wd)});
/* ---------- fatura arşivi: tüm fatura ödemeleri (yalnızca Faturalar sayfası açılınca yüklenir) ---------- */
let faTx=null,unsubFa=null,faMode='arsiv',faSel='all',faN=25,faMN=6;
function subFa(){if(unsubFa||!hid)return;
 unsubFa=onSnapshot(query(col('tx'),where('cat','==','fatura'),limit(1000)),s=>{
  faTx=s.docs.map(d=>({id:d.id,...d.data(),_p:!!d.metadata?.hasPendingWrites})).filter(t=>t.kind==='out'&&typeof t.amount==='number'&&typeof t.date==='string');
  if(view==='faturalar')renderFa()},()=>{faTx=[];if(view==='faturalar')renderFa()})}
const faName=t=>(t.bill&&bills.find(b=>b.id===t.bill)?.name)||t.note||'Fatura';
const faSort=(a,b)=>b.date.localeCompare(a.date)||(b.at||0)-(a.at||0);
function faRow(t){const a=acc(t.acc),bl=t.bill&&bills.find(b=>b.id===t.bill);
 const d=new Date(t.date+'T12:00');const dt=d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()+(t.at?' · '+hm(t.at):'');
 let st='';if(bl&&bl.dueDay){const day=+t.date.slice(8);st=day>bl.dueDay?' · <span class="late">'+(day-bl.dueDay)+' gün gecikmeli</span>':' · <span class="ontime">zamanında</span>'}const wd=t.by===me?.uid?'Siz ödediniz':who(t.by)+' ödedi';
 return '<div class="swW"><button class="tapRow swR" data-tx="'+esc(t.id)+'">'+billCi(faName(t),bl?.em)+'<span class="mid"><b>'+esc(faName(t))+'</b><small>'+esc(dt)+'</small><small><span class="dot" style="background:'+pCol(t.by)+'"></span>'+esc(wd)+st+(t._p?'<span class="pend" title="Gönderilmeyi bekliyor">⏳</span>':'')+'</small></span><span class="amt out">'+esc(fmt(t.amount))+(a?'<small>'+esc(a.name)+'</small>':'')+'</span></button><button type="button" class="swAct" data-swedit="tx:'+esc(t.id)+'" tabindex="-1" aria-label="Düzenle"><b>✏️</b>Düzenle</button></div>'}
function renderFa(){
 subFa();
 document.querySelectorAll('#faSeg button').forEach(b=>b.classList.toggle('on',b.dataset.fa===faMode));
 $('faArsiv').hidden=faMode!=='arsiv';$('faTablo').hidden=faMode!=='tablo';
 if(!faTx){H('faList','<p class="empty">Yükleniyor…</p>');$('faSub').textContent='';return}
 const all=[...faTx].sort(faSort);const tot=all.reduce((x,t)=>x+t.amount,0);
 $('faSub').textContent=all.length?all.length+' ödeme · '+fmt(tot):'';
 if(faMode==='arsiv'){
  const names=[...new Set(all.map(faName))];if(faSel!=='all'&&!names.includes(faSel))faSel='all';
  H('faChips',all.length?['all',...names].map(n=>'<button type="button" class="chip'+(n===faSel?' on':'')+'" data-fan="'+esc(n)+'">'+esc(n==='all'?'Tümü':n)+'</button>').join(''):'');
  const list=faSel==='all'?all:all.filter(t=>faName(t)===faSel);
  let h='',last='';list.slice(0,faN).forEach(t=>{const m=t.month||t.date.slice(0,7);if(m!==last){last=m;const ms=list.filter(x=>(x.month||x.date.slice(0,7))===m).reduce((x,y)=>x+y.amount,0);h+='<div class="day"><span>'+esc(mLabel(m))+'</span><span>'+esc(fmt(ms))+'</span></div>'}h+=faRow(t)});
  H('faList',h||'<p class="empty">Henüz ödenmiş fatura yok. Yukarıdaki listeden "Öde"ye bastığınız her fatura burada tarihi, saati, tutarı ve ödeyen kişiyle saklanır.</p>');
  $('faMore').hidden=list.length<=faN;return}
 // aylık tablolar
 const byM={};all.forEach(t=>{const m=t.month||t.date.slice(0,7);const n=faName(t);(byM[m]=byM[m]||{tot:0,n:{},c:0});byM[m].tot+=t.amount;byM[m].c++;byM[m].n[n]=(byM[m].n[n]||0)+t.amount});
 const cur=today().slice(0,7);const months=Object.keys(byM).sort().reverse();
 const last12=[...Array(12)].map((_,i)=>shift(cur,-i)).filter(m=>m<=cur);
 const full=last12.filter(m=>m!==cur&&byM[m]);
 const avg=full.length?full.reduce((x,m)=>x+byM[m].tot,0)/full.length:0;
 const mx=last12.filter(m=>byM[m]).sort((a,b)=>byM[b].tot-byM[a].tot)[0];
 $('faNow').textContent=fmt(byM[cur]?.tot||0);$('faAvg').textContent=avg?fmt(Math.round(avg)):'—';$('faMax').textContent=mx?fmt(byM[mx].tot):'—';$('faMaxL').textContent=(mx?'En yüksek · '+MONTHS[+mx.slice(5)-1].slice(0,3):'En yüksek ay');
 const chartM=last12.slice(0,12).filter((m,i)=>byM[m]||i<6).reverse();const top=Math.max(1,...chartM.map(m=>byM[m]?.tot||0));
 H('faChart',all.length?chartM.map(m=>'<div class="faBar'+(m===month?' cur':'')+'"><span>'+MONTHS[+m.slice(5)-1].slice(0,3)+' '+m.slice(2,4)+'</span><i style="width:'+((byM[m]?.tot||0)/top*100).toFixed(1)+'%"></i><b>'+esc(fmt(byM[m]?.tot||0))+'</b></div>').join(''):'<p class="empty">Ödeme yapıldıkça aylık toplamlar burada çizilir.</p>');
 // fatura bazında: son 12 ayın toplamı, ortalaması, en düşük ve en yüksek
 const bb={};last12.forEach(m=>{if(!byM[m])return;for(const n in byM[m].n){(bb[n]=bb[n]||[]).push(byM[m].n[n])}});
 const rows=Object.entries(bb).map(([n,v])=>({n,sum:v.reduce((x,y)=>x+y,0),avg:v.reduce((x,y)=>x+y,0)/v.length,min:Math.min(...v),max:Math.max(...v)})).sort((a,b)=>b.sum-a.sum);
 const s12=rows.reduce((x,r)=>x+r.sum,0)||1;
 H('faByBill',rows.length?'<tr><th>Fatura</th><th>Ortalama</th><th>En düşük</th><th>En yüksek</th><th>Pay</th></tr>'+rows.map(r=>'<tr><td>'+esc(r.n)+'</td><td>'+esc(fmt(Math.round(r.avg)))+'</td><td>'+esc(fmt(r.min))+'</td><td>'+esc(fmt(r.max))+'</td><td>%'+Math.round(r.sum/s12*100)+'</td></tr>').join('')+'<tr class="tot"><td>Toplam</td><td>'+esc(fmt(Math.round(rows.reduce((x,r)=>x+r.avg,0))))+'</td><td></td><td></td><td>%100</td></tr>':'<tr><td class="empty">Henüz veri yok</td></tr>');
 H('faMonths',months.slice(0,faMN).map(m=>{const o=byM[m],pv=byM[shift(m,-1)];let ch='';
  if(pv&&pv.tot){const d=Math.round((o.tot-pv.tot)/pv.tot*100);ch='<small class="'+(d>0?'up':d<0?'dn':'')+'">geçen aya göre '+(d>0?'▲ %'+d:d<0?'▼ %'+(-d):'aynı')+'</small>'}
  const ns=Object.entries(o.n).sort((a,b)=>b[1]-a[1]);
  return '<div class="card"><div class="faMh"><b>'+esc(mLabel(m))+'</b><div><span>'+esc(fmt(o.tot))+'</span>'+ch+'</div></div><table class="faT"><tr><th>Fatura</th><th>Tutar</th><th>Pay</th></tr>'+
   ns.map(([n,v])=>{const p=Math.round(v/o.tot*100);return '<tr><td>'+esc(n)+'</td><td>'+esc(fmt(v))+'</td><td><span class="shr"><i style="width:'+Math.max(3,p*0.5)+'px"></i>%'+p+'</span></td></tr>'}).join('')+
   '<tr class="tot"><td>Toplam · '+o.c+' ödeme</td><td>'+esc(fmt(o.tot))+'</td><td></td></tr></table></div>'}).join(''));
 $('faMoreM').hidden=months.length<=faMN}
$('faSeg').onclick=e=>{const b=e.target.closest('[data-fa]');if(b){faMode=b.dataset.fa;renderFa()}};
$('faChips').onclick=e=>{const b=e.target.closest('[data-fan]');if(b){faSel=b.dataset.fan;faN=25;renderFa()}};
$('faMore').onclick=()=>{faN+=50;renderFa()};$('faMoreM').onclick=()=>{faMN+=6;renderFa()};
/* iPhone takvimine aylık tekrarlayan fatura hatırlatıcıları (.ics) */
$('icsBtn').onclick=()=>{
 if(!bills.length)return toast('Önce fatura ekleyin');
 const d=new Date(),stamp=d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const icsEsc=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,' ');
 let out='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Aile Butce//TR\r\nCALSCALE:GREGORIAN\r\n';
 bills.forEach(b=>{const day=Math.min(28,b.dueDay);let y=d.getFullYear(),m=d.getMonth();if(day<d.getDate()){m++;if(m>11){m=0;y++}}
  out+='BEGIN:VEVENT\r\nUID:'+b.id+'@aile-butce\r\nDTSTAMP:'+stamp+'\r\nDTSTART;VALUE=DATE:'+y+pad(m+1)+pad(day)+'\r\nRRULE:FREQ=MONTHLY;BYMONTHDAY='+(b.dueDay>28?-1:b.dueDay)+'\r\n'+
   'SUMMARY:'+icsEsc(b.name+' faturası son gün ('+fmt(b.amount)+')')+'\r\n'+
   'BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:'+icsEsc(b.name+' faturası 2 gün sonra')+'\r\nTRIGGER:-P1DT15H\r\nEND:VALARM\r\n'+
   'BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:'+icsEsc(b.name+' faturası bugün son gün')+'\r\nTRIGGER:PT9H\r\nEND:VALARM\r\nEND:VEVENT\r\n'});
 out+='END:VCALENDAR\r\n';
 saveFile('fatura-hatirlaticilari.ics',out,'text/calendar',true)};

render();
/* + düğmesi: aşağı kaydırırken listedeki tutarların önünden çekilir, yukarı kaydırınca geri gelir */
{let lastY=scrollY,tk=0;addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;const y=scrollY,f=$('addBtn');
 if(Math.abs(y-lastY)<8)return;f.classList.toggle('away',y>lastY&&y>120&&innerHeight+y<document.documentElement.scrollHeight-40);lastY=y})},{passive:true})}
/* ---------- sürüm ve güncelleme ----------
   SURUM, sw.js içindeki SURUM ile aynı olmalı. Her güncellemede ikisi birlikte artar ve YENILIK'e kısa not eklenir. */
$('verInfo').textContent='Sürüm '+SURUM;
function showNew(){if(document.querySelector('.gate.on')||document.querySelector('.sheetBg.on'))return;
 $('newT').textContent='Yenilikler · Sürüm '+SURUM;H('newBody',(YENILIK[SURUM]||[]).map(x=>'<li>'+esc(x)+'</li>').join(''));openSheet('newSheet')}
function applyUpd(){const w=swReg?.waiting;if(!w)return false;updWant=true;w.postMessage('guncelle');setTimeout(()=>location.reload(),4000);return true}
function updFound(){updReady=true;const sp=$('splash');if(sp&&!sp.classList.contains('off')){applyUpd();return}$('upd').hidden=false}
const chkUpd=()=>{if(swReg&&navigator.onLine)return swReg.update().catch(()=>{});return Promise.resolve()};
$('upd').onclick=()=>{$('upd').hidden=true;applyUpd()||location.reload()};
$('gUpdGo').onclick=async()=>{await chkUpd();setTimeout(()=>{applyUpd()||location.reload()},1500)};
$('verChk').onclick=async()=>{if(updReady){applyUpd();return}const b=$('verChk');b.disabled=true;b.textContent='Denetleniyor…';
 if(!navigator.onLine){toast('İnternet yok; bağlanınca kendiliğinden denetlenir');b.disabled=false;b.textContent='Güncellemeleri denetle';return}
 await chkUpd();setTimeout(()=>{b.disabled=false;b.textContent='Güncellemeleri denetle';if(!updReady)toast('Uygulama güncel (Sürüm '+SURUM+')')},2500)};
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updWant){updWant=false;location.reload()}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{swReg=reg;
  const watch=w=>w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)updFound()});
  if(reg.waiting&&navigator.serviceWorker.controller)updFound();
  watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing))}).catch(()=>{});
 // Uygulama öne her geldiğinde ve açık kaldıkça yarım saatte bir yeni sürüm var mı bakılır.
 // Uygulamadan çıkılırken (açık bir form yoksa) hazır güncelleme kendiliğinden uygulanır.
 document.addEventListener('visibilitychange',()=>{badgeSoon();if(document.visibilityState==='visible'){chkUpd();subsSoon()}else if(updReady&&!document.querySelector('.sheetBg.on'))applyUpd()});
 setInterval(chkUpd,30*60*1000);
}
// Oturum ve veriler bu cihazda kalıcı saklansın (tarayıcı yer açmak için silmesin)
try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}
