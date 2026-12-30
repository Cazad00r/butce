// Aile bütçe defteri: Firebase (Auth + Firestore) ile çalışan, Claude'dan bağımsız uygulama.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,sendPasswordResetEmail,signOut}
  from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,getDoc,setDoc,updateDoc,
  onSnapshot,getDocs,query,where,orderBy,limit,arrayUnion,serverTimestamp,increment,writeBatch,runTransaction,waitForPendingWrites,FieldPath}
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
const KREDI={id:'kredi',em:'🏦',n:'Krediler',c:'#455a64',kind:'out'};let hasLoans=()=>false;
function rebuildCats(h){
 ALLCATS=Array.isArray(h?.cats)&&h.cats.length?h.cats:[...DEF_OUT,...DEF_IN];
 if(!ALLCATS.some(c=>c.id==='abonelik'))ALLCATS=[...ALLCATS,{id:'abonelik',em:'🔁',n:'Abonelikler',c:'#c2255c',kind:'out'}];
 if(hasLoans()&&!ALLCATS.some(c=>c.id==='kredi'))ALLCATS=[...ALLCATS,KREDI];
 CATS_OUT=ALLCATS.filter(c=>c.kind==='out'&&!c.hidden);CATS_IN=ALLCATS.filter(c=>c.kind==='in'&&!c.hidden);
 CAT={};ALLCATS.forEach(c=>CAT[c.id]=c);
 CAT.xfer={id:'xfer',n:'Kart borcu ödemesi',c:'#6f6860'};CAT.goal={id:'goal',n:'Birikim',c:'#1f7a4d',em:'🎯'};CAT.adj={id:'adj',n:'Bakiye düzeltme',c:'#6f6860'};CAT.tr={id:'tr',ic:'xfer',n:'Hesaplar arası aktarma',c:'#3b5bdb'};if(!CAT.kredi)CAT.kredi=KREDI;
 if(!CAT.diger)CAT.diger={id:'diger',n:'Diğer',c:'#6b645d'}}
const catId=c=>CAT[c]?c:'diger';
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
const fmt=n=>{n=Math.round((n||0)*100)/100;const v=(Math.abs(n)%1?NF2:NF0).format(Math.abs(n));return (n<0?'−':'')+v+'\u00A0₺'};
const sfmt=n=>((n=Math.round((n||0)*100)/100)>0?'+':n<0?'−':'')+fmt(Math.abs(n));
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const mKey=(y,m)=>y+'-'+pad(m+1);
const shift=(key,k)=>{let [y,m]=key.split('-').map(Number);m=m-1+k;y+=Math.floor(m/12);m=((m%12)+12)%12;return mKey(y,m)};
const mLabel=key=>{const [y,m]=key.split('-');return MONTHS[+m-1]+' '+y};
const sayi=v=>{if(typeof v==='number')return v;let s=String(v??'').replace(/−/g,'-').replace(/[^\d.,-]/g,'');const c=s.lastIndexOf(','),d=s.lastIndexOf('.');
 if(c>=0&&d>=0)s=c>d?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');else if(c>=0)s=s.indexOf(',')===c?s.replace(',','.'):s.replace(/,/g,'');else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return parseFloat(s)};
const num=v=>{const x=sayi(v);return isFinite(x)&&x>=0?Math.round(x*100)/100:0};
const snum=v=>{const x=sayi(v);return isFinite(x)?Math.round(x*100)/100:0};
const numL=v=>num(String(v??'').replace(',','.').replace(/^(\d+)\.(\d{2})\d+$/,'$1.$2')); // litre: 45,123 → 45,12
// Tutar kutuları metin alanıdır: virgül ve binlik nokta kabul edilir, harf kabul edilmez; koda sayı yazılınca virgüllü görünür
const paraV=n=>typeof n==='number'?String(Math.round(n*100)/100).replace('.',','):n;
{const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');document.querySelectorAll('input[data-para]').forEach(e=>Object.defineProperty(e,'value',{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,paraV(v))}}))}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||t.dataset.para===undefined)return;const v=t.value,c=v.replace(t.id==='acBal'?/[^\d.,\-−]/g:/[^\d.,]/g,'');if(c!==v)t.value=c},true);
// Aynı form art arda iki kez gönderilemez (hızlı çift dokunma ikinci bir kayıt açmasın)
document.addEventListener('submit',e=>{const f=e.target,s=f.closest('.sheetBg');if(!s)return;const n=Date.now();if(!s.classList.contains('on')||n-(f._son||0)<500){e.preventDefault();e.stopImmediatePropagation();return}f._son=n},true);
const hm=ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
const dShort=s=>{const d=new Date(s+'T12:00');return d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3)};
const dLong=ms=>{const d=new Date(ms);return d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()+', '+hm(ms)};
const dayKey=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const dayLbl=k=>{const t=today();if(k===t)return 'Bugün';const y=new Date();y.setDate(y.getDate()-1);if(k===dayKey(y))return 'Dün';const d=new Date(k+'T12:00');return d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()};
const hideSplash=()=>{const e=$('splash');if(!e||e.classList.contains('off'))return;e.classList.add('off');setTimeout(()=>{e.remove();kutCheck()},400);if(pendNew){pendNew=false;setTimeout(showNew,600)}};
const spSave=o=>{try{const v=JSON.parse(localStorage.getItem('splash')||'{}');localStorage.setItem('splash',JSON.stringify(Object.assign(v,o)))}catch(e){}};
/* ---------- sürüm (sw.js ile aynı) ---------- */
const SURUM='1.1.0';
const YENILIK={'1.1.0':["# Kayıt eklerken", "Tutar kutusunda hesap makinesi: 125 + 48,50 gibi yazın, toplamı kendisi bulsun.", "Etiketler: tatil, yılbaşı gibi etiketlerle kategoriler arası toplam görün.", "Fiş fotoğrafı ekleyin; eşiniz de görür.", "Aynı kayıt ikinci kez girilirse, eşiniz girmiş olsa bile, uygulama önce sorar.", "Kayda dokununca Emoji ve Detaylar düğmeleri açılır. Detaylar, resim olarak gönderilebilen bir fiş gibi görünür.", "# Özet ve Raporlar", "Özet sayfası Genel ve Raporlar olarak ikiye ayrıldı.", "Ay raporu, ayın ve yılın filmi, iki ayı karşılaştırma ve tek sayfalık PDF.", "En çok nereye ödediğinizi gösteren liste.", "# Hesaplar", "Üç sekme: Hesaplar, Borçlar, Birikim.", "Toplam varlık: hesaplar ve birikim, eksi kart ve kredi borcu, ay ay grafikle.", "Kredi takibi: taksit günü gelince kendiliğinden ödenir, kalan borç ve bitiş ayı görünür.", "Kendi hesaplarınız arasında aktarma; gelir ya da gider sayılmaz.", "# Faturalar, araç ve garanti", "Araç defteri: yakıt tüketimi, km başı yakıt, muayene ve sigorta günleri.", "Garanti takibi: süresi bitmeden hatırlatır.", "Fatura öderken tarihi seçebilirsiniz. Geçen aydan kalan ödenmemiş fatura yeni ayda da görünür.", "Üç ayda bir, kullanılmayan abonelikler sorulur.", "# Alışveriş", "Sık aldıklarınız tek dokunuşla listeye eklenir. Listede olan ürün ikinci kez yazılmaz.", "# Excel", "Hareketler sayfasındaki Excel indir düğmesi uygulamanın tamamını verir: kayıtlar, hesaplar, krediler, taksitler, birikim, varlık, bütçe, araç, garanti, etiketler, işlem geçmişi ve her ayın dökümü. İlk sayfada içindekiler var.", "# Görünüm", "Yenilenen simgeler, grafikler, kategoriler ve kayıt paneli.", "Dört yeni tema: Gece mavisi, Zümrüt, Bordo, Lavanta. Yazı boyutu ayarı ve bilgisayarda geniş ekran.", "Hedefe ulaşınca ve ayı limitin altında bitirince küçük bir kutlama.", "Bildirimler için sessiz saatler (Ayarlar, Profil).", "# Hesaplama ve güvenlik", "Hesap denetimi (Ayarlar, Genel): bütün kayıtlar baştan toplanır, bakiyelerle karşılaştırılır. Ayda bir kendiliğinden de çalışır.", "İkiniz aynı kaydı aynı anda değiştirseniz, silseniz ya da aynı faturayı ödeseniz de para bir kez işlenir.", "Kart ekstresi artık önceki dönemden kalan borcu da sayar.", "Ay ortasında karşılaştırma, geçen ayın aynı günlerine göre yapılır.", "Tutarlar 1.250,50 biçiminde yazılabilir."],'1.0.12':['Yenilenen görünüm: gelir, gider ve net büyük bütçe kartının içinde; hesaplar gerçek kart gibi, simgeler, grafikler ve tablolar baştan çizildi.','Bir kayda dokununca altında iki düğme açılır: Emoji ile tepki verin, Detaylar ile kaydın tüm bilgilerini görün.','Kategoriye dokununca o kategorinin kayıtları açılır; Son 6 ay grafiğinde bir aya dokununca o ayın rakamları görünür.','Kayıt ekleme paneli yenilendi: büyük tutar alanı, Bugün/Dün düğmeleri ve kayıttan sonra hesapta ne kalacağı.','Excel indir: Hareketler sayfasının en üstünde tüm kayıtlar, Son 6 ay ve Yıllık görünümün altında o dönem. Ay ay, gün gün, kategori, kişi, hesap ve fatura sayfaları tek dosyada.','Bütçe çubuğundaki beyaz çizgi ayın neresinde olduğunuzu gösterir.'],'1.0.11':['Alışveriş listesi artık alt menüde kendi sayfasında; menüdeki sayı alınacak ürün sayısını gösterir.','Birikim hedefleri Hesaplar sayfasının altına taşındı.'],'1.0.10':['Bildirimler daha güvenilir: uygulama her açılışta telefonun bildirim kaydını kontrol eder, değişmişse kendiliğinden günceller. Böylece eşinizin işlemleri bildirimi kaçmaz.'],'1.0.9':['Zamanlı hatırlatmalar: fatura ve kart son ödeme günü yaklaşınca, abonelik ödemesinden bir gün önce, bütçenin %80’i ve %100’ü dolunca ve haftalık özet için telefonunuza bildirim gelir. Saati ve günleri Ayarlar › Profil › Bildirimler’den ikiniz birlikte ayarlayabilirsiniz.'],'1.0.8':['Telefon bildirimleri: eşiniz kayıt eklediğinde, fatura ödediğinde, listeye ürün eklediğinde ya da kaydınıza tepki verdiğinde telefonunuza bildirim gelir; simgede okunmamış sayısı görünür. Ayarlar › Profil › Bildirimler’den açın.'],'1.0.7':['Emojiyle tepki: eşinizin eklediği bir kayda bir kez dokunun ve ❤️ 👍 😂 gibi bir tepki seçin; tepki kaydın yanında küçük olarak görünür.','Düzenleme artık her yerde aynı: kayıt, fatura, abonelik ve hedef satırını sola kaydırıp “Düzenle”ye dokunun.','Açılan pencereler artık yana kaymıyor, yalnızca aşağı-yukarı hareket ediyor.','Pencerelerdeki × kapatma düğmesi daha büyük ve daha belirgin.'],'1.0.6':['Alışveriş listesi bildirimi artık ekranın üstünden kayarak açılır, birkaç saniye sonra kendiliğinden kapanır (yukarı kaydırarak da kapatabilirsiniz). × ya da listeyi açmak bildirimi tamamen kapatır.','Kesilen bilgi satırları (kart kesim günü, taksit, hedef birikimi, abonelik günü) artık sığmazsa iki satıra iner, tamamı okunur.'],'1.0.5':['Alışveriş listesi bildirimi düzeltildi: eşinizin son 3 günde eklediği ürünler ana ekranda bildirilir.'],'1.0.4':['Üyeler: “Henüz görülmedi” hatası düzeltildi; son görülme zamanı artık son yapılan işlemden de alınır.'],'1.0.3':['Ayarlar › Üyeler: her üyenin yanında yeşil “Çevrimiçi” işareti ya da son görülme zamanı görünür.','Faturalar: ödenen faturalar artık “Bu ay ödenecek” listesinde ve toplamında yer almaz; ayrı “Bu ay ödenenler” bölümünde gerçekten ödenen tutarla görünür.'],'1.0.2':['Büyük tutarlar artık kutulardan taşmıyor: sığmayan rakamlar otomatik küçülür.','Hedefler: yeni hedef kaydedilemiyordu, düzeltildi.','Alışveriş listesi: eşiniz ürün eklediğinde ana ekranda bildirim çıkar; × ile kapatabilirsiniz.'],'1.0.1':['Test güncellemesi: otomatik güncelleme sistemi telefonunuzda çalışıyor ✓','Ayarlar › Profil\'de sürüm numarası artık 1.0.1 görünür.'],'1.0.0':['Yeni açılış ekranı: uygulama, veriler ve görseller hazır olunca açılır; sekmeler arası geçiş anında.','Yenilenen giriş ve kayıt ekranı; yalnızca aile e-postaları hesap açabilir.','Bir kez giriş yeterli: çıkış yapmadıkça tekrar sorulmaz.','Otomatik güncelleme: yeni sürümler kendiliğinden gelir.']};
const cmpV=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
let swReg=null,updReady=false,updWant=false,pendNew=false;
try{const seen=localStorage.getItem('surum');pendNew=!!(seen&&seen!==SURUM&&YENILIK[SURUM]);localStorage.setItem('surum',SURUM)}catch(e){}
document.querySelectorAll('.gImg').forEach(i=>{if(!i.src)i.src=document.getElementById('spImg')?.src||document.getElementById('bImg')?.src||''});
/* Açılış: ekran, tüm veriler + yazı tipleri + görseller hazır olana ve sekmeler önceden çizilene kadar kalır */
let boot=null;
function bootStart(){boot={need:new Set(['house','tx','bills','accounts','recur','goals','subs']),done:false};const b=boot;setTimeout(()=>bootEnd(b),6000)}
function bootMark(k){if(!boot)return;boot.need.delete(k);if(!boot.done&&!boot.need.size)bootEnd(boot)}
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
/* çizgi simgeler (Lucide, ISC lisansı): kayıtlı emojiler aynı kalır, ekranda karşılığı olan çizgi simge gösterilir */
const GI={"download":"<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>","sheet":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><line x1=\"3\" x2=\"21\" y1=\"9\" y2=\"9\"/><line x1=\"3\" x2=\"21\" y1=\"15\" y2=\"15\"/><line x1=\"9\" x2=\"9\" y1=\"9\" y2=\"21\"/><line x1=\"15\" x2=\"15\" y1=\"9\" y2=\"21\"/>","life-buoy":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.93 4.93 4.24 4.24\"/><path d=\"m14.83 9.17 4.24-4.24\"/><path d=\"m14.83 14.83 4.24 4.24\"/><path d=\"m9.17 14.83-4.24 4.24\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/>","apple":"<path d=\"M12 6.528V3a1 1 0 0 1 1-1\"/><path d=\"M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21\"/>","archive":"<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\"/><path d=\"M10 12h4\"/>","arrow-left-right":"<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","baby":"<path d=\"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5\"/><path d=\"M15 12h.01\"/><path d=\"M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1\"/><path d=\"M9 12h.01\"/>","banknote":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>","beef":"<path d=\"M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3\"/><path d=\"m18.5 6 1.754 3.5a6.48 6.48 0 0 1-1.854 8.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5\"/><circle cx=\"12.5\" cy=\"8.5\" r=\"2.5\"/>","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","blocks":"<path d=\"M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2\"/><rect x=\"14\" y=\"2\" width=\"8\" height=\"8\" rx=\"1\"/>","book-open":"<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>","brush-cleaning":"<path d=\"m16 22-1-4\"/><path d=\"M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1\"/><path d=\"M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z\"/><path d=\"m8 22 1-4\"/>","building-2":"<path d=\"M10 12h4\"/><path d=\"M10 8h4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\"/><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\"/>","bus":"<path d=\"M8 6v6\"/><path d=\"M15 6v6\"/><path d=\"M2 12h19.6\"/><path d=\"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/><path d=\"M9 18h5\"/><circle cx=\"16\" cy=\"18\" r=\"2\"/>","calendar-days":"<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M8 13h.01\"/><path d=\"M12 13h.01\"/><path d=\"M16 13h.01\"/><path d=\"M8 17h.01\"/><path d=\"M12 17h.01\"/><path d=\"M16 17h.01\"/>","car":"<path d=\"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2\"/><circle cx=\"7\" cy=\"17\" r=\"2\"/><path d=\"M9 17h6\"/><circle cx=\"17\" cy=\"17\" r=\"2\"/>","car-taxi-front":"<path d=\"M10 2h4\"/><path d=\"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8\"/><path d=\"M7 14h.01\"/><path d=\"M17 14h.01\"/><rect width=\"18\" height=\"8\" x=\"3\" y=\"10\" rx=\"2\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","cat":"<path d=\"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7s4.72.23 6.5 2.23A9 9 0 0 1 12 5\"/><path d=\"M8 14v.5\"/><path d=\"M16 14v.5\"/><path d=\"M11.25 16.25h1.5L12 17z\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","cigarette":"<path d=\"M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14\"/><path d=\"M18 8c0-2.5-2-2.5-2-5\"/><path d=\"M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M22 8c0-2.5-2-2.5-2-5\"/><path d=\"M7 12v4\"/>","circle-parking":"<path d=\"M9 12h4a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V16\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","clapperboard":"<path d=\"m12.296 3.464 3.02 3.956\"/><path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\"/><path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"m6.18 5.276 3.1 3.899\"/>","cloud":"<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9\"/>","coffee":"<path d=\"M10 2v2\"/><path d=\"M14 2v2\"/><path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\"/><path d=\"M6 2v2\"/>","coins":"<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\"/><path d=\"M15 6h1v4\"/><path d=\"m6.134 14.768.866-.5 2 3.464\"/><circle cx=\"16\" cy=\"8\" r=\"6\"/>","credit-card":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\"/><path d=\"M6 14h2\"/>","croissant":"<path d=\"M10.2 18H4.774a1.5 1.5 0 0 1-1.352-.97 11 11 0 0 1 .132-6.487\"/><path d=\"M18 10.2V4.774a1.5 1.5 0 0 0-.97-1.352 11 11 0 0 0-6.486.132\"/><path d=\"M18 5a4 3 0 0 1 4 3 2 2 0 0 1-2 2 10 10 0 0 0-5.139 1.42\"/><path d=\"M5 18a3 4 0 0 0 3 4 2 2 0 0 0 2-2 10 10 0 0 1 1.42-5.14\"/><path d=\"M8.709 2.554a10 10 0 0 0-6.155 6.155 1.5 1.5 0 0 0 .676 1.626l9.807 5.42a2 2 0 0 0 2.718-2.718l-5.42-9.807a1.5 1.5 0 0 0-1.626-.676\"/>","dog":"<path d=\"M11.25 16.25h1.5L12 17z\"/><path d=\"M16 14v.5\"/><path d=\"M4.42 11.247A13.2 13.2 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.7 11.7 0 0 0-.493-3.309\"/><path d=\"M8 14v.5\"/><path d=\"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.5 7.5 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5\"/>","droplet":"<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7\"/>","dumbbell":"<path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\"/><path d=\"m2.5 21.5 1.4-1.4\"/><path d=\"m20.1 3.9 1.4-1.4\"/><path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\"/><path d=\"m9.6 14.4 4.8-4.8\"/>","file-text":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","flame":"<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\"/>","footprints":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>","fuel":"<path d=\"M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5\"/><path d=\"M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16\"/><path d=\"M2 21h13\"/><path d=\"M3 9h11\"/>","gamepad-2":"<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/><line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/><line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/><line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/><path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\"/>","gem":"<path d=\"M10.5 3 8 9l4 13 4-13-2.5-6\"/><path d=\"M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z\"/><path d=\"M2 9h20\"/>","gift":"<path d=\"M12 7v14\"/><path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\"/><rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>","graduation-cap":"<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\"/><path d=\"M22 10v6\"/><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\"/>","hamburger":"<path d=\"M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25\"/><path d=\"M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2\"/><path d=\"M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2\"/><path d=\"m6.67 12 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\"/>","heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>","history":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","hospital":"<path d=\"M12 7v4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M14 9h-4\"/><path d=\"M18 11h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2\"/><path d=\"M18 21V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16\"/>","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","key-round":"<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","landmark":"<path d=\"M10 18v-7\"/><path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/>","laptop":"<path d=\"M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z\"/><path d=\"M20.054 15.987H3.946\"/>","layout-grid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","milk":"<path d=\"M8 2h8\"/><path d=\"M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2\"/><path d=\"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0\"/>","music":"<path d=\"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/><circle cx=\"6\" cy=\"19\" r=\"3\"/>","package":"<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><path d=\"m7.5 4.27 9 5.15\"/>","palette":"<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","party-popper":"<path d=\"M10 2.015a3 3 0 0 1 .836 3.216\"/><path d=\"M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2\"/><path d=\"M15 2h.01\"/><path d=\"M21 16h.01\"/><path d=\"M22 11.764a3 3 0 0 0-4.246.247\"/><path d=\"M22 7h.01\"/><path d=\"M3.828 15.828 8.13 20.13\"/><path d=\"m5.46 11.462 7.001 7\"/><path d=\"M6 3h.01\"/><path d=\"M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z\"/>","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","pill":"<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7\"/><path d=\"m8.5 8.5 7 7\"/>","pin":"<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>","pizza":"<path d=\"m12 14-1 1\"/><path d=\"m13.75 18.25-1.25 1.42\"/><path d=\"M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12\"/><path d=\"M18.8 9.3a1 1 0 0 0 2.1 7.7\"/><path d=\"M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z\"/>","plane":"<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2\"/>","plug":"<path d=\"M12 22v-5\"/><path d=\"M15 8V2\"/><path d=\"M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z\"/><path d=\"M9 8V2\"/>","receipt":"<path d=\"M12 17V7\"/><path d=\"M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8\"/><path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\"/>","repeat":"<path d=\"m17 2 4 4-4 4\"/><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/><path d=\"m7 22-4-4 4-4\"/><path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/>","salad":"<path d=\"M19.496 12a2.5 2.5 0 0 0 .399-2.214A2 2 0 0 0 20.32 6.5 2 2 0 0 0 19 3a2 2 0 0 0-1.5.68 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 12l4-4\"/><path d=\"M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z\"/><path d=\"M7 21h10\"/><path d=\"M9.85 6.907A3.5 3.5 0 0 0 5.05 12\"/>","scissors":"<circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M8.12 8.12 12 12\"/><path d=\"M20 4 8.12 15.88\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M14.8 14.8 20 20\"/>","settings":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","shirt":"<path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23\"/>","shopping-bag":"<path d=\"M16 10a4 4 0 0 1-8 0\"/><path d=\"M3.103 6.034h17.794\"/><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\"/>","shopping-basket":"<path d=\"m15 11-1 9\"/><path d=\"m19 11-4-7\"/><path d=\"M2 11h20\"/><path d=\"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4\"/><path d=\"M4.5 15.5h15\"/><path d=\"m5 11 4-7\"/><path d=\"m9 11 1 9\"/>","shopping-cart":"<path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\"/><path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\"/><circle cx=\"18\" cy=\"20\" r=\"2\"/><circle cx=\"8\" cy=\"20\" r=\"2\"/>","sliders-horizontal":"<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>","smartphone":"<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>","smile":"<path d=\"M15 10V9\"/><path d=\"M16.472 15a6 6 0 0 1-8.943 0\"/><path d=\"M9 10V9\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","sofa":"<path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\"/><path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/><path d=\"M4 18v2\"/><path d=\"M20 18v2\"/><path d=\"M12 4v9\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","spray-can":"<path d=\"m12 19 8-3\"/><path d=\"M14 6h-2\"/><path d=\"M18 8.172V5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.172\"/><path d=\"m20 11-8 3\"/><path d=\"M20 20a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-9a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3z\"/><path d=\"M4 10h.01\"/><path d=\"M4 2h.01\"/><path d=\"M4 6h.01\"/><path d=\"M8 4h.01\"/><path d=\"M8 8h.01\"/>","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\"/>","stethoscope":"<path d=\"M11 2v2\"/><path d=\"M5 2v2\"/><path d=\"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1\"/><path d=\"M8 15a6 6 0 0 0 12 0v-3\"/><circle cx=\"20\" cy=\"10\" r=\"2\"/>","target":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","tree-palm":"<path d=\"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4\"/><path d=\"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3\"/><path d=\"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35\"/><path d=\"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14\"/>","trending-up":"<path d=\"M16 7h6v6\"/><path d=\"m22 7-8.5 8.5-5-5L2 17\"/>","tv":"<path d=\"m17 2-5 5-5-5\"/><rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\"/>","user":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/><circle cx=\"12\" cy=\"7\" r=\"4\"/>","users":"<path d=\"M14 22v-1a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v1\"/><path d=\"M22 16v-1a3 3 0 0 0-3-3h-4\"/><circle cx=\"16\" cy=\"5\" r=\"3\"/><circle cx=\"8\" cy=\"11\" r=\"3\"/>","utensils":"<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\"/><path d=\"M7 2v20\"/><path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7\"/>","volleyball":"<path d=\"M11 7a16 16 20 0 1 10.98 4.362\"/><path d=\"M12 12a13 13 0 0 1-8.66 5\"/><path d=\"M16.83 13.634a16 16 0 0 1-9.267 7.328\"/><path d=\"M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10\"/><path d=\"M8.17 15.366a16 16 0 0 1-1.713-11.69\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>","wifi":"<path d=\"M12 20h.01\"/><path d=\"M2 8.82a15 15 0 0 1 20 0\"/><path d=\"M5 12.859a10 10 0 0 1 14 0\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/>","wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\"/>","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","tag":"<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","trophy":"<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\"/><path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\"/><path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\"/><path d=\"M4 22h16\"/><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\"/><path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\"/>","trending-down":"<path d=\"M16 17h6v-6\"/><path d=\"m22 17-8.5-8.5-5 5L2 7\"/>","store":"<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\"/><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\"/><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\"/>","piggy-bank":"<path d=\"M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z\"/><path d=\"M16 10h.01\"/><path d=\"M2 8v1a2 2 0 0 0 2 2h1\"/>","calendar-check":"<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"m9 15 2 2 4-4\"/>","chart-pie":"<path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\"/><path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\"/>","leaf":"<path d=\"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20\"/><path d=\"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13\"/>","camera":"<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>","send":"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\"/><path d=\"M20.7 3.3 9.34 14.66\"/>","git-compare":"<circle cx=\"18\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M13 6h3a2 2 0 0 1 2 2v7\"/><path d=\"M11 18H8a2 2 0 0 1-2-2V9\"/>","file-down":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M12 18v-6\"/><path d=\"m9 15 3 3 3-3\"/>","image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>"};
const GE={"🛟":"life-buoy","🧾":"receipt","💡":"lightbulb","💧":"droplet","🔥":"flame","📶":"wifi","📱":"smartphone","🏠":"house","🔑":"key-round","🛒":"shopping-cart","🧺":"shopping-basket","🥖":"croissant","🥩":"beef","🍎":"apple","🥦":"salad","🧀":"utensils","🍼":"milk","⛽":"fuel","🚗":"car","🚌":"bus","🚕":"car-taxi-front","🅿":"circle-parking","🔧":"wrench","🚬":"cigarette","☕":"coffee","🍽":"utensils","🍔":"hamburger","🍕":"pizza","🛍":"shopping-bag","👕":"shirt","👟":"footprints","💄":"sparkles","📦":"package","💻":"laptop","🎮":"gamepad-2","🎬":"clapperboard","🎁":"gift","💊":"pill","🏥":"hospital","🦷":"stethoscope","🩺":"stethoscope","📚":"book-open","✏":"pencil","🎓":"graduation-cap","👶":"baby","🧸":"blocks","🐶":"dog","🐱":"cat","✈":"plane","🏖":"tree-palm","⚽":"volleyball","🏋":"dumbbell","💇":"scissors","🧹":"brush-cleaning","🧴":"spray-can","🔌":"plug","📌":"pin","💳":"credit-card","🏦":"landmark","💰":"wallet","💵":"banknote","📈":"trending-up","🪙":"coins","🎉":"party-popper","❤":"heart","⭐":"star","🔁":"repeat","⚡":"zap","🌐":"globe","🏢":"building-2","📺":"tv","🛡":"shield-check","🎯":"target","🛋":"sofa","💍":"gem","🎵":"music","☁":"cloud","✨":"sparkles","🗂":"archive"};
const gi=n=>GI[n]?'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true">'+GI[n]+'</svg>':'';
const ge=e=>gi(GE[String(e||'').replace(/\uFE0F/g,'')]);
const tile=(e,col)=>{const g=ge(e);return '<span class="ci '+(g?'gl':'em')+'" style="--c:'+col+'">'+(g||esc(e))+'</span>'};
document.querySelectorAll('[data-gi]').forEach(x=>x.innerHTML=gi(x.dataset.gi));
const ci=(cat,col)=>{const c=CAT[cat]||CAT.diger;col=col||c.c;return c.em?tile(c.em,col):'<span class="ci gl" style="--c:'+col+'">'+svg(IC[c.ic||c.id]||IC.diger)+'</span>'};


/* fatura simgeleri: adına göre otomatik (Elektrik ⚡, Su 💧, Doğalgaz 🔥, İnternet 🌐, Telefon 📱 …) ya da elle seçilen */
const BILL_IC=[[/elektri|enerji|ck enerji|bedaş|ayedaş|enerjisa/i,'⚡','#e0a100'],[/^su\b|\bsu fat|\bsu$|iski|aski|izsu|suyu/i,'💧','#1e88e5'],
 [/doğal ?gaz|dogal ?gaz|\bgaz\b|igdaş|başkentgaz|kombi/i,'🔥','#f4511e'],[/telefon|mobil|gsm|\bhat\b|turkcell|vodafone/i,'📱','#2e7d32'],
 [/internet|wifi|wi-fi|fiber|modem|adsl|superonline|turknet|türk ?telekom/i,'🌐','#7a4bc2'],[/aidat|site|apartman|yönetim/i,'🏢','#6d4c41'],
 [/kira/i,'🏠','#8d6e63'],[/\btv\b|netflix|dijital|spotify|youtube|disney|exxen|blutv|tabii|abonelik|digiturk|tivibu/i,'📺','#c62828'],
 [/sigorta|kasko/i,'🛡️','#00897b'],[/kredi|banka|taksit/i,'🏦','#455a64'],[/okul|kurs|eğitim|servis/i,'🎓','#3949ab'],[/spor|gym|fitness/i,'🏋️','#ef6c00']];
const BILL_PICK=['⚡','💧','🔥','🌐','📱','🏢','🏠','📺','🛡️','🏦','🎓','🏋️','🧾'];
function billIc(name,em){if(em){const m=BILL_IC.find(x=>x[1]===em);return {e:em,c:m?m[2]:'#8a8178'}}const nm=(name||'').trim().toLocaleLowerCase('tr');const m=BILL_IC.find(x=>x[0].test(nm));return m?{e:m[1],c:m[2]}:{e:'🧾',c:CAT.fatura?.c||'#8a8178'}}
const billCi=(name,em)=>{const b=billIc(name,em);return tile(b.e,b.c)};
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
let month=today().slice(0,7);window.__ay=()=>month;
let tx=[],bills=[],accts=[],logs=[];
let view='ozet',filter='all',listMode='tx',logWho='all';
let unsubs=[],unsubTx=null,unsubAv=null,recurs=[],goals=[],subs=[],loans=[],cars=[],warr=[];
hasLoans=()=>loans.length>0;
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

function stopAll(){NET.pend={};TD=null;PN=null;PA=null;[...unsubs,unsubTx,unsubAv,unsubFa,unsubFut].forEach(f=>f&&f());unsubs=[];unsubTx=unsubAv=unsubFa=unsubFut=null;txMs=new Set();faTx=null;recurs=[];goals=[];subs=[];loans=[];cars=[];warr=[];sikDocs=[];carTx=[];carAt=0;nwL=null;nwAt=0;futTx=[];shop=[];shopDone=null;hid=null;house=null;tx=[];bills=[];accts=[];logs=[]}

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
 const live=(c,f)=>unsubs.push(onSnapshot(col(c),{includeMetadataChanges:true},s=>{syncTrack(c,s);if(metaOnly(s))return;f(s.docs.map(d=>({id:d.id,...d.data()})));render()},()=>{}));
 live('loans',L=>{loans=L.filter(l=>l.name&&l.n>0&&l.amount>0);rebuildCats(house)});live('cars',L=>{cars=L.filter(c=>c.name);carAt=0});live('warr',L=>warr=L.filter(x=>x.name&&x.until&&x.buy));
 unsubs.push(onSnapshot(col('sik'),s=>{sikDocs=s.docs.map(d=>({id:d.id,...d.data()}));if(view==='liste')renderSik()},()=>{}));
 unsubs.push(onSnapshot(col('list'),s=>{shop=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.name);renderShop()},()=>{}));
 subFut();
 unsubs.push(onSnapshot(col('goals'),{includeMetadataChanges:true},s=>{syncTrack('goals',s);bootMark('goals');if(metaOnly(s))return;goals=s.docs.map(d=>({id:d.id,...d.data()})).filter(g=>g.name).map(g=>({...g,saved:r2n(g.saved)}));render()},()=>bootMark('goals')));
 unsubs.push(onSnapshot(col('recur'),{includeMetadataChanges:true},s=>{syncTrack('recur',s);bootMark('recur');if(metaOnly(s))return;recurs=s.docs.map(d=>({id:d.id,...d.data()})).filter(r=>r.amount);render()},()=>bootMark('recur')));
 unsubs.push(onSnapshot(col('subs'),{includeMetadataChanges:true},s=>{syncTrack('subs',s);bootMark('subs');if(metaOnly(s))return;subs=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.name);render();subsSoon()},()=>bootMark('subs')));
 unsubs.push(onSnapshot(col('bills'),{includeMetadataChanges:true},s=>{syncTrack('bills',s);bootMark('bills');if(metaOnly(s))return;bills=s.docs.map(d=>({id:d.id,...d.data()})).filter(b=>b.name);render()},()=>bootMark('bills')));
 unsubs.push(onSnapshot(col('accounts'),{includeMetadataChanges:true},s=>{syncTrack('accounts',s);bootMark('accounts');if(metaOnly(s))return;accts=s.docs.map(d=>({id:d.id,...d.data()})).filter(a=>a.name).map(a=>a.type==='card'?{...a,debt:r2n(a.debt)}:{...a,balance:r2n(a.balance)}).sort((a,b)=>(a.order??9)-(b.order??9));render();if(avId)renderAccView()},()=>bootMark('accounts')));
 unsubs.push(onSnapshot(query(col('log'),orderBy('at','desc'),limit(300)),{includeMetadataChanges:true},s=>{syncTrack('log',s);if(metaOnly(s))return;logs=s.docs.map(d=>({id:d.id,...d.data()}));if(view==='hareketler')renderLog();if(view==='ayarlar')renderMembers()},()=>{}));
}
let txMs=new Set();
// Elde canlı duran bütün kayıtlar (pencere + ileri tarihliler), tekrarsız
let tumK=null,tumL=[];
function tum(){if(tumK&&tumK[0]===tx&&tumK[1]===futTx)return tumL;const m=new Map();futTx.forEach(t=>m.set(t.id,t));tx.forEach(t=>m.set(t.id,t));tumK=[tx,futTx];return tumL=[...m.values()]}
const canliAy=m=>txMs.has(m)||m>futNk;
// Sunucudan alınmış listeyi canlı kayıtlarla tazeler: eldeki ayların eski kopyası atılır, güncel hâli konur
const taze=(L,f)=>[...L.filter(t=>!canliAy(t.month)),...tum().filter(t=>canliAy(t.month)&&f(t))];
let futNk='',unsubFut=null;
function subFut(){if(!hid)return;unsubFut&&unsubFut();futNk=today().slice(0,7);unsubFut=onSnapshot(query(col('tx'),where('month','>',futNk)),s=>{futTx=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&typeof t.date==='string');render();if(avId)renderAccView()},()=>{})}
// Uygulama açıkken gece yarısı geçilirse gün ve ay kendiliğinden yenilenir
let gunK=today();
function gunDon(){const t=today();if(t===gunK)return;const eski=gunK.slice(0,7),yeni=t.slice(0,7);gunK=t;if(!hid)return;if(eski!==yeni){if(month===eski)month=yeni;subFut();subTx()}render()}
setInterval(gunDon,20e3);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')gunDon()});
function subTx(){
 if(!hid)return;unsubTx&&unsubTx();
 const nk0=today().slice(0,7),ms=[...new Set([...[...Array(6)].map((_,i)=>shift(month,i-5)),nk0,shift(nk0,-1),shift(nk0,-2)])];
 unsubTx=onSnapshot(query(col('tx'),where('month','in',ms)),{includeMetadataChanges:true},s=>{
  syncTrack('tx',s);if(!s.metadata.fromCache||!navigator.onLine){clearTimeout(loadT);setStatus('')}
  if(typeof s.docChanges==='function'&&!s.docChanges({includeMetadataChanges:true}).length&&tx.length===s.size){bootMark('tx');return}
  tx=s.docs.map(d=>({id:d.id,...d.data(),_p:!!d.metadata?.hasPendingWrites})).filter(t=>typeof t.amount==='number'&&typeof t.date==='string');
  txMs=new Set(ms);for(const k in yrCache)delete yrCache[k];xlAll=null;bootMark('tx');render();if(avId)renderAccView()},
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
function accDelta(t,id){if(t.inst&&t.kind==='out')return -t.amount;const e=eff(t)[id];if(!e)return 0;const a=acc(id);return a?.type==='card'?-(e.debt||0):(e.balance||0)}

/* ---------- işlem kaydı ---------- */
const kindWord=t=>t.kind==='in'?'gelir':t.kind==='xfer'?(t.tr?'hesap aktarması':'kart ödemesi'):t.kind==='adj'?'bakiye düzeltmesi':'gider';
// İşlem bildirimi metni: "Zeynep kayıt ekledi" · "Market gider: Migros · 450 ₺"
function pushTx(act,t){if(!t||(t.auto&&!t.man))return;const nm=first(pName(me.uid))||'Eşiniz',kind=t.bill&&act==='add'?'bill':'tx';
 const v={add:'kayıt ekledi',edit:'bir kaydı düzenledi',del:'bir kaydı sildi'}[act]||'kayıt ekledi';
 const tt=kind==='bill'?nm+' fatura ödedi':nm+' '+v;let d='';try{d=describe(t)}catch(e){}
 notifyPartner(kind,{t:tt,b:d+(t.amount?' · '+fmt(Math.abs(t.amount)):'')},'tx')}
function describe(t){if(t.kind==='goal'){const g=goals.find(x=>x.id===t.goal);return 'Birikim hedefi: '+(g?.name||'?')+(t.amount>0?' (para eklendi)':' (para çekildi)')+' · '+(acc(t.acc)?.name||'')}
 const c=CAT[t.kind==='xfer'?(t.tr?'tr':'xfer'):t.kind==='adj'?'adj':t.cat]||CAT.diger;
 let s=t.kind==='xfer'||t.kind==='adj'?c.n:c.n+' '+kindWord(t);if(t.note&&t.note!==c.n)s+=': '+t.note;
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
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();closeSheets();pgReset();go(g.dataset.go)}
 const c=e.target.closest('[data-close]');if(c){const s=c.closest('.sheetBg');s.classList.remove('on');if(s.id==='accView')closeAccView()}});
document.querySelectorAll('.sheetBg').forEach(s=>s.addEventListener('click',e=>{if(e.target===s){s.classList.remove('on');if(s.id==='accView')closeAccView()}}));
const closeSheets=()=>{document.querySelectorAll('.sheetBg.on').forEach(s=>s.classList.remove('on'));closeAccView()};
const openSheet=id=>{const el=$(id);el.style.zIndex=Math.min(19,1+Math.max(9,...[...document.querySelectorAll('.sheetBg.on')].filter(x=>x!==el).map(x=>+x.style.zIndex||10)));if(!el.classList.contains('on')){const s=el.querySelector('.sheet');if(s){s.scrollTop=0;s._son=0;s._ikiz=null}}el.classList.add('on')};
// Büyük tutarlar kutusuna sığmazsa yazıyı kademeli küçült (taşma olmasın)
const FIT=[['.big,.tile b,.accMini b,.wkSum b,.abnSum b,.nwR b,.krTop b,.dtA',null],['.stmt .r,.fcB .r','b'],['.faScroll','.faT']];
function fitAll(){for(const [bs,ch] of FIT)for(const box of document.querySelectorAll(bs)){const els=ch?box.querySelectorAll(':scope>'+ch):[box];if(!els.length)continue;
 els.forEach(e=>e.style.fontSize='');if(!box.clientWidth||box.scrollWidth<=box.clientWidth+1)continue;
 const fs=[...els].map(e=>parseFloat(getComputedStyle(e).fontSize));
 for(let k=0.94;k>=0.6&&box.scrollWidth>box.clientWidth+1;k-=0.04)els.forEach((e,i)=>e.style.fontSize=(fs[i]*k).toFixed(1)+'px')}}
// Bütçe kartındaki gelir / gider / net aynı yazı boyunda kalsın (en küçüğe uyar)
function fitTrio(){const t=[...document.querySelectorAll('.trio .tile b')];if(!t.length||!t[0].offsetWidth)return;const m=Math.min(...t.map(b=>parseFloat(getComputedStyle(b).fontSize)));t.forEach(b=>b.style.fontSize=m+'px')}
let fitRq=0;const fitSoon=()=>{if(!fitRq)fitRq=requestAnimationFrame(()=>{fitRq=0;fitAll();fitTrio()})};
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
// Karşılaştırmalı yazım: kayıt sunucuda hâlâ ekrandaki hâliyle duruyorsa yazar; öteki telefon az önce değiştirdiyse hiçbir şeye dokunmaz.
// İnternet yokken eskisi gibi telefonda sıraya girer.
function kBatch(){const ops=[];return{ops,set:(...a)=>{ops.push(['set',a])},update:(...a)=>{ops.push(['update',a])},delete:(...a)=>{ops.push(['delete',a])}}}
const kChk=t=>[doc(col('tx'),t.id),d=>r2n(d.amount)===r2n(t.amount)&&['kind','acc','to','date','upAt'].every(k=>(d[k]||0)===(t[k]||0))];
let kBusy=false;
async function kYaz(b,chk){const koy=w=>b.ops.forEach(([f,a])=>w[f](...a)),sira=()=>{const w=writeBatch(fs);koy(w);commit(w);return true};
 if(!chk.length||!navigator.onLine||!NET.online||!NET.server)return sira();
 kBusy=true;const bt=['fSave','fDel'].map($);bt.forEach(x=>x.disabled=true);
 try{if(!await Promise.race([waitForPendingWrites(fs).then(()=>true),new Promise(r=>setTimeout(r,4000,false))]))return sira();
  await runTransaction(fs,async T=>{for(const[ref,f]of chk){const s=await T.get(ref);if(!s.exists())throw{code:'yok'};if(!f(s.data()))throw{code:'degisti'}}koy(T)});return true}
 catch(e){const c=e?.code;if(c==='yok'||c==='degisti'){closeSheets();toast(c==='yok'?'Bu kayıt az önce silinmiş; değişiklik yazılmadı':'Eşiniz bunu az önce değiştirdi; son hâline bakıp tekrar deneyin')}
  else if(['unavailable','aborted','failed-precondition','deadline-exceeded','cancelled'].includes(c))toast('Bağlantı kesildi. Kaydın son hâline bakıp gerekirse tekrar deneyin');else fail(e);return false}
 finally{kBusy=false;bt.forEach(x=>x.disabled=false)}}
function ikiz(f,es,msg){if(!es||f._ikiz===es.id){f._ikiz=null;return false}f._ikiz=es.id;toast(msg+'. Yine de kaydetmek için tekrar dokunun.');return true}
const ikizTx=(f,t)=>ikiz(f,tum().find(x=>x.kind===t.kind&&x.date===t.date&&x.amount===t.amount&&x.acc===t.acc&&(x.to||'')===(t.to||'')&&(x.goal||'')===(t.goal||'')),'Bugün aynı tutarda aynı işlem zaten var');
// Silinmiş kaydı ikinci kez silmek ya da düzenlemek hesabı bozmasın: kayıt sunucuda yoksa bütün işlem geri çevrilir
const varsa=(b,id,u={k:1})=>b.update(doc(col('tx'),id),u);

/* ---------- hesaplar ---------- */
const monthTx=()=>tx.filter(t=>t.month===month);
function sums(list){let i=0,o=0;list.forEach(t=>{if(t.kind==='in')i+=t.amount;else if(t.kind==='out')o+=t.amount});return{i:Math.round(i*100)/100,o:Math.round(o*100)/100}}
const r2n=n=>Math.round((+n||0)*100)/100;
// Ay sürüyorsa geçen ayın yalnızca aynı günleri alınır; yoksa ayın başında her şey "azaldı" görünür
function kiyas(L,m){const p=shift(m,-1),d=new Date().getDate(),kis=m===today().slice(0,7)&&d<daysIn(m),k=t=>!kis||+t.date.slice(8)<=d;return{kis,d,cur:L.filter(t=>t.month===m&&k(t)),prev:kis&&d<4?[]:L.filter(t=>t.month===p&&k(t))}} // ayın ilk 3 günü karşılaştırma için çok kısa
function daysIn(key){const [y,m]=key.split('-').map(Number);return new Date(y,m,0).getDate()}
const billSince=b=>b.since||Object.keys(b.paid||{}).filter(k=>b.paid[k]).sort()[0]||today().slice(0,7);
const paidKey=(p,id)=>Object.keys(p||{}).find(k=>p[k]===id);
// Geçen aydan ödenmeden kalan faturalar (son 20 gün içinde günü geçmiş olanlar): ay değişince kaybolmasın
function kalanFatura(){const nk=today().slice(0,7),pm=shift(nk,-1);if(month!==nk)return[];return bills.filter(b=>billSince(b)<=pm&&!b.paid?.[pm]).map(b=>({b,s:{k:'late',d:dayDiff(pm+'-'+pad(Math.min(b.dueDay,daysIn(pm)))),m:pm}})).filter(x=>x.s.d>=-20).map(x=>({b:x.b,s:{...x.s,t:(-x.s.d)+' gün gecikti'}}))}
function faGec(t,bl){const m=t.bm||t.month,due=m+'-'+pad(Math.min(bl.dueDay,daysIn(m)));return Math.round((new Date(t.date+'T12:00')-new Date(due+'T12:00'))/864e5)}
function billState(b,month=window.__ay()){
 if(b.paid&&b.paid[month])return{k:'paid',t:'Ödendi',d:99};
 const nowKey=today().slice(0,7),day=Math.min(b.dueDay,daysIn(month));
 if(month<billSince(b))return{k:'na',t:'Henüz eklenmemişti',d:999};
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
 const cid=t.kind==='xfer'?(t.tr?'tr':'xfer'):t.kind==='adj'?'adj':t.kind==='goal'?'goal':t.cat;const c=CAT[cid]||CAT.diger;const a=acc(t.acc);
 const title=t.kind==='goal'?(goals.find(x=>x.id===t.goal)?.name||t.note||'Birikim'):(t.note||c.n);const qty=(t.qty&&t.unit?' · '+t.qty+' × '+fmt(t.unit):'')+(t.inst?' · Taksit '+t.inst.i+'/'+t.inst.n:'')+(t.rec?' · düzenli':'')+(t.lno?' · Taksit '+t.lno+'/'+(loanOf(t)?.n||'?'):'')+(t.auto&&!t.man?' · otomatik':'')+(t.lt?' · '+NF2.format(t.lt)+' lt':'');
 const when=opt.full?dShort(t.date)+(t.at?' '+hm(t.at):''):(t.at?hm(t.at):dShort(t.date));
 let amt,cls='';
 if(opt.acc){const d=accDelta(t,opt.acc);amt=sfmt(d);cls=d>0?'in':d<0?'out':''}
 else if(t.kind==='in'){amt='+'+fmt(t.amount);cls='in'}else if(t.kind==='out'){amt='−'+fmt(t.amount);cls='out'}else amt=fmt(t.amount);
 return '<div class="swW"><button class="tapRow swR" data-tx="'+esc(t.id)+'">'+(t.sub&&subOf(t)?subCi(subOf(t)):cid==='fatura'&&t.kind==='out'?txCi(t):ci(cid))+'<span class="mid"><b>'+esc(title)+rxBadge(t)+'</b><small>'+esc(c.n+qty)+'</small><small><span class="dot" style="background:'+pCol(t.by)+'"></span>'+esc(who(t.by))+' · '+esc(when)+(t._p?'<span class="pend" title="Gönderilmeyi bekliyor">⏳</span>':'')+'</small>'+(t.tags?.length||t.ph?'<small class="rTg">'+(t.tags?.length?gi('tag')+esc(t.tags.join(', ')):'')+(t.ph?(t.tags?.length?' · ':'')+gi('camera')+'Fiş':'')+'</small>':'')+'</span><span class="amt '+cls+'">'+esc(amt)+(a&&!opt.acc?'<small>'+esc(a.name)+'</small>':'')+'</span></button><button type="button" class="swAct" data-swedit="tx:'+esc(t.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}

// Karşılama: 04-12 Günaydın, 12-16 Tünaydın, 16-22 İyi akşamlar, 22-04 İyi geceler
function setGreet(){const d=new Date(),h=d.getHours(),g=h>=4&&h<12?'🌅 Günaydın':h>=12&&h<16?'☀️ Tünaydın':h>=16&&h<22?'🌇 İyi akşamlar':'🌙 İyi geceler';
 $('greet').textContent=g;$('greet2').textContent=g;$('meName2').textContent=me?first(myName()):'';
 $('todayLbl').textContent=d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})}
setInterval(setGreet,60000);
// Kuruş ve ₺ ayrı parçaya alınır: ana rakam daha rahat okunur
const MNY=/^([+−]?[\d.]+)(,\d\d)?(\u00A0₺)$/;
function moneyUp(){document.querySelectorAll('.big,.tile b,.accMini b,.amt,.wkSum b,.plastic .val,.goalHero b,.abnE b,.abnSum b,.fcast b').forEach(el=>{const n=el.firstChild;if(!n||n.nodeType!==3)return;const m=MNY.exec(n.data);if(!m)return;
 const s=document.createElement('span');s.className='mny';s.append(m[1]);if(m[2]){const k=document.createElement('i');k.className='krs';k.textContent=m[2];s.append(k)}const t=document.createElement('i');t.className='tls';t.textContent=m[3];s.append(t);n.replaceWith(s)})}
// Özet'te ilk 5 kategori; gerisi dokununca açılır
let allCat=false;function catFew(){const n=$('catBars').querySelectorAll('.b').length;$('catBars').classList.toggle('few',!allCat);$('catMore').hidden=n<=5;$('catMore').textContent=allCat?'Daha az göster':'Diğer '+(n-5)+' kategoriyi göster'}
$('catMore').onclick=()=>{allCat=!allCat;catFew()};
function deco(){actDraw(true);moneyUp();if(view!=='ozet')return;catFew();
 $('meter').style.setProperty('--pace',month===today().slice(0,7)&&num(house?.limit)?(new Date().getDate()/daysIn(month)*100).toFixed(1)+'%':'-10%');
 document.querySelectorAll('#accMinis .accMini').forEach(b=>{const a=acc(b.dataset.acc);if(a)b.dataset.sk=SKINS.some(x=>x.k===a.skin)?a.skin:(a.type==='card'?'mor':'yesil')})}
let rq=0;
function render(){if(!rq)rq=requestAnimationFrame(()=>{rq=0;renderNow();badgeSoon();subsSoon();kutCheck()})}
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
 {const kz=kiyas(tx,month),pv=sums(kz.prev),cr=sums(kz.cur);const el=$('hCmp');if(pv.o){const ch=Math.round((cr.o-pv.o)/pv.o*100);el.textContent=(ch>0?'▲ %'+ch:ch<0?'▼ %'+(-ch):'Aynı')+(kz.kis?' geçen ayın ilk '+kz.d+' gününe göre':' geçen aya göre');el.style.color=ch>0?'var(--out)':'var(--good)'}else el.textContent=''}
 $('hInc').textContent=fmt(s.i);$('hNet').textContent=sfmt(s.i-s.o);
 const nowKey=today().slice(0,7);
 if(lim){const left=lim-s.o,pct=s.o/lim*100;$('heroLbl').textContent=left>=0?mLabel(month)+' · kalan bütçe':mLabel(month)+' · bütçe aşıldı';$('heroBig').textContent=fmt(Math.abs(left));
  $('meterBar').style.width=Math.min(100,pct)+'%';$('meter').className='meter'+(pct>100?' over':pct>80?' warn':'');
  $('mLeft').textContent='%'+Math.round(pct)+' kullanıldı';
  if(month===nowKey){const dl=daysIn(month)-new Date().getDate()+1;$('mRight').textContent=left>0?'Günlük '+fmt(Math.floor(left/dl))+' · '+dl+' gün':'Limit '+fmt(lim)}else $('mRight').textContent='Limit '+fmt(lim)}
 else{$('heroLbl').textContent=mLabel(month)+' · net';$('heroBig').textContent=sfmt(s.i-s.o);$('meterBar').style.width='0';$('meter').className='meter';$('mLeft').textContent='Bütçe limiti yok';$('mRight').textContent='Ayarlar\'dan ekleyin'}

 const fc=renderFcast(lim);renderBkRem();renderEk();renderPlaces();
 H('accMinis',accts.map(a=>{const av=avail(a);
  return '<button class="accMini" data-acc="'+esc(a.id)+'"><small>'+esc(a.name)+'</small><b>'+esc(fmt(a.type==='card'&&!a.limit?(a.debt||0):av))+'</b>'+(a.type==='card'?'<small>'+(a.limit?'kullanılabilir limit':'borç · limit girilmedi')+'</small><div class="track"><i style="width:'+(a.limit?Math.min(100,Math.max(0,(a.debt||0)/a.limit*100)):0)+'%;background:var(--acc)"></i></div>':'<small>bakiye</small>')+'</button>'}).join(''));

 const up=[...kalanFatura(),...bills.map(b=>({b,s:billState(b)}))].filter(x=>x.s.k!=='paid'&&x.s.d<=7).sort((a,b)=>a.s.d-b.s.d);
 const cd=cardDueRows();$('upcomingWrap').hidden=!up.length&&!cd;const ev=month===nowKey?evRows():'';H('upcoming',cd+up.map(x=>billRow(x.b,x.s)).join('')+subUpRows()+ev);if(subUpRows()||ev)$('upcomingWrap').hidden=false;

 const by={};mt.filter(t=>t.kind==='out').forEach(t=>by[catId(t.cat)]=r2n((by[catId(t.cat)]||0)+t.amount));
 const cats=[...CATS_OUT.filter(c=>by[c.id]||catLim[c.id]),...Object.keys(by).filter(k=>!CATS_OUT.some(c=>c.id===k)).map(k=>CAT[k])].sort((a,b)=>(by[b.id]||0)-(by[a.id]||0));
 drawDonut(cats.map(c=>({c:c.c,v:by[c.id]||0})),s.o,cats.filter(c=>by[c.id]).length);
 {const top=cats[0]&&by[cats[0].id]?cats[0]:null,nd=month===nowKey?new Date().getDate():daysIn(month),kz=kiyas(tx,month),po=sums(kz.prev).o,df=sums(kz.cur).o-po;
 H('catStat',top?'<div><small>En çok harcanan</small><b>'+esc(top.n)+'</b><em>%'+Math.round(by[top.id]/s.o*100)+' · '+esc(fmt(Math.round(by[top.id])))+'</em></div><div><small>Günlük ortalama</small><b>'+esc(fmt(Math.round(s.o/nd)))+'</b></div>'+(po?'<div><small>Geçen aydan fark</small><b>'+esc(sfmt(Math.round(df)))+'</b>'+(kz.kis?'<em>ilk '+kz.d+' gün</em>':'')+'</div>':''):'')}
 H('catBars',cats.length?cats.map(c=>{const v=by[c.id]||0,l=num(catLim[c.id]);const w=l?Math.min(100,v/l*100):(s.o?v/s.o*100:0);
  const pj=fc&&l?fc.cat[c.id]:0,risk=pj>l&&v<=l,ov=l&&v>l;
  return '<button type="button" class="b catR" data-catgo="'+esc(c.id)+'">'+ci(c.id)+'<span class="cx"><span class="lab"><span>'+esc(c.n)+'</span><span>'+esc(fmt(v))+'</span></span><span class="track'+(ov?' over':'')+'"><i style="width:'+w+'%;background:'+c.c+'"></i></span><small>'+(l?'<span>Limit '+esc(fmt(l))+'</span><span'+(ov?' class="bad"':'')+'>'+(ov?esc(fmt(v-l))+' aşıldı':'%'+Math.round(v/l*100)+' kullanıldı')+'</span>':'<span>Toplam giderde payı %'+(s.o?Math.round(v/s.o*100):0)+'</span>')+'</small>'+(risk?'<small class="fcw">⚠ Bu hızla ay sonunda ~'+esc(fmt(pj))+'</small>':'')+'</span></button>'}).join('')
  :'<p class="empty">Bu ay henüz harcama yok.</p>');

 const ms=[...Array(6)].map((_,i)=>shift(month,i-5));
 const ts=ms.map(k=>sums(tx.filter(t=>t.month===k)));
 const mx=Math.max(1,...ts.map(x=>Math.max(x.i,x.o)));
 renderWeek();
 if(trM!==month){trM=month;trSel=month}if(!ms.includes(trSel))trSel=month;
 {const x=ts[ms.indexOf(trSel)];H('trInfo','<b class="trT">'+esc(mLabel(trSel))+'</b><div class="wkSum"><div><small><i style="background:var(--good)"></i>Gelir</small><b>'+esc(fmt(Math.round(x.i)))+'</b></div><div><small><i style="background:var(--out)"></i>Gider</small><b>'+esc(fmt(Math.round(x.o)))+'</b></div><div><small>Net</small><b>'+esc(sfmt(Math.round(x.i-x.o)))+'</b></div></div>')}
 H('trend',axes(mx)+ms.map((k,i)=>'<button type="button" data-tm="'+k+'" class="c'+(k===trSel?' cur':'')+'" aria-label="'+esc(mLabel(k)+': gelir '+fmt(ts[i].i)+', gider '+fmt(ts[i].o))+'"><span class="pair"><i class="g" style="height:'+(ts[i].i/mx*100)+'%"></i><i class="r" style="height:'+(ts[i].o/mx*100)+'%"></i></span><small>'+MONTHS[+k.split('-')[1]-1].slice(0,3)+'</small></button>').join(''));

 const bw={};mt.filter(t=>t.kind==='out').forEach(t=>bw[t.by||'?']=(bw[t.by||'?']||0)+t.amount);
 const ws=Object.entries(bw).sort((a,b)=>b[1]-a[1]);
 H('whoBars',ws.length?'<div class="split">'+ws.map(([id,v])=>'<i style="flex:'+v+';background:'+pCol(id)+'"></i>').join('')+'</div>'+ws.map(([id,v])=>'<div class="whoR">'+avHtml(id,'sm')+'<span class="mid"><b>'+esc(who(id))+'</b><small>'+mt.filter(t=>t.kind==='out'&&(t.by||'?')===id).length+' kayıt</small></span><span class="amt">'+esc(fmt(v))+'<small>%'+Math.round(v/s.o*100)+'</small></span></div>').join(''):'<p class="empty">Bu ay henüz harcama yok.</p>');

 const sorted=sortTx();
 H('recent',sorted.length?sorted.slice(0,6).map(t=>txRow(t,{full:true})).join(''):'<p class="empty">Kayıt eklemek için aşağıdaki + düğmesine dokunun.</p>');
 }
 // Yalnızca açık olan ekran çizilir; diğerleri o ekrana geçildiğinde çizilir (iPhone'da daha akıcı)
 if(view==='hareketler'){if(listMode==='log')renderLog();else renderList(sortTx())}
 else if(view==='faturalar'){renderBills();renderSubs();renderFa();renderEv()}
 else if(view==='hesaplar'){renderAccounts();renderNw();renderDebt();renderLoans();renderGoals()}
 else if(view==='liste')renderShop();
 deco();
}

let trSel='',trM='';
const axes=mx=>'<span class="ax" aria-hidden="true"><i>'+kfmt(mx)+'</i><i>'+kfmt(mx/2)+'</i><i>0</i></span>';
$('trend').addEventListener('click',e=>{const b=e.target.closest('[data-tm]');if(b){trSel=b.dataset.tm;render()}});
$('catBars').addEventListener('click',e=>{const b=e.target.closest('[data-catgo]');if(b){filter=b.dataset.catgo;if(listMode==='log')document.querySelector('#listSeg [data-l=tx]')?.click();go('hareketler');scrollTo(0,0);setTimeout(()=>document.querySelector('#filt .on')?.scrollIntoView({inline:'center',block:'nearest'}),60)}});
function drawDonut(parts,total,n){
 const C=2*Math.PI*41,g=parts.filter(p=>p.v>0).length>1?1.5:0;let a=0,h='<circle cx="50" cy="50" r="41" fill="none" stroke="var(--soft)"/>';
 if(total>0)parts.forEach(p=>{const len=p.v/total*C;if(len>0){h+='<circle cx="50" cy="50" r="41" fill="none" stroke="'+p.c+'" stroke-dasharray="'+Math.max(.6,len-g)+' '+C+'" stroke-dashoffset="'+(-a)+'" transform="rotate(-90 50 50)"/>';a+=len}});
 const m=fmt(total).match(/^([^,\u00A0]+)(.*)$/);
 h+='<text x="50" y="40" text-anchor="middle" font-size="7.4" fill="var(--mute)">Toplam gider</text><text x="50" y="54" text-anchor="middle" font-size="'+(m[1].length>8?11:14)+'" font-weight="700" letter-spacing="-.4" fill="var(--ink)">'+esc(m[1])+'<tspan font-size="7.5" font-weight="600" fill="var(--mute)">'+esc(m[2])+'</tspan></text><text x="50" y="65" text-anchor="middle" font-size="7" fill="var(--mute)">'+(n||0)+' kategori</text>';
 H('donut',h)}

function renderList(sorted){
 const opts=[{id:'all',n:'Tümü'},{id:'in',n:'Gelirler'},...CATS_OUT.map(c=>({id:c.id,n:c.n})),...accts.map(a=>({id:'a:'+a.id,n:a.name})),...allTags().slice(0,12).map(t=>({id:'t:'+t,n:'#'+t}))];
 H('filt',opts.map(o=>'<button class="chip'+(filter===o.id?' on':'')+'" data-f="'+esc(o.id)+'">'+esc(o.n)+'</button>').join(''));
 const q=$('q').value.trim().toLocaleLowerCase('tr');
 $('dayF').hidden=!dayF;if(dayF){const d=new Date(dayF+'T12:00');$('dayFt').textContent='📅 '+d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()+' '+WD[d.getDay()]}
 const list=sorted.filter(t=>(!dayF||t.date===dayF)&&(filter==='all'||(filter==='in'?t.kind==='in':filter.startsWith('t:')?(t.tags||[]).includes(filter.slice(2)):filter.startsWith('a:')?(t.acc===filter.slice(2)||t.to===filter.slice(2)):catId(t.cat)===filter&&t.kind==='out'))&&(!q||((t.note||'')+' '+(CAT[t.cat]?.n||'')+' '+(t.tags||[]).join(' ')).toLocaleLowerCase('tr').includes(q)));
 if(!list.length){H('txList','<p class="empty">'+esc(dayF?$('dayFt').textContent.slice(3)+' günü':mLabel(month))+' için '+(dayF?'kayıt yok.':'eşleşen kayıt yok.')+'</p>');return}
 const dsum={};list.forEach(x=>{if(x.kind==='out')dsum[x.date]=(dsum[x.date]||0)+x.amount});let h='',last='';list.forEach(t=>{if(t.date!==last){last=t.date;const ds=dsum[t.date]||0;h+='<div class="day"><span>'+esc(dayLbl(t.date))+'</span><span>'+(ds?'−'+esc(fmt(ds)):'')+'</span></div>'}h+=txRow(t)});
 const s=sums(list);if(filter.startsWith('t:'))h='<p class="note tgTot"><span>Bu ayın kayıtları</span><button type="button" class="tgB" data-tag="'+esc(filter.slice(2))+'">'+gi('tag')+'Bütün zamanlar</button></p>'+h;h+='<p class="note" style="margin:10px 0">Toplam gider '+esc(fmt(s.o))+(s.i?' · gelir '+esc(fmt(s.i)):'')+'</p>';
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

function billRow(b,s){return '<div class="swW"><div class="row swR">'+billCi(b.name,b.em)+'<button class="billMid" data-bill="'+esc(b.id)+'"><span class="mid"><b>'+esc(b.name)+'</b><small>'+esc(fmt(b.amount))+'</small><small>'+(s.m?MONTHS[+s.m.slice(5)-1]+' ayından kaldı':'Son gün: '+esc(b.dueDay))+'</small></span></button>'+
 (s.k==='paid'?'<span class="pill paid">Ödendi</span>':'<span class="pill '+s.k+'">'+esc(s.t)+'</span><button class="payBtn" data-pay="'+esc(b.id)+'"'+(s.m?' data-paym="'+s.m+'"':'')+'>Öde</button>')+'</div><button type="button" class="swAct" data-swedit="bill:'+esc(b.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}
function renderBills(){
 const list=[...kalanFatura(),...bills.map(b=>({b,s:billState(b)})).filter(x=>x.s.k!=='na')].sort((a,b)=>a.s.d-b.s.d);
 // Ödenenler "bu ay ödenecek" listesinde ve toplamında yer almaz; ayrı bölümde, gerçekten ödenen tutarla gösterilir
 const due=list.filter(x=>x.s.k!=='paid'),paid=list.filter(x=>x.s.k==='paid');
 const paidAmt=b=>{const t=findTx(b.paid[month]);return t?(t.amount||0):(b.amount||0)};
 H('billList',due.length?due.map(x=>billRow(x.b,x.s)).join(''):paid.length?'<p class="empty">🎉 Bu ayın tüm faturaları ödendi.</p>':bills.length?'<p class="empty">Bu ayda takip edilen fatura yok.</p>':'<p class="empty">Elektrik, su, doğalgaz, internet gibi düzenli faturalarınızı ekleyin.</p>');
 $('billPaidW').hidden=!paid.length;H('billPaid',paid.map(x=>billRow({...x.b,amount:paidAmt(x.b)},x.s)).join(''));
 $('bTotal').textContent=fmt(due.reduce((a,x)=>a+(x.b.amount||0),0));$('bTotalN').textContent=due.length?due.length+' fatura':paid.length?'Hepsi ödendi':'Fatura yok';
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
 const mi=monthTx().filter(t=>t.kind!=='adj'&&(t.acc===a.id||t.to===a.id)),buAy=month===today().slice(0,7)?'Bu ay':MONTHS[+month.slice(5)-1];let inn=0,out=0;mi.forEach(t=>{const e=eff(t)[a.id];if(e&&e.balance){if(e.balance>0)inn+=e.balance;else out-=e.balance}});
 return '<div class="plastic card-t cash-t sk-'+sk+'"><div class="top"><span>'+esc(a.name)+'</span><small>Nakit / banka</small></div><div class="chipRow" aria-hidden="true"><span class="cashIc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg></span><span class="cashTag">₺ hesabı</span></div><div class="lbl">Bakiye</div><div class="val">'+esc(fmt(a.balance||0))+'</div><div class="flow"><span><i>↓</i>'+buAy+' giren <b>'+esc(fmt(inn))+'</b></span><span><i>↑</i>'+buAy+' çıkan <b>'+esc(fmt(out))+'</b></span></div></div>'}
function renderAccounts(){
 H('accList',accts.length?accts.map(a=>'<button class="plastic" style="padding:0;background:none;box-shadow:none;aspect-ratio:auto;max-height:none" data-acc="'+esc(a.id)+'">'+plastic(a)+'</button>').join(''):'<div class="card"><p class="empty">Henüz hesap yok. Kredi kartınızı ve Nakit / Maaş hesabınızı ekleyin.</p></div>');
 const cards=accts.filter(a=>a.type==='card');
 if(cards.length>1||accts.length>2){}
}

/* ---------- kart ekstresi ---------- */
const MIN_RATE=l=>l>100000?0.4:0.2; // BDDK, 1 Ekim 2026: limit 100.000 TL'ye kadar %20, üzeri %40 (30.12.2026'da yeniden doğrulandı)
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dayOf=(y,m,d)=>new Date(y,m,Math.min(d,new Date(y,m+1,0).getDate()));
function stmtInfo(a){const list=tum();
 if(!a||a.type!=='card'||!a.cut)return null;
 const t=new Date(),y=t.getFullYear(),m=t.getMonth();
 let cut=dayOf(y,m,a.cut);if(cut>=new Date(y,m,t.getDate()+1))cut=dayOf(y,m-1,a.cut);
 const prev=dayOf(cut.getFullYear(),cut.getMonth()-1,a.cut);
 const due=a.due?(a.due>a.cut?dayOf(cut.getFullYear(),cut.getMonth(),a.due):dayOf(cut.getFullYear(),cut.getMonth()+1,a.due)):null;
 const next=dayOf(cut.getFullYear(),cut.getMonth()+1,a.cut);
 const C=ymd(cut),P=ymd(prev),T=ymd(t);
 const mine=list.filter(x=>x.acc===a.id||x.to===a.id);
 // Kesim günündeki borç: bugünkü borçtan, kesimden sonraya düşen harcama ve taksitler çıkarılır, sonradan yapılan ödemeler geri eklenir
 const son=mine.filter(x=>x.date>C),charges=(a.debt||0)-son.reduce((s,x)=>s+(x.kind==='out'?x.amount:x.kind==='adj'?x.amount:x.kind==='in'||(x.kind==='xfer'&&x.to===a.id)?-x.amount:0),0);
 const paid=mine.filter(x=>x.kind==='xfer'&&x.to===a.id&&x.date>C).reduce((s,x)=>s+x.amount,0);
 const cur=mine.filter(x=>x.kind==='out'&&x.acc===a.id&&x.date>C&&x.date<=T).reduce((s,x)=>s+x.amount,0);
 const future=mine.filter(x=>x.kind==='out'&&x.acc===a.id&&x.inst&&x.date>T).reduce((s,x)=>s+x.amount,0);
 const st=Math.max(0,Math.round(charges*100)/100),left=Math.max(0,Math.round((st-paid)*100)/100),min=Math.max(0,Math.round((st*MIN_RATE(a.limit||0)-paid)*100)/100);
 const dLeft=due?Math.round((new Date(due.getFullYear(),due.getMonth(),due.getDate())-new Date(y,m,t.getDate()))/864e5):null;
 return{cut,prev,due,next,st,paid,left,min,cur,future,dLeft}}
const dTxt=d=>d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3);
function stmtHtml(a){const s=stmtInfo(a);
 if(!s)return '<div class="stmt"><div class="hd">Ekstre takibi kapalı</div><div class="r"><span>Hesap kesim ve son ödeme günlerini "Düzenle"den girin; dönem borcu ve asgari ödeme otomatik hesaplansın.</span></div></div>';
 const pill=s.st<=0?'<span class="pill">Borç yok</span>':s.left<=0?'<span class="pill paid">Ödendi</span>':s.dLeft==null?'':s.dLeft<0?'<span class="pill late">'+(-s.dLeft)+' gün gecikti</span>':s.dLeft<=5?'<span class="pill soon">'+(s.dLeft?s.dLeft+' gün kaldı':'Bugün son gün')+'</span>':'<span class="pill ok">'+s.dLeft+' gün kaldı</span>';
 return '<div class="stmt"><div class="hd"><span>Son ekstre · kesim '+esc(dTxt(s.cut))+'</span>'+pill+'</div>'+
  '<div class="r"><span>Ekstre borcu</span><b>'+esc(fmt(s.st))+'</b></div>'+
  '<div class="r"><span>Asgari ödeme (%'+Math.round(MIN_RATE(a.limit||0)*100)+')</span><b>'+esc(fmt(s.min))+'</b></div>'+
  '<div class="r"><span>Ödenen</span><b>'+esc(fmt(s.paid))+'</b></div>'+
  '<div class="r"><span>Ekstreden kalan</span><b>'+esc(fmt(s.left))+'</b></div>'+
  (s.due?'<div class="r"><span>Son ödeme tarihi</span><b>'+esc(dTxt(s.due))+'</b></div>':'')+
  '<div class="r" style="border-top:1px solid var(--line);margin-top:6px;padding-top:9px"><span>Bu dönem harcama (kesim '+esc(dTxt(s.next))+')</span><b>'+esc(fmt(s.cur))+'</b></div>'+
  (s.future?'<div class="r"><span>Gelecek aylara ait taksitler</span><b>'+esc(fmt(s.future))+'</b></div>':'')+'</div>'}
function cardDueRows(){if(month!==today().slice(0,7))return '';
 return accts.filter(a=>a.type==='card').map(a=>({a,s:stmtInfo(a)})).filter(x=>x.s&&x.s.left>0&&x.s.dLeft!=null&&x.s.dLeft<=7).map(({a,s})=>
  '<div class="row">'+tile('💳','var(--acc)')+'<span class="mid"><b>'+esc(a.name)+' ekstresi</b><small>'+esc(fmt(s.left))+' · asgari '+esc(fmt(s.min))+' · son gün '+esc(dTxt(s.due))+'</small></span><span class="pill '+(s.dLeft<0?'late':s.dLeft<=5?'soon':'ok')+'">'+(s.dLeft<0?(-s.dLeft)+' gün gecikti':s.dLeft?s.dLeft+' gün':'Bugün')+'</span><button class="payBtn" data-cardpay="'+esc(a.id)+'">Öde</button></div>').join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cardpay]');if(b){const a=acc(b.dataset.cardpay);if(a){openXfer(a);const s=stmtInfo(a);if(s)$('xfAmt').value=s.left}}});

/* ---------- ay sonu tahmini (H3) ----------
   tahmin = şu ana kadar harcanan + bu ay ödenmesi beklenen fatura/abonelik/düzenli giderler
          + sabit olmayan harcamaların günlük hızı × kalan gün (ayın ilk 10 gününde geçen ayın hızıyla harmanlanır) */
const isFixed=t=>!!(t.bill||t.sub||t.rec||t.inst||t.loan||t.cat==='kredi'||t.cat==='fatura'||t.cat==='abonelik');
function forecast(){const nk=today().slice(0,7);if(month!==nk)return null;
 const d=new Date().getDate(),rest=daysIn(nk)-d;
 const out=monthTx().filter(t=>t.kind==='out'),pm=shift(nk,-1),pdim=daysIn(pm);
 const pout=tx.filter(t=>t.month===pm&&t.kind==='out'&&!isFixed(t));
 const w=Math.min(1,d/10),pace=(v,pv)=>pout.length?w*(v/d)+(1-w)*(pv/pdim):v/d;
 const up={},upL={fatura:0,abonelik:0,duzenli:0,kredi:0};let upTot=0;const U=(cat,v,k)=>{if(v>0){up[cat]=(up[cat]||0)+v;upTot+=v;upL[k]+=v}};
 bills.forEach(b=>{if(!(b.paid&&b.paid[nk]))U('fatura',b.amount||0,'fatura')});kalanFatura().forEach(x=>U('fatura',x.b.amount||0,'fatura'));
 subs.forEach(s=>{if(s.active===false||s.paid?.[nk]||(s.since||'')>nk||subDue(s,nk)==null)return;U('abonelik',s.amount,'abonelik')});
 recurs.forEach(r=>{if(r.kind!=='out'||r.active===false||r.done?.[nk]||(r.since||'')>nk)return;U(r.cat,r.amount,'duzenli')});
 loans.forEach(l=>{if(l.paid?.[nk]||(l.since||'')>nk||!loanInfo(l).left)return;U('kredi',l.amount,'kredi')});
 const sum=l=>l.reduce((a,t)=>a+t.amount,0);
 const spent=sum(out),daily=pace(sum(out.filter(t=>!isFixed(t))),sum(pout)),varRest=daily*rest;
 const cat={};[...new Set([...CATS_OUT.map(c=>c.id),...out.map(t=>catId(t.cat)),...Object.keys(up)])].map(id=>({id})).forEach(c=>{const co=out.filter(t=>catId(t.cat)===c.id);cat[c.id]=Math.round(sum(co)+pace(sum(co.filter(t=>!isFixed(t))),sum(pout.filter(t=>catId(t.cat)===c.id)))*rest+(up[c.id]||0))});
 return{total:Math.round(spent+varRest+upTot),spent,daily,rest,varRest:Math.round(varRest),upL,cat}}
function renderFcast(lim){const f=forecast(),el=$('fcast');if(!f||(!f.spent&&!f.total)){el.hidden=true;return f}
 const over=lim&&f.total>lim,diff=lim?Math.abs(lim-f.total):0;el.hidden=false;el.className='fcast'+(over?' over':'');
 H('fcast','<span><small>'+gi('trending-up')+' Ay sonu tahmini</small><b>'+esc(fmt(f.total))+'</b></span><em>'+(lim?(over?'⚠ Limiti '+esc(fmt(diff))+' aşabilir':'✓ Limitin '+esc(fmt(diff))+' altında'):'Ayrıntı')+' ›</em>');return f}
$('fcast').onclick=()=>{const f=forecast();if(!f)return;const lim=num(house?.limit),cl=house?.catLimits||{};
 const r=(a,b,c)=>'<div class="r'+(c?' '+c:'')+'"><span>'+a+'</span><b>'+b+'</b></div>';
 let h='<div class="stmt fcB">'+r('Şu ana kadar harcanan',esc(fmt(f.spent)))+
  (f.upL.fatura?r('Ödenmemiş faturalar','+ '+esc(fmt(f.upL.fatura))):'')+(f.upL.abonelik?r('Bekleyen abonelikler','+ '+esc(fmt(f.upL.abonelik))):'')+(f.upL.kredi?r('Bekleyen kredi taksitleri','+ '+esc(fmt(f.upL.kredi))):'')+(f.upL.duzenli?r('Bekleyen düzenli giderler','+ '+esc(fmt(f.upL.duzenli))):'')+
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
 H('dbCards',cards.map(a=>{const s=stmtInfo(a);const sub=a.cut?'Hesap kesim her ayın '+a.cut+"'i"+(a.due?' · son ödeme '+a.due+"'i":''):'Kesim ve son ödeme günü girilmemiş';
  const st=s&&s.left>0&&s.dLeft!=null?'<small class="dbSt '+(s.dLeft<0?'late':s.dLeft<=5?'soon':'')+'">Ekstre '+esc(fmt(s.left))+' · '+(s.dLeft<0?(-s.dLeft)+' gün gecikti':s.dLeft?'son gün '+esc(dTxt(s.due))+' ('+s.dLeft+' gün)':'son gün bugün')+'</small>':s&&s.st>0?'<small class="dbSt ok">Son ekstre ödendi</small>':'';
  return '<div class="row">'+tile('💳','var(--acc)')+'<span class="mid"><b>'+esc(a.name)+'</b><small>'+esc(sub)+'</small>'+st+'</span><span class="amt">'+esc(fmt(Math.max(0,a.debt||0)))+'<small>borç</small></span></div>'}).join('')||'<p class="empty">Kredi kartı eklenmemiş.</p>');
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
 accts.filter(a=>a.type==='card').forEach(a=>{const s=stmtInfo(a);if(s&&s.left>0&&s.dLeft!=null&&s.dLeft<=3)n++});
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
 $('pushTest').hidden=!on;drawHat(on&&pf.hat!==false);drawQuiet(on)}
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
  // sessiz saatte gönderme: sunucu, saat bitince tek özet olarak iletir
  if(inQuiet(pd.prefs?.quiet,new Date().getHours())){try{await setDoc(doc(col('push'),id),{unseen:increment(its.length),wait:arrayUnion(...its.map((x,i)=>({t:x.text.t,b:x.text.b||'',at:Date.now()+i})))},{merge:true})}catch(e){}continue}
  try{await setDoc(doc(col('push'),id),{unseen:increment(its.length)},{merge:true})}catch(e){}
  const title=its.length===1?its[0].text.t:nm+' '+its.length+' işlem yaptı';const body=its.length===1?its[0].text.b:its.map(x=>x.text.t.replace(nm+' ','')).slice(0,4).join(' · ');
  try{const tok=await auth.currentUser.getIdToken();fetch(PUSH_URL,{method:'POST',headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({to:[pd.sub],title,body,badge:unseen,tag:its.length===1?its[0].tag||'':''})}).catch(()=>{})}catch(e){}}}
// Uygulama açılınca: okunmamış sayısı sıfırlanır, bildirim merkezindeki eski bildirimler kalkar
function pushSeen(){if(!me||!hid||document.visibilityState!=='visible')return;const mp=myPush();if(mp&&(+mp.unseen>0||mp.wait?.length)){if(mp.wait?.length)toast('Sessiz saatlerde '+(mp.wait.length>1?mp.wait.length+' işlem yapıldı':mp.wait[0].t));setDoc(doc(col('push'),me.uid),{unseen:0,wait:[]},{merge:true}).catch(()=>{})}
 (swReg?.getNotifications?.()||Promise.resolve([])).then(ns=>ns.forEach(n=>n.close())).catch(()=>{});badgeSoon()}
document.addEventListener('visibilitychange',pushSeen);

/* ---------- sık kullanılanlar (H5): son 6 ayda en az 2 kez girilen kayıtlar tek dokunuşla hazır gelir ---------- */
let catTouched=false;
const favKey=t=>(t.note||'').trim().toLocaleLowerCase('tr')+'|'+t.cat;
function favList(k){const m={};
 tx.forEach(t=>{if(t.kind!==k||isFixed(t)||!(t.note||'').trim())return;const key=favKey(t),e=m[key]||(m[key]={n:0,t});e.n++;if((t.at||0)>(e.t.at||0))e.t=t});
 return Object.values(m).filter(e=>e.n>=2).sort((a,b)=>b.n-a.n||(b.t.at||0)-(a.t.at||0)).slice(0,8).map(e=>e.t)}
function drawFavs(){const L=editing?[]:favList(kind);$('favW').hidden=!L.length;if(!L.length)return;
 H('favs',L.map(t=>'<button type="button" data-fav="'+esc(t.id)+'">'+ci(t.cat)+'<span>'+esc(t.note.trim())+'</span><small>'+esc(fmt(t.amount))+'</small></button>').join(''))}
$('favs').onclick=e=>{const b=e.target.closest('[data-fav]');if(!b)return;const t=tx.find(x=>x.id===b.dataset.fav);if(!t)return;
 cat=t.cat;catTouched=true;if(acc(t.acc))payAcc=t.acc;drawCats();drawPays();updInst();
 $('fNote').value=t.note.trim();if(t.qty&&t.unit){showQty(true);$('fQty').value=t.qty;$('fUnit').value=t.unit}else showQty(false);calcClear();$('fAmt').value=t.amount;
 $('favs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
 const i=$('fAmt');i.focus();try{i.select()}catch(err){}};
// açıklamadan kategori öğrenme: "Migros" daha önce hep Market'e girildiyse, kategori seçilmemişse Market'e geçer
$('fNote').addEventListener('change',()=>{if(editing||catTouched)return;const n=$('fNote').value.trim().toLocaleLowerCase('tr');if(n.length<2)return;
 const c={};tx.forEach(t=>{if(t.kind===kind&&(t.note||'').trim().toLocaleLowerCase('tr')===n)c[t.cat]=(c[t.cat]||0)+1});
 const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(best&&best[0]!==cat&&CAT[best[0]]){cat=best[0];drawCats();toast('Kategori: '+CAT[cat].n+' (önceki kayıtlarınıza göre)')}});

/* ---------- yıllık görünüm (P2): seçilen yılın 12 ayı tek seferde okunur ---------- */
let yr=null;const yrCache={};
async function loadYear(y){const L=await loadYear0(y);return taze(L,t=>t.month.slice(0,4)===String(y))}
async function loadYear0(y){if(yrCache[y])return yrCache[y];const ms=[...Array(12)].map((_,i)=>y+'-'+pad(i+1));
 const s=await getDocs(query(col('tx'),where('month','in',ms)));const L=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&typeof t.month==='string');
 yrCache[y]=L;setTimeout(()=>{delete yrCache[y]},60e3);return L}
async function openYear(y){yr=y;$('yrLbl').textContent=y;$('yrNext').disabled=y>=new Date().getFullYear();$('yrXl').hidden=true;H('yrBody','<p class="empty">Yükleniyor…</p>');openSheet('yrSheet');
 let L;try{L=await loadYear(y)}catch(e){H('yrBody','<p class="empty">Yüklenemedi. Bağlantınızı kontrol edin.</p>');return}if(yr!==y)return;
 const nk=today().slice(0,7),ms=[...Array(12)].map((_,i)=>y+'-'+pad(i+1)),S=ms.map(k=>sums(L.filter(t=>t.month===k)));
 const act=ms.map((k,i)=>i).filter(i=>ms[i]<=nk&&(S[i].i||S[i].o));
 $('yrXl').hidden=!act.length;if(!act.length){H('yrBody','<p class="empty">'+esc(y)+' yılında kayıt yok.</p>');return}
 const ti=act.reduce((a,i)=>a+S[i].i,0),to=act.reduce((a,i)=>a+S[i].o,0),n=act.length,mx=Math.max(1,...S.map(x=>Math.max(x.i,x.o)));
 const oi=act.filter(i=>S[i].o>0&&(ms[i]!==nk||act.length<2)).sort((a,b)=>S[b].o-S[a].o);
 const by={};L.filter(t=>t.kind==='out'&&t.month<=nk).forEach(t=>by[catId(t.cat)]=(by[catId(t.cat)]||0)+t.amount);
 const cats=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 const tam=act.filter(i=>ms[i]!==nk),ort=tam.length?tam.reduce((a,i)=>a+S[i].o,0)/tam.length:to/n; // süren ay ortalamayı düşürmesin
 const hi=['Aylık ortalama gider <b>'+esc(fmt(Math.round(ort)))+'</b>',
  oi.length?'En çok harcanan ay <b>'+esc(MONTHS[oi[0]]+' · '+fmt(Math.round(S[oi[0]].o)))+'</b>':'',
  oi.length>1?'En az harcanan ay <b>'+esc(MONTHS[oi[oi.length-1]]+' · '+fmt(Math.round(S[oi[oi.length-1]].o)))+'</b>':'',
  ti?(ti>=to?'Gelirden artan pay <b>%'+Math.round((ti-to)/ti*100)+'</b>':'Giderler geliri <b>'+esc(fmt(Math.round(to-ti)))+'</b> aştı'):''].filter(Boolean);
 let h='<div class="abnSum"><div><small>Gelir</small><b style="color:var(--good)">'+esc(fmt(Math.round(ti)))+'</b></div><div><small>Gider</small><b style="color:var(--out)">'+esc(fmt(Math.round(to)))+'</b></div><div><small>Net</small><b>'+esc(sfmt(Math.round(ti-to)))+'</b></div></div>';
 h+='<div class="yrHi">'+hi.map(x=>'<span>'+x+'</span>').join('')+'</div>';
 h+='<div class="card pad"><div class="faHd">Aylara göre gelir ve gider</div><div class="trend y12">'+axes(mx)+ms.map((k,i)=>'<button type="button" class="c'+(k===nk?' cur':'')+'" data-ym="'+k+'"'+(k>nk?' disabled':'')+'><span class="pair"><i class="g" style="height:'+(S[i].i/mx*100)+'%"></i><i class="r" style="height:'+(S[i].o/mx*100)+'%"></i></span><small>'+MONTHS[i].slice(0,3)+'</small></button>').join('')+'</div>'+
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
 if(view!=='liste')return;renderSik();
 H('shopList',shop.length?shopSort().map(x=>'<div class="shR'+(x.done?' done':'')+'"><button type="button" class="shChk" data-shchk="'+esc(x.id)+'" aria-label="'+(x.done?'Alınmadı yap':'Alındı')+'">'+(x.done?'✓':'')+'</button><span class="mid"><b>'+esc(x.name)+'</b><small><span class="dot" style="background:'+pCol(x.by)+'"></span>'+esc(who(x.by))+(x.done&&x.doneBy?' · aldı: '+esc(who(x.doneBy)):'')+'</small></span><button type="button" class="shDel" data-shdel="'+esc(x.id)+'" aria-label="Sil">×</button></div>').join(''):'<p class="empty">Liste boş. Yukarıdan ürün ekleyin.</p>');
 $('shopFin').hidden=!got.length;$('shopClr').hidden=!got.length;$('shopFin').textContent='Alınanları gider olarak kaydet ('+got.length+')'}
$('shopForm').onsubmit=e=>{e.preventDefault();const v=$('shopIn').value.trim();if(!v)return;
 const b=writeBatch(fs);{const ns=v.split(/[,\n]+/).map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,20).filter((n,i,a)=>a.findIndex(x=>sikKey(x)===sikKey(n))===i);{const var1=ns.filter(n=>shop.some(x=>!x.done&&sikKey(x.name)===sikKey(n)));var1.forEach(n=>ns.splice(ns.indexOf(n),1));if(var1.length)toast(var1.join(', ')+' zaten listede');if(!ns.length){$('shopIn').value='';return}}
  ns.forEach(n=>b.set(doc(col('list')),{name:n,done:false,by:me.uid,at:Date.now()}));sikAdd(b,ns);commit(b);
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
 if(g.by&&left>0){const [y,m]=g.by.split('-').map(Number);const n=new Date();ml=(y-n.getFullYear())*12+(m-1-n.getMonth())+1;per=ml>0?Math.ceil(left/ml):null}
 return{left:r2n(left),per,ml,pct:g.target?Math.min(100,Math.round((g.saved||0)/g.target*100)):0}}
function renderGoals(){
 {const sv=goals.reduce((a,g)=>a+(g.saved||0),0),tg=goals.reduce((a,g)=>a+(g.target||0),0),pc=tg?Math.min(100,Math.round(sv/tg*100)):0;
  $('gSaved').textContent=fmt(sv);$('gBar').style.width=pc+'%';$('gPct').textContent=goals.length?'%'+pc+' tamamlandı · '+goals.length+' hedef':'Henüz hedef yok';$('gTgt').textContent=tg?'Hedef '+fmt(tg):''}
 H('goalList',goals.length?goals.map(g=>{const c=goalCalc(g);
  return '<div class="swW"><div class="goal swR">'+tile(g.em||'🎯','var(--good)')+'<button class="billMid" data-gedit="'+esc(g.id)+'"><span class="mid"><b>'+esc(g.name)+'</b><small>'+esc(fmt(g.saved||0))+' / '+esc(fmt(g.target||0))+' · %'+c.pct+'</small>'+
   '<small>'+(c.left<=0?'Hedefe ulaşıldı 🎉':c.ml!=null&&c.ml<=0?'Hedef ayı geçti · kalan '+esc(fmt(c.left)):c.per?'Ayda '+esc(fmt(c.per))+' biriktirmelisiniz ('+esc(c.ml)+' ay)':'Kalan '+esc(fmt(c.left)))+'</small><div class="track"><i style="width:'+c.pct+'%;background:var(--good)"></i></div></span></button>'+
   '<span class="gb"><button class="payBtn" data-gmove="'+esc(g.id)+'">Para ekle</button></span></div><button type="button" class="swAct" data-swedit="goal:'+esc(g.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}).join(''):'<p class="empty">Tatil, araba, acil durum fonu gibi hedefler ekleyin.</p>')}
let editGoal=null,gEm='🎯';
const GEMS=['🎯','🏖️','✈️','🚗','🏠','💍','🎓','👶','💻','📱','🛋️','🩺','🛟','🎁','🎉','💰'];
function drawGoalForm(){H('gPrev',tile(gEm,'var(--good)'));
 H('gEm',GEMS.map(x=>'<button type="button" data-gem="'+x+'" class="'+(x===gEm?'on':'')+'" aria-label="'+x+'">'+(ge(x)||x)+'</button>').join(''))}
function openGoal(g){editGoal=g||null;$('goalTitle').textContent=g?'Hedefi düzenle':'Yeni birikim hedefi';$('gDel').hidden=!g;
 $('gName').value=g?.name||'';$('gTarget').value=g?.target||'';$('gDate').value=g?.by||'';gEm=g?.em||'🎯';drawGoalForm();openSheet('goalSheet')}
$('addGoal').onclick=()=>openGoal();
$('gEm').onclick=e=>{const b=e.target.closest('[data-gem]');if(b){gEm=b.dataset.gem;drawGoalForm()}};
$('goalForm').onsubmit=e=>{e.preventDefault();const name=$('gName').value.trim().slice(0,30),target=num($('gTarget').value);if(!name||!target){toast(!name?'Hedefe bir ad verin':'Hedef tutarı girin');return}
 const f={name,target,em:gEm,by:$('gDate').value||null};const b=writeBatch(fs);
 if(editGoal)b.update(doc(col('goals'),editGoal.id),f);else b.set(doc(col('goals')),{...f,saved:0,at:Date.now(),by_user:me.uid});
 commit(b);$('goalSheet').classList.remove('on');toast(editGoal?'Hedef güncellendi':'Hedef eklendi')};
let gDelArm=false;
$('gDel').onclick=()=>{const g=editGoal&&(goals.find(x=>x.id===editGoal.id)||null);if(!g){$('goalSheet').classList.remove('on');return}
 if(g.saved>0&&!accts.some(a=>a.type!=='card')){toast('Biriken paranın iadesi için önce bir Nakit / banka hesabı ekleyin');return}
 if(!gDelArm){gDelArm=true;$('gDel').textContent=(g.saved>0?'Biriken '+fmt(g.saved)+' hesaba iade edilecek. ':'')+'Emin misiniz?';setTimeout(()=>{gDelArm=false;$('gDel').textContent='Hedefi sil'},3500);return}
 gDelArm=false;$('gDel').textContent='Hedefi sil';if(kBusy)return;const b=kBatch();
 if(g.saved>0){const ca=accts.find(a=>a.type!=='card');if(ca){const t={kind:'goal',amount:-g.saved,acc:ca.id,accs:[ca.id],goal:g.id,date:today(),month:today().slice(0,7),note:g.name,by:me.uid,at:Date.now()};b.set(doc(col('tx')),t);applyEff(b,null,t);logIt(b,'add',t)}}
 b.delete(doc(col('goals'),g.id));kYaz(b,[[doc(col('goals'),g.id),d=>r2n(d.saved||0)===r2n(g.saved||0)]]).then(ok=>{if(ok){$('goalSheet').classList.remove('on');toast('Hedef silindi')}})};
let gmGoal=null,gmDir=1,gmAcc=null;
function drawGm(){document.querySelectorAll('#gmSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.gm===gmDir));
 $('gmLbl').textContent=gmDir>0?'Hangi hesaptan':'Hangi hesaba';payGrid('gmAcc',gmAcc,a=>a.type!=='card');
 const c=goalCalc(gmGoal);$('gmNote').textContent=gmDir>0?(c.per?'Bu hedef için ayda '+fmt(c.per)+' öneriliyor.':'Kalan '+fmt(c.left)+'.')+(num($('gmAmt').value)>(acc(gmAcc)?.balance||0)?' '+(acc(gmAcc)?.name||'Hesap')+' bakiyesi yetersiz görünüyor: '+fmt(acc(gmAcc)?.balance||0)+'.':''):'Hedefte '+fmt(gmGoal.saved||0)+' var.'}
document.addEventListener('click',e=>{const m=e.target.closest('[data-gmove]');if(m){gmGoal=goals.find(g=>g.id===m.dataset.gmove);if(!gmGoal)return;gmDir=1;gmAcc=accts.find(a=>a.type!=='card')?.id||null;$('gmTitle').textContent=(gmGoal.em||'🎯')+' '+gmGoal.name;$('gmAmt').value='';drawGm();openSheet('goalMove')}
 const g=e.target.closest('[data-gedit]');if(g)swPeek(g)});
$('gmSeg').onclick=e=>{const b=e.target.closest('[data-gm]');if(b){gmDir=+b.dataset.gm;drawGm()}};
$('gmAcc').onclick=e=>{const b=e.target.closest('[data-p]');if(b){gmAcc=b.dataset.p;drawGm()}};
$('gmAmt').addEventListener('input',()=>{if(gmGoal)drawGm()});
$('gmForm').onsubmit=e=>{e.preventDefault();const g=gmGoal&&goals.find(x=>x.id===gmGoal.id);let amount=num($('gmAmt').value);if(!g||!amount||!gmAcc)return;
 if(gmDir<0&&amount>(g.saved||0)){toast('Hedefte '+fmt(g.saved||0)+' var');return}
 const t={kind:'goal',amount:gmDir*amount,acc:gmAcc,accs:[gmAcc],goal:g.id,date:today(),month:today().slice(0,7),note:g.name,by:me.uid,at:Date.now()};
 if(ikizTx($('gmForm'),t))return;
 const b=writeBatch(fs);b.set(doc(col('tx')),t);applyEff(b,null,t);b.update(doc(col('goals'),g.id),{saved:increment(gmDir*amount)});logIt(b,'add',t);commit(b);
 $('goalMove').classList.remove('on');const c=goalCalc({...g,saved:(g.saved||0)+gmDir*amount});toast(gmDir>0?(c.left<=0?'Tebrikler, hedefe ulaştınız!':fmt(amount)+' hedefe eklendi · %'+c.pct):fmt(amount)+' hedeften çekildi')};

/* ---------- hesap ayrıntısı ---------- */
let avId=null,avTx=[];
document.addEventListener('click',e=>{const b=e.target.closest('[data-acc]');if(b)openAccView(b.dataset.acc)});
let avOld=null,avN=60;
function openAccView(id){avId=id;avOld=null;avN=60;renderAccView();openSheet('accView')}
$('avList').addEventListener('click',async e=>{const b=e.target.closest('#avMore');if(!b)return;
 if(b.dataset.k==='n'){avN+=60;renderAccView();return}const id=avId;b.disabled=true;b.textContent='Yükleniyor…';
 try{const s=await getDocs(query(col('tx'),where('accs','array-contains',id)));if(avId!==id)return;avOld=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&typeof t.date==='string');avN+=60;renderAccView()}catch(x){b.disabled=false;b.textContent='Daha eski kayıtlar';toast('Eski kayıtlar için internet gerekli')}});
function closeAccView(){avId=null;unsubAv&&unsubAv();unsubAv=null}
function renderAccView(){
 const a=acc(avId);if(!a){H('avCard','');H('avList','');return}
 $('avTitle').textContent=a.name;H('avCard',plastic(a));H('avStmt',a.type==='card'?stmtHtml(a):'');
 $('avBtns').classList.toggle('avB3',a.type!=='card');H('avBtns',(a.type==='card'?'<button class="go half" id="avPay" type="button">Kart borcu öde</button>':'<button class="go half" id="avInc" type="button" style="background:var(--good)">Gelir ekle</button><button class="go alt half" id="avTr" type="button">Aktar</button>')+'<button class="go alt half" id="avEdit" type="button">Düzenle</button>');
 avTx=taze(avOld||[],t=>(t.accs||[t.acc,t.to]).includes(avId));
 const hep=[...avTx].sort((x,y)=>y.date.localeCompare(x.date)||(y.at||0)-(x.at||0)),list=hep.slice(0,avN);
 if(!list.length&&avOld){H('avList','<div class="card"><p class="empty">Bu hesapta henüz hareket yok.</p></div>');return}
 let h='',last='';list.forEach(t=>{const k=t.date;if(k!==last){last=k;h+='<div class="day"><span>'+esc(dayLbl(k))+'</span></div>'}h+=txRow(t,{acc:avId})});
 const kalan=hep.length>avN;H('avList',(h?'<div class="card">'+h+'</div>':'<div class="card"><p class="empty">Son aylarda hareket yok.</p></div>')+(kalan||!avOld?'<button type="button" class="go alt" id="avMore" data-k="'+(kalan?'n':'e')+'">'+(kalan?'Daha fazla göster':'Daha eski kayıtlar')+'</button>':''));deco()}
$('avBtns').addEventListener('click',e=>{const a=acc(avId);if(!a)return;
 if(e.target.id==='avPay')openXfer(a);if(e.target.id==='avEdit')openAcc(a);if(e.target.id==='avTr')openTr(a.id);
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
 if(kBusy)return;const b=kBatch();const isCard=accType==='card';
 const ref=editAcc?doc(col('accounts'),editAcc.id):doc(col('accounts'));
 const fields=isCard?{name,skin:acSkin,limit:num($('acLimit').value),cut:Math.min(31,parseInt($('acCut').value)||0)||null,due:Math.min(31,parseInt($('acDue').value)||0)||null}:{name,skin:acSkin};
 if(editAcc)b.update(ref,fields);else b.set(ref,{type:accType,...fields,order:accts.length+1,...(isCard?{debt:0}:{balance:0})});
 const target=isCard?num($('acDebt').value):snum($('acBal').value);const gor=editAcc?r2n(isCard?editAcc.debt:editAcc.balance):0,cn=editAcc&&acc(editAcc.id),cur=cn?r2n(isCard?cn.debt:cn.balance):gor;
 const diff=editAcc&&target===gor?0:r2n(target-cur); // kutuya dokunulmadıysa bakiye değişmez
 if(diff){const t={kind:'adj',amount:diff,acc:ref.id,accs:[ref.id],date:today(),month:today().slice(0,7),note:editAcc?'Bakiye düzeltme':'Açılış bakiyesi',by:me.uid,at:Date.now()};
  b.set(doc(col('tx')),t);b.update(ref,{[isCard?'debt':'balance']:increment(diff)});
  if(!editAcc)accts.push({id:ref.id,type:accType,name});logIt(b,editAcc?'edit':'add',t,' → '+(isCard?'borç ':'bakiye ')+fmt(target))}
 const eA=editAcc;kYaz(b,eA&&diff?[[ref,d=>r2n(d[isCard?'debt':'balance']||0)===cur]]:[]).then(ok=>{if(ok){$('accSheet').classList.remove('on');toast(eA?'Hesap güncellendi':'Hesap eklendi')}})};
let delArm=false;
$('acDel').onclick=()=>{if(!editAcc)return;{const u=[...subs.filter(s=>s.active!==false),...loans.filter(l=>loanInfo(l).left),...recurs.filter(r=>r.active!==false)].filter(x=>x.acc===editAcc.id);if(u.length){toast('Önce '+(u[0].name||u[0].note||'düzenli işlem')+(u.length>1?' ve '+(u.length-1)+' ödeme daha':'')+' için başka bir hesap seçin');return}}if(!delArm){delArm=true;$('acDel').textContent='Emin misiniz? Tekrar dokunun';setTimeout(()=>{delArm=false;$('acDel').textContent='Hesabı kaldır'},3000);return}
 const b=writeBatch(fs);b.delete(doc(col('accounts'),editAcc.id));commit(b);delArm=false;$('acDel').textContent='Hesabı kaldır';closeSheets();toast('Hesap kaldırıldı')};

/* kart borcu ödeme */
let xfTo=null,xfFrom=null;
function payGrid(el,sel,filterFn){const list=accts.filter(filterFn||(()=>true));
 setH($(el),list.length?list.map(a=>'<button type="button" data-p="'+esc(a.id)+'" class="'+(a.id===sel?'on':'')+'"><i class="pgC sk-'+(SKINS.some(x=>x.k===a.skin)?a.skin:a.type==='card'?'mor':'yesil')+'" aria-hidden="true"></i><span><b>'+esc(a.name)+'</b><small>'+(a.type==='card'?(a.limit?'Limit '+esc(fmt(Math.round(avail(a)))):'Borç '+esc(fmt(Math.round(a.debt||0)))):'Bakiye '+esc(fmt(Math.round(a.balance||0))))+'</small></span></button>').join(''):'<p class="note" style="grid-column:1/-1;margin:0">Önce Hesaplar\'dan bir hesap ekleyin.</p>')}
function openXfer(a){xfTo=a.id;const cash=accts.filter(x=>x.type!=='card');xfFrom=cash[0]?.id||null;$('xfTitle').textContent=a.name+' borcu öde';$('xfAmt').value=a.debt>0?a.debt:'';
 payGrid('xfFrom',xfFrom,x=>x.type!=='card');openSheet('xferSheet')}
$('xfFrom').onclick=e=>{const b=e.target.closest('[data-p]');if(b){xfFrom=b.dataset.p;payGrid('xfFrom',xfFrom,x=>x.type!=='card')}};
$('xferForm').onsubmit=e=>{e.preventDefault();const amount=num($('xfAmt').value);if(!amount||!xfFrom||!xfTo)return;
 const t={kind:'xfer',amount,acc:xfFrom,to:xfTo,accs:[xfFrom,xfTo],cat:'xfer',date:today(),month:today().slice(0,7),note:'Kart borcu ödemesi',by:me.uid,at:Date.now()};
 if(ikizTx($('xferForm'),t))return;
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
 H('limCats',CATS_OUT.map(c=>'<div class="limRow">'+ci(c.id)+'<span class="mid">'+esc(c.n)+'</span><input class="inp" type="text" autocomplete="off" inputmode="decimal" data-para data-lim="'+esc(c.id)+'" placeholder="Limit yok" value="'+esc(paraV(house.catLimits[c.id]||''))+'"></div>').join(''));lockUI()}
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
 H('katPrev',kEm?tile(kEm,kCol):'<span class="ci gl" style="--c:'+kCol+'">'+svg(IC[kIc]||IC.diger)+'</span>');
 H('kEm',EMOJIS.map(x=>'<button type="button" data-em="'+x+'" class="'+(x===kEm?'on':'')+'" aria-label="'+x+'">'+(ge(x)||x)+'</button>').join(''));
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
$('kEmC').oninput=e=>{const v=[...e.target.value.trim()].slice(0,2).join('');if(v){kEm=v;const p=$('katPrev');p._h=null;p.innerHTML=tile(kEm,kCol)}};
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
const PRESET={gece:{accent:'#4f82f5',card:'#1b2c58'},zumrut:{accent:'#14774d',card:'#0f3d2a'},bordo:{accent:'#9b1c3a',card:'#5a1023'},lavanta:{accent:'#6d4bc4',card:'#34235f'},teal:{accent:'#0e9f9b',card:'#0b4f5a'},orange:{accent:'#f26a0f',card:'#e8590c'}},DEF={accent:'#c8371e',card:'#16140f'};
function applyTheme(){const t=dTheme();const r=document.documentElement;const pr=PRESET[t.mode];
 if(t.mode==='light'||t.mode==='dark'||pr)r.dataset.theme=t.mode;else if(r.dataset.theme)delete r.dataset.theme;
 const ac=t.accent&&!(pr&&t.accent===DEF.accent)?t.accent:(pr?pr.accent:DEF.accent);r.style.setProperty('--acc',ac);
 if(t.card&&!(pr&&t.card===DEF.card))r.style.setProperty('--card',t.card);else r.style.removeProperty('--card');
 {const c={gece:'#0c1322',zumrut:'#eef5f0',bordo:'#faf3f2',lavanta:'#f5f2fb',orange:'#ffc996',teal:'#d9f1f0',dark:'#121110',light:'#f4f2ef'}[t.mode];document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=c||(m.media.includes('dark')?'#121110':'#f4f2ef'))}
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
 H('fCats',list.map(c=>'<button type="button" data-cat="'+c.id+'" class="'+(c.id===cat?'on':'')+'">'+ci(c.id)+esc(c.n)+'</button>').join(''));drawCarF()}
function drawPays(){$('payLbl').textContent=kind==='in'?'Hangi hesaba':'Ödeme şekli';payGrid('fPays',payAcc,kind==='in'?(a=>a.type!=='card'):null)}
function setKind(k,keepPay){kind=k;document.querySelectorAll('#kindSeg button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 if(!keepPay)payAcc=defPay(k);drawCats();drawPays();drawFavs();$('qtyT').hidden=k==='in';if(k==='in')showQty(false);updInst()}
function showQty(on){$('qtyBox').hidden=!on;$('qtyT').classList.toggle('on',on);$('qtyTx').textContent=on?'Kaldır':'Ekle';if(!on){$('fQty').value='';$('fUnit').value=''}}
$('qtyT').onclick=()=>showQty($('qtyBox').hidden);
// Kayıt paneli: tutarın genişliği, işlem sonrası bakiye ve kaydet düğmesinin yazısı her değişiklikte yenilenir
function txUi(){const f=$('txForm'),v=$('fAmt').value,am=amtVal(),a=acc(payAcc),info=f.classList.contains('info');f.dataset.k=info?'':kind;
 $('fAmt').style.width=Math.min(11,Math.max(1.2,String(v||'0').replace(/[.,]/g,'').length+(/[.,]/.test(v)?.4:0)+.2))*.585+'em';$('fAmt').style.fontSize=String(v).length>9?'36px':'';
 let n='';if(a&&am&&!editing&&!info){if(a.type==='card'){if(a.limit){const l=avail(a)-am;n=l<0?a.name+' limiti '+fmt(-l)+' aşılır':a.name+' limitinden '+fmt(l)+' kalır'}}else n=a.name+' bakiyesi '+fmt((a.balance||0)+(kind==='in'?am:-am))+' olur'}
 $('amtN').textContent=n;$('amtN').classList.toggle('bad',/aşılır$/.test(n));
 $('fSave').textContent=editing?'Değişiklikleri kaydet':am?fmt(am)+(kind==='in'?' gelir':' gider')+' kaydet':'Kaydet';
 const y=new Date();y.setDate(y.getDate()-1);const ds={0:today(),1:dayKey(y)};document.querySelectorAll('#dQ button').forEach(b=>b.classList.toggle('on',$('fDate').value===ds[b.dataset.dq]))}
let uiRq=0;const txUiSoon=()=>{if(!uiRq)uiRq=requestAnimationFrame(()=>{uiRq=0;txUi()})};
['input','change','click'].forEach(k=>$('txForm').addEventListener(k,txUiSoon));
$('dQ').onclick=e=>{const b=e.target.closest('[data-dq]');if(!b)return;const d=new Date();d.setDate(d.getDate()-b.dataset.dq);$('fDate').value=dayKey(d)};
$('amtBox').onclick=e=>{if(e.target!==$('fAmt')&&!$('fAmt').disabled)$('fAmt').focus()};
const calcQty=()=>{const q=num($('fQty').value),u=num($('fUnit').value);if(q&&u){calcClear();$('fAmt').value=Math.round(q*u*100)/100}};
$('fQty').oninput=calcQty;$('fUnit').oninput=calcQty;
$('kindSeg').onclick=e=>{const b=e.target.closest('[data-k]');if(b)setKind(b.dataset.k)};
$('fCats').onclick=e=>{const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;catTouched=true;fCar=carCat()?(fCar||(cars.length===1?cars[0].id:null)):null;drawCats();if(CAT[cat]?.qty&&$('qtyBox').hidden)showQty(true)}};
$('fPays').onclick=e=>{const b=e.target.closest('[data-p]');if(b){payAcc=b.dataset.p;drawPays();updInst()}};
$('fCopy').onclick=()=>{const t=editing;if(!t)return;openTx(null,{kind:t.kind,acc:t.acc,cat:t.cat,amount:t.amount,note:t.note,date:today()});if(t.qty){showQty(true);$('fQty').value=t.qty;$('fUnit').value=t.unit}};
function openTx(t,pre={}){
 if(t&&(t.kind==='xfer'||t.kind==='adj'||t.kind==='goal'||t.inst)){openTxInfo(t);return}
 if(!pre.fromRec)recFrom=null;if(!pre.shop||t)shopDone=null;
 calcClear();fTags=[...(t?.tags||pre.tags||[])];fPh=null;dupOk=false;$('fTag').value='';fCar=t?(t.car||null):(pre.car||null);$('fLt').value=t?.lt||'';$('fKm').value=t?.km||'';$('fFull').checked=t?t.full!==false:true;$('ltN').textContent='';
 $('txForm').classList.remove('info');editing=t||null;catTouched=!!(t||pre.cat);$('txTitle').textContent=t?'Kaydı düzenle':'Yeni kayıt';$('fDel').hidden=!t;$('fDel').textContent='Bu kaydı sil';
 cat=t?t.cat:(pre.cat||'market');payAcc=t?t.acc:(pre.acc||null);setKind(t?t.kind:(pre.kind||'out'),!!(t||pre.acc));
 $('fAmt').value=t?t.amount:(pre.amount||'');$('fRec').checked=false;$('fInst').value='1';$('fCopy').hidden=!t;showQty(!!(t&&t.qty));if(t&&t.qty){$('fQty').value=t.qty;$('fUnit').value=t.unit}
 $('fDate').value=t?t.date:(pre.date||(month===today().slice(0,7)?today():month+'-01'));$('fNote').value=t?.note||pre.note||'';
 const au=$('fAudit');au._h=null;au.hidden=!t;if(t)au.innerHTML='Ekleyen: <b>'+esc(who(t.by))+'</b>'+(t.at?' · '+esc(dLong(t.at)):'')+(t.upAt?'<br>Son düzenleyen: <b>'+esc(who(t.upBy))+'</b> · '+esc(dLong(t.upAt)):'');
 $('txSheet').querySelectorAll('input,button').forEach(x=>x.disabled=false);if(t&&(t.bill||t.sub||t.loan))$('kindSeg').querySelectorAll('button').forEach(x=>x.disabled=true); // fatura, abonelik ve kredi ödemesi gelire çevrilemez
 updInst();$('recW').hidden=!!t||!!pre.fromRec;drawRx(t);drawCarF();if(!t&&!fCar&&cars.length===1&&carCat()){fCar=cars[0].id;drawCarF()}drawTags();drawPh();
 openSheet('txSheet');txUi();$('txForm').scrollTop=0;if(!t&&!pre.amount)setTimeout(()=>$('fAmt').focus(),60)}
function openTxInfo(t){ // kart ödemesi / düzeltme: bilgi göster, yalnızca silinebilir
 calcClear();fCar=null;editing=t;$('txForm').classList.add('info');$('txTitle').textContent=t.inst?'Taksitli harcama':(CAT[t.tr?'tr':t.kind]?.n||'Kayıt');$('fDel').hidden=false;$('fDel').textContent=t.inst?'Tüm taksitleri sil':'Bu kaydı sil';$('fCopy').hidden=true;$('recW').hidden=true;$('instW').hidden=true;
 setKind('out');$('fAmt').value=Math.abs(t.amount);$('fNote').value=t.note||'';$('fDate').value=t.date;
 const au=$('fAudit');au._h=null;au.hidden=false;au.innerHTML=esc(describe(t))+'<br>Ekleyen: <b>'+esc(who(t.by))+'</b>'+(t.at?' · '+esc(dLong(t.at)):'');
 $('txSheet').querySelectorAll('input,#fCats button,#fPays button,#kindSeg button,#fSave,#qtyT').forEach(x=>x.disabled=true);drawRx(t);openSheet('txSheet');txUi()}
$('addBtn').onclick=()=>{if(hid)openTx()};
const findTx=id=>tum().find(x=>x.id===id)||avTx.find(x=>x.id===id)||(faTx||[]).find(x=>x.id===id);
// Satıra bir kez dokun: emoji tepki penceresi · sola kaydır: Düzenle (fatura arşivindeki satırlar doğrudan düzenlemeyi açar)
// Düzenleme yalnızca satır sola kaydırılıp "Düzenle"ye dokunulunca açılır (kayıt, fatura, abonelik, hedef)
document.addEventListener('click',e=>{const ed=e.target.closest('[data-swedit]');if(ed){swClose();rxClose();const [k,id]=ed.dataset.swedit.split(':');
  if(k==='tx'){const t=findTx(id);if(t)tazeAc(t)}else if(k==='bill'){const x=bills.find(y=>y.id===id);if(x)openBill(x)}else if(k==='sub'){const x=subs.find(y=>y.id===id);if(x)openSub(x)}else if(k==='goal'){const x=goals.find(y=>y.id===id);if(x)openGoal(x)}else if(k==='loan'){const x=loans.find(y=>y.id===id);if(x)openLoan(x)}else if(k==='car'){const x=cars.find(y=>y.id===id);if(x)openCar(x)}else if(k==='warr'){const x=warr.find(y=>y.id===id);if(x)openWarr(x)}return}
 const r=e.target.closest('[data-tx]');if(!r)return;if(swJust){swJust=false;return}
 const w=r.closest('.swW');if(w&&w.classList.contains('open')){swClose();return}swClose();
 const t=findTx(r.dataset.tx);if(!t)return;actToggle(t,r)});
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
}
// Kayda dokununca altında iki düğme açılır: Emoji (herkesin kaydına tepki) ve Detaylar (kaydın tüm bilgileri)
let act=null;
function rxClose(){act=null;document.querySelectorAll('.txAct').forEach(x=>x.remove())}
const actRoot=el=>{let p=el.closest('.swW').parentElement;while(p&&!p.id)p=p.parentElement;return p?.id||''};
function actHtml(t){const cur=t.rx?.[me?.uid]||'',l=rxList(t);
 return '<div class="aB"><button type="button" data-act="em" class="'+(act.em?'on':'')+'" aria-expanded="'+!!act.em+'">'+gi('smile')+'Emoji</button><button type="button" data-act="dt">'+gi('file-text')+'Detaylar</button></div>'+
 (act.em?'<div class="rxRow">'+RX.map(e=>'<button type="button" class="rxE'+(e===cur?' on':'')+'" data-rxp="'+e+'" aria-label="Tepki '+e+'">'+e+'</button>').join('')+'</div>'+(l.length?'<div class="rxWho">'+l.map(([u,e])=>esc(e+' '+who(u))).join(' · ')+'</div>':''):'')}
function actDraw(still){if(!act)return;const row=$(act.root)?.querySelector('[data-tx="'+CSS.escape(act.id)+'"]'),t=findTx(act.id);if(!row||!t){act=null;return}
 const w=row.closest('.swW');let d=w.querySelector('.txAct');if(!d){d=document.createElement('div');d.className='txAct'+(still?' still':'');w.append(d)}setH(d,actHtml(t))}
function actToggle(t,row){const root=actRoot(row),same=act&&act.id===t.id&&act.root===root;rxClose();if(same)return;act={id:t.id,root,em:false};actDraw();
 const d=row.closest('.swW').querySelector('.txAct'),nav=$('nav')?.getBoundingClientRect().top||innerHeight,b=d?.getBoundingClientRect().bottom||0;if(!row.closest('.sheet')&&b>nav-6)scrollBy({top:b-nav+14,behavior:'smooth'})}
const actShow=()=>{const d=document.querySelector('.txAct'),nav=$('nav')?.getBoundingClientRect().top||innerHeight,b=d?.getBoundingClientRect().bottom||0;if(d&&!d.closest('.sheet')&&b>nav-6)scrollBy({top:b-nav+14,behavior:'smooth'})};
function react(t,e){const cur=t.rx?.[me.uid]||null,v=e===cur?null:e;const b=writeBatch(fs);b.update(doc(col('tx'),t.id),new FieldPath('rx',me.uid),v);commit(b);
 if(navigator.vibrate)navigator.vibrate(8);rxClose();toast(v?'Tepki eklendi '+v:'Tepki kaldırıldı');
 if(v&&t.by!==me.uid){let d='';try{d=describe(t)}catch(e){}notifyPartner('rx',{t:(first(pName(me.uid))||'Eşiniz')+' kaydınıza '+v+' tepkisi verdi',b:d+(t.amount?' · '+fmt(Math.abs(t.amount)):'')},'rx')}}
document.addEventListener('click',e=>{const p=e.target.closest('.txAct');if(!p||!act)return;const t=findTx(act.id);if(!t){rxClose();return}
 const r=e.target.closest('[data-rxp]');if(r){react(t,r.dataset.rxp);return}
 const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='em'){act.em=!act.em;actDraw();actShow()}else{rxClose();openDt(t)}});
/* ---------- kayıt ayrıntısı: kayıtta tutulan her bilgi ---------- */
function openDt(t){dtTx=t;
 const K={in:'Gelir',out:'Gider',xfer:t.tr?'Hesaplar arası aktarma':'Kart borcu ödemesi',goal:t.amount<0?'Birikimden çekilen':'Birikime eklenen',adj:'Bakiye düzeltme'}[t.kind]||'Kayıt';
 const cid=['xfer','adj','goal'].includes(t.kind)?(t.tr?'tr':t.kind):t.cat,c=CAT[cid]||CAT.diger,g=t.kind==='goal'?goals.find(x=>x.id===t.goal):null,bl=billOf(t),sb=subOf(t);
 const an=id=>acc(id)?.name||'Silinmiş hesap',at=id=>{const a=acc(id);return a?(a.type==='card'?'Kredi kartı':'Nakit / banka'):''};
 const r=(k,v,s)=>v===''||v==null?'':'<div class="dtR"><span>'+esc(k)+'</span><b>'+esc(v)+(s?'<small>'+esc(s)+'</small>':'')+'</b></div>';
 const box=(h,x)=>x?'<div class="faHd dtH">'+h+'</div><div class="dtBox">'+x+'</div>':'';
 const d=new Date(t.date+'T12:00'),cls=t.kind==='in'?'in':t.kind==='out'?'out':'',sg=t.kind==='in'?'+':t.kind==='out'?'−':'';
 let h='<div class="fisW"><div class="fis"><p class="fisH">'+esc(house?.name||'Aile bütçesi')+'<small>'+esc(dTr(t.date)+(t.at?' '+hm(t.at):''))+'</small></p><div class="dtTop">'+(sb?subCi(sb):cid==='fatura'&&t.kind==='out'?txCi(t):ci(cid))+'<small>'+esc(K)+'</small><b class="dtA '+cls+'">'+esc(sg+fmt(Math.abs(t.amount)))+'</b><strong>'+esc(g?.name||t.note||c.n)+'</strong></div>';
 h+=box('İşlem',r('Tür',K)+(cid===t.cat?r('Kategori',c.n):'')+r('Açıklama',t.note||'Yazılmamış')+(g||t.kind==='goal'?r('Hedef',g?.name||'Silinmiş hedef'):'')+
  r('Tarih',d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear(),WD[d.getDay()])+
  (t.qty&&t.unit?r('Adet ve birim fiyat',t.qty+' × '+fmt(t.unit)):'')+
  (t.inst?r('Taksit',t.inst.i+' / '+t.inst.n,'Toplam '+fmt(t.inst.total)):'')+
  (t.tags?.length?r('Etiketler',t.tags.join(', ')):'')+(t.rec?r('Tekrar','Her ay düzenli'):'')+(t.auto&&!t.man?r('Ekleme şekli','Otomatik'):''));
 h+=box('Hesap',t.kind==='xfer'?r('Ödeyen hesap',an(t.acc),at(t.acc))+r(t.tr?'Alan hesap':'Ödenen kart',an(t.to),at(t.to)):r(t.kind==='in'?'Yatan hesap':'Hesap',an(t.acc),at(t.acc)));
 if(bl||t.bill){const late=bl?.dueDay?faGec(t,bl):0;h+=box('Fatura',r('Fatura',bl?.name||'Silinmiş fatura')+(bl?.dueDay?r('Son ödeme günü','Ayın '+bl.dueDay+'. günü')+r('Durum',late>0?late+' gün gecikmeli ödendi':'Zamanında ödendi'):''))}
 if(sb||t.sub)h+=box('Abonelik',r('Abonelik',sb?.name||'Silinmiş abonelik')+(sb?r('Yenilenme',subWhen(sb)):''));
 if(t.loan){const l=loanOf(t),i=l&&loanInfo(l);h+=box('Kredi',r('Kredi',l?.name||'Silinmiş kredi')+(t.lno?r('Taksit',t.lno+(l?' / '+l.n:'')):'')+(i?r('Kalan borç',fmt(i.debt),i.left+' taksit'):''))}
 if(t.car){const c1=cars.find(x=>x.id===t.car);h+=box('Araç',r('Araç',c1?.name||'Silinmiş araç',c1?.plate||'')+(t.lt?r('Yakıt',NF2.format(t.lt)+' litre','Litresi '+fmt(r2c(t.amount/t.lt))):'')+(t.km?r('Kilometre',NF0.format(t.km)+' km'):'')+(t.lt?r('Depo',t.full===false?'Tam dolmadı':'Tam doldu'):''))}
 if(t.kind==='out'){const all=tx.filter(x=>x.month===t.month&&x.kind==='out'&&x.cat===t.cat);if(all.some(x=>x.id===t.id)){const sum=all.reduce((a,x)=>a+x.amount,0),l=num(house?.catLimits?.[t.cat]),p=sum?t.amount/sum*100:0;
  h+=box(esc(c.n)+' · '+esc(mLabel(t.month)),r('Kategoride toplam',fmt(sum),all.length+' kayıt')+'<div class="dtM"><span class="track"><i style="width:'+p.toFixed(1)+'%;background:'+c.c+'"></i></span><small>Bu kaydın payı %'+Math.round(p)+'</small></div>'+(l?r('Kategori limiti',fmt(l),sum>l?fmt(sum-l)+' aşıldı':fmt(l-sum)+' kaldı'):''))}}
 const p=(k,id,ms,s)=>'<div class="dtR"><span>'+k+'</span><b class="dtP">'+avHtml(id,'sm')+'<span>'+esc(who(id))+(ms?'<small>'+esc(dLong(ms))+'</small>':'')+(s?'<small>'+esc(s)+'</small>':'')+'</span></b></div>';
 const lg=t.upAt?logs.find(x=>x.act==='edit'&&x.by===t.upBy&&Math.abs(x.at-t.upAt)<5000):null,ch=lg&&/\(([^()]*→[^()]*)\)\s*$/.exec(lg.text||'')?.[1];
 h+=box('Kayıt bilgisi',p('Ekleyen',t.by,t.at)+(t.upAt?p('Son düzenleyen',t.upBy,t.upAt,ch?'Tutar: '+ch:''):r('Düzenleme','Hiç düzenlenmedi'))+
  r('Tepkiler',rxList(t).map(([u,e])=>e+' '+who(u)).join(', ')||'Yok')+r('Eşitleme',t._p?'Gönderilmeyi bekliyor':'Kaydedildi'));
 H('dtBody',h+barHtml(t.id)+'<p class="fisN">'+esc(house?.name||'Aile bütçesi')+' · Aile Bütçe Defteri</p></div></div>'+(t.tags?.length?'<div class="dtTg">'+tagHtml(t)+'</div>':'')+'<div class="qBtns'+(t.kind==='out'||t.kind==='in'?'':' two2')+'">'+(t.ph?'<button type="button" data-ph="'+esc(t.ph)+'">'+gi('camera')+'Fotoğrafı aç</button>':t.kind==='out'||t.kind==='in'?'<label>'+gi('camera')+'Fotoğraf ekle<input type="file" accept="image/*" id="dtPhF" hidden></label>':'')+'<button type="button" data-dt="send">'+gi('send')+'Resim gönder</button>'+(t.kind==='out'?'<button type="button" data-dt="gar">'+gi('shield-check')+'Garanti ekle</button>':'')+'</div><p class="note">Düzenlemek için listede satırı sola kaydırın.</p>');openSheet('dtSheet');$('dtSheet').querySelector('.sheet').scrollTop=0}
document.addEventListener('pointerdown',e=>{if(swOpen&&!e.target.closest('.swW.open'))swClose()},{capture:true,passive:true});

// Eldeki kopya canlı değilse (eski aylar) düzenlemeden önce sunucudaki son hâli alınır
async function tazeAc(t){if(!canliAy(t.month)&&navigator.onLine)try{const s=await Promise.race([getDoc(doc(col('tx'),t.id)),new Promise(r=>setTimeout(r,2500))]);if(s){if(!s.exists()){toast('Bu kayıt silinmiş');return}t={id:t.id,...s.data()}}}catch(e){}openTx(t)}
$('txForm').onsubmit=async e=>{e.preventDefault();if(kBusy)return;calcEnd();
 if(editing&&canliAy(editing.month)){const l=tum().find(x=>x.id===editing.id);if(!l){$('txSheet').classList.remove('on');toast('Bu kayıt az önce silinmiş');return}
  if((l.upAt||0)!==(editing.upAt||0)){toast('Eşiniz bu kaydı az önce değiştirdi; son hâli açıldı');openTx(l);return}editing=l}if($('fTag').value.trim()){tagAdd($('fTag').value);$('fTag').value=''}
 const amount=num($('fAmt').value);if(!amount)return $('fAmt').focus();
 if(!payAcc){toast('Önce Hesaplar\'dan bir hesap ekleyin');return}
 const date=$('fDate').value||today(),now=Date.now();
 const data={kind,amount,cat,date,month:date.slice(0,7),acc:payAcc,accs:[payAcc],note:$('fNote').value.trim().slice(0,80),
  by:editing?.by||me.uid,at:editing?.at||now};
 const q=num($('fQty').value),u=num($('fUnit').value);if(!$('qtyBox').hidden&&q&&u){data.qty=q;data.unit=Math.abs(q*u-amount)<.02?u:r2n(amount/q)} // tutar elle değiştiyse birim fiyat ona uyar
 if(editing){data.upAt=now;data.upBy=me.uid}
 if(editing?.bill)data.bill=editing.bill;if(editing?.bm)data.bm=editing.bm;if(editing?.auto)data.auto=true;if(editing?.man)data.man=true;
 if(recFrom){const r=recurs.find(x=>x.id===recFrom.id);if(r?.done?.[data.month]){$('txSheet').classList.remove('on');toast('Bu düzenli işlem '+MONTHS[+data.month.slice(5)-1]+' ayı için zaten eklenmiş');return}}
 if(editing?.sub)data.sub=editing.sub;
 if(editing?.rec)data.rec=editing.rec;if(editing?.loan){data.loan=editing.loan;data.lno=editing.lno||null}
 if(fTags.length)data.tags=[...fTags];
 if(kind==='out'&&!$('carW').hidden&&fCar){data.car=fCar;const lt=numL($('fLt').value),km=Math.round(num($('fKm').value));if(lt)data.lt=lt;if(km)data.km=km;if(lt)data.full=$('fFull').checked}
 if(!editing&&!dupOk&&!recFrom){const d=dupOf(data);if(d){showDup(d);return}}dupOk=false;
 try{localStorage.setItem('pay-'+kind,payAcc)}catch(e){}
 const b=editing?kBatch():writeBatch(fs);if(fPh?.d)data.ph=phPut(b,fPh.d);else if(editing?.ph&&!fPh?.del)data.ph=editing.ph;
 if(editing?.ph&&editing.ph!==data.ph&&!warr.some(x=>x.ph===editing.ph))b.delete(doc(col('photos'),editing.ph));
 if(fTags.some(t=>!(house.tags||[]).includes(t)))b.update(hRef(),{tags:arrayUnion(...fTags)});const nP=kind==='out'&&!editing&&!$('instW').hidden?(+$('fInst').value||1):1;let alert=budgetNote({...data,amount:r2n(amount/nP)});if(date>today())alert+=' · İleri tarihli: hesap bakiyesi şimdiden değişir';
 {const ca=acc(payAcc);if(kind==='out'&&ca?.type==='card'&&ca.limit&&amount-(editing&&editing.acc===payAcc?editing.amount:0)>avail(ca))alert+=' · Uyarı: kart limiti yetersiz'}
 const n=kind==='out'&&!$('instW').hidden?(+$('fInst').value||1):1;
 if(!editing&&n>1&&kind==='out'&&acc(payAcc)?.type==='card'){
  const grp=newId(),per=Math.floor(amount/n*100)/100,[y,mo,dd]=date.split('-').map(Number);let first=null;
  for(let i=0;i<n;i++){const mk=shift(date.slice(0,7),i);const dt=mk+'-'+pad(Math.min(dd,daysIn(mk)));
   const t={...data,amount:i===n-1?Math.round((amount-per*(n-1))*100)/100:per,date:dt,month:mk,grp,inst:{n,i:i+1,total:amount}};
   b.set(doc(col('tx')),t);if(!i)first=t}
  applyEff(b,null,first);logIt(b,'add',first);
 }else{
  const ref=editing?doc(col('tx'),editing.id):recFrom?doc(col('tx'),'abn_dz_'+recFrom.id+'_'+data.month):doc(col('tx'));if(editing)varsa(b,editing.id,{upAt:now});
  if(recFrom){data.at=tekAt();data.rec=recFrom.id;data.auto=true;data.man=true;b.update(doc(col('recur'),recFrom.id),new FieldPath('done',data.month),ref.id)}
  if(editing?.rx)data.rx=editing.rx; // düzenlemede tepkiler korunur
  b.set(ref,data);applyEff(b,editing,data);
  logIt(b,editing?'edit':'add',data,editing&&editing.amount!==amount?' ('+fmt(editing.amount)+' → '+fmt(amount)+')':'');
  if(!editing&&$('fRec').checked){const r=doc(col('recur'));data.rec=r.id;b.set(ref,data);
   b.set(r,{kind,amount,cat,acc:payAcc,note:data.note,day:+date.slice(8),since:data.month,active:true,by:me.uid,at:data.at,done:{[data.month]:ref.id}})}
 }
 recFrom=null;if(shopDone&&!editing){shopDone.forEach(id=>b.delete(doc(col('list'),id)))}shopDone=null;const ed0=editing;if(ed0){if(!await kYaz(b,[kChk(ed0)]))return;if(editing===ed0)$('txSheet').classList.remove('on')}else{commit(b);$('txSheet').classList.remove('on')}
 const a=acc(data.acc);toast((ed0?'Kayıt güncellendi':fmt(amount)+' · '+(a?a.name:'')+(a&&kind==='out'?(a.type==='card'?' ile ödendi':' ile ödendi'):''))+(n>1&&!ed0?' · '+n+' taksit':'')+alert)};
let silId='';
$('fDel').onclick=async()=>{let t=editing;if(!t||!$('txSheet').classList.contains('on')||silId===t.id||kBusy)return;
 if(canliAy(t.month)){const l=tum().find(x=>x.id===t.id);if(!l){$('txSheet').classList.remove('on');toast('Bu kayıt zaten silinmiş');return}t=l}
 if(t.kind==='goal'){const g=goals.find(x=>x.id===t.goal);if(!g){toast('Bu hedef silinip parası iade edilmiş; bu kayıt silinirse bakiye bozulur');return}
  if(r2n((g.saved||0)-t.amount)<0){toast('Hedefte artık bu kadar para yok; önce çekilen kaydı silin');return}}
 silId=t.id;setTimeout(()=>{silId=''},1500);const {id,...body}=t;delete body._p;
 if(t.grp){try{const g=await getDocs(query(col('tx'),where('grp','==',t.grp)));const docs=g.docs.map(d=>({id:d.id,...d.data()}));
  if(docs.length<t.inst.n&&(g.metadata?.fromCache||!navigator.onLine)){toast('Taksitlerin tamamını silmek için internet gerekli');return}
  const b=kBatch();docs.forEach(d=>{varsa(b,d.id);b.delete(doc(col('tx'),d.id));applyEff(b,d,null)});logIt(b,'del',docs.find(d=>d.inst?.i===1)||t);if(!await kYaz(b,docs.map(kChk)))return;
  $('txSheet').classList.remove('on');toast(docs.length+' taksit silindi, kart limiti geri yüklendi')}catch(e){fail(e)}return}
 const b=kBatch();varsa(b,id);b.delete(doc(col('tx'),id));applyEff(b,t,null);logIt(b,'del',t);
 const sb=subOf(t),sbM=sb&&paidKey(sb.paid,id),rc=t.rec&&recurs.find(r=>r.id===t.rec),rcM=rc&&paidKey(rc.done,id),bl0=t.bill&&bills.find(x=>x.id===t.bill),blM=bl0&&paidKey(bl0.paid,id);
 if(sbM)b.update(doc(col('subs'),t.sub),new FieldPath('paid',sbM),'x');if(rcM)b.update(doc(col('recur'),t.rec),new FieldPath('done',rcM),null);
 if(t.kind==='goal'&&goals.some(g=>g.id===t.goal))b.update(doc(col('goals'),t.goal),{saved:increment(-t.amount)});
 if(blM)b.update(doc(col('bills'),t.bill),new FieldPath('paid',blM),null);
 const ln=loanOf(t),lnP=ln&&paidKey(ln.paid,id);if(lnP)b.update(doc(col('loans'),t.loan),new FieldPath('paid',lnP),'x');
 if(!await kYaz(b,[kChk(t)]))return;let phT=t.ph&&!warr.some(x=>x.ph===t.ph)?setTimeout(()=>{const b3=writeBatch(fs);b3.delete(doc(col('photos'),t.ph));commit(b3)},9000):0;
 if(!editing||editing.id===id)$('txSheet').classList.remove('on');
 toast('Kayıt silindi',()=>{clearTimeout(phT);const b2=writeBatch(fs);if(lnP)b2.update(doc(col('loans'),t.loan),new FieldPath('paid',lnP),id);if(sbM)b2.update(doc(col('subs'),t.sub),new FieldPath('paid',sbM),id);if(rcM)b2.update(doc(col('recur'),t.rec),new FieldPath('done',rcM),id);if(t.kind==='goal'&&goals.some(g=>g.id===t.goal))b2.update(doc(col('goals'),t.goal),{saved:increment(t.amount)});if(blM&&bills.some(x=>x.id===t.bill&&!x.paid?.[blM]))b2.update(doc(col('bills'),t.bill),new FieldPath('paid',blM),id);b2.set(doc(col('tx'),id),body);applyEff(b2,null,body);logIt(b2,'add',body,' (geri alındı)');commit(b2)})};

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
 if(!p&&s.em)return tile(s.em,s.c||'#c2255c');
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
function subState(s){if(s.active===false)return{k:'ok',t:'Duraklatıldı',d:99};if(accts.length&&!acc(s.acc))return{k:'late',t:'Hesap seçin',d:0};
 const nowKey=today().slice(0,7);if(s.paid?.[nowKey])return s.paid[nowKey]==='x'?{k:'ok',t:'Bu ay atlandı',d:80}:{k:'paid',t:'Bu ay ödendi',d:80};
 const nx=subNext(s);if(!nx)return{k:'ok',t:'—',d:90};const df=dayDiff(nx);
 if(df<=0)return{k:'soon',t:'Bugün',d:0};if(df===1)return{k:'soon',t:'Yarın',d:1};
 if(df<=5)return{k:'soon',t:df+' gün sonra',d:df};return{k:'ok',t:dTr(nx),d:df}}
function subSince(day,per,mon,now){const nowKey=today().slice(0,7),d=new Date().getDate();
 const due=per==='y'?+nowKey.slice(5)===mon:true;return due&&Math.min(day,daysIn(nowKey))<d&&!now?shift(nowKey,1):nowKey}

/* otomatik düşme: günü gelen her abonelik için bir kez gider kaydı yazılır (kayıt kimliği abn_<abonelik>_<ay>; iki telefon aynı anda denese de kurallar ikinciyi reddeder) */
const subDone=new Set();let subT=0;const tekAt=()=>Date.now()+Math.random();
const odIsle=(c,i,ay,id)=>getDoc(doc(col('tx'),id)).then(s=>{if(s.exists())return updateDoc(doc(col(c),i),new FieldPath('paid',ay),id)}).catch(()=>{});
function subsSoon(){clearTimeout(subT);subT=setTimeout(()=>{subsRun();loansRun()},400)}
function subsRun(){if(!hid||!me||!boot?.done||!subs.length)return;
 const nowKey=today().slice(0,7),d=new Date().getDate(),made=[];
 subs.forEach(s=>{if(s.active===false||!s.amount||!acc(s.acc))return;
  let m=s.since||nowKey;
  for(let i=0;i<24&&m<=nowKey;i++,m=shift(m,1)){const day=subDue(s,m);
   if(day==null||s.paid?.[m]||subDone.has(s.id+m)||(m===nowKey&&day>d))continue;
   const ay=m;subDone.add(s.id+m);const id='abn_'+s.id+'_'+m;
   const t={kind:'out',amount:s.amount,cat:'abonelik',date:m+'-'+pad(day),month:m,acc:s.acc,accs:[s.acc],note:s.name,by:s.by||me.uid,at:tekAt(),sub:s.id,auto:true};
   const b=writeBatch(fs);b.set(doc(col('tx'),id),t);applyEff(b,null,t);b.update(doc(col('subs'),s.id),new FieldPath('paid',m),id);logIt(b,'add',t,' · otomatik abonelik');
   b.commit().catch(e=>{if(e?.code==='permission-denied')odIsle('subs',s.id,ay,id);else subDone.delete(s.id+ay)});made.push(t)}});
 if(made.length){const tot=made.reduce((x,t)=>x+t.amount,0),a=acc(made[0].acc),same=made.every(t=>t.acc===made[0].acc);
  toast('🔁 '+(made.length===1?made[0].note:made.length+' abonelik')+' · '+fmt(tot)+(same&&a?' · '+a.name+(a.type==='card'?' kartından ödendi':' hesabından ödendi'):' otomatik ödendi'))}}
setInterval(subsSoon,10*60e3);

function subRow(s){const st=subState(s),a=acc(s.acc);
 return '<div class="swW"><button type="button" class="row abnR swR'+(s.active===false?' off':'')+'" data-sub="'+esc(s.id)+'">'+subCi(s)+'<span class="mid"><b>'+esc(s.name)+'</b><small>'+esc(subWhen(s))+(a?' · '+esc(a.name):'')+'</small></span><span class="abnE"><b>'+esc(fmt(s.amount))+(s.per==='y'?'<i>/yıl</i>':'')+'</b><span class="pill '+st.k+'">'+esc(st.t)+'</span></span></button><button type="button" class="swAct" data-swedit="sub:'+esc(s.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}
function subUpRows(){return subs.filter(s=>{if(s.active===false)return false;const st=subState(s);return st.k==='soon'}).sort((a,b)=>subState(a).d-subState(b).d).map(subRow).join('')}
function renderSubs(){const act=subs.filter(s=>s.active!==false),mo=act.reduce((x,s)=>x+subMonthly(s),0),nowKey=today().slice(0,7);
 $('sMon').textContent=fmt(Math.round(mo));$('sYear').textContent=fmt(Math.round(mo*12));
 const paid=subs.filter(s=>s.paid?.[nowKey]&&s.paid[nowKey]!=='x').reduce((x,s)=>x+(findTx(s.paid[nowKey])?.amount??s.amount),0);$('sPaid').textContent=fmt(paid);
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
  active:on,since,paid:editSub?.paid?{...editSub.paid}:{},by:editSub?.by||me.uid,at:editSub?.at||Date.now(),askAt:editSub?.askAt||null,askBy:editSub?.askBy||null};
 const b=writeBatch(fs);if(editSub){const {paid,...u}=data;b.update(doc(col('subs'),editSub.id),u)}else b.set(doc(col('subs')),data);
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
 if(n>1&&amt)nt.textContent=n+' × '+fmt(Math.round(amt/n*100)/100)+'. Kart limitinden '+fmt(amt)+' hemen ayrılır; gider her aya bir taksit olarak yazılır.';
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
/* ---------- Excel dosyası (.xlsx): tarayıcıda hazırlanır, dışarıya veri gönderilmez, ek kitaplık gerekmez ---------- */
const XS={def:0,title:1,head:2,money:3,date:4,tMoney:5,tText:6,pct:7,mute:8,inn:9,out:10,int:11,dt:12,bold:13,tInt:14,tPct:15,headR:16,dDate:17,dText:18,dMoney:19};
const xlEsc=v=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const xlCol=i=>{let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};
const xlDay=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5+25569};
const xlTime=ms=>{const d=new Date(ms);return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes())/864e5+25569)*1e6)/1e6};
const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return b=>{let c=~0;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return ~c>>>0}})();
function zipStore(files){const te=new TextEncoder(),out=[],cen=[];let off=0;const n=new Date(),dt=(n.getHours()<<11)|(n.getMinutes()<<5)|(n.getSeconds()>>1),dd=((n.getFullYear()-1980)<<9)|((n.getMonth()+1)<<5)|n.getDate();
 files.forEach(([name,text])=>{const nb=te.encode(name),b=te.encode(text),crc=CRC(b);
  const h=(sig,extra)=>{const a=new Uint8Array(extra?46:30),v=new DataView(a.buffer);let p=0;v.setUint32(p,sig,true);p+=4;if(extra){v.setUint16(p,20,true);p+=2}v.setUint16(p,20,true);v.setUint16(p+2,0x800,true);v.setUint16(p+4,0,true);v.setUint16(p+6,dt,true);v.setUint16(p+8,dd,true);v.setUint32(p+10,crc,true);v.setUint32(p+14,b.length,true);v.setUint32(p+18,b.length,true);v.setUint16(p+22,nb.length,true);if(extra)v.setUint32(42,off,true);return a};
  cen.push(h(0x02014b50,true),nb);const l=h(0x04034b50);out.push(l,nb,b);off+=l.length+nb.length+b.length});
 const cs=cen.reduce((a,x)=>a+x.length,0),e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,cs,true);v.setUint32(16,off,true);
 const all=[...out,...cen,e],r=new Uint8Array(off+cs+22);let p=0;all.forEach(x=>{r.set(x,p);p+=x.length});return r}
// sayfa: {n:ad, w:[sütun genişlikleri], rows:[[hücre|null]], freeze:satır, filter:'A1:C9', chart:{...}} · hücre: [değer, biçim, formül]
function xlsxFile(sheets){const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/relationships',f=[];
 const chs=sheets.map((s,i)=>s.chart?i:-1).filter(i=>i>=0);
 f.push(['[Content_Types].xml',X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+chs.map((x,i)=>'<Override PartName="/xl/drawings/drawing'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/><Override PartName="/xl/charts/chart'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>').join('')+'</Types>']);
 f.push(['_rels/.rels',X+'<Relationships xmlns="'+P+'"><Relationship Id="rId1" Type="'+R+'/officeDocument" Target="xl/workbook.xml"/></Relationships>']);
 const q=n=>"'"+n.replace(/'/g,"''")+"'",fl=sheets.map((s,i)=>s.filter?'<definedName name="_xlnm._FilterDatabase" localSheetId="'+i+'" hidden="1">'+xlEsc(q(s.n))+'!'+s.filter.replace(/([A-Z]+)(\d+)/g,'$$$1$$$2')+'</definedName>':'').join('');
 f.push(['xl/workbook.xml',X+'<workbook xmlns="'+M+'" xmlns:r="'+R+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xlEsc(s.n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets>'+(fl?'<definedNames>'+fl+'</definedNames>':'')+'<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>']);
 f.push(['xl/_rels/workbook.xml.rels',X+'<Relationships xmlns="'+P+'">'+sheets.map((s,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+R+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="'+R+'/styles" Target="styles.xml"/></Relationships>']);
 const fn=(x,c)=>'<font>'+x+'<sz val="11"/><color rgb="FF'+(c||'1C1A18')+'"/><name val="Calibri"/><family val="2"/></font>',xf=(nf,fo,fi,bo,al)=>'<xf numFmtId="'+nf+'" fontId="'+fo+'" fillId="'+fi+'" borderId="'+bo+'" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"'+(al?' applyAlignment="1"><alignment '+al+'/></xf>':'/>');
 f.push(['xl/styles.xml',X+'<styleSheet xmlns="'+M+'"><numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;₺&quot;"/><numFmt numFmtId="165" formatCode="dd\\.mm\\.yyyy"/><numFmt numFmtId="166" formatCode="dd\\.mm\\.yyyy\\ hh:mm"/></numFmts><fonts count="7">'+fn('')+'<font><b/><sz val="18"/><color rgb="FF1C1A18"/><name val="Calibri"/><family val="2"/></font>'+fn('<b/>','FFFFFF')+fn('<b/>')+fn('','7A7168')+fn('','1F7A4D')+fn('','C8371E')+'</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2A2320"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3EEE8"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFE7E1DA"/></bottom><diagonal/></border><border><left/><right/><top style="medium"><color rgb="FF2A2320"/></top><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="20">'+
  xf(0,0,0,1,'horizontal="left" indent="1"')+xf(0,1,0,0)+xf(0,2,2,0,'horizontal="left" vertical="center" indent="1"')+xf(164,0,0,1)+xf(165,0,0,1,'horizontal="left"')+xf(164,3,3,2)+xf(0,3,3,2)+xf(9,0,0,1)+xf(0,4,0,0)+xf(164,5,0,1)+xf(164,6,0,1)+xf(1,0,0,1)+xf(166,0,0,1,'horizontal="left"')+xf(0,3,0,1)+xf(1,3,3,2)+xf(9,3,3,2)+xf(0,2,2,0,'horizontal="right" vertical="center"')+xf(165,3,3,1,'horizontal="left"')+xf(0,3,3,1,'horizontal="left" indent="1"')+xf(164,3,3,1)+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']);
 sheets.forEach((s,i)=>{const ci=chs.indexOf(i);
  const rows=s.rows.map((r,y)=>r&&r.length?'<row r="'+(y+1)+'"'+(r.some(c=>c&&(c[1]===XS.head||c[1]===XS.headR))?' ht="22" customHeight="1"':'')+'>'+r.map((c,x)=>{if(!c)return '';const ref=xlCol(x)+(y+1),[v,st=0,fx]=c,a='<c r="'+ref+'" s="'+st+'"';
   if(v===''||v==null)return a+'/>';if(fx&&typeof v==='string')return a+' t="str"><f>'+xlEsc(fx)+'</f><v>'+xlEsc(v)+'</v></c>';if(typeof v==='number')return a+'>'+(fx?'<f>'+xlEsc(fx)+'</f>':'')+'<v>'+(isFinite(v)?v:0)+'</v></c>';return a+' t="inlineStr"><is><t xml:space="preserve">'+xlEsc(v)+'</t></is></c>'}).join('')+'</row>':'').join('');
  f.push(['xl/worksheets/sheet'+(i+1)+'.xml',X+'<worksheet xmlns="'+M+'" xmlns:r="'+R+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0"'+(i?'':' tabSelected="1"')+' workbookViewId="0">'+(s.freeze?'<pane ySplit="'+s.freeze+'" topLeftCell="A'+(s.freeze+1)+'" activePane="bottomLeft" state="frozen"/>':'')+'</sheetView></sheetViews><sheetFormatPr defaultRowHeight="17"/><cols>'+s.w.map((w,k)=>'<col min="'+(k+1)+'" max="'+(k+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows+'</sheetData>'+(s.filter?'<autoFilter ref="'+s.filter+'"/>':'')+'<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/>'+(ci>=0?'<drawing r:id="rId1"/>':'')+'</worksheet>']);
  if(ci<0)return;const c=s.chart,k=ci+1;
  f.push(['xl/worksheets/_rels/sheet'+(i+1)+'.xml.rels',X+'<Relationships xmlns="'+P+'"><Relationship Id="rId1" Type="'+R+'/drawing" Target="../drawings/drawing'+k+'.xml"/></Relationships>']);
  f.push(['xl/drawings/_rels/drawing'+k+'.xml.rels',X+'<Relationships xmlns="'+P+'"><Relationship Id="rId1" Type="'+R+'/chart" Target="../charts/chart'+k+'.xml"/></Relationships>']);
  const A='http://schemas.openxmlformats.org/drawingml/2006/main',C='http://schemas.openxmlformats.org/drawingml/2006/chart';
  f.push(['xl/drawings/drawing'+k+'.xml',X+'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="'+A+'"><xdr:twoCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+c.row+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>6</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+(c.row+17)+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Gelir ve gider"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="'+C+'"><c:chart xmlns:c="'+C+'" xmlns:r="'+R+'" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>']);
  const sn=xlEsc(q(s.n)),rg=(L)=>sn+'!$'+L+'$'+c.a+':$'+L+'$'+c.b,pts=(l,t)=>'<c:ptCount val="'+l.length+'"/>'+l.map((v,j)=>'<c:pt idx="'+j+'"><c:v>'+xlEsc(v)+'</c:v></c:pt>').join('');
  const ser=(j,nm,L,col,v)=>'<c:ser><c:idx val="'+j+'"/><c:order val="'+j+'"/><c:tx><c:strRef><c:f>'+sn+'!$'+L+'$'+(c.a-1)+'</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>'+nm+'</c:v></c:pt></c:strCache></c:strRef></c:tx><c:spPr><a:solidFill><a:srgbClr val="'+col+'"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/><c:cat><c:strRef><c:f>'+rg('A')+'</c:f><c:strCache>'+pts(c.cat)+'</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>'+rg(L)+'</c:f><c:numCache><c:formatCode>General</c:formatCode>'+pts(v)+'</c:numCache></c:numRef></c:val></c:ser>';
  f.push(['xl/charts/chart'+k+'.xml',X+'<c:chartSpace xmlns:c="'+C+'" xmlns:a="'+A+'" xmlns:r="'+R+'"><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>'+ser(0,'Gelir','B','1F7A4D',c.inc)+ser(1,'Gider','C','C8371E',c.out)+'<c:gapWidth val="80"/><c:axId val="111111111"/><c:axId val="222222222"/></c:barChart><c:catAx><c:axId val="111111111"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="222222222"/><c:crosses val="autoZero"/></c:catAx><c:valAx><c:axId val="222222222"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E7E1DA"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="#,##0" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="111111111"/><c:crosses val="autoZero"/></c:valAx></c:plotArea><c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>'])});
 return zipStore(f)}
// Dönemin tüm kayıtlarından ayrıntılı dosya: Özet (grafikli), Kayıtlar, Kategoriler, Kişiler, Hesaplar, Faturalar
function buildXlsx(ms,L,title,next=[],ek=null){
 const r2=n=>Math.round((n||0)*100)/100,S=XS,E=[],H0=(l,right)=>l.map((x,i)=>[x,right&&i>=right?S.headR:S.head]),ml=k=>mLabel(k),sm=ms.map(k=>sums(L.filter(t=>t.month===k)));
 const top=t=>[[[t,S.title]],[[title+' · '+(house?.name||'')+' · '+dLong(Date.now()),S.mute]],E];
 const n=ms.length,a=5,b=a+n-1,ti=sm.reduce((x,y)=>x+y.i,0),to=sm.reduce((x,y)=>x+y.o,0);
 const pc=(x,y)=>y?Math.round(x/y*1e4)/1e4:0;
 const oz={n:'Özet',w:[20,17,17,17,17,13],freeze:4,rows:[...top('Gelir ve gider özeti'),H0(['Ay','Gelir','Gider','Net','Gelirden artan','Kayıt'],1),
  ...ms.map((k,i)=>{const y=a+i,z=sm[i];return [[ml(k),S.bold],[r2(z.i),S.inn],[r2(z.o),S.out],[r2(z.i-z.o),S.money,'B'+y+'-C'+y],[pc(z.i-z.o,z.i),S.pct,'IF(B'+y+'=0,0,D'+y+'/B'+y+')'],[L.filter(t=>t.month===k).length,S.int]]}),
  [['Toplam',S.tText],[r2(ti),S.tMoney,'SUM(B'+a+':B'+b+')'],[r2(to),S.tMoney,'SUM(C'+a+':C'+b+')'],[r2(ti-to),S.tMoney,'B'+(b+1)+'-C'+(b+1)],[pc(ti-to,ti),S.tPct,'IF(B'+(b+1)+'=0,0,D'+(b+1)+'/B'+(b+1)+')'],[L.length,S.tInt,'SUM(F'+a+':F'+b+')']],
  [['Aylık ortalama',S.bold],[r2(ti/n),S.money,'AVERAGE(B'+a+':B'+b+')'],[r2(to/n),S.money,'AVERAGE(C'+a+':C'+b+')'],[r2((ti-to)/n),S.money,'AVERAGE(D'+a+':D'+b+')'],['',0],['',0]]],
  chart:{row:b+3,a,b,cat:ms.map(ml),inc:sm.map(x=>r2(x.i)),out:sm.map(x=>r2(x.o))}};
 const KN={in:'Gelir',out:'Gider',xfer:'Kart borcu ödemesi',goal:'Birikim',adj:'Bakiye düzeltme'},KNf=t=>t.tr?'Hesaplar arası aktarma':KN[t.kind],at=x=>x?(x.type==='card'?'Kredi kartı':'Nakit / banka'):'';
 const rows=[...L].sort((x,y)=>x.date.localeCompare(y.date)||(x.at||0)-(y.at||0)),h=['Tarih','Gün','Tür','Kategori','Açıklama','Gelir','Gider','Diğer işlem','Hesap','Hesap türü','Alan hesap / kart','Adet','Birim fiyat','Taksit','Taksit toplamı','Fatura / abonelik','Tekrar','Ekleyen','Eklenme zamanı','Son düzenleyen','Düzenleme zamanı','Tepkiler','Etiketler','Araç','Litre','Litre fiyatı','Kilometre','Depo','Kredi taksidi','Faturanın ayı','Fiş fotoğrafı'],e0=4+rows.length,tot=(c,v)=>[r2(v),S.tMoney,rows.length?'SUBTOTAL(109,'+c+'5:'+c+e0+')':''];
 const oth=rows.filter(t=>t.kind!=='in'&&t.kind!=='out').reduce((x,t)=>x+t.amount,0);
 const ky={n:'Kayıtlar',w:[12,12,19,20,30,15,15,15,18,14,16,8,14,9,15,20,16,14,18,15,18,18,22,16,10,13,13,14,14,16,13],freeze:4,filter:'A4:'+xlCol(h.length-1)+Math.max(4,e0),rows:[...top('Tüm kayıtlar'),H0(h),
  ...rows.map(t=>{const c=acc(t.acc),x=t.kind==='xfer'?acc(t.to):null;return [[xlDay(t.date),S.date],[WD[new Date(t.date+'T12:00').getDay()]],[KNf(t)||'Kayıt'],[t.kind==='in'||t.kind==='out'?(CAT[t.cat]?.n||'Diğer'):''],[t.kind==='goal'?(goals.find(g=>g.id===t.goal)?.name||t.note||''):(t.note||'')],
   [t.kind==='in'?r2(t.amount):'',S.inn],[t.kind==='out'?r2(t.amount):'',S.out],[t.kind!=='in'&&t.kind!=='out'?r2(t.amount):'',S.money],[c?.name||(t.acc?'Silinmiş hesap':'')],[at(c)],[x?.name||''],[t.qty||'',0],[t.unit?r2(t.unit):'',S.money],[t.inst?t.inst.i+' / '+t.inst.n:''],[t.inst?r2(t.inst.total):'',S.money],
   [billOf(t)?.name||subOf(t)?.name||''],[t.rec?'Her ay düzenli':t.auto&&!t.man?'Otomatik':''],[pName(t.by)],[t.at?xlTime(t.at):'',S.dt],[t.upAt?pName(t.upBy):''],[t.upAt?xlTime(t.upAt):'',S.dt],[rxList(t).map(([u,e])=>e+' '+first(pName(u))).join(', ')],[(t.tags||[]).join(', ')],[t.car?cars.find(x=>x.id===t.car)?.name||'Silinmiş araç':''],[t.lt||''],[t.lt?r2(t.amount/t.lt):'',S.money],[t.km||'',S.int],[t.lt?(t.full===false?'Tam dolmadı':'Tam doldu'):''],[t.lno?t.lno+' / '+(loanOf(t)?.n||'?'):''],[t.bill?ml(t.bm||t.month):''],[t.ph?'Var':'']]}),
  [['Toplam',S.tText],['',S.tText],['',S.tText],['',S.tText],['',S.tText],tot('F',ti),tot('G',to),tot('H',oth),...Array(h.length-8).fill(['',S.tText])]]};
 // satır × ay tablosu
 const grid=(st,names,val,col,extra=[])=>{const last=xlCol(n),fr=st+1,le=st+names.length,sumAll=names.reduce((x,nm)=>x+ms.reduce((p,k)=>p+val(nm,k),0),0);
  return [H0([col,...ms.map(ml),'Toplam','Aylık ortalama','Pay',...extra.map(x=>x[0])],1),
   ...names.map((nm,i)=>{const y=fr+i,v=ms.map(k=>r2(val(nm,k))),s=r2(v.reduce((p,q)=>p+q,0));return [[nm.n,S.bold],...v.map(q=>[q,S.money]),[s,S.money,'SUM(B'+y+':'+last+y+')'],[r2(s/n),S.money,xlCol(n+1)+y+'/'+n],[pc(s,sumAll),S.pct,'IF('+xlCol(n+1)+(le+1)+'=0,0,'+xlCol(n+1)+y+'/'+xlCol(n+1)+(le+1)+')'],...extra.map(x=>x[1](nm))]}),
   [['Toplam',S.tText],...[...ms.map(k=>names.reduce((p,nm)=>p+val(nm,k),0)),sumAll].map((v,i)=>[r2(v),S.tMoney,names.length?'SUM('+xlCol(i+1)+fr+':'+xlCol(i+1)+le+')':'']),[r2(sumAll/n),S.tMoney,xlCol(n+1)+(le+1)+'/'+n],[sumAll?1:0,S.tPct],...extra.map(()=>['',S.tText])]]};
 const idx=(kind,key)=>{const m={};L.forEach(t=>{if(t.kind===kind){const k=key(t)+'|'+t.month;m[k]=(m[k]||0)+t.amount}});return (nm,k)=>m[nm.id+'|'+k]||0};
 const uniq=(kind,key,name,val)=>[...new Set(L.filter(t=>t.kind===kind).map(key))].map(id=>({id,n:name(id)})).sort((x,y)=>ms.reduce((p,k)=>p+val(y,k)-val(x,k),0));
 const W=[24,...ms.map(()=>15),16,16,9,16],cn=id=>CAT[id]?.n||'Diğer',ck=t=>catId(t.cat),vo=idx('out',ck),vi=idx('in',ck),co=uniq('out',ck,cn,vo),cc=uniq('in',ck,cn,vi),lim=house?.catLimits||{};
 const g1=grid(4,co,vo,'Gider kategorisi',[['Aylık limit',x=>[num(lim[x.id])||'',S.money]]]),kt={n:'Kategoriler',w:W,freeze:4,rows:[...top('Kategorilere göre'),...g1]};
 if(cc.length)kt.rows.push(E,...grid(kt.rows.length+2,cc,vi,'Gelir kategorisi'));
 const bk=t=>t.by||'?',po=idx('out',bk),pi=idx('in',bk),pn=id=>pName(id),ko=uniq('out',bk,pn,po),kg=uniq('in',bk,pn,pi),ks={n:'Kişiler',w:W,freeze:4,rows:[...top('Kişilere göre'),...grid(4,ko,po,'Gider ekleyen')]};
 if(kg.length)ks.rows.push(E,...grid(ks.rows.length+2,kg,pi,'Gelir ekleyen'));
 const hs={n:'Hesaplar',w:[24,16,17,17,17,17,17,19,17,16,17,17,16],freeze:4,rows:[...top('Hesaplar ve kartlar'),H0(['Hesap','Tür','Güncel bakiye','Güncel borç','Kart limiti','Dönem geliri','Dönem gideri','Kullanılabilir limit','Hesap kesim günü','Son ödeme günü','Son ekstre borcu','Ekstreden kalan','Asgari ödeme'],2),
  ...accts.map(x=>{const l=L.filter(t=>t.acc===x.id),z=sums(l),cd=x.type==='card';return [[x.name,S.bold],[at(x)],[cd?'':r2(x.balance),S.money],[cd?r2(x.debt):'',S.money],[cd&&x.limit?r2(x.limit):'',S.money],[r2(z.i),S.inn],[r2(z.o),S.out],[cd&&x.limit?r2(avail(x)):'',S.money],[x.cut||'',S.int],[x.due||'',S.int],...(q=>[[q?r2(q.st):'',S.money],[q?r2(q.left):'',S.money],[q?r2(q.min):'',S.money]])(cd?stmtInfo(x):null)]})]};
 const out=[oz,ky,kt,ks,hs],fk=t=>faName(t),FL=L.filter(t=>t.kind==='out'&&t.cat==='fatura');
 if(FL.length){const m={};FL.forEach(t=>{const k=fk(t)+'|'+t.month;m[k]=(m[k]||0)+t.amount});const v=(x,k)=>m[x.id+'|'+k]||0,l=[...new Set(FL.map(fk))].map(x=>({id:x,n:x})).sort((x,y)=>ms.reduce((p,k)=>p+v(y,k)-v(x,k),0));out.push({n:'Faturalar',w:W,freeze:4,rows:[...top('Faturalara göre'),...grid(4,l,v,'Fatura')]})}
 // faturaların ve aboneliklerin kendisi (ödeme günü, bu ayki durum)
 const nk=today().slice(0,7);
 if(bills.length||subs.length){const rw=[...top('Fatura ve abonelik takibi'),H0(['Ad','Tür','Tutar','Ödeme günü','Bu ay','Hesap'])];
  bills.forEach(x=>{const st=billState(x,nk),pt=x.paid?.[nk]&&L.find(t=>t.id===x.paid[nk]);rw.push([[x.name,S.bold],['Fatura'],[r2(x.amount),S.money],['Her ayın '+x.dueDay+'. günü'],[x.paid?.[nk]?'Ödendi':st.t||'Ödenmedi'],[pt?acc(pt.acc)?.name||'':'']])});
  subs.forEach(x=>rw.push([[x.name,S.bold],['Abonelik'],[r2(x.amount),S.money],[subWhen(x)],[x.active===false?'Duraklatıldı':x.paid?.[nk]==='x'?'Atlandı':x.paid?.[nk]?'Ödendi':subDue(x,nk)==null?'Bu ay yok':'Bekliyor'],[acc(x.acc)?.name||'']]));
  out.push({n:'Fatura takibi',w:[26,13,16,24,18,20],freeze:4,rows:rw})}
 // ileri aylara yazılmış taksitler: ortalamaları bozmasın diye toplamlara katılmaz, ayrı sayfada durur
 if(next.length){const l=[...next].sort((x,y)=>x.date.localeCompare(y.date)),e=4+l.length;out.push({n:'Gelecek aylar',w:[13,30,20,12,16,18,20],freeze:4,rows:[...top('Gelecek aylara yazılı kayıtlar'),H0(['Tarih','Açıklama','Kategori','Taksit','Tutar','Hesap','Ekleyen']),...l.map(t=>[[xlDay(t.date),S.date],[t.note||''],[CAT[t.cat]?.n||''],[t.inst?t.inst.i+' / '+t.inst.n:''],[r2(t.amount),S.money],[acc(t.acc)?.name||''],[pName(t.by)]]),[['Toplam',S.tText],['',S.tText],['',S.tText],['',S.tText],[r2(l.reduce((p,t)=>p+t.amount,0)),S.tMoney,'SUM(E5:E'+e+')'],['',S.tText],['',S.tText]]]})}
 if(ek)out.push(...ekSayfa(ms,L,next,ek,top,H0,grid));
 // gün gün: işlem olan her günün toplamı
 const days=[...new Set(rows.map(t=>t.date))],dn=4+days.length,by={};rows.forEach(t=>(by[t.date]=by[t.date]||[]).push(t));
 const wd=k=>WD[new Date(k+'T12:00').getDay()];
 out.splice(1,0,{n:'Gün gün',w:[13,13,18,16,16,16,9,44],freeze:4,filter:'A4:H'+Math.max(4,dn),rows:[...top('Gün gün gelir ve gider'),H0(['Tarih','Gün','Ay','Gelir','Gider','Net','Kayıt','Neler var']),
  ...days.map((k,i)=>{const z=sums(by[k]),y=5+i;return [[xlDay(k),S.date],[wd(k)],[ml(k.slice(0,7))],[r2(z.i),S.inn],[r2(z.o),S.out],[r2(z.i-z.o),S.money,'D'+y+'-E'+y],[by[k].length,S.int],[by[k].map(t=>t.note||CAT[t.cat]?.n||KNf(t)).join(', ').slice(0,300)]]}),
  [['Toplam',S.tText],['',S.tText],['',S.tText],...[['D',ti],['E',to],['F',ti-to]].map(([c,v])=>[r2(v),S.tMoney,days.length?'SUBTOTAL(109,'+c+'5:'+c+dn+')':'']),[L.length,S.tInt,days.length?'SUBTOTAL(109,G5:G'+dn+')':''],['',S.tText]]]});
 // ay ay: her aya ayrı sayfa; günler başlık, altında o günün bütün kayıtları
 [...ms].reverse().forEach(m=>{const D=days.filter(k=>by[k].some(t=>t.month===m));if(!D.length)return;const rw=[...top(ml(m)+' dökümü'),H0(['Tarih','Saat','Tür','Kategori','Açıklama','Gelir','Gider','Diğer işlem','Hesap','Ayrıntı','Ekleyen'])];
  D.forEach(k=>{const l=by[k].filter(t=>t.month===m),z=sums(l),a1=rw.length+2,b1=rw.length+1+l.length,ot=l.filter(t=>t.kind!=='in'&&t.kind!=='out').reduce((p,t)=>p+t.amount,0),sb=(c,v)=>[r2(v),S.dMoney,'SUBTOTAL(9,'+c+a1+':'+c+b1+')'];
   rw.push([[xlDay(k),S.dDate],[wd(k),S.dText],[l.length+' kayıt',S.dText],['',S.dText],['',S.dText],sb('F',z.i),sb('G',z.o),sb('H',ot),['',S.dText],['',S.dText],['',S.dText]]);
   l.forEach(t=>rw.push([[''],[t.at?hm(t.at):''],[KNf(t)||'Kayıt'],[t.kind==='in'||t.kind==='out'?(CAT[t.cat]?.n||'Diğer'):''],[t.kind==='goal'?(goals.find(g=>g.id===t.goal)?.name||t.note||''):(t.note||'')],[t.kind==='in'?r2(t.amount):'',S.inn],[t.kind==='out'?r2(t.amount):'',S.out],[t.kind!=='in'&&t.kind!=='out'?r2(t.amount):'',S.money],[acc(t.acc)?.name||''],
    [[t.qty&&t.unit?t.qty+' × '+fmt(t.unit):'',t.inst?'Taksit '+t.inst.i+'/'+t.inst.n+', toplam '+fmt(t.inst.total):'',billOf(t)?'Fatura: '+billOf(t).name:'',subOf(t)?'Abonelik: '+subOf(t).name:'',t.kind==='xfer'?(t.tr?'Alan hesap: ':'Ödenen kart: ')+(acc(t.to)?.name||''):'',t.rec?'Her ay düzenli':'',t.lno?'Kredi taksidi '+t.lno+(loanOf(t)?'/'+loanOf(t).n:''):'',t.bm&&t.bm!==t.month?MONTHS[+t.bm.slice(5)-1]+' faturası':'',t.car?'Araç: '+(cars.find(x=>x.id===t.car)?.name||'silinmiş'):'',t.ph?'Fiş fotoğrafı var':'',t.auto&&!t.man?'Otomatik':'',t.lt?NF2.format(t.lt)+' lt':'',t.km?NF0.format(t.km)+' km':'',t.tags?.length?'Etiket: '+t.tags.join(', '):''].filter(Boolean).join(' · ')],[pName(t.by)]]))});
  const z=sums(L.filter(t=>t.month===m)),e=rw.length,ot=L.filter(t=>t.month===m&&t.kind!=='in'&&t.kind!=='out').reduce((p,t)=>p+t.amount,0),sb=(c,v)=>[r2(v),S.tMoney,'SUBTOTAL(9,'+c+'5:'+c+e+')'];
  rw.push([['Ay toplamı',S.tText],...Array(4).fill(['',S.tText]),sb('F',z.i),sb('G',z.o),sb('H',ot),['Net: '+sfmt(r2(z.i-z.o)),S.tText],['',S.tText],['',S.tText]]);
  out.push({n:ml(m),w:[13,13,19,20,30,16,16,16,18,38,18],freeze:4,rows:rw})});
 if(ek)out.unshift(icSayfa(out,top,H0));
 return xlsxFile(out)}
const XLT='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
async function xlSave(btn,ms,L,title,name,next=[],ek=null){if(btn.disabled)return;if(!L.length){toast('Bu dönemde kayıt yok');return}btn.disabled=true;
 try{if(await saveFile(name,buildXlsx(ms,L,title,next,ek),XLT))toast('Excel dosyası hazır · '+(L.length+next.length)+' kayıt')}catch(e){fail(e)}finally{btn.disabled=false}}
$('xlBtn').onclick=()=>{const ms=[...Array(6)].map((_,i)=>shift(month,i-5)).filter((k,i,a)=>i===5||tx.some(t=>a.slice(0,i+1).includes(t.month)));
 xlSave($('xlBtn'),ms,tx.filter(t=>ms.includes(t.month)),mLabel(ms[0])+(ms.length>1?' – '+mLabel(ms[ms.length-1]):''),'aile-butce-'+ms[0]+'_'+ms[ms.length-1]+'.xlsx')};
// Hareketler'in üstündeki düğme: defterin başından bugüne bütün kayıtlar (telefondaki 6 aylık bölüm değil, tamamı)
let xlAll=null;
$('allXl').onclick=async()=>{const b=$('allXl');if(b.disabled)return;b.disabled=true;b.classList.add('busy');let L,ekLog=[];
 try{if(!xlAll){const s=await getDocs(col('tx'));xlAll=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&typeof t.date==='string').map(t=>t.month?t:{...t,month:t.date.slice(0,7)});setTimeout(()=>{xlAll=null},30e3)}L=taze(xlAll,()=>true);ekLog=await getDocs(col('log')).then(s=>s.docs.map(d=>d.data())).catch(()=>logs)}
 catch(e){fail(e)}finally{b.disabled=false;b.classList.remove('busy')}
 if(!L)return;if(!L.length){toast('Henüz kayıt yok');return}
 const nk=today().slice(0,7),next=L.filter(t=>t.month>nk);L=L.filter(t=>t.month<=nk);const k=L.map(t=>t.month).sort(),ms=[];for(let m=k[0];m<=k[k.length-1]&&ms.length<240;m=shift(m,1))ms.push(m);
 await xlSave(b,ms,L,mLabel(ms[0])+(ms.length>1?' – '+mLabel(ms[ms.length-1]):''),'aile-butce-tum-kayitlar-'+today()+'.xlsx',next,{log:ekLog})};
$('yrXl').onclick=()=>{const y=yr;const go=L1=>{const nk=today().slice(0,7),L=L1.filter(t=>t.month<=nk),ms=[...Array(12)].map((_,i)=>y+'-'+pad(i+1)).filter((k,i,a)=>k<=nk&&L.some(t=>a.slice(0,i+1).includes(t.month)));return xlSave($('yrXl'),ms,L,y+' yılı','aile-butce-'+y+'.xlsx')};
 loadYear(y).then(go).catch(fail)};

/* ---------- yedekleme ---------- */
// Dosyayı telefona verir: iPhone'da paylaş menüsü (Dosyalar'a Kaydet), olmazsa indirme.
async function saveFile(name,text,type,linkOnly){
 if(window.SAVE_FILE)return window.SAVE_FILE(name,text,type);
 const blob=new Blob([text],{type});
 if(!linkOnly)try{const f=new File([blob],name,{type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true}}
 catch(e){if(e?.name==='AbortError')return false}
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);return true}
const BK_NEW=['loans','cars','warr','sik'],BK_COLS=['tx','bills','accounts','recur','goals','subs','list',...BK_NEW];
const BK_HOUSE=['name','limit','catLimits','cats','memberAv','tags'];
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
  for(const c of BK_COLS)(j.data[c]||[]).forEach(r=>{if(!r||typeof r!=='object'||typeof r.id!=='string'||!r.id||r.id.includes('/'))return;const {id,...body}=r;ops.push(b=>b.set(doc(col(c),id),body))});
  for(const c of BK_COLS){if(BK_NEW.includes(c)&&!j.data[c])continue; /* eski yedekte yoksa bugünkü veriye dokunma */const kal=new Set((j.data[c]||[]).map(r=>r?.id)),snap=await getDocs(col(c));snap.docs.forEach(d=>{if(!kal.has(d.id))ops.push(b=>b.delete(doc(col(c),d.id)))})}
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
  for(const c of ['tx','bills','recur','goals','subs','list','loans','cars','warr','sik','photos']){const snap=await getDocs(col(c));snap.docs.forEach(d=>{ops.push(b=>b.delete(doc(col(c),d.id)));if(c==='tx')n++})}
  const as=await getDocs(col('accounts'));as.docs.forEach(d=>{const a=d.data();ops.push(b=>b.update(doc(col('accounts'),d.id),a.type==='card'?{debt:0}:{balance:0}))});
  for(let i=0;i<ops.length;i+=400){const b=writeBatch(fs);ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}
  const b=writeBatch(fs);b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:'del',kind:'adj',cat:null,amount:0,text:'Defter sıfırlandı ('+n+' kayıt silindi)'});await b.commit();
  $('rstSheet').classList.remove('on');render();toast('Defter sıfırlandı')}
 catch(e){fail(e)}finally{btn.textContent='Tüm verileri sil ve sıfırla';btn.disabled=true}};

$('csvBtn').onclick=()=>$('allXl').click(); // Hareketler'deki tam dökümle aynı dosya

/* ---------- faturalar ---------- */
let editBill=null,payBill=null,billAcc=null,payM='';
function openBill(bl){editBill=bl||null;$('billTitle').textContent=bl?'Faturayı düzenle':'Fatura ekle';$('bDel').hidden=!bl;
 $('bName').value=bl?.name||'';bEm=bl?.em||'';drawBEm();$('bAmt').value=bl?.amount||'';$('bDay').value=bl?.dueDay||'';openSheet('billSheet')}
$('addBill').onclick=()=>openBill();
let bEm='';
function drawBEm(){const auto=billIc($('bName').value,'').e;H('bEms','<button type="button" data-be="" class="'+(bEm?'':'on')+'">Otomatik '+(ge(auto)||esc(auto))+'</button>'+BILL_PICK.map(e=>'<button type="button" data-be="'+e+'" class="'+(bEm===e?'on':'')+'" aria-label="'+e+'">'+(ge(e)||e)+'</button>').join(''))}
$('bEms').onclick=e=>{const b=e.target.closest('[data-be]');if(b){bEm=b.dataset.be;drawBEm()}};
$('bName').addEventListener('input',()=>{if(!bEm)drawBEm()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-bill]');if(b)swPeek(b)
 const p=e.target.closest('[data-pay]');if(p){const x=bills.find(y=>y.id===p.dataset.pay);if(x){payBill=x;payM=p.dataset.paym||month;const nk=today().slice(0,7);$('pDate').value=payM===nk||p.dataset.paym?today():payM+'-'+pad(Math.min(x.dueDay,daysIn(payM)));billAcc=defPay('bill')||accts.find(a=>a.type!=='card')?.id||accts[0]?.id;
  $('payTitle').textContent=x.name+' · '+MONTHS[+payM.slice(5)-1]+' faturası';$('pAmt').value=x.amount;payGrid('pPays',billAcc);openSheet('paySheet')}}});
$('pPays').onclick=e=>{const b=e.target.closest('[data-p]');if(b){billAcc=b.dataset.p;payGrid('pPays',billAcc)}};
$('billForm').onsubmit=e=>{e.preventDefault();
 const data={name:$('bName').value.trim().slice(0,40),amount:num($('bAmt').value),dueDay:Math.min(31,Math.max(1,parseInt($('bDay').value)||1)),em:bEm||null};
 if(!data.name)return;if(!data.amount)return $('bAmt').focus();
 if(!editBill&&ikiz($('billForm'),bills.find(x=>tagKey(x.name)===tagKey(data.name)),'Bu adla bir fatura zaten var'))return;
 const b=writeBatch(fs);if(editBill)b.update(doc(col('bills'),editBill.id),data);else b.set(doc(col('bills')),{...data,since:today().slice(0,7),paid:{}});commit(b);
 $('billSheet').classList.remove('on');toast('Fatura kaydedildi')};
$('bDel').onclick=()=>{const bl=editBill;if(!bl)return;const {id,...body}=bl;
 const b=writeBatch(fs);b.delete(doc(col('bills'),id));commit(b);$('billSheet').classList.remove('on');
 toast('Fatura silindi',()=>{const b2=writeBatch(fs);b2.set(doc(col('bills'),id),body);commit(b2)})};
$('payForm').onsubmit=e=>{e.preventDefault();const bl=payBill;if(!bl||!billAcc)return;
 const amount=num($('pAmt').value);
 if(!amount)return $('pAmt').focus();const date=$('pDate').value||today(),bm=payM||date.slice(0,7),lb=bills.find(x=>x.id===bl.id);
 if(!lb||lb.paid?.[bm]){$('paySheet').classList.remove('on');toast(lb?bl.name+' '+MONTHS[+bm.slice(5)-1]+' faturası zaten ödenmiş':'Bu fatura silinmiş');return}
 // kayıt kimliği fatura ve aya bağlıdır: iki telefon aynı anda ödese de sunucu ikinci kaydı reddeder, para iki kez çıkmaz
 const ref=doc(col('tx'),'abn_ft_'+bl.id+'_'+bm);
 const t={kind:'out',amount,cat:'fatura',date,month:date.slice(0,7),acc:billAcc,accs:[billAcc],note:bl.name,by:me.uid,at:tekAt(),bill:bl.id,bm,auto:true,man:true};
 try{localStorage.setItem('pay-bill',billAcc)}catch(e){}
 const b=writeBatch(fs);b.set(ref,t);applyEff(b,null,t);b.update(doc(col('bills'),bl.id),new FieldPath('paid',bm),ref.id);logIt(b,'add',t);b.commit().catch(e=>e?.code==='permission-denied'?toast(bl.name+' faturasını az önce eşiniz ödedi; ikinci kez yazılmadı'):fail(e));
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
 H('wkBars',per.map((x,i)=>'<button type="button" data-wd="'+x.k+'" class="'+(x.k===td?'td':'')+(x.k>td?' fut':'')+'" aria-label="'+esc(dayLbl(x.k))+'"><em>'+(x.o?kfmt(x.o):'')+'</em><span class="bx">'+(x.i?'<i class="g" style="height:'+(x.i/mx*100).toFixed(1)+'%"></i>':'')+(x.o||!x.i?'<i class="'+(x.o?'r':'z')+'" style="height:'+(x.o/mx*100).toFixed(1)+'%"></i>':'')+'</span><small>'+DSH[i]+'</small></button>').join(''));
 H('wkT','<tr><th>Gün</th><th>Gelir</th><th>Gider</th></tr>'+per.filter(x=>x.n).map(x=>{const d=new Date(x.k+'T12:00');return '<tr data-wd="'+x.k+'" class="'+(x.k===td?'tdy':'')+'"><td>'+WD[d.getDay()]+'<small>'+d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3)+(x.n?' · '+x.n+' kayıt':'')+'</small></td><td class="'+(x.i?'i':'')+'">'+(x.i?esc(fmt(x.i)):'—')+'</td><td class="'+(x.o?'o':'')+'">'+(x.o?esc(fmt(x.o)):'—')+'</td></tr>'}).join('')+
  (per.some(x=>!x.n&&x.k<=td)?'<tr class="nil"><td colspan="3">'+per.filter(x=>!x.n&&x.k<=td).map(x=>WD[new Date(x.k+'T12:00').getDay()]).join(', ')+': kayıt yok</td></tr>':'')+
  '<tr class="tot"><td>Toplam<small>'+wl.length+' kayıt</small></td><td>'+esc(fmt(s.i))+'</td><td>'+esc(fmt(s.o))+'</td></tr>'+
  (s.o?'<tr class="avg"><td colspan="2">Günlük ortalama gider</td><td>'+esc(fmt(Math.round(s.o/Math.max(1,days.filter(k=>k<=td).length))))+'</td></tr>':''));
 const bc={};wl.forEach(t=>{if(t.kind==='out')bc[catId(t.cat)]=(bc[catId(t.cat)]||0)+t.amount});const cs=Object.entries(bc).sort((a,b)=>b[1]-a[1]);
 H('wkCats',cs.length?cs.map(([c,v])=>{const p=Math.round(v/s.o*100),cc=CAT[c]||CAT.diger;return '<div class="wkC">'+ci(c)+'<div><b>'+esc(cc.n)+'</b><div class="tr"><i style="width:'+p+'%;background:'+cc.c+'"></i></div></div><span class="v">'+esc(fmt(v))+'<small>%'+p+'</small></span></div>'}).join(''):'<p class="empty" style="padding:8px 0">Bu hafta gider yok.</p>');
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
 let st='';if(bl&&bl.dueDay){const gec=faGec(t,bl);st=gec>0?' · <span class="late">'+gec+' gün gecikmeli</span>':' · <span class="ontime">zamanında</span>'}const wd=t.by===me?.uid?'Siz ödediniz':who(t.by)+' ödedi';
 return '<div class="swW"><button class="tapRow swR" data-tx="'+esc(t.id)+'">'+billCi(faName(t),bl?.em)+'<span class="mid"><b>'+esc(faName(t))+'</b><small>'+esc(dt)+'</small><small><span class="dot" style="background:'+pCol(t.by)+'"></span>'+esc(wd)+st+(t._p?'<span class="pend" title="Gönderilmeyi bekliyor">⏳</span>':'')+'</small></span><span class="amt out">'+esc(fmt(t.amount))+(a?'<small>'+esc(a.name)+'</small>':'')+'</span></button><button type="button" class="swAct" data-swedit="tx:'+esc(t.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}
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
 H('faChart',all.length?chartM.map(m=>'<div class="faBar'+(m===month?' cur':'')+'"><span>'+MONTHS[+m.slice(5)-1].slice(0,3)+' '+m.slice(2,4)+'</span><em><i style="width:'+((byM[m]?.tot||0)/top*100).toFixed(1)+'%"></i></em><b>'+esc(fmt(byM[m]?.tot||0))+'</b></div>').join(''):'<p class="empty">Ödeme yapıldıkça aylık toplamlar burada çizilir.</p>');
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
/* ========== Sürüm 1.1: kayıt ========== */
/* ---------- tutarda hesap makinesi: 120 + 45 × 2 ---------- */
let cx=[];
const OPS={'+':'+','-':'−','*':'×','/':'÷'},r2c=n=>Math.round(n*100)/100;
function calcRun(a){const s=[...a];if(typeof s[s.length-1]!=='number')s.pop();
 for(let i=1;i<s.length;){if(s[i]==='*'||s[i]==='/'){s.splice(i-1,3,s[i]==='*'?s[i-1]*s[i+1]:s[i+1]?s[i-1]/s[i+1]:0)}else i+=2}
 let v=s[0]||0;for(let i=1;i<s.length;i+=2)v=s[i]==='+'?v+s[i+1]:v-s[i+1];return Math.max(0,r2c(v))}
const amtVal=()=>{const v=num($('fAmt').value);return cx.length?calcRun(v?[...cx,v]:cx):v};
function calcDraw(){const e=$('amtX');e.hidden=!cx.length;if(!cx.length)return;const v=num($('fAmt').value);
 e.textContent=cx.map(x=>typeof x==='number'?fmt(x).replace(/\u00A0₺$/,''):OPS[x]).join(' ')+(v?' '+fmt(v).replace(/\u00A0₺$/,''):'')+(cx.length>1&&v?' = '+fmt(amtVal()):'')}
function calcOp(op){const f=$('fAmt'),v=num(f.value);if(f.disabled)return;if(!v&&!cx.length)return;
 if(v)cx.push(v,op);else cx[cx.length-1]=op;f.value='';calcDraw();f.focus();txUi()}
function calcEnd(){if(!cx.length)return;const v=amtVal();cx=[];$('fAmt').value=v||'';calcDraw();updInst();txUi()}
function calcClear(){cx=[];calcDraw()}
$('calc').addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()}); // klavye kapanmasın
$('calc').onclick=e=>{const b=e.target.closest('[data-op]');if(!b)return;if(b.dataset.op==='=')calcEnd();else calcOp(b.dataset.op)};
$('fAmt').addEventListener('keydown',e=>{const k=e.key==='x'||e.key==='X'?'*':e.key;if(OPS[k]){e.preventDefault();calcOp(k)}else if(k==='='||(k==='Enter'&&cx.length)){e.preventDefault();calcEnd()}});
$('fAmt').addEventListener('input',calcDraw);
$('fSave').addEventListener('click',calcEnd,true);

/* ---------- etiketler ---------- */
let fTags=[];
const tagKey=s=>s.toLocaleLowerCase('tr');
const tagClean=s=>String(s||'').replace(/[#,;]/g,' ').replace(/\s+/g,' ').trim().slice(0,24);
function allTags(){const m={};(house?.tags||[]).forEach(t=>{if(typeof t==='string'&&t)m[tagKey(t)]={t,n:0,at:0}});
 tx.forEach(x=>(x.tags||[]).forEach(t=>{const k=tagKey(t),e=m[k]||(m[k]={t,n:0,at:0});e.n++;e.at=Math.max(e.at,x.at||0)}));
 return Object.values(m).sort((a,b)=>b.at-a.at||b.n-a.n).map(x=>x.t)}
function tagAdd(s){const t=tagClean(s);if(!t)return;const known=allTags().find(x=>tagKey(x)===tagKey(t))||t;
 if(fTags.length>=5){toast('Bir kayda en çok 5 etiket eklenebilir');return}if(!fTags.some(x=>tagKey(x)===tagKey(known)))fTags.push(known);drawTags()}
function drawTags(){const q=tagKey($('fTag').value.trim()),rest=allTags().filter(t=>!fTags.some(x=>tagKey(x)===tagKey(t))&&(!q||tagKey(t).includes(q))).slice(0,8);
 H('tgOn',fTags.map((t,i)=>'<button type="button" data-tgx="'+i+'" aria-label="'+esc(t)+' etiketini kaldır">'+esc(t)+gi('x')+'</button>').join(''));
 H('tgSug',rest.map(t=>'<button type="button" data-tga="'+esc(t)+'">'+esc(t)+'</button>').join(''));$('tgSug').hidden=!rest.length;$('tgOn').hidden=!fTags.length}
$('fTag').addEventListener('input',e=>{if(/[,;]/.test(e.target.value)){e.target.value.split(/[,;]/).forEach(tagAdd);e.target.value=''}drawTags()});
$('fTag').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();tagAdd(e.target.value);e.target.value='';drawTags()}});
$('tgW').addEventListener('click',e=>{const a=e.target.closest('[data-tga]'),x=e.target.closest('[data-tgx]');if(a){tagAdd(a.dataset.tga);$('fTag').value='';drawTags()}if(x){fTags.splice(+x.dataset.tgx,1);drawTags()}});
const tagHtml=t=>(t.tags||[]).map(x=>'<button type="button" class="tgB" data-tag="'+esc(x)+'">'+gi('tag')+esc(x)+'</button>').join('');
// Bir etiketin bütün zamanlardaki toplamı: kategorilere göre dağılım ve kayıtlar
async function openTag(name){$('tagT').textContent=name;H('tagBody','<p class="empty">Yükleniyor…</p>');openSheet('tagSheet');
 let L;try{const s=await getDocs(query(col('tx'),where('tags','array-contains',name)));L=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number')}catch(e){H('tagBody','<p class="empty">Yüklenemedi. Bağlantınızı kontrol edin.</p>');return}
 if($('tagT').textContent!==name)return;avTx=L;const s=sums(L),by={};L.forEach(t=>{if(t.kind==='out')by[catId(t.cat)]=(by[catId(t.cat)]||0)+t.amount});
 const cs=Object.entries(by).sort((a,b)=>b[1]-a[1]),ds=L.map(t=>t.date).sort();
 H('tagBody',!L.length?'<p class="empty">Bu etiketle kayıt yok.</p>':'<div class="abnSum"><div><small>Gider</small><b style="color:var(--out)">'+esc(fmt(s.o))+'</b></div><div><small>Gelir</small><b style="color:var(--good)">'+esc(fmt(s.i))+'</b></div><div><small>Kayıt</small><b>'+L.length+'</b></div></div><p class="note" style="margin:10px 2px 4px">'+esc(ds[0]===ds[ds.length-1]?dTr(ds[0]):dTr(ds[0])+' – '+dTr(ds[ds.length-1]))+'</p>'+
  (cs.length?'<div class="card">'+cs.map(([c,v])=>'<div class="wkC">'+ci(c)+'<div><b>'+esc((CAT[c]||CAT.diger).n)+'</b><div class="tr"><i style="width:'+Math.round(v/s.o*100)+'%;background:'+(CAT[c]||CAT.diger).c+'"></i></div></div><span class="v">'+esc(fmt(v))+'<small>%'+Math.round(v/s.o*100)+'</small></span></div>').join('')+'</div>':'')+
  '<div class="faHd" style="margin:18px 2px 8px">Kayıtlar</div><div class="card">'+[...L].sort((a,b)=>b.date.localeCompare(a.date)||(b.at||0)-(a.at||0)).slice(0,150).map(t=>txRow(t,{full:true})).join('')+'</div>');deco()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tag]');if(b)openTag(b.dataset.tag)});

/* ---------- fiş fotoğrafı: telefonda küçültülür, ayrı belgede durur; yalnızca açılınca indirilir ---------- */
let fPh=null; // null: değişmedi · {d}: yeni · {del:true}: kaldırıldı
const phCache={};
async function shrinkImg(f){const url=URL.createObjectURL(f);try{const img=new Image();img.decoding='async';await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});
 let k=Math.min(1,1500/Math.max(img.naturalWidth,img.naturalHeight)),q=.72,d='';
 for(let i=0;i<7;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);if(d.length<240000)break;k*=.84;q=Math.max(.5,q-.06)}
 if(d.length>900000)throw new Error('big');return d}finally{URL.revokeObjectURL(url)}}
const phOk=d=>/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d||'');
function drawPh(){const has=fPh?.d||(!fPh?.del&&editing?.ph);$('phTx').textContent=has?'Eklendi':'Ekle';$('phDel').hidden=!has;const im=$('phIm');im.hidden=!fPh?.d;if(fPh?.d)im.src=fPh.d;else im.removeAttribute('src')}
async function pickPh(input,done){const f=input.files?.[0];input.value='';if(!f)return;try{done(await shrinkImg(f))}catch(e){toast('Bu fotoğraf açılamadı, başka bir fotoğraf deneyin')}}
$('phFile').onchange=e=>pickPh(e.target,d=>{fPh={d};drawPh()});
$('phDel').onclick=e=>{e.preventDefault();e.stopPropagation();fPh=editing?.ph?{del:true}:null;drawPh()};
// b: yazım grubu · yeni fotoğrafı ekler, kimliğini döndürür
function phPut(b,d){const r=doc(col('photos'));phCache[r.id]=d;b.set(r,{d,by:me.uid,at:Date.now()});return r.id}
async function phGet(id){if(phCache[id])return phCache[id];const s=await getDoc(doc(col('photos'),id));const d=s.exists()?s.data()?.d:null;if(phOk(d))phCache[id]=d;return phOk(d)?d:null}
async function openPh(id){$('phBig').hidden=true;$('phMsg').hidden=false;$('phMsg').textContent='Fotoğraf açılıyor…';$('phView').classList.add('on');
 try{const d=await phGet(id);if(!d)throw 0;$('phBig').src=d;$('phBig').hidden=false;$('phMsg').hidden=true}catch(e){$('phMsg').textContent=navigator.onLine?'Fotoğraf bulunamadı.':'Fotoğrafı görmek için internete bağlanın.'}}
$('phView').onclick=e=>{if(e.target===$('phBig')){$('phView').classList.toggle('zoom');return}$('phView').classList.remove('on','zoom')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(b)openPh(b.dataset.ph)});

/* ---------- aynı kayıt uyarısı ---------- */
let dupOk=false;
function dupOf(d){return tx.find(t=>t.kind===d.kind&&t.date===d.date&&(t.inst?t.inst.i===1&&t.inst.total===d.amount:t.amount===d.amount))||null}
const agoTxt=ms=>{const m=Math.floor((Date.now()-ms)/60000);return m<1?'az önce':m<60?m+' dakika önce':m<1440?Math.floor(m/60)+' saat önce':dayLbl(dayKey(ms)).toLocaleLowerCase('tr')};
function showDup(t){$('dupT').textContent=(t.by===me.uid?'Siz ':first(pName(t.by))+' ')+(t.at?agoTxt(t.at)+' ':'')+'aynı tutarı '+(t.by===me.uid?'eklediniz':'ekledi')+'. Aynı alışveriş olabilir mi?';H('dupRow',txRow(t,{full:true}));moneyUp();openSheet('dupSheet')}
$('dupGo').onclick=()=>{$('dupSheet').classList.remove('on');dupOk=true;$('txForm')._son=0;$('txForm').requestSubmit()};
$('dupNo').onclick=()=>{$('dupSheet').classList.remove('on');$('txSheet').classList.remove('on');shopDone=null;toast('Kayıt eklenmedi')};

/* ---------- gerçek fiş görünümü: Detaylar panelinin resmi ---------- */
const FONT='TLsym,"Schibsted Grotesk",system-ui,sans-serif';
function wrapT(x,s,w){const out=[];let l='';String(s).split(/\s+/).forEach(k=>{while(x.measureText(k).width>w&&k.length>1){let i=k.length-1;while(i>1&&x.measureText(k.slice(0,i)).width>w)i--;if(l){out.push(l);l=''}out.push(k.slice(0,i));k=k.slice(i)}const n=l?l+' '+k:k;if(x.measureText(n).width>w&&l){out.push(l);l=k}else l=n});if(l)out.push(l);return out}
let dtTx=null;
const fontHazir=()=>Promise.race([Promise.all([500,600,700,800].map(w=>document.fonts?.load(w+' 24px '+FONT,'Ağış 1₺'))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
async function fisImg(){const t=dtTx,B=$('dtBody');if(!t)return null;await fontHazir();
 const W=760,P=56,c=document.createElement('canvas'),x=c.getContext('2d'),items=[];let y=0;
 const put=(f,h)=>{items.push([y,f]);y+=h};x.font='500 24px '+FONT;
 y=64;put((X,Y)=>{X.font='800 34px '+FONT;X.textAlign='center';X.fillText(house?.name||'Aile bütçesi',W/2,Y+30)},46);
 put((X,Y)=>{X.font='500 22px '+FONT;X.fillStyle='#776d62';X.textAlign='center';X.fillText(B.querySelector('.dtTop small').textContent+' · '+dTr(t.date),W/2,Y+26);X.fillStyle='#1b1712'},52);
 const dash=(X,Y)=>{X.strokeStyle='#b9ae9f';X.lineWidth=2;X.setLineDash([9,8]);X.beginPath();X.moveTo(P,Y);X.lineTo(W-P,Y);X.stroke();X.setLineDash([])};
 for(const el of B.querySelectorAll('.dtH,.dtR')){
  if(el.classList.contains('dtH')){put((X,Y)=>dash(X,Y+14),30);const s=el.textContent;put((X,Y)=>{X.font='700 24px '+FONT;X.textAlign='left';X.fillText(s,P,Y+26)},46);continue}
  if(/^(Düzenleme|Tepkiler|Eşitleme)$/.test(el.children[0].textContent))continue;
  const k=el.children[0].textContent,b=el.children[1],sm=[...b.querySelectorAll('small')].map(q=>q.textContent);let v='';const cl=b.cloneNode(true);cl.querySelectorAll('small,.av,svg').forEach(q=>q.remove());v=cl.textContent.trim();
  x.font='600 24px '+FONT;const vl=wrapT(x,v,360);x.font='500 20px '+FONT;const sl=sm.flatMap(q=>wrapT(x,q,360));
  put((X,Y)=>{X.textAlign='left';X.font='500 24px '+FONT;X.fillStyle='#776d62';X.fillText(k,P,Y+26);X.textAlign='right';X.fillStyle='#1b1712';X.font='600 24px '+FONT;vl.forEach((q,i)=>X.fillText(q,W-P,Y+26+i*31));X.font='500 20px '+FONT;X.fillStyle='#776d62';sl.forEach((q,i)=>X.fillText(q,W-P,Y+22+vl.length*31+i*26));X.fillStyle='#1b1712'},12+vl.length*31+sl.length*26)}
 put((X,Y)=>dash(X,Y+16),34);
 put((X,Y)=>{X.font='800 30px '+FONT;X.textAlign='left';X.fillText('TOPLAM',P,Y+42);X.textAlign='right';X.font='800 42px '+FONT;X.fillStyle=t.kind==='in'?'#1f7a4d':t.kind==='out'?'#c8301f':'#1b1712';X.fillText(B.querySelector('.dtA').textContent,W-P,Y+44);X.fillStyle='#1b1712'},74);
 put((X,Y)=>{barD(t.id).forEach(([a,w])=>X.fillRect(P+a*(W-2*P),Y+14,w*(W-2*P),64))},104);
 const H1=y+30,m=26;c.width=W+2*m;c.height=H1+2*m;x.fillStyle='#e9e3da';x.fillRect(0,0,c.width,c.height);x.translate(m,m);x.fillStyle='#fffdf8';x.shadowColor='rgba(60,40,20,.25)';x.shadowBlur=22;x.shadowOffsetY=8;
 x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,H1-16);for(let i=0;i<38;i++)x.lineTo(W-(i+1)*W/38,i%2?H1-16:H1);x.closePath();x.fill();x.shadowColor='transparent';x.fillStyle='#1b1712';items.forEach(([Y,f])=>f(x,Y));
 return new Promise(r=>c.toBlob(r,'image/png'))}
function barD(id){const o=[];let p=0,s=7;for(let i=0;p<.985;i++){s=(s*31+(id.charCodeAt(i%id.length)||9)+i)%997;const w=(1+s%3)*.0045,g=(1+(s>>3)%3)*.0045;o.push([p,Math.min(w,1-p)]);p+=w+g}return o}
const barHtml=id=>'<svg class="fisB" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">'+barD(id).map(([a,w])=>'<rect x="'+(a*100).toFixed(2)+'" width="'+(w*100).toFixed(2)+'" height="12"/>').join('')+'</svg>';
$('dtBody').addEventListener('click',async e=>{const b=e.target.closest('[data-dt]');if(!b||!dtTx)return;const k=b.dataset.dt,t=dtTx;
 if(k==='send'){b.disabled=true;try{const im=await fisImg();if(im)await saveFile('fis-'+t.date+'.png',im,'image/png')}catch(err){toast('Fiş hazırlanamadı')}b.disabled=false}
 if(k==='gar'){$('dtSheet').classList.remove('on');openWarr(null,t)}});
$('dtBody').addEventListener('change',e=>{if(e.target.id!=='dtPhF')return;const t=dtTx;pickPh(e.target,d=>{const b=writeBatch(fs),id=phPut(b,d);b.update(doc(col('tx'),t.id),{ph:id});commit(b);toast('Fotoğraf eklendi');openDt({...t,ph:id})})});

/* ========== Sürüm 1.1: hesaplar ========== */
/* ---------- hesaplar arası aktarma ---------- */
let trA=null,trB=null;
const cashAcc=a=>a.type!=='card';
function drawTr(){payGrid('trFrom',trA,cashAcc);payGrid('trTo',trB,a=>cashAcc(a)&&a.id!==trA);const a=acc(trA),v=num($('trAmt').value);
 $('trNote').textContent=a&&v?(v>(a.balance||0)?a.name+' bakiyesi yetersiz görünüyor: '+fmt(a.balance||0)+'.':a.name+' '+fmt((a.balance||0)-v)+', '+(acc(trB)?.name||'')+' '+fmt((acc(trB)?.balance||0)+v)+' olur.'):'Aktarma gelir ya da gider sayılmaz; para yalnızca hesap değiştirir.'}
function openTr(from){const L=accts.filter(cashAcc);if(L.length<2){toast('Aktarma için ikinci bir Nakit / banka hesabı ekleyin');openAcc();setAccType('cash');return}
 trA=from||L[0].id;trB=L.find(a=>a.id!==trA).id;$('trAmt').value='';$('trNot').value='';$('trDate').value=today();drawTr();openSheet('trSheet');setTimeout(()=>$('trAmt').focus(),60)}
$('trBtn').onclick=()=>openTr();
$('trFrom').onclick=e=>{const b=e.target.closest('[data-p]');if(b){trA=b.dataset.p;if(trB===trA)trB=accts.find(a=>cashAcc(a)&&a.id!==trA)?.id;drawTr()}};
$('trTo').onclick=e=>{const b=e.target.closest('[data-p]');if(b){trB=b.dataset.p;drawTr()}};
$('trAmt').addEventListener('input',drawTr);
$('trForm').onsubmit=e=>{e.preventDefault();const amount=num($('trAmt').value),date=$('trDate').value||today();if(!amount||!trA||!trB||trA===trB)return;
 const t={kind:'xfer',tr:true,amount,acc:trA,to:trB,accs:[trA,trB],cat:'xfer',date,month:date.slice(0,7),note:$('trNot').value.trim().slice(0,80),by:me.uid,at:Date.now()};
 if(ikizTx($('trForm'),t))return;
 const b=writeBatch(fs);b.set(doc(col('tx')),t);applyEff(b,null,t);logIt(b,'add',t);commit(b);$('trSheet').classList.remove('on');toast(fmt(amount)+' aktarıldı · '+acc(trA).name+' › '+acc(trB).name)};

/* ---------- kredi takibi: taksit günü gelince seçilen hesaptan kendiliğinden ödenir (abonelikler gibi, ay başına bir kez) ---------- */
const LTYPE=[['ihtiyac','İhtiyaç','landmark'],['konut','Konut','house'],['tasit','Taşıt','car'],['diger','Diğer','receipt']];
const loanOf=t=>t&&t.loan?loans.find(l=>l.id===t.loan):null;
const loanIc=l=>'<span class="ci gl" style="--c:#455a64">'+gi((LTYPE.find(x=>x[0]===l.type)||LTYPE[0])[2])+'</span>';
function loanInfo(l){const pm=Object.entries(l.paid||{}).filter(([,v])=>v&&v!=='x').map(([m])=>m),done=Math.min(l.n,(l.done||0)+pm.length),left=l.n-done;let nx=l.since||today().slice(0,7);
 for(let i=0;i<600&&l.paid?.[nx];i++)nx=shift(nx,1);const end=left>0?shift(nx,left-1):pm.sort().pop()||l.since;
 return{done,left,debt:r2c(left*l.amount),next:left>0?nx+'-'+pad(Math.min(l.day,daysIn(nx))):null,end,pct:Math.round(done/l.n*100)}}
const loanDebt=()=>loans.reduce((a,l)=>a+loanInfo(l).debt,0);
const loanDone=new Set();
function loansRun(){if(!hid||!me||!boot?.done||!loans.length)return;const nk=today().slice(0,7),d=new Date().getDate(),made=[];
 loans.forEach(l=>{if(!l.amount||!acc(l.acc))return;let left=loanInfo(l).left,m=l.since||nk;
  for(let i=0;i<60&&m<=nk&&left>0;i++,m=shift(m,1)){const day=Math.min(l.day,daysIn(m));if(l.paid?.[m]||(m===nk&&day>d))continue;if(loanDone.has(l.id+m)){left--;continue}
   const ay=m;loanDone.add(l.id+m);left--;const id='abn_kr_'+l.id+'_'+m,no=l.n-left;
   const t={kind:'out',amount:l.amount,cat:'kredi',date:m+'-'+pad(day),month:m,acc:l.acc,accs:[l.acc],note:l.name,by:l.by||me.uid,at:tekAt(),loan:l.id,lno:no,auto:true};
   const b=writeBatch(fs);b.set(doc(col('tx'),id),t);applyEff(b,null,t);b.update(doc(col('loans'),l.id),new FieldPath('paid',m),id);logIt(b,'add',t,' · '+no+'/'+l.n+' taksit, otomatik');b.commit().catch(e=>{if(e?.code==='permission-denied')odIsle('loans',l.id,ay,id);else loanDone.delete(l.id+ay)});made.push(t)}});
 if(made.length)toast((made.length===1?made[0].note+' taksiti':made.length+' kredi taksiti')+' · '+fmt(made.reduce((a,t)=>a+t.amount,0))+' ödendi')}
function renderLoans(){const L=loans.map(l=>({l,i:loanInfo(l)})).sort((a,b)=>(a.i.left?0:1)-(b.i.left?0:1)||(a.i.next||'').localeCompare(b.i.next||''));
 H('krList',L.length?(L.some(x=>x.i.left)?'<div class="krTop"><span>Kalan kredi borcu<small>Faiz dahil, kalan taksitlerin toplamı</small></span><b>'+esc(fmt(loanDebt()))+'</b></div>':'')+L.map(({l,i})=>'<div class="swW"><div class="row swR" data-peek>'+loanIc(l)+'<span class="mid"><b>'+esc(l.name)+'</b><small>'+i.done+'/'+l.n+' taksit · ayda '+esc(fmt(l.amount))+'</small><small>'+(i.left?'Sıradaki '+esc(dTr(i.next))+'<br>Son taksit '+esc(mShort(i.end)):'Kredi bitti')+'</small><span class="track"><i style="width:'+i.pct+'%;background:var(--good)"></i></span></span><span class="amt">'+esc(fmt(i.debt))+'<small>kalan</small></span></div><button type="button" class="swAct" data-swedit="loan:'+esc(l.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>').join(''):'<p class="empty">Ev, taşıt ya da ihtiyaç kredinizi ekleyin; taksit her ay günü gelince kendiliğinden ödensin.</p>')}
document.addEventListener('click',e=>{const r=e.target.closest('[data-peek]');if(r&&!e.target.closest('button'))swPeek(r)});
let edLoan=null,lnAcc=null,lnType='ihtiyac';
function loanSince(day,old){const nk=today().slice(0,7);if(old)return old;return Math.min(day,daysIn(nk))<new Date().getDate()?shift(nk,1):nk}
function drawLn(){H('lnType',LTYPE.map(([k,n,i])=>'<button type="button" data-lt="'+k+'" class="'+(k===lnType?'on':'')+'">'+gi(i)+n+'</button>').join(''));payGrid('lnAcc',lnAcc,cashAcc);
 const n=parseInt($('lnN').value)||0,dn=parseInt($('lnDone').value)||0,a=num($('lnAmt').value),day=parseInt($('lnDay').value)||0;
 if(!(n>0&&a&&day>=1&&day<=31&&dn<n)){$('lnInfo').textContent=dn>=n&&n?'Ödenen taksit, toplam taksitten az olmalı.':'Bilgileri girince kalan borç ve bitiş ayı burada görünür.';return}
 const p=edLoan?.paid||{},cnt=Object.values(p).filter(v=>v&&v!=='x').length,i=loanInfo({n,amount:a,day:Math.min(31,day),done:edLoan?Math.max(0,dn-cnt):dn,paid:p,since:loanSince(day,edLoan?.since)}),df=i.next?dayDiff(i.next):0;
 $('lnInfo').innerHTML='Kalan <b>'+i.left+' taksit, '+esc(fmt(i.debt))+'</b>. Son taksit <b>'+esc(mShort(i.end))+'</b>. Sıradaki ödeme '+esc(df<=0?'bugün, kaydedince hemen':dTr(i.next))+'.'}
function openLoan(l){edLoan=l||null;$('lnT').textContent=l?'Krediyi düzenle':'Kredi ekle';$('lnDel').hidden=!l;lnType=l?.type||'ihtiyac';lnAcc=l&&acc(l.acc)?l.acc:accts.find(cashAcc)?.id||null;
 $('lnName').value=l?.name||'';$('lnAmt').value=l?.amount||'';$('lnN').value=l?.n||'';$('lnDone').value=l?loanInfo(l).done:'';$('lnDay').value=l?.day||'';drawLn();openSheet('lnSheet')}
$('addLoan').onclick=()=>openLoan();
$('lnForm').addEventListener('input',drawLn);
$('lnForm').addEventListener('click',e=>{const t=e.target.closest('[data-lt]'),p=e.target.closest('#lnAcc [data-p]');if(t){lnType=t.dataset.lt;drawLn()}if(p){lnAcc=p.dataset.p;drawLn()}});
$('lnForm').onsubmit=e=>{e.preventDefault();const name=$('lnName').value.trim().slice(0,30),amount=num($('lnAmt').value),n=parseInt($('lnN').value),dn=parseInt($('lnDone').value)||0,day=Math.min(31,parseInt($('lnDay').value)||0);
 if(!name)return $('lnName').focus();if(!amount)return $('lnAmt').focus();if(!(n>0&&n<=480))return $('lnN').focus();if(!(day>=1))return $('lnDay').focus();if(dn<0||dn>=n){toast('Ödenen taksit, toplam taksitten az olmalı');return}if(!lnAcc){toast('Önce bir Nakit / banka hesabı ekleyin');return}
 if(edLoan)edLoan=loans.find(x=>x.id===edLoan.id)||edLoan;
 const cnt=Object.values(edLoan?.paid||{}).filter(v=>v&&v!=='x').length;if(edLoan&&dn<cnt){toast('Uygulamadan ödenen '+cnt+' taksit var; daha az yazılamaz');return}
 const d={name,type:lnType,amount,n,done:edLoan?dn-cnt:dn,day,acc:lnAcc,since:loanSince(day,edLoan?.since),paid:edLoan?.paid?{...edLoan.paid}:{},by:edLoan?.by||me.uid,at:edLoan?.at||Date.now()};
 const b=writeBatch(fs);if(edLoan){const {paid,...u}=d;b.update(doc(col('loans'),edLoan.id),u)}else b.set(doc(col('loans')),d);b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:edLoan?'edit':'add',kind:'out',cat:'kredi',amount,text:'Kredi '+(edLoan?'güncellendi':'eklendi')+': '+name+' · '+n+' taksit · '+(acc(lnAcc)?.name||'')});commit(b);
 $('lnSheet').classList.remove('on');toast(name+' kaydedildi');subsSoon()};
$('lnDel').onclick=()=>{const l=edLoan;if(!l)return;const {id,...body}=l;const b=writeBatch(fs);b.delete(doc(col('loans'),id));commit(b);$('lnSheet').classList.remove('on');
 toast(l.name+' silindi. Ödenen taksitler duruyor.',()=>{const b2=writeBatch(fs);b2.set(doc(col('loans'),id),body);commit(b2)})};

/* ---------- toplam varlık ---------- */
let nwL=null,nwAt=0,nwRq=false;
function nwParts(){const cash=accts.filter(cashAcc).reduce((a,x)=>a+(x.balance||0),0),card=accts.filter(a=>a.type==='card').reduce((a,x)=>a+(x.debt||0),0),sv=goals.reduce((a,g)=>a+(g.saved||0),0),ln=loanDebt();return{cash,card,sv,ln,net:r2c(cash+sv-card-ln)}}
// Bir kaydın toplam varlığa etkisi (hesaplar arası aktarma, kart ödemesi ve birikim varlığı değiştirmez)
function nwEff(t){const a=acc(t.acc);if(!a)return 0;if(t.kind==='in')return t.amount;if(t.kind==='out')return loanOf(t)?0:-(t.inst?(t.inst.i===1?t.inst.total:0):t.amount);if(t.kind==='adj')return t.note==='Açılış bakiyesi'?0:a.type==='card'?-t.amount:t.amount;return 0}
function nwHist(){if(!nwL)return[];const nk=today().slice(0,7),now=nwParts().net,L=taze(nwL,()=>true),m0=L.reduce((a,t)=>t.month<a?t.month:a,nk);
 return [...Array(12)].map((_,i)=>shift(nk,i-11)).filter(m=>m>=m0).map(m=>{let v=now;L.forEach(t=>{if(t.month>m)v-=nwEff(t)});loans.forEach(l=>{if(!l.done&&(l.since||'')>m)v+=l.n*l.amount});return{m,v:r2c(v)}})}
function nwLoad(){if(nwRq||(nwL&&Date.now()-nwAt<60e3))return;nwRq=true;const nk=today().slice(0,7);getDocs(query(col('tx'),where('month','in',[...Array(12)].map((_,i)=>shift(nk,i-11))))).then(s=>{nwL=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&t.month);nwAt=Date.now()}).catch(()=>{nwAt=Date.now();nwL=nwL||[]}).finally(()=>{nwRq=false;if(view==='hesaplar')renderNw(true)})}
function renderNw(still){const p=nwParts(),h=nwHist();if(!still)nwLoad();$('nwBig').textContent=fmt(Math.round(p.net));
 const pv=h.length>1?h[h.length-2]:null,df=pv?Math.round(p.net-pv.v):0;$('nwCmp').textContent=pv?(df?'Geçen ay sonuna göre '+sfmt(df):'Geçen ay sonuyla aynı'):'Hesaplar ve birikim eksi borçlar';
 let g='';if(h.length>1){const vs=h.map(x=>x.v),lo=Math.min(...vs),hi=Math.max(...vs),W=320,HH=86,X=i=>12+i*(W-24)/(h.length-1),Y=v=>12+(hi===lo?.5:(hi-v)/(hi-lo))*(HH-24),pt=h.map((x,i)=>X(i).toFixed(1)+' '+Y(x.v).toFixed(1));
  g='<svg viewBox="0 0 '+W+' '+HH+'" role="img" aria-label="'+esc(h.map(x=>mShort(x.m)+' '+fmt(x.v)).join(', '))+'"><path d="M'+pt.join('L')+'L'+X(h.length-1)+' '+HH+'L'+X(0)+' '+HH+'Z" fill="rgba(255,255,255,.1)"/><path d="M'+pt.join('L')+'" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+X(h.length-1)+'" cy="'+Y(p.net)+'" r="4.5" fill="#fff"/></svg><div class="nwX"><span>'+esc(mShort(h[0].m))+'<b>'+esc(fmt(Math.round(h[0].v)))+'</b></span><span>Bugün<b>'+esc(fmt(Math.round(p.net)))+'</b></span></div>'}
 H('nwChart',g);const r=(k,v,c)=>'<div><small>'+k+'</small><b class="'+c+'">'+esc(v)+'</b></div>';
 H('nwRows',r('Hesaplarda',fmt(Math.round(p.cash)),'')+r('Birikim',fmt(Math.round(p.sv)),'')+r('Kart borcu',p.card>0?'−'+fmt(Math.round(p.card)):fmt(Math.round(-p.card)),'')+(p.ln?r('Kredi borcu','−'+fmt(Math.round(p.ln)),''):''))}

/* ---------- kutlama: hedefe ulaşınca ve ayı limitin altında bitirince (her telefonda bir kez) ---------- */
const kutK=()=>'kut-'+(me?.uid||'');
let kutQ=[],kutA=0;
const kutGet=()=>{try{return JSON.parse(localStorage.getItem(kutK())||'null')}catch(e){return null}},kutSet=o=>{try{localStorage.setItem(kutK(),JSON.stringify(o))}catch(e){}};
function kutCheck(){if(!me||!boot?.done||boot.need.size||$('splash'))return;let s=kutGet();const done=goals.filter(g=>g.target&&(g.saved||0)>=g.target),nk=today().slice(0,7),pm=shift(nk,-1);
 if(!s){s={g:done.map(g=>g.id),m:pm};kutSet(s);return}let ch=false;
 done.forEach(g=>{if(s.g.includes(g.id))return;s.g.push(g.id);ch=true;kutQ.push({ic:'trophy',t:'Hedefe ulaştınız',b:g.name,s:fmt(g.target)+' biriktirdiniz. İkinizin de emeğine sağlık.'})});
 const keep=s.g.filter(id=>{const g=goals.find(x=>x.id===id);return g&&(g.saved||0)>=(g.target||0)});if(goals.length&&keep.length!==s.g.length){s.g=keep;ch=true}
 if(month===nk&&s.m<pm){const L=num(house?.limit),o=sums(tx.filter(t=>t.month===pm)).o;s.m=pm;ch=true;if(L&&o>0&&o<=L)kutQ.push({ic:'party-popper',t:MONTHS[+pm.slice(5)-1]+' limitin altında bitti',b:fmt(Math.round(L-o))+' artırdınız',s:fmt(L)+' bütçenin '+fmt(Math.round(o))+' kadarını harcadınız.'})}
 if(ch)kutSet(s);if(kutQ.length&&!$('kut').classList.contains('on'))kutShow(kutQ.shift())}
function kutShow(k){H('kutIc',gi(k.ic));$('kutT').textContent=k.t;$('kutB').textContent=k.b;$('kutS').textContent=k.s;$('kut').classList.add('on');if(navigator.vibrate)navigator.vibrate([12,60,12]);confetti()}
$('kutGo').onclick=()=>{$('kut').classList.remove('on');cancelAnimationFrame(kutA);if(kutQ.length)setTimeout(()=>kutShow(kutQ.shift()),350)};
function confetti(){const c=$('kutC'),x=c.getContext('2d'),W=c.width=innerWidth,Hh=c.height=innerHeight;cancelAnimationFrame(kutA);x.clearRect(0,0,W,Hh);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const C=['#ffd479','#ff8069','#5fd397','#8fb8ff','#ffffff'],P=Array.from({length:110},(_,i)=>({x:W/2+(Math.random()-.5)*60,y:Hh*.38,vx:(Math.random()-.5)*13,vy:-6-Math.random()*10,r:Math.random()*6,s:4+Math.random()*6,c:C[i%5]}));const t0=performance.now();
 const f=t=>{x.clearRect(0,0,W,Hh);P.forEach(p=>{p.vy+=.28;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=.14;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-(t-t0)/4200);x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.62);x.restore()});if(t-t0<4200&&$('kut').classList.contains('on'))kutA=requestAnimationFrame(f)};kutA=requestAnimationFrame(f)}

/* ========== Sürüm 1.1: raporlar ========== */
// İstenen ayların kayıtları: ekrandaki 6 aylık pencerede varsa oradan, yoksa sunucudan
async function txOf(ms){const have=new Set([...Array(6)].map((_,i)=>shift(month,i-5)));if(ms.every(m=>have.has(m)))return tx.filter(t=>ms.includes(t.month));
 const out=[];for(let i=0;i<ms.length;i+=12){const s=await getDocs(query(col('tx'),where('month','in',ms.slice(i,i+12))));s.docs.forEach(d=>out.push({id:d.id,...d.data()}))}return out.filter(t=>typeof t.amount==='number'&&typeof t.date==='string')}
const outs=L=>L.filter(t=>t.kind==='out'),sumA=L=>L.reduce((a,t)=>a+t.amount,0);
const byCat=L=>{const m={};outs(L).forEach(t=>m[catId(t.cat)]=r2n((m[catId(t.cat)]||0)+t.amount));return m};
const topOf=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
const catN=c=>(CAT[c]||CAT.diger).n;

/* ---------- en çok nereye ödedik ---------- */
let plMode='ay',plAll=false;
function places(L){const m={};outs(L).forEach(t=>{const n=(t.note||'').trim();if(!n||n.includes(',')||t.shop||t.bill||t.sub||t.loan||t.rec||t.inst||t.cat==='sigara')return;const k=n.toLocaleLowerCase('tr'),e=m[k]||(m[k]={k,n,cat:t.cat,s:0,c:0,at:0});e.s+=t.amount;e.c++;if((t.at||0)>=e.at){e.at=t.at||0;e.n=n;e.cat=t.cat}});return Object.values(m).map(e=>({...e,c:Math.max(1,e.c)})).sort((a,b)=>b.s-a.s)}
function renderPlaces(){const L=places(plMode==='ay'?monthTx():tx.filter(t=>t.month<=today().slice(0,7)&&t.month>=shift(month,-5)&&t.month<=month)),n=plAll?25:5,mx=L[0]?.s||1;document.querySelectorAll('#plSeg button').forEach(b=>b.classList.toggle('on',b.dataset.pl2===plMode));
 H('plList',L.length?L.slice(0,n).map(e=>'<button type="button" class="wkC plR" data-plq="'+esc(e.n)+'">'+ci(e.cat)+'<div><b>'+esc(e.n)+'</b><div class="tr"><i style="width:'+Math.max(2,Math.round(e.s/mx*100))+'%;background:'+(CAT[e.cat]||CAT.diger).c+'"></i></div><small>'+e.c+' kez · ortalama '+esc(fmt(Math.round(e.s/e.c)))+'</small></div><span class="v">'+esc(fmt(Math.round(e.s)))+'</span></button>').join(''):'<p class="empty">Kayıtlara açıklama yazdıkça (Migros, Shell, Eczane) burada toplanır.</p>');
 $('plMore').hidden=L.length<=5;$('plMore').textContent=plAll?'Daha az göster':'Diğer '+Math.min(20,L.length-5)+' yeri göster'}
$('plSeg').onclick=e=>{const b=e.target.closest('[data-pl2]');if(b){plMode=b.dataset.pl2;renderPlaces()}};
$('plMore').onclick=()=>{plAll=!plAll;renderPlaces()};
$('plList').onclick=e=>{const b=e.target.closest('[data-plq]');if(!b)return;filter='all';dayF=null;$('q').value=b.dataset.plq;if(listMode==='log')document.querySelector('#listSeg [data-l=tx]')?.click();go('hareketler')};

/* ---------- ay raporu ---------- */
let repM=null,repL=null,repP=null;
function repCard(m){const nk=today().slice(0,7);return m===nk?'Ay henüz bitmedi; rakamlar bugüne kadardır.':''}
async function openRep(m){repM=m;$('repT').textContent=mLabel(m);H('repBody','<p class="empty">Hazırlanıyor…</p>');openSheet('repSheet');
 let L;try{L=await txOf([shift(m,-1),m])}catch(e){H('repBody','<p class="empty">Yüklenemedi. Bağlantınızı kontrol edin.</p>');return}if(repM!==m)return;
 repL=L.filter(t=>t.month===m);const kz=kiyas(L,m);repP=kz.prev;const s=sums(repL),p=sums(repP),B=byCat(repL),Q=byCat(repP),Bk=byCat(kz.cur),L1=outs(repL),lim=num(house?.limit),pn=MONTHS[+shift(m,-1).slice(5)-1],cur=m===today().slice(0,7);
 $('repBtns').hidden=!L1.length&&!s.i;if($('repBtns').hidden){H('repBody','<p class="empty">Bu ay kayıt yok.</p>');return}
 const big=[...L1].filter(t=>!isFixed(t)).sort((a,b)=>b.amount-a.amount)[0],df=sums(kz.cur).o-p.o,ks=[...new Set([...Object.keys(Bk),...Object.keys(Q)])].map(c=>({c,d:(Bk[c]||0)-(Q[c]||0),v:Bk[c]||0})),up=ks.filter(x=>x.d>0).sort((a,b)=>b.d-a.d).slice(0,3),dn=ks.filter(x=>x.d<0).sort((a,b)=>a.d-b.d).slice(0,3);
 const sv=repL.filter(t=>t.kind==='goal').reduce((a,t)=>a+t.amount,0),dy=cur?new Date().getDate():daysIn(m),sp=new Set(L1.filter(t=>!isFixed(t)).map(t=>t.date)),free=[...Array(dy)].filter((_,i)=>!sp.has(m+'-'+pad(i+1))).length,cl=house?.catLimits||{},ov=Object.values(CAT).filter(c=>num(cl[c.id])&&(B[c.id]||0)>num(cl[c.id])),pl=places(repL)[0];
 const net=s.i-s.o,hd=net>=0?fmt(Math.round(net))+' artırdınız':fmt(Math.round(-net))+' fazla harcadınız';
 const li=(ic,a,b)=>'<div class="repL"><i>'+gi(ic)+'</i><span><b>'+a+'</b>'+(b?'<small>'+b+'</small>':'')+'</span></div>';
 const mv=(x,c)=>'<div class="wkC">'+ci(x.c)+'<div><b>'+esc(catN(x.c))+'</b><small>'+esc(fmt(Math.round(x.v)))+'</small></div><span class="v '+c+'">'+esc(sfmt(Math.round(x.d)))+'</span></div>';
 H('repBody','<div class="repHd"><small>'+(cur?'Bugüne kadar':'Ayın sonucu')+'</small><b>'+esc(hd)+'</b><span>'+esc(fmt(Math.round(s.i)))+' gelir, '+esc(fmt(Math.round(s.o)))+' gider</span></div>'+
  '<div class="repLs">'+(p.o?li(df>0?'trending-up':'trending-down','Gider '+esc(pn)+' ayına göre '+esc(fmt(Math.abs(Math.round(df))))+(df>0?' arttı':' azaldı'),'%'+Math.abs(Math.round(df/p.o*100))+' fark'+(kz.kis?' · iki ayın ilk '+kz.d+' günü':'')):'')+
  (lim?li('target',s.o<=lim?'Limitin '+esc(fmt(Math.round(lim-s.o)))+' altında':'Limit '+esc(fmt(Math.round(s.o-lim)))+' aşıldı','Aylık limit '+esc(fmt(lim))):'')+
  (big?li('receipt','En büyük harcama: '+esc(big.note||catN(big.cat)),esc(fmt(big.amount)+' · '+dTr(big.date)+' · '+who(big.by))):'')+(pl&&pl.c>1?li('store','En çok gidilen yer: '+esc(pl.n),pl.c+' kez, '+esc(fmt(Math.round(pl.s)))):'')+
  (sv>0?li('piggy-bank','Birikime '+esc(fmt(Math.round(sv)))+' eklendi',''):'')+li('calendar-check',free+' gün günlük harcama yapılmadı','Fatura, abonelik, taksit ve düzenli ödemeler sayılmaz')+'</div>'+
  (ov.length?'<div class="faHd repH">Limiti aşan kategoriler</div><div class="card">'+ov.map(c=>mv({c:c.id,v:B[c.id],d:B[c.id]-num(cl[c.id])},'bad')).join('')+'</div>':'')+
  (p.o&&up.length?'<div class="faHd repH">'+esc(pn)+' ayına göre artanlar</div><div class="card">'+up.map(x=>mv(x,'bad')).join('')+'</div>':'')+(p.o&&dn.length?'<div class="faHd repH">Azalanlar</div><div class="card">'+dn.map(x=>mv(x,'good')).join('')+'</div>':'')+
  (kz.kis?'<p class="note" style="margin-top:12px">Ay bitmedi; karşılaştırma geçen ayın aynı günleriyle yapılır.</p>':''))}
$('repPrev').onclick=()=>openRep(shift(repM,-1));$('repNext').onclick=()=>{if(repM<today().slice(0,7))openRep(shift(repM,1))};
$('repFilm').onclick=()=>openFilm(repM);$('repPdf').onclick=()=>makePdf(repM,$('repPdf'));$('repCmp').onclick=()=>openCmp(shift(repM,-1),repM);
$('trBtns').onclick=e=>{const b=e.target.closest('[data-tb]');if(!b)return;const k=b.dataset.tb;if(k==='rep')openRep(trSel);if(k==='film')openFilm(trSel);if(k==='cmp')openCmp(shift(trSel,-1),trSel)};
$('pdfBtn').onclick=()=>makePdf(trSel||month,$('pdfBtn'));

/* ---------- iki ayı yan yana koymak ---------- */
let cmA='',cmB='';
function openCmp(a,b){cmA=a;cmB=b;const nk=today().slice(0,7),o=[...Array(36)].map((_,i)=>shift(nk,-i)).map(m=>'<option value="'+m+'">'+esc(mLabel(m))+'</option>').join('');H('cmA',o);H('cmB',o);$('cmA').value=a;$('cmB').value=b;drawCmp();openSheet('cmpSheet')}
$('cmA').onchange=e=>{cmA=e.target.value;drawCmp()};$('cmB').onchange=e=>{cmB=e.target.value;drawCmp()};
async function drawCmp(){const a=cmA,b=cmB;H('cmBody','<p class="empty">Karşılaştırılıyor…</p>');let L;try{L=await txOf([...new Set([a,b])])}catch(e){H('cmBody','<p class="empty">Yüklenemedi. Bağlantınızı kontrol edin.</p>');return}if(a!==cmA||b!==cmB)return;
 const A=L.filter(t=>t.month===a),B=L.filter(t=>t.month===b),sa=sums(A),sb=sums(B),x=byCat(A),y=byCat(B),ks=[...new Set([...Object.keys(x),...Object.keys(y)])].map(c=>({c,a:x[c]||0,b:y[c]||0})).sort((p,q)=>Math.abs(q.b-q.a)-Math.abs(p.b-p.a)),mx=Math.max(1,...ks.map(k=>Math.max(k.a,k.b)));
 const ms=m=>MONTHS[+m.slice(5)-1]+(a.slice(0,4)!==b.slice(0,4)?' '+m.slice(2,4):''),d=sb.o-sa.o,rw=(n,p,q,inv)=>{const z=Math.round(q-p);return '<tr><td>'+n+'</td><td>'+esc(fmt(Math.round(p)))+'</td><td>'+esc(fmt(Math.round(q)))+'</td><td class="'+(z===0?'':(z>0)!==!!inv?'neg':'pos')+'">'+esc(z?sfmt(z):'0')+'</td></tr>'};
 H('cmBody',!ks.length&&!sa.i&&!sb.i?'<p class="empty">Bu iki ayda kayıt yok.</p>':'<p class="cmTx">'+(sa.o&&sb.o?'<b>'+esc(ms(b))+'</b> gideri, '+esc(ms(a))+' ayından <b class="'+(d>0?'bad':'good')+'">'+esc(fmt(Math.abs(Math.round(d))))+(d>0?' fazla':d<0?' az':'')+'</b>.':'Aylardan birinde gider yok.')+([a,b].includes(today().slice(0,7))?' '+esc(ms(today().slice(0,7)))+' henüz bitmedi, rakamları bugüne kadardır.':'')+'</p><div class="card"><div class="faScroll"><table class="faT cmT"><tr><th></th><th>'+esc(ms(a))+'</th><th>'+esc(ms(b))+'</th><th>Fark</th></tr>'+rw('Gelir',sa.i,sb.i,true)+rw('Gider',sa.o,sb.o)+rw('Net',sa.i-sa.o,sb.i-sb.o,true)+'</table></div></div>'+
  '<div class="faHd repH">Kategori kategori</div><div class="cmK"><span><i style="background:color-mix(in srgb,var(--ink) 30%,transparent)"></i>'+esc(ms(a))+'</span><span><i style="background:var(--acc)"></i>'+esc(ms(b))+'</span></div><div class="card">'+ks.map(k=>{const z=Math.round(k.b-k.a);return '<div class="wkC cmR">'+ci(k.c)+'<div><b>'+esc(catN(k.c))+'</b><div class="tr"><i style="width:'+k.a/mx*100+'%;background:color-mix(in srgb,var(--ink) 30%,transparent)"></i></div><div class="tr"><i style="width:'+k.b/mx*100+'%;background:var(--acc)"></i></div><small>'+esc(fmt(Math.round(k.a)))+' → '+esc(fmt(Math.round(k.b)))+'</small></div><span class="v '+(z>0?'bad':z<0?'good':'')+'">'+esc(z?sfmt(z):'Aynı')+'</span></div>'}).join('')+'</div>')}

/* ---------- ayın ve yılın filmi ---------- */
let fmS=[],fmI=0,fmT0=0,fmEl=0,fmRq=0,fmHold=false;const FMS=6000;
async function openFilm(k){const yil=k.length===4;let L,P=[];toast('Film hazırlanıyor…');
 try{if(yil)L=await loadYear(+k);else{const a=await txOf([shift(k,-1),k]);L=a.filter(t=>t.month===k);P=a.filter(t=>t.month<k)}}catch(e){toast('Film için internet bağlantısı gerekir');return}hideToast();
 const nk=today().slice(0,7);if(yil)L=L.filter(t=>t.month<=nk);const O=outs(L),s=sums(L);if(O.length<3){toast('Film için henüz yeterli kayıt yok');return}
 const nm=yil?k:MONTHS[+k.slice(5)-1],S=[],V=O.filter(t=>!isFixed(t)),A=(bg,ic,t,b,x)=>S.push({bg,ic,t,b,x}),ks=topOf(byCat(L)),ft=n=>fmt(Math.round(n));
 A('#8a2715','clapperboard',yil?k+' yılınız':nm+' ayınız',L.filter(t=>['in','out'].includes(t.kind)).length+' kayıt',(house.members||[]).map(id=>first(pName(id))).join(' ve ')+' birlikte tuttunuz.');
 if(s.i)A('#14533a','trending-up','Eve giren para',ft(s.i),'Giderler '+ft(s.o)+'. '+(s.i>=s.o?'Artan '+ft(s.i-s.o)+'.':'Giderler '+ft(s.o-s.i)+' fazla.'));else A('#6a2350','receipt','Toplam gider',ft(s.o),'');
 {const c=ks[0];A('#24406e','chart-pie','En çok pay',catN(c[0]),ft(c[1])+', bütün giderin %'+Math.round(c[1]/s.o*100)+' kadarı.')}
 {const d={};V.forEach(t=>d[t.date]=(d[t.date]||0)+t.amount);const z=topOf(d)[0];if(z){const it=V.filter(t=>t.date===z[0]).sort((a,b)=>b.amount-a.amount)[0];A('#7a4a12','flame','En hareketli gün',dTr(z[0]),ft(z[1])+' harcandı. En büyüğü: '+(it.note||catN(it.cat))+'.')}}
 {const p=places(L).sort((a,b)=>b.c-a.c||b.s-a.s)[0];if(p&&p.c>1)A('#1d4f73','store','En sık uğradığınız yer',p.n,p.c+' kez, toplam '+ft(p.s)+'.')}
 {const kv=O.filter(t=>/kahve|starbucks|espresso|cafe|kafe/i.test(t.note||''));if(kv.length>1)A('#5a3a22','coffee','Kahve molası',kv.length+' kez','Toplam '+ft(sumA(kv))+'.')}
 {const q=O.filter(t=>t.qty&&t.unit),g={};q.forEach(t=>{const n=t.note||catN(t.cat);g[n]=(g[n]||0)+t.qty});const z=topOf(g)[0];if(z&&z[1]>2)A('#4a3560','shopping-basket',z[0],NF1.format(z[1])+' adet','Adet yazdığınız kayıtların birincisi.')}
 if(yil){const o={};O.forEach(t=>o[t.month]=(o[t.month]||0)+t.amount);const z=topOf(o).filter(x=>x[0]<nk);if(z.length>1){const e=z[z.length-1];A('#0f6466','leaf','En tutumlu ay',MONTHS[+e[0].slice(5)-1],ft(e[1])+' gider. En yüksek ay '+MONTHS[+z[0][0].slice(5)-1]+': '+ft(z[0][1])+'.')}}
 else{const po=sums(P).o;if(po&&k<nk){const d=s.o-po;A(d>0?'#7a2948':'#0f6466',d>0?'trending-up':'leaf','Geçen aya göre',ft(Math.abs(d))+(d>0?' fazla':' az'),'Gider '+ft(po)+' iken '+ft(s.o)+' oldu.')}}
 {const w=(house.members||[]).map(id=>({id,n:L.filter(t=>t.by===id&&!(t.auto&&!t.man)).length})).filter(x=>x.n);if(w.length>1){w.sort((a,b)=>b.n-a.n);A('#33363f','users','Defterin yazarları',w.map(x=>first(pName(x.id))+' '+x.n).join(', '),'Kayıt sayıları.')}}
 {const g=L.filter(t=>t.kind==='goal').reduce((a,t)=>a+t.amount,0);if(g>0)A('#27543a','piggy-bank','Geleceğe ayrılan',ft(g),'Birikim hedeflerinize eklendi.')}
 A('#16140f','heart',s.i>=s.o?ft(s.i-s.o)+' artırdınız':'Yeni sayfa açılıyor',yil?(+k+1)+' sizin olsun':MONTHS[+shift(k,1).slice(5)-1]+' için bol bereket','');
 fmS=S;H('fmBar',S.map(()=>'<i><b></b></i>').join(''));$('film').classList.add('on');document.documentElement.classList.add('lock');fmGo(0)}
function fmGo(i){if(i>=fmS.length){fmClose();return}fmI=Math.max(0,i);const z=fmS[fmI],f=$('film');f.style.setProperty('--f',z.bg);const c=$('fmCard');c._h=null;H('fmCard','<div class="fmIn"><i>'+gi(z.ic)+'</i><small>'+esc(z.t)+'</small><b'+(z.b.length>16?' class="sm"':'')+'>'+esc(z.b)+'</b><p>'+esc(z.x)+'</p></div>');
 $('fmBar').querySelectorAll('b').forEach((b,j)=>b.style.transform='scaleX('+(j<fmI?1:0)+')');fmEl=0;fmT0=performance.now();cancelAnimationFrame(fmRq);fmRq=requestAnimationFrame(fmTick)}
function fmTick(t){if(!$('film').classList.contains('on'))return;if(!fmHold)fmEl+=Math.max(0,t-fmT0);fmT0=t;const b=$('fmBar').querySelectorAll('b')[fmI];if(b)b.style.transform='scaleX('+Math.min(1,fmEl/FMS)+')';if(fmEl>=FMS){fmGo(fmI+1);return}fmRq=requestAnimationFrame(fmTick)}
function fmClose(){$('film').classList.remove('on');cancelAnimationFrame(fmRq);if(!document.querySelector('.sheetBg.on'))document.documentElement.classList.remove('lock')}
$('fmX').onclick=fmClose;
{let t0=0,x0=0;const f=$('film');f.addEventListener('pointerdown',e=>{if(e.target.closest('#fmX'))return;t0=performance.now();x0=e.clientX;fmHold=true});
 const up=e=>{if(!fmHold)return;fmHold=false;if(e.type==='pointerup'&&performance.now()-t0<300){const r=f.getBoundingClientRect();fmGo(e.clientX-r.left<r.width*.32?fmI-1:fmI+1)}};f.addEventListener('pointerup',up);f.addEventListener('pointercancel',up);
 document.addEventListener('keydown',e=>{if(!f.classList.contains('on'))return;if(e.key==='Escape')fmClose();if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();fmGo(fmI+1)}if(e.key==='ArrowLeft')fmGo(fmI-1)})}
$('yrFilm').onclick=()=>openFilm(String(yr));$('yrCmp').onclick=()=>{const nk=today().slice(0,7);const b=yr===+nk.slice(0,4)?nk:yr+'-12';openCmp(shift(b,-1),b)};

/* Özet'teki kartlar: ay sonunda rapor ve film (ayın son 2 günü ile ilk 7 günü), yıl sonunda yılın filmi, abonelik sorusu */
const hideK=k=>{try{return localStorage.getItem('gizle-'+k)==='1'}catch(e){return false}};
function renderEk(){const nk=today().slice(0,7),d=new Date().getDate(),mo=new Date().getMonth(),y=new Date().getFullYear(),h=[];const m=d>=daysIn(nk)-1?nk:d<=7?shift(nk,-1):null;
 const has=k=>tx.some(t=>t.month===k&&t.kind==='out');const card=(k,ic,t,s,bs)=>hideK(k)?'':'<div class="ekC"><i>'+gi(ic)+'</i><span class="mid"><b>'+t+'</b><small>'+s+'</small></span><button type="button" class="shDel" data-ekx="'+k+'" aria-label="Kapat">×</button><div class="ekB">'+bs+'</div></div>';
 if(dnSorun>0)h.push('<div class="ekC"><i>'+gi('shield-check')+'</i><span class="mid"><b>Hesap denetiminde '+dnSorun+' konu var</b><small>Kayıtlarla bakiyeler tam tutmuyor</small></span><div class="ekB"><button type="button" class="payBtn" data-denet="1">İncele</button></div></div>');
 if(month===nk){const yy=mo===11&&d>=28?y:mo===0&&d<=10?y-1:0;if(yy&&tx.some(t=>t.kind==='out'&&t.month.slice(0,4)===String(yy)))h.push(card('yil'+yy,'clapperboard',yy+' filminiz hazır','Yılın öne çıkanları, bir dakikada','<button type="button" class="payBtn" data-film="'+yy+'">Filmi izle</button>'));
  if(m&&has(m))h.push(card('ay'+m,'file-text',MONTHS[+m.slice(5)-1]+' raporu hazır','Ne değişti, nereye gitti, ne arttı','<button type="button" class="payBtn" data-rep="'+m+'">Raporu aç</button><button type="button" class="payBtn alt" data-film="'+m+'">Filmi izle</button>'));
  const q=askSub();if(q)h.push('<div class="ekC">'+subCi(q)+'<span class="mid"><b>'+esc(q.name)+': hâlâ kullanıyor muyuz?</b><small>'+esc(fmt(q.amount))+(q.per==='y'?' / yıl':' / ay · yılda '+esc(fmt(Math.round(q.amount*12))))+'</small></span><div class="ekB"><button type="button" class="payBtn" data-asky="'+esc(q.id)+'">Kullanıyoruz</button><button type="button" class="payBtn alt" data-askn="'+esc(q.id)+'">Vazgeçelim</button></div></div>')}
 H('ozEk',h.filter(Boolean).slice(0,1).join(''))}
$('ozEk').onclick=e=>{const g=k=>e.target.closest('[data-'+k+']')?.dataset[k];let v;if(v=g('ekx')){try{localStorage.setItem('gizle-'+v,'1')}catch(x){}renderEk();toast('Raporlar sekmesinden her zaman açabilirsiniz')}else if(v=g('rep'))openRep(v);else if(v=g('film'))openFilm(v);else if(v=g('asky')){updateDoc(doc(col('subs'),v),{askAt:Date.now(),askBy:me.uid}).catch(fail);toast('Üç ay sonra yeniden sorulur')}
 else if(v=g('askn')){const s=subs.find(x=>x.id===v);if(!s)return;const o={active:s.active!==false,askAt:s.askAt||null},b=writeBatch(fs);b.update(doc(col('subs'),v),{active:false,askAt:Date.now(),askBy:me.uid});b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:'edit',kind:'out',cat:'abonelik',amount:s.amount,text:'Abonelik duraklatıldı: '+s.name});commit(b);
  toast('Duraklatıldı. Yılda '+fmt(Math.round(subMonthly(s)*12))+' kazanç. '+s.name+' üyeliğini iptal etmeyi unutmayın',()=>updateDoc(doc(col('subs'),v),o).catch(fail))}};
const askSub=()=>subs.some(s=>Date.now()-(+s.askAt||0)<6*864e5)?null:subs.filter(s=>s.active!==false&&Date.now()-Math.max(+s.askAt||0,+s.at||0)>90*864e5).sort((a,b)=>subMonthly(b)-subMonthly(a))[0]||null;

/* ---------- PDF rapor: tek A4 sayfa, telefonda hazırlanır ---------- */
function pdfOf(jpg,w,h){const te=new TextEncoder(),ps=[],off=[];let n=0;const add=x=>{const u=typeof x==='string'?te.encode(x):x;ps.push(u);n+=u.length},ob=(i,a,st)=>{off[i]=n;add(i+' 0 obj\n'+a+'\n');if(st){add('stream\n');add(st);add('\nendstream\n')}add('endobj\n')};
 add('%PDF-1.4\n%\u00e2\u00e3\n');ob(1,'<</Type/Catalog/Pages 2 0 R>>');ob(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');ob(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
 ob(4,'<</Type/XObject/Subtype/Image/Width '+w+'/Height '+h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>',jpg);const c='q 595 0 0 842 0 0 cm /I Do Q';ob(5,'<</Length '+c.length+'>>',te.encode(c));
 const x=n;add('xref\n0 6\n0000000000 65535 f \n'+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF');const out=new Uint8Array(n);let i=0;ps.forEach(p=>{out.set(p,i);i+=p.length});return out}
async function repCanvas(m){await fontHazir();const ms=[...Array(6)].map((_,i)=>shift(m,i-5)),L=await txOf(ms),M=L.filter(t=>t.month===m),s=sums(M),kz=kiyas(L,m),p=sums(kz.prev),W=1240,Hh=1754,P=84,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d'),I='#1b1712',G='#776d62',ft=n=>fmt(Math.round(n));
 const T=(t,X,Y,z=24,w=500,a='left',f=I,mw)=>{x.font=w+' '+z+'px '+FONT;x.textAlign=a;x.fillStyle=f;let q=String(t);if(mw){while(q.length>1&&x.measureText(q).width>mw)q=q.slice(0,-1);if(q!==String(t))q=q.trimEnd()+'…'}x.fillText(q,X,Y)},R=(X,Y,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect?x.roundRect(X,Y,Math.max(0,w),h,r):x.rect(X,Y,Math.max(0,w),h);x.fill()};
 R(0,0,W,Hh,0,'#fff');T(house?.name||'Aile bütçesi',P,120,44,800,'left',I,760);T(mLabel(m)+' raporu',P,162,26,500,'left',G);T(dTr(today())+' '+(new Date().getFullYear())+' tarihinde hazırlandı',W-P,162,20,500,'right',G);
 const bw=(W-2*P-40)/3;[['Gelir',ft(s.i),'#1f7a4d'],['Gider',ft(s.o),'#c8301f'],['Net',sfmt(Math.round(s.i-s.o)),I]].forEach(([a,b,f],i)=>{const X=P+i*(bw+20);R(X,200,bw,130,20,'#f5f2ee');T(a,X+26,244,22,500,'left',G);T(b,X+26,298,38,700,'left',f,bw-50)});
 const lim=num(house?.limit);let y=376;T((lim?(s.o<=lim?'Aylık limitin '+ft(lim-s.o)+' altında':'Aylık limit '+ft(s.o-lim)+' aşıldı'):'Aylık limit girilmemiş')+(p.o?'. Gider önceki aya göre '+(kz.kis?'(ilk '+kz.d+' gün) ':'')+ft(Math.abs(sums(kz.cur).o-p.o))+(sums(kz.cur).o>p.o?' fazla.':' az.'):'.'),P,y,23,500);
 // kategoriler (sol) ve son 6 ay (sağ)
 y=440;T('Kategoriler',P,y,28,700);const ks=topOf(byCat(M)),kk=ks.slice(0,10),oth=sumA(ks.slice(10).map(k=>({amount:k[1]}))),mx=kk[0]?.[1]||1,CW=600;if(oth)kk.push(['__o',oth]);let Y=y+46;
 kk.forEach(([k,v])=>{const n=k==='__o'?'Diğer kategoriler':catN(k),cl=k==='__o'?'#a89f96':(CAT[k]||CAT.diger).c;T(n,P,Y,22,600,'left',I,300);T(ft(v),P+CW-70,Y,22,600,'right');T('%'+Math.round(v/s.o*100),P+CW,Y,20,500,'right',G);R(P,Y+11,CW,7,4,'#eeeae4');R(P,Y+11,Math.max(4,v/mx*CW),7,4,cl);Y+=53});if(!kk.length)T('Gider yok',P,Y,22,500,'left',G);
 const X0=P+CW+70,XW=W-P-X0,tt=ms.map(k=>sums(L.filter(t=>t.month===k))),tm=Math.max(1,...tt.map(t=>Math.max(t.i,t.o))),GH=230;T('Son 6 ay',X0,y,28,700);const gy=y+50+GH;x.strokeStyle='#e2dcd4';x.lineWidth=2;x.beginPath();x.moveTo(X0,gy);x.lineTo(X0+XW,gy);x.stroke();
 ms.forEach((k,i)=>{const cw=XW/6,cx0=X0+cw*(i+.5);R(cx0-19,gy-tt[i].i/tm*GH,17,tt[i].i/tm*GH,4,'#1f7a4d');R(cx0+2,gy-tt[i].o/tm*GH,17,tt[i].o/tm*GH,4,'#d23a2a');T(MONTHS[+k.slice(5)-1].slice(0,3),cx0,gy+30,20,k===m?700:500,'center',k===m?I:G)});R(X0,gy+54,14,14,7,'#1f7a4d');T('Gelir',X0+22,gy+68,19,500,'left',G);R(X0+100,gy+54,14,14,7,'#d23a2a');T('Gider',X0+122,gy+68,19,500,'left',G);
 let Z=gy+126;T('Kim ne harcadı',X0,Z,28,700);Z+=44;(house.members||[]).forEach(id=>{const v=sumA(outs(M).filter(t=>t.by===id));T(pName(id),X0,Z,22,600,'left',I,XW-190);T(ft(v),X0+XW,Z,22,600,'right');Z+=38});
 y=Math.max(Y,Z)+44;const tbl=(t,rows,X,w)=>{T(t,X,y,28,700);let q=y+44;if(!rows.length)T('Kayıt yok',X,q,21,500,'left',G);rows.forEach(r=>{T(r[0],X,q,21,600,'left',I,w-230);T(r[2],X+w,q,21,600,'right');T(r[1],X,q+25,17,500,'left',G,w-40);x.strokeStyle='#eeeae4';x.lineWidth=1.5;x.beginPath();x.moveTo(X,q+39);x.lineTo(X+w,q+39);x.stroke();q+=64});return q};
 const half=(W-2*P-50)/2,room=Math.max(2,Math.min(9,Math.floor((Hh-110-(y+44))/64)));tbl('En büyük harcamalar',[...outs(M)].sort((a,b)=>b.amount-a.amount).slice(0,room).map(t=>[t.note||catN(t.cat),dTr(t.date)+' · '+catN(t.cat)+' · '+first(pName(t.by)),fmt(t.amount)]),P,half);
 tbl('En çok ödenen yerler',places(M).slice(0,room).map(e=>[e.n,e.c+' kez · ortalama '+ft(e.s/e.c),ft(e.s)]),P+half+50,half);
 T('Aile Bütçe Defteri',P,Hh-54,18,500,'left',G);T(outs(M).length+' gider, '+M.filter(t=>t.kind==='in').length+' gelir kaydı',W-P,Hh-54,18,500,'right',G);return c}
async function makePdf(m,btn){btn.disabled=true;toast('PDF hazırlanıyor…');try{const c=await repCanvas(m),j=c.toDataURL('image/jpeg',.9).split(',')[1],u=Uint8Array.from(atob(j),q=>q.charCodeAt(0)),ok=await saveFile('butce-raporu-'+m+'.pdf',pdfOf(u,c.width,c.height),'application/pdf');if(ok!==false)toast(mLabel(m)+' PDF raporu hazır')}catch(e){console.error(e);toast('PDF hazırlanamadı. Bağlantınızı kontrol edin.')}btn.disabled=false}

/* ========== Sürüm 1.1: ev ========== */
/* ---------- alışverişte sık alınanlar: tek dokunuşla listeye ---------- */
let sikDocs=[],sikEdit=false;
const sikKey=n=>n.toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'x';
function sikAdd(b,ns){[...new Set(ns)].forEach(n=>b.set(doc(col('sik'),sikKey(n)),{name:n,n:increment(1),at:Date.now(),hid:false},{merge:true}))}
function sikList(){const m={};sikDocs.forEach(x=>{if(x.name)m[sikKey(x.name)]={name:x.name,n:+x.n||0,at:+x.at||0,hid:!!x.hid}});
 // eski alışveriş kayıtlarının açıklamaları da sayılır: "Süt, ekmek, yumurta"
 tx.forEach(t=>{if(t.kind!=='out'||t.cat!=='market'||!(t.note||'').includes(','))return;t.note.split(',').map(x=>x.trim()).filter(x=>x.length>1&&x.length<=40).forEach(n=>{const k=sikKey(n),e=m[k]||(m[k]={name:n,n:0,at:0});if(!sikDocs.some(x=>x.id===k)){e.n++;e.at=Math.max(e.at,t.at||0)}})});
 const on=new Set(shop.filter(x=>!x.done).map(x=>sikKey(x.name)));return Object.entries(m).map(([k,v])=>({k,...v})).filter(x=>!x.hid&&x.n>=2&&!on.has(x.k)).sort((a,b)=>b.n-a.n||b.at-a.at).slice(0,16)}
function renderSik(){const L=sikList();$('sikW').hidden=!L.length;if(!L.length)return;$('sikEd').textContent=sikEdit?'Bitti':'Düzenle';
 H('sikL',L.map(x=>'<button type="button" class="'+(sikEdit?'rm':'')+'" data-sik="'+esc(x.k)+'" aria-label="'+esc(x.name)+(sikEdit?' önerisini kaldır':' ekle')+'">'+gi(sikEdit?'x':'plus')+esc(x.name)+'</button>').join(''))}
$('sikEd').onclick=()=>{sikEdit=!sikEdit;renderSik()};
$('sikL').onclick=e=>{const bt=e.target.closest('[data-sik]');if(!bt)return;const x=sikList().find(y=>y.k===bt.dataset.sik);if(!x)return;const b=writeBatch(fs);
 if(sikEdit){b.set(doc(col('sik'),x.k),{name:x.name,n:x.n,at:x.at,hid:true},{merge:true});commit(b);return}
 b.set(doc(col('list')),{name:x.name,done:false,by:me.uid,at:Date.now()});if(sikDocs.some(y=>y.id===x.k))sikAdd(b,[x.name]);else b.set(doc(col('sik'),x.k),{name:x.name,n:x.n+1,at:Date.now(),hid:false});commit(b);if(navigator.vibrate)navigator.vibrate(8);
 notifyPartner('list',{t:(first(pName(me.uid))||'Eşiniz')+' alışveriş listesine ekledi',b:x.name},'list')};

/* ---------- araç defteri ---------- */
const CARD=[['muayene','Muayene'],['sigorta','Trafik sigortası'],['kasko','Kasko'],['bakim','Bakım']];
let carTx=[],carAt=0,carRq=false,evMode='fa';
function carLoad(force){if(!cars.length||carRq||(!force&&Date.now()-carAt<60e3))return;carRq=true;getDocs(query(col('tx'),where('car','in',cars.slice(0,10).map(c=>c.id)))).then(s=>{carTx=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number');carAt=Date.now()}).catch(()=>{carAt=Date.now()}).finally(()=>{carRq=false;if(view==='faturalar'&&evMode==='ar')renderCars(true)})}
function carList(id){const m={};carTx.forEach(t=>m[t.id]=t);Object.keys(m).forEach(k=>{if(canliAy(m[k].month))delete m[k]});tum().forEach(t=>{if(t.car)m[t.id]=t});return Object.values(m).filter(t=>t.car===id).sort((a,b)=>a.date.localeCompare(b.date)||(a.km||0)-(b.km||0))}
// Tüketim: iki dolu depo arasında alınan litre / gidilen km
function carStats(id,V){const L=V?[...V].sort((a,b)=>a.date.localeCompare(b.date)):carList(id),F=L.filter(t=>t.lt&&t.km).sort((a,b)=>a.km-b.km),seg=[];let st=null,lt=0,tl=0;
 F.forEach(t=>{if(st){lt+=t.lt;tl+=t.amount}if(t.full!==false){if(st&&t.km>st.km)seg.push({km:t.km-st.km,lt,tl,date:t.date});st=t;lt=0;tl=0}});
 const S=seg.filter(s=>{const v=s.lt/s.km*100;return v>1&&v<40}),km=S.reduce((a,s)=>a+s.km,0),sl=S.reduce((a,s)=>a+s.lt,0),st2=S.reduce((a,s)=>a+s.tl,0),y=today().slice(0,4);
 return{L,seg:S,last:S.length?S[S.length-1].lt/S[S.length-1].km*100:null,avg:km?sl/km*100:null,per:km?st2/km:null,km:Math.max(0,...L.map(t=>t.km||0)),year:L.filter(t=>t.date.startsWith(y)&&t.kind==='out').reduce((a,t)=>a+t.amount,0),fuel:F}}
const dPill=d=>{const f=dayDiff(d);return '<span class="pill '+(f<0?'late':f<=30?'soon':'ok')+'">'+(f<0?(-f)+' gün geçti':f===0?'Bugün':f<=60?f+' gün kaldı':dTr(d))+'</span>'};
const carIc=()=>'<span class="ci gl" style="--c:#24406e">'+gi('car')+'</span>';
function renderCars(still){if(!still)carLoad();H('carList',cars.length?cars.map(c=>{const s=carStats(c.id),km=Math.max(s.km,+c.km||0),T=(a,b)=>'<div><small>'+a+'</small><b>'+b+'</b></div>';
  return '<div class="card"><div class="swW"><div class="row swR" data-peek>'+carIc()+'<span class="mid"><b>'+esc(c.name)+'</b><small>'+esc([c.plate,km?NF0.format(km)+' km':''].filter(Boolean).join(' · ')||'Bilgi girilmedi')+'</small></span><button type="button" class="payBtn" data-caradd="'+esc(c.id)+'">Yakıt ekle</button></div><button type="button" class="swAct" data-swedit="car:'+esc(c.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'+
  '<div class="wkSum carS">'+T('100 km’de',s.avg?NF1.format(s.avg)+' lt':'—')+T('Km başı yakıt',s.per?fmt(r2c(s.per)):'—')+T('Bu yıl araca',fmt(Math.round(s.year)))+'</div>'+
  (s.avg?'<p class="note" style="margin:0 0 10px">Son depo: 100 km’de '+NF1.format(s.last)+' litre'+(s.seg.length>1?(s.last>s.avg*1.05?', ortalamanın üstünde.':s.last<s.avg*.95?', ortalamanın altında.':', ortalama düzeyde.'):'.')+'</p>':'<p class="note" style="margin:0 0 10px">Tüketim, litre ve kilometre yazılan iki dolu depodan sonra hesaplanır.</p>')+
  CARD.filter(([k])=>c[k]).map(([k,n])=>'<div class="carD"><span>'+n+'<small>'+esc(dTr(c[k]))+'</small></span>'+dPill(c[k])+'</div>').join('')+
  (s.L.length?'<details class="carH"><summary>Yakıt ve araç harcamaları ('+s.L.length+')</summary>'+[...s.L].reverse().slice(0,40).map(t=>'<div class="carD"><span>'+esc(t.note||catN(t.cat))+'<small>'+esc([dTr(t.date),t.lt?NF2.format(t.lt)+' lt':'',t.km?NF0.format(t.km)+' km':''].filter(Boolean).join(' · '))+'</small></span><b>'+esc(fmt(t.amount))+'</b></div>').join('')+'</details>':'')+'</div>'}).join(''):'<div class="card"><p class="empty">Aracınızı ekleyin; yakıt aldıkça litre ve kilometreyi yazın, tüketimi ve km başı maliyeti görün.</p></div>')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-caradd]');if(b)openTx(null,{kind:'out',cat:CAT.ulasim&&!CAT.ulasim.hidden?'ulasim':undefined,car:b.dataset.caradd})});
$('evSeg').onclick=e=>{const b=e.target.closest('[data-ev]');if(b){evMode=b.dataset.ev;renderEv()}};
function renderEv(){document.querySelectorAll('#evSeg button').forEach(b=>b.classList.toggle('on',b.dataset.ev===evMode));$('evFa').hidden=evMode!=='fa';$('evAr').hidden=evMode!=='ar';$('evGa').hidden=evMode!=='ga';if(evMode==='ar')renderCars();if(evMode==='ga')renderWarr()}
let edCar=null;
function openCar(c){edCar=c||null;$('carT').textContent=c?'Aracı düzenle':'Araç ekle';$('carDel').hidden=!c;$('caName').value=c?.name||'';$('caPlate').value=c?.plate||'';$('caKm').value=c?.km||'';CARD.forEach(([k])=>$('ca_'+k).value=c?.[k]||'');openSheet('carSheet')}
$('addCar').onclick=()=>openCar();
$('carForm').onsubmit=e=>{e.preventDefault();const name=$('caName').value.trim().slice(0,30);if(!name)return $('caName').focus();const d={name,plate:$('caPlate').value.trim().toLocaleUpperCase('tr').slice(0,12)||null,km:Math.round(num($('caKm').value))||null,by:edCar?.by||me.uid,at:edCar?.at||Date.now()};CARD.forEach(([k])=>d[k]=$('ca_'+k).value||null);
 const b=writeBatch(fs);b.set(edCar?doc(col('cars'),edCar.id):doc(col('cars')),d);commit(b);$('carSheet').classList.remove('on');toast(name+' kaydedildi')};
$('carDel').onclick=()=>{const {id,...body}=edCar;const b=writeBatch(fs);b.delete(doc(col('cars'),id));commit(b);$('carSheet').classList.remove('on');toast(body.name+' silindi. Yakıt kayıtları duruyor.',()=>{const b2=writeBatch(fs);b2.set(doc(col('cars'),id),body);commit(b2)})};
// kayıt panelinde araç alanı
let fCar=null;
const carCat=()=>cat==='ulasim'||['⛽','🚗','🔧','🅿️','🅿'].includes(CAT[cat]?.em);
function drawCarF(){const show=kind==='out'&&cars.length&&(!!fCar||carCat());$('carW').hidden=!show;if(!show)return;
 const s=$('fCar');s._h=null;H('fCar','<option value="">Araç seçilmedi</option>'+cars.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join(''));s.value=cars.some(c=>c.id===fCar)?fCar:'';$('carX').hidden=!s.value;
 if(s.value){const L=carList(s.value).filter(t=>t.km&&t.id!==editing?.id),k=Math.max(+cars.find(c=>c.id===s.value).km||0,...L.map(t=>t.km));$('fKm').placeholder=k?'Son: '+NF0.format(k):'Örn. 84500'}}
$('fCar').onchange=e=>{fCar=e.target.value||null;drawCarF()};
$('fLt').addEventListener('input',()=>{const l=numL($('fLt').value),a=amtVal();$('ltN').textContent=l&&a?'Litresi '+fmt(r2c(a/l)):''});

/* ---------- garanti takibi ---------- */
const wEnd=(buy,n)=>{const [y,m,d]=buy.split('-').map(Number),k=shift(y+'-'+pad(m),n);return k+'-'+pad(Math.min(d,daysIn(k)))};
let edW=null,wTx=null,wPh=null,wMon=24;
function renderWarr(){const L=[...warr].sort((a,b)=>{const x=a.until<today(),y=b.until<today();return x-y||(x?b.until.localeCompare(a.until):a.until.localeCompare(b.until))});
 H('warList',L.length?L.map(w=>'<div class="swW"><div class="row swR" data-peek><span class="ci gl" style="--c:'+(w.until<today()?'#8a8178':'#0f6466')+'">'+gi('shield-check')+'</span><span class="mid"><b>'+esc(w.name)+'</b><small>'+esc(dTr(w.buy))+' alındı'+(w.price?' · '+esc(fmt(w.price)):'')+'</small><small>'+(w.until<today()?'Garanti bitti: ':'Garanti sonu: ')+esc(dTr(w.until))+'</small></span><span class="warE">'+(w.until<today()?'<span class="pill">Bitti</span>':dPill(w.until))+(w.ph?'<button type="button" class="payBtn alt" data-ph="'+esc(w.ph)+'">Belge</button>':'')+'</span></div><button type="button" class="swAct" data-swedit="warr:'+esc(w.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>').join(''):'<p class="empty">Buzdolabı, telefon, süpürge gibi ürünleri fişinin fotoğrafıyla ekleyin; garanti bitmeden hatırlatılsın.</p>')}
function drawW(){document.querySelectorAll('#waSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.wm===wMon));const has=wPh?.d||(!wPh?.del&&edW?.ph)||(!edW&&wTx?.ph);$('waPhT').textContent=has?'Eklendi':'Ekle';$('waPhD').hidden=!has||(!edW&&!wPh?.d);const im=$('waIm');im.hidden=!wPh?.d;if(wPh?.d)im.src=wPh.d;else im.removeAttribute('src')}
function openWarr(w,t){edW=w||null;wTx=t||null;wPh=null;$('waT').textContent=w?'Garantiyi düzenle':'Garanti ekle';$('waDel').hidden=!w;$('waName').value=w?.name||t?.note||'';$('waBuy').value=w?.buy||t?.date||today();wMon=w?0:24;$('waEnd').value=w?.until||wEnd($('waBuy').value,24);drawW();openSheet('waSheet')}
$('addWarr').onclick=()=>openWarr();
$('waSeg').onclick=e=>{const b=e.target.closest('[data-wm]');if(b&&$('waBuy').value){wMon=+b.dataset.wm;$('waEnd').value=wEnd($('waBuy').value,wMon);drawW()}};
$('waBuy').onchange=()=>{if(wMon&&$('waBuy').value)$('waEnd').value=wEnd($('waBuy').value,wMon)};$('waEnd').onchange=()=>{wMon=0;drawW()};
$('waFile').onchange=e=>pickPh(e.target,d=>{wPh={d};drawW()});$('waPhD').onclick=e=>{e.preventDefault();e.stopPropagation();wPh=edW?.ph?{del:true}:null;drawW()};
$('waForm').onsubmit=e=>{e.preventDefault();const name=$('waName').value.trim().slice(0,40),buy=$('waBuy').value,until=$('waEnd').value;if(!name)return $('waName').focus();if(!buy||!until||until<buy){toast('Garanti sonu, alış tarihinden sonra olmalı');return}
 const b=writeBatch(fs),d={name,buy,until,price:edW?(edW.price||null):(wTx?.inst?.total||wTx?.amount||null),tx:edW?(edW.tx||null):(wTx?.id||null),ph:wPh?.d?phPut(b,wPh.d):wPh?.del?null:edW?(edW.ph||null):(wTx?.ph||null),by:edW?.by||me.uid,at:edW?.at||Date.now()};
 if(edW?.ph&&edW.ph!==d.ph)phDrop(b,edW.ph);b.set(edW?doc(col('warr'),edW.id):doc(col('warr')),d);commit(b);$('waSheet').classList.remove('on');toast(name+' garantisi kaydedildi')};
// Fotoğraf hem kayıtta hem garantide kullanılıyor olabilir: başka yerde kullanılmıyorsa silinir
function phDrop(b,id){if(!id||warr.filter(w=>w.ph===id&&w.id!==edW?.id).length||(edW?.ph===id&&edW.tx))return;b.delete(doc(col('photos'),id));delete phCache[id]}
$('waDel').onclick=()=>{const w=edW;if(!w)return;const {id,...body}=w;const b=writeBatch(fs);b.delete(doc(col('warr'),id));commit(b);$('waSheet').classList.remove('on');toast(w.name+' garantisi silindi',()=>{const b2=writeBatch(fs);b2.set(doc(col('warr'),id),body);commit(b2)})};
// Özet'te yaklaşanlar: araç tarihleri ve bitmek üzere olan garantiler
function evRows(){const o=[];cars.forEach(c=>CARD.forEach(([k,n])=>{if(!c[k])return;const f=dayDiff(c[k]);if(f<=15&&f>=-30)o.push([f,'<div class="row">'+carIc()+'<span class="mid"><b>'+esc(n)+'</b><small>'+esc(c.name)+' · '+esc(dTr(c[k]))+'</small></span>'+dPill(c[k])+'</div>'])}));
 warr.forEach(w=>{const f=dayDiff(w.until);if(f>=0&&f<=15)o.push([f,'<div class="row"><span class="ci gl" style="--c:#0f6466">'+gi('shield-check')+'</span><span class="mid"><b>'+esc(w.name)+' garantisi bitiyor</b><small>Son gün '+esc(dTr(w.until))+'</small></span>'+dPill(w.until)+'</div>'])});return o.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')}

/* ========== Sürüm 1.1: görünüm ========== */
const YAZI={s:.92,m:1,l:1.12};
function yaziSet(k){const r=document.documentElement;if(!YAZI[k])k='m';if(k==='m')delete r.dataset.yazi;else r.dataset.yazi=k;document.querySelectorAll('#yzSeg button').forEach(b=>b.classList.toggle('on',b.dataset.yz===k));fitSoon()}
yaziSet((()=>{try{return localStorage.getItem('yazi')}catch(e){return 'm'}})());
$('yzSeg').onclick=e=>{const b=e.target.closest('[data-yz]');if(b){try{localStorage.setItem('yazi',b.dataset.yz)}catch(x){}yaziSet(b.dataset.yz)}};

/* ---------- sessiz saatler: kişiye özel; o aralıkta bildirim gönderilmez, bitince sunucu tek özet gönderir ---------- */
const inQuiet=(q,h)=>!!q?.on&&q.from!==q.to&&(q.from<q.to?h>=q.from&&h<q.to:h>=q.from||h<q.to);
const myQuiet=()=>({on:false,from:23,to:8,...(myPush()?.prefs?.quiet||{})});
function drawQuiet(show){const w=$('qtW');w.hidden=!(show||window.FBDEMO);if(w.hidden)return;const q=myQuiet();$('qtTg').checked=q.on;$('qtG').hidden=!q.on;
 ['qtFrom','qtTo'].forEach((id,i)=>{if(!$(id).options.length)H(id,[...Array(24)].map((_,h)=>'<option value="'+h+'">'+pad(h)+':00</option>').join(''));if(document.activeElement!==$(id))$(id).value=String(i?q.to:q.from)});
 $('qtN').textContent=!q.on?'Seçtiğiniz saatlerde telefonunuza bildirim gelmez.':q.from===q.to?'Başlangıç ve bitiş aynı olamaz.':pad(q.from)+':00 ile '+pad(q.to)+':00 arasında bildirim gelmez. Biriken işlemler '+pad(q.to)+':00’da tek bildirimde özetlenir.'}
function qtSave(p){const q={...myQuiet(),...p};if(!pushDocs[me.uid])pushDocs[me.uid]={};const d=pushDocs[me.uid];d.prefs={...(d.prefs||{}),quiet:q};drawQuiet(true);setDoc(doc(col('push'),me.uid),{prefs:{quiet:q}},{merge:true}).then(()=>toast('Sessiz saatler kaydedildi')).catch(fail)}
$('qtTg').onchange=e=>qtSave({on:e.target.checked});$('qtFrom').onchange=e=>qtSave({from:+e.target.value});$('qtTo').onchange=e=>qtSave({to:+e.target.value});

/* ========== Sürüm 1.1: hesap denetimi ve tam Excel ========== */
/* ---------- hesap denetimi: bakiyeler bütün kayıtlardan yeniden toplanır; ayda bir kendiliğinden de bakılır ---------- */
let dnSorun=0,dnSon=null,dnIs=false;
const dnK=()=>'denet-'+hid;
async function dnTopla(){const [ts,as,gs]=await Promise.all([getDocs(col('tx')),getDocs(col('accounts')),getDocs(col('goals'))]);
 if([ts,as].some(s=>s.metadata?.fromCache)&&!window.FBDEMO)throw{code:'unavailable'};
 const L=ts.docs.map(d=>({id:d.id,...d.data()})),A=as.docs.map(d=>({id:d.id,...d.data()})),G=gs.docs.map(d=>({id:d.id,...d.data()})),B={},S={},o=[];
 L.forEach(t=>{const e=eff(t);for(const id in e){const k=e[id].debt!==undefined?'debt':'balance';B[id]=(B[id]||0)+(e[id][k]||0)}if(t.kind==='goal')S[t.goal]=(S[t.goal]||0)+t.amount});
 A.filter(x=>x.name&&acc(x.id)).forEach(x=>{const c=x.type==='card',v=r2n(c?x.debt:x.balance),h=r2n(B[x.id]);if(Math.abs(v-h)>=.01)o.push({k:'acc',id:x.id,n:x.name,v,h,c})});
 G.filter(g=>g.name).forEach(g=>{const v=r2n(g.saved),h=r2n(S[g.id]);if(Math.abs(v-h)>=.01)o.push({k:'goal',id:g.id,n:g.name,v,h})});
 // aynı fatura, abonelik, kredi ya da düzenli işlem aynı ay için iki kez yazılmış mı
 const T={},ad=(k,t)=>(T[k]=T[k]||[]).push(t);L.forEach(t=>{const m=t.bm||t.month;if(t.bill)ad('f'+t.bill+m,t);if(t.loan)ad('k'+t.loan+m,t);if(t.sub)ad('a'+t.sub+m,t)});
 Object.values(T).filter(x=>x.length>1).forEach(x=>o.push({k:'cift',n:x[0].note||catN(x[0].cat),t:x}));
 // taksit grubu eksik mi, taksitlerin toplamı alışverişe eşit mi
 const I={};L.forEach(t=>{if(t.grp&&t.inst)(I[t.grp]=I[t.grp]||[]).push(t)});Object.values(I).forEach(x=>{const s=r2n(x.reduce((a,t)=>a+t.amount,0));if(x.length!==x[0].inst.n||Math.abs(s-x[0].inst.total)>=.01)o.push({k:'taksit',n:x[0].note||'Taksit',s,t:x})});
 // tarihi ya da tutarı bozuk kayıt
 L.filter(t=>typeof t.amount!=='number'||!isFinite(t.amount)||typeof t.date!=='string'||t.month!==t.date.slice(0,7)).forEach(t=>o.push({k:'bozuk',n:t.note||'Kayıt',t:[t]}));
 return{o,n:L.length}}
async function denetle(ac){if(dnIs||!hid)return;dnIs=true;if(ac){H('dnBody','<p class="empty">Bütün kayıtlar toplanıyor…</p>');openSheet('dnSheet')}
 try{let r=await dnTopla();if(r.o.some(x=>x.k==='acc'||x.k==='goal')){await new Promise(z=>setTimeout(z,window.FBDEMO?300:3000));r=await dnTopla()} // tam o sırada kayıt giriliyorsa yanlış alarm olmasın
  dnSon=r;dnSorun=r.o.length;try{localStorage.setItem(dnK(),JSON.stringify({at:Date.now(),s:dnSorun,n:r.n}))}catch(e){}dnCiz();dnYaz();if(view==='ozet')render()}
 catch(e){if(ac)H('dnBody','<p class="empty">Denetim için internet bağlantısı gerekir.</p>')}finally{dnIs=false}}
function dnCiz(){const r=dnSon;if(!r)return;const s=(k,t)=>{const n=r.o.filter(x=>k.includes(x.k)).length;return '<div class="dtR"><span>'+t+'</span><b class="'+(n?'bad':'good')+'">'+(n?n+' konu':'Tutuyor')+'</b></div>'};
 const row={acc:x=>'<div class="card pad dnR"><b>'+esc(x.n)+'</b><p class="note">'+(x.c?'Görünen borç ':'Görünen bakiye ')+esc(fmt(x.v))+', kayıtların toplamı '+esc(fmt(x.h))+'. Fark '+esc(sfmt(r2n(x.v-x.h)))+'.</p><div class="ekB"><button type="button" class="payBtn" data-dnv="'+esc(x.id)+'">Görünen doğru</button><button type="button" class="payBtn alt" data-dnh="'+esc(x.id)+'">Kayıtlara göre düzelt</button></div></div>',
  goal:x=>'<div class="card pad dnR"><b>'+esc(x.n)+'</b><p class="note">Görünen birikim '+esc(fmt(x.v))+', kayıtların toplamı '+esc(fmt(x.h))+'.</p><div class="ekB"><button type="button" class="payBtn alt" data-dng="'+esc(x.id)+'">Kayıtlara göre düzelt</button></div></div>',
  cift:x=>'<div class="card pad dnR"><b>'+esc(x.n)+' aynı ay için '+x.t.length+' kez yazılmış</b><p class="note">'+x.t.map(t=>esc(dTr(t.date)+' · '+fmt(t.amount)+' · '+pName(t.by))).join('<br>')+'</p><p class="note">Fazla olanı Hareketler’de sola kaydırıp silebilirsiniz.</p></div>',
  taksit:x=>'<div class="card pad dnR"><b>'+esc(x.n)+'</b><p class="note">'+x.t[0].inst.n+' taksitten '+x.t.length+' tanesi duruyor; toplamı '+esc(fmt(x.s))+', alışveriş '+esc(fmt(x.t[0].inst.total))+'.</p></div>',
  bozuk:x=>'<div class="card pad dnR"><b>'+esc(x.n)+'</b><p class="note">Bu kaydın tarihi ya da tutarı eksik.</p></div>'};
 H('dnBody','<p class="note" style="margin:0 0 10px">'+r.n+' kaydın tamamı baştan toplandı.</p><div class="dtBox">'+s(['acc'],'Hesap bakiyeleri ve kart borçları')+s(['goal'],'Birikim hedefleri')+s(['cift'],'Aynı ay için iki kez ödeme')+s(['taksit'],'Taksitlerin toplamı')+s(['bozuk'],'Tarih ve tutarlar')+'</div>'+(r.o.length?r.o.map(x=>row[x.k](x)).join(''):'<p class="note" style="margin-top:12px">Her şey kuruşu kuruşuna tutuyor.</p>'))}
function dnYaz(){let d=null;try{d=JSON.parse(localStorage.getItem(dnK())||'null')}catch(e){}$('dnSon').textContent=d?'Son denetim: '+dLong(d.at)+' · '+(d.s?d.s+' konu bulundu':'her şey tutuyor'):'Henüz denetlenmedi.'}
$('dnBtn').onclick=()=>{denetle(true)};
document.addEventListener('click',e=>{if(e.target.closest('[data-denet]'))denetle(true)});
$('dnBody').addEventListener('click',e=>{const b=e.target.closest('[data-dnv],[data-dnh],[data-dng]');if(!b||b.disabled)return;const id=b.dataset.dnv||b.dataset.dnh||b.dataset.dng,x=dnSon.o.find(y=>y.id===id&&(y.k==='goal')===!!b.dataset.dng);if(!x)return;b.disabled=true;
 const f=r2n(x.v-x.h),w=writeBatch(fs),lg=t=>w.set(doc(col('log')),{at:Date.now(),by:me.uid,act:'edit',kind:'adj',cat:null,amount:0,text:'Hesap denetimi: '+x.n+' '+t});
 if(b.dataset.dng){w.update(doc(col('goals'),id),{saved:increment(-f)});lg('birikimi '+fmt(x.v)+' → '+fmt(x.h))}
 else if(b.dataset.dnh){w.update(doc(col('accounts'),id),{[x.c?'debt':'balance']:increment(-f)});lg((x.c?'borcu ':'bakiyesi ')+fmt(x.v)+' → '+fmt(x.h))}
 else{const L=tum().map(t=>t.date).sort(),d=L[0]||today();w.set(doc(col('tx')),{kind:'adj',amount:f,acc:id,accs:[id],date:d,month:d.slice(0,7),note:'Açılış bakiyesi',by:me.uid,at:Date.now()});lg('için açılış bakiyesi kaydı eklendi ('+sfmt(f)+')')}
 w.commit().then(()=>{toast(x.n+' düzeltildi');denetle(true)}).catch(fail)});
setTimeout(function dnOto(){try{if(!me||!hid||!boot?.done||!NET.online||(!NET.server&&!window.FBDEMO)){setTimeout(dnOto,30e3);return}const d=JSON.parse(localStorage.getItem(dnK())||'null');dnYaz();if(!d||Date.now()-d.at>30*864e5||d.s)denetle(false)}catch(e){}},window.FBDEMO?4000:20000);

/* ---------- tam Excel: uygulamadaki her bölüm ayrı sayfada ---------- */
function ekSayfa(ms,L,next,ek,top,H0,grid){const S=XS,r2=r2n,nk=today().slice(0,7),d1=k=>k?[xlDay(k.length===7?k+'-01':k),S.date]:[''],P=[],add=(n,w,t,h,right,rows,not)=>{if(!rows.length)rows=[[[not||'Kayıt yok',S.mute]]];P.push({n,w,freeze:4,rows:[...top(t),H0(h,right),...rows]})},son=(n,o)=>[['Toplam',S.tText],...Array(n-1).fill(0).map((_,i)=>o[i+1]!==undefined?[r2(o[i+1]),S.tMoney]:['',S.tText])];
 const an=id=>acc(id)?.name||'Silinmiş hesap',all=[...L,...next];
 // krediler
 {const R=loans.map(l=>{const i=loanInfo(l),pd=L.filter(t=>t.loan===l.id).reduce((a,t)=>a+t.amount,0);return [[l.name,S.bold],[(LTYPE.find(x=>x[0]===l.type)||LTYPE[3])[1]],[r2(l.amount),S.money],[l.n,S.int],[i.done,S.int],[i.left,S.int],[r2(l.n*l.amount),S.money],[r2(pd),S.money],[i.debt,S.money],i.next?d1(i.next):['Bitti'],[i.end?mShort(i.end):''],['Ayın '+l.day+'. günü'],[an(l.acc)]]});
  if(R.length)R.push(son(13,{6:loans.reduce((a,l)=>a+l.n*l.amount,0),7:L.filter(t=>t.loan&&loanOf(t)).reduce((a,t)=>a+t.amount,0),8:loanDebt()}));
  add('Krediler',[26,12,16,12,14,14,18,20,18,15,18,17,20],'Kredi takibi',['Kredi','Tür','Aylık taksit','Taksit sayısı','Ödenen taksit','Kalan taksit','Kredi toplamı','Uygulamadan ödenen','Kalan borç','Sıradaki ödeme','Son taksit','Ödeme günü','Hesap'],2,R,'Kredi eklenmemiş')}
 // kart taksitleri
 {const G={};all.forEach(t=>{if(t.grp&&t.inst)(G[t.grp]=G[t.grp]||[]).push(t)});const R=Object.values(G).map(x=>{x.sort((a,b)=>a.inst.i-b.inst.i);const t=x[0],od=x.filter(q=>q.month<=nk),kl=x.filter(q=>q.month>nk);return{k:kl.length,d:t.date,v:kl.reduce((a,q)=>a+q.amount,0),r:[[t.note||catN(t.cat),S.bold],[catN(t.cat)],[an(t.acc)],d1(t.date),[r2(t.inst.total),S.money],[t.inst.n,S.int],[r2(t.amount),S.money],[od.length,S.int],[kl.length,S.int],[r2(kl.reduce((a,q)=>a+q.amount,0)),S.money],[mShort(x[x.length-1].month)],[pName(t.by)]]}}).sort((a,b)=>(b.k>0)-(a.k>0)||b.d.localeCompare(a.d));
  const rr=R.map(x=>x.r);if(rr.length)rr.push(son(12,{9:R.reduce((a,x)=>a+x.v,0)}));add('Taksitler',[30,20,18,14,17,12,16,16,14,17,18,18],'Kart taksitleri',['Alışveriş','Kategori','Kart','Alış tarihi','Toplam','Taksit','Aylık taksit','Yansıyan taksit','Kalan taksit','Kalan tutar','Son taksit','Ekleyen'],4,rr,'Taksitli alışveriş yok')}
 // birikim: hedefler ve hareketleri
 {const R=goals.map(g=>{const c=goalCalc(g);return [[g.name,S.bold],[r2(g.target),S.money],[r2(g.saved),S.money],[c.left,S.money],[g.target?Math.min(1,Math.round((g.saved||0)/g.target*1e4)/1e4):0,S.pct],[g.by?mShort(g.by.slice(0,7)):'Belirtilmemiş'],[c.per&&c.ml>0?r2(c.per):'',S.money]]});
  if(R.length)R.push(son(7,{1:goals.reduce((a,g)=>a+(g.target||0),0),2:goals.reduce((a,g)=>a+(g.saved||0),0)}));
  add('Birikim',[26,18,18,18,14,18,20],'Birikim hedefleri',['Hedef','Hedef tutar','Biriken','Kalan','Tamamlanan','Hedef ayı','Ayda gereken'],1,R,'Hedef eklenmemiş');
  const M=L.filter(t=>t.kind==='goal').sort((a,b)=>a.date.localeCompare(b.date));if(M.length)P[P.length-1].rows.push([],H0(['Birikim hareketleri','Eklenen','Çekilen','Tarih','','Hesap','Ekleyen']),...M.map(t=>[[goals.find(g=>g.id===t.goal)?.name||t.note||'Silinmiş hedef'],[t.amount>0?r2(t.amount):'',S.inn],[t.amount<0?r2(-t.amount):'',S.out],d1(t.date),[''],[an(t.acc)],[pName(t.by)]]))}
 // toplam varlık: bugün ve ay sonları
 {const p=nwParts(),R=[[['Hesaplardaki para',S.bold],[p.cash,S.money]],[['Birikim',S.bold],[p.sv,S.money]],[['Kart borcu',S.bold],[r2(-p.card),S.out]],[['Kredi borcu',S.bold],[r2(-p.ln),S.out]],[['Toplam varlık',S.tText],[p.net,S.tMoney,'SUM(B5:B8)']]];
  const LL=all.filter(t=>t.month),h=ms.filter(m=>m<=nk).map(m=>{let v=p.net;LL.forEach(t=>{if(t.month>m)v-=nwEff(t)});loans.forEach(l=>{if(!l.done&&(l.since||'')>m)v+=l.n*l.amount});return{m,v:r2(v)}});
  R.push([],H0(['Ay sonu','Toplam varlık','Önceki aya göre'],1),...h.map((x,i)=>[[mLabel(x.m)+(x.m===nk?' (bugün)':'')],[x.v,S.money],[i?r2(x.v-h[i-1].v):'',S.money]]));add('Varlık',[30,20,20],'Toplam varlık',['Bugün','Tutar'],1,R)}
 // bütçe limiti
 {const lim=num(house?.limit),cl=house?.catLimits||{},R=ms.map(m=>{const o=sums(L.filter(t=>t.month===m)).o;return [[mLabel(m),S.bold],[o,S.out],[lim||'',S.money],[lim?r2(lim-o):'',S.money],[lim?Math.round(o/lim*1e4)/1e4:'',S.pct],[lim?(o<=lim?'Limitin altında':'Limit aşıldı'):'Limit yok']]});
  const f=(()=>{const k=month;month=nk;try{return forecast()}finally{month=k}})();if(f)R.push([],[['Bu ay sonu tahmini',S.bold],[f.total,S.out],[lim||'',S.money],[lim?r2(lim-f.total):'',S.money],[lim?Math.round(f.total/lim*1e4)/1e4:'',S.pct],[lim?(f.total<=lim?'Limitin altında kalır':'Limiti aşabilir'):'']]);
  const c=Object.values(CAT).filter(x=>num(cl[x.id])),b=byCat(L.filter(t=>t.month===nk));if(c.length)R.push([],H0([mLabel(nk)+' kategori limitleri','Harcanan','Limit','Kalan','Kullanılan','Durum'],1),...c.map(x=>{const v=b[x.id]||0,l=num(cl[x.id]);return [[x.n,S.bold],[v,S.out],[l,S.money],[r2(l-v),S.money],[Math.round(v/l*1e4)/1e4,S.pct],[v<=l?'Limitin altında':'Limit aşıldı']]}));
  add('Bütçe',[30,18,18,18,14,24],'Aylık bütçe ve limitler',['Ay','Gider','Aylık limit','Kalan','Kullanılan','Durum'],1,R)}
 // düzenli işlemler
 add('Düzenli işlemler',[28,12,20,17,20,20,16,18],'Her ay tekrarlanan işlemler',['Ad','Tür','Kategori','Tutar','Gün','Hesap','Başlangıç','Bu ay'],99,recurs.map(r=>[[r.note||catN(r.cat),S.bold],[r.kind==='in'?'Gelir':'Gider'],[catN(r.cat)],[r2(r.amount),S.money],['Ayın '+r.day+'. günü'],[an(r.acc)],[r.since?mShort(r.since):''],[r.done?.[nk]?'Eklendi':'Bekliyor']]),'Düzenli işlem yok');
 // araç
 {const R=cars.map(c=>{const F=L.filter(t=>t.car===c.id&&t.lt&&t.km),s=carStats(c.id,L.filter(t=>t.car===c.id)),hep=L.filter(t=>t.car===c.id&&t.kind==='out');return [[c.name,S.bold],[c.plate||''],[Math.max(s.km,+c.km||0)||'',S.int],[s.avg?Math.round(s.avg*100)/100:'Yetersiz veri'],[s.per?r2(s.per):'',S.money],[r2(F.reduce((a,t)=>a+t.lt,0))],[r2(s.year),S.money],[r2(hep.reduce((a,t)=>a+t.amount,0)),S.money],...CARD.map(([k])=>d1(c[k]))]});
  add('Araç',[24,14,14,18,17,14,17,18,15,17,14,14],'Araç defteri',['Araç','Plaka','Kilometre','100 km’de litre','Km başı yakıt','Toplam litre','Bu yıl','Tüm harcama',...CARD.map(x=>x[1])],2,R,'Araç eklenmemiş');
  const Y=L.filter(t=>t.car).sort((a,b)=>a.date.localeCompare(b.date));if(Y.length)P[P.length-1].rows.push([],H0(['Yakıt ve araç harcamaları','Tarih','Kilometre','Litre','Litre fiyatı','Depo','Tutar','Açıklama','Ekleyen']),...Y.map(t=>[[cars.find(c=>c.id===t.car)?.name||'Silinmiş araç'],d1(t.date),[t.km||'',S.int],[t.lt||''],[t.lt?r2(t.amount/t.lt):'',S.money],[t.lt?(t.full===false?'Tam dolmadı':'Tam doldu'):''],[r2(t.amount),S.money],[t.note||catN(t.cat)],[pName(t.by)]]))}
 // garanti
 add('Garanti',[30,15,15,17,18,14,16],'Garanti takibi',['Ürün','Alış tarihi','Garanti sonu','Fiyat','Durum','Kalan gün','Belge fotoğrafı'],99,[...warr].sort((a,b)=>a.until.localeCompare(b.until)).map(w=>{const f=dayDiff(w.until);return [[w.name,S.bold],d1(w.buy),d1(w.until),[w.price?r2(w.price):'',S.money],[f<0?'Bitti':'Devam ediyor'],[f<0?'':f,S.int],[w.ph?'Var':'']]}),'Garanti eklenmemiş');
 // etiketler
 {const T={};L.forEach(t=>(t.tags||[]).forEach(g=>{const e=T[g]||(T[g]={n:0,i:0,o:0,a:t.date,b:t.date});e.n++;if(t.kind==='in')e.i+=t.amount;if(t.kind==='out')e.o+=t.amount;if(t.date<e.a)e.a=t.date;if(t.date>e.b)e.b=t.date}));
  add('Etiketler',[28,12,18,18,15,15],'Etiketlere göre',['Etiket','Kayıt','Gider','Gelir','İlk kayıt','Son kayıt'],1,Object.entries(T).sort((a,b)=>b[1].o-a[1].o).map(([g,e])=>[[g,S.bold],[e.n,S.int],[r2(e.o),S.out],[r2(e.i),S.inn],d1(e.a),d1(e.b)]),'Etiketli kayıt yok')}
 // en çok ödenen yerler
 add('Yerler',[32,20,12,18,18],'En çok nereye ödendi',['Yer','Kategori','Kaç kez','Toplam','Ortalama'],2,places(L).map(e=>[[e.n,S.bold],[catN(e.cat)],[e.c,S.int],[r2(e.s),S.out],[r2(e.s/e.c),S.money]]),'Açıklamalı gider yok');
 // alışveriş
 add('Alışveriş',[30,16,18,18,20],'Alışveriş listesi',['Ürün','Durum','Ekleyen','Alan','Eklenme'],99,[...shop].sort((a,b)=>(a.done?1:0)-(b.done?1:0)).map(x=>[[x.name,S.bold],[x.done?'Alındı':'Alınacak'],[pName(x.by)],[x.doneBy?pName(x.doneBy):''],[x.at?xlTime(x.at):'',S.dt]]),'Liste boş');
 {const Q=sikDocs.filter(x=>x.name&&!x.hid).sort((a,b)=>(+b.n||0)-(+a.n||0));if(Q.length)P[P.length-1].rows.push([],H0(['Sık alınanlar','Kaç kez']),...Q.map(x=>[[x.name],[+x.n||0,S.int]]))}
 // işlem geçmişi
 const W={add:'Ekledi',edit:'Düzenledi',del:'Sildi'};add('İşlem geçmişi',[20,18,14,80,17],'Kim ne zaman ne yaptı',['Zaman','Kişi','İşlem','Ayrıntı','Tutar'],4,[...ek.log].filter(l=>l.at).sort((a,b)=>b.at-a.at).map(l=>[[xlTime(l.at),S.dt],[pName(l.by)],[W[l.act]||'Ekledi'],[l.text||''],[l.amount?r2(l.amount):'',S.money]]));
 return P}
const IC_NOT={'Özet':'Ay ay gelir, gider, net ve grafik','Gün gün':'İşlem olan her günün toplamı','Kayıtlar':'Bütün kayıtlar, bütün alanlarıyla','Kategoriler':'Kategori kategori, ay ay','Kişiler':'Kim ne kadar ekledi','Hesaplar':'Bakiye, borç, limit ve son ekstre','Faturalar':'Fatura fatura, ay ay','Fatura takibi':'Faturalar ve abonelikler, bu ayki durumları','Krediler':'Taksitler, kalan borç, bitiş','Taksitler':'Karttaki taksitli alışverişler','Birikim':'Hedefler ve birikim hareketleri','Varlık':'Toplam varlık ve ay sonları','Bütçe':'Limitler, aşımlar ve ay sonu tahmini','Düzenli işlemler':'Her ay tekrarlananlar','Araç':'Tüketim, yakıt kayıtları, muayene ve sigorta','Garanti':'Ürünler ve garanti bitişleri','Etiketler':'Etiket etiket toplamlar','Yerler':'En çok ödeme yapılan yerler','Alışveriş':'Liste ve sık alınanlar','İşlem geçmişi':'Ekleme, düzenleme ve silmeler','Gelecek aylar':'İleri aylara yazılı taksitler'};
function icSayfa(out,top,H0){return{n:'İçindekiler',w:[24,52],freeze:4,rows:[...top('Aile bütçesi, tam döküm'),H0(['Sayfa','İçinde ne var']),...out.map(s=>[[s.n,XS.bold,'HYPERLINK("#\'"&"'+s.n+'"&"\'!A1","'+s.n+'")'],[IC_NOT[s.n]||'O ayın gün gün dökümü']])]}}

/* ---------- sürüm ve güncelleme ----------
   SURUM, sw.js içindeki SURUM ile aynı olmalı. Her güncellemede ikisi birlikte artar ve YENILIK'e kısa not eklenir. */
$('verInfo').textContent='Sürüm '+SURUM;
function showNew(){if(document.querySelector('.gate.on')||document.querySelector('.sheetBg.on'))return;
 $('newT').innerHTML=SURUM==='1.1.0'?'Büyük Güncelleme,<br>Yeni Özellikler':'Yenilikler · Sürüm '+SURUM;H('newBody',(YENILIK[SURUM]||[]).map(x=>x.startsWith('# ')?'<li class="nH">'+esc(x.slice(2))+'</li>':'<li>'+esc(x)+'</li>').join(''));openSheet('newSheet')}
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

/* ---------- sayfa içi sekmeler ---------- */
const pgOn={oz:'ge',he:'he'};
function pgSet(p,k){pgOn[p]=k;document.querySelectorAll('[data-pgs="'+p+'"] button').forEach(b=>b.classList.toggle('on',b.dataset.pg===p+':'+k));document.querySelectorAll('[id^="pg-'+p+'-"]').forEach(d=>d.hidden=d.id!=='pg-'+p+'-'+k)}
const pgReset=()=>{pgSet('oz','ge');pgSet('he','he');evMode='fa'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;const[p,k]=b.dataset.pg.split(':');if(pgOn[p]===k)return;pgSet(p,k);if(house&&me)renderNow();scrollTo(0,0)});
