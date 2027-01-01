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
const KREDI={id:'kredi',em:'🏦',n:'Krediler',c:'#455a64',kind:'out'};let hasLoans=()=>false,hasArac=()=>false;
const ARAC={id:'arac',em:'🔧',n:'Araç bakım ve sigorta',c:'#4a5a70',kind:'out'};
function rebuildCats(h){
 ALLCATS=Array.isArray(h?.cats)&&h.cats.length?h.cats:[...DEF_OUT,...DEF_IN];
 if(!ALLCATS.some(c=>c.id==='abonelik'))ALLCATS=[...ALLCATS,{id:'abonelik',em:'🔁',n:'Abonelikler',c:'#c2255c',kind:'out'}];
 if(hasArac()&&!ALLCATS.some(c=>c.id==='arac'))ALLCATS=[...ALLCATS,ARAC];
 if(hasLoans()&&!ALLCATS.some(c=>c.id==='kredi'))ALLCATS=[...ALLCATS,KREDI];
 CATS_OUT=ALLCATS.filter(c=>c.kind==='out'&&!c.hidden);CATS_IN=ALLCATS.filter(c=>c.kind==='in'&&!c.hidden);
 CAT={};ALLCATS.forEach(c=>CAT[c.id]=c);
 CAT.xfer={id:'xfer',n:'Kart borcu ödemesi',c:'#6f6860'};CAT.goal={id:'goal',n:'Birikim',c:'#1f7a4d',em:'🎯'};CAT.adj={id:'adj',n:'Bakiye düzeltme',c:'#6f6860'};CAT.tr={id:'tr',ic:'xfer',n:'Hesaplar arası aktarma',c:'#3b5bdb'};if(!CAT.kredi)CAT.kredi=KREDI;if(!CAT.arac)CAT.arac=ARAC;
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
const SURUM='1.1.7';
const YENILIK={'1.1.7':["Fişi oku: + düğmesine basıp fişin fotoğrafını çekin; tutar, tarih ve yer kendiliğinden yazılır, siz denetleyip kaydedersiniz. Fotoğraf okunmak için telefonunuzdan çıkmaz.", "Taahhütler (Takip): internet, telefon, kira, sigorta. Bittiği günü bir kez yazın; bir ay önce “Pazarlık zamanı” diye haber verir, son 12 ayda ne ödediğinizi gösterir."],'1.1.6':["İkiniz de her ayarı değiştirebilirsiniz: Aile Defteri Adı, bütçe ve kategori limitleri, kategoriler, yedek yükleme ve sıfırlama.", "Ayarlar sayfası sadeleşti; üyeler arasında ayrım yok.", "Özet’teki büyük rakam artık aylık bütçe limitiniz; kalan tutar hemen altında yazar.", "Özet’te “Elinizdeki para”: nakit ve banka hesaplarınızdaki toplam. Net yalnızca o ayın geliri eksi gideridir."],'1.1.5':["Uygulamada ara: Özet’in üstündeki çubuğa bir sözcük, tutar ya da tarih yazın; sayfalar, ayarlar, özellikler ve bütün aylardaki kayıtlar sırasıyla çıksın.", "Sonuca dokununca doğrudan o kayda, sayfaya ya da ayara gidersiniz.", "Daha hızlı: kayıtlar çoğaldıkça sayfalar takılmaz, zayıf internette uygulama telefondaki kayıtlarla hemen açılır.", "Haftalık harcama ay sonunu aşan haftalarda iki ayı da tam sayar; bakiye düzeltmeleri Hareketler’de görünür."],'1.1.4':["Araç vergisi: tutarını ve son ödeme gününü yazın, günü yaklaşınca hatırlatılsın, ödeyince gider olarak kaydedilsin (Takip, Araç).", "Kayda yorum: bir kayda dokunun, Emoji ve Detaylar’ın yanındaki Yorum’la eşinize not bırakın.", "İyi ki mi, keşke mi: 10.000 ₺ ve üstü harcamalar bir hafta sonra ikinize sorulur, sonuçlar Raporlar’da toplanır.", "Bekleme odası (Alışveriş): istek 7 gün bekler, vazgeçtiklerinizin tutarı kazancınız olarak birikir.", "Birlikte basılı tutun: yeni hedefi ikiniz aynı anda basılı tutarak “ikimizin sözü” olarak başlatın.", "Zaman kapsülü (Raporlar): bugünkü durumunuzu ve notlarınızı mühürleyin, seçtiğiniz gün açılsın.", "Kaç günlük emek: gider yazarken tutarın kaç iş gününe denk geldiği görünür. Ayarlar’dan kapatılabilir.", "Limit önerisi: Ayarlar’da kategori limitleri için geçmiş harcamalarınıza göre öneri.","Takip sayfasına Abonelik arşivi geldi: her ayın abonelik ödemeleri tarihi, tutarı ve hesabıyla, aylık toplamlarla.","Araç kartı artık “Araç Yakıt” kategorisine yazdığınız bütün giderleri sayıyor, geçmiş kayıtlar da dahil.", "Araç kartına “Bu ay araca” tutarı eklendi."],'1.1.3':["Butonlar yenilendi: alt menü, sekmeler ve bütün düğmeler artık cam görünümünde, her temada."],'1.1.2':["Telefonda saat ve pilin olduğu üst şerit artık sayfayla aynı renkte, aradaki çizgi kalktı."],'1.1.1':["Uygulamanın adı artık Defterdar. Yeni logosu ana sayfanın üstünde hep aynı kalır, sloganı “Evinizin dijital defterdarı”. Altındaki küçük yazıyı Ayarlar › Genel › Aile Defteri Adı’ndan değiştirebilirsiniz. Ana ekrandaki simgenin ve adın da değişmesi için uygulamayı ana ekrandan kaldırıp Safari’den yeniden ekleyin. Kayıtlarınız silinmez; bir kez giriş yapıp bildirimleri yeniden açmanız gerekir.","İşlem kaydı yenilendi: fatura, araç, hesap, alışveriş ve ayarlar dahil her işlem, neyin neyle değiştiği yazılarak tutulur. Türe, kişiye ve yapılan işe göre süzebilir, arayabilir, satıra dokununca bütün bilgileri görebilirsiniz.","Telefonda okunurluk: küçük yazılar büyüdü, soluk yazılar koyulaştı, dokunma alanları genişledi, uzun adlar kesilmeden iki satıra iniyor.","Fiş, araç ve garanti belgesi satırlarındaki görsel “Ekle” düğmeleri artık çalışıyor.","Araç masrafları tek adımda: bakım, muayene, trafik sigortası ve kasko için tutarı ve hesabı aynı formda seçersiniz. Kaydedince Hareketler’e, grafiklere ve Excel’e gider olarak yazılır; birini düzeltince ya da silince öteki de değişir.","Araç sayfasında bakım defteri: son bakım kilometresi ve tarihi, değişen parçalar, sıradaki bakıma kalan yol ve bütün geçmiş.","Alışveriş sayfası yenilendi: üstte liste, altta sepet. Aldığınız ürüne dokununca sepete girer, sepetteki ürüne dokununca listeye döner.","Araç sayfası ve formu yenilendi: muayene, sigorta, kasko ve bakımın kendi simgesi var, aracınızın fotoğrafını da ekleyebilirsiniz. Bütün formlardaki tarih kutuları ekrana sığıyor.","Sayfa sekmelerinin her birinde içeriğine uygun simge ve renk var.", "Alt menüdeki Faturalar sayfasının adı Takip oldu. Fatura, abonelik, araç ve garanti yine aynı yerde.", "İlkler rafı (Özet, Raporlar): ilk hedefiniz, 100. gününüz, kart borcunuzun ilk sıfırlandığı gün gibi ortak başarılarınız tarihiyle rafta durur. Excel dökümünde de yeri var."],'1.1.0':["# Kayıt eklerken", "Tutar kutusunda hesap makinesi: 125 + 48,50 gibi yazın, toplamı kendisi bulsun.", "Etiketler: tatil, yılbaşı gibi etiketlerle kategoriler arası toplam görün.", "Fiş fotoğrafı ekleyin; eşiniz de görür.", "Aynı kayıt ikinci kez girilirse, eşiniz girmiş olsa bile, uygulama önce sorar.", "Kayda dokununca Emoji ve Detaylar düğmeleri açılır. Detaylar, resim olarak gönderilebilen bir fiş gibi görünür.", "# Özet ve Raporlar", "Özet sayfası Genel ve Raporlar olarak ikiye ayrıldı.", "Ay raporu, ayın ve yılın filmi, iki ayı karşılaştırma ve tek sayfalık PDF.", "En çok nereye ödediğinizi gösteren liste.", "# Hesaplar", "Üç sekme: Hesaplar, Borçlar, Birikim.", "Toplam varlık: hesaplar ve birikim, eksi kart ve kredi borcu, ay ay grafikle.", "Kredi takibi: taksit günü gelince kendiliğinden ödenir, kalan borç ve bitiş ayı görünür.", "Kendi hesaplarınız arasında aktarma; gelir ya da gider sayılmaz.", "# Faturalar, araç ve garanti", "Araç defteri: yakıt tüketimi, km başı yakıt, muayene ve sigorta günleri.", "Garanti takibi: süresi bitmeden hatırlatır.", "Fatura öderken tarihi seçebilirsiniz. Geçen aydan kalan ödenmemiş fatura yeni ayda da görünür.", "Üç ayda bir, kullanılmayan abonelikler sorulur.", "# Alışveriş", "Sık aldıklarınız tek dokunuşla listeye eklenir. Listede olan ürün ikinci kez yazılmaz.", "# Excel", "Hareketler sayfasındaki Excel indir düğmesi uygulamanın tamamını verir: kayıtlar, hesaplar, krediler, taksitler, birikim, varlık, bütçe, araç, garanti, etiketler, işlem geçmişi ve her ayın dökümü. İlk sayfada içindekiler var.", "# Görünüm", "Yenilenen simgeler, grafikler, kategoriler ve kayıt paneli.", "Dört yeni tema: Gece mavisi, Zümrüt, Bordo, Lavanta. Yazı boyutu ayarı ve bilgisayarda geniş ekran.", "Hedefe ulaşınca ve ayı limitin altında bitirince küçük bir kutlama.", "Bildirimler için sessiz saatler (Ayarlar, Profil).", "# Hesaplama ve güvenlik", "Hesap denetimi (Ayarlar, Genel): bütün kayıtlar baştan toplanır, bakiyelerle karşılaştırılır. Ayda bir kendiliğinden de çalışır.", "İkiniz aynı kaydı aynı anda değiştirseniz, silseniz ya da aynı faturayı ödeseniz de para bir kez işlenir.", "Kart ekstresi artık önceki dönemden kalan borcu da sayar.", "Ay ortasında karşılaştırma, geçen ayın aynı günlerine göre yapılır.", "Tutarlar 1.250,50 biçiminde yazılabilir."],'1.0.12':['Yenilenen görünüm: gelir, gider ve net büyük bütçe kartının içinde; hesaplar gerçek kart gibi, simgeler, grafikler ve tablolar baştan çizildi.','Bir kayda dokununca altında iki düğme açılır: Emoji ile tepki verin, Detaylar ile kaydın tüm bilgilerini görün.','Kategoriye dokununca o kategorinin kayıtları açılır; Son 6 ay grafiğinde bir aya dokununca o ayın rakamları görünür.','Kayıt ekleme paneli yenilendi: büyük tutar alanı, Bugün/Dün düğmeleri ve kayıttan sonra hesapta ne kalacağı.','Excel indir: Hareketler sayfasının en üstünde tüm kayıtlar, Son 6 ay ve Yıllık görünümün altında o dönem. Ay ay, gün gün, kategori, kişi, hesap ve fatura sayfaları tek dosyada.','Bütçe çubuğundaki beyaz çizgi ayın neresinde olduğunuzu gösterir.'],'1.0.11':['Alışveriş listesi artık alt menüde kendi sayfasında; menüdeki sayı alınacak ürün sayısını gösterir.','Birikim hedefleri Hesaplar sayfasının altına taşındı.'],'1.0.10':['Bildirimler daha güvenilir: uygulama her açılışta telefonun bildirim kaydını kontrol eder, değişmişse kendiliğinden günceller. Böylece eşinizin işlemleri bildirimi kaçmaz.'],'1.0.9':['Zamanlı hatırlatmalar: fatura ve kart son ödeme günü yaklaşınca, abonelik ödemesinden bir gün önce, bütçenin %80’i ve %100’ü dolunca ve haftalık özet için telefonunuza bildirim gelir. Saati ve günleri Ayarlar › Profil › Bildirimler’den ikiniz birlikte ayarlayabilirsiniz.'],'1.0.8':['Telefon bildirimleri: eşiniz kayıt eklediğinde, fatura ödediğinde, listeye ürün eklediğinde ya da kaydınıza tepki verdiğinde telefonunuza bildirim gelir; simgede okunmamış sayısı görünür. Ayarlar › Profil › Bildirimler’den açın.'],'1.0.7':['Emojiyle tepki: eşinizin eklediği bir kayda bir kez dokunun ve ❤️ 👍 😂 gibi bir tepki seçin; tepki kaydın yanında küçük olarak görünür.','Düzenleme artık her yerde aynı: kayıt, fatura, abonelik ve hedef satırını sola kaydırıp “Düzenle”ye dokunun.','Açılan pencereler artık yana kaymıyor, yalnızca aşağı-yukarı hareket ediyor.','Pencerelerdeki × kapatma düğmesi daha büyük ve daha belirgin.'],'1.0.6':['Alışveriş listesi bildirimi artık ekranın üstünden kayarak açılır, birkaç saniye sonra kendiliğinden kapanır (yukarı kaydırarak da kapatabilirsiniz). × ya da listeyi açmak bildirimi tamamen kapatır.','Kesilen bilgi satırları (kart kesim günü, taksit, hedef birikimi, abonelik günü) artık sığmazsa iki satıra iner, tamamı okunur.'],'1.0.5':['Alışveriş listesi bildirimi düzeltildi: eşinizin son 3 günde eklediği ürünler ana ekranda bildirilir.'],'1.0.4':['Üyeler: “Henüz görülmedi” hatası düzeltildi; son görülme zamanı artık son yapılan işlemden de alınır.'],'1.0.3':['Ayarlar › Üyeler: her üyenin yanında yeşil “Çevrimiçi” işareti ya da son görülme zamanı görünür.','Faturalar: ödenen faturalar artık “Bu ay ödenecek” listesinde ve toplamında yer almaz; ayrı “Bu ay ödenenler” bölümünde gerçekten ödenen tutarla görünür.'],'1.0.2':['Büyük tutarlar artık kutulardan taşmıyor: sığmayan rakamlar otomatik küçülür.','Hedefler: yeni hedef kaydedilemiyordu, düzeltildi.','Alışveriş listesi: eşiniz ürün eklediğinde ana ekranda bildirim çıkar; × ile kapatabilirsiniz.'],'1.0.1':['Test güncellemesi: otomatik güncelleme sistemi telefonunuzda çalışıyor ✓','Ayarlar › Profil\'de sürüm numarası artık 1.0.1 görünür.'],'1.0.0':['Yeni açılış ekranı: uygulama, veriler ve görseller hazır olunca açılır; sekmeler arası geçiş anında.','Yenilenen giriş ve kayıt ekranı; yalnızca aile e-postaları hesap açabilir.','Bir kez giriş yeterli: çıkış yapmadıkça tekrar sorulmaz.','Otomatik güncelleme: yeni sürümler kendiliğinden gelir.']};
const cmpV=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
let swReg=null,updReady=false,updWant=false,pendNew=false;
let eskiS='';try{const seen=localStorage.getItem('surum');eskiS=seen||'';pendNew=!!(seen&&seen!==SURUM&&YENILIK[SURUM]);localStorage.setItem('surum',SURUM)}catch(e){}
document.querySelectorAll('.gImg').forEach(i=>{if(!i.src)i.src=document.getElementById('spImg')?.src||''});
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
const GI={"calendar-plus":"<path d=\"M16 18h6\"/><path d=\"M16 2v3\"/><path d=\"M19 15v6\"/><path d=\"M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3\"/><path d=\"M3 9h18\"/><path d=\"M8 2v3\"/>","file-signature":"<path d=\"M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z\"/><path d=\"M14.487 7.858A1 1 0 0 1 14 7V2\"/><path d=\"M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516\"/><path d=\"M8 18h1\"/>","scan-text":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M7 8h8\"/><path d=\"M7 12h10\"/><path d=\"M7 16h6\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","message-circle":"<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/>","heart-crack":"<path d=\"M12.409 5.824c-.702.792-1.15 1.496-1.415 2.166l2.153 2.156a.5.5 0 0 1 0 .707l-2.293 2.293a.5.5 0 0 0 0 .707L12 15\"/><path d=\"M13.508 20.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5a5.5 5.5 0 0 1 9.591-3.677.6.6 0 0 0 .818.001A5.5 5.5 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5z\"/>","scale":"<path d=\"M12 3v18\"/><path d=\"m19 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1\"/><path d=\"m5 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M7 21h10\"/>","armchair":"<path d=\"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3\"/><path d=\"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","hourglass":"<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>","heart-handshake":"<path d=\"M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762\"/>","fingerprint":"<path d=\"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4\"/><path d=\"M14 13.12c0 2.38 0 6.38-1 8.88\"/><path d=\"M17.29 21.02c.12-.6.43-2.3.5-3.02\"/><path d=\"M2 12a10 10 0 0 1 18-6\"/><path d=\"M2 16h.01\"/><path d=\"M21.8 16c.2-2 .131-5.354 0-6\"/><path d=\"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2\"/><path d=\"M8.65 22c.21-.66.45-1.32.57-2\"/><path d=\"M9 6.8a6 6 0 0 1 9 5.2v2\"/>","lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>","mail":"<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>","mail-open":"<path d=\"M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0z\"/><path d=\"m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10\"/>","briefcase":"<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","undo-2":"<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11\"/>","car-battery":"<path d=\"M14 13h4\"/><path d=\"M16 15v-4\"/><path d=\"M18 5v2\"/><path d=\"M6 13h4\"/><path d=\"M6 5v2\"/><rect x=\"2\" y=\"7\" width=\"20\" height=\"12\" rx=\"2\"/>","circle-dot":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","circle-dot-dashed":"<path d=\"M10.1 2.18a9.9 9.9 0 0 1 3.8 0\"/><path d=\"M17.6 3.71a10 10 0 0 1 2.69 2.7\"/><path d=\"M21.82 10.1a9.9 9.9 0 0 1 0 3.8\"/><path d=\"M20.29 17.6a10 10 0 0 1-2.7 2.69\"/><path d=\"M13.9 21.82a9.9 9.9 0 0 1-3.8 0\"/><path d=\"M6.4 20.29a10 10 0 0 1-2.69-2.7\"/><path d=\"M2.18 13.9a9.9 9.9 0 0 1 0-3.8\"/><path d=\"M3.71 6.4a10 10 0 0 1 2.7-2.69\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>","cloud-rain":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M16 14v6\"/><path d=\"M8 14v6\"/><path d=\"M12 16v6\"/>","cog":"<path d=\"M11 10.27 7 3.34\"/><path d=\"m11 13.73-4 6.93\"/><path d=\"M12 22v-2\"/><path d=\"M12 2v2\"/><path d=\"M14 12h8\"/><path d=\"m17 20.66-1-1.73\"/><path d=\"m17 3.34-1 1.73\"/><path d=\"M2 12h2\"/><path d=\"m20.66 17-1.73-1\"/><path d=\"m20.66 7-1.73 1\"/><path d=\"m3.34 17 1.73-1\"/><path d=\"m3.34 7 1.73 1\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"8\"/>","disc":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","disc-3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"/>","droplets":"<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05\"/><path d=\"M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\"/>","filter":"<path d=\"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z\"/>","flag":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>","link":"<path d=\"m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13\"/><path d=\"m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11\"/><path d=\"m9 15 6-6\"/>","map-pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","snowflake":"<path d=\"m10 20-1.25-2.5L6 18\"/><path d=\"M10 4 8.75 6.5 6 6\"/><path d=\"m14 20 1.25-2.5L18 18\"/><path d=\"m14 4 1.25 2.5L18 6\"/><path d=\"m17 21-3-6h-4\"/><path d=\"m17 3-3 6 1.5 3\"/><path d=\"M2 12h6.5L10 9\"/><path d=\"m20 10-1.5 2 1.5 2\"/><path d=\"M22 12h-6.5L14 15\"/><path d=\"m4 10 1.5 2L4 14\"/><path d=\"m7 21 3-6-1.5-3\"/><path d=\"m7 3 3 6h4\"/>","steering-wheel":"<path d=\"M10.07 11.483 2.341 9.412\"/><path d=\"M12 22v-8\"/><path d=\"m13.933 11.483 7.728-2.071\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","sticky-note":"<path d=\"M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z\"/><path d=\"M15 3v5a1 1 0 0 0 1 1h5\"/>","thermometer-snowflake":"<path d=\"m10 20-1.25-2.5L6 18\"/><path d=\"M10 4 8.75 6.5 6 6\"/><path d=\"M10.585 15H10\"/><path d=\"M2 12h6.5L10 9\"/><path d=\"M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z\"/><path d=\"m4 10 1.5 2L4 14\"/><path d=\"m7 21 3-6-1.5-3\"/><path d=\"m7 3 3 6h2\"/>","wind":"<path d=\"M12.8 19.6A2 2 0 1 0 14 16H2\"/><path d=\"M17.5 8a2.5 2.5 0 1 1 2 4H2\"/><path d=\"M9.8 4.4A2 2 0 1 1 11 8H2\"/>","banana":"<path d=\"M4 13c3.5-2 8-2 10 2a5.5 5.5 0 0 1 8 5\"/><path d=\"M5.15 17.89c5.52-1.52 8.65-6.89 7-12C11.55 4 11.5 2 13 2c3.22 0 5 5.5 5 8 0 6.5-4.2 12-10.49 12C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11\"/>","bath":"<path d=\"M10 4 8 6\"/><path d=\"M17 19v2\"/><path d=\"M2 12h20\"/><path d=\"M7 19v2\"/><path d=\"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\"/>","battery":"<path d=\"M22 14v-4\"/><rect x=\"2\" y=\"6\" width=\"16\" height=\"12\" rx=\"2\"/>","candy":"<path d=\"M10 7v10.9\"/><path d=\"M14 6.1V17\"/><path d=\"M16 7V3a1 1 0 0 1 1.707-.707 2.5 2.5 0 0 0 2.152.717 1 1 0 0 1 1.131 1.131 2.5 2.5 0 0 0 .717 2.152A1 1 0 0 1 21 8h-4\"/><path d=\"M16.536 7.465a5 5 0 0 0-7.072 0l-2 2a5 5 0 0 0 0 7.07 5 5 0 0 0 7.072 0l2-2a5 5 0 0 0 0-7.07\"/><path d=\"M8 17v4a1 1 0 0 1-1.707.707 2.5 2.5 0 0 0-2.152-.717 1 1 0 0 1-1.131-1.131 2.5 2.5 0 0 0-.717-2.152A1 1 0 0 1 3 16h4\"/>","carrot":"<path d=\"M15 16a1 1 0 0 0-7-7q-4 4-5.987 12.385a.5.5 0 0 0 .602.602Q11 20 15 16l-3-3\"/><path d=\"M15 9q4 4 7 0-3-4-7 0 4-4 0-7-4 3 0 7\"/><path d=\"m8 15-2.58-2.58\"/>","cherry":"<path d=\"M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3\"/><path d=\"M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3\"/><path d=\"M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12\"/><path d=\"M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7\"/>","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 9-5.5 5.5L8 12\"/>","citrus":"<path d=\"M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z\"/><path d=\"M19.65 15.66A8 8 0 0 1 8.35 4.34\"/><path d=\"m14 10-5.5 5.5\"/><path d=\"M14 17.85V10H6.15\"/>","clipboard-check":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"m9 14 2 2 4-4\"/>","cookie":"<path d=\"M11 17h.01\"/><path d=\"M11.496 2c.324-.016.558.292.529.615a4 4 0 0 0 4.235 4.368.713.713 0 0 1 .758.757 4 4 0 0 0 4.366 4.237c.323-.03.63.204.614.527a10 10 0 0 1-2.915 6.566A1 1 0 1 1 4.93 4.918 10 10 0 0 1 11.496 2\"/><path d=\"M12 12h.01\"/><path d=\"M16 16h.01\"/><path d=\"M16 3h.01\"/><path d=\"M21 4h.01\"/><path d=\"M21 8h.01\"/><path d=\"M7 14h.01\"/><path d=\"M9 8h.01\"/>","cup-soda":"<path d=\"m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8\"/><path d=\"M5 8h14\"/><path d=\"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0\"/><path d=\"m12 8 1-6h2\"/>","drumstick":"<path d=\"M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23\"/><path d=\"m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59\"/>","egg":"<path d=\"M12 2C8 2 4 8 4 14a8 8 0 0 0 16 0c0-6-4-12-8-12\"/>","fish":"<path d=\"M6.5 12c.94-3.46 4.94-6 8.5-6s6.06 2.54 7 6c-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6\"/><path d=\"M18 12v.5\"/><path d=\"M16 17.93a9.77 9.77 0 0 1 0-11.86\"/><path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33\"/><path d=\"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4\"/><path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98\"/>","gauge":"<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>","glass-water":"<path d=\"M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z\"/><path d=\"M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0\"/>","grape":"<path d=\"M22 5V2l-5.89 5.89\"/><circle cx=\"16.6\" cy=\"15.89\" r=\"3\"/><circle cx=\"8.11\" cy=\"7.4\" r=\"3\"/><circle cx=\"12.35\" cy=\"11.65\" r=\"3\"/><circle cx=\"13.91\" cy=\"5.85\" r=\"3\"/><circle cx=\"18.15\" cy=\"10.09\" r=\"3\"/><circle cx=\"6.56\" cy=\"13.2\" r=\"3\"/><circle cx=\"10.8\" cy=\"17.44\" r=\"3\"/><circle cx=\"5\" cy=\"19\" r=\"3\"/>","hash":"<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\"/><line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\"/><line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\"/><line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\"/>","ice-cream-cone":"<path d=\"m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11\"/><path d=\"M17 7A5 5 0 0 0 7 7\"/><path d=\"M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4\"/>","notebook-pen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","nut":"<path d=\"M16.847 5.847 20 9a7.23 7.23 0 0 1 1.551 7.516C21.241 17.352 21 17.932 21 19v1a1 1 0 0 1-1 1h-1c-1.069 0-1.648.242-2.485.552A7.2 7.2 0 0 1 9.002 20l-3.155-3.153\"/><path d=\"M18.21 5.43c-1.71.69-5.07 1.07-6.71 1.07.46 1.38.91 2.74.61 4.88a.88.88 0 0 1-.73.74c-1.78.28-3.54-.17-4.88-.62 0 1.64-.38 5-1.07 6.71-.21.52-.82.55-1.17.12A10 10 0 0 1 18.33 4.26c.43.35.4.97-.12 1.17\"/><path d=\"M4.93 4.93 3 3a.7.7 0 0 1 0-1\"/>","popcorn":"<path d=\"M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4\"/><path d=\"M10 22 9 8\"/><path d=\"m14 22 1-14\"/><path d=\"M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z\"/>","route":"<path d=\"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>","shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/>","soup":"<path d=\"M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62\"/><path d=\"M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62\"/><path d=\"M19.5 12 22 6\"/><path d=\"M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z\"/><path d=\"M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62\"/><path d=\"M7 21h10\"/>","toilet":"<path d=\"M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18\"/><path d=\"M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8\"/>","wheat":"<path d=\"M2 22 16 8\"/><path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94\"/><path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94\"/><path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94\"/><path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4\"/><path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0\"/><path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0\"/><path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0\"/>","cake":"<path d=\"M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8\"/><path d=\"M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1\"/><path d=\"M2 21h20\"/><path d=\"M7 8v3\"/><path d=\"M12 8v3\"/><path d=\"M17 8v3\"/><path d=\"M7 4h.01\"/><path d=\"M12 4h.01\"/><path d=\"M17 4h.01\"/>","download":"<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>","sheet":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><line x1=\"3\" x2=\"21\" y1=\"9\" y2=\"9\"/><line x1=\"3\" x2=\"21\" y1=\"15\" y2=\"15\"/><line x1=\"9\" x2=\"9\" y1=\"9\" y2=\"21\"/><line x1=\"15\" x2=\"15\" y1=\"9\" y2=\"21\"/>","life-buoy":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.93 4.93 4.24 4.24\"/><path d=\"m14.83 9.17 4.24-4.24\"/><path d=\"m14.83 14.83 4.24 4.24\"/><path d=\"m9.17 14.83-4.24 4.24\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/>","apple":"<path d=\"M12 6.528V3a1 1 0 0 1 1-1\"/><path d=\"M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21\"/>","archive":"<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\"/><path d=\"M10 12h4\"/>","arrow-left-right":"<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","baby":"<path d=\"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5\"/><path d=\"M15 12h.01\"/><path d=\"M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1\"/><path d=\"M9 12h.01\"/>","banknote":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>","beef":"<path d=\"M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3\"/><path d=\"m18.5 6 1.754 3.5a6.48 6.48 0 0 1-1.854 8.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5\"/><circle cx=\"12.5\" cy=\"8.5\" r=\"2.5\"/>","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","blocks":"<path d=\"M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2\"/><rect x=\"14\" y=\"2\" width=\"8\" height=\"8\" rx=\"1\"/>","book-open":"<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>","brush-cleaning":"<path d=\"m16 22-1-4\"/><path d=\"M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1\"/><path d=\"M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z\"/><path d=\"m8 22 1-4\"/>","building-2":"<path d=\"M10 12h4\"/><path d=\"M10 8h4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\"/><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\"/>","bus":"<path d=\"M8 6v6\"/><path d=\"M15 6v6\"/><path d=\"M2 12h19.6\"/><path d=\"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/><path d=\"M9 18h5\"/><circle cx=\"16\" cy=\"18\" r=\"2\"/>","calendar-days":"<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M8 13h.01\"/><path d=\"M12 13h.01\"/><path d=\"M16 13h.01\"/><path d=\"M8 17h.01\"/><path d=\"M12 17h.01\"/><path d=\"M16 17h.01\"/>","car":"<path d=\"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2\"/><circle cx=\"7\" cy=\"17\" r=\"2\"/><path d=\"M9 17h6\"/><circle cx=\"17\" cy=\"17\" r=\"2\"/>","car-taxi-front":"<path d=\"M10 2h4\"/><path d=\"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8\"/><path d=\"M7 14h.01\"/><path d=\"M17 14h.01\"/><rect width=\"18\" height=\"8\" x=\"3\" y=\"10\" rx=\"2\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","cat":"<path d=\"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7s4.72.23 6.5 2.23A9 9 0 0 1 12 5\"/><path d=\"M8 14v.5\"/><path d=\"M16 14v.5\"/><path d=\"M11.25 16.25h1.5L12 17z\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","cigarette":"<path d=\"M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14\"/><path d=\"M18 8c0-2.5-2-2.5-2-5\"/><path d=\"M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M22 8c0-2.5-2-2.5-2-5\"/><path d=\"M7 12v4\"/>","circle-parking":"<path d=\"M9 12h4a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V16\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","clapperboard":"<path d=\"m12.296 3.464 3.02 3.956\"/><path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\"/><path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"m6.18 5.276 3.1 3.899\"/>","cloud":"<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9\"/>","coffee":"<path d=\"M10 2v2\"/><path d=\"M14 2v2\"/><path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\"/><path d=\"M6 2v2\"/>","coins":"<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\"/><path d=\"M15 6h1v4\"/><path d=\"m6.134 14.768.866-.5 2 3.464\"/><circle cx=\"16\" cy=\"8\" r=\"6\"/>","credit-card":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\"/><path d=\"M6 14h2\"/>","croissant":"<path d=\"M10.2 18H4.774a1.5 1.5 0 0 1-1.352-.97 11 11 0 0 1 .132-6.487\"/><path d=\"M18 10.2V4.774a1.5 1.5 0 0 0-.97-1.352 11 11 0 0 0-6.486.132\"/><path d=\"M18 5a4 3 0 0 1 4 3 2 2 0 0 1-2 2 10 10 0 0 0-5.139 1.42\"/><path d=\"M5 18a3 4 0 0 0 3 4 2 2 0 0 0 2-2 10 10 0 0 1 1.42-5.14\"/><path d=\"M8.709 2.554a10 10 0 0 0-6.155 6.155 1.5 1.5 0 0 0 .676 1.626l9.807 5.42a2 2 0 0 0 2.718-2.718l-5.42-9.807a1.5 1.5 0 0 0-1.626-.676\"/>","dog":"<path d=\"M11.25 16.25h1.5L12 17z\"/><path d=\"M16 14v.5\"/><path d=\"M4.42 11.247A13.2 13.2 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.7 11.7 0 0 0-.493-3.309\"/><path d=\"M8 14v.5\"/><path d=\"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.5 7.5 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5\"/>","droplet":"<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7\"/>","dumbbell":"<path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\"/><path d=\"m2.5 21.5 1.4-1.4\"/><path d=\"m20.1 3.9 1.4-1.4\"/><path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\"/><path d=\"m9.6 14.4 4.8-4.8\"/>","file-text":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","flame":"<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\"/>","footprints":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>","fuel":"<path d=\"M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5\"/><path d=\"M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16\"/><path d=\"M2 21h13\"/><path d=\"M3 9h11\"/>","gamepad-2":"<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/><line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/><line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/><line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/><path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\"/>","gem":"<path d=\"M10.5 3 8 9l4 13 4-13-2.5-6\"/><path d=\"M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z\"/><path d=\"M2 9h20\"/>","gift":"<path d=\"M12 7v14\"/><path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\"/><rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>","graduation-cap":"<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\"/><path d=\"M22 10v6\"/><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\"/>","hamburger":"<path d=\"M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25\"/><path d=\"M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2\"/><path d=\"M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2\"/><path d=\"m6.67 12 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\"/>","heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>","history":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","hospital":"<path d=\"M12 7v4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M14 9h-4\"/><path d=\"M18 11h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2\"/><path d=\"M18 21V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16\"/>","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","key-round":"<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","landmark":"<path d=\"M10 18v-7\"/><path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/>","laptop":"<path d=\"M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z\"/><path d=\"M20.054 15.987H3.946\"/>","layout-grid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","milk":"<path d=\"M8 2h8\"/><path d=\"M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2\"/><path d=\"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0\"/>","music":"<path d=\"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/><circle cx=\"6\" cy=\"19\" r=\"3\"/>","package":"<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><path d=\"m7.5 4.27 9 5.15\"/>","palette":"<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","party-popper":"<path d=\"M10 2.015a3 3 0 0 1 .836 3.216\"/><path d=\"M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2\"/><path d=\"M15 2h.01\"/><path d=\"M21 16h.01\"/><path d=\"M22 11.764a3 3 0 0 0-4.246.247\"/><path d=\"M22 7h.01\"/><path d=\"M3.828 15.828 8.13 20.13\"/><path d=\"m5.46 11.462 7.001 7\"/><path d=\"M6 3h.01\"/><path d=\"M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z\"/>","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","pill":"<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7\"/><path d=\"m8.5 8.5 7 7\"/>","pin":"<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>","pizza":"<path d=\"m12 14-1 1\"/><path d=\"m13.75 18.25-1.25 1.42\"/><path d=\"M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12\"/><path d=\"M18.8 9.3a1 1 0 0 0 2.1 7.7\"/><path d=\"M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z\"/>","plane":"<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2\"/>","plug":"<path d=\"M12 22v-5\"/><path d=\"M15 8V2\"/><path d=\"M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z\"/><path d=\"M9 8V2\"/>","receipt":"<path d=\"M12 17V7\"/><path d=\"M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8\"/><path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\"/>","repeat":"<path d=\"m17 2 4 4-4 4\"/><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/><path d=\"m7 22-4-4 4-4\"/><path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/>","salad":"<path d=\"M19.496 12a2.5 2.5 0 0 0 .399-2.214A2 2 0 0 0 20.32 6.5 2 2 0 0 0 19 3a2 2 0 0 0-1.5.68 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 12l4-4\"/><path d=\"M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z\"/><path d=\"M7 21h10\"/><path d=\"M9.85 6.907A3.5 3.5 0 0 0 5.05 12\"/>","scissors":"<circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M8.12 8.12 12 12\"/><path d=\"M20 4 8.12 15.88\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M14.8 14.8 20 20\"/>","settings":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","shirt":"<path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23\"/>","shopping-bag":"<path d=\"M16 10a4 4 0 0 1-8 0\"/><path d=\"M3.103 6.034h17.794\"/><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\"/>","shopping-basket":"<path d=\"m15 11-1 9\"/><path d=\"m19 11-4-7\"/><path d=\"M2 11h20\"/><path d=\"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4\"/><path d=\"M4.5 15.5h15\"/><path d=\"m5 11 4-7\"/><path d=\"m9 11 1 9\"/>","shopping-cart":"<path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\"/><path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\"/><circle cx=\"18\" cy=\"20\" r=\"2\"/><circle cx=\"8\" cy=\"20\" r=\"2\"/>","sliders-horizontal":"<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>","smartphone":"<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>","smile":"<path d=\"M15 10V9\"/><path d=\"M16.472 15a6 6 0 0 1-8.943 0\"/><path d=\"M9 10V9\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","sofa":"<path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\"/><path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/><path d=\"M4 18v2\"/><path d=\"M20 18v2\"/><path d=\"M12 4v9\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","spray-can":"<path d=\"m12 19 8-3\"/><path d=\"M14 6h-2\"/><path d=\"M18 8.172V5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.172\"/><path d=\"m20 11-8 3\"/><path d=\"M20 20a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-9a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3z\"/><path d=\"M4 10h.01\"/><path d=\"M4 2h.01\"/><path d=\"M4 6h.01\"/><path d=\"M8 4h.01\"/><path d=\"M8 8h.01\"/>","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\"/>","stethoscope":"<path d=\"M11 2v2\"/><path d=\"M5 2v2\"/><path d=\"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1\"/><path d=\"M8 15a6 6 0 0 0 12 0v-3\"/><circle cx=\"20\" cy=\"10\" r=\"2\"/>","target":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","tree-palm":"<path d=\"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4\"/><path d=\"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3\"/><path d=\"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35\"/><path d=\"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14\"/>","trending-up":"<path d=\"M16 7h6v6\"/><path d=\"m22 7-8.5 8.5-5-5L2 17\"/>","tv":"<path d=\"m17 2-5 5-5-5\"/><rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\"/>","user":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/><circle cx=\"12\" cy=\"7\" r=\"4\"/>","users":"<path d=\"M14 22v-1a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v1\"/><path d=\"M22 16v-1a3 3 0 0 0-3-3h-4\"/><circle cx=\"16\" cy=\"5\" r=\"3\"/><circle cx=\"8\" cy=\"11\" r=\"3\"/>","utensils":"<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\"/><path d=\"M7 2v20\"/><path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7\"/>","volleyball":"<path d=\"M11 7a16 16 20 0 1 10.98 4.362\"/><path d=\"M12 12a13 13 0 0 1-8.66 5\"/><path d=\"M16.83 13.634a16 16 0 0 1-9.267 7.328\"/><path d=\"M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10\"/><path d=\"M8.17 15.366a16 16 0 0 1-1.713-11.69\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>","wifi":"<path d=\"M12 20h.01\"/><path d=\"M2 8.82a15 15 0 0 1 20 0\"/><path d=\"M5 12.859a10 10 0 0 1 14 0\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/>","wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\"/>","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","tag":"<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","trophy":"<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\"/><path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\"/><path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\"/><path d=\"M4 22h16\"/><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\"/><path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\"/>","trending-down":"<path d=\"M16 17h6v-6\"/><path d=\"m22 17-8.5-8.5-5 5L2 7\"/>","store":"<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\"/><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\"/><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\"/>","piggy-bank":"<path d=\"M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z\"/><path d=\"M16 10h.01\"/><path d=\"M2 8v1a2 2 0 0 0 2 2h1\"/>","calendar-check":"<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"m9 15 2 2 4-4\"/>","chart-pie":"<path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\"/><path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\"/>","leaf":"<path d=\"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20\"/><path d=\"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13\"/>","camera":"<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>","send":"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\"/><path d=\"M20.7 3.3 9.34 14.66\"/>","git-compare":"<circle cx=\"18\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M13 6h3a2 2 0 0 1 2 2v7\"/><path d=\"M11 18H8a2 2 0 0 1-2-2V9\"/>","file-down":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M12 18v-6\"/><path d=\"m9 15 3 3 3-3\"/>","image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>"};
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
let unsubs=[],unsubTx=null,unsubAv=null,recurs=[],goals=[],subs=[],loans=[],cars=[],warr=[],bakimL=[],thL=[];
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
 {let h=null,j=null;try{h=localStorage.getItem('hid-'+u.uid);j=sessionStorage.getItem('join')}catch(e){}
  if(h&&(!j||j===h)){openHouse(h);getDoc(doc(fs,'users',u.uid)).then(s=>{if(started!==u.uid||!s.exists())return;const p=s.data();
    if(p.theme&&!TD){myTheme=p.theme;try{localStorage.setItem(themeKey(),JSON.stringify(myTheme))}catch(e){}applyTheme()}
    if(p.hid&&p.hid!==h&&p.hid!==hid)openHouse(p.hid)}).catch(()=>{});return}}
 try{const s=await getDoc(doc(fs,'users',u.uid));prof=s.exists()?s.data():{}}catch(e){}
 if(!prof.hid){try{const h=localStorage.getItem('hid-'+u.uid);if(h&&!navigator.onLine)prof.hid=h}catch(e){}}
 if(prof.theme){myTheme=prof.theme;try{localStorage.setItem(themeKey(),JSON.stringify(myTheme))}catch(e){}}applyTheme();
 let j=null;try{j=sessionStorage.getItem('join')}catch(e){}
 if(j&&j!==prof.hid){$('hCode').value=j;gate('gHouse');return}
 if(prof.hid)openHouse(prof.hid);else gate('gHouse');
}

/* ---------- iPhone klavyesi: form, klavyenin üstüne kadar kaydırılabilir ---------- */
if(window.visualViewport){const vv=visualViewport;let kb=0,q=0;const f=()=>{q=0;const h=vv.scale>1.05?0:Math.round(innerHeight-vv.height),n=h>120?h:0;if(n!==kb){kb=n;document.documentElement.style.setProperty('--kb',n+'px')}};vv.addEventListener('resize',()=>{if(!q)q=requestAnimationFrame(f)})}

/* ---------- kopan yerel veri tabanı ---------- */
let kopT=0;
function kopuk(e){const m=String(e?.message||e?.reason?.message||e?.reason||e||'');if(!/Indexed ?D(ata)?b(ase)? server lost|client has already been terminated|INTERNAL ASSERTION FAILED|database connection is closing/i.test(m)||kopT)return;
 try{if(Date.now()-(+sessionStorage.getItem('kop')||0)<6e4)return;sessionStorage.setItem('kop',Date.now())}catch(x){return}
 const git=()=>{if(document.querySelector('.sheetBg.on'))return;clearInterval(kopT);location.reload()};kopT=setInterval(git,1500);git();if(document.querySelector('.sheetBg.on'))toast('Bağlantı tazelenecek: formu kaydedin ya da kapatın')}
addEventListener('error',kopuk);addEventListener('unhandledrejection',kopuk);

/* ---------- defter aç / katıl ---------- */
const myName=()=>me.displayName||(me.email||'').split('@')[0];
function newId(){const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';let s='';crypto.getRandomValues(new Uint32Array(16)).forEach(x=>s+=a[x%a.length]);return s}
$('hCreate').onclick=async()=>{$('hErr').textContent='';const id=newId();
 try{await setDoc(doc(fs,'households',id),{name:'Defterdar',members:[me.uid],memberNames:{[me.uid]:myName()},limit:0,catLimits:{},created:serverTimestamp()});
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

function stopAll(){NET.pend={};TD=null;PN=null;PA=null;[...unsubs,unsubTx,unsubAv,unsubFa,unsubFut].forEach(f=>f&&f());unsubs=[];unsubTx=unsubAv=unsubFa=unsubFut=null;saU.forEach(f=>f&&f());saU=[];saA=saB=null;txMs=new Set();faTx=null;recurs=[];goals=[];subs=[];loans=[];cars=[];warr=[];bakimL=[];thL=[];thPay={};thAd={};thAt=0;yorL=[];dgL=[];bekL=[];kapL=[];arBirak();sozP={};sozIlk=false;sikDocs=[];carTx=[];carAt=0;nwL=null;nwAt=0;futTx=[];shop=[];shopDone=null;hid=null;house=null;tx=[];bills=[];accts=[];logs=[]}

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
 if(NET.wasPend&&!st.p&&st.k==='ok'&&!($('toast').classList.contains('on')&&!$('toastUndo').hidden))toast(NET.wasPend+' değişiklik eşitlendi ✓');NET.wasPend=st.k==='ok'?0:Math.max(NET.wasPend,st.p);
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
  if(!s.metadata?.fromCache&&!s.metadata?.hasPendingWrites)yetkiEsit(s.data());
  {const hj=JSON.stringify(s.data());if(hj===lastHJ)return;lastHJ=hj}
  house={id:s.id,...s.data()};$('gUpd').classList.toggle('on',!!(house.minSurum&&cmpV(SURUM,house.minSurum)<0));house.catLimits=house.catLimits||{};house.memberNames=house.memberNames||{};rebuildCats(house);applyTheme();$('brandSub').textContent=$('sideAd').textContent=aileAd();spSave({s:aileAd()});
  if(!limDirty&&!document.activeElement?.closest('#v-ayarlar'))renderLimits();renderSettings();render()},
  e=>{bootMark('house');stopAll();gate('gHouse');$('hErr').textContent='Bu deftere erişim izniniz yok.'}));
 subTx();
 unsubs.push(onSnapshot(col('push'),s=>{pushDocs={};s.docs.forEach(d=>pushDocs[d.id]=d.data());drawPush();pushSeen();pushSync()},()=>{}));
 unsubs.push(onSnapshot(col('presence'),s=>{pres={};s.docs.forEach(d=>pres[d.id]=d.data());if(view==='ayarlar')renderMembers()},()=>{}));presStart();
 const live=(c,f)=>unsubs.push(onSnapshot(col(c),{includeMetadataChanges:true},s=>{syncTrack(c,s);if(metaOnly(s))return;f(s.docs.map(d=>({id:d.id,...d.data()})));render()},()=>{}));
 live('loans',L=>{loans=L.filter(l=>l.name&&l.n>0&&l.amount>0);rebuildCats(house)});live('cars',L=>{cars=L.filter(c=>c.name);carAt=0;bkOnar()});live('bakim',L=>{bakimL=L.filter(x=>x.car&&x.date);rebuildCats(house);bkOnar()});live('warr',L=>warr=L.filter(x=>x.name&&x.until&&x.buy));live('taah',L=>thL=L.filter(x=>x.name&&x.until&&x.start&&x.amount>0));
 live('yorum',L=>{yorL=L.filter(x=>x.tx&&x.m);yoCiz()});live('degdi',L=>{dgL=L;dgTemiz();if($('dgSheet').classList.contains('on'))setTimeout(dgCiz)});live('bekle',L=>{bekL=L.filter(x=>x.name&&x.until)});live('kapsul',L=>{kapL=L.filter(x=>x.open&&x.at);if($('kpSheet').classList.contains('on'))kpCiz()});
 unsubs.push(onSnapshot(col('soz'),s=>sozAl(s.docs.map(d=>({id:d.id,...d.data()}))),()=>{}));
 unsubs.push(onSnapshot(col('sik'),s=>{sikDocs=s.docs.map(d=>({id:d.id,...d.data()}));if(view==='liste')renderSik()},()=>{}));
 unsubs.push(onSnapshot(col('list'),s=>{shop=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.name);renderShop()},()=>{}));
 subFut();
 unsubs.push(onSnapshot(col('goals'),{includeMetadataChanges:true},s=>{syncTrack('goals',s);bootMark('goals');if(metaOnly(s))return;goals=s.docs.map(d=>({id:d.id,...d.data()})).filter(g=>g.name).map(g=>({...g,saved:r2n(g.saved)}));render()},()=>bootMark('goals')));
 unsubs.push(onSnapshot(col('recur'),{includeMetadataChanges:true},s=>{syncTrack('recur',s);bootMark('recur');if(metaOnly(s))return;recurs=s.docs.map(d=>({id:d.id,...d.data()})).filter(r=>r.amount);render()},()=>bootMark('recur')));
 unsubs.push(onSnapshot(col('subs'),{includeMetadataChanges:true},s=>{syncTrack('subs',s);bootMark('subs');if(metaOnly(s))return;subs=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.name);render();subsSoon()},()=>bootMark('subs')));
 unsubs.push(onSnapshot(col('bills'),{includeMetadataChanges:true},s=>{syncTrack('bills',s);bootMark('bills');if(metaOnly(s))return;bills=s.docs.map(d=>({id:d.id,...d.data()})).filter(b=>b.name);render()},()=>bootMark('bills')));
 unsubs.push(onSnapshot(col('accounts'),{includeMetadataChanges:true},s=>{syncTrack('accounts',s);bootMark('accounts');if(metaOnly(s))return;accts=s.docs.map(d=>({id:d.id,...d.data()})).filter(a=>a.name).map(a=>a.type==='card'?{...a,debt:r2n(a.debt)}:{...a,balance:r2n(a.balance)}).sort((a,b)=>(a.order??9)-(b.order??9));render();if(avId)renderAccView()},()=>bootMark('accounts')));
 logLim=300;subLog();unsubs.push(()=>{unsubLog&&unsubLog();unsubLog=null});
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
 const nk0=today().slice(0,7),ms=[...new Set([...[...Array(7)].map((_,i)=>shift(month,i-5)),nk0,shift(nk0,-1),shift(nk0,-2)])];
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
function logIt(b,act,t,extra){pushTx(act,t);const l={at:Date.now(),by:me.uid,act:/geri alındı/.test(extra||'')?'geri':act,kind:t.kind,cat:t.cat||null,amount:t.inst?.total||t.amount,text:describe(t)+(extra||'')};LGT.set(l,t);b.set(doc(col('log')),l)}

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
// Önce hepsi okunur, sonra hepsi yazılır; yazısı ve genişliği değişmeyen kutuya hiç dokunulmaz (sayfa takılmasın)
const fitK=new WeakMap();let fitN=0;const fitA=y=>fitN+'|'+y.box.clientWidth+'|'+y.box.className+'|'+y.box.textContent;
function fitAll(){const Y=[],ek=(box,els)=>{if(!els.length||!box.clientWidth)return;const y={box,els};if(fitK.get(box)!==fitA(y))Y.push(y)};
 for(const [bs,ch] of FIT)for(const box of document.querySelectorAll(bs))ek(box,ch?[...box.querySelectorAll(':scope>'+ch)]:[box]);
 if(!Y.length)return;
 // Bütçe kartındaki gelir / gider / net aynı yazı boyunda kalsın (en küçüğe uyar)
 const trio=[...document.querySelectorAll('.trio .tile b')].filter(b=>b.clientWidth),uc=Y.some(y=>trio.includes(y.box));
 if(uc)trio.forEach(b=>{if(!Y.some(y=>y.box===b))Y.push({box:b,els:[b]})});
 Y.forEach(y=>y.els.forEach(e=>e.style.fontSize=''));
 const dolu=y=>y.box.scrollWidth>y.box.clientWidth+1;let D=Y.filter(dolu);
 D.forEach(y=>y.fs=y.els.map(e=>parseFloat(getComputedStyle(e).fontSize)));
 for(let k=0.94;k>=0.6&&D.length;k-=0.04){D.forEach(y=>y.els.forEach((e,n)=>e.style.fontSize=(y.fs[n]*k).toFixed(1)+'px'));D=D.filter(dolu)}
 if(uc){const m=Math.min(...trio.map(b=>parseFloat(getComputedStyle(b).fontSize)));trio.forEach(b=>b.style.fontSize=m+'px')}
 Y.map(y=>[y.box,fitA(y)]).forEach(([b,k])=>fitK.set(b,k))}
let fitRq=0;const fitSoon=()=>{if(!fitRq)fitRq=requestAnimationFrame(()=>{fitRq=0;fitAll()})},fitYeni=()=>{fitN++;fitSoon()};
new MutationObserver(L=>{if(L.some(m=>m.target.id!=='addBtn'))fitSoon()}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden']});
addEventListener('resize',fitYeni);document.fonts&&document.fonts.ready.then(fitYeni);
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
function toast(msg,undo){$('toastMsg').textContent=msg;const u=$('toastUndo');u.hidden=!undo;u.onclick=()=>{if(undo)undo();hideToast()};
 $('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(hideToast,5000)}
function hideToast(){$('toast').classList.remove('on')}
function fail(e){toast(e?.code==='permission-denied'?'Bu işlem için izniniz yok.':'Kaydedilemedi, tekrar deneyin')}
const commit=b=>b.commit().catch(fail);
// Karşılaştırmalı yazım: kayıt sunucuda hâlâ ekrandaki hâliyle duruyorsa yazar; öteki telefon az önce değiştirdiyse hiçbir şeye dokunmaz.
// İnternet yokken eskisi gibi telefonda sıraya girer.
function kBatch(){const ops=[];return{ops,set:(...a)=>{ops.push(['set',a])},update:(...a)=>{ops.push(['update',a])},delete:(...a)=>{ops.push(['delete',a])}}}
const kChk=t=>[doc(col('tx'),t.id),d=>r2n(d.amount)===r2n(t.amount)&&['kind','acc','to','date','upAt'].every(k=>(d[k]||0)===(t[k]||0))];
let kBusy=false;
async function kYaz(b,chk){const koy=w=>b.ops.forEach(([f,a])=>w[f](...a)),sira=()=>{const w=yBatch();koy(w);w.ops.lg=1;commit(w);return true};gunluk(b.ops);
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
const tamLira=n=>Math.round((+n||0)+1e-7);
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
 const cur=editing.rx?.[me.uid]||null,v=bt.dataset.rx===cur?null:bt.dataset.rx;const b=yBatch();b.update(doc(col('tx'),editing.id),new FieldPath('rx',me.uid),v);commit(b);
 editing={...editing,rx:{...(editing.rx||{}),[me.uid]:v}};drawRx(editing);if(navigator.vibrate)navigator.vibrate(8);toast(v?'Tepki gönderildi '+v:'Tepki kaldırıldı')});
function txRow(t,opt={}){
 const cid=t.kind==='xfer'?(t.tr?'tr':'xfer'):t.kind==='adj'?'adj':t.kind==='goal'?'goal':t.cat;const c=CAT[cid]||CAT.diger;const a=acc(t.acc);
 const title=t.kind==='goal'?(goals.find(x=>x.id===t.goal)?.name||t.note||'Birikim'):(t.note||c.n);const qty=(t.qty&&t.unit?' · '+t.qty+' × '+fmt(t.unit):'')+(t.inst?' · Taksit '+t.inst.i+'/'+t.inst.n:'')+(t.rec?' · düzenli':'')+(t.lno?' · Taksit '+t.lno+'/'+(loanOf(t)?.n||'?'):'')+(t.auto&&!t.man?' · otomatik':'')+(t.lt?' · '+NF2.format(t.lt)+' lt':'');
 const when=opt.full?dShort(t.date)+(t.at?' '+hm(t.at):''):(t.at?hm(t.at):dShort(t.date));
 let amt,cls='';
 if(opt.acc){const d=accDelta(t,opt.acc);amt=sfmt(d);cls=d>0?'in':d<0?'out':''}
 else if(t.kind==='in'){amt='+'+fmt(t.amount);cls='in'}else if(t.kind==='out'){amt='−'+fmt(t.amount);cls='out'}else amt=t.kind==='adj'?sfmt(a?accDelta(t,t.acc):t.amount):fmt(t.amount);
 return '<div class="swW"><button class="tapRow swR" data-tx="'+esc(t.id)+'">'+(t.sub&&subOf(t)?subCi(subOf(t)):cid==='fatura'&&t.kind==='out'?txCi(t):ci(cid))+'<span class="mid"><b>'+esc(title)+rxBadge(t)+yoB(t)+'</b><small>'+esc(c.n+qty)+'</small><small><span class="dot" style="background:'+pCol(t.by)+'"></span>'+esc(who(t.by))+' · '+esc(when)+(t._p?'<span class="pend" title="Gönderilmeyi bekliyor">⏳</span>':'')+'</small>'+(t.tags?.length||t.ph?'<small class="rTg">'+(t.tags?.length?gi('tag')+esc(t.tags.join(', ')):'')+(t.ph?(t.tags?.length?' · ':'')+gi('camera')+'Fiş':'')+'</small>':'')+'</span><span class="amt '+cls+'">'+esc(amt)+(a&&!opt.acc?'<small>'+esc(a.name)+'</small>':'')+'</span></button><button type="button" class="swAct" data-swedit="tx:'+esc(t.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}

// Karşılama: 04-12 Günaydın, 12-16 Tünaydın, 16-22 İyi akşamlar, 22-04 İyi geceler
function setGreet(){const d=new Date(),h=d.getHours(),g=h>=4&&h<12?'🌅 Günaydın':h>=12&&h<16?'☀️ Tünaydın':h>=16&&h<22?'🌇 İyi akşamlar':'🌙 İyi geceler';
 $('greet').textContent=g;$('greet2').textContent=g;$('meName2').textContent=me?first(myName()):'';
 $('todayLbl').textContent=d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})}
setInterval(setGreet,60000);
// Kuruş ve ₺ ayrı parçaya alınır: ana rakam daha rahat okunur
const MNY=/^([+−]?[\d.]+)(,\d\d)?(\u00A0₺)$/;
const paraSec='.big,.tile b,.accMini b,.elP b,.amt,.wkSum b,.plastic .val,.goalHero b,.abnE b,.abnSum b,.fcast b';
function moneyUp(){[$('v-'+view),...document.querySelectorAll('.sheetBg.on')].forEach(k=>k?.querySelectorAll(paraSec).forEach(el=>{const n=el.firstChild;if(!n||n.nodeType!==3)return;const m=MNY.exec(n.data);if(!m)return;
 const s=document.createElement('span');s.className='mny';s.append(m[1]);if(m[2]){const k=document.createElement('i');k.className='krs';k.textContent=m[2];s.append(k)}const t=document.createElement('i');t.className='tls';t.textContent=m[3];s.append(t);n.replaceWith(s)}))}
// Özet'te ilk 5 kategori; gerisi dokununca açılır
let allCat=false;function catFew(){const n=$('catBars').querySelectorAll('.b').length;$('catBars').classList.toggle('few',!allCat);$('catMore').hidden=n<=5;$('catMore').textContent=allCat?'Daha az göster':'Diğer '+(n-5)+' kategoriyi göster'}
$('catMore').onclick=()=>{allCat=!allCat;catFew()};
function deco(){actDraw(true);moneyUp();if(view!=='ozet')return;catFew();
 $('meter').style.setProperty('--pace',month===today().slice(0,7)&&num(house?.limit)?(new Date().getDate()/daysIn(month)*100).toFixed(1)+'%':'-10%');
 document.querySelectorAll('#accMinis .accMini').forEach(b=>{const a=acc(b.dataset.acc);if(a)b.dataset.sk=SKINS.some(x=>x.k===a.skin)?a.skin:(a.type==='card'?'mor':'yesil')})}
let rq=0;
function render(){if(!rq)rq=requestAnimationFrame(()=>{rq=0;renderNow();if(arAcik())arSoon();badgeSoon();subsSoon();kutCheck()})}
function renderNow(){
 {const [yy,mm]=month.split('-');H('monLbl','<b class="lg" style="font-weight:600">'+mLabel(month)+'</b><b class="sm" style="font-weight:600">'+MONTHS[+mm-1].slice(0,3)+' '+yy+'</b>')}
 if(!house||!me)return;
 setGreet();
 $('meName').textContent=first(myName());H('meAv',avInner(me.uid,myName()));$('meAv').classList.toggle('pic',['img','av'].includes(avOf(me.uid)?.t));$('meAv').style.background=pCol(me.uid);
 const mt=monthTx(),s=sums(mt),lim=num(house.limit),catLim=house.catLimits;
 const sortTx=h=>[...mt].filter(t=>h||t.kind!=='adj').sort((a,b)=>b.date.localeCompare(a.date)||(b.at||0)-(a.at||0));
 renderRec();
 if(view==='ozet'){
 $('hSpent').textContent=fmt(s.o);
 {const kz=kiyas(tx,month),pv=sums(kz.prev),cr=sums(kz.cur);const el=$('hCmp');if(pv.o){const ch=Math.round((cr.o-pv.o)/pv.o*100);el.textContent=(ch>0?'▲ %'+ch:ch<0?'▼ %'+(-ch):'Aynı')+(kz.kis?' geçen ayın ilk '+kz.d+' gününe göre':' geçen aya göre');el.style.color=ch>0?'var(--out)':'var(--good)'}else el.textContent=''}
 $('hInc').textContent=fmt(s.i);$('hNet').textContent=sfmt(s.i-s.o);
 {const N=accts.filter(a=>a.type!=='card'),e=r2n(N.reduce((x,a)=>x+(a.balance||0),0));$('elP').hidden=!N.length||month!==today().slice(0,7);$('elPB').textContent=fmt(e);$('elP').setAttribute('aria-label','Elinizdeki para, nakit ve banka hesaplarının toplamı: '+fmt(e)+'. Hesapları aç')}
 const nowKey=today().slice(0,7);
 $('heroLbl').textContent=mLabel(month)+' · bütçe limiti';$('heroBig').classList.toggle('yok',!lim);
 if(lim){const left=r2n(lim-s.o),pct=s.o/lim*100,yz='%'+Math.round(pct)+' kullanıldı';$('heroBig').textContent=fmt(lim);
  $('meterBar').style.width=Math.min(100,pct)+'%';$('meter').className='meter'+(pct>100?' over':pct>80?' warn':'');
  $('mLeft').textContent=left<0?'Limit '+fmt(-left)+' aşıldı':'Kalan '+fmt(left);
  if(month===nowKey&&left>0){const dl=daysIn(month)-new Date().getDate()+1;$('mRight').textContent='Günlük '+fmt(Math.floor(left/dl))+' · '+dl+' gün'}else $('mRight').textContent=yz}
 else{$('heroBig').textContent='Belirlenmedi';$('meterBar').style.width='0';$('meter').className='meter';$('mLeft').textContent='Aylık limitiniz henüz yok';H('mRight','<button type="button" id="limGit">Limit yaz</button>')}

 const fc=renderFcast(lim);renderBkRem();renderEk();renderPlaces();
 H('accMinis',accts.map(a=>{const av=avail(a);
  return '<button class="accMini" data-acc="'+esc(a.id)+'"><small>'+esc(a.name)+'</small><b>'+esc(fmt(a.type==='card'&&!a.limit?(a.debt||0):av))+'</b>'+(a.type==='card'?'<small>'+(a.limit?'kullanılabilir limit':'borç · limit girilmedi')+'</small><div class="track"><i style="width:'+(a.limit?Math.min(100,Math.max(0,(a.debt||0)/a.limit*100)):0)+'%;background:var(--acc)"></i></div>':'<small>bakiye</small>')+'</button>'}).join(''));

 const up=[...kalanFatura(),...bills.map(b=>({b,s:billState(b)}))].filter(x=>x.s.k!=='paid'&&x.s.d<=7).sort((a,b)=>a.s.d-b.s.d);
 const cd=cardDueRows();$('upcomingWrap').hidden=!up.length&&!cd;const ev=month===nowKey?evRows():'';H('upcoming',cd+up.map(x=>billRow(x.b,x.s)).join('')+subUpRows()+ev);if(subUpRows()||ev)$('upcomingWrap').hidden=false;

 const by={};mt.filter(t=>t.kind==='out').forEach(t=>by[catId(t.cat)]=r2n((by[catId(t.cat)]||0)+t.amount));
 const cats=[...CATS_OUT.filter(c=>by[c.id]||catLim[c.id]),...Object.keys(by).filter(k=>!CATS_OUT.some(c=>c.id===k)).map(k=>CAT[k])].sort((a,b)=>(by[b.id]||0)-(by[a.id]||0));
 drawDonut(cats.map(c=>({c:c.c,v:by[c.id]||0})),s.o,cats.filter(c=>by[c.id]).length);
 {const top=cats[0]&&by[cats[0].id]?cats[0]:null,nd=month===nowKey?new Date().getDate():daysIn(month),kz=kiyas(tx,month),po=sums(kz.prev).o,df=sums(kz.cur).o-po;
 H('catStat',top?'<div><small>En çok harcanan</small><b>'+esc(top.n)+'</b><em>%'+Math.round(by[top.id]/s.o*100)+' · '+esc(fmt(tamLira(by[top.id])))+'</em></div><div><small>Günlük ortalama</small><b>'+esc(fmt(tamLira(s.o/nd)))+'</b></div>'+(po?'<div><small>Geçen aydan fark</small><b>'+esc(sfmt(tamLira(df)))+'</b>'+(kz.kis?'<em>ilk '+kz.d+' gün</em>':'')+'</div>':''):'')}
 H('catBars',cats.length?cats.map(c=>{const v=by[c.id]||0,l=num(catLim[c.id]);const w=l?Math.min(100,v/l*100):(s.o?v/s.o*100:0);
  const pj=fc&&l?fc.cat[c.id]:0,risk=pj>l&&v<=l,ov=l&&v>l;
  return '<button type="button" class="b catR" data-catgo="'+esc(c.id)+'">'+ci(c.id)+'<span class="cx"><span class="lab"><span>'+esc(c.n)+'</span><span>'+esc(fmt(v))+'</span></span><span class="track'+(ov?' over':'')+'"><i style="width:'+w+'%;background:'+c.c+'"></i></span><small>'+(l?'<span>Limit '+esc(fmt(l))+'</span><span'+(ov?' class="bad"':'')+'>'+(ov?esc(fmt(v-l))+' aşıldı':'%'+Math.round(v/l*100)+' kullanıldı')+'</span>':'<span>Toplam giderde payı %'+(s.o?Math.round(v/s.o*100):0)+'</span>')+'</small>'+(risk?'<small class="fcw">⚠ Bu hızla ay sonunda ~'+esc(fmt(pj))+'</small>':'')+'</span></button>'}).join('')
  :'<p class="empty">Bu ay henüz harcama yok.</p>');

 const ms=[...Array(6)].map((_,i)=>shift(month,i-5));
 const ts=ms.map(k=>sums(tx.filter(t=>t.month===k)));
 const mx=Math.max(1,...ts.map(x=>Math.max(x.i,x.o)));
 renderWeek();
 if(trM!==month){trM=month;trSel=month}if(!ms.includes(trSel))trSel=month;
 {const x=ts[ms.indexOf(trSel)];H('trInfo','<b class="trT">'+esc(mLabel(trSel))+'</b><div class="wkSum"><div><small><i style="background:var(--good)"></i>Gelir</small><b>'+esc(fmt(tamLira(x.i)))+'</b></div><div><small><i style="background:var(--out)"></i>Gider</small><b>'+esc(fmt(tamLira(x.o)))+'</b></div><div><small>Net</small><b>'+esc(sfmt(tamLira(x.i-x.o)))+'</b></div></div>')}
 H('trend',axes(mx)+ms.map((k,i)=>'<button type="button" data-tm="'+k+'" class="c'+(k===trSel?' cur':'')+'" aria-label="'+esc(mLabel(k)+': gelir '+fmt(ts[i].i)+', gider '+fmt(ts[i].o))+'"><span class="pair"><i class="g" style="height:'+(ts[i].i/mx*100)+'%"></i><i class="r" style="height:'+(ts[i].o/mx*100)+'%"></i></span><small>'+MONTHS[+k.split('-')[1]-1].slice(0,3)+'</small></button>').join(''));

 const bw={};mt.filter(t=>t.kind==='out').forEach(t=>bw[t.by||'?']=(bw[t.by||'?']||0)+t.amount);
 const ws=Object.entries(bw).sort((a,b)=>b[1]-a[1]);
 H('whoBars',ws.length?'<div class="split">'+ws.map(([id,v])=>'<i style="flex:'+v+';background:'+pCol(id)+'"></i>').join('')+'</div>'+ws.map(([id,v])=>'<div class="whoR">'+avHtml(id,'sm')+'<span class="mid"><b>'+esc(who(id))+'</b><small>'+mt.filter(t=>t.kind==='out'&&(t.by||'?')===id).length+' kayıt</small></span><span class="amt">'+esc(fmt(v))+'<small>%'+Math.round(v/s.o*100)+'</small></span></div>').join(''):'<p class="empty">Bu ay henüz harcama yok.</p>');

 const sorted=sortTx();
 H('recent',sorted.length?sorted.slice(0,6).map(t=>txRow(t,{full:true})).join(''):'<p class="empty">Kayıt eklemek için aşağıdaki + düğmesine dokunun.</p>');
 }
 // Yalnızca açık olan ekran çizilir; diğerleri o ekrana geçildiğinde çizilir (iPhone'da daha akıcı)
 if(view==='hareketler'){if(listMode==='log')renderLog();else renderList(sortTx(1))}
 else if(view==='faturalar'){renderBills();renderSubs();renderSa();renderFa();renderEv()}
 else if(view==='hesaplar'){renderAccounts();renderNw();renderDebt();renderLoans();renderGoals()}
 else if(view==='liste'){renderShop();renderBek()}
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
const isFixed=t=>!!(t.bill||t.sub||t.rec||t.inst||t.loan||t.bk||t.cat==='kredi'||t.cat==='fatura'||t.cat==='abonelik');
function forecast(){const nk=today().slice(0,7);if(month!==nk)return null;
 const d=new Date().getDate(),rest=daysIn(nk)-d;
 const out=monthTx().filter(t=>t.kind==='out'),pm=shift(nk,-1),pdim=daysIn(pm);
 const pout=tx.filter(t=>t.month===pm&&t.kind==='out'&&!isFixed(t));
 const w=Math.min(1,d/10),pace=(v,pv)=>pout.length?w*(v/d)+(1-w)*(pv/pdim):v/d;
 const up={},upL={fatura:0,abonelik:0,duzenli:0,kredi:0,vergi:0};let upTot=0;const U=(cat,v,k)=>{if(v>0){up[cat]=(up[cat]||0)+v;upTot+=v;upL[k]+=v}};
 bills.forEach(b=>{if(!(b.paid&&b.paid[nk]))U('fatura',b.amount||0,'fatura')});kalanFatura().forEach(x=>U('fatura',x.b.amount||0,'fatura'));
 subs.forEach(s=>{if(s.active===false||s.paid?.[nk]||(s.since||'')>nk||subDue(s,nk)==null)return;U('abonelik',s.amount,'abonelik')});
 recurs.forEach(r=>{if(r.kind!=='out'||r.active===false||r.done?.[nk]||(r.since||'')>nk)return;U(r.cat,r.amount,'duzenli')});
 loans.forEach(l=>{if(l.paid?.[nk]||(l.since||'')>nk||!loanInfo(l).left)return;U('kredi',l.amount,'kredi')});U(bkCat('vergi'),vgKalan(nk),'vergi');
 const sum=l=>l.reduce((a,t)=>a+t.amount,0);
 const spent=sum(out),daily=pace(sum(out.filter(t=>!isFixed(t))),sum(pout)),varRest=daily*rest;
 const cat={};[...new Set([...CATS_OUT.map(c=>c.id),...out.map(t=>catId(t.cat)),...Object.keys(up)])].map(id=>({id})).forEach(c=>{const co=out.filter(t=>catId(t.cat)===c.id);cat[c.id]=Math.round(sum(co)+pace(sum(co.filter(t=>!isFixed(t))),sum(pout.filter(t=>catId(t.cat)===c.id)))*rest+(up[c.id]||0))});
 return{total:Math.round(spent+varRest+upTot),spent,daily,rest,varRest:Math.round(varRest),upL,cat}}
function renderFcast(lim){const f=forecast(),el=$('fcast');if(!f||(!f.spent&&!f.total)){el.hidden=true;return f}
 const over=lim&&f.total>lim,diff=lim?tamLira(Math.abs(lim-f.total)):0;el.hidden=false;el.className='fcast'+(over?' over':'');
 H('fcast','<span><small>'+gi('trending-up')+' Ay sonu tahmini</small><b>'+esc(fmt(f.total))+'</b></span><em>'+(lim?(over?'⚠ Limiti '+esc(fmt(diff))+' aşabilir':'✓ Limitin '+esc(fmt(diff))+' altında'):'Ayrıntı')+' ›</em>');return f}
$('mRight').onclick=e=>{if(e.target.closest('#limGit'))arYer('ayarlar','genel','#limTotal')};
$('fcast').onclick=()=>{const f=forecast();if(!f)return;const lim=num(house?.limit),cl=house?.catLimits||{};
 const r=(a,b,c)=>'<div class="r'+(c?' '+c:'')+'"><span>'+a+'</span><b>'+b+'</b></div>';
 let h='<div class="stmt fcB">'+r('Şu ana kadar harcanan',esc(fmt(f.spent)))+
  (f.upL.fatura?r('Ödenmemiş faturalar','+ '+esc(fmt(f.upL.fatura))):'')+(f.upL.abonelik?r('Bekleyen abonelikler','+ '+esc(fmt(f.upL.abonelik))):'')+(f.upL.kredi?r('Bekleyen kredi taksitleri','+ '+esc(fmt(f.upL.kredi))):'')+(f.upL.vergi?r('Ödenmemiş araç vergisi','+ '+esc(fmt(f.upL.vergi))):'')+(f.upL.duzenli?r('Bekleyen düzenli giderler','+ '+esc(fmt(f.upL.duzenli))):'')+
  r('Günlük ort. '+esc(fmt(tamLira(f.daily)))+' × kalan '+f.rest+' gün','+ '+esc(fmt(f.varRest)))+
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
 $('dbDebt').textContent=fmt(tamLira(debt));$('dbInst').textContent=fmt(tamLira(instLeft));$('dbEnd').textContent=last?mShort(last):'Taksit yok';
 H('dbCards',cards.map(a=>{const s=stmtInfo(a);const sub=a.cut?'Hesap kesim her ayın '+a.cut+"'i"+(a.due?' · son ödeme '+a.due+"'i":''):'Kesim ve son ödeme günü girilmemiş';
  const st=s&&s.left>0&&s.dLeft!=null?'<small class="dbSt '+(s.dLeft<0?'late':s.dLeft<=5?'soon':'')+'">Ekstre '+esc(fmt(s.left))+' · '+(s.dLeft<0?(-s.dLeft)+' gün gecikti':s.dLeft?'son gün '+esc(dTxt(s.due))+' ('+s.dLeft+' gün)':'son gün bugün')+'</small>':s&&s.st>0?'<small class="dbSt ok">Son ekstre ödendi</small>':'';
  return '<div class="row">'+tile('💳','var(--acc)')+'<span class="mid"><b>'+esc(a.name)+'</b><small>'+esc(sub)+'</small>'+st+'</span><span class="amt">'+esc(fmt(Math.max(0,a.debt||0)))+'<small>borç</small></span></div>'}).join('')||'<p class="empty">Kredi kartı eklenmemiş.</p>');
 H('dbList',list.length?list.map(g=>{const a=acc(g.acc),pct=Math.round(g.doneN/g.n*100);
  return '<div class="row">'+ci(g.cat)+'<span class="mid"><b>'+esc(g.note||CAT[g.cat]?.n||'Taksit')+'</b><small>'+g.doneN+'/'+g.n+' taksit · ayda '+esc(fmt(g.per))+(a?' · '+esc(a.name):'')+'</small><small>Son taksit: '+esc(mShort(g.last))+"</small><div class=\"track\"><i style=\"width:"+pct+'%;background:var(--acc)"></i></div></span><span class="amt">'+esc(fmt(tamLira(g.left)))+'<small>kalan</small></span></div>'}).join(''):'<p class="empty">Devam eden taksitli alışveriş yok.</p>');
 const ms=Object.keys(byM).sort().slice(0,12),mx=Math.max(1,...ms.map(m=>byM[m]));
 $('dbMonW').hidden=!ms.length;
 if(ms.length){let txt='Yeni taksitli alışveriş yapılmazsa karta yansıyacak taksit tutarı '+mShort(ms[0])+' ayında '+fmt(tamLira(byM[ms[0]]));
  const drop=ms.find((m,i)=>i&&byM[m]<byM[ms[i-1]]-0.5);if(drop)txt+=', '+mShort(drop)+' ayında '+fmt(tamLira(byM[drop]))+' olur';
  txt+='. '+mShort(shift(ms[ms.length-1],1))+' ayından itibaren taksit kalmıyor.';
  H('dbMon','<p class="dbTxt">'+esc(txt)+'</p>'+ms.map(m=>'<div class="b"><div class="lab"><span>'+esc(mShort(m))+'</span><span>'+esc(fmt(tamLira(byM[m])))+'</span></div><div class="track"><i style="width:'+(byM[m]/mx*100)+'%;background:var(--acc)"></i></div></div>').join(''))}}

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
  Notification.permission==='denied'?'Bildirim izni kapalı. iPhone Ayarlar › Bildirimler › Defterdar bölümünden açabilirsiniz (eski simgede adı Aile Bütçesi).':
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
const PUSH_KINDS=[['tx','Yeni, düzenlenen ve silinen kayıtlar'],['bill','Fatura ödemeleri'],['list','Alışveriş listesine eklenenler'],['rx','Kayıtlarınıza gelen emoji tepkileri'],['yo','Kayıtlara yazılan yorumlar'],['soz','Birlikte söz ve zaman kapsülü'],['hat','Zamanlı hatırlatmalar (aşağıdaki kurallar)']];
const pushOK=()=>!!PUSH_URL&&!window.FBDEMO&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let pushDocs={};
const myPush=()=>pushDocs[me?.uid]||null;
function drawPush(){const w=$('pushW');if(!w)return;const mp=myPush(),on=!!(mp&&mp.sub)&&Notification?.permission==='granted';
 $('pushTg').checked=on;$('pushTg').disabled=!pushOK();
 $('pushNote').textContent=!PUSH_URL?'Bildirim sunucusu henüz kurulmadı.':window.FBDEMO?'Demoda bildirim gönderilmez; gerçek uygulamada eşinizin işlemleri telefonunuza bildirim olarak gelir.':!pushOK()?'Bildirimler, uygulama ana ekrana eklenip oradan açıldığında çalışır (iOS 16.4 ve sonrası).':
  Notification.permission==='denied'?'Bildirim izni kapalı. iPhone Ayarlar › Bildirimler › Defterdar bölümünden açabilirsiniz (eski simgede adı Aile Bütçesi).':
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
  if(x.ok)say('Sunucu bildirimi Apple’a iletti ✓ (kod '+x.status+'). Birkaç saniye içinde gelmediyse iPhone Ayarlar › Bildirimler › Defterdar (eski simgede Aile Bütçesi) bölümünde izinleri ve Odak/Rahatsız Etme modunu kontrol edin.');
  else say('Apple bildirimi kabul etmedi (kod '+x.status+(x.reason?', '+x.reason:'')+'). Bildirimleri kapatıp yeniden açın, sonra tekrar deneyin.')}
 catch(err){say('Deneme yapılamadı: '+(err?.message||err))}}
// Zamanlı hatırlatma kuralları: push/_kurallar belgesinde, iki kullanıcı için ortak; sunucu her saat başı okur
const HAT_DEF={on:true,hour:10,bill:1,card:2,sub:true,budget:true,weekly:0};
const hatR=()=>({...HAT_DEF,...(pushDocs._kurallar||{})});
function drawHat(show){const w=$('hatW');if(!w)return;w.hidden=!(show||window.FBDEMO);if(w.hidden)return;const r=hatR();
 if(!$('hHour').options.length)H('hHour',Array.from({length:16},(_,i)=>i+7).map(h=>'<option value="'+h+'">'+String(h).padStart(2,'0')+':00</option>').join(''));
 const sv=(id,v)=>{const e=$(id);if(document.activeElement!==e)e.value=String(v)};sv('hHour',r.hour);sv('hBill',r.bill);sv('hCard',r.card);sv('hWeek',r.weekly);$('hSub').checked=!!r.sub;$('hBud').checked=!!r.budget}
function hatSave(k,v){{const A={on:'Hatırlatmalar',hour:'Gönderim saati',bill:'Fatura hatırlatması',card:'Kart son ödeme hatırlatması',sub:'Abonelik hatırlatması',budget:'Bütçe uyarısı',weekly:'Haftalık özet'},g=x=>x===true?'Açık':x===false?'Kapalı':k==='hour'?pad(x)+':00':k==='weekly'?({0:'Pazar',1:'Pazartesi'}[x]||String(x)):x+' gün kala',b=yBatch();lgAyar(b,A[k]||'Hatırlatma',[{a:A[k]||k,e:g(hatR()[k]),y:g(v)}]);commit(b)}setDoc(doc(col('push'),'_kurallar'),{[k]:v,by:me.uid,at:Date.now()},{merge:true}).then(()=>toast('Hatırlatma ayarı kaydedildi')).catch(()=>toast('Kaydedilemedi, tekrar deneyin'))}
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
 const hi=['Aylık ortalama gider <b>'+esc(fmt(tamLira(ort)))+'</b>',
  oi.length?'En çok harcanan ay <b>'+esc(MONTHS[oi[0]]+' · '+fmt(tamLira(S[oi[0]].o)))+'</b>':'',
  oi.length>1?'En az harcanan ay <b>'+esc(MONTHS[oi[oi.length-1]]+' · '+fmt(tamLira(S[oi[oi.length-1]].o)))+'</b>':'',
  ti?(ti>=to?'Gelirden artan pay <b>%'+Math.round((ti-to)/ti*100)+'</b>':'Giderler geliri <b>'+esc(fmt(tamLira(to-ti)))+'</b> aştı'):''].filter(Boolean);
 let h='<div class="abnSum"><div><small>Gelir</small><b style="color:var(--good)">'+esc(fmt(tamLira(ti)))+'</b></div><div><small>Gider</small><b style="color:var(--out)">'+esc(fmt(tamLira(to)))+'</b></div><div><small>Net</small><b>'+esc(sfmt(tamLira(ti-to)))+'</b></div></div>';
 h+='<div class="yrHi">'+hi.map(x=>'<span>'+x+'</span>').join('')+'</div>';
 h+='<div class="card pad"><div class="faHd">Aylara göre gelir ve gider</div><div class="trend y12">'+axes(mx)+ms.map((k,i)=>'<button type="button" class="c'+(k===nk?' cur':'')+'" data-ym="'+k+'"'+(k>nk?' disabled':'')+'><span class="pair"><i class="g" style="height:'+(S[i].i/mx*100)+'%"></i><i class="r" style="height:'+(S[i].o/mx*100)+'%"></i></span><small>'+MONTHS[i].slice(0,3)+'</small></button>').join('')+'</div>'+
  '<div class="key"><span><i style="background:var(--good)"></i>Gelir</span><span><i style="background:var(--out)"></i>Gider</span></div></div>';
 h+='<div class="card"><div class="faScroll"><table class="faT yrT"><tr><th>Ay</th><th>Gelir</th><th>Gider</th><th>Net</th></tr>'+act.map(i=>'<tr data-ym="'+ms[i]+'"><td>'+MONTHS[i]+'</td><td>'+esc(fmt(tamLira(S[i].i)))+'</td><td>'+esc(fmt(tamLira(S[i].o)))+'</td><td class="'+(S[i].i-S[i].o<0?'neg':'pos')+'">'+esc(sfmt(tamLira(S[i].i-S[i].o)))+'</td></tr>').join('')+
  '<tr class="tot"><td>Toplam</td><td>'+esc(fmt(tamLira(ti)))+'</td><td>'+esc(fmt(tamLira(to)))+'</td><td>'+esc(sfmt(tamLira(ti-to)))+'</td></tr></table></div></div>';
 if(cats.length)h+='<div class="faHd" style="margin:16px 4px 8px">Kategorilere göre yıllık gider</div><div class="card">'+cats.map(([c,v])=>'<div class="row">'+ci(c)+'<span class="mid"><b>'+esc(CAT[c]?.n||'Diğer')+'</b><small>%'+Math.round(v/to*100)+' · aylık ort. '+esc(fmt(tamLira(v/n)))+'</small></span><span class="amt">'+esc(fmt(tamLira(v)))+'</span></div>').join('')+'</div>';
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
 $('shopCnt').textContent=shop.length?open.length+' alınacak'+(got.length?' · '+got.length+' sepette':''):'';
 {const n=$('navShop');n.hidden=!open.length;n.textContent=open.length>99?'99+':open.length}
 if(view!=='liste')return;renderSik();
 shopCiz(open,got)}
$('shopForm').onsubmit=e=>{e.preventDefault();const v=$('shopIn').value.trim();if(!v){toast('Alınacak ürünü yazın');$('shopIn').focus();return}
 const b=yBatch();{const ns=v.split(/[,\n]+/).map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,20).filter((n,i,a)=>a.findIndex(x=>sikKey(x)===sikKey(n))===i);{const var1=ns.filter(n=>shop.some(x=>!x.done&&sikKey(x.name)===sikKey(n)));var1.forEach(n=>ns.splice(ns.indexOf(n),1));if(var1.length)toast(var1.join(', ')+' zaten listede');if(!ns.length){$('shopIn').value='';return}}
  ns.forEach(n=>b.set(doc(col('list')),{name:n,done:false,by:me.uid,at:Date.now()}));sikAdd(b,ns);commit(b);
  if(ns.length)notifyPartner('list',{t:(first(pName(me.uid))||'Eşiniz')+' alışveriş listesine ekledi',b:ns.join(', ')},'list')}$('shopIn').value='';$('shopIn').focus()};
$('shopFin').onclick=()=>{const got=shop.filter(x=>x.done);if(!got.length)return;shopDone=got.map(x=>x.id);
 openTx(null,{kind:'out',cat:'market',shop:true,note:got.map(x=>x.name).join(', ').slice(0,80)})};

/* ---------- birikim hedefleri ---------- */
function goalCalc(g){const left=Math.max(0,(g.target||0)-(g.saved||0));let per=null,ml=null;
 if(g.by&&left>0){const [y,m]=g.by.split('-').map(Number);const n=new Date();ml=(y-n.getFullYear())*12+(m-1-n.getMonth())+1;per=ml>0?Math.ceil(left/ml):null}
 return{left:r2n(left),per,ml,pct:g.target?Math.min(100,Math.round((g.saved||0)/g.target*100)):0}}
function renderGoals(){
 {const sv=goals.reduce((a,g)=>a+(g.saved||0),0),tg=goals.reduce((a,g)=>a+(g.target||0),0),pc=tg?Math.min(100,Math.round(sv/tg*100)):0;
  $('gSaved').textContent=fmt(sv);$('gBar').style.width=pc+'%';$('gPct').textContent=goals.length?'%'+pc+' tamamlandı · '+goals.length+' hedef':'Henüz hedef yok';$('gTgt').textContent=tg?'Hedef '+fmt(tg):''}
 H('goalList',goals.length?goals.map(g=>{const c=goalCalc(g);
  return '<div class="swW"><div class="goal swR">'+tile(g.em||'🎯','var(--good)')+'<button class="billMid" data-gedit="'+esc(g.id)+'"><span class="mid"><b>'+esc(g.name)+'</b><small>'+esc(fmt(g.saved||0))+' / '+esc(fmt(g.target||0))+' · %'+c.pct+'</small>'+
   '<small>'+(c.left<=0?'Hedefe ulaşıldı 🎉':c.ml!=null&&c.ml<=0?'Hedef ayı geçti · kalan '+esc(fmt(c.left)):c.per?'Ayda '+esc(fmt(c.per))+' biriktirmelisiniz ('+esc(c.ml)+' ay)':'Kalan '+esc(fmt(c.left)))+'</small><div class="track"><i style="width:'+c.pct+'%;background:var(--good)"></i></div>'+'</span></button>'+
   '<span class="gb"><button class="payBtn" data-gmove="'+esc(g.id)+'">Para ekle</button></span>'+(g.sozI&&!g.soz?'<button type="button" class="payBtn alt sozA'+(sozEs(g.id)?' geldi':'')+'" data-soz="'+esc(g.id)+'">'+gi('heart-handshake')+(sozEs(g.id)?esc(nm1(esId()))+' bekliyor, katılın':'Birlikte basılı tutup başlatın')+'</button>':'')+(g.soz?'<small class="sozR">'+gi('heart-handshake')+'İkimizin sözü, '+esc(dTr(dKey(new Date(g.soz.at))))+'</small>':'')+'</div><button type="button" class="swAct" data-swedit="goal:'+esc(g.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}).join(''):'<p class="empty">Tatil, araba, acil durum fonu gibi hedefler ekleyin.</p>')}
let editGoal=null,gEm='🎯';
const GEMS=['🎯','🏖️','✈️','🚗','🏠','💍','🎓','👶','💻','📱','🛋️','🩺','🛟','🎁','🎉','💰'];
function drawGoalForm(){H('gPrev',tile(gEm,'var(--good)'));
 H('gEm',GEMS.map(x=>'<button type="button" data-gem="'+x+'" class="'+(x===gEm?'on':'')+'" aria-label="'+x+'">'+(ge(x)||x)+'</button>').join(''))}
function openGoal(g){editGoal=g||null;$('goalTitle').textContent=g?'Hedefi düzenle':'Yeni birikim hedefi';$('gDel').hidden=!g;
 $('gName').value=g?.name||'';$('gTarget').value=g?.target||'';$('gDate').value=g?.by||'';gEm=g?.em||'🎯';$('gSozW').hidden=!!g?.soz||!esId();$('gSoz').checked=g?!!g.sozI:!!esId();drawGoalForm();openSheet('goalSheet')}
$('addGoal').onclick=()=>openGoal();
$('gEm').onclick=e=>{const b=e.target.closest('[data-gem]');if(b){gEm=b.dataset.gem;drawGoalForm()}};
$('goalForm').onsubmit=e=>{e.preventDefault();const name=$('gName').value.trim().slice(0,30),target=num($('gTarget').value);if(!name||!target){toast(!name?'Hedefe bir ad verin':'Hedef tutarı girin');return}
 const f={name,target,em:gEm,by:$('gDate').value||null};if(!$('gSozW').hidden)f.sozI=$('gSoz').checked||null;const b=yBatch(),yeni=editGoal?null:doc(col('goals')),sid=f.sozI&&!editGoal?.sozI?(editGoal?.id||yeni.id):null;
 if(editGoal)b.update(doc(col('goals'),editGoal.id),f);else b.set(yeni,{...f,saved:0,at:Date.now(),by_user:me.uid});if(sid)setTimeout(()=>{const g=goals.find(x=>x.id===sid);if(g&&!g.soz&&!document.querySelector('.sheetBg.on'))openSoz(g)},900);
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
 const b=yBatch();b.set(doc(col('tx')),t);applyEff(b,null,t);b.update(doc(col('goals'),g.id),{saved:increment(gmDir*amount)});logIt(b,'add',t);commit(b);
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
 const b=yBatch();b.delete(doc(col('accounts'),editAcc.id));commit(b);delArm=false;$('acDel').textContent='Hesabı kaldır';closeSheets();toast('Hesap kaldırıldı')};

/* kart borcu ödeme */
let xfTo=null,xfFrom=null;
function payGrid(el,sel,filterFn){const list=accts.filter(filterFn||(()=>true));
 setH($(el),list.length?list.map(a=>'<button type="button" data-p="'+esc(a.id)+'" class="'+(a.id===sel?'on':'')+'"><i class="pgC sk-'+(SKINS.some(x=>x.k===a.skin)?a.skin:a.type==='card'?'mor':'yesil')+'" aria-hidden="true"></i><span><b>'+esc(a.name)+'</b><small>'+(a.type==='card'?(a.limit?'Limit '+esc(fmt(tamLira(avail(a)))):'Borç '+esc(fmt(tamLira(a.debt||0)))):'Bakiye '+esc(fmt(tamLira(a.balance||0))))+'</small></span></button>').join(''):'<p class="note" style="grid-column:1/-1;margin:0">Önce Hesaplar\'dan bir hesap ekleyin.</p>')}
function openXfer(a){xfTo=a.id;const cash=accts.filter(x=>x.type!=='card');xfFrom=cash[0]?.id||null;$('xfTitle').textContent=a.name+' borcu öde';$('xfAmt').value=a.debt>0?a.debt:'';
 payGrid('xfFrom',xfFrom,x=>x.type!=='card');openSheet('xferSheet')}
$('xfFrom').onclick=e=>{const b=e.target.closest('[data-p]');if(b){xfFrom=b.dataset.p;payGrid('xfFrom',xfFrom,x=>x.type!=='card')}};
$('xferForm').onsubmit=e=>{e.preventDefault();const amount=num($('xfAmt').value);if(!amount||!xfFrom||!xfTo)return;
 const t={kind:'xfer',amount,acc:xfFrom,to:xfTo,accs:[xfFrom,xfTo],cat:'xfer',date:today(),month:today().slice(0,7),note:'Kart borcu ödemesi',by:me.uid,at:Date.now()};
 if(ikizTx($('xferForm'),t))return;
 const b=yBatch();b.set(doc(col('tx')),t);applyEff(b,null,t);logIt(b,'add',t);commit(b);
 $('xferSheet').classList.remove('on');toast('Kart ödemesi kaydedildi: '+fmt(amount)+(acc(t.acc)?' · '+acc(t.acc).name+' bakiyesi '+fmt(acc(t.acc).balance||0):''))};

/* ---------- ayarlar ---------- */
const admins=()=>Array.isArray(house?.admins)&&house.admins.length?house.admins:(house?.members||[]).slice(0,1);
const isAdmin=()=>!!(me&&admins().includes(me.uid));
const YETKI='Bu ayar, eşinizin telefonunda uygulama bir kez açılınca sizde de açılır';let yetK='';
function yetkiEsit(d){const m=d.members||[],a=Array.isArray(d.admins)&&d.admins.length?d.admins:m.slice(0,1),k=hid+m.join();
 if(!me||!a.includes(me.uid)||m.every(x=>a.includes(x))||yetK===k)return;yetK=k;updateDoc(hRef(),{admins:arrayUnion(...a,...m)}).catch(()=>{yetK=''})}
/* taslak: ayar değişiklikleri "Kaydet"e basılana kadar burada bekler */
let D=null,limDirty=false;
const dCats=()=>D?.cats||ALLCATS,dTheme=()=>TD||myTheme||house?.theme||{};
function touch(){if(!D)D={cats:JSON.parse(JSON.stringify(ALLCATS))};updBar()}
function updBar(){const dirty=!!TD||PN!==null||PA!==null||(isAdmin()&&(!!D||limDirty));$('admSave').disabled=!dirty;$('admUndo').hidden=!dirty;$('saveBar').classList.toggle('dirty',dirty);
 $('saveTxt').textContent='Kaydedilmemiş değişiklikler var';$('saveBar').hidden=!dirty}
$('v-ayarlar').addEventListener('input',e=>{if(e.target.id==='pfNameE'){PN=e.target.value;$('pfName').textContent=PN||'—';H('pfAv',avInner(me.uid,PN));updBar();return}if(e.target.closest('#adm-genel')&&e.target.matches('input')&&e.target.id!=='kEmC'){limDirty=true;updBar()}});
$('admUndo').onclick=()=>{D=null;TD=null;PN=null;PA=null;limDirty=false;applyTheme();renderLimits();renderSettings();updBar();toast('Değişiklikler geri alındı')};
$('admSave').onclick=()=>{
 if(TD){myTheme=TD;TD=null;try{localStorage.setItem(themeKey(),JSON.stringify(myTheme))}catch(e){}setDoc(doc(fs,'users',me.uid),{theme:myTheme},{merge:true}).catch(fail)}
 if(PA!==null){const v=PA.t==='none'?null:PA;PA=null;house.memberAv={...(house.memberAv||{}),[me.uid]:v};updateDoc(hRef(),new FieldPath('memberAv',me.uid),v).catch(fail)}
 if(PN!==null){const n=PN.trim().replace(/\s+/g,' ').slice(0,40);PN=null;
  if(n&&n!==myName()){{const b=yBatch();lgAyar(b,'Profil adı',[{a:'Ad soyad',e:myName(),y:n}]);commit(b)}me.displayName=n;house.memberNames[me.uid]=n;try{updateProfile(auth.currentUser,{displayName:n}).catch(()=>{})}catch(e){}
   setDoc(doc(fs,'users',me.uid),{name:n},{merge:true}).catch(fail);updateDoc(hRef(),new FieldPath('memberNames',me.uid),n).catch(fail)}}
 if(!isAdmin()||(!D&&!limDirty)){applyTheme();render();renderSettings();updBar();toast('Kaydedildi');return}
 const up={},evE=lgEv();
 if(D)up.cats=D.cats;
 if(limDirty){const catLimits={};document.querySelectorAll('[data-lim]').forEach(i=>{const v=num(i.value);if(v)catLimits[i.dataset.lim]=v});
  up.limit=num($('limTotal').value);up.catLimits=catLimits;{let v=$('aileE').value.trim().replace(/\s+/g,' ').slice(0,30);if(v===aileOto())v='';if(v!==(house.adi||''))up.adi=v}}
 Object.assign(house,up);rebuildCats(house);D=null;limDirty=false;applyTheme();render();renderLimits();renderSettings();updBar();
 {const b=yBatch(),ch=lgFark('ayar',evE,lgEv());b.update(hRef(),up);if(ch.length)lgAyar(b,ch.length===1?ch[0].a:'Defter ayarları',ch);commit(b)}toast('Ayarlar kaydedildi')};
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
 if(!house)return;$('limTotal').value=house.limit||'';$('aileE').value=aileAd();$('aileE').placeholder=aileOto();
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
function renderMembers(){if(!house||!me)return;
 H('members',(house.members||[]).map(id=>'<div class="memb">'+avHtml(id,'sm')+'<span class="mid"><b>'+esc(pName(id))+(id===me.uid?' (siz)':'')+'</b><small>'+(presOn(id)?'<span class="onl">Çevrimiçi</span>':esc(seenTxt(lastSeen(id))))+'</small></span></div>').join(''))}
function renderSettings(){
 renderMembers();
 $('inviteCode').textContent=hid;bkShow();$('acct').textContent=me.email||'';
 const nm=PN??myName();H('pfAv',avInner(me.uid,nm));$('pfAv').classList.toggle('pic',['img','av'].includes(avOf(me.uid)?.t));drawAvPick();$('pfAv').style.background=pCol(me.uid);$('pfName').textContent=nm||'—';$('pfMail').textContent=me.email||'';
 if(document.activeElement!==$('pfNameE'))$('pfNameE').value=nm;
 renderKats();renderTheme();lockUI()}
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
 $('okW').hidden=info||kind!=='out'||!!editing||!!bekFrom;if($('okW').hidden)$('okS').hidden=true;
 $('fAmt').style.width=Math.min(11,Math.max(1.2,String(v||'0').replace(/[.,]/g,'').length+(/[.,]/.test(v)?.4:0)+.2))*.585+'em';$('fAmt').style.fontSize=String(v).length>9?'36px':'';
 let n='';if(a&&am&&!editing&&!info){if(a.type==='card'){if(a.limit){const l=avail(a)-am;n=l<0?a.name+' limiti '+fmt(-l)+' aşılır':a.name+' limitinden '+fmt(l)+' kalır'}}else n=a.name+' bakiyesi '+fmt((a.balance||0)+(kind==='in'?am:-am))+' olur'}
 {const e=kind==='out'&&!info?emkYaz(am):'';$('emk').hidden=!e;H('emk',e?gi('briefcase')+esc(e):'')}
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
let thFrom=null;
function openTx(t,pre={}){
 if(t&&(t.kind==='xfer'||t.kind==='adj'||t.kind==='goal'||t.inst)){openTxInfo(t);return}
 if(!pre.fromRec)recFrom=null;if(!pre.shop||t)shopDone=null;thFrom=!t&&pre.th||null;bekFrom=!t&&pre.bek||null;
 calcClear();fTags=[...(t?.tags||pre.tags||[])];fPh=null;dupOk=false;$('fTag').value='';fCar=t?(t.car||null):(pre.car||null);$('fLt').value=t?.lt||'';$('fKm').value=t?.km||'';$('fFull').checked=t?t.full!==false:true;$('ltN').textContent='';
 $('txForm').classList.remove('info');editing=t||null;catTouched=!!(t||pre.cat);$('txTitle').textContent=t?'Kaydı düzenle':'Yeni kayıt';$('fDel').hidden=!t;$('fDel').textContent='Bu kaydı sil';
 cat=t?t.cat:(pre.cat||'market');payAcc=t?t.acc:(pre.acc||null);setKind(t?t.kind:(pre.kind||'out'),!!(t||pre.acc));
 $('fAmt').value=t?t.amount:(pre.amount||'');$('fRec').checked=false;$('fInst').value='1';$('fCopy').hidden=!t;showQty(!!(t&&t.qty));if(t&&t.qty){$('fQty').value=t.qty;$('fUnit').value=t.unit}
 $('fDate').value=t?t.date:(pre.date||(month===today().slice(0,7)?today():month+'-01'));$('fNote').value=t?.note||pre.note||'';
 const au=$('fAudit');au._h=null;au.hidden=!t;if(t)au.innerHTML='Ekleyen: <b>'+esc(who(t.by))+'</b>'+(t.at?' · '+esc(dLong(t.at)):'')+(t.upAt?'<br>Son düzenleyen: <b>'+esc(who(t.upBy))+'</b> · '+esc(dLong(t.upAt)):'');
 $('txSheet').querySelectorAll('input,button').forEach(x=>x.disabled=false);fCarK=!!t?.bk;if(t&&(t.bill||t.sub||t.loan||t.bk||t.th))$('kindSeg').querySelectorAll('button').forEach(x=>x.disabled=true); // fatura, abonelik ve kredi ödemesi gelire çevrilemez
 updInst();$('recW').hidden=!!t||!!pre.fromRec;drawRx(t);drawCarF();if(!t&&!fCar&&cars.length===1&&carCat()){fCar=cars[0].id;drawCarF()}drawTags();drawPh();
 okSifir();openSheet('txSheet');txUi();$('txForm').scrollTop=0;if(!t&&!pre.amount)setTimeout(()=>$('fAmt').focus(),60)}
function openTxInfo(t){ // kart ödemesi / düzeltme: bilgi göster, yalnızca silinebilir
 calcClear();fCar=null;editing=t;$('txForm').classList.add('info');$('txTitle').textContent=t.inst?'Taksitli harcama':(CAT[t.tr?'tr':t.kind]?.n||'Kayıt');$('fDel').hidden=false;$('fDel').textContent=t.inst?'Tüm taksitleri sil':'Bu kaydı sil';$('fCopy').hidden=true;$('recW').hidden=true;$('instW').hidden=true;
 setKind('out');$('fAmt').value=Math.abs(t.amount);$('fNote').value=t.note||'';$('fDate').value=t.date;
 const au=$('fAudit');au._h=null;au.hidden=false;au.innerHTML=esc(describe(t))+'<br>Ekleyen: <b>'+esc(who(t.by))+'</b>'+(t.at?' · '+esc(dLong(t.at)):'');
 $('txSheet').querySelectorAll('input,#fCats button,#fPays button,#kindSeg button,#fSave,#qtyT').forEach(x=>x.disabled=true);drawRx(t);openSheet('txSheet');txUi()}
$('addBtn').onclick=()=>{if(hid)openTx()};
const findTx=id=>tum().find(x=>x.id===id)||avTx.find(x=>x.id===id)||(faTx||[]).find(x=>x.id===id)||(saTx()||[]).find(x=>x.id===id)||(arTx||[]).find(x=>x.id===id);
// Satıra bir kez dokun: emoji tepki penceresi · sola kaydır: Düzenle (fatura arşivindeki satırlar doğrudan düzenlemeyi açar)
// Düzenleme yalnızca satır sola kaydırılıp "Düzenle"ye dokunulunca açılır (kayıt, fatura, abonelik, hedef)
document.addEventListener('click',e=>{const ed=e.target.closest('[data-swedit]');if(ed){swClose();rxClose();const [k,id]=ed.dataset.swedit.split(':');
  if(k==='tx'){const t=findTx(id);if(t)tazeAc(t)}else if(k==='taah'){const x=thL.find(y=>y.id===id);if(x)openTh(x)}else if(k==='bill'){const x=bills.find(y=>y.id===id);if(x)openBill(x)}else if(k==='sub'){const x=subs.find(y=>y.id===id);if(x)openSub(x)}else if(k==='goal'){const x=goals.find(y=>y.id===id);if(x)openGoal(x)}else if(k==='loan'){const x=loans.find(y=>y.id===id);if(x)openLoan(x)}else if(k==='bakim'){const x=bakimL.find(y=>y.id===id);if(x)openBakim(x)}else if(k==='vergi'){const x=cars.find(y=>y.id===id);if(x)openVergi(x)}else if(k==='bekle'){const x=bekL.find(y=>y.id===id);if(x)openBek(x)}else if(k==='car'){const x=cars.find(y=>y.id===id);if(x)openCar(x)}else if(k==='warr'){const x=warr.find(y=>y.id===id);if(x)openWarr(x)}return}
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
 return '<div class="aB"><button type="button" data-act="em" class="'+(act.em?'on':'')+'" aria-expanded="'+!!act.em+'">'+gi('smile')+'Emoji</button><button type="button" data-act="dt">'+gi('file-text')+'Detaylar</button><button type="button" data-act="yo">'+gi('message-circle')+'Yorum'+(yoSay(t)?' <u>'+yoSay(t)+'</u>':'')+'</button></div>'+
 (act.em?'<div class="rxRow">'+RX.map(e=>'<button type="button" class="rxE'+(e===cur?' on':'')+'" data-rxp="'+e+'" aria-label="Tepki '+e+'">'+e+'</button>').join('')+'</div>'+(l.length?'<div class="rxWho">'+l.map(([u,e])=>esc(e+' '+who(u))).join(' · ')+'</div>':''):'')}
function actDraw(still){if(!act)return;const row=$(act.root)?.querySelector('[data-tx="'+CSS.escape(act.id)+'"]'),t=findTx(act.id);if(!row||!t){act=null;return}
 const w=row.closest('.swW');let d=w.querySelector('.txAct');if(!d){d=document.createElement('div');d.className='txAct'+(still?' still':'');w.append(d)}setH(d,actHtml(t))}
function actToggle(t,row){const root=actRoot(row),same=act&&act.id===t.id&&act.root===root;rxClose();if(same)return;act={id:t.id,root,em:false};actDraw();
 const d=row.closest('.swW').querySelector('.txAct'),nav=$('nav')?.getBoundingClientRect().top||innerHeight,b=d?.getBoundingClientRect().bottom||0;if(!row.closest('.sheet')&&b>nav-6)scrollBy({top:b-nav+14,behavior:'smooth'})}
const actShow=()=>{const d=document.querySelector('.txAct'),nav=$('nav')?.getBoundingClientRect().top||innerHeight,b=d?.getBoundingClientRect().bottom||0;if(d&&!d.closest('.sheet')&&b>nav-6)scrollBy({top:b-nav+14,behavior:'smooth'})};
function react(t,e){const cur=t.rx?.[me.uid]||null,v=e===cur?null:e;const b=yBatch();b.update(doc(col('tx'),t.id),new FieldPath('rx',me.uid),v);{const l={at:Date.now(),by:me.uid,act:v?'add':'del',kind:null,cat:t.cat||null,amount:0,k:'tx',ref:t.id,ti:lgAd('tx',t),al:'Emoji tepkisi',ch:[{a:'Tepki',e:cur||'',y:v||''}],text:'Emoji tepkisi: '+lgAd('tx',t)+' '+(v||'kaldırıldı')};b.set(doc(col('log')),l)}commit(b);
 if(navigator.vibrate)navigator.vibrate(8);rxClose();toast(v?'Tepki eklendi '+v:'Tepki kaldırıldı');
 if(v&&t.by!==me.uid){let d='';try{d=describe(t)}catch(e){}notifyPartner('rx',{t:(first(pName(me.uid))||'Eşiniz')+' kaydınıza '+v+' tepkisi verdi',b:d+(t.amount?' · '+fmt(Math.abs(t.amount)):'')},'rx')}}
document.addEventListener('click',e=>{const p=e.target.closest('.txAct');if(!p||!act)return;const t=findTx(act.id);if(!t){rxClose();return}
 const r=e.target.closest('[data-rxp]');if(r){react(t,r.dataset.rxp);return}
 const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='em'){act.em=!act.em;actDraw();actShow()}else if(b.dataset.act==='yo'){rxClose();openYo(t)}else{rxClose();openDt(t)}});
/* ---------- kayıt ayrıntısı: kayıtta tutulan her bilgi ---------- */
function openDt(t){dtTx=t;
 const K={in:'Gelir',out:'Gider',xfer:t.tr?'Hesaplar arası aktarma':'Kart borcu ödemesi',goal:t.amount<0?'Birikimden çekilen':'Birikime eklenen',adj:'Bakiye düzeltme'}[t.kind]||'Kayıt';
 const cid=['xfer','adj','goal'].includes(t.kind)?(t.tr?'tr':t.kind):t.cat,c=CAT[cid]||CAT.diger,g=t.kind==='goal'?goals.find(x=>x.id===t.goal):null,bl=billOf(t),sb=subOf(t);
 const an=id=>id?acc(id)?.name||'Silinmiş hesap':'Eski ödeme',at=id=>{if(!id)return 'Bakiyelere yansımadı';const a=acc(id);return a?(a.type==='card'?'Kredi kartı':'Nakit / banka'):''};
 const r=(k,v,s)=>v===''||v==null?'':'<div class="dtR"><span>'+esc(k)+'</span><b>'+esc(v)+(s?'<small>'+esc(s)+'</small>':'')+'</b></div>';
 const box=(h,x)=>x?'<div class="faHd dtH">'+h+'</div><div class="dtBox">'+x+'</div>':'';
 const d=new Date(t.date+'T12:00'),cls=t.kind==='in'?'in':t.kind==='out'?'out':'',sg=t.kind==='in'?'+':t.kind==='out'?'−':'';
 let h='<div class="fisW"><div class="fis"><p class="fisH">'+'Defterdar<small>'+esc(dTr(t.date)+(t.at?' '+hm(t.at):''))+'</small></p><div class="dtTop">'+(sb?subCi(sb):cid==='fatura'&&t.kind==='out'?txCi(t):ci(cid))+'<small>'+esc(K)+'</small><b class="dtA '+cls+'">'+esc(sg+fmt(Math.abs(t.amount)))+'</b><strong>'+esc(g?.name||t.note||c.n)+'</strong></div>';
 h+=box('İşlem',r('Tür',K)+(cid===t.cat?r('Kategori',c.n):'')+r('Açıklama',t.note||'Yazılmamış')+(g||t.kind==='goal'?r('Hedef',g?.name||'Silinmiş hedef'):'')+
  r('Tarih',d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear(),WD[d.getDay()])+
  (t.qty&&t.unit?r('Adet ve birim fiyat',t.qty+' × '+fmt(t.unit)):'')+
  (t.inst?r('Taksit',t.inst.i+' / '+t.inst.n,'Toplam '+fmt(t.inst.total)):'')+
  (t.tags?.length?r('Etiketler',t.tags.join(', ')):'')+(t.rec?r('Tekrar','Her ay düzenli'):'')+(t.auto&&!t.man?r('Ekleme şekli','Otomatik'):''));
 h+=box('Hesap',t.kind==='xfer'?r('Ödeyen hesap',an(t.acc),at(t.acc))+r(t.tr?'Alan hesap':'Ödenen kart',an(t.to),at(t.to)):r(t.kind==='in'?'Yatan hesap':'Hesap',an(t.acc),at(t.acc)));
 if(bl||t.bill){const late=bl?.dueDay?faGec(t,bl):0;h+=box('Fatura',r('Fatura',bl?.name||'Silinmiş fatura')+(bl?.dueDay?r('Son ödeme günü','Ayın '+bl.dueDay+'. günü')+r('Durum',late>0?late+' gün gecikmeli ödendi':'Zamanında ödendi'):''))}
 if(sb||t.sub)h+=box('Abonelik',r('Abonelik',sb?.name||'Silinmiş abonelik')+(sb?r('Yenilenme',subWhen(sb)):''));
 if(t.th){const x=thL.find(y=>y.id===t.th);h+=box('Taahhüt',r('Taahhüt',thAdi(t),x?'Bitiş '+dTr(x.until):''))}
 if(t.loan){const l=loanOf(t),i=l&&loanInfo(l);h+=box('Kredi',r('Kredi',l?.name||'Silinmiş kredi')+(t.lno?r('Taksit',t.lno+(l?' / '+l.n:'')):'')+(i?r('Kalan borç',fmt(i.debt),i.left+' taksit'):''))}
 if(t.car){const c1=cars.find(x=>x.id===t.car),bR=bkRec(t);h+=box('Araç',r('Araç',c1?.name||'Silinmiş araç',c1?.plate||'')+(bR?r('Araç defteri',TIP[tipOf(bR)].n+' kaydı',[bR.shop,(bR.items||[]).map(i=>i.n).join(', ')].filter(Boolean).join(' · ')):'')+(t.lt?r('Yakıt',NF2.format(t.lt)+' litre','Litresi '+fmt(r2c(t.amount/t.lt))):'')+(t.km?r('Kilometre',NF0.format(t.km)+' km'):'')+(t.lt?r('Depo',t.full===false?'Tam dolmadı':'Tam doldu'):''))}
 if(t.kind==='out'){const all=tx.filter(x=>x.month===t.month&&x.kind==='out'&&x.cat===t.cat);if(all.some(x=>x.id===t.id)){const sum=all.reduce((a,x)=>a+x.amount,0),l=num(house?.catLimits?.[t.cat]),p=sum?t.amount/sum*100:0;
  h+=box(esc(c.n)+' · '+esc(mLabel(t.month)),r('Kategoride toplam',fmt(sum),all.length+' kayıt')+'<div class="dtM"><span class="track"><i style="width:'+p.toFixed(1)+'%;background:'+c.c+'"></i></span><small>Bu kaydın payı %'+Math.round(p)+'</small></div>'+(l?r('Kategori limiti',fmt(l),sum>l?fmt(sum-l)+' aşıldı':fmt(l-sum)+' kaldı'):''))}}
 const p=(k,id,ms,s)=>'<div class="dtR"><span>'+k+'</span><b class="dtP">'+avHtml(id,'sm')+'<span>'+esc(who(id))+(ms?'<small>'+esc(dLong(ms))+'</small>':'')+(s?'<small>'+esc(s)+'</small>':'')+'</span></b></div>';
 const lg=t.upAt?logs.find(x=>x.act==='edit'&&x.by===t.upBy&&Math.abs(x.at-t.upAt)<5000):null,ch=lg&&/\(([^()]*→[^()]*)\)\s*$/.exec(lg.text||'')?.[1];
 h+=box('Kayıt bilgisi',p('Ekleyen',t.by,t.at)+(t.upAt?p('Son düzenleyen',t.upBy,t.upAt,ch?'Tutar: '+ch:''):r('Düzenleme','Hiç düzenlenmedi'))+
  r('Tepkiler',rxList(t).map(([u,e])=>e+' '+who(u)).join(', ')||'Yok')+r('Eşitleme',t._p?'Gönderilmeyi bekliyor':'Kaydedildi'));
 H('dtBody',h+yoDt(t)+lgGec(t)+barHtml(t.id)+'<p class="fisN">'+'Evinizin dijital defterdarı</p></div></div>'+(t.tags?.length?'<div class="dtTg">'+tagHtml(t)+'</div>':'')+'<div class="qBtns'+(t.kind==='out'||t.kind==='in'?'':' two2')+'">'+(t.ph?'<button type="button" data-ph="'+esc(t.ph)+'">'+gi('camera')+'Fotoğrafı aç</button>':t.kind==='out'||t.kind==='in'?'<label>'+gi('camera')+'Fotoğraf ekle<input type="file" accept="image/*" id="dtPhF" hidden></label>':'')+'<button type="button" data-dt="send">'+gi('send')+'Resim gönder</button>'+(t.kind==='out'?'<button type="button" data-dt="gar">'+gi('shield-check')+'Garanti ekle</button>':'')+'</div><p class="note">Düzenlemek için listede satırı sola kaydırın.</p>');openSheet('dtSheet');$('dtSheet').querySelector('.sheet').scrollTop=0}
document.addEventListener('pointerdown',e=>{if(swOpen&&!e.target.closest('.swW.open'))swClose()},{capture:true,passive:true});

// Eldeki kopya canlı değilse (eski aylar) düzenlemeden önce sunucudaki son hâli alınır
async function tazeAc(t){if(!canliAy(t.month)&&navigator.onLine)try{const s=await Promise.race([getDoc(doc(col('tx'),t.id)),new Promise(r=>setTimeout(r,2500))]);if(s){if(!s.exists()){toast('Bu kayıt silinmiş');return}t={id:t.id,...s.data()}}}catch(e){}openTx(t)}
$('txForm').onsubmit=async e=>{e.preventDefault();if(kBusy)return;calcEnd();
 if(editing&&canliAy(editing.month)){const l=tum().find(x=>x.id===editing.id);if(!l){$('txSheet').classList.remove('on');toast('Bu kayıt az önce silinmiş');return}
  if((l.upAt||0)!==(editing.upAt||0)){toast('Eşiniz bu kaydı az önce değiştirdi; son hâli açıldı');openTx(l);return}editing=l}if($('fTag').value.trim()){tagAdd($('fTag').value);$('fTag').value=''}
 const amount=num($('fAmt').value);if(!amount){toast('Tutarı yazın');return $('fAmt').focus()}
 if(!payAcc&&!((editing?.bk||editing?.th)&&!editing.acc)){toast('Önce Hesaplar\'dan bir hesap ekleyin');return}
 const date=$('fDate').value||today(),now=Date.now();
 const data={kind,amount,cat,date,month:date.slice(0,7),acc:payAcc||null,accs:payAcc?[payAcc]:[],note:$('fNote').value.trim().slice(0,80),
  by:editing?.by||me.uid,at:editing?.at||now};
 const q=num($('fQty').value),u=num($('fUnit').value);if(!$('qtyBox').hidden&&q&&u){data.qty=q;data.unit=Math.abs(q*u-amount)<.02?u:r2n(amount/q)} // tutar elle değiştiyse birim fiyat ona uyar
 if(editing){data.upAt=now;data.upBy=me.uid}
 if(editing?.bill)data.bill=editing.bill;if(editing?.bm)data.bm=editing.bm;if(editing?.auto)data.auto=true;if(editing?.man)data.man=true;
 if(recFrom){const r=recurs.find(x=>x.id===recFrom.id);if(r?.done?.[data.month]){$('txSheet').classList.remove('on');toast('Bu düzenli işlem '+MONTHS[+data.month.slice(5)-1]+' ayı için zaten eklenmiş');return}}
 if(editing?.sub)data.sub=editing.sub;if(editing?.th)data.th=editing.th;else if(!editing&&thFrom&&kind==='out'&&thL.some(x=>x.id===thFrom)){data.th=thFrom;thAt=0}
 if(editing?.rec)data.rec=editing.rec;if(editing?.loan){data.loan=editing.loan;data.lno=editing.lno||null}
 if(fTags.length)data.tags=[...fTags];
 if(kind==='out'&&!$('carW').hidden&&fCar){data.car=fCar;const lt=numL($('fLt').value),km=Math.round(num($('fKm').value));if(lt)data.lt=lt;if(km)data.km=km;if(lt)data.full=$('fFull').checked}
 const bR=bkRec(editing);let bN=null;if(editing?.bk){data.bk=editing.bk;data.car=editing.car||bR?.car||null}if(bR){bN={...bR,cost:amount,acc:payAcc||null,date:bR.date===editing.date?date:bR.date,km:!TIP[tipOf(bR)].km?null:$('carW').hidden?bR.km||null:data.km||null};const er=bkHata(bN,bR.id);if(er){toast(er);return}}
 if(!editing&&!dupOk&&!recFrom){const d=dupOf(data);if(d){showDup(d);return}}dupOk=false;
 if(payAcc)try{localStorage.setItem('pay-'+kind,payAcc)}catch(e){}
 const b=editing?kBatch():yBatch();if(fPh?.d)data.ph=phPut(b,fPh.d);else if(editing?.ph&&!fPh?.del)data.ph=editing.ph;
 if(editing?.ph&&editing.ph!==data.ph&&!warr.some(x=>x.ph===editing.ph))b.delete(doc(col('photos'),editing.ph));
 if(fTags.some(t=>!(house.tags||[]).includes(t)))b.update(hRef(),{tags:arrayUnion(...fTags)});const nP=kind==='out'&&!editing&&!$('instW').hidden?(+$('fInst').value||1):1;let alert=budgetNote({...data,amount:r2n(amount/nP)});if(date>today())alert+=' · İleri tarihli: hesap bakiyesi şimdiden değişir';
 {const ca=acc(payAcc);if(kind==='out'&&ca?.type==='card'&&ca.limit&&amount-(editing&&editing.acc===payAcc?editing.amount:0)>avail(ca))alert+=' · Uyarı: kart limiti yetersiz'}
 const n=kind==='out'&&!$('instW').hidden?(+$('fInst').value||1):1;
 let kId='';
 if(!editing&&n>1&&kind==='out'&&acc(payAcc)?.type==='card'){
  const grp=newId(),per=Math.floor(amount/n*100)/100,[y,mo,dd]=date.split('-').map(Number);let first=null;
  for(let i=0;i<n;i++){const mk=shift(date.slice(0,7),i);const dt=mk+'-'+pad(Math.min(dd,daysIn(mk)));
   const t={...data,amount:i===n-1?Math.round((amount-per*(n-1))*100)/100:per,date:dt,month:mk,grp,inst:{n,i:i+1,total:amount}};
   b.set(doc(col('tx')),t);if(!i)first=t}
  kId=first.grp;applyEff(b,null,first);logIt(b,'add',first);
 }else{
  const ref=editing?doc(col('tx'),editing.id):recFrom?doc(col('tx'),'abn_dz_'+recFrom.id+'_'+data.month):doc(col('tx'));if(editing)varsa(b,editing.id,{upAt:now});
  if(recFrom){data.at=tekAt();data.rec=recFrom.id;data.auto=true;data.man=true;b.update(doc(col('recur'),recFrom.id),new FieldPath('done',data.month),ref.id)}
  if(editing?.rx)data.rx=editing.rx; // düzenlemede tepkiler korunur
  kId=ref.id;b.set(ref,data);applyEff(b,editing,data);if(bR)bkTxDen(b,bR,bN);
  logIt(b,editing?'edit':'add',data,editing&&editing.amount!==amount?' ('+fmt(editing.amount)+' → '+fmt(amount)+')':'');
  if(!editing&&$('fRec').checked){const r=doc(col('recur'));data.rec=r.id;b.set(ref,data);
   b.set(r,{kind,amount,cat,acc:payAcc,note:data.note,day:+date.slice(8),since:data.month,active:true,by:me.uid,at:data.at,done:{[data.month]:ref.id}})}
 }
 if(bekFrom&&!editing&&kind==='out'&&bekL.some(x=>x.id===bekFrom))b.update(doc(col('bekle'),bekFrom),{st:'al',stAt:now,stBy:me.uid,paid:amount,tx:kId,txm:data.month});bekFrom=null;thFrom=null;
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
  const b=kBatch(),bG=bkRec(t);docs.forEach(d=>{varsa(b,d.id);b.delete(doc(col('tx'),d.id));applyEff(b,d,null)});if(bG)b.update(doc(col('bakim'),bG.id),{...BK_BOS,upAt:Date.now()});logIt(b,'del',docs.find(d=>d.inst?.i===1)||t);if(!await kYaz(b,docs.map(kChk)))return;
  $('txSheet').classList.remove('on');toast(docs.length+' taksit silindi, kart limiti geri yüklendi')}catch(e){fail(e)}return}
 const b=kBatch();varsa(b,id);b.delete(doc(col('tx'),id));applyEff(b,t,null);logIt(b,'del',t);const bD=bkRec(t),bE=bD&&{cost:bD.cost||null,acc:bD.acc||null,tx:bD.tx||null,inst:bD.inst||null};if(bD)b.update(doc(col('bakim'),bD.id),{...BK_BOS,upAt:Date.now()});
 const sb=subOf(t),sbM=sb&&paidKey(sb.paid,id),rc=t.rec&&recurs.find(r=>r.id===t.rec),rcM=rc&&paidKey(rc.done,id),bl0=t.bill&&bills.find(x=>x.id===t.bill),blM=bl0&&paidKey(bl0.paid,id);
 if(sbM)b.update(doc(col('subs'),t.sub),new FieldPath('paid',sbM),'x');if(rcM)b.update(doc(col('recur'),t.rec),new FieldPath('done',rcM),null);
 if(t.kind==='goal'&&goals.some(g=>g.id===t.goal))b.update(doc(col('goals'),t.goal),{saved:increment(-t.amount)});
 if(blM)b.update(doc(col('bills'),t.bill),new FieldPath('paid',blM),null);
 const ln=loanOf(t),lnP=ln&&paidKey(ln.paid,id);if(lnP)b.update(doc(col('loans'),t.loan),new FieldPath('paid',lnP),'x');
 if(!await kYaz(b,[kChk(t)]))return;let phT=t.ph&&!warr.some(x=>x.ph===t.ph)?setTimeout(()=>{const b3=yBatch();b3.delete(doc(col('photos'),t.ph));commit(b3)},9000):0;
 if(!editing||editing.id===id)$('txSheet').classList.remove('on');
 toast(bD?'Gider silindi. '+(tipOf(bD)==='bakim'?'Bakım':TIP[tipOf(bD)].n)+' kaydı tutarsız olarak duruyor.':'Kayıt silindi',()=>{clearTimeout(phT);const b2=yBatch();if(bD&&bakimL.some(y=>y.id===bD.id&&!y.tx))b2.update(doc(col('bakim'),bD.id),{...bE,upAt:Date.now()});if(lnP)b2.update(doc(col('loans'),t.loan),new FieldPath('paid',lnP),id);if(sbM)b2.update(doc(col('subs'),t.sub),new FieldPath('paid',sbM),id);if(rcM)b2.update(doc(col('recur'),t.rec),new FieldPath('done',rcM),id);if(t.kind==='goal'&&goals.some(g=>g.id===t.goal))b2.update(doc(col('goals'),t.goal),{saved:increment(t.amount)});if(blM&&bills.some(x=>x.id===t.bill&&!x.paid?.[blM]))b2.update(doc(col('bills'),t.bill),new FieldPath('paid',blM),id);b2.set(doc(col('tx'),id),body);applyEff(b2,null,body);logIt(b2,'add',body,' (geri alındı)');commit(b2)})};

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
   const b=yBatch();b.set(doc(col('tx'),id),t);applyEff(b,null,t);b.update(doc(col('subs'),s.id),new FieldPath('paid',m),id);logIt(b,'add',t,' · otomatik abonelik');
   b.commit().catch(e=>{if(e?.code==='permission-denied')odIsle('subs',s.id,ay,id);else subDone.delete(s.id+ay)});made.push(t)}});
 if(made.length){const tot=made.reduce((x,t)=>x+t.amount,0),a=acc(made[0].acc),same=made.every(t=>t.acc===made[0].acc);
  toast('🔁 '+(made.length===1?made[0].note:made.length+' abonelik')+' · '+fmt(tot)+(same&&a?' · '+a.name+(a.type==='card'?' kartından ödendi':' hesabından ödendi'):' otomatik ödendi'))}}
setInterval(subsSoon,10*60e3);

function subRow(s){const st=subState(s),a=acc(s.acc);
 return '<div class="swW"><button type="button" class="row abnR swR'+(s.active===false?' off':'')+'" data-sub="'+esc(s.id)+'">'+subCi(s)+'<span class="mid"><b>'+esc(s.name)+'</b><small>'+esc(subWhen(s))+(a?' · '+esc(a.name):'')+'</small></span><span class="abnE"><b>'+esc(fmt(s.amount))+(s.per==='y'?'<i>/yıl</i>':'')+'</b><span class="pill '+st.k+'">'+esc(st.t)+'</span></span></button><button type="button" class="swAct" data-swedit="sub:'+esc(s.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}
function subUpRows(){return subs.filter(s=>{if(s.active===false)return false;const st=subState(s);return st.k==='soon'}).sort((a,b)=>subState(a).d-subState(b).d).map(subRow).join('')}
function renderSubs(){const act=subs.filter(s=>s.active!==false),mo=act.reduce((x,s)=>x+subMonthly(s),0),nowKey=today().slice(0,7);
 $('sMon').textContent=fmt(tamLira(mo));$('sYear').textContent=fmt(tamLira(mo*12));
 const paid=subs.filter(s=>s.paid?.[nowKey]&&s.paid[nowKey]!=='x').reduce((x,s)=>x+(findTx(s.paid[nowKey])?.amount??s.amount),0);$('sPaid').textContent=fmt(paid);
 $('subCnt').textContent=subs.length?act.length+' aktif'+(subs.length>act.length?' · '+(subs.length-act.length)+' duraklatıldı':'')+'.':'';
 if(!subs.length){H('subList','<p class="empty">Netflix, Spotify, iCloud gibi aboneliklerinizi ekleyin. Günü gelince seçtiğiniz hesaptan kendiliğinden ödenir.</p>');return}
 let h='';ABN_GRP.forEach(([g,em,n])=>{const L=subs.filter(s=>subGrp(s)===g).sort((x,y)=>(x.active===false)-(y.active===false)||x.day-y.day);if(!L.length)return;
  h+='<div class="abnG"><span>'+em+' '+esc(n)+'</span><small>'+esc(fmt(tamLira(L.filter(s=>s.active!==false).reduce((x,s)=>x+subMonthly(s),0))))+' / ay</small></div>'+L.map(subRow).join('')});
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
 const b=yBatch();if(editSub){const {paid,...u}=data;b.update(doc(col('subs'),editSub.id),u)}else b.set(doc(col('subs')),data);
 b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:editSub?'edit':'add',kind:'out',cat:'abonelik',amount,text:'Abonelik '+(editSub?(editSub.active!==false&&!on?'duraklatıldı':'güncellendi'):'eklendi')+': '+name+' · '+subWhen(data)+' · '+(acc(subAcc)?.name||'')});
 commit(b);$('subSheet').classList.remove('on');toast(name+(on?' kaydedildi':' duraklatıldı'));subsSoon()};
$('sDel').onclick=()=>{const s=editSub;if(!s)return;const {id,...body}=s;const b=yBatch();b.delete(doc(col('subs'),id));commit(b);
 $('subSheet').classList.remove('on');toast(s.name+' silindi. Geçmiş ödemeler duruyor.',()=>{const b2=yBatch();b2.set(doc(col('subs'),id),body);commit(b2)})};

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
  const b=yBatch();b.delete(doc(col('recur'),r.id));commit(b);toast('Düzenli işlem kaldırıldı. Geçmiş kayıtlar duruyor.')}});

/* ---------- taksit ---------- */
function updInst(){const a=acc(payAcc);const show=kind==='out'&&a?.type==='card'&&!editing;$('instW').hidden=!show;if(!show)$('fInst').value='1';
 const n=+$('fInst').value,amt=num($('fAmt').value);const nt=$('instNote');nt.hidden=!(n>1&&amt);
 if(n>1&&amt)nt.textContent=n+' × '+fmt(tamLira(amt/n*100)/100)+'. Kart limitinden '+fmt(amt)+' hemen ayrılır; gider her aya bir taksit olarak yazılır.';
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
 const top=t=>[[[t,S.title]],[[title+' · Defterdar · '+aileAd()+' · '+dLong(Date.now()),S.mute]],E];
 const n=ms.length,a=5,b=a+n-1,ti=sm.reduce((x,y)=>x+y.i,0),to=sm.reduce((x,y)=>x+y.o,0);
 const pc=(x,y)=>y?Math.round(x/y*1e4)/1e4:0;
 const oz={n:'Özet',w:[20,17,17,17,17,13],freeze:4,rows:[...top('Gelir ve gider özeti'),H0(['Ay','Gelir','Gider','Net','Gelirden artan','Kayıt'],1),
  ...ms.map((k,i)=>{const y=a+i,z=sm[i];return [[ml(k),S.bold],[r2(z.i),S.inn],[r2(z.o),S.out],[r2(z.i-z.o),S.money,'B'+y+'-C'+y],[pc(z.i-z.o,z.i),S.pct,'IF(B'+y+'=0,0,D'+y+'/B'+y+')'],[L.filter(t=>t.month===k).length,S.int]]}),
  [['Toplam',S.tText],[r2(ti),S.tMoney,'SUM(B'+a+':B'+b+')'],[r2(to),S.tMoney,'SUM(C'+a+':C'+b+')'],[r2(ti-to),S.tMoney,'B'+(b+1)+'-C'+(b+1)],[pc(ti-to,ti),S.tPct,'IF(B'+(b+1)+'=0,0,D'+(b+1)+'/B'+(b+1)+')'],[L.length,S.tInt,'SUM(F'+a+':F'+b+')']],
  [['Aylık ortalama',S.bold],[r2(ti/n),S.money,'AVERAGE(B'+a+':B'+b+')'],[r2(to/n),S.money,'AVERAGE(C'+a+':C'+b+')'],[r2((ti-to)/n),S.money,'AVERAGE(D'+a+':D'+b+')'],['',0],['',0]]],
  chart:{row:b+3,a,b,cat:ms.map(ml),inc:sm.map(x=>r2(x.i)),out:sm.map(x=>r2(x.o))}};
 const KN={in:'Gelir',out:'Gider',xfer:'Kart borcu ödemesi',goal:'Birikim',adj:'Bakiye düzeltme'},KNf=t=>t.tr?'Hesaplar arası aktarma':KN[t.kind],at=x=>x?(x.type==='card'?'Kredi kartı':'Nakit / banka'):'';
 const rows=[...L].sort((x,y)=>x.date.localeCompare(y.date)||(x.at||0)-(y.at||0)),h=['Tarih','Gün','Tür','Kategori','Açıklama','Gelir','Gider','Diğer işlem','Hesap','Hesap türü','Alan hesap / kart','Adet','Birim fiyat','Taksit','Taksit toplamı','Fatura / abonelik / taahhüt','Tekrar','Ekleyen','Eklenme zamanı','Son düzenleyen','Düzenleme zamanı','Tepkiler','Etiketler','Araç','Litre','Litre fiyatı','Kilometre','Depo','Kredi taksidi','Faturanın ayı','Fiş fotoğrafı'],e0=4+rows.length,tot=(c,v)=>[r2(v),S.tMoney,rows.length?'SUBTOTAL(109,'+c+'5:'+c+e0+')':''];
 const oth=rows.filter(t=>t.kind!=='in'&&t.kind!=='out').reduce((x,t)=>x+t.amount,0);
 const ky={n:'Kayıtlar',w:[12,12,19,20,30,15,15,15,18,14,16,8,14,9,15,20,16,14,18,15,18,18,22,16,10,13,13,14,14,16,13],freeze:4,filter:'A4:'+xlCol(h.length-1)+Math.max(4,e0),rows:[...top('Tüm kayıtlar'),H0(h),
  ...rows.map(t=>{const c=acc(t.acc),x=t.kind==='xfer'?acc(t.to):null;return [[xlDay(t.date),S.date],[WD[new Date(t.date+'T12:00').getDay()]],[KNf(t)||'Kayıt'],[t.kind==='in'||t.kind==='out'?(CAT[t.cat]?.n||'Diğer'):''],[t.kind==='goal'?(goals.find(g=>g.id===t.goal)?.name||t.note||''):(t.note||'')],
   [t.kind==='in'?r2(t.amount):'',S.inn],[t.kind==='out'?r2(t.amount):'',S.out],[t.kind!=='in'&&t.kind!=='out'?r2(t.amount):'',S.money],[c?.name||(t.acc?'Silinmiş hesap':'Eski ödeme')],[at(c)],[x?.name||''],[t.qty||'',0],[t.unit?r2(t.unit):'',S.money],[t.inst?t.inst.i+' / '+t.inst.n:''],[t.inst?r2(t.inst.total):'',S.money],
   [billOf(t)?.name||subOf(t)?.name||thAdi(t)],[t.rec?'Her ay düzenli':t.auto&&!t.man?'Otomatik':''],[pName(t.by)],[t.at?xlTime(t.at):'',S.dt],[t.upAt?pName(t.upBy):''],[t.upAt?xlTime(t.upAt):'',S.dt],[rxList(t).map(([u,e])=>e+' '+first(pName(u))).join(', ')],[(t.tags||[]).join(', ')],[t.car?cars.find(x=>x.id===t.car)?.name||'Silinmiş araç':''],[t.lt||''],[t.lt?r2(t.amount/t.lt):'',S.money],[t.km||'',S.int],[t.lt?(t.full===false?'Tam dolmadı':'Tam doldu'):''],[t.lno?t.lno+' / '+(loanOf(t)?.n||'?'):''],[t.bill?ml(t.bm||t.month):''],[t.ph?'Var':'']]}),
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
 xlSave($('xlBtn'),ms,tx.filter(t=>ms.includes(t.month)),mLabel(ms[0])+(ms.length>1?' – '+mLabel(ms[ms.length-1]):''),'defterdar-'+ms[0]+'_'+ms[ms.length-1]+'.xlsx')};
// Hareketler'in üstündeki düğme: defterin başından bugüne bütün kayıtlar (telefondaki 6 aylık bölüm değil, tamamı)
let xlAll=null;
$('allXl').onclick=async()=>{const b=$('allXl');if(b.disabled)return;b.disabled=true;b.classList.add('busy');let L,ekLog=[];
 try{if(!xlAll){const s=await getDocs(col('tx'));xlAll=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&typeof t.date==='string').map(t=>t.month?t:{...t,month:t.date.slice(0,7)});setTimeout(()=>{xlAll=null},30e3)}L=taze(xlAll,()=>true);ekLog=await getDocs(col('log')).then(s=>s.docs.map(d=>d.data())).catch(()=>logs)}
 catch(e){fail(e)}finally{b.disabled=false;b.classList.remove('busy')}
 if(!L)return;if(!L.length){toast('Henüz kayıt yok');return}
 const nk=today().slice(0,7),next=L.filter(t=>t.month>nk);L=L.filter(t=>t.month<=nk);const k=L.map(t=>t.month).sort(),ms=[];for(let m=k[0];m<=k[k.length-1]&&ms.length<240;m=shift(m,1))ms.push(m);
 await xlSave(b,ms,L,mLabel(ms[0])+(ms.length>1?' – '+mLabel(ms[ms.length-1]):''),'defterdar-tum-kayitlar-'+today()+'.xlsx',next,{log:ekLog})};
$('yrXl').onclick=()=>{const y=yr;const go=L1=>{const nk=today().slice(0,7),L=L1.filter(t=>t.month<=nk),ms=[...Array(12)].map((_,i)=>y+'-'+pad(i+1)).filter((k,i,a)=>k<=nk&&L.some(t=>a.slice(0,i+1).includes(t.month)));return xlSave($('yrXl'),ms,L,y+' yılı','defterdar-'+y+'.xlsx')};
 loadYear(y).then(go).catch(fail)};

/* ---------- yedekleme ---------- */
// Dosyayı telefona verir: iPhone'da paylaş menüsü (Dosyalar'a Kaydet), olmazsa indirme.
async function saveFile(name,text,type,linkOnly){
 if(window.SAVE_FILE)return window.SAVE_FILE(name,text,type);
 const blob=new Blob([text],{type});
 if(!linkOnly)try{const f=new File([blob],name,{type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true}}
 catch(e){if(e?.name==='AbortError')return false}
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);return true}
const BK_NEW=['loans','cars','bakim','warr','taah','sik','yorum','degdi','bekle','kapsul'],BK_COLS=['tx','bills','accounts','recur','goals','subs','list',...BK_NEW];
const BK_HOUSE=['adi','name','limit','catLimits','cats','memberAv','tags'];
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
  const ok=await saveFile('defterdar-yedek-'+today()+'.json',JSON.stringify(out),'application/json');
  if(ok!==false){try{localStorage.setItem('bk-last-'+hid,String(Date.now()))}catch(e){}updateDoc(hRef(),{lastBk:{at:Date.now(),by:me.uid}}).catch(()=>{});{const b=yBatch();lgAyar(b,'Yedek alındı',[],{act:'add',d:[{a:'Yedekteki kayıt',v:String(n)}]});commit(b)}bkShow();renderBkRem();toast('Yedek hazır: '+n+' kayıt')}}
 catch(e){fail(e)}finally{btn.disabled=false;btn.textContent='Yedekle'}};
let bkData=null;
$('bkFile').onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;
 if(!isAdmin()){toast(YETKI);return}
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
  for(const c of ['tx','bills','recur','goals','subs','list','loans','cars','bakim','warr','taah','sik','yorum','degdi','bekle','kapsul','soz','photos']){const snap=await getDocs(col(c));snap.docs.forEach(d=>{ops.push(b=>b.delete(doc(col(c),d.id)));if(c==='tx')n++})}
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
 const b=yBatch();if(editBill)b.update(doc(col('bills'),editBill.id),data);else b.set(doc(col('bills')),{...data,since:today().slice(0,7),paid:{}});commit(b);
 $('billSheet').classList.remove('on');toast('Fatura kaydedildi')};
$('bDel').onclick=()=>{const bl=editBill;if(!bl)return;const {id,...body}=bl;
 const b=yBatch();b.delete(doc(col('bills'),id));commit(b);$('billSheet').classList.remove('on');
 toast('Fatura silindi',()=>{const b2=yBatch();b2.set(doc(col('bills'),id),body);commit(b2)})};
$('payForm').onsubmit=e=>{e.preventDefault();const bl=payBill;if(!bl||!billAcc)return;
 const amount=num($('pAmt').value);
 if(!amount)return $('pAmt').focus();const date=$('pDate').value||today(),bm=payM||date.slice(0,7),lb=bills.find(x=>x.id===bl.id);
 if(!lb||lb.paid?.[bm]){$('paySheet').classList.remove('on');toast(lb?bl.name+' '+MONTHS[+bm.slice(5)-1]+' faturası zaten ödenmiş':'Bu fatura silinmiş');return}
 // kayıt kimliği fatura ve aya bağlıdır: iki telefon aynı anda ödese de sunucu ikinci kaydı reddeder, para iki kez çıkmaz
 const ref=doc(col('tx'),'abn_ft_'+bl.id+'_'+bm);
 const t={kind:'out',amount,cat:'fatura',date,month:date.slice(0,7),acc:billAcc,accs:[billAcc],note:bl.name,by:me.uid,at:tekAt(),bill:bl.id,bm,auto:true,man:true};
 try{localStorage.setItem('pay-bill',billAcc)}catch(e){}
 const b=yBatch();b.set(ref,t);applyEff(b,null,t);b.update(doc(col('bills'),bl.id),new FieldPath('paid',bm),ref.id);logIt(b,'add',t);b.commit().catch(e=>e?.code==='permission-denied'?toast(bl.name+' faturasını az önce eşiniz ödedi; ikinci kez yazılmadı'):fail(e));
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
 const isNow=wkStart===monOf(td),inWk=t=>t.date>=wkStart&&t.date<=end,T=tum(),wl=T.filter(inWk),s=sums(wl);
 const pS=addD(wkStart,-7),nd=days.filter(k=>k<=td).length,pE=addD(pS,Math.max(1,nd)-1),pl=T.filter(t=>t.date>=pS&&t.date<=pE),ps=sums(pl);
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
  (s.o?'<tr class="avg"><td colspan="2">Günlük ortalama gider</td><td>'+esc(fmt(tamLira(s.o/Math.max(1,days.filter(k=>k<=td).length))))+'</td></tr>':''));
 const bc={};wl.forEach(t=>{if(t.kind==='out')bc[catId(t.cat)]=(bc[catId(t.cat)]||0)+t.amount});const cs=Object.entries(bc).sort((a,b)=>b[1]-a[1]);
 H('wkCats',cs.length?cs.map(([c,v])=>{const p=Math.round(v/s.o*100),cc=CAT[c]||CAT.diger;return '<div class="wkC">'+ci(c)+'<div><b>'+esc(cc.n)+'</b><div class="tr"><i style="width:'+p+'%;background:'+cc.c+'"></i></div></div><span class="v">'+esc(fmt(v))+'<small>%'+p+'</small></span></div>'}).join(''):'<p class="empty" style="padding:8px 0">Bu hafta gider yok.</p>');
 $('wkPrev').disabled=addD(wkStart,-7)<minD;$('wkNext').disabled=addD(wkStart,7)>td;$('wkNow').hidden=isNow}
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
 $('faNow').textContent=fmt(byM[cur]?.tot||0);$('faAvg').textContent=avg?fmt(tamLira(avg)):'—';$('faMax').textContent=mx?fmt(byM[mx].tot):'—';$('faMaxL').textContent=(mx?'En yüksek · '+MONTHS[+mx.slice(5)-1].slice(0,3):'En yüksek ay');
 const chartM=last12.slice(0,12).filter((m,i)=>byM[m]||i<6).reverse();const top=Math.max(1,...chartM.map(m=>byM[m]?.tot||0));
 H('faChart',all.length?chartM.map(m=>'<div class="faBar'+(m===month?' cur':'')+'"><span>'+MONTHS[+m.slice(5)-1].slice(0,3)+' '+m.slice(2,4)+'</span><em><i style="width:'+((byM[m]?.tot||0)/top*100).toFixed(1)+'%"></i></em><b>'+esc(fmt(byM[m]?.tot||0))+'</b></div>').join(''):'<p class="empty">Ödeme yapıldıkça aylık toplamlar burada çizilir.</p>');
 // fatura bazında: son 12 ayın toplamı, ortalaması, en düşük ve en yüksek
 const bb={};last12.forEach(m=>{if(!byM[m])return;for(const n in byM[m].n){(bb[n]=bb[n]||[]).push(byM[m].n[n])}});
 const rows=Object.entries(bb).map(([n,v])=>({n,sum:v.reduce((x,y)=>x+y,0),avg:v.reduce((x,y)=>x+y,0)/v.length,min:Math.min(...v),max:Math.max(...v)})).sort((a,b)=>b.sum-a.sum);
 const s12=rows.reduce((x,r)=>x+r.sum,0)||1;
 H('faByBill',rows.length?'<tr><th>Fatura</th><th>Ortalama</th><th>En düşük</th><th>En yüksek</th><th>Pay</th></tr>'+rows.map(r=>'<tr><td>'+esc(r.n)+'</td><td>'+esc(fmt(tamLira(r.avg)))+'</td><td>'+esc(fmt(r.min))+'</td><td>'+esc(fmt(r.max))+'</td><td>%'+Math.round(r.sum/s12*100)+'</td></tr>').join('')+'<tr class="tot"><td>Toplam</td><td>'+esc(fmt(tamLira(rows.reduce((x,r)=>x+r.avg,0))))+'</td><td></td><td></td><td>%100</td></tr>':'<tr><td class="empty">Henüz veri yok</td></tr>');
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
/* ---------- abonelik arşivi: bütün abonelik ödemeleri, ay ay (fatura arşiviyle aynı düzen) ---------- */
let saA=null,saB=null,saU=[],saMode='tablo',saSel='all',saN=15,saMN=2;
const saTx=()=>{if(!saA)return null;const m=new Map();[...(saB||[]),...saA].forEach(t=>m.set(t.id,t));return [...m.values()]};
function subSa(){if(saU.length||!hid)return;const oku=s=>s.docs.map(d=>({id:d.id,...d.data(),_p:!!d.metadata?.hasPendingWrites})).filter(t=>t.kind==='out'&&typeof t.amount==='number'&&typeof t.date==='string'),ciz=()=>{if(view==='faturalar')renderSa()};
 saU=[onSnapshot(query(col('tx'),where('cat','==','abonelik'),limit(2000)),s=>{saA=oku(s);ciz()},()=>{saA=saA||[];ciz()}),onSnapshot(query(col('tx'),where('sub','>',''),limit(2000)),s=>{saB=oku(s).filter(t=>t.sub);ciz()},()=>{saB=saB||[];ciz()})]}
const saName=t=>subOf(t)?.name||t.note||'Abonelik';const saAy=t=>t.month||t.date.slice(0,7);
const saCi=n=>{const s=subs.find(x=>x.name===n)||{name:n,plat:Object.keys(ABN_BY).find(k=>ABN_BY[k][1]===n)||null};return subCi(s)};
// önceki ödemeye göre tutar farkı (zam ya da indirim)
function saFark(L){const o={},son={};[...L].sort((a,b)=>-faSort(a,b)).forEach(t=>{const n=saName(t);if(son[n]!==undefined&&son[n]!==t.amount)o[t.id]=r2n(t.amount-son[n]);son[n]=t.amount});return o}
const saFk=v=>v?' · <span class="'+(v>0?'late':'ontime')+'">öncekinden '+esc(fmt(Math.abs(v)))+(v>0?' fazla':' az')+'</span>':'';
function saRow(t,fk){const a=acc(t.acc);return '<div class="swW"><button class="tapRow swR" data-tx="'+esc(t.id)+'">'+(subOf(t)?subCi(subOf(t)):saCi(saName(t)))+'<span class="mid"><b>'+esc(saName(t))+'</b><small>'+esc(dTr(t.date))+' · '+(t.auto?'otomatik ödendi':'elle eklendi')+'</small><small><span class="dot" style="background:'+pCol(t.by)+'"></span>'+esc(who(t.by))+saFk(fk[t.id])+(t._p?'<span class="pend" title="Gönderilmeyi bekliyor">⏳</span>':'')+'</small></span><span class="amt out">'+esc(fmt(t.amount))+(a?'<small>'+esc(a.name)+'</small>':'')+'</span></button><button type="button" class="swAct" data-swedit="tx:'+esc(t.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}
function renderSa(){subSa();const T=saTx();
 document.querySelectorAll('#saSeg button').forEach(b=>b.classList.toggle('on',b.dataset.sa===saMode));$('saArsiv').hidden=saMode!=='arsiv';$('saTablo').hidden=saMode!=='tablo';
 if(!T){H('saList','<p class="empty">Yükleniyor…</p>');$('saSub').textContent='';return}
 const cur=today().slice(0,7),all=T.filter(t=>saAy(t)<=cur).sort(faSort),top=L=>r2n(L.reduce((x,t)=>x+t.amount,0)),fk=saFark(all);
 $('saSub').textContent=all.length?all.length+' ödeme · '+fmt(top(all)):'';
 if(saMode==='arsiv'){const names=[...new Set(all.map(saName))];if(saSel!=='all'&&!names.includes(saSel))saSel='all';
  H('saChips',all.length?['all',...names].map(n=>'<button type="button" class="chip'+(n===saSel?' on':'')+'" data-san="'+esc(n)+'">'+esc(n==='all'?'Tümü':n)+'</button>').join(''):'');
  const list=saSel==='all'?all:all.filter(t=>saName(t)===saSel);let h='',last='';
  list.slice(0,saN).forEach(t=>{const m=saAy(t);if(m!==last){last=m;h+='<div class="day"><span>'+esc(mLabel(m))+'</span><span>'+esc(fmt(top(list.filter(x=>saAy(x)===m))))+'</span></div>'}h+=saRow(t,fk)});
  H('saList',h||'<p class="empty">Henüz abonelik ödemesi yok. Günü gelen her abonelik burada tarihi, tutarı ve hesabıyla saklanır.</p>');$('saMore').hidden=list.length<=saN;return}
 const byM={};all.forEach(t=>{const m=saAy(t);(byM[m]=byM[m]||[]).push(t)});const months=Object.keys(byM).sort().reverse(),tot=m=>top(byM[m]||[]);
 const l12=[...Array(12)].map((_,i)=>shift(cur,-i)),full=l12.filter(m=>m!==cur&&byM[m]),yil=all.filter(t=>saAy(t).startsWith(cur.slice(0,4)));
 $('saNow').textContent=fmt(tot(cur));$('saAvg').textContent=full.length?fmt(tamLira(full.reduce((x,m)=>x+tot(m),0)/full.length)):'—';$('saYil').textContent=fmt(top(yil));
 const cm=l12.filter((m,i)=>byM[m]||i<6).reverse(),mx=Math.max(1,...cm.map(tot));
 H('saChart',all.length?cm.map(m=>'<div class="faBar'+(m===month?' cur':'')+'"><span>'+MONTHS[+m.slice(5)-1].slice(0,3)+' '+m.slice(2,4)+'</span><em><i style="width:'+(tot(m)/mx*100).toFixed(1)+'%"></i></em><b>'+esc(fmt(tot(m)))+'</b></div>').join(''):'<p class="empty">Abonelikler ödendikçe aylık toplamlar burada çizilir.</p>');
 const G={};all.filter(t=>l12.includes(saAy(t))).forEach(t=>(G[saName(t)]=G[saName(t)]||[]).push(t));const R=Object.entries(G).map(([n,L])=>({n,c:L.length,s:top(L),son:L[0].amount})).sort((a,b)=>b.s-a.s),s12=R.reduce((x,r)=>x+r.s,0)||1;
 H('saBy',R.length?'<tr><th>Abonelik</th><th>Son tutar</th><th>Ödeme</th><th>Toplam</th><th>Pay</th></tr>'+R.map(r=>'<tr><td>'+esc(r.n)+'</td><td>'+esc(fmt(r.son))+'</td><td>'+r.c+'</td><td>'+esc(fmt(r.s))+'</td><td>%'+Math.round(r.s/s12*100)+'</td></tr>').join('')+'<tr class="tot"><td>Toplam</td><td></td><td>'+R.reduce((x,r)=>x+r.c,0)+'</td><td>'+esc(fmt(top(all.filter(t=>l12.includes(saAy(t))))))+'</td><td>%100</td></tr>':'<tr><td class="empty">Henüz veri yok</td></tr>');
 H('saMonths',months.slice(0,saMN).map(m=>{const L=byM[m],o=tot(m),pv=byM[shift(m,-1)]?tot(shift(m,-1)):0;let ch='';if(pv){const d=Math.round((o-pv)/pv*100);ch='<small class="'+(d>0?'up':d<0?'dn':'')+'">geçen aya göre '+(d>0?'▲ %'+d:d<0?'▼ %'+(-d):'aynı')+'</small>'}
  return '<div class="card"><div class="faMh"><b>'+esc(mLabel(m))+'<small class="saC">'+L.length+' ödeme</small></b><div><span>'+esc(fmt(o))+'</span>'+ch+'</div></div>'+L.map(t=>saRow(t,fk)).join('')+'</div>'}).join(''));
 $('saMoreM').hidden=months.length<=saMN}
$('saSeg').onclick=e=>{const b=e.target.closest('[data-sa]');if(b){saMode=b.dataset.sa;renderSa()}};
$('saChips').onclick=e=>{const b=e.target.closest('[data-san]');if(b){saSel=b.dataset.san;saN=15;renderSa()}};
$('saMore').onclick=()=>{saN+=50;renderSa()};$('saMoreM').onclick=()=>{saMN+=6;renderSa()};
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
 y=64;put((X,Y)=>{X.font='800 34px '+FONT;X.textAlign='center';X.fillText('Defterdar',W/2,Y+30)},46);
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
$('dtBody').addEventListener('change',e=>{if(e.target.id!=='dtPhF')return;const t=dtTx;pickPh(e.target,d=>{const b=yBatch(),id=phPut(b,d);b.update(doc(col('tx'),t.id),{ph:id});commit(b);toast('Fotoğraf eklendi');openDt({...t,ph:id})})});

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
$('trForm').onsubmit=e=>{e.preventDefault();const amount=num($('trAmt').value),date=$('trDate').value||today();if(!amount){toast('Aktarılacak tutarı yazın');$('trAmt').focus();return}if(!trA||!trB||trA===trB){toast('Aktarmak için iki ayrı hesap seçin');return}
 const t={kind:'xfer',tr:true,amount,acc:trA,to:trB,accs:[trA,trB],cat:'xfer',date,month:date.slice(0,7),note:$('trNot').value.trim().slice(0,80),by:me.uid,at:Date.now()};
 if(ikizTx($('trForm'),t))return;
 const b=yBatch();b.set(doc(col('tx')),t);applyEff(b,null,t);logIt(b,'add',t);commit(b);$('trSheet').classList.remove('on');toast(fmt(amount)+' aktarıldı · '+acc(trA).name+' › '+acc(trB).name)};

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
   const b=yBatch();b.set(doc(col('tx'),id),t);applyEff(b,null,t);b.update(doc(col('loans'),l.id),new FieldPath('paid',m),id);logIt(b,'add',t,' · '+no+'/'+l.n+' taksit, otomatik');b.commit().catch(e=>{if(e?.code==='permission-denied')odIsle('loans',l.id,ay,id);else loanDone.delete(l.id+ay)});made.push(t)}});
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
 const b=yBatch();if(edLoan){const {paid,...u}=d;b.update(doc(col('loans'),edLoan.id),u)}else b.set(doc(col('loans')),d);b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:edLoan?'edit':'add',kind:'out',cat:'kredi',amount,text:'Kredi '+(edLoan?'güncellendi':'eklendi')+': '+name+' · '+n+' taksit · '+(acc(lnAcc)?.name||'')});commit(b);
 $('lnSheet').classList.remove('on');toast(name+' kaydedildi');subsSoon()};
$('lnDel').onclick=()=>{const l=edLoan;if(!l)return;const {id,...body}=l;const b=yBatch();b.delete(doc(col('loans'),id));commit(b);$('lnSheet').classList.remove('on');
 toast(l.name+' silindi. Ödenen taksitler duruyor.',()=>{const b2=yBatch();b2.set(doc(col('loans'),id),body);commit(b2)})};

/* ---------- toplam varlık ---------- */
let nwL=null,nwAt=0,nwRq=false;
function nwParts(){const cash=accts.filter(cashAcc).reduce((a,x)=>a+(x.balance||0),0),card=accts.filter(a=>a.type==='card').reduce((a,x)=>a+(x.debt||0),0),sv=goals.reduce((a,g)=>a+(g.saved||0),0),ln=loanDebt();return{cash,card,sv,ln,net:r2c(cash+sv-card-ln)}}
// Bir kaydın toplam varlığa etkisi (hesaplar arası aktarma, kart ödemesi ve birikim varlığı değiştirmez)
function nwEff(t){const a=acc(t.acc);if(!a)return 0;if(t.kind==='in')return t.amount;if(t.kind==='out')return loanOf(t)?0:-(t.inst?(t.inst.i===1?t.inst.total:0):t.amount);if(t.kind==='adj')return t.note==='Açılış bakiyesi'?0:a.type==='card'?-t.amount:t.amount;return 0}
function nwHist(){if(!nwL)return[];const nk=today().slice(0,7),now=nwParts().net,L=taze(nwL,()=>true),m0=L.reduce((a,t)=>t.month<a?t.month:a,nk);
 return [...Array(12)].map((_,i)=>shift(nk,i-11)).filter(m=>m>=m0).map(m=>{let v=now;L.forEach(t=>{if(t.month>m)v-=nwEff(t)});loans.forEach(l=>{if(!l.done&&(l.since||'')>m)v+=l.n*l.amount});return{m,v:r2c(v)}})}
function nwLoad(){if(nwRq||(nwL&&Date.now()-nwAt<60e3))return;nwRq=true;const nk=today().slice(0,7);getDocs(query(col('tx'),where('month','in',[...Array(12)].map((_,i)=>shift(nk,i-11))))).then(s=>{nwL=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&t.month);nwAt=Date.now()}).catch(()=>{nwAt=Date.now();nwL=nwL||[]}).finally(()=>{nwRq=false;if(view==='hesaplar')renderNw(true)})}
function renderNw(still){const p=nwParts(),h=nwHist();if(!still)nwLoad();$('nwBig').textContent=fmt(tamLira(p.net));
 const pv=h.length>1?h[h.length-2]:null,df=pv?Math.round(p.net-pv.v):0;$('nwCmp').textContent=pv?(df?'Geçen ay sonuna göre '+sfmt(df):'Geçen ay sonuyla aynı'):'Hesaplar ve birikim eksi borçlar';
 let g='';if(h.length>1){const vs=h.map(x=>x.v),lo=Math.min(...vs),hi=Math.max(...vs),W=320,HH=86,X=i=>12+i*(W-24)/(h.length-1),Y=v=>12+(hi===lo?.5:(hi-v)/(hi-lo))*(HH-24),pt=h.map((x,i)=>X(i).toFixed(1)+' '+Y(x.v).toFixed(1));
  g='<svg viewBox="0 0 '+W+' '+HH+'" role="img" aria-label="'+esc(h.map(x=>mShort(x.m)+' '+fmt(x.v)).join(', '))+'"><path d="M'+pt.join('L')+'L'+X(h.length-1)+' '+HH+'L'+X(0)+' '+HH+'Z" fill="rgba(255,255,255,.1)"/><path d="M'+pt.join('L')+'" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+X(h.length-1)+'" cy="'+Y(p.net)+'" r="4.5" fill="#fff"/></svg><div class="nwX"><span>'+esc(mShort(h[0].m))+'<b>'+esc(fmt(tamLira(h[0].v)))+'</b></span><span>Bugün<b>'+esc(fmt(tamLira(p.net)))+'</b></span></div>'}
 H('nwChart',g);const r=(k,v,c)=>'<div><small>'+k+'</small><b class="'+c+'">'+esc(v)+'</b></div>';
 H('nwRows',r('Hesaplarda',fmt(tamLira(p.cash)),'')+r('Birikim',fmt(tamLira(p.sv)),'')+r('Kart borcu',p.card>0?'−'+fmt(tamLira(p.card)):fmt(tamLira(-p.card)),'')+(p.ln?r('Kredi borcu','−'+fmt(tamLira(p.ln)),''):''))}

/* ---------- kutlama: hedefe ulaşınca ve ayı limitin altında bitirince (her telefonda bir kez) ---------- */
const kutK=()=>'kut-'+(me?.uid||'');
let kutQ=[],kutA=0;
const kutGet=()=>{try{return JSON.parse(localStorage.getItem(kutK())||'null')}catch(e){return null}},kutSet=o=>{try{localStorage.setItem(kutK(),JSON.stringify(o))}catch(e){}};
function kutCheck(){if(!me||!boot?.done||boot.need.size||$('splash'))return;let s=kutGet();const done=goals.filter(g=>g.target&&(g.saved||0)>=g.target),nk=today().slice(0,7),pm=shift(nk,-1);
 if(!s){s={g:done.map(g=>g.id),m:pm};kutSet(s);return}let ch=false;
 done.forEach(g=>{if(s.g.includes(g.id))return;s.g.push(g.id);ch=true;kutQ.push({ic:'trophy',t:'Hedefe ulaştınız',b:g.name,s:fmt(g.target)+' biriktirdiniz. İkinizin de emeğine sağlık.'})});
 const keep=s.g.filter(id=>{const g=goals.find(x=>x.id===id);return g&&(g.saved||0)>=(g.target||0)});if(goals.length&&keep.length!==s.g.length){s.g=keep;ch=true}
 if(month===nk&&s.m<pm){const L=num(house?.limit),o=sums(tx.filter(t=>t.month===pm)).o;s.m=pm;ch=true;if(L&&o>0&&o<=L)kutQ.push({ic:'party-popper',t:MONTHS[+pm.slice(5)-1]+' limitin altında bitti',b:fmt(tamLira(L-o))+' artırdınız',s:fmt(L)+' bütçenin '+fmt(tamLira(o))+' kadarını harcadınız.'})}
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
 H('plList',L.length?L.slice(0,n).map(e=>'<button type="button" class="wkC plR" data-plq="'+esc(e.n)+'">'+ci(e.cat)+'<div><b>'+esc(e.n)+'</b><div class="tr"><i style="width:'+Math.max(2,Math.round(e.s/mx*100))+'%;background:'+(CAT[e.cat]||CAT.diger).c+'"></i></div><small>'+e.c+' kez · ortalama '+esc(fmt(tamLira(e.s/e.c)))+'</small></div><span class="v">'+esc(fmt(tamLira(e.s)))+'</span></button>').join(''):'<p class="empty">Kayıtlara açıklama yazdıkça (Migros, Shell, Eczane) burada toplanır.</p>');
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
 const net=s.i-s.o,hd=net>=0?fmt(tamLira(net))+' artırdınız':fmt(tamLira(-net))+' fazla harcadınız';
 const li=(ic,a,b)=>'<div class="repL"><i>'+gi(ic)+'</i><span><b>'+a+'</b>'+(b?'<small>'+b+'</small>':'')+'</span></div>';
 const mv=(x,c)=>'<div class="wkC">'+ci(x.c)+'<div><b>'+esc(catN(x.c))+'</b><small>'+esc(fmt(tamLira(x.v)))+'</small></div><span class="v '+c+'">'+esc(sfmt(tamLira(x.d)))+'</span></div>';
 H('repBody','<div class="repHd"><small>'+(cur?'Bugüne kadar':'Ayın sonucu')+'</small><b>'+esc(hd)+'</b><span>'+esc(fmt(tamLira(s.i)))+' gelir, '+esc(fmt(tamLira(s.o)))+' gider</span></div>'+
  '<div class="repLs">'+(p.o?li(df>0?'trending-up':'trending-down','Gider '+esc(pn)+' ayına göre '+esc(fmt(Math.abs(Math.round(df))))+(df>0?' arttı':' azaldı'),'%'+Math.abs(Math.round(df/p.o*100))+' fark'+(kz.kis?' · iki ayın ilk '+kz.d+' günü':'')):'')+
  (lim?li('target',s.o<=lim?'Limitin '+esc(fmt(tamLira(lim-s.o)))+' altında':'Limit '+esc(fmt(tamLira(s.o-lim)))+' aşıldı','Aylık limit '+esc(fmt(lim))):'')+
  (big?li('receipt','En büyük harcama: '+esc(big.note||catN(big.cat)),esc(fmt(big.amount)+' · '+dTr(big.date)+' · '+who(big.by))):'')+(pl&&pl.c>1?li('store','En çok gidilen yer: '+esc(pl.n),pl.c+' kez, '+esc(fmt(tamLira(pl.s)))):'')+
  (sv>0?li('piggy-bank','Birikime '+esc(fmt(tamLira(sv)))+' eklendi',''):'')+li('calendar-check',free+' gün günlük harcama yapılmadı','Fatura, abonelik, taksit ve düzenli ödemeler sayılmaz')+'</div>'+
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
 const ms=m=>MONTHS[+m.slice(5)-1]+(a.slice(0,4)!==b.slice(0,4)?' '+m.slice(2,4):''),d=sb.o-sa.o,rw=(n,p,q,inv)=>{const z=Math.round(q-p);return '<tr><td>'+n+'</td><td>'+esc(fmt(tamLira(p)))+'</td><td>'+esc(fmt(tamLira(q)))+'</td><td class="'+(z===0?'':(z>0)!==!!inv?'neg':'pos')+'">'+esc(z?sfmt(z):'0')+'</td></tr>'};
 H('cmBody',!ks.length&&!sa.i&&!sb.i?'<p class="empty">Bu iki ayda kayıt yok.</p>':'<p class="cmTx">'+(sa.o&&sb.o?'<b>'+esc(ms(b))+'</b> gideri, '+esc(ms(a))+' ayından <b class="'+(d>0?'bad':'good')+'">'+esc(fmt(Math.abs(Math.round(d))))+(d>0?' fazla':d<0?' az':'')+'</b>.':'Aylardan birinde gider yok.')+([a,b].includes(today().slice(0,7))?' '+esc(ms(today().slice(0,7)))+' henüz bitmedi, rakamları bugüne kadardır.':'')+'</p><div class="card"><div class="faScroll"><table class="faT cmT"><tr><th></th><th>'+esc(ms(a))+'</th><th>'+esc(ms(b))+'</th><th>Fark</th></tr>'+rw('Gelir',sa.i,sb.i,true)+rw('Gider',sa.o,sb.o)+rw('Net',sa.i-sa.o,sb.i-sb.o,true)+'</table></div></div>'+
  '<div class="faHd repH">Kategori kategori</div><div class="cmK"><span><i style="background:color-mix(in srgb,var(--ink) 30%,transparent)"></i>'+esc(ms(a))+'</span><span><i style="background:var(--acc)"></i>'+esc(ms(b))+'</span></div><div class="card">'+ks.map(k=>{const z=Math.round(k.b-k.a);return '<div class="wkC cmR">'+ci(k.c)+'<div><b>'+esc(catN(k.c))+'</b><div class="tr"><i style="width:'+k.a/mx*100+'%;background:color-mix(in srgb,var(--ink) 30%,transparent)"></i></div><div class="tr"><i style="width:'+k.b/mx*100+'%;background:var(--acc)"></i></div><small>'+esc(fmt(tamLira(k.a)))+' → '+esc(fmt(tamLira(k.b)))+'</small></div><span class="v '+(z>0?'bad':z<0?'good':'')+'">'+esc(z?sfmt(z):'Aynı')+'</span></div>'}).join('')+'</div>')}

/* ---------- ayın ve yılın filmi ---------- */
let fmS=[],fmI=0,fmT0=0,fmEl=0,fmRq=0,fmHold=false;const FMS=6000;
async function openFilm(k){const yil=k.length===4;let L,P=[];toast('Film hazırlanıyor…');
 try{if(yil)L=await loadYear(+k);else{const a=await txOf([shift(k,-1),k]);L=a.filter(t=>t.month===k);P=a.filter(t=>t.month<k)}}catch(e){toast('Film için internet bağlantısı gerekir');return}hideToast();
 const nk=today().slice(0,7);if(yil)L=L.filter(t=>t.month<=nk);const O=outs(L),s=sums(L);if(O.length<3){toast('Film için henüz yeterli kayıt yok');return}
 const nm=yil?k:MONTHS[+k.slice(5)-1],S=[],V=O.filter(t=>!isFixed(t)),A=(bg,ic,t,b,x)=>S.push({bg,ic,t,b,x}),ks=topOf(byCat(L)),ft=n=>fmt(tamLira(n));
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
 if(month===nk)h.push(...ek11());if(month===nk){const yy=mo===11&&d>=28?y:mo===0&&d<=10?y-1:0;if(yy&&tx.some(t=>t.kind==='out'&&t.month.slice(0,4)===String(yy)))h.push(card('yil'+yy,'clapperboard',yy+' filminiz hazır','Yılın öne çıkanları, bir dakikada','<button type="button" class="payBtn" data-film="'+yy+'">Filmi izle</button>'));
  if(m&&has(m))h.push(card('ay'+m,'file-text',MONTHS[+m.slice(5)-1]+' raporu hazır','Ne değişti, nereye gitti, ne arttı','<button type="button" class="payBtn" data-rep="'+m+'">Raporu aç</button><button type="button" class="payBtn alt" data-film="'+m+'">Filmi izle</button>'));
  const q=askSub();if(q)h.push('<div class="ekC">'+subCi(q)+'<span class="mid"><b>'+esc(q.name)+': hâlâ kullanıyor muyuz?</b><small>'+esc(fmt(q.amount))+(q.per==='y'?' / yıl':' / ay · yılda '+esc(fmt(tamLira(q.amount*12))))+'</small></span><div class="ekB"><button type="button" class="payBtn" data-asky="'+esc(q.id)+'">Kullanıyoruz</button><button type="button" class="payBtn alt" data-askn="'+esc(q.id)+'">Vazgeçelim</button></div></div>')}
 if(month===nk)h.push(...ek11Son());H('ozEk',h.filter(Boolean).slice(0,1).join(''))}
$('ozEk').onclick=e=>{const g=k=>e.target.closest('[data-'+k+']')?.dataset[k];let v;if(v=g('ekx')){try{localStorage.setItem('gizle-'+v,'1')}catch(x){}renderEk();toast('Raporlar sekmesinden her zaman açabilirsiniz')}else if(v=g('rep'))openRep(v);else if(v=g('film'))openFilm(v);else if(v=g('asky')){updateDoc(doc(col('subs'),v),{askAt:Date.now(),askBy:me.uid}).catch(fail);toast('Üç ay sonra yeniden sorulur')}
 else if(v=g('askn')){const s=subs.find(x=>x.id===v);if(!s)return;const o={active:s.active!==false,askAt:s.askAt||null},b=yBatch();b.update(doc(col('subs'),v),{active:false,askAt:Date.now(),askBy:me.uid});b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:'edit',kind:'out',cat:'abonelik',amount:s.amount,text:'Abonelik duraklatıldı: '+s.name});commit(b);
  toast('Duraklatıldı. Yılda '+fmt(tamLira(subMonthly(s)*12))+' kazanç. '+s.name+' üyeliğini iptal etmeyi unutmayın',()=>updateDoc(doc(col('subs'),v),o).catch(fail))}};
const askSub=()=>subs.some(s=>Date.now()-(+s.askAt||0)<6*864e5)?null:subs.filter(s=>s.active!==false&&Date.now()-Math.max(+s.askAt||0,+s.at||0)>90*864e5).sort((a,b)=>subMonthly(b)-subMonthly(a))[0]||null;

/* ---------- PDF rapor: tek A4 sayfa, telefonda hazırlanır ---------- */
function pdfOf(jpg,w,h){const te=new TextEncoder(),ps=[],off=[];let n=0;const add=x=>{const u=typeof x==='string'?te.encode(x):x;ps.push(u);n+=u.length},ob=(i,a,st)=>{off[i]=n;add(i+' 0 obj\n'+a+'\n');if(st){add('stream\n');add(st);add('\nendstream\n')}add('endobj\n')};
 add('%PDF-1.4\n%\u00e2\u00e3\n');ob(1,'<</Type/Catalog/Pages 2 0 R>>');ob(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');ob(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
 ob(4,'<</Type/XObject/Subtype/Image/Width '+w+'/Height '+h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>',jpg);const c='q 595 0 0 842 0 0 cm /I Do Q';ob(5,'<</Length '+c.length+'>>',te.encode(c));
 const x=n;add('xref\n0 6\n0000000000 65535 f \n'+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF');const out=new Uint8Array(n);let i=0;ps.forEach(p=>{out.set(p,i);i+=p.length});return out}
async function repCanvas(m){await fontHazir();const ms=[...Array(6)].map((_,i)=>shift(m,i-5)),L=await txOf(ms),M=L.filter(t=>t.month===m),s=sums(M),kz=kiyas(L,m),p=sums(kz.prev),W=1240,Hh=1754,P=84,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d'),I='#1b1712',G='#776d62',ft=n=>fmt(tamLira(n));
 const T=(t,X,Y,z=24,w=500,a='left',f=I,mw)=>{x.font=w+' '+z+'px '+FONT;x.textAlign=a;x.fillStyle=f;let q=String(t);if(mw){while(q.length>1&&x.measureText(q).width>mw)q=q.slice(0,-1);if(q!==String(t))q=q.trimEnd()+'…'}x.fillText(q,X,Y)},R=(X,Y,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect?x.roundRect(X,Y,Math.max(0,w),h,r):x.rect(X,Y,Math.max(0,w),h);x.fill()};
 R(0,0,W,Hh,0,'#fff');T('Defterdar',P,120,44,800,'left',I,760);T(mLabel(m)+' raporu',P,162,26,500,'left',G);T(dTr(today())+' '+(new Date().getFullYear())+' tarihinde hazırlandı',W-P,162,20,500,'right',G);
 const bw=(W-2*P-40)/3;[['Gelir',ft(s.i),'#1f7a4d'],['Gider',ft(s.o),'#c8301f'],['Net',sfmt(tamLira(s.i-s.o)),I]].forEach(([a,b,f],i)=>{const X=P+i*(bw+20);R(X,200,bw,130,20,'#f5f2ee');T(a,X+26,244,22,500,'left',G);T(b,X+26,298,38,700,'left',f,bw-50)});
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
 T('Evinizin dijital defterdarı',P,Hh-54,18,500,'left',G);T(outs(M).length+' gider, '+M.filter(t=>t.kind==='in').length+' gelir kaydı',W-P,Hh-54,18,500,'right',G);return c}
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
$('sikL').onclick=e=>{const bt=e.target.closest('[data-sik]');if(!bt)return;const x=sikList().find(y=>y.k===bt.dataset.sik);if(!x)return;const b=yBatch();
 if(sikEdit){b.set(doc(col('sik'),x.k),{name:x.name,n:x.n,at:x.at,hid:true},{merge:true});commit(b);return}
 b.set(doc(col('list')),{name:x.name,done:false,by:me.uid,at:Date.now()});if(sikDocs.some(y=>y.id===x.k))sikAdd(b,[x.name]);else b.set(doc(col('sik'),x.k),{name:x.name,n:x.n+1,at:Date.now(),hid:false});commit(b);if(navigator.vibrate)navigator.vibrate(8);
 notifyPartner('list',{t:(first(pName(me.uid))||'Eşiniz')+' alışveriş listesine ekledi',b:x.name},'list')};

/* ---------- araç defteri ---------- */
const CARD=[['muayene','Muayene','clipboard-check','#2d62a8'],['sigorta','Trafik sigortası','shield','#0d7770'],['kasko','Kasko','shield-check','#6a35b8'],['vergi','Araç vergisi','landmark','#8a5a16'],['bakim','Bakım','wrench','#bd4b12']];
const crI=(i,c)=>'<i class="crI" style="--t:'+c+'">'+gi(i)+'</i>';
const yakKat=()=>{const S=new Set(Object.values(CAT).filter(c=>c&&c.kind!=='in'&&/^yak[ıi]t$|ara[çc].*yak[ıi]t|yak[ıi]t.*ara[çc]|benzin|motorin/.test(String(c.n||'').trim().toLocaleLowerCase('tr'))).map(c=>c.id));if(!CAT.ulasim)S.add('ulasim');return S};
function aracOf(t,K){if(t.car&&cars.some(c=>c.id===t.car))return t.car;return t.kind==='out'&&cars.length===1&&(K||yakKat()).has(t.cat)?cars[0].id:t.car||null}
let carTx=[],carAt=0,carRq=false,evMode='fa';
function carLoad(force){if(!cars.length||carRq||(!force&&Date.now()-carAt<60e3))return;carRq=true;Promise.all([getDocs(query(col('tx'),where('car','in',cars.slice(0,10).map(c=>c.id)))),yakKat().size?getDocs(query(col('tx'),where('cat','in',[...yakKat()].slice(0,10)))):{docs:[]}]).then(([s,s2])=>{const G=new Set(s.docs.map(d=>d.id));carTx=[...s.docs,...s2.docs.filter(d=>!G.has(d.id))].map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number');carAt=Date.now()}).catch(()=>{carAt=Date.now()}).finally(()=>{carRq=false;if(view==='faturalar'&&evMode==='ar')renderCars(true)})}
function carList(id){const m={};carTx.forEach(t=>m[t.id]=t);Object.keys(m).forEach(k=>{if(canliAy(m[k].month))delete m[k]});const K=yakKat();tum().forEach(t=>{if(t.car||K.has(t.cat))m[t.id]=t});return Object.values(m).filter(t=>aracOf(t,K)===id).sort((a,b)=>a.date.localeCompare(b.date)||(a.km||0)-(b.km||0))}
// Tüketim: iki dolu depo arasında alınan litre / gidilen km
function carStats(id,V){const L=V?[...V].sort((a,b)=>a.date.localeCompare(b.date)):carList(id),F=L.filter(t=>t.lt&&t.km&&t.car===id).sort((a,b)=>a.km-b.km),seg=[];let st=null,lt=0,tl=0;
 F.forEach(t=>{if(st){lt+=t.lt;tl+=t.amount}if(t.full!==false){if(st&&t.km>st.km)seg.push({km:t.km-st.km,lt,tl,date:t.date});st=t;lt=0;tl=0}});
 const S=seg.filter(s=>{const v=s.lt/s.km*100;return v>1&&v<40}),km=S.reduce((a,s)=>a+s.km,0),sl=S.reduce((a,s)=>a+s.lt,0),st2=S.reduce((a,s)=>a+s.tl,0),y=today().slice(0,4);
 return{L,seg:S,last:S.length?S[S.length-1].lt/S[S.length-1].km*100:null,avg:km?sl/km*100:null,per:km?st2/km:null,km:Math.max(0,...L.map(t=>t.car===id&&t.km||0)),ay:L.filter(t=>(t.month||t.date.slice(0,7))===today().slice(0,7)&&t.kind==='out').reduce((a,t)=>a+t.amount,0),year:L.filter(t=>t.date.startsWith(y)&&t.kind==='out').reduce((a,t)=>a+t.amount,0),fuel:F}}
const dPill=d=>{const f=dayDiff(d);return '<span class="pill '+(f<0?'late':f<=30?'soon':'ok')+'">'+(f<0?(-f)+' gün geçti':f===0?'Bugün':f<365?f+' gün kaldı':Math.floor(f/365)+' yıldan fazla')+'</span>'};
const carIc=()=>'<span class="ci gl" style="--c:#24406e">'+gi('car')+'</span>';
// Beyaz ya da saydam zeminli görsel kırpılıp stüdyo zeminine oturur; çevreli fotoğraf kartı kaplar
async function carImg(f){const url=URL.createObjectURL(f);try{const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});
 const k=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight)),W=Math.max(1,Math.round(img.naturalWidth*k)),Hh=Math.max(1,Math.round(img.naturalHeight*k)),c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,W,Hh);x.drawImage(img,0,0,W,Hh);
 const D=x.getImageData(0,0,W,Hh).data,bey=(i,j)=>{const o=(j*W+i)*4;return D[o]>244&&D[o+1]>244&&D[o+2]>244};let n=0,w=0;for(let i=0;i<W;i+=3){n+=2;w+=bey(i,0)+bey(i,Hh-1)}for(let j=0;j<Hh;j+=3){n+=2;w+=bey(0,j)+bey(W-1,j)}
 const studyo=w/n>.94;let a=0,b=0,cw=W,ch=Hh;if(studyo){let l=W,r=0,t=Hh,m=0;for(let j=0;j<Hh;j++)for(let i=0;i<W;i++)if(!bey(i,j)){if(i<l)l=i;if(i>r)r=i;if(j<t)t=j;if(j>m)m=j}if(r>l&&m>t){a=l;b=t;cw=r-l+1;ch=m-t+1}}
 let q=.86,z=Math.min(1,1100/cw),d='';for(let i=0;i<7;i++){const o=document.createElement('canvas');o.width=Math.max(1,Math.round(cw*z));o.height=Math.max(1,Math.round(ch*z));const y=o.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,o.width,o.height);y.imageSmoothingQuality='high';y.drawImage(c,a,b,cw,ch,0,0,o.width,o.height);d=o.toDataURL('image/jpeg',q);if(d.length<240000)break;z*=.86;q=Math.max(.6,q-.05)}
 if(d.length>900000)throw new Error('big');return{d,s:studyo}}finally{URL.revokeObjectURL(url)}}
// Hakan'ın aracı: adında Megane geçen araçta, kendi fotoğrafı eklenmemişse bu görsel çıkar
const ARAC_G=[[/m[eé]gane?/i,'data:image/webp;base64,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pyUF7qRmYWN0aW9ueB1jb20uYW50aHJvcGljLmNsYXVkZS5wcm92aWRlZGpwYXJhbWV0ZXJzoXgfY29tLmFudGhyb3BpYy5vcmlnaW4tY29uZmlkZW5jZWd1bmtub3dua2Rlc2NyaXB0aW9ueGZDbGF1ZGUgcHJvdmlkZWQgdGhpcyBmaWxlIGF0IHRoZSByZXF1ZXN0IG9mIGEgdXNlciBhbmQgbWF5IGhhdmUgY3JlYXRlZCBvciBtb2RpZmllZCB0aGUgZmlsZSBjb250ZW50cy5tc29mdHdhcmVBZ2VudKFkbmFtZWZDbGF1ZGVyYWxsQWN0aW9uc0luY2x1ZGVk9QAAAMhqdW1iAAAAQGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaGFzaC5kYXRhAAAAABhjMnNopceN5Nl3WWbieIYg7/8xagAAAIBjYm9ypWNhbGdmc2hhMjU2Y3BhZEwAAAAAAAAAAAAAAABkaGFzaFgguZUZGF87WCSyqkfM6rWCtymF0TXF0qUFm/qycJXaNZZkbmFtZW5qdW1iZiBtYW5pZmVzdGpleGNsdXNpb25zgaJlc3RhcnQZTpZmbGVuZ3RoGRaHAAACPmp1bWIAAAAnanVtZGMyY2wAEQAQgAAAqgA4m3EDYzJwYS5jbGFpbS52MgAAAAIPY2JvcqVjYWxnZnNoYTI1NmlzaWduYXR1cmV4TXNlbGYjanVtYmY9L2MycGEvdXJuOmMycGE6NTUxMzA5ZDAtZjAyNy00OTdhLTgzMTYtZTNiZmM3MzhiY2FjL2MycGEuc2lnbmF0dXJlamluc3RhbmNlSUR4LHhtcDppaWQ6MmY2ZTAzYmItM2E4ZC00ZDVmLWFjODQtNDFmMTViNjcxNWJhcmNyZWF0ZWRfYXNzZXJ0aW9uc4OiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIEwAMRyPyuWWxmHIYDN+rXZKhjmSNCAy7J1wxH+nJQXuomN1cmx4KnNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuYWN0aW9ucy52MmRoYXNoWCACibrgBSr3Nv7LuPP/kIuznXbhATMsmQKHDhvyhsI89aJjdXJseClzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmhhc2guZGF0YWRoYXNoWCAdOEeytL8/ZeJe9RJfRH48fncSj0gEsghMstKfi1MdznRjbGFpbV9nZW5lcmF0b3JfaW5mb6NkbmFtZW9BbnRocm9waWMgRmlsZXNndmVyc2lvbmUxLjAuMGtzcGVjVmVyc2lvbmUyLjQuMAAAEDhqdW1iAAAAKGp1bWRjMmNzABEAEIAAAKoAOJtxA2MycGEuc2lnbmF0dXJlAAAAEAhjYm9y0oRZAhKiASYYIVkCCjCCAgYwggGNoAMCAQICFEDloAruwjnQvriD+gZCBT1nVRMAMAoGCCqGSM49BAMDMEkxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMS4wLAYDVQQDEyVBbnRocm9waWMgQ29udGVudCBDcmVkZW50aWFscyBSb290IENBMB4XDTI2MDgwNzE4NDM1NloXDTI4MDgwNjE5NDM1NlowRDEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxKTAnBgNVBAMTIEFudGhyb3BpYyBDbGF1ZGUgQ29udGVudCBTaWduaW5nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEmHoKa8tQGAUU1TS9QqU5W0Tp2N3XsvlK7BfQt6YWKwEzd2R3/dzKPEUDdCjlLjp9fT+KFjRVnuZ9v0oXvTe3k6NYMFYwDgYDVR0PAQH/BAQDAgeAMBUGA1UdJQQOMAwGCisGAQQBg+heAgEwDAYDVR0TAQH/BAIwADAfBgNVHSMEGDAWgBTOUeIEgU5kWyP448TPmj6cwddcwjAKBggqhkjOPQQDAwNnADBkAjAxcx0UngF60stVjs5G4T2eiptsBk5mf9oCtfJPAUBl8qs/PEXa8+gk1/X5QJ2DVcYCMHBfXN31YapiSqYvlIWrDVDJKOvXMl+kkz37Wt0PBI8sw486Mq6JeOhT+lRR4b1HCaFjcGFkWQ2eAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA9lhAFgT+FBcnVRSwq7NFyoyVlbYicm3yMB4BtN5g8GifhvtuRzW/k/rR1w9Du1g1jzrfVb4mMf0vzIivx1MOP5eLOwA=']],carVar=n=>ARAC_G.find(x=>x[0].test(n||''))?.[1]||'';
const carPhQ={};
function carG(c){const v=c.ph?'':carVar(c.name);if(v)return '<figure class="arF st"><img src="'+v+'" alt="'+esc(c.name)+'" decoding="async"></figure>';if(!c.ph)return '';const d=phCache[c.ph];if(!d){if(!carPhQ[c.ph]){carPhQ[c.ph]=1;phGet(c.ph).then(r=>{if(r&&view==='faturalar'&&evMode==='ar')renderCars(true)}).catch(()=>{}).finally(()=>setTimeout(()=>delete carPhQ[c.ph],8000))}return '<figure class="arF bos" aria-hidden="true"></figure>'}
 return '<figure class="arF'+(c.phS?' st':'')+'"><img src="'+d+'" alt="'+esc(c.name)+'" decoding="async"></figure>'}
function yakBos(){if(cars.length<2)return '';const K=yakKat(),m={};carTx.forEach(t=>{if(!canliAy(t.month))m[t.id]=t});tum().forEach(t=>m[t.id]=t);const y=today().slice(0,4),L=Object.values(m).filter(t=>t.kind==='out'&&K.has(t.cat)&&t.date.startsWith(y)&&!cars.some(c=>c.id===t.car));
 return L.length?'<p class="note">Bu yıl '+L.length+' yakıt gideri ('+esc(fmt(tamLira(L.reduce((a,t)=>a+t.amount,0))))+') hiçbir araca bağlı değil. Hareketler’de sola kaydırıp Düzenle ile aracını seçebilirsiniz.</p>':''}
function renderCars(still){if(!still)carLoad();H('carList',cars.length?cars.map(c=>{const s=carStats(c.id),km=carKm(c,s),T=(a,b,i,cl)=>'<div>'+crI(i,cl)+'<small>'+a+'</small><b>'+b+'</b></div>';
  return '<div class="card">'+carG(c)+'<div class="swW"><div class="row swR" data-peek>'+carIc()+'<span class="mid"><b>'+esc(c.name)+'</b><small>'+([c.plate,km?NF0.format(km)+' km':''].filter(Boolean).map(x=>'<span class="nb">'+esc(x)+'</span>').join(' ')||'Bilgi girilmedi')+'</small></span><button type="button" class="payBtn" data-caradd="'+esc(c.id)+'">'+gi('fuel')+'<span>Yakıt ekle</span></button></div><button type="button" class="swAct" data-swedit="car:'+esc(c.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'+
  '<div class="wkSum carS">'+T('100 km’de',s.avg?NF1.format(s.avg)+' lt':'—','fuel','#bd4b12')+T('Km başı yakıt',s.per?fmt(r2c(s.per)):'—','route','#2d62a8')+T('Bu yıl araca',fmt(tamLira(s.year)),'wallet','#1b7d50')+T('Bu ay araca',fmt(tamLira(s.ay)),'calendar-days','#6a35b8')+'</div>'+
  (s.avg?'<p class="note" style="margin:0 0 10px">Son depo: 100 km’de '+NF1.format(s.last)+' litre'+(s.seg.length>1?(s.last>s.avg*1.05?', ortalamanın üstünde.':s.last<s.avg*.95?', ortalamanın altında.':', ortalama düzeyde.'):'.')+'</p>':'<p class="note" style="margin:0 0 10px">Tüketim, litre ve kilometre yazılan iki dolu depodan sonra hesaplanır.</p>')+
  (s.L.length?'<details class="carH"><summary>Yakıt ve araç harcamaları ('+s.L.length+')</summary>'+[...s.L].reverse().slice(0,40).map(t=>'<div class="carD">'+(t.lt||(!t.bk&&yakKat().has(t.cat))?crI('fuel','#bd4b12'):(b=>crI(b?TIP[tipOf(b)].i:'wrench',b?TIP[tipOf(b)].c:'#4a5a70'))(bkRec(t)))+'<span>'+esc(t.note||catN(t.cat))+'<small>'+esc([dTr(t.date),t.lt?NF2.format(t.lt)+' lt':'',t.km?NF0.format(t.km)+' km':''].filter(Boolean).join(' · '))+'</small></span><b>'+esc(fmt(t.amount))+'</b></div>').join('')+'</details>':'')+'</div>'+vgPanel(c)+sgPanel(c)+bkPanel(c,km)}).join('')+yakBos():'<div class="card"><p class="empty">Aracınızı ekleyin; yakıt aldıkça litre ve kilometreyi yazın, tüketimi ve km başı maliyeti görün.</p></div>')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-caradd]');if(b)openTx(null,{kind:'out',cat:CAT.ulasim&&!CAT.ulasim.hidden?'ulasim':undefined,car:b.dataset.caradd})});
$('evSeg').onclick=e=>{const b=e.target.closest('[data-ev]');if(b){evMode=b.dataset.ev;renderEv()}};
function renderEv(){document.querySelectorAll('#evSeg button').forEach(b=>b.classList.toggle('on',b.dataset.ev===evMode));$('evFa').hidden=evMode!=='fa';$('evAr').hidden=evMode!=='ar';$('evGa').hidden=evMode!=='ga';$('evTa').hidden=evMode!=='ta';if(evMode==='ta')renderTh();if(evMode==='ar')renderCars();if(evMode==='ga')renderWarr()}
let edCar=null;
function openCar(c){edCar=c||null;$('carT').textContent=c?'Aracı düzenle':'Araç ekle';$('carDel').hidden=!c;$('caName').value=c?.name||'';$('caPlate').value=c?.plate||'';$('caKm').value=c?.km||'';CARD.forEach(([k])=>$('ca_'+k).value=c?.[k]||'');$('caBKm').value=kmV(c?.bakimKm);$('caKm').value=kmV(c?.km);caPh=null;drawCaPh();openSheet('carSheet')}
let caPh=null;
function drawCaPh(){const has=caPh?.d||(!caPh?.del&&edCar?.ph),d=caPh?.d||(has&&phCache[edCar.ph])||carVar($('caName').value);$('caPhT').textContent=has?'Değiştir':'Ekle';$('caPhD').hidden=!has;const im=$('caIm');im.hidden=!d;if(d)im.src=d;else im.removeAttribute('src')}
$('caName').addEventListener('input',()=>drawCaPh());
$('caFile').onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{caPh=await carImg(f);drawCaPh()}catch(x){toast('Bu fotoğraf açılamadı, başka bir fotoğraf deneyin')}};
$('caPhD').onclick=e=>{e.preventDefault();e.stopPropagation();caPh=edCar?.ph?{del:true}:null;drawCaPh()};
$('addCar').onclick=()=>openCar();
$('carForm').onsubmit=e=>{e.preventDefault();const name=$('caName').value.trim().slice(0,30);if(!name)return $('caName').focus();const d={name,plate:$('caPlate').value.trim().toLocaleUpperCase('tr').slice(0,12)||null,km:Math.round(num($('caKm').value))||null,by:edCar?.by||me.uid,at:edCar?.at||Date.now()};CARD.forEach(([k])=>d[k]=$('ca_'+k).value||null);d.bakimKm=Math.round(num($('caBKm').value))||null;d.bakimD=edCar?.bakimD||null;d.vergiT=d.vergi&&edCar?.vergiT||null;
 const b=yBatch();d.ph=caPh?.d?phPut(b,caPh.d):caPh?.del?null:edCar?.ph||null;d.phS=caPh?.d?caPh.s:caPh?.del?null:edCar?.phS||null;if(edCar?.ph&&edCar.ph!==d.ph)b.delete(doc(col('photos'),edCar.ph));b.set(edCar?doc(col('cars'),edCar.id):doc(col('cars')),d);commit(b);$('carSheet').classList.remove('on');toast(name+' kaydedildi')};
$('carDel').onclick=()=>{const {id,...body}=edCar;const b=yBatch();b.delete(doc(col('cars'),id));commit(b);if(body.ph)setTimeout(()=>{if(cars.some(c=>c.id===id))return;const b3=yBatch();b3.delete(doc(col('photos'),body.ph));commit(b3)},9000);$('carSheet').classList.remove('on');toast(body.name+' silindi. Yakıt kayıtları duruyor.',()=>{const b2=yBatch();b2.set(doc(col('cars'),id),body);commit(b2)})};
// kayıt panelinde araç alanı
let fCar=null,fCarK=false;
const carCat=()=>cat==='ulasim'||['⛽','🚗','🔧','🅿️','🅿'].includes(CAT[cat]?.em);
function drawCarF(){const show=kind==='out'&&cars.length&&(!!fCar||carCat());$('carW').hidden=!show;if(!show)return;
 const S=cars.find(c=>c.id===fCar),k1=(c,x)=>crI('car','#2d62a8')+'<span><b>'+esc(c?c.name:'Silinmiş araç')+'</b>'+(c?.plate?'<small>'+esc(c.plate)+'</small>':'')+'</span>'+(x||'');
 H('fCar',cars.length===1||fCarK?(fCar?'<div class="fcT">'+k1(S)+'</div>':'<button type="button" class="fcT" data-fcar="'+esc(cars[0].id)+'">'+k1(cars[0],'<em>Bu araca bağla</em>')+'</button>'):'<p class="fcL">Hangi araç</p><div class="fcG">'+cars.map(c=>'<button type="button" class="'+(c.id===fCar?'on':'')+'" data-fcar="'+esc(c.id)+'" aria-pressed="'+(c.id===fCar)+'">'+k1(c)+'</button>').join('')+'</div>');$('carX').hidden=!S;
 if(S){const L=carList(S.id).filter(t=>t.km&&t.car===S.id&&t.id!==editing?.id),k=Math.max(+S.km||0,...L.map(t=>t.km));$('fKm').placeholder=k?'Son: '+NF0.format(k):'Örn. 84500'}}
$('fCar').onclick=e=>{const b=e.target.closest('[data-fcar]');if(!b||fCarK)return;fCar=fCar===b.dataset.fcar?null:b.dataset.fcar;drawCarF()};
$('fLt').addEventListener('input',()=>{const l=numL($('fLt').value),a=amtVal();$('ltN').textContent=l&&a?'Litresi '+fmt(r2c(a/l)):''});

/* ---------- ayrıntılı işlem kaydı: her yazım, önceki ve yeni hâliyle ---------- */
const LG_T={tx:['Gelir ve gider','arrow-left-right','#4a5a70'],bills:['Fatura','receipt','#c0392b'],subs:['Abonelik','repeat','#b3266b'],recur:['Düzenli işlem','calendar-check','#6a35b8'],loans:['Kredi','landmark','#6a35b8'],goals:['Birikim hedefi','target','#1c7a4d'],accounts:['Hesap','wallet','#2d62a8'],cars:['Araç','car','#2d62a8'],bakim:['Araç defteri','wrench','#bd4b12'],warr:['Garanti','shield-check','#0d7770'],taah:['Taahhüt','file-signature','#6a35b8'],list:['Alışveriş listesi','shopping-cart','#a86a10'],bekle:['Bekleme odası','hourglass','#7a5bb0'],yorum:['Yorum','message-circle','#2d62a8'],degdi:['İyi ki mi, keşke mi','scale','#a8487f'],kapsul:['Zaman kapsülü','mail','#8a5a16'],ayar:['Ayarlar','settings','#57534c']};
const LG_G=[['all','Tümü','layout-grid'],['para','Gelir ve gider','arrow-left-right',['tx','yorum','degdi']],['fat','Fatura ve abonelik','receipt',['bills','subs','recur','loans','taah']],['hes','Hesap ve birikim','wallet',['accounts','goals','hes','kapsul']],['arac','Araç ve garanti','car',['cars','bakim','warr']],['list','Alışveriş','shopping-cart',['list','bekle']],['ayar','Ayarlar','settings',['ayar']]];
const LG_A={add:['Eklendi','plus','Eklenen'],edit:['Düzeltildi','pencil','Düzeltilen'],del:['Silindi','x','Silinen'],geri:['Geri alındı','history','Geri alınan']};
const lgD=k=>{if(!k)return'';const[y,m,d]=String(k).split('-').map(Number);return d?d+' '+MONTHS[m-1]+' '+y:MONTHS[m-1]+' '+y},lgH=id=>id?acc(id)?.name||'Silinmiş hesap':'',lgC=id=>CAT[id]?.n||'',lgK=n=>+n?NF0.format(n)+' km':'',lgM=n=>n==null||n===''?'':fmt(+n||0),lgAr=id=>cars.find(c=>c.id===id)?.name||(id?'Silinmiş araç':'');
const LG_F={
 tx:t=>[['İşlem',{in:'Gelir',out:'Gider',xfer:t.tr?'Hesaplar arası aktarma':'Kart borcu ödemesi',goal:t.amount<0?'Birikimden çekilen':'Birikime eklenen',adj:'Bakiye düzeltme'}[t.kind]||'Kayıt'],['Tutar',t.kind==='adj'?sfmt(t.amount):fmt(Math.abs(t.inst?.total||t.amount))],['Kategori',['in','out'].includes(t.kind)?lgC(t.cat)||'Silinmiş kategori':''],['Açıklama',t.note],['Hedef',t.kind==='goal'?goals.find(g=>g.id===t.goal)?.name:''],['Tarih',lgD(t.date)],[t.kind==='xfer'?'Çıkan hesap':'Hesap',lgH(t.acc)||'Eski ödeme, bakiye değişmez'],[t.tr?'Giren hesap':'Ödenen kart',t.kind==='xfer'?lgH(t.to):''],['Adet ve birim fiyat',t.qty&&t.unit?t.qty+' × '+fmt(t.unit):''],['Taksit',t.inst?t.inst.n+' × '+fmt(t.amount):''],['Araç',lgAr(t.car)],['Litre',t.lt?NF2.format(t.lt)+' lt':''],['Kilometre',lgK(t.km)],['Etiketler',(t.tags||[]).join(', ')],['Fiş fotoğrafı',t.ph?'Var':''],['Taahhüt',thAdi(t)]],
 bills:b=>[['Fatura',b.name],['Tahmini tutar',lgM(b.amount)],['Son ödeme günü',b.dueDay?'Ayın '+b.dueDay+'. günü':'']],
 subs:s=>[['Abonelik',s.name],['Tutar',lgM(s.amount)],['Dönem',s.per==='y'?'Yılda bir':'Her ay'],['Ödeme günü',s.day?(s.per==='y'&&s.mon?s.day+' '+MONTHS[s.mon-1]:'Ayın '+s.day+'. günü'):''],['Hesap',lgH(s.acc)],['Durum',s.active===false?'Duraklatıldı':'Aktif']],
 recur:r=>[['Düzenli işlem',r.note||lgC(r.cat)],['Tür',r.kind==='in'?'Gelir':'Gider'],['Tutar',lgM(r.amount)],['Kategori',lgC(r.cat)],['Gün',r.day?'Ayın '+r.day+'. günü':''],['Hesap',lgH(r.acc)]],
 loans:l=>[['Kredi',l.name],['Aylık taksit',lgM(l.amount)],['Taksit sayısı',l.n],['Önceden ödenen',l.done?l.done+' taksit':''],['Ödeme günü',l.day?'Ayın '+l.day+'. günü':''],['Hesap',lgH(l.acc)]],
 goals:g=>[['Hedef',g.name],['Hedef tutar',lgM(g.target)],['Hedef tarihi',lgD(g.by)],['İkimizin sözü',g.soz?lgD(dKey(new Date(g.soz.at))):g.sozI?'Birlikte başlatılacak':'']],
 accounts:a=>[['Hesap',a.name],['Hesap türü',a.type==='card'?'Kredi kartı':'Nakit / banka'],['Kart limiti',a.type==='card'?lgM(a.limit):''],['Hesap kesim günü',a.cut],['Son ödeme günü',a.due]],
 cars:c=>[['Araç',c.name],['Plaka',c.plate],['Kilometre',lgK(c.km)],['Muayene bitişi',lgD(c.muayene)],['Trafik sigortası bitişi',lgD(c.sigorta)],['Kasko bitişi',lgD(c.kasko)],['Vergi son ödeme günü',lgD(c.vergi)],['Vergi tutarı',lgM(c.vergiT)],['Sonraki bakım tarihi',lgD(c.bakim)],['Sonraki bakım kilometresi',lgK(c.bakimKm)],['Fotoğraf',c.ph?'Var':'']],
 bakim:x=>[['İşlem',TIP[tipOf(x)]?.n],['Vergi dönemi',vgAd(x.don)],['Sonraki taksit tutarı',lgM(x.nextCost)],['Araç',lgAr(x.car)],['Tarih',lgD(x.date)],['Kilometre',lgK(x.km)],['Yapılanlar',(x.items||[]).map(i=>i.n+(i.d?' ('+i.d+')':'')).join(', ')],[TIP[tipOf(x)]?.shop||'Yer',x.shop],['Tutar',x.cost?fmt(x.cost):''],['Hesap',x.cost?lgH(x.acc)||'Eski ödeme, bakiye değişmez':''],['Taksit',x.inst>1?x.inst+' taksit':''],['Not',x.note],['Sıradaki kilometre',lgK(x.nextKm)],['Sıradaki tarih',lgD(x.nextDate)]],
 taah:x=>[['Taahhüt',x.name],['Tür',thT(x)[0]],['Firma ya da kişi',x.firma],['Tutar',x.amount?thFy(x):''],['Başlangıç',lgD(x.start)],['Bittiği gün',lgD(x.until)],['Ödemeler',x.bag?thBul(x.bag)?.ad||'Yeni açılan '+(TH_K[x.bag.split(':')[0]]?.[0]||'kayıt'):x.per==='y'?'Yılda bir gider':'Elle ekleniyor'],['Önceki dönemler',(x.past||[]).map(p=>thFy(p)+' ('+lgD(p.start)+' – '+lgD(p.until)+')').join(', ')],['Arşive kaldırıldı',lgD(x.kapat)],['Not',x.note]],
 warr:w=>[['Ürün',w.name],['Alış tarihi',lgD(w.buy)],['Garanti sonu',lgD(w.until)],['Fiyat',lgM(w.price)],['Belge fotoğrafı',w.ph?'Var':'']],
 yorum:y=>[['Kayıt',y.ti],['Yorum',y.m]],
 degdi:d=>[['Harcama',d.ti],['Tutar',lgM(d.amount)],['Tarih',lgD(d.date)],...(house?.members||[]).map(u=>[nm1(u)+' cevabı',DG_N[d.a?.[u]?.v]||''])],
 bekle:x=>[['İstek',x.name],['Tutar',lgM(x.amount)],['Sorulacağı gün',lgD(x.until)],['Durum',{bekle:'Bekliyor',vaz:'Vazgeçildi',al:'Alındı'}[x.st]],['Ödenen',lgM(x.st==='al'?x.paid:null)]],
 kapsul:k=>[['Açılacağı gün',lgD(k.open)],['Not bırakan',kpG(k).map(nm1).join(', ')]],
 list:x=>[['Ürün',x.name],['Durum',x.done?'Sepette':'Listede']],
 ayar:s=>[['Aile Defteri Adı',s.adi],['Aylık bütçe limiti',s.limit?fmt(s.limit):'Yok'],...(s.cats||[]).filter(c=>c.kind!=='in').map(c=>[c.n+' limiti',num0(s.catLimits?.[c.id])]),['Gider kategorileri',(s.cats||[]).filter(c=>c.kind!=='in').map(c=>c.n+(c.hide?' (gizli)':'')).join(', ')],['Gelir kategorileri',(s.cats||[]).filter(c=>c.kind==='in').map(c=>c.n+(c.hide?' (gizli)':'')).join(', ')]]};
function num0(v){return +v?fmt(+v):''}
const lgAl=(k,d)=>{try{return LG_F[k](d).filter(([,v])=>v!=null&&v!=='').map(([a,v])=>[a,String(v).slice(0,400)])}catch(e){return[]}};
const LG_L={tx:id=>findTx(id),bills:id=>bills.find(x=>x.id===id),subs:id=>subs.find(x=>x.id===id),recur:id=>recurs.find(x=>x.id===id),loans:id=>loans.find(x=>x.id===id),goals:id=>goals.find(x=>x.id===id),accounts:id=>accts.find(x=>x.id===id),cars:id=>cars.find(x=>x.id===id),bakim:id=>bakimL.find(x=>x.id===id),warr:id=>warr.find(x=>x.id===id),taah:id=>thL.find(x=>x.id===id),yorum:id=>yorL.find(x=>x.id===id),degdi:id=>dgL.find(x=>x.id===id),bekle:id=>bekL.find(x=>x.id===id),kapsul:id=>kapL.find(x=>x.id===id),list:id=>shop.find(x=>x.id===id)};
function lgFark(k,o,n){const A=new Map(lgAl(k,o)),B=new Map(lgAl(k,n)),R=[];for(const a of new Set([...A.keys(),...B.keys()]))if(A.get(a)!==B.get(a))R.push({a,e:A.get(a)||'',y:B.get(a)||''});return R}
const lgAd=(k,d)=>k==='tx'?(d.kind==='goal'?goals.find(g=>g.id===d.goal)?.name:'')||d.note||(d.kind==='xfer'?(d.tr?'Hesaplar arası aktarma':'Kart borcu ödemesi'):d.kind==='adj'?'Bakiye düzeltme':lgC(d.cat))||'Kayıt':k==='bakim'?TIP[tipOf(d)].n+', '+lgAr(d.car):k==='recur'?d.note||lgC(d.cat)||'Düzenli işlem':k==='yorum'||k==='degdi'?d.ti||'Kayıt':k==='kapsul'?lgD(d.open)+' günü açılacak':d.name||LG_T[k][0];
const lgAlt=(k,d)=>k==='tx'?(['in','out'].includes(d.kind)?(lgC(d.cat)||'Diğer')+(d.kind==='in'?' geliri':' gideri'):d.kind==='goal'?(d.amount<0?'Birikimden çekildi':'Birikime eklendi'):d.kind==='adj'?'Bakiye düzeltme':d.tr?'Aktarma':'Kart ödemesi')+(d.kind==='xfer'?' · '+lgH(d.acc)+' › '+lgH(d.to):d.acc?' · '+lgH(d.acc):''):LG_T[k][0];
const lgPara=(k,d)=>r2n(k==='tx'?d.inst?.total||d.amount:k==='bakim'?d.cost:d.amount)||0;
const LGT=new WeakMap(),lgSil=new Set(),lgDuz=v=>{if(v==null||typeof v!=='object'||Array.isArray(v))return true;const p=Object.getPrototypeOf(v);return(p===Object.prototype||p===null)&&!('__inc' in v)&&!('__union' in v)};
const lgNorm=x=>x.map(([a,v])=>({a,v}));
// Yazılacak işlemlere bakıp kaydı hazırlar. Kayıt hazırlanamazsa asıl işlem yine yazılır.
const lgBir=(o,n)=>{const r={...(o||{})};for(const[k,v]of Object.entries(n))r[k]=v&&typeof v==='object'&&!Array.isArray(v)&&lgDuz(v)?{...(r[k]||{}),...v}:v;return r};
function gunluk(ops){if(ops.lg||!me)return;ops.lg=1;try{
 const D=new Map();let L=null;ops.forEach(([f,x])=>{const p=x[0]?.path?.split('/')||[],k=p[2],id=p[3];if(p[0]!=='households'||p.length!==4)return;if(k==='log'){L=L||x[1];return}if(!LG_L[k])return;
  let e=D.get(k+'/'+id);if(!e){const o=LG_L[k](id);e={k,id,o:o||null,n:o?{...o}:null,p:x[0].path};D.set(k+'/'+id,e)}
  if(f==='delete')e.n=null;else if(f==='set')e.n=x[2]?.merge?lgBir(e.n,x[1]):{...x[1]};else if(x.length===2&&e.n)for(const[a,v]of Object.entries(x[1]))if(lgDuz(v)&&!a.includes('.'))e.n[a]=v});
 const E=[...D.values()].filter(e=>e.o||e.n),bul=k=>E.filter(e=>e.k===k),yaz=l=>ops.push(['set',[doc(col('log')),l]]);
 const say=e=>e.k==='tx'&&(e.o||e.n).inst?(e.o||e.n).inst.i:0;
 const doldur=(l,e)=>{const d=e.n||e.o;l.k=e.k==='tx'&&!['in','out'].includes(d.kind)?'hes':e.k;l.ref=e.id;l.ti=String(lgAd(e.k,d)).slice(0,80);l.al=lgAlt(e.k,d).slice(0,120);l.d=lgNorm(lgAl(e.k,d));if(e.o&&e.n&&l.act!=='add'){const c=lgFark(e.k,e.o,e.n);if(c.length)l.ch=c}if(d.auto&&!d.man)l.oto=true;return l};
 if(L){const t=LGT.get(L),bk=bul('bakim').find(e=>e.n&&(!e.o||!t||t.bk===e.id)&&lgFark('bakim',e.o||{},e.n).length&&(e.n.cost||!e.o));let e=t?E.filter(x=>x.k==='tx').find(x=>x.n&&(x.n===t||x.n.at===t.at&&x.n.date===t.date))||bul('tx').sort((a,b)=>say(a)-say(b))[0]:null;
  if(!t)e=bul('subs')[0]||bul('loans')[0];
  if(t&&!e)e={k:'tx',id:'',o:L.act==='del'?t:null,n:L.act==='del'?null:t};
  if(bk&&L.act!=='del')e=bk;
  if(e){doldur(L,e);
   if(t?.kind==='adj'){const x=bul('accounts')[0];if(x?.n){L.k='accounts';L.ref=x.id;L.ti=x.n.name;const yeni=!x.o||L.act==='add';L.al=yeni?'Yeni hesap':'Hesap';if(yeni)L.d=[...lgNorm(lgAl('accounts',x.n)),{a:'Açılış bakiyesi',v:sfmt(t.amount)}];else{const y=r2n((x.o.type==='card'?x.o.debt:x.o.balance)||0);L.ch=[{a:x.o.type==='card'?'Borç':'Bakiye',e:fmt(y),y:fmt(r2n(y+t.amount))},...lgFark('accounts',x.o,x.n)];L.d=lgNorm(lgAl('accounts',x.n))}}}
   const al=bul('list').filter(x=>x.o&&!x.n);if(al.length)L.d.push({a:'Sepetteki ürünler',v:al.map(x=>x.o.name).join(', ').slice(0,400)});
   if(L.ek)delete L.ek}
  const g=bul('goals').find(x=>x.o&&!x.n);if(g)yaz(doldur({at:Date.now()+1,by:me.uid,act:'del',kind:null,cat:null,amount:0,text:'Birikim hedefi: '+g.o.name},g))}
 else{const S=['bakim','tx','taah','loans','subs','bills','recur','goals','accounts','cars','warr','bekle','kapsul','degdi','yorum','list'];
  for(const k of S){const X=bul(k).map(e=>({e,act:!e.n?'del':!e.o?(lgSil.has(e.p)?'geri':'add'):'edit',c:e.o&&e.n?lgFark(k,e.o,e.n):null})).filter(x=>x.act!=='edit'||x.c.length).sort((a,b)=>say(a.e)-say(b.e));if(!X.length)continue;
   const x=X[0],d=x.e.n||x.e.o,l=doldur({at:Date.now(),by:me.uid,act:x.act,kind:k==='tx'?d.kind:null,cat:d.cat||null,amount:k==='tx'||k==='bakim'||k==='bills'||k==='subs'||k==='loans'||k==='recur'?lgPara(k,d):0},x.e);
   if(k==='list'&&X.length>1){const ad=X.map(y=>(y.e.n||y.e.o).name);l.ti=ad.length+' ürün';l.d=[{a:'Ürünler',v:ad.join(', ').slice(0,400)}];l.ref=null}
   l.text=(k==='tx'&&['in','out'].includes(d.kind)?describe(d):LG_T[k][0]+': '+l.ti)+(x.act==='geri'?' (geri alındı)':'')+(l.ch&&k!=='list'?' · '+l.ch.slice(0,3).map(c=>c.a+' '+(c.e||'yok')+' → '+(c.y||'yok')).join(', '):'');l.text=l.text.slice(0,300);yaz(l);break}}
 E.forEach(e=>{if(!e.n&&e.o)lgSil.add(e.p);else lgSil.delete(e.p)})}catch(e){console.warn('işlem kaydı',e)}}
function yBatch(){const b=kBatch();b.commit=async()=>{gunluk(b.ops);const w=writeBatch(fs);b.ops.forEach(([f,x])=>w[f](...x));await w.commit()};return b}
// Belge dışı işlemler (ayarlar, yedek, tepki): kayıt elle yazılır
const lgAyar=(b,ti,ch,x)=>{const c=(ch||[]).filter(c=>c.e!==c.y);b.set(doc(col('log')),{at:Date.now(),by:me.uid,act:'edit',kind:null,cat:null,amount:0,k:'ayar',ti,al:'Ayarlar',ch:c.map(c=>({a:c.a,e:String(c.e||'').slice(0,400),y:String(c.y||'').slice(0,400)})),text:'Ayarlar: '+ti+(c.length?' · '+c.slice(0,3).map(c=>c.a).join(', '):''),...x})};
const lgEv=()=>({adi:aileAd(),limit:house?.limit,catLimits:{...(house?.catLimits||{})},cats:ALLCATS.map(c=>({...c}))});

/* ---------- işlem kaydı sayfası ---------- */
let logLim=300,logTum=false,unsubLog=null,lgAct='all',lgTur='all',lgN=40,lgOpen='',lgQ='';
function subLog(){if(!hid)return;unsubLog&&unsubLog();unsubLog=onSnapshot(query(col('log'),orderBy('at','desc'),limit(logLim)),{includeMetadataChanges:true},s=>{syncTrack('log',s);if(metaOnly(s))return;logs=s.docs.map(d=>({id:d.id,...d.data()}));logTum=logs.length<logLim;if(view==='hareketler')renderLog();if(view==='ayarlar')renderMembers()},()=>{})}
// Eski sürümden kalan kayıtlar yalnızca yazıdan ibaret: başlık, alt satır ve değişiklik o yazıdan çıkarılır
function lgOku(l){if(l._o)return l._o;const o={k:l.k,ti:l.ti,al:l.al,ch:l.ch||[],d:l.d||[]};
 if(!o.ti){let s=l.text||'';const c=/\s*\(([^()]*?) → ([^()]*)\)\s*$/.exec(s);if(c&&l.act==='edit'){o.ch=[{a:'Tutar',e:c[1],y:c[2]}];s=s.slice(0,c.index)}
  o.k=/^Abonelik (eklendi|güncellendi|duraklat)/.test(s)?'subs':/^Kredi (eklendi|güncellendi)/.test(s)?'loans':/^(Yedek|Defter|Hesap denetimi)/.test(s)?'ayar':['xfer','goal','adj'].includes(l.kind)?'hes':'tx';
  const p=s.split(' · '),i=p[0].indexOf(': ');if(i>0){o.ti=p[0].slice(i+2);o.al=[p[0].slice(0,i),...p.slice(1)].join(' · ')}else{o.ti=p[0];o.al=p.slice(1).join(' · ')||(LG_T[o.k]||LG_T.tx)[0]}}
 o.tx=String(l.text||'').replace(/Yöneticiler/g,'Üye ayarları');{const y=x=>x.a!=='Yöneticiler';o.ch=o.ch.filter(y);o.d=o.d.filter(y);if(o.ti)o.ti=o.ti.replace('Yöneticiler','Üye ayarları')}
 o.s=[o.ti,o.al,o.tx,pName(l.by),who(l.by),l.amount?fmt(Math.abs(l.amount)):'',(LG_A[l.act]||LG_A.add)[0],...o.ch.flatMap(c=>[c.a,c.e,c.y]),...o.d.map(x=>x.v)].join(' ').toLocaleLowerCase('tr');
 Object.defineProperty(l,'_o',{value:o});return o}
const lgIk=(l,o)=>{if(o.k==='tx'&&l.cat)return ci(l.cat);if(o.k==='hes')return ci(l.kind==='goal'?'goal':l.kind==='adj'?'adj':/Aktarma|aktarma/.test(o.al+l.text)?'tr':'xfer');const t=LG_T[o.k]||LG_T.tx;return '<span class="ci gl" style="--c:'+t[2]+'">'+gi(t[1])+'</span>'};
const lgCh=c=>'<span class="lgC"><i>'+esc(c.a)+'</i>'+(c.e?'<s>'+esc(c.e)+'</s>':'<s class="yok">yok</s>')+gi('chevron-right')+'<b>'+esc(c.y||'yok')+'</b></span>';
const lgTutar=l=>!l.amount?'':l.kind==='in'?'+'+fmt(Math.abs(l.amount)):l.kind==='out'?'−'+fmt(Math.abs(l.amount)):l.kind==='adj'?sfmt(l.amount):fmt(Math.abs(l.amount));
function lgAyr(l,o){const r=(a,v)=>'<div class="dtR"><span>'+esc(a)+'</span><b>'+v+'</b></div>',d=new Date(l.at),ch=o.ch.length?'<p class="lgB">Ne değişti</p>'+'<div class="lgF">'+o.ch.map(c=>'<div><i>'+esc(c.a)+'</i><p><small>Önce</small><s>'+esc(c.e||'Yok')+'</s></p><p><small>Sonra</small><b>'+esc(c.y||'Yok')+'</b></p></div>').join('')+'</div>':'';
 const t=o.k==='tx'||o.k==='hes'?l.ref&&findTx(l.ref):null;
 return ch+(o.d.length?'<p class="lgB">'+(l.act==='del'?'Silinen kaydın bilgileri':l.act==='edit'?'Son hâli':'Bilgiler')+'</p><div class="dtBox">'+o.d.map(x=>r(x.a,esc(x.v))).join('')+'</div>':'')+
  '<p class="lgB">İşlem</p><div class="dtBox">'+r('Yapan',esc(pName(l.by)))+r('Zaman',esc(d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()+' '+WD[d.getDay()]))+r('Saat',esc(hm(l.at)+':'+pad(d.getSeconds())))+r('Yapılış',l.oto?'Uygulama kendiliğinden yazdı':'Elle yapıldı')+(o.d.length||o.ch.length&&l.ti?'':r('Ayrıntı',esc(o.tx)))+'</div>'+(t?'<button type="button" class="go alt lgGo" data-lggo="'+esc(l.ref)+'">Kaydı aç</button>':'')}
function lgSat(l){const o=lgOku(l),A=LG_A[l.act]?l.act:'add',W=LG_A[A],on=lgOpen===l.id,m=lgTutar(l),c=o.ch.slice(0,3);
 return '<div class="lgR a-'+A+(on?' on':'')+'"><button type="button" class="lgH" data-lg="'+esc(l.id)+'" aria-expanded="'+on+'"><span class="lgI">'+lgIk(l,o)+'<em>'+gi(W[1])+'</em></span><span class="lgM"><span class="lgT"><b>'+esc(o.ti)+'</b>'+(m?'<strong class="'+(A==='del'?'sil':l.kind==='in'?'in':l.kind==='out'?'out':'')+'">'+esc(m)+'</strong>':'')+'</span><small>'+esc(o.al)+'</small>'+(on?'':c.map(lgCh).join('')+(o.ch.length>3?'<small>ve '+(o.ch.length-3)+' değişiklik daha</small>':''))+'<span class="lgW"><span class="tag '+(A==='geri'?'edit':A)+'">'+W[0]+'</span>'+avHtml(l.by,'xs')+'<span>'+esc(who(l.by))+(l.oto?' · otomatik':'')+'</span><time>'+esc(hm(l.at))+'</time></span></span></button>'+(on?'<div class="lgD">'+lgAyr(l,o)+'</div>':'')+'</div>'}
function renderLog(){
 if(!house||listMode!=='log')return;
 H('logWho',[{id:'all'},...(house.members||[]).map(id=>({id}))].map(p=>'<button type="button" class="'+(logWho===p.id?'on':'')+'" data-w="'+esc(p.id)+'" aria-pressed="'+(logWho===p.id)+'" aria-label="'+(p.id==='all'?'Herkes':esc(pName(p.id)))+'">'+(p.id==='all'?gi('users'):avHtml(p.id,'sm'))+'</button>').join(''));
 H('logFilt',LG_G.map(g=>'<button type="button" class="chip'+(lgTur===g[0]?' on':'')+'" data-lt="'+g[0]+'">'+gi(g[2])+g[1]+'</button>').join(''));
 const G=LG_G.find(g=>g[0]===lgTur)?.[3],q=lgQ.trim().toLocaleLowerCase('tr').split(/\s+/).filter(Boolean),T=logs.filter(l=>{if(logWho!=='all'&&l.by!==logWho)return false;const o=lgOku(l);return(!G||G.includes(o.k))&&q.every(w=>o.s.includes(w))}),N={all:T.length,add:0,edit:0,del:0};T.forEach(l=>{const a=l.act==='geri'||!LG_A[l.act]?'add':l.act;N[a]++});
 H('logSum',[['all','Tüm işlem'],['add','Eklenen'],['edit','Düzeltilen'],['del','Silinen']].map(([k,n])=>'<button type="button" class="s-'+k+(lgAct===k?' on':'')+'" data-la="'+k+'" aria-pressed="'+(lgAct===k)+'"><b>'+N[k]+'</b><small>'+n+'</small></button>').join(''));
 const L=T.filter(l=>lgAct==='all'||(l.act==='geri'||!LG_A[l.act]?'add':l.act)===lgAct),D={};L.forEach(l=>{const k=dayKey(l.at);D[k]=(D[k]||0)+1});
 if(!L.length){H('logList','<div class="card"><p class="empty">'+(logs.length?'Bu seçime uyan işlem yok.':'Henüz işlem yok.')+'</p></div>'+lgAlt2(L));return}
 let x='',son='';L.slice(0,lgN).forEach(l=>{const k=dayKey(l.at);if(k!==son){x+=(son?'</div>':'')+'<div class="lgDay"><b>'+esc(dayLbl(k))+'</b><span>'+D[k]+' işlem</span></div><div class="card lgK">';son=k}x+=lgSat(l)});
 H('logList',x+'</div>'+lgAlt2(L))}
const lgAlt2=L=>L.length>lgN?'<button type="button" class="go alt" data-lgmore="1">Daha fazla göster ('+(L.length-lgN)+')</button>':!logTum&&logs.length?'<button type="button" class="go alt" data-lgold="1">Daha eski işlemleri getir</button>':L.length?'<p class="note lgSon">İlk işleme kadar hepsi burada.</p>':'';
$('logPane').addEventListener('click',e=>{const g=k=>e.target.closest('[data-'+k+']')?.dataset[k];let v;
 if(v=g('lggo')){const t=findTx(v);if(t)openDt(t);return}
 if(v=g('w'))logWho=v,lgN=40;else if(v=g('lt'))lgTur=v,lgN=40;else if(v=g('la'))lgAct=v,lgN=40;else if(g('lgmore'))lgN+=60;else if(g('lgold')){logLim+=300;lgN+=60;subLog();return}else if(v=g('lg'))lgOpen=lgOpen===v?'':v;else return;renderLog()});
{let t=0;$('lq').addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{lgQ=$('lq').value;lgN=40;renderLog()},150)})}
// kayıt ayrıntısındaki geçmiş
const lgGec=t=>{const L=logs.filter(l=>l.ref&&(l.ref===t.id||t.bk&&l.ref===t.bk||t.grp&&l.ref&&tum().some(x=>x.grp===t.grp&&x.id===l.ref)));return L.length?'<div class="faHd dtH">Kaydın geçmişi</div><div class="dtBox lgG">'+L.map(l=>{const o=lgOku(l);return '<div><p><span class="tag '+(LG_A[l.act]&&l.act!=='geri'?l.act:'add')+'">'+(LG_A[l.act]||LG_A.add)[0]+'</span><span>'+esc(who(l.by))+'</span><time>'+esc(dLong(l.at))+'</time></p>'+o.ch.map(lgCh).join('')+'</div>'}).join('')+'</div>':''};

/* ========== Sürüm 1.1.7: taahhüt nöbetçisi ========== */
// Sözleşmenin tutarı bir fiyattır; para hareketi değildir. Aylık ödemeler bağlı fatura, abonelik ya da düzenli giderden, yıllık ödeme th alanlı gider kaydından izlenir.
const TH_T={internet:['İnternet','wifi','#2d62a8','fatura','İnternet sözleşmesi'],telefon:['Telefon','smartphone','#6a35b8','fatura','Telefon hattı'],tv:['TV','tv','#a8326e','fatura','TV paketi'],kira:['Kira','house','#8a5a3b','ev','Ev kirası'],sigorta:['Sigorta','shield','#0d7770','diger','Konut sigortası'],spor:['Spor','dumbbell','#bd4b12','diger','Spor salonu'],diger:['Diğer','file-signature','#57534c','diger','Örn. Su arıtma bakımı']};
const TH_K={bills:['fatura',()=>bills],subs:['abonelik',()=>subs],recur:['düzenli gider',()=>recurs.filter(r=>r.kind==='out')]},TH_F={bills:'bill',subs:'sub',recur:'rec'};
let edTh=null,thMod='add',thTur='internet',thPer='m',thSur=12,thIs=false,thBtT=false,thPay={},thAd={},thAt=0,thRq=false;
const thT=x=>TH_T[x.tur]||TH_T.diger,thAcik=()=>thL.filter(x=>!x.kapat),thGun=x=>dayDiff(x.until),thYakin=x=>!x.kapat&&thGun(x)<=30,thFy=x=>fmt(x.amount)+(x.per==='y'?' / yıl':' / ay'),thAdi=t=>t.th?thL.find(x=>x.id===t.th)?.name||'Silinmiş taahhüt':'';
const thAyl=x=>x.per==='y'?x.amount/12:x.amount,thBul=s=>{const[k,id]=String(s||'').split(':'),o=TH_K[k]?.[1]().find(y=>y.id===id);return o?{k,id,o,ad:o.name||o.note||catN(o.cat),tip:TH_K[k][0]}:null};
const thEsl=(x,t)=>t.kind==='out'&&(t.th===x.id||(x.bag?(([k,id])=>t[TH_F[k]]===id)(x.bag.split(':')):x.per!=='y'&&!t.th&&tagKey((t.note||'').trim())===tagKey(x.name)));
// son 12 ayın ödemeleri: canlı aylar eldeki kayıtlardan, eskiler bir kez okunur
function thOde(x){const M=new Map();(thPay[x.id]||[]).forEach(t=>{if(!canliAy(t.month))M.set(t.id,t)});tum().forEach(t=>{if(thEsl(x,t))M.set(t.id,t)});return [...M.values()].sort((a,b)=>b.date.localeCompare(a.date))}
const thSon12=x=>{const a=wEnd(today(),-12),L=thOde(x).filter(t=>t.date>a&&t.date<=today());return{L,t:r2n(L.reduce((s,t)=>s+t.amount,0))}};
const thDonem=x=>{const a=dKey(new Date(new Date(x.start+'T12:00').getTime()-45*864e5)),b=dKey(new Date(new Date(x.until+'T12:00').getTime()-45*864e5));return thOde(x).filter(t=>t.date>=a&&t.date<=b)};
function thAday(x){const M=new Map();(thAd[x.id]||[]).forEach(t=>{if(!canliAy(t.month))M.set(t.id,t)});tum().forEach(t=>M.set(t.id,t));const uz=t=>Math.abs(dayDiff(t.date)-dayDiff(x.start));return [...M.values()].filter(t=>t.kind==='out'&&r2n(t.amount)===r2n(x.amount)&&!t.bill&&!t.sub&&!t.loan&&!t.rec&&!t.bk&&!t.th&&!t.inst&&uz(t)<=45).sort((a,b)=>uz(a)-uz(b))[0]||null}
function thYukle(zor){const L=thAcik();if(!L.length||thRq||(!zor&&Date.now()-thAt<60e3))return;thRq=true;const h=hid,a=wEnd(today(),-26),al=q=>getDocs(q).then(s=>s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&typeof t.date==='string'&&t.date>a));
 Promise.all(L.map(async x=>{const Q=[al(query(col('tx'),where('th','==',x.id)))];if(x.bag){const[k,id]=x.bag.split(':');if(TH_F[k])Q.push(al(query(col('tx'),where(TH_F[k],'==',id))))}else if(x.per!=='y')Q.push(al(query(col('tx'),where('note','==',x.name))));thPay[x.id]=(await Promise.all(Q)).flat().filter(t=>thEsl(x,t));thAd[x.id]=x.per==='y'?await al(query(col('tx'),where('amount','==',x.amount))):[]})).then(()=>{if(h===hid){thAt=Date.now();if(view==='faturalar'&&evMode==='ta')renderTh(true)}}).catch(()=>{thAt=Date.now()-50e3}).finally(()=>{thRq=false})}
const thFark=(y,e,p,q)=>{const a=p==='y'?y/12:y,b=q==='y'?e/12:e,d=r2n(a-b);if(!b||!a)return'';if(Math.abs(d)<.01)return 'Öncekiyle aynı fiyat';const pr=p===q?r2n(y-e):d;return 'Öncekinden '+fmt(Math.abs(pr))+(p!==q?' (aylık karşılığı)':'')+(d>0?' fazla':' az')+', %'+NF0.format(Math.abs(d)/b*100)+(d>0?' artış':' indirim')};
function thKart(x){const T=thT(x),f=thGun(x),son=(x.past||[])[x.past?.length-1],B=thBul(x.bag),s=thSon12(x),top=Math.max(1,dayDiff(x.until)-dayDiff(x.start)),gec=Math.min(100,Math.max(0,-dayDiff(x.start)/top*100)),yak=f<=30;
 let h='<div class="card thC"><div class="swW"><div class="row swR" data-peek><span class="ci gl" style="--c:'+T[2]+'">'+gi(T[1])+'</span><span class="mid"><b>'+esc(x.name)+'</b><small>'+esc([x.firma,thFy(x)].filter(Boolean).join(' · '))+'</small><small>'+(f<0?'Bitti: ':'Bitiş: ')+esc(dTr(x.until))+'</small></span>'+dPill(x.until)+'</div><button type="button" class="swAct" data-swedit="taah:'+esc(x.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div><div class="thB"><span class="track" aria-hidden="true"><i style="width:'+gec.toFixed(1)+'%;background:'+(yak?'var(--acc)':T[2])+'"></i></span>';
 const r=(a,b,c)=>'<p><span>'+a+'</span><b>'+b+(c?'<small>'+c+'</small>':'')+'</b></p>';
 h+=r('Son 12 ayda ödenen',s.L.length?esc(fmt(s.t)):'Kayıt yok',s.L.length?s.L.length+' ödeme':'');
 if(son)h+=r('Önceki dönem',esc(thFy(son)),esc(thFark(x.amount,son.amount,x.per,son.per).replace('Öncekinden ','Şimdi ').replace('Öncekiyle aynı fiyat','Fiyat değişmedi')));
 if(x.per!=='y'||x.bag)h+=r('Ödemeler',B?esc(B.ad):x.bag?'Bağlı kayıt silinmiş':'Elle ekleniyor',B?esc(B.tip)+' kaydından':x.bag?'Düzenleyip yeniden bağlayın':'Açıklaması “'+esc(x.name)+'” olan giderler');
 if(x.note)h+='<p class="thN">'+esc(x.note)+'</p>';
 if(x.per==='y'&&!x.bag&&x.start<=today()&&!thDonem(x).length){const a=thAday(x);h+='<div class="thU"><b>Bu dönemin ödemesi kayıtlı değil</b><span>'+(a?esc(dTr(a.date)+' tarihli '+fmt(a.amount)+' gider ('+(a.note||catN(a.cat))+') bu ödeme olabilir.'):'Yazınca Hareketler’de ve grafiklerde görünür.')+'</span><div class="thG">'+(a?'<button type="button" class="payBtn" data-thb="bag:'+esc(x.id)+':'+esc(a.id)+'">Bu gidere bağla</button>':'')+'<button type="button" class="payBtn'+(a?' alt':'')+'" data-thb="ode:'+esc(x.id)+'">Ödemeyi yaz</button>'+(dayDiff(x.start)<-7?'<button type="button" class="payBtn alt" data-thb="eski:'+esc(x.id)+'">Eski ödeme</button>':'')+'</div></div>'}
 if(yak)h+='<div class="thU son"><b>'+(f<0?'Taahhüt bitti':'Pazarlık zamanı')+'</b><span>'+(f<0?'Yeni fiyatı ve bitiş gününü yazın; yenilemediyseniz arşive kaldırın.':'Aramadan önce bakın: '+(s.L.length?'son 12 ayda '+esc(fmt(s.t))+' ödediniz.':'şu an '+esc(thFy(x))+' ödüyorsunuz.'))+'</span><div class="thG"><button type="button" class="payBtn" data-thb="yeni:'+esc(x.id)+'">Yeniledim</button><button type="button" class="payBtn alt" data-thb="kapat:'+esc(x.id)+'">Yenilemedim</button></div></div>';
 return h+'</div></div>'}
function renderTh(yuk){const A=thAcik().sort((a,b)=>a.until.localeCompare(b.until)),K=thL.filter(x=>x.kapat).sort((a,b)=>b.kapat.localeCompare(a.kapat)),n=A.find(x=>thGun(x)>=0)||A[0];
 $('thTop').hidden=!A.length;$('thAy').textContent=fmt(r2n(A.reduce((s,x)=>s+thAyl(x),0)));$('thAyN').textContent=A.length+' taahhüt'+(A.some(x=>x.per==='y')?', yıllıklar 12’ye bölündü':'');$('thYk').textContent=n?thGk(n.until):'—';$('thYkN').textContent=n?n.name:'';
 H('thList',A.length?A.map(thKart).join(''):'<div class="card"><p class="empty">İnternet, telefon, kira ya da sigorta: bittiği günü bir kez yazın. Bir ay önce “Pazarlık zamanı” diye haber verilir, son 12 ayda ne ödediğiniz de görünür.</p></div>');
 $('thIcs').hidden=!A.length;$('thArsW').hidden=!K.length;H('thArs',K.map(x=>'<div class="swW"><div class="row swR" data-peek><span class="ci gl" style="--c:#8a8178">'+gi(thT(x)[1])+'</span><span class="mid"><b>'+esc(x.name)+'</b><small>'+esc([x.firma,thFy(x)].filter(Boolean).join(' · '))+'</small><small>'+esc(dTr(x.start)+' – '+dTr(x.until))+'</small></span><span class="pill">Arşivde</span></div><button type="button" class="swAct" data-swedit="taah:'+esc(x.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>').join(''));if(!yuk)thYukle()}
const thGk=k=>+k.slice(8)+' '+MONTHS[+k.slice(5,7)-1].slice(0,3)+(k.slice(0,4)!==today().slice(0,4)?' '+k.slice(0,4):'');
/* form */
const thVarGun=()=>{const d=$('thStart').value;return d?+d.slice(8):new Date().getDate()};
function thBagL(){const O=[];Object.entries(TH_K).forEach(([k,[tip,f]])=>f().filter(o=>k==='bills'||o.active!==false).forEach(o=>O.push([k+':'+o.id,(o.name||o.note||catN(o.cat))+' ('+tip+')',tagKey(o.name||o.note||'')])));return O}
function thSec(){const s=$('thBag'),O=thBagL(),yeni=['kira','spor'].includes(thTur)?'Yeni düzenli gider aç':'Yeni fatura aç',v=s.value;
 const h=O.map(o=>'<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>').join('')+'<option value="+">'+yeni+'</option><option value="-">Kendim ekliyorum</option>';if(s._h!==h){s.innerHTML=h;s._h=h;if([...s.options].some(o=>o.value===v))s.value=v}
 if(!thBtT){const D=new Set(thAcik().filter(x=>x.id!==edTh?.id).map(x=>x.bag)),B=O.filter(o=>!D.has(o[0])),n=tagKey($('thName').value.trim()),f=tagKey($('thFirma').value.trim()),tk=tagKey(TH_T[thTur][0]),e=n&&B.find(o=>o[2]===n)||f&&f.length>2&&B.find(o=>o[2].includes(f))||thTur!=='diger'&&B.find(o=>o[2].includes(tk));s.value=e?e[0]:'+'}}
function drawTh(){const yil=thPer==='y',ye=thMod==='yeni';document.querySelectorAll('#thTur button').forEach(b=>{const o=b.dataset.tt===thTur;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});document.querySelectorAll('#thPer button').forEach(b=>b.classList.toggle('on',b.dataset.tp===thPer));document.querySelectorAll('#thSure button').forEach(b=>b.classList.toggle('on',+b.dataset.tm===thSur));
 $('thName').placeholder=thTur==='diger'?TH_T.diger[4]:'Örn. '+TH_T[thTur][4];$('thTurW').hidden=ye;$('thNameW').hidden=ye;thSec();
 const ar=edTh?.kapat&&!ye;$('thBagW').hidden=!!ar||yil&&!thBagL().length;if(yil&&!thBtT)$('thBag').value='-';
 const v=$('thBag').value;$('thGunW').hidden=$('thBagW').hidden||v!=='+';[...$('thBag').options].forEach(o=>{if(o.value==='-')o.textContent=yil?'Yılda bir gider olarak yazılacak':'Kendim ekliyorum'});
 const e=ye&&thBul(edTh.bag);$('thGncW').hidden=!e||v!==edTh.bag;if(e)$('thGncN').textContent=e.ad+': '+fmt(e.o.amount)+' yerine yeni tutar yazılır';
 $('thBagN').textContent=$('thBagW').hidden?(ar?'':'Ödemeyi yazınca Hareketler’de gider olarak görünür.'):v==='+'?'Kaydedince '+(['kira','spor'].includes(thTur)?'düzenli gider':'fatura')+' olarak eklenir; her ay “ödendi” dediğinizde Hareketler’e yazılır.':v==='-'?(yil?'Kaydettikten sonra ödemeyi gider olarak yazarsınız.':'Açıklamasına bu adı yazdığınız giderler burada toplanır.'):'Ödemeleri bu kayıttan izlenir, ikinci kez yazılmaz.';
 const son=ye?edTh:(edTh?.past||[])[(edTh?.past?.length||0)-1],am=num($('thAmt').value);$('thFark').textContent=son&&am?thFark(am,son.amount,thPer,son.per):'';$('thOnce').hidden=!ye;if(ye)$('thOnce').textContent='Biten dönem: '+thFy(edTh)+', '+dTr(edTh.start)+' – '+dTr(edTh.until)}
function openTh(x,mod){edTh=x||null;thMod=x?(mod==='yeni'?'yeni':'edit'):'add';const ye=thMod==='yeni';thTur=x?.tur in TH_T?x.tur:'internet';thPer=x?.per==='y'?'y':'m';thBtT=!!x;thIs=false;$('thForm')._ikiz=null;
 $('thT').textContent=ye?'Taahhüdü yenile':x?'Taahhüdü düzenle':'Taahhüt ekle';$('thAlt').textContent=x?x.name:'';$('thDel').hidden=thMod!=='edit';$('thKap').hidden=thMod!=='edit';$('thKap').textContent=x?.kapat?'Arşivden çıkar':'Arşive kaldır';
 $('thName').value=x?.name||'';$('thFirma').value=x?.firma||'';$('thAmt').value=ye?'':x?.amount||'';$('thAmt').placeholder=ye?String(x.amount).replace('.',','):'0';$('thNote').value=x?.note||'';
 const y0=x?dayDiff(x.until):0,bas=ye?(y0<-60?today():x.until):x?.start||today();$('thStart').value=bas;thSur=x&&!ye?0:12;$('thEnd').value=x&&!ye?x.until:wEnd(bas,12);$('thGunI').value=String(thVarGun());
 $('thGnc').checked=!(ye&&bas>today()&&thBul(x.bag)?.k==='subs'); // abonelik kendiliğinden ödenir: yeni dönem başlamadan tutarı değiştirilmez
 $('thBag')._h=null;thSec();if(x)$('thBag').value=x.bag&&thBul(x.bag)?x.bag:'-';drawTh();openSheet('thSheet');$('thForm').scrollTop=0;if(!x||ye)setTimeout(()=>$(ye?'thAmt':'thName').focus(),60)}
$('addTh').onclick=()=>openTh();
$('thTur').onclick=e=>{const b=e.target.closest('[data-tt]');if(b){thTur=b.dataset.tt;if(!edTh&&thTur==='sigorta')thPer='y';else if(!edTh)thPer='m';drawTh()}};
$('thPer').onclick=e=>{const b=e.target.closest('[data-tp]');if(b){thPer=b.dataset.tp;drawTh()}};
$('thSure').onclick=e=>{const b=e.target.closest('[data-tm]');if(b&&$('thStart').value){thSur=+b.dataset.tm;$('thEnd').value=wEnd($('thStart').value,thSur);drawTh()}};
$('thStart').onchange=()=>{if(thSur&&$('thStart').value)$('thEnd').value=wEnd($('thStart').value,thSur);$('thGunI').value=String(thVarGun());drawTh()};$('thEnd').onchange=()=>{thSur=0;drawTh()};
['thName','thFirma','thAmt'].forEach(i=>$(i).addEventListener('input',drawTh));$('thBag').onchange=()=>{thBtT=true;drawTh()};
const thTaze=()=>{const l=thL.find(y=>y.id===edTh.id);if(!l){$('thSheet').classList.remove('on');toast('Bu taahhüt az önce silinmiş');return null}if((l.upAt||0)!==(edTh.upAt||0)){toast('Eşiniz bu taahhüdü az önce değiştirdi; son hâli açıldı');openTh(l);return null}return l};
$('thForm').onsubmit=e=>{e.preventDefault();if(thIs)return;let x=edTh;if(x&&!(x=thTaze()))return;const ye=thMod==='yeni',name=ye?x.name:$('thName').value.trim().slice(0,40),start=$('thStart').value,until=$('thEnd').value,amount=num($('thAmt').value);
 if(!name){toast('Adını yazın');return $('thName').focus()}if(!amount){toast('Tutarı yazın');return $('thAmt').focus()}if(!start||!until||until<=start){toast('Bitiş günü, başlangıçtan sonra olmalı');return}if(ye&&until<=x.until){toast('Yeni bitiş günü, eskisinden sonra olmalı');return}
 if(!x&&ikiz($('thForm'),thAcik().find(y=>tagKey(y.name)===tagKey(name)),'Bu adla bir taahhüt zaten var'))return;
 const b=yBatch(),ref=x?doc(col('taah'),x.id):doc(col('taah')),v=$('thBagW').hidden?(x?.bag||'-'):$('thBag').value;let bag=v==='-'||v==='+'?null:v,ek='';
 if(v==='+'){const g=Math.min(31,Math.max(1,parseInt($('thGunI').value)||thVarGun())),nk=today().slice(0,7),bu=Math.min(g,daysIn(nk))>=+today().slice(8),bm=start.slice(0,7)>nk?start.slice(0,7):bu?nk:shift(nk,1),ay=MONTHS[+bm.slice(5)-1]+' ayından başlayarak';
  if(['kira','spor'].includes(thTur)){const c=CAT[TH_T[thTur][3]]&&!CAT[TH_T[thTur][3]].hidden?TH_T[thTur][3]:CATS_OUT[0]?.id,ac=defPay('out');if(!ac){toast('Önce Hesaplar’dan bir hesap ekleyin');return}const r=doc(col('recur'));b.set(r,{kind:'out',amount,cat:c,acc:ac,note:name,day:g,since:bm,active:true,by:me.uid,at:Date.now(),done:{}});bag='recur:'+r.id;ek=' · Düzenli gider olarak eklendi, '+ay}
  else{const es=bills.find(y=>tagKey(y.name)===tagKey(name));if(es){bag='bills:'+es.id;ek=' · Var olan '+es.name+' faturasına bağlandı'}else{const r=doc(col('bills'));b.set(r,{name,amount,dueDay:g,em:null,since:bm,paid:{}});bag='bills:'+r.id;ek=' · Fatura olarak eklendi, '+ay}}}
 const d={name,tur:thTur,firma:$('thFirma').value.trim().slice(0,40)||null,start,until,amount,per:thPer,bag,note:$('thNote').value.trim().slice(0,300)||null,past:x?.past||[],kapat:ye?null:x?.kapat||null,by:x?.by||me.uid,at:x?.at||Date.now()};if(x)d.upAt=Date.now();
 if(ye){d.past=[...d.past,{start:x.start,until:x.until,amount:x.amount,per:x.per}].slice(-15);const B=thBul(x.bag);if(B&&bag===x.bag&&$('thGnc').checked&&!$('thGncW').hidden){const y=B.k==='subs'&&B.o.per==='y'?(thPer==='y'?amount:r2n(amount*12)):thPer==='y'?r2n(amount/12):amount;if(r2n(B.o.amount)!==r2n(y)){b.update(doc(col(B.k),B.id),{amount:y});ek=' · '+B.ad+' tutarı '+fmt(y)+' oldu'}}}
 thIs=true;b.set(ref,d);commit(b);thAt=0;$('thSheet').classList.remove('on');setTimeout(()=>{thIs=false},600);
 const yz={...d,id:ref.id};toast(name+(ye?' yenilendi, yeni bitiş '+dTr(until):' kaydedildi')+ek);
 // yıllık ödeme: para hareketi kayıtsız kalmasın diye gider formu hazır açılır
 if(thPer==='y'&&!bag&&!d.kapat&&thMod!=='edit'&&Math.abs(dayDiff(start))<=7&&!thAday(yz))setTimeout(()=>thOdeAc(yz),450)};
const thKat=x=>{const c=thT(x)[3];return CAT[c]&&!CAT[c].hidden?c:undefined};
const thOdeAc=x=>openTx(null,{kind:'out',cat:thKat(x),amount:x.amount,note:x.name,date:x.start<today()&&dayDiff(x.start)>=-7?x.start:today(),th:x.id});
async function thIslem(s){const[i,id,t2]=s.split(':'),x=thL.find(y=>y.id===id);if(!x||thIs||kBusy)return;if(i==='yeni')return openTh(x,'yeni');if(i==='ode')return thOdeAc(x);
 if(i==='kapat')return thKapat(x);
 if(i==='bag'){const t=thAday(x);if(!t||t.id!==t2)return renderTh();const b=kBatch();b.update(doc(col('tx'),t.id),{th:x.id,upAt:Date.now(),upBy:me.uid});thIs=true;try{if(await kYaz(b,[kChk(t)])){thAt=0;toast(x.name+' ödemesi bu gidere bağlandı, ikinci kez yazılmadı')}}finally{thIs=false;renderTh()}return}
 if(i==='eski'){if(thDonem(x).length)return renderTh();const r=doc(col('tx'),'abn_th_'+x.id+'_'+x.start),t={kind:'out',amount:x.amount,cat:thKat(x)||'diger',date:x.start,month:x.start.slice(0,7),acc:null,accs:[],note:x.name,by:me.uid,at:tekAt(),th:x.id,auto:true,man:true};thIs=true;const b=yBatch();b.set(r,t);logIt(b,'add',t);commit(b);thPay[x.id]=[...(thPay[x.id]||[]),{...t,id:r.id}];setTimeout(()=>{thIs=false},900);toast(fmt(x.amount)+' '+dTr(x.start)+' tarihiyle Hareketler’e yazıldı. Hesap bakiyeleri değişmedi.');renderTh()}}
function thKapat(x){const y=x.kapat?null:today(),b=yBatch();b.update(doc(col('taah'),x.id),{kapat:y,upAt:Date.now()});commit(b);$('thSheet').classList.remove('on');const B=y&&thBul(x.bag);toast(y?x.name+' arşive kaldırıldı'+(B?'. '+B.ad+' '+B.tip+' kaydı duruyor; bıraktıysanız onu da silin.':''):x.name+' yeniden izleniyor',y?()=>{const b2=yBatch();b2.update(doc(col('taah'),x.id),{kapat:null,upAt:Date.now()});commit(b2)}:undefined)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-thb]');if(b){thIslem(b.dataset.thb);return}const g=e.target.closest('[data-thgo]');if(g)arSatir('faturalar','ta','taah',g.dataset.thgo)});
$('thKap').onclick=()=>{const x=edTh&&thTaze();if(x)thKapat(x)};
$('thDel').onclick=()=>{const x=edTh&&thTaze();if(!x)return;const{id,...body}=x,B=thBul(x.bag),b=yBatch();b.delete(doc(col('taah'),id));commit(b);$('thSheet').classList.remove('on');toast(x.name+' taahhüdü silindi'+(B?'. '+B.ad+' '+B.tip+' kaydı duruyor.':'. Ödeme kayıtları duruyor.'),()=>{const b2=yBatch();b2.set(doc(col('taah'),id),body);commit(b2)})};
// Özet: bitmeden 30 gün önce başlar, yenilenene ya da arşive kaldırılana kadar (en çok 60 gün) görünür
const thOzet=()=>thAcik().filter(x=>thGun(x)<=30&&thGun(x)>=-60).map(x=>{const f=thGun(x);return[f,'<button type="button" class="row thR" data-thgo="'+esc(x.id)+'"><span class="ci gl" style="--c:'+thT(x)[2]+'">'+gi(thT(x)[1])+'</span><span class="mid"><b>'+esc(x.name)+(f<0?' taahhüdü bitti':': pazarlık zamanı')+'</b><small>'+esc((f<0?'Bitti ':'Bitiş ')+dTr(x.until)+' · '+thFy(x))+'</small></span>'+dPill(x.until)+'</button>']});
$('thIcs').onclick=()=>{const L=thAcik().filter(x=>thGun(x)>=0);if(!L.length)return toast('Süresi devam eden taahhüt yok');const st=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',k=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,' ');let o='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Aile Butce//TR\r\nCALSCALE:GREGORIAN\r\n';
 L.forEach(x=>{const a=new Date(x.until+'T12:00');a.setDate(a.getDate()-30);const g=dKey(a)>today()?dKey(a):x.until,ev=(u,d,s)=>'BEGIN:VEVENT\r\nUID:'+u+'@aile-butce\r\nDTSTAMP:'+st+'\r\nDTSTART;VALUE=DATE:'+d.replace(/-/g,'')+'\r\nSUMMARY:'+k(s)+'\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:'+k(s)+'\r\nTRIGGER:PT10H\r\nEND:VALARM\r\nEND:VEVENT\r\n';if(g!==x.until)o+=ev('th1'+x.id,g,x.name+': pazarlık zamanı, bitiş '+dTr(x.until)+' ('+thFy(x)+')');o+=ev('th2'+x.id,x.until,x.name+' taahhüdü bugün bitiyor')});
 saveFile('taahhut-hatirlaticilari.ics',o+'END:VCALENDAR\r\n','text/calendar',true)};
/* ========== Sürüm 1.1.7: fişi okuyan kamera ========== */
// Okuma bütünüyle telefonda yapılır (Tesseract, Apache-2.0). Fotoğraf okunmak için hiçbir yere gönderilmez; okuma dosyaları bir kez iner ve telefonda kalır.
const OKU_Y='ocr/';
const okSimd=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}catch(e){return false}};
let okW=null,okWp=null,okDin=null,okZ=0,okNo=0,okF=null;
const okYukle=()=>window.Tesseract?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=OKU_Y+'tesseract.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('yuk'))};document.head.appendChild(s)});
async function okIsci(){clearTimeout(okZ);if(okW)return okW;if(okWp)return okWp;
 okWp=(async()=>{await okYukle();const kok=new URL(OKU_Y,location.href).href;
  const w=await Tesseract.createWorker('tur',1,{workerPath:kok+'worker.min.js',corePath:kok+'tesseract-core-simd-lstm.wasm.js',langPath:kok.replace(/\/$/,''),workerBlobURL:false,cacheMethod:'none',logger:m=>okDin&&okDin(m),errorHandler:()=>{}});
  await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1',user_defined_dpi:'200'});okW=w;return w})();
 try{return await okWp}catch(e){okWp=null;throw e}}
const okBirak=()=>{clearTimeout(okZ);okZ=setTimeout(()=>{const w=okW;okW=okWp=null;w&&w.terminate().catch(()=>{})},90000)};
// Görsel hazırlığı: gri ton, gölge ve ışık farkını giderme, eğrilik düzeltme
function okGri(img,uz,K,kisa){const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,[x0,y0,w,h]=K||[0,0,W,H],k=Math.min(kisa?Math.min(2,kisa/Math.min(w,h)):1,uz/Math.max(w,h),Math.sqrt(4e6/(w*h)));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';
 // büyük küçültmelerde önce yarıya indirilir: noktalı yazılar kaybolmaz
 let src=img,a=[x0,y0,w,h],q=k;while(q<.5){const t=document.createElement('canvas');t.width=Math.round(a[2]/2);t.height=Math.round(a[3]/2);const y=t.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(src,...a,0,0,t.width,t.height);if(src!==img)src.width=1;src=t;a=[0,0,t.width,t.height];q*=2}
 x.drawImage(src,...a,0,0,c.width,c.height);return c}
// kâğıdı masadan ayırır: en büyük açık renkli alanın satır satır sol ve sağ sınırı; emin olunmazsa hiçbir şey kesilmez
function okKagit(c){const k=180/Math.max(c.width,c.height),w=Math.max(8,Math.round(c.width*k)),h=Math.max(8,Math.round(c.height*k)),s=document.createElement('canvas');s.width=w;s.height=h;const x=s.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.filter='blur(1.5px)';x.drawImage(c,0,0,w,h);
 const p=x.getImageData(0,0,w,h).data,n=w*h,g=new Uint8Array(n),H=new Int32Array(256);for(let i=0;i<n;i++){g[i]=(p[i*4]*77+p[i*4+1]*150+p[i*4+2]*29)>>8;H[g[i]]++}
 let top=0;for(let i=0;i<256;i++)top+=i*H[i];let sb=0,wb=0,en=0,es=128,fark=0;for(let i=0;i<256;i++){wb+=H[i];if(!wb||wb===n)continue;sb+=i*H[i];const mb=sb/wb,mf=(top-sb)/(n-wb),v=wb*(n-wb)*(mb-mf)**2;if(v>en){en=v;es=i;fark=mf-mb}}if(fark<45)return null;
 const E=new Int32Array(n),Q=[];let no=0,eb=0,ebn=0;for(let i=0;i<n;i++){if(E[i]||g[i]<=es)continue;no++;let a=0;Q.push(i);E[i]=no;while(Q.length){const q=Q.pop();a++;const u=q%w;for(const r of [u?q-1:-1,u<w-1?q+1:-1,q-w,q+w])if(r>=0&&r<n&&!E[r]&&g[r]>es){E[r]=no;Q.push(r)}}if(a>eb){eb=a;ebn=no}}
 if(eb<n*.1)return null;const L=[];let dol=0,gen=0;for(let y=0;y<h;y++){let a=w,b=-1;for(let u=0;u<w;u++)if(E[y*w+u]===ebn){if(u<a)a=u;b=u}L.push(b<0?null:[a,b]);if(b>=0)gen+=b-a+1}dol=eb/Math.max(1,gen);
 const V=L.filter(Boolean);if(dol<.6||V.length<h*.2||gen>n*.97)return null;
 // tek tük satır kaymaları çevresindekilere uydurulur
 const J=L.map((_,y)=>{const A=[],B=[];for(let q=Math.max(0,y-4);q<=Math.min(h-1,y+4);q++)if(L[q]){A.push(L[q][0]);B.push(L[q][1])}return A.length<3?null:[Math.min(...A)+1,Math.max(...B)-1]});
 {const S=J.map((r,i)=>r?i:-1).filter(i=>i>=0);if(S.length>8){J[S[0]]=null;J[S[S.length-1]]=null}}
 return{k,J}}
function okKutu(M,W,H){const d=Math.max(W,H)/180,S=M.J.map((r,i)=>r?i:-1).filter(i=>i>=0),x0=Math.max(0,Math.floor((Math.min(...S.map(i=>M.J[i][0]))-.5)*d)),x1=Math.min(W,Math.ceil((Math.max(...S.map(i=>M.J[i][1]))+1.5)*d)),y0=Math.max(0,Math.floor((S[0]-.5)*d)),y1=Math.min(H,Math.ceil((S[S.length-1]+1.5)*d));return[x0,y0,x1-x0,y1-y0]}
function okMaske(c,M,K,W,H){const x=c.getContext('2d'),d=Math.max(W,H)/180,k=c.width/K[2];x.fillStyle='#fff';M.J.forEach((r,y)=>{const t=Math.floor((y*d-K[1])*k),b=Math.ceil(((y+1)*d-K[1])*k)+1;if(b<0||t>c.height)return;if(!r){x.fillRect(0,t,c.width,b-t);return}x.fillRect(0,t,Math.max(0,(r[0]*d-K[0])*k),b-t);const q=((r[1]+1)*d-K[0])*k;x.fillRect(q,t,Math.max(0,c.width-q),b-t)});return c}
function okAydin(c){const w=c.width,h=c.height,x=c.getContext('2d',{willReadFrequently:true}),D=x.getImageData(0,0,w,h),p=D.data,n=w*h,g=new Uint8Array(n);
 for(let i=0,j=0;i<n;i++,j+=4)g[i]=(p[j]*77+p[j+1]*150+p[j+2]*29)>>8;
 // zemin parlaklığı: 8 kat küçük ızgarada yerel en parlak değer, sonra yumuşatma
 const s=Math.max(8,Math.round(Math.max(w,h)/150)),gw=Math.ceil(w/s),gh=Math.ceil(h/s),Z=new Float32Array(gw*gh);
 for(let y=0;y<gh;y++)for(let a=0;a<gw;a++){const B=[];for(let v=y*s;v<Math.min(h,(y+1)*s);v+=2)for(let u=a*s;u<Math.min(w,(a+1)*s);u+=2)B.push(g[v*w+u]);B.sort((q,r)=>q-r);Z[y*gw+a]=B[Math.floor(B.length*.85)]||255}
 const R=3;const yay=(F,mx)=>{const T=new Float32Array(F.length);for(let y=0;y<gh;y++)for(let a=0;a<gw;a++){let t=0,m=0,q=0;for(let v=Math.max(0,y-R);v<=Math.min(gh-1,y+R);v++)for(let u=Math.max(0,a-R);u<=Math.min(gw-1,a+R);u++){const z=F[v*gw+u];if(z>m)m=z;t+=z;q++}T[y*gw+a]=mx?m:t/q}return T};
 const B=yay(yay(Z,true),false);
 for(let y=0;y<h;y++){const fy=Math.min(gh-1.001,Math.max(0,y/s-.5)),y0=fy|0,ty=fy-y0;for(let a=0;a<w;a++){const fx=Math.min(gw-1.001,Math.max(0,a/s-.5)),x0=fx|0,tx=fx-x0,o=y0*gw+x0,oy=gh>1?gw:0,ox=gw>1?1:0;
  const b=(B[o]*(1-tx)+B[o+ox]*tx)*(1-ty)+(B[o+oy]*(1-tx)+B[o+oy+ox]*tx)*ty;let v=g[y*w+a]/Math.max(40,b);v=(v-.35)/.57;v=v<0?0:v>1?1:v;const j=(y*w+a)*4;p[j]=p[j+1]=p[j+2]=v*255;p[j+3]=255}}
 x.putImageData(D,0,0);return c}
function okEgim(c){const k=Math.min(1,520/Math.max(c.width,c.height)),s=document.createElement('canvas');s.width=Math.round(c.width*k);s.height=Math.round(c.height*k);const x=s.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,s.width,s.height);
 const w=s.width,h=s.height,p=x.getImageData(0,0,w,h).data,P=[];for(let y=0;y<h;y++)for(let a=0;a<w;a++)if(p[(y*w+a)*4]<140)P.push(a-w/2,y-h/2);if(P.length<400||P.length>w*h)return 0;
 const puan=d=>{const t=d*Math.PI/180,sn=Math.sin(t),cs=Math.cos(t),B=new Int32Array(h*2+w);let m=0;for(let i=0;i<P.length;i+=2)B[Math.round(P[i+1]*cs-P[i]*sn)+h+(w>>1)]++;for(let i=1;i<B.length;i++){const q=B[i]-B[i-1];m+=q*q}return m};
 let en=0,ep=puan(0)*1.02;for(let d=-15;d<=15;d++){const q=puan(d);if(q>ep){ep=q;en=d}}const m0=en;for(const e of [-.75,-.5,-.25,.25,.5,.75]){const q=puan(m0+e);if(q>ep){ep=q;en=m0+e}}return en}
function okYan(c){const k=Math.min(1,700/Math.min(c.width,c.height)),s=document.createElement('canvas');s.width=Math.round(c.width*k);s.height=Math.round(c.height*k);const x=s.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(c,0,0,s.width,s.height);const w=s.width,h=s.height,p=x.getImageData(0,0,w,h).data,T=Math.round(Math.min(w,h)/7),R=[];
 // küçük karelerde bakılır: kâğıt kenarı ve çizgiler sonucu bozmaz
 for(let y0=0;y0+T<=h;y0+=T>>1)for(let x0=0;x0+T<=w;x0+=T>>1){const Y=new Float32Array(T),X=new Float32Array(T);let t=0;for(let y=0;y<T;y++)for(let a=0;a<T;a++){const v=p[((y0+y)*w+x0+a)*4]<150?1:0;Y[y]+=v;X[a]+=v;t+=v}if(t<T*T*.04||t>T*T*.35)continue;
  const f=B=>{let m=0;for(let i=0;i<T;i++)m+=(B[i]-t/T)**2;let bos=0;for(let i=0;i<T;i++)if(B[i]<t/T*.12)bos++;return m*(1+bos/T*3)};R.push(Math.log((f(X)+1)/(f(Y)+1)))}
 if(R.length<3)return false;R.sort((a,b)=>a-b);const o=R[R.length>>1],ust=R.filter(v=>v>.3).length,alt=R.filter(v=>v<-.3).length;return o>.1&&ust>alt*1.3}
function okCeyrek(c,n){const o=document.createElement('canvas'),d=n%2;o.width=d?c.height:c.width;o.height=d?c.width:c.height;const x=o.getContext('2d');x.translate(o.width/2,o.height/2);x.rotate(n*Math.PI/2);x.drawImage(c,-c.width/2,-c.height/2);return o}
function okDon(c,d){if(Math.abs(d)<.3)return c;const t=-d*Math.PI/180,sn=Math.abs(Math.sin(t)),cs=Math.abs(Math.cos(t)),o=document.createElement('canvas');o.width=Math.round(c.width*cs+c.height*sn);o.height=Math.round(c.width*sn+c.height*cs);const x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);x.translate(o.width/2,o.height/2);x.rotate(t);x.imageSmoothingQuality='high';x.drawImage(c,-c.width/2,-c.height/2);return o}
/* okunan yazıdan tutar, tarih ve yer */
const okS=s=>String(s||'').toLocaleUpperCase('tr').replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C').replace(/Â/g,'A');
function okUz(a,b,mx){if(Math.abs(a.length-b.length)>mx)return mx+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]}
const okHarf=s=>okS(s).replace(/0/g,'O').replace(/[1|!]/g,'I').replace(/5/g,'S').replace(/8/g,'B').replace(/[^A-Z]/g,'');
const okVar=(s,k,mx=1)=>{const T=okS(s).split(/[^A-Z0-9|!]+/).map(okHarf).filter(Boolean);return T.some(t=>t.includes(k)||okUz(t,k,mx)<=mx)};
// 1.234,56 · 1234.56 · *345,50 · 345 ,50
function okTutar(s){const R=[],t=String(s).replace(/(?<=[\d.,\s*xX₺])[oO](?=[\d.,]|\b)/g,'0').replace(/(?<=\d)[lI|](?=[\d.,])/g,'1').replace(/(?<=[,.]\d)[oO]\b/g,'0').replace(/(?<=[,.])[oO](?=\d)/g,'0'),re=/(\d{1,3}(?:\s?[.,]\s?\d{3})+|\d{1,6})\s?[.,]\s?(\d{2})(?![.,:\/-]?\d)/g;let m;
 while(m=re.exec(t)){const on=t.slice(Math.max(0,m.index-3),m.index),so=t.slice(re.lastIndex,re.lastIndex+4);if(/[\d.,:\/-]$/.test(on)||/^\s*%/.test(so)||/%\s?$/.test(on))continue;const v=+(m[1].replace(/\D/g,'')+'.'+m[2]);if(v>0&&v<1e6)R.push({v,x:m.index,y:/[*xX×«»"'“”+#•]\s?-?$/.test(on)})}return R}
function okTarih(L,bug=today()){const en=(+bug.slice(0,4)-4)+bug.slice(4);let R=[];L.forEach((s,i)=>{const t=s.replace(/(?<=[\d.\/-])[oO]|[oO](?=[\d.\/-])/g,'0').replace(/(?<=[\d.\/-])[lI|](?=[\d.\/-])/g,'1'),re=/(?<!\d)([0-3]?\d)(?:\s?[.\/\-,:]\s?|\s)([01]?\d)(?:\s?[.\/\-,:]\s?|\s)(20\d\d)(?!\d)|(?<![\d.,])([0-3]?\d)[.\/\-]([01]?\d)[.\/\-](\d\d)(?![\d.,])/g;let m;while(m=re.exec(t)){const y=m[3]?+m[3]:2000+ +m[6],a=+(m[2]||m[5]),g=+(m[1]||m[4]);if(a<1||a>12||g<1||g>daysIn(y+'-'+pad(a)))continue;const k=y+'-'+pad(a)+'-'+pad(g);if(k>bug||k<en)continue;R.push({k,p:(okVar(s,'TARIH')?5:0)+(m[3]?1:0)+(/\d{2}\s?[:.]\s?\d{2}/.test(t.slice(re.lastIndex))?2:0)-i*.01-(/SON|GECERL|VADE|IADE|KAMPANYA/.test(okS(s))?6:0)})}
  const n=/(?<!\d)(20\d\d)-(\d\d)-(\d\d)(?!\d)/.exec(t);if(n&&n[0]<=bug&&n[0]>=en&&+n[2]<=12&&+n[3]<=31&&+n[2]&&+n[3])R.push({k:n[0],p:1-i*.01})});
 R.sort((a,b)=>b.p-a.p);return R[0]?.k||null}
const OK_YOK=/K\s?D\s?V|ARA\s?TOP|INDIR|ISKONTO|KAZAN|PUAN|KALAN|LIMIT|BAKIYE|MATRAH|BIRIM|PARA\s?US|USTU|ALINAN|YUVARLA|TOPLAM\s?(ADET|URUN|MIKTAR|KDV|KAZ)|TASARRUF|AVANTAJ|BONUS|CHIP/;
function okParaBul(L){const M=new Map(),ekle=(v,p,i,y)=>{const e=M.get(v)||{v,p:-9,n:0,i,y:0};e.p=Math.max(e.p,p);e.n++;e.i=i;if(y)e.y++;M.set(v,e)},kdv=[];let nak=null,us=null,ys=0,yt=0;
 L.forEach((s,i)=>{const u=okS(s),A=okTutar(s),yok=OK_YOK.test(u)||okVar(s,'TOPKDV'),top=okVar(s,'TOPLAM')||/\bT[O0]P\b/.test(u)||okVar(s,'ODENECEK')||okVar(s,'YEKUN'),gen=okVar(s,'GENEL')||okVar(s,'ODENECEK',2)||okVar(s,'YEKUN'),od=okVar(s,'NAKIT')||okVar(s,'KREDI')||okVar(s,'BANKA')||/\b(VISA|MASTER|TROY|BONUS|POS|KART|TEMASSIZ)\b/.test(u),tut=okVar(s,'TUTAR')||okVar(s,'TUTARI');
  if(/PARA\s?US|USTU/.test(u)&&A.length){us=A[A.length-1].v;return}
  A.forEach(x=>{yt++;if(x.y)ys++});if(/K\s?D\s?V|K\.?D\b/.test(u)||okVar(s,'TOPKDV'))A.forEach(x=>kdv.push(x.v));
  let p=yok?-6:top?(gen?10:8):tut?6:od?5:0;
  // başlık bir satırda, rakam hemen altında olabilir
  if(p>0&&!A.length){const B=okTutar(L[i+1]||'');if(B.length&&!/[A-ZÇĞİÖŞÜa-zçğıöşü]{3}/.test(L[i+1]))ekle(B[B.length-1].v,p-1,i,B[B.length-1].y)}
  A.forEach((x,k)=>{const son=k===A.length-1;if(okVar(s,'NAKIT')&&son)nak=x.v;ekle(x.v,p>0&&!son?0:p,i,x.y)})});
 // KDV, toplamın %1 ile %20'si arasındadır: toplamın doğruluğunu sınar
 const kOk=v=>kdv.some(k=>k<v&&k/v>=.0094&&k/v<=.168),oran=(k,v)=>k/v>=.0094&&k/v<=.168;
 // fiş yazı tipinde tutarın başındaki * bazen rakam okunur (*33,50 → 433,50): yalın hâli KDV'ye uyuyor ya da başka satırda duruyorsa o alınır
 [...M.values()].filter(e=>e.p>0&&!e.y&&e.v>=10).forEach(e=>{const t=e.v.toFixed(2);if(!/^[145789]\d+\./.test(t)||kOk(e.v))return;const y=+t.slice(1);if(y<.5)return;const f=M.get(y),yd=ys>=Math.max(1,(yt-ys)*.5);
  if((f&&yd&&!kOk(e.v))||(kdv.length&&!kOk(e.v)&&kOk(y))){const g=f||{v:y,p:-9,n:0,i:e.i,y:1};g.p=Math.max(g.p,e.p);g.n+=e.n;g.i=Math.max(g.i,e.i);M.set(y,g);M.delete(e.v)}else if(f||ys)e.sup=y});
 const E=[...M.values()],yuk=Math.max(0,...E.filter(e=>e.p>-6).map(e=>e.v));
 E.forEach(e=>{e.q=e.p+(e.n>1&&e.p>0?2:0)+(e.v===yuk?1.5:0)+(e.p>=6&&E.some(f=>f!==e&&f.p>=5&&f.v===e.v)?1:0);if(nak!=null&&us!=null&&us>0&&e.v===nak&&e.p<8)e.q-=4;if(nak!=null&&us!=null&&Math.abs(nak-us-e.v)<.006)e.q+=3});
 const S=E.filter(e=>e.p>-6).sort((a,b)=>b.q-a.q||b.i-a.i);let ilk=S[0]||null;
 // "TOPKDV" satırı "TOPLAM" diye okunduysa: iki toplamdan biri ötekinin vergisi kadarsa büyük olan toplamdır
 if(ilk){const b=S.find(e=>e.v>ilk.v&&(e.p>=5||e.n>1)&&oran(ilk.v,e.v));if(b&&!(ilk.n>1))ilk=b}
 const onay=!!ilk&&(kOk(ilk.v)||ilk.n>1&&ilk.p>=5&&!ilk.sup);
 if(ilk&&!ilk.sup&&!ilk.y&&!kOk(ilk.v)&&/^[145789]\d+\./.test(ilk.v.toFixed(2)))ilk.sup=+ilk.v.toFixed(2).slice(1)||0;
 return{v:ilk?ilk.v:null,kel:!!ilk&&ilk.p>=5,emin:!!ilk&&ilk.p>=5&&onay,diger:[...(ilk?.sup?[ilk.sup]:[]),...S.filter(e=>e!==ilk&&!(nak!=null&&us&&e.v===nak)).filter(e=>e.p>0||e.v>=yuk*.35).map(e=>e.v)].slice(0,3)}}
// bilinen yerler: [fişte aranan, yazılacak ad, kategori]
const OK_YER=[['MIGROS','Migros','market'],['BIM','BİM','market'],['A101','A101','market'],['SOK MARKET','Şok','market'],['CARREFOURSA','CarrefourSA','market'],['FILE','File Market','market'],['METRO','Metro','market'],['MACROCENTER','Macrocenter','market'],['HAKMAR','Hakmar','market'],['ONUR','Onur Market','market'],['KIM MARKET','Kim Market','market'],['TARIM KREDI','Tarım Kredi','market'],['OPET','Opet','ulasim'],['SHELL','Shell','ulasim'],['PETROL OFISI','Petrol Ofisi','ulasim'],['BP PETROLLERI','BP','ulasim'],['TOTAL','Total','ulasim'],['AYTEMIZ','Aytemiz','ulasim'],['TURKIYE PETROLLERI','TP','ulasim'],['LUKOIL','Lukoil','ulasim'],['ALPET','Alpet','ulasim'],['ECZANE','','saglik'],['ECZANESI','','saglik'],['HASTANESI','','saglik'],['GRATIS','Gratis','alisveris'],['WATSONS','Watsons','alisveris'],['ROSSMANN','Rossmann','alisveris'],['LC WAIKIKI','LC Waikiki','alisveris'],['DEFACTO','DeFacto','alisveris'],['KOTON','Koton','alisveris'],['FLO MAGAZ','Flo','alisveris'],['KOCTAS','Koçtaş','alisveris'],['BAUHAUS','Bauhaus','alisveris'],['IKEA','IKEA','alisveris'],['TEKNOSA','Teknosa','alisveris'],['MEDIA MARKT','MediaMarkt','alisveris'],['VATAN BILGISAYAR','Vatan Bilgisayar','alisveris'],['DECATHLON','Decathlon','alisveris'],['MADAME COCO','Madame Coco','alisveris'],['ENGLISH HOME','English Home','alisveris'],['D&R','D&R','alisveris'],['BOYNER','Boyner','alisveris'],['STARBUCKS','Starbucks',''],['BURGER KING','Burger King',''],['MCDONALD','McDonald’s',''],['KAHVE DUNYASI','Kahve Dünyası','']];
const okBas=s=>s.toLocaleLowerCase('tr').replace(/(^|[\s.&(-])(\p{L})/gu,(m,a,b)=>a+b.toLocaleUpperCase('tr'));
function okYer(L){const ust=L.slice(0,12),B=ust.join('\n'),F=' '+okS(B).replace(/[^A-Z0-9&]+/g,' ')+' ';
 // önce kendi kayıtlarınızdaki adlar: siz nasıl yazdıysanız öyle kalır
 const N=new Map();tum().forEach(t=>{if(t.kind==='out'&&t.note&&t.note.length>=3)N.set(t.note,(N.get(t.note)||0)+1)});let en=null;
 const tam=k=>k.length<=4?F.includes(' '+k+' '):F.includes(' '+k);
 OK_YER.forEach(x=>{if(!en&&x[1]&&tam(x[0]))en={ad:x[1],kat:x[2]}});
 const ken=[...N].map(([n,c])=>[n,c,okS(n).replace(/[^A-Z0-9&]+/g,' ').trim()]).filter(x=>x[2].length>=3&&(x[2].length>3||/^[A-Z]+$/.test(x[2]))&&!/^(MARKET|FATURA|KIRA|YAKIT|BENZIN|EKMEK|SU|YEMEK|ALISVERIS|PAZAR|SIGARA|CAY|KAHVE|ET|MEYVE)$/.test(x[2])&&F.includes(' '+x[2]+' ')).sort((a,b)=>b[2].length-a[2].length||b[1]-a[1])[0];
 if(ken)return{ad:ken[0],kat:en?.kat||'',ken:true};if(en)return en;
 for(const s of ust.slice(0,7)){const u=okS(s).trim(),h=(u.match(/[A-Z]/g)||[]).length,d=(u.match(/\d/g)||[]).length;if(/TARIH|SAAT|FIS|TOPLAM|KDV|KISIM|\bADET\b/.test(u)||okTarih([s]))break;if(h<4||d>2||h/u.replace(/\s/g,'').length<.75||okTutar(s).length)continue;
  if(/\b(VERGI|V\.?D|VKN|TCKN|MERSIS|TEL|FAX|MAH|MAHALLESI|CAD|CADDESI|SOK|SOKAK|BULVAR|BLV|NO|KAT|FIS|FATURA|ARSIV|SAYIN|TARIH|SAAT|KASIYER|KASA|HOSGELDINIZ|TESEKKUR|MUSTERI|SUBE|BELGE|ISYERI|TERMINAL|KREDI|BANKASI|YAPI|GARANTI|AKBANK|TURKIYE|WWW|COM|MUKELLEF|MERKEZ|MALI|DEGERI|BILGI|NUSHASI|ISYERI|ONAY|MAGAZASI SUBE|E-?ARSIV|OSMANIYE|DAIRESI|DAIRE|MH|CD|SK)\b/.test(u))continue;
  const uz=s.trim().split(/\s+/).filter(x=>x.replace(/[^\p{L}]/gu,'').length>1);if(!uz.length)continue;
  let ad=uz.join(' ').replace(/[^\p{L}\p{N}&.\s'-]/gu,'').replace(/\b(TİC|TIC|SAN|LTD|ŞTİ|STI|A\.?Ş|AŞ|AS|PAZ|GIDA SAN|İTH|IHR|İHR)\b.*$/iu,'').replace(/[\s.&'-]+$/,'').trim();if(ad.replace(/[^\p{L}]/gu,'').length<4)continue;
  const ec=OK_YER.find(x=>!x[1]&&okVar(s,x[0],1));return{ad:okBas(ad).slice(0,40),kat:ec?ec[2]:/MARKET|MANAV|KASAP|BAKKAL|SARKUTERI|FIRIN/.test(u)?'market':/PETROL|AKARYAKIT/.test(u)?'ulasim':'',tah:true}}
 return null}
function okLitre(L,top){const S=[];L.forEach(s=>{const m=/(\d{1,3})\s?[.,]\s?(\d{2,3})\s?(LT|L|LITRE|Lİ?TRE)\b/i.exec(okS(s));if(m){const l=+(m[1]+'.'+m[2]),B=[...s.matchAll(/(\d{1,3})\s?[.,]\s?(\d{2,3})/g)].map(x=>+(x[1]+'.'+x[2]));if(B.some(f=>f!==l&&f>5&&Math.abs(f*l-top)<=Math.max(1,top*.01)))S.push(l)}});return S[0]||null}
function okCoz(yazi,ust){const bol=x=>String(x||'').normalize('NFC').split(/\n+/).map(s=>s.replace(/\s+/g,' ').trim()).filter(s=>s.length>1),L=bol(yazi),t=okParaBul(L),y=okYer(ust==null?L:bol(ust));return{tutar:t.v,kel:t.kel,emin:t.emin,diger:t.diger,tarih:okTarih(L),yer:y?.ad||'',kat:y?.kat||'',litre:t.v?okLitre(L,t.v):null,satir:L.length}}
const okPuan=o=>(o.emin?6:0)+(o.kel?3:0)+(o.tutar?1:0)+(o.tarih?3:0)+(o.guven||0)/20;
async function okOku(f,din){const u=URL.createObjectURL(f);try{const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(new Error('ac'));img.src=u});
 const W=img.naturalWidth,H=img.naturalHeight,ufak=okGri(img,900);await new Promise(r=>setTimeout(r));const M=okKagit(ufak),K=M&&okKutu(M,W,H);okDin=din;
 const oku=async c=>{window.okIz&&okIz(c);const w=await okIsci(),r=await w.recognize(c,{},{text:true,blocks:true}),G=[];(r.data.blocks||[]).forEach(b=>b.paragraphs.forEach(q=>q.lines.forEach(l=>{const t=l.words.filter(x=>x.confidence>=(l.confidence>=75?30:55)).map(x=>x.text).join(' ');if(l.confidence>=45&&t)G.push(t)})));const o=okCoz(r.data.text,G.slice(0,12).join('\n'));o.guven=r.data.confidence;o.yazi=r.data.text;return o};
 const bir=async(mas,kisa)=>{let c=okGri(img,3000,mas?K:null,kisa);await new Promise(r=>setTimeout(r));okAydin(c);if(mas)okMaske(c,M,K,W,H);const yan=okYan(c);if(yan)c=okCeyrek(c,1);c=okDon(c,okEgim(c));let o=await oku(c);
  if(!(o.emin&&o.tarih)&&(yan||o.guven<45&&!o.emin)){const q=await oku(okCeyrek(c,2));if(okPuan(q)>okPuan(o)+1)o=q}c.width=1;return o};
 const kat=(o,q)=>{const a=okPuan(q)>okPuan(o)?q:o,b=a===q?o:q;return{...a,emin:a.emin||!!a.tutar&&a.kel&&b.kel&&a.tutar===b.tutar,tarih:a.tarih||b.tarih,yer:a.yer||b.yer,kat:a.yer?a.kat:b.kat,diger:[...new Set([...a.diger,b.tutar,...b.diger])].filter(v=>v&&v!==a.tutar).slice(0,3)}},t0=performance.now(),vakit=()=>performance.now()-t0<9000;
 let o=await bir(!!M,1000);
 // toplam kendi içinde doğrulanmadıysa ya da tarih yoksa başka büyüklükte bir kez daha okunur; iki okuma aynıysa güvenilir sayılır
 if(!(o.emin&&o.tarih)&&(o.kel||!M)&&vakit())o=kat(o,await bir(!!M,1450));
 if(M&&!(o.emin&&o.tarih)&&!(o.kel&&o.tarih)&&vakit())o=kat(o,await bir(false,1400));
 return o}finally{URL.revokeObjectURL(u);okDin=null;okBirak()}}

/* ---- arayüz ---- */
let okElT=false,okKoy=null,okYerV='';
const okDemo=()=>!!window.FBDEMO&&!window.OKU_VAR;
function okSifir(){okNo++;okElT=false;okKoy=null;okYerV='';$('okS').hidden=true;H('okS','');document.querySelectorAll('#txForm .okD').forEach(x=>x.classList.remove('okD'))}
function okCiz(x){$('okS').hidden=false;H('okS',(x.im?'<img src="'+x.im+'" alt="">':'')+'<div class="okT"><b>'+esc(x.b)+'</b>'+(x.s?'<small>'+esc(x.s)+'</small>':'')+(x.yz!=null?'<span class="track"><i style="width:'+x.yz+'%"></i></span>':'')+(x.c?.length?'<span class="okC">'+x.c.map(v=>'<button type="button" data-okv="'+v+'">'+esc(fmt(v))+'</button>').join('')+'</span>':'')+'</div><button type="button" class="shDel" data-okx aria-label="'+(x.yz!=null?'Okumayı durdur':'Bu notu kapat')+'">×</button>')}
function okYaz(v){calcClear();$('fAmt').value=v;okKoy=v;$('amtBox').classList.add('okD');txUi()}
async function okBasla(f){const no=++okNo;let im='';const ben=()=>no===okNo&&$('txSheet').classList.contains('on')&&!editing;
 try{im=await shrinkImg(f)}catch(e){toast('Bu fotoğraf açılamadı, başka bir fotoğraf deneyin');return}
 if(!ben())return;fPh={d:im};drawPh();
 if(okDemo()){okCiz({im,b:'Fotoğraf eklendi',s:'Fiş okuma bu önizlemede kapalıdır, telefondaki uygulamada çalışır.'});return}
 if(!okSimd()){okCiz({im,b:'Fotoğraf eklendi',s:'Bu telefonda fiş okuma desteklenmiyor. Tutarı elle yazabilirsiniz.'});return}
 let ilk=false;try{ilk=!localStorage.getItem('oku-in')}catch(e){}
 const d={im,b:'Fiş okunuyor',s:ilk?'Okuma dosyası bir kez iniyor, yaklaşık 4 MB. Sonra internetsiz de okur.':'Fotoğraf telefonunuzdan çıkmaz.',yz:4};okCiz(d);
 const din=m=>{if(!ben())return;if(m.status==='recognizing text'&&d.s.startsWith('Okuma')){d.s='Fotoğraf telefonunuzdan çıkmaz.'}const y=m.status==='recognizing text'?30+Math.round(m.progress*65):Math.round((m.progress||0)*25);if(y>d.yz){d.yz=y;okCiz(d)}};
 let o=null,hata=null,z=0;try{o=await Promise.race([okOku(f,din),new Promise((_,g)=>{z=setTimeout(()=>g(new Error('sure')),ilk?120000:40000)})])}catch(e){hata=e||new Error('?')}finally{clearTimeout(z)}
 if(hata){const w=okW;okW=okWp=null;w&&w.terminate().catch(()=>{})}else try{localStorage.setItem('oku-in','1')}catch(e){}
 if(!ben())return;
 if(hata){console.warn('fiş okuma',hata);okCiz({im,b:'Fiş okunamadı',s:hata.message==='sure'?'Okuma çok uzun sürdü. Fotoğraf kayda eklendi, tutarı elle yazın.':!navigator.onLine||hata.message==='yuk'||/fetch|network|import/i.test(String(hata.message||hata))?'Okuma dosyası inemedi. İnternete bağlanınca yeniden deneyin; fotoğraf kayda eklendi.':'Fotoğraf kayda eklendi, tutarı elle yazın.'});return}
 okDoldur(o,im)}
function okDoldur(o,im){const ne=[],C=new Set([...(o.tutar?[o.tutar]:[]),...(o.diger||[])]),kat=k=>k&&CAT[k]&&!CAT[k].hidden&&CAT[k].kind!=='in';
 if(o.tutar){if(!$('fAmt').value||okKoy!=null&&num($('fAmt').value)===okKoy){okYaz(o.tutar);ne.push('tutar')}}
 if(o.tarih&&!okElT){$('fDate').value=o.tarih;$('fDate').closest('.fmR').classList.add('okD');ne.push('tarih')}
 if(o.yer&&(!$('fNote').value.trim()||okYerV&&$('fNote').value===okYerV)){const c0=cat;$('fNote').value=okYerV=o.yer;$('fNote').closest('.fmR').classList.add('okD');ne.push('yer');
  // önce sizin kayıtlarınızdan öğrenilen kategori, yoksa bilinen yerin kategorisi
  if(!catTouched){$('fNote').dispatchEvent(new Event('change'));if(cat===c0&&kat(o.kat)&&!tum().some(t=>t.kind==='out'&&(t.note||'').trim().toLocaleLowerCase('tr')===o.yer.toLocaleLowerCase('tr'))){cat=o.kat;fCar=carCat()?(fCar||(cars.length===1?cars[0].id:null)):null;drawCats()}}}
 if(ne.includes('yer')&&carCat()&&!fCar&&cars.length===1){fCar=cars[0].id;drawCarF()}
 if(o.litre&&carCat()&&fCar&&!$('carX').hidden&&!$('fLt').value){$('fLt').value=String(o.litre).replace('.',',');$('fLt').dispatchEvent(new Event('input'));ne.push('litre')}
 C.delete(num($('fAmt').value));const c=[...C].slice(0,3);txUi();
 if(!ne.length&&!c.length){okCiz({im,b:'Fiş okunamadı',s:'Fotoğraf kayda eklendi, tutarı elle yazın. Fişi düz bir yere koyup aydınlıkta, tam karşıdan çekince daha iyi okunur.'});return}
 const l=ne.length>1?ne.slice(0,-1).join(', ')+' ve '+ne[ne.length-1]:ne[0]||'';
 okCiz({im,b:l?'Fişten okundu: '+l:'Fişte başka tutar göründü',s:(o.tutar?(o.emin?'':'Tutar net okunamadı. '):'Tutar okunamadı, elle yazın. ')+'Fişle karşılaştırıp kaydedin.'+(c.length?' Fişteki diğer tutarlar:':''),c})}
$('okFile').onchange=e=>{const f=e.target.files?.[0];e.target.value='';if(f)okBasla(f)};
$('okS').onclick=e=>{const v=e.target.closest('[data-okv]');if(v){okYaz(+v.dataset.okv);$('okS').querySelectorAll('[data-okv]').forEach(x=>x.classList.toggle('on',x===v));return}if(e.target.closest('[data-okx]')){okNo++;$('okS').hidden=true}};
$('fDate').addEventListener('input',()=>{okElT=true;$('fDate').closest('.fmR').classList.remove('okD')});$('dQ').addEventListener('click',()=>{okElT=true;$('fDate').closest('.fmR').classList.remove('okD')});
$('fAmt').addEventListener('input',()=>$('amtBox').classList.remove('okD'));$('fNote').addEventListener('input',()=>$('fNote').closest('.fmR').classList.remove('okD'));
const thAylT=z=>z.per==='y'?z.amount/12:z.amount;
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
 const b=yBatch(),d={name,buy,until,price:edW?(edW.price||null):(wTx?.inst?.total||wTx?.amount||null),tx:edW?(edW.tx||null):(wTx?.id||null),ph:wPh?.d?phPut(b,wPh.d):wPh?.del?null:edW?(edW.ph||null):(wTx?.ph||null),by:edW?.by||me.uid,at:edW?.at||Date.now()};
 if(edW?.ph&&edW.ph!==d.ph)phDrop(b,edW.ph);b.set(edW?doc(col('warr'),edW.id):doc(col('warr')),d);commit(b);$('waSheet').classList.remove('on');toast(name+' garantisi kaydedildi')};
// Fotoğraf hem kayıtta hem garantide kullanılıyor olabilir: başka yerde kullanılmıyorsa silinir
function phDrop(b,id){if(!id||warr.filter(w=>w.ph===id&&w.id!==edW?.id).length||(edW?.ph===id&&edW.tx))return;b.delete(doc(col('photos'),id));delete phCache[id]}
$('waDel').onclick=()=>{const w=edW;if(!w)return;const {id,...body}=w;const b=yBatch();b.delete(doc(col('warr'),id));commit(b);$('waSheet').classList.remove('on');toast(w.name+' garantisi silindi',()=>{const b2=yBatch();b2.set(doc(col('warr'),id),body);commit(b2)})};
// Özet'te yaklaşanlar: araç tarihleri ve bitmek üzere olan garantiler
function evRows(){const o=[];cars.forEach(c=>{const r=c.bakimKm&&carKm(c)?c.bakimKm-carKm(c):null,g=c.bakim?dayDiff(c.bakim):null;if(r!=null&&r<=1000&&!(g!=null&&g<=15&&g>=-30))o.push([r>0?10:-1,'<div class="row"><span class="ci gl" style="--c:#bd4b12">'+gi('wrench')+'</span><span class="mid"><b>Bakım</b><small>'+esc(c.name)+' · '+esc(km0(c.bakimKm))+'</small></span><span class="pill '+(r>0?'soon':'late')+'">'+(r>0?km0(r)+' kaldı':km0(-r)+' geçti')+'</span></div>'])});
 cars.forEach(c=>CARD.forEach(([k,n,i,cl])=>{if(!c[k])return;const f=dayDiff(c[k]);if(f<=15&&(f>=-30||k==='vergi'))o.push([f,'<div class="row"><span class="ci gl" style="--c:'+cl+'">'+gi(i)+'</span><span class="mid"><b>'+esc(n)+'</b><small>'+esc(c.name)+' · '+esc(dTr(c[k]))+(k==='vergi'&&c.vergiT?' · '+esc(fmt(c.vergiT)):'')+'</small></span>'+dPill(c[k])+'</div>'])}));
 warr.forEach(w=>{const f=dayDiff(w.until);if(f>=0&&f<=15)o.push([f,'<div class="row"><span class="ci gl" style="--c:#0f6466">'+gi('shield-check')+'</span><span class="mid"><b>'+esc(w.name)+' garantisi bitiyor</b><small>Son gün '+esc(dTr(w.until))+'</small></span>'+dPill(w.until)+'</div>'])});o.push(...thOzet());return o.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')}

/* ========== Sürüm 1.1: görünüm ========== */
const YAZI={s:.92,m:1,l:1.12};
function yaziSet(k){const r=document.documentElement;if(!YAZI[k])k='m';if(k==='m')delete r.dataset.yazi;else r.dataset.yazi=k;document.querySelectorAll('#yzSeg button').forEach(b=>b.classList.toggle('on',b.dataset.yz===k));fitYeni()}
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
async function dnTopla(){const [ts,as,gs,bs]=await Promise.all([getDocs(col('tx')),getDocs(col('accounts')),getDocs(col('goals')),getDocs(col('bakim'))]);
 if([ts,as].some(s=>s.metadata?.fromCache)&&!window.FBDEMO)throw{code:'unavailable'};
 const L=ts.docs.map(d=>({id:d.id,...d.data()})),A=as.docs.map(d=>({id:d.id,...d.data()})),G=gs.docs.map(d=>({id:d.id,...d.data()})),B={},S={},o=[];
 L.forEach(t=>{const e=eff(t);for(const id in e){const k=e[id].debt!==undefined?'debt':'balance';B[id]=(B[id]||0)+(e[id][k]||0)}if(t.kind==='goal')S[t.goal]=(S[t.goal]||0)+t.amount});
 A.filter(x=>x.name&&acc(x.id)).forEach(x=>{const c=x.type==='card',v=r2n(c?x.debt:x.balance),h=r2n(B[x.id]);if(Math.abs(v-h)>=.01)o.push({k:'acc',id:x.id,n:x.name,v,h,c})});
 G.filter(g=>g.name).forEach(g=>{const v=r2n(g.saved),h=r2n(S[g.id]);if(Math.abs(v-h)>=.01)o.push({k:'goal',id:g.id,n:g.name,v,h})});
 // aynı fatura, abonelik, kredi ya da düzenli işlem aynı ay için iki kez yazılmış mı
 const T={},ad=(k,t)=>(T[k]=T[k]||[]).push(t);L.forEach(t=>{const m=t.bm||/^abn_.*_(\d{4}-\d{2})$/.exec(t.id)?.[1]||t.month;if(t.bill)ad('f'+t.bill+m,t);if(t.loan)ad('k'+t.loan+m,t);if(t.sub)ad('a'+t.sub+m,t)});
 Object.values(T).filter(x=>x.length>1).forEach(x=>o.push({k:'cift',n:x[0].note||catN(x[0].cat),t:x}));
 // taksit grubu eksik mi, taksitlerin toplamı alışverişe eşit mi
 const I={};L.forEach(t=>{if(t.grp&&t.inst)(I[t.grp]=I[t.grp]||[]).push(t)});Object.values(I).forEach(x=>{const s=r2n(x.reduce((a,t)=>a+t.amount,0));if(x.length!==x[0].inst.n||Math.abs(s-x[0].inst.total)>=.01)o.push({k:'taksit',n:x[0].note||'Taksit',s,t:x})});
 // araç defterindeki tutar, Hareketler'deki giderle aynı mı
 bs.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.cost).forEach(x=>{const h=r2n(L.filter(t=>t.bk===x.id).reduce((a,t)=>a+t.amount,0));if(Math.abs(h-x.cost)>=.01)o.push({k:'arac',id:x.id,n:TIP[tipOf(x)].n+', '+dTr(x.date),v:x.cost,h})});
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
  arac:x=>'<div class="card pad dnR"><b>'+esc(x.n)+'</b><p class="note">Araç defterinde '+esc(fmt(x.v))+', Hareketler’de '+esc(fmt(x.h))+' yazıyor. Araç sayfasında kaydı sola kaydırıp Düzenle’den tekrar kaydedin.</p></div>',
  bozuk:x=>'<div class="card pad dnR"><b>'+esc(x.n)+'</b><p class="note">Bu kaydın tarihi ya da tutarı eksik.</p></div>'};
 H('dnBody','<p class="note" style="margin:0 0 10px">'+r.n+' kaydın tamamı baştan toplandı.</p><div class="dtBox">'+s(['acc'],'Hesap bakiyeleri ve kart borçları')+s(['goal'],'Birikim hedefleri')+s(['cift'],'Aynı ay için iki kez ödeme')+s(['taksit'],'Taksitlerin toplamı')+s(['arac'],'Araç defteri ve giderleri')+s(['bozuk'],'Tarih ve tutarlar')+'</div>'+(r.o.length?r.o.map(x=>row[x.k](x)).join(''):'<p class="note" style="margin-top:12px">Her şey kuruşu kuruşuna tutuyor.</p>'))}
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
 // abonelik arşivi
 {const V=L.filter(t=>t.kind==='out'&&(t.cat==='abonelik'||t.sub)).sort((x,y)=>x.date.localeCompare(y.date)),M={};V.forEach(t=>{const k=t.month||t.date.slice(0,7);M[k]=(M[k]||0)+t.amount});const R=V.map(t=>[[mShort(t.month||t.date.slice(0,7)),S.bold],[subOf(t)?.name||t.note||'Abonelik'],d1(t.date),[r2(t.amount),S.money],[an(t.acc)],[t.auto?'Otomatik':'Elle'],[pName(t.by)]]);
  if(R.length)R.push(son(7,{3:V.reduce((x,t)=>x+t.amount,0)}),[],H0(['Ay','Ödeme sayısı','','Toplam']),...Object.keys(M).sort().map(k=>[[mShort(k),S.bold],[V.filter(t=>(t.month||t.date.slice(0,7))===k).length,S.int],[''],[r2(M[k]),S.money]]));
  add('Abonelik arşivi',[16,26,14,16,20,14,18],'Abonelik ödemeleri, ay ay',['Ay','Abonelik','Tarih','Tutar','Hesap','Ödeme','Ekleyen'],3,R,'Abonelik ödemesi yok')}
 // kart taksitleri
 {const G={};all.forEach(t=>{if(t.grp&&t.inst)(G[t.grp]=G[t.grp]||[]).push(t)});const R=Object.values(G).map(x=>{x.sort((a,b)=>a.inst.i-b.inst.i);const t=x[0],od=x.filter(q=>q.month<=nk),kl=x.filter(q=>q.month>nk);return{k:kl.length,d:t.date,v:kl.reduce((a,q)=>a+q.amount,0),r:[[t.note||catN(t.cat),S.bold],[catN(t.cat)],[an(t.acc)],d1(t.date),[r2(t.inst.total),S.money],[t.inst.n,S.int],[r2(t.amount),S.money],[od.length,S.int],[kl.length,S.int],[r2(kl.reduce((a,q)=>a+q.amount,0)),S.money],[mShort(x[x.length-1].month)],[pName(t.by)]]}}).sort((a,b)=>(b.k>0)-(a.k>0)||b.d.localeCompare(a.d));
  const rr=R.map(x=>x.r);if(rr.length)rr.push(son(12,{9:R.reduce((a,x)=>a+x.v,0)}));add('Taksitler',[30,20,18,14,17,12,16,16,14,17,18,18],'Kart taksitleri',['Alışveriş','Kategori','Kart','Alış tarihi','Toplam','Taksit','Aylık taksit','Yansıyan taksit','Kalan taksit','Kalan tutar','Son taksit','Ekleyen'],4,rr,'Taksitli alışveriş yok')}
 // birikim: hedefler ve hareketleri
 {const R=goals.map(g=>{const c=goalCalc(g);return [[g.name,S.bold],[r2(g.target),S.money],[r2(g.saved),S.money],[c.left,S.money],[g.target?Math.min(1,Math.round((g.saved||0)/g.target*1e4)/1e4):0,S.pct],[g.by?mShort(g.by.slice(0,7)):'Belirtilmemiş'],[c.per&&c.ml>0?r2(c.per):'',S.money],g.soz?d1(dKey(new Date(g.soz.at))):[g.sozI?'Birlikte başlatılacak':'']]});
  if(R.length)R.push(son(8,{1:goals.reduce((a,g)=>a+(g.target||0),0),2:goals.reduce((a,g)=>a+(g.saved||0),0)}));
  add('Birikim',[26,18,18,18,14,18,20,20],'Birikim hedefleri',['Hedef','Hedef tutar','Biriken','Kalan','Tamamlanan','Hedef ayı','Ayda gereken','İkimizin sözü'],1,R,'Hedef eklenmemiş');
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
 {const R=cars.map(c=>{const V=L.filter(t=>aracOf(t)===c.id),F=V.filter(t=>t.car===c.id&&t.lt&&t.km),s=carStats(c.id,V),hep=V.filter(t=>t.kind==='out');return [[c.name,S.bold],[c.plate||''],[carKm(c,s)||'',S.int],[s.avg?Math.round(s.avg*100)/100:'Yetersiz veri'],[s.per?r2(s.per):'',S.money],[r2(F.reduce((a,t)=>a+t.lt,0))],[r2(s.year),S.money],[r2(s.ay),S.money],[r2(hep.reduce((a,t)=>a+t.amount,0)),S.money],...CARD.map(([k])=>d1(c[k])),[c.vergiT?r2(c.vergiT):'',S.money],[c.bakimKm||'',S.int],[c.ph||carVar(c.name)?'Var':'']]});
  add('Araç',[24,14,14,18,17,14,17,17,18,15,17,14,14,13,12],'Araç defteri',['Araç','Plaka','Kilometre','100 km’de litre','Km başı yakıt','Toplam litre','Bu yıl','Bu ay','Tüm harcama',...CARD.map(x=>x[1]),'Ödenecek vergi','Bakım km','Fotoğraf'],2,R,'Araç eklenmemiş');
  const Y=L.filter(t=>aracOf(t)).sort((a,b)=>a.date.localeCompare(b.date));if(Y.length)P[P.length-1].rows.push([],H0(['Yakıt ve araç harcamaları','Tarih','Kilometre','Litre','Litre fiyatı','Depo','Tutar','Açıklama','Ekleyen']),...Y.map(t=>[[cars.find(c=>c.id===aracOf(t))?.name||'Silinmiş araç'],d1(t.date),[t.km||'',S.int],[t.lt||''],[t.lt?r2(t.amount/t.lt):'',S.money],[t.lt?(t.full===false?'Tam dolmadı':'Tam doldu'):''],[r2(t.amount),S.money],[t.note||catN(t.cat)],[pName(t.by)]]))}
 // bakım
 {const cn=id=>cars.find(c=>c.id===id)?.name||'Silinmiş araç',V=[...bakimL].sort((a,b)=>a.date.localeCompare(b.date)||(a.km||0)-(b.km||0)),R=V.map(b=>[[cn(b.car),S.bold],[TIP[tipOf(b)].n],d1(b.date),[b.km||'',S.int],[b.tip==='vergi'?vgAd(b.don):(b.items||[]).map(i=>i.n+(i.d?' ('+i.d+')':'')).join(', ')],[b.shop||''],[b.cost?r2(b.cost):'',S.money],[b.tx?(b.acc?acc(b.acc)?.name||'Silinmiş hesap':'Eski ödeme'):''],[b.inst||''],[b.nextKm||'',S.int],d1(b.nextDate),[b.note||''],[pName(b.by)]]);if(R.length)R.push(son(13,{6:r2(V.reduce((a,b)=>a+(b.cost||0),0))}));
  add('Araç işlemleri',[24,17,14,13,58,24,14,18,9,15,17,34,16],'Bakım, muayene, sigorta, kasko ve araç vergisi',['Araç','Tür','Tarih','Kilometre','Değişenler ya da dönem','Servis ya da şirket','Tutar','Hesap','Taksit','Sonraki bakım km','Sonraki tarih','Not','Ekleyen'],99,R,'Kayıt eklenmemiş');
  const Q=[];cars.forEach(c=>{const cur=carKm(c),g=new Set();bkL(c.id).forEach(b=>(b.items||[]).forEach(i=>{const k=sikKey(i.n);if(g.has(k))return;g.add(k);Q.push([[c.name],[i.n,S.bold],[i.d||''],d1(b.date),[b.km||'',S.int],[b.km&&cur>=b.km?cur-b.km:'',S.int]])}))});if(Q.length)P[P.length-1].rows.push([],H0(['Parça durumu: araç','Parça','Ayrıntı','Son değişim','Değiştiği km','Üzerinden geçen km']),...Q)}
 // garanti
 add('Garanti',[30,15,15,17,18,14,16],'Garanti takibi',['Ürün','Alış tarihi','Garanti sonu','Fiyat','Durum','Kalan gün','Belge fotoğrafı'],99,[...warr].sort((a,b)=>a.until.localeCompare(b.until)).map(w=>{const f=dayDiff(w.until);return [[w.name,S.bold],d1(w.buy),d1(w.until),[w.price?r2(w.price):'',S.money],[f<0?'Bitti':'Devam ediyor'],[f<0?'':f,S.int],[w.ph?'Var':'']]}),'Garanti eklenmemiş');
 // taahhütler
 {const y1=wEnd(today(),-12),R=[...thL].sort((a,b)=>(a.kapat?1:0)-(b.kapat?1:0)||a.until.localeCompare(b.until)).flatMap(x=>{const B=thBul(x.bag),O=L.filter(t=>thEsl(x,t)&&t.date>y1&&t.date<=today()),P=[...(x.past||[])].reverse(),sat=(z,i)=>{const o=P[i],f=i?null:dayDiff(x.until),d=o?thAylT(z)-thAylT(o):null;return [[x.name,i?0:S.bold],[thT(x)[0]],[x.firma||''],d1(z.start),d1(z.until),[r2(z.amount),S.money],[z.per==='y'?'Yılda':'Ayda'],[d==null?'':r2(d),S.money],[d==null?'':Math.round(d/(thAylT(o)||1)*1e4)/1e4,S.pct],[i?'':r2(O.reduce((a,t)=>a+t.amount,0)),S.out],[i?'':O.length,S.int],[i?'':x.kapat||f<0?'':f,S.int],[i?'Önceki dönem':x.kapat?'Arşivde':f<0?'Bitti':f<=30?'Pazarlık zamanı':'Devam ediyor'],[i?'':B?B.ad+' ('+B.tip+')':x.bag?'Silinmiş kayıt':x.per==='y'?'Yılda bir gider':'Elle ekleniyor'],[i?'':x.note||'']]};return [sat(x,0),...P.map((p,i)=>sat(p,i+1))]});
  add('Taahhütler',[28,13,22,15,15,15,10,18,12,20,14,13,18,28,34],'Taahhütler ve önceki dönemleri',['Taahhüt','Tür','Firma ya da kişi','Başlangıç','Bitiş','Tutar','Dönem','Aylık değişim','Değişim %','Son 12 ayda ödenen','Ödeme sayısı','Kalan gün','Durum','Ödemeler','Not'],99,R,'Taahhüt eklenmemiş')}
 // etiketler
 {const T={};L.forEach(t=>(t.tags||[]).forEach(g=>{const e=T[g]||(T[g]={n:0,i:0,o:0,a:t.date,b:t.date});e.n++;if(t.kind==='in')e.i+=t.amount;if(t.kind==='out')e.o+=t.amount;if(t.date<e.a)e.a=t.date;if(t.date>e.b)e.b=t.date}));
  add('Etiketler',[28,12,18,18,15,15],'Etiketlere göre',['Etiket','Kayıt','Gider','Gelir','İlk kayıt','Son kayıt'],1,Object.entries(T).sort((a,b)=>b[1].o-a[1].o).map(([g,e])=>[[g,S.bold],[e.n,S.int],[r2(e.o),S.out],[r2(e.i),S.inn],d1(e.a),d1(e.b)]),'Etiketli kayıt yok')}
 // en çok ödenen yerler
 add('Yerler',[32,20,12,18,18],'En çok nereye ödendi',['Yer','Kategori','Kaç kez','Toplam','Ortalama'],2,places(L).map(e=>[[e.n,S.bold],[catN(e.cat)],[e.c,S.int],[r2(e.s),S.out],[r2(e.s/e.c),S.money]]),'Açıklamalı gider yok');
 // alışveriş
 add('Alışveriş',[30,16,18,18,20],'Alışveriş listesi',['Ürün','Durum','Ekleyen','Alan','Eklenme'],99,[...shop].sort((a,b)=>(a.done?1:0)-(b.done?1:0)).map(x=>[[x.name,S.bold],[x.done?'Alındı':'Alınacak'],[pName(x.by)],[x.doneBy?pName(x.doneBy):''],[x.at?xlTime(x.at):'',S.dt]]),'Liste boş');
 {const Q=sikDocs.filter(x=>x.name&&!x.hid).sort((a,b)=>(+b.n||0)-(+a.n||0));if(Q.length)P[P.length-1].rows.push([],H0(['Sık alınanlar','Kaç kez']),...Q.map(x=>[[x.name],[+x.n||0,S.int]]))}
 // ilkler rafı
 add('İlkler',[22,46,18,22],'İlkler rafı',['Madalya','Ne zaman kazanılır','Tarih','Durum'],99,ilkler([...L,...next]).map(x=>[[x.n,S.bold],[x.ne],x.d.length===7?[mShort(x.d)]:d1(x.d),[x.d?'Kazanıldı':x.p]]));
 // bekleme odası, yorumlar, iyi ki mi keşke mi, zaman kapsülü
 {const V=bekVaz(),R=[...bekL].sort((x,y)=>(x.st!=='bekle')-(y.st!=='bekle')||(y.at||0)-(x.at||0)).map(x=>[[x.name,S.bold],[r2(x.amount),S.money],[{bekle:'Bekliyor',vaz:'Vazgeçildi',al:'Alındı'}[x.st]||''],[pName(x.by)],d1(dKey(new Date(x.at))),d1(x.until),x.stAt?d1(dKey(new Date(x.stAt))):[''],[x.stBy?pName(x.stBy):''],[x.st==='vaz'?r2(x.amount):'',S.inn],[bekOd(x)?r2(bekOd(x)):'',S.out]]);if(R.length)R.push(son(10,{8:V.reduce((p,x)=>p+x.amount,0),9:bekL.reduce((p,x)=>p+bekOd(x),0)}));
  add('Bekleme odası',[30,16,14,18,14,16,14,18,18,16],'Bekleme odası',['İstek','Tutar','Durum','Ekleyen','Eklenme','Sorulacağı gün','Karar günü','Karar veren','Kazanılan','Ödenen'],1,R,'Bekleme odasına istek eklenmemiş')}
 add('Yorumlar',[20,30,16,18,70],'Kayıtlara yazılan yorumlar',['Zaman','Kayıt','Kayıt tutarı','Yazan','Yorum'],2,[...yorL].sort((x,y)=>y.at-x.at).map(y=>[[xlTime(y.at),S.dt],[y.ti||'Kayıt',S.bold],[y.a?r2(y.a):'',S.money],[pName(y.by)],[y.m]]),'Yorum yazılmamış');
 {const U=house?.members||[],D=dgSatir();add('İyi ki mi, keşke mi',[30,16,14,20,...U.map(()=>20),18],'İyi ki mi, keşke mi (10.000 ₺ ve üstü)',['Harcama','Tutar','Tarih','Kategori',...U.map(nm1),'Sonuç'],1,D.map(x=>[[x.ti,S.bold],[r2(x.amount),S.money],d1(x.date),[catN(x.cat)],...U.map(u=>[DG_N[dgA(x.k,u)]||'Cevap yok']),[{iyi:'İyi ki',kes:'Keşke',iki:'Ayrı düştünüz'}[dgSon(x.k)]||'']]),'10.000 ₺ ve üstü harcama yok')}
 add('Zaman kapsülü',[16,18,16,14,18,18,18,18,18,60],'Zaman kapsülleri',['Mühürlenme','Mühürleyen','Açılacağı gün','Durum','Toplam varlık','Hesaplardaki para','Birikim','Kart borcu','Kredi borcu','Notlar'],4,[...kapL].sort((x,y)=>x.at-y.at).map(k=>{const o=kpHaz(k),s=k.s||{},m=v=>[o?r2(v||0):'Mühürlü',o?S.money:undefined];return [d1(dKey(new Date(k.at))),[pName(k.by)],d1(k.open),[o?'Açıldı':'Mühürlü'],m(s.net),m(s.cash),m(s.sv),m(s.card),m(s.ln),[o?kpG(k).map(u=>nm1(u)+': '+k.n[u].m).join(' | '):kpG(k).length?'Not bırakan: '+kpG(k).map(nm1).join(', '):'']]}),'Kapsül hazırlanmamış');
 // işlem geçmişi
 const W={add:'Ekledi',edit:'Düzeltti',del:'Sildi',geri:'Geri aldı'};add('İşlem geçmişi',[20,18,13,20,34,17,60,80,14],'Kim ne zaman ne yaptı, neyi neyle değiştirdi',['Zaman','Kişi','İşlem','Bölüm','Ad','Tutar','Değişiklik (önce → sonra)','Bütün bilgiler','Yapılış'],99,[...ek.log].filter(l=>l.at).sort((a,b)=>b.at-a.at).map(l=>[[xlTime(l.at),S.dt],[pName(l.by)],[W[l.act]||'Ekledi'],[(LG_T[lgOku(l).k]||['Hesap ve birikim'])[0]],[lgOku(l).ti,S.bold],[l.amount?r2(l.amount):'',S.money],[lgOku(l).ch.map(c=>c.a+': '+(c.e||'yok')+' → '+(c.y||'yok')).join('; ')],[lgOku(l).d.length?lgOku(l).d.map(x=>x.a+': '+x.v).join('; '):lgOku(l).tx],[l.oto?'Otomatik':'Elle']]));
 return P}
const IC_NOT={'Taahhütler':'Sözleşmeler, bitiş günleri, fiyat değişimi ve ödenenler','Araç işlemleri':'Bakım, muayene, sigorta ve parça durumu','İlkler':'Ortak başarılar ve tarihleri','Özet':'Ay ay gelir, gider, net ve grafik','Gün gün':'İşlem olan her günün toplamı','Kayıtlar':'Bütün kayıtlar, bütün alanlarıyla','Kategoriler':'Kategori kategori, ay ay','Kişiler':'Kim ne kadar ekledi','Hesaplar':'Bakiye, borç, limit ve son ekstre','Faturalar':'Fatura fatura, ay ay','Fatura takibi':'Faturalar ve abonelikler, bu ayki durumları','Abonelik arşivi':'Her abonelik ödemesi ve aylık toplamlar','Krediler':'Taksitler, kalan borç, bitiş','Taksitler':'Karttaki taksitli alışverişler','Birikim':'Hedefler ve birikim hareketleri','Varlık':'Toplam varlık ve ay sonları','Bütçe':'Limitler, aşımlar ve ay sonu tahmini','Düzenli işlemler':'Her ay tekrarlananlar','Araç':'Tüketim, yakıt kayıtları, muayene ve sigorta','Garanti':'Ürünler ve garanti bitişleri','Etiketler':'Etiket etiket toplamlar','Yerler':'En çok ödeme yapılan yerler','Alışveriş':'Liste ve sık alınanlar','Bekleme odası':'Bekleyen, vazgeçilen ve alınan istekler','Yorumlar':'Kayıtlara yazdığınız notlar','İyi ki mi, keşke mi':'Büyük harcamalara verdiğiniz cevaplar','Zaman kapsülü':'Mühürlü ve açılmış kapsüller','İşlem geçmişi':'Ekleme, düzenleme ve silmeler','Gelecek aylar':'İleri aylara yazılı taksitler'};
function icSayfa(out,top,H0){return{n:'İçindekiler',w:[24,52],freeze:4,rows:[...top('Defterdar, tam döküm'),H0(['Sayfa','İçinde ne var']),...out.map(s=>[[s.n,XS.bold,'HYPERLINK("#\'"&"'+s.n+'"&"\'!A1","'+s.n+'")'],[IC_NOT[s.n]||'O ayın gün gün dökümü']])]}}

/* ========== Sürüm 1.1.1: ilkler rafı ========== */
/* ---------- ortak başarılar: her madalya kayıtlardan hesaplanır, ayrıca hiçbir yerde saklanmaz ---------- */
let ilL=null,ilAt=0,ilRq=false;
const ilGun=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
function ilkler(H){const td=today(),nk=td.slice(0,7),L=H.filter(t=>t.date&&typeof t.amount==='number'&&t.date<=td).sort((a,b)=>a.date.localeCompare(b.date)||(a.at||0)-(b.at||0)),
 K=L.filter(t=>t.kind!=='adj'&&!(t.auto&&!t.man)&&!(t.inst&&t.inst.i>1)),ilk=K[0]?.date,gun=ilk?ilGun(ilk,td)+1:0,o=[],ad=(k,ic,n,d,ne,p)=>o.push({k,ic,n,d:d||'',ne,p:d?'':p||''});
 ad('ilk','pencil','İlk kayıt',ilk,'Deftere yazdığınız ilk kayıt','Henüz kayıt yok');
 {const g={};K.forEach(t=>{if(t.by&&!g[t.by])g[t.by]=t.date});const x=Object.values(g).sort();ad('iki','heart','Birlikte',x[1],'İkinizin de deftere yazdığı ilk gün','İkinizden de kayıt')}
 ad('g100','100','100. gün',gun>=100?addD(ilk,99):'','Defter tutmaya başlayalı 100 gün',gun+' / 100 gün');
 ad('k100','receipt','100. kayıt',K[99]?.date,'Elle girilen yüzüncü kayıt',K.length+' / 100');
 ad('bir','piggy-bank','İlk birikim',L.find(t=>t.kind==='goal'&&t.amount>0)?.date,'Bir hedefe ilk kez para ayırdınız','Hedefe para ekleyin');
 {let e='',y=0;goals.forEach(g=>{if(!g.target)return;y=Math.max(y,Math.min(99,Math.floor((g.saved||0)/g.target*100)));if((g.saved||0)<g.target)return;let s=0;const t=L.find(t=>t.kind==='goal'&&t.goal===g.id&&(s=r2n(s+t.amount))>=g.target);if(t&&(!e||t.date<e))e=t.date});ad('hed','target','İlk hedef',e,'Bir birikim hedefi tamamlandı',goals.length?'%'+y+' tamam':'Hedef ekleyin')}
 {const M={};L.forEach(t=>{const m=M[t.month]=M[t.month]||{i:0,o:0};if(t.kind==='in')m.i+=t.amount;if(t.kind==='out')m.o+=t.amount});const m=Object.keys(M).sort().find(m=>m<nk&&M[m].i>0&&r2n(M[m].i-M[m].o)>0);ad('art','trending-up','Artıda ay',m,'Geliri giderinden fazla biten ilk ay','Ay bitince belli olur')}
 {const kd=accts.filter(a=>a.type==='card'),D={};let top=kd.reduce((a,x)=>a+(x.debt||0),0),s=top;H.forEach(t=>{const e=eff(t);let v=0;kd.forEach(a=>{v+=e[a.id]?.debt||0});if(v){s-=v;D[t.date]=(D[t.date]||0)+v}});let v=s,var1=v>.005,e='';for(const d of Object.keys(D).sort()){if(d>td)break;v+=D[d];if(v>.005)var1=true;else if(var1){e=d;break}}
  ad('kart','credit-card','Borçsuz kart',e,'Bütün kart borçları ilk kez sıfırlandı',kd.length?(top>.005?'Borç '+fmt(tamLira(top)):'Kart borcu bitince'):'Kart ekleyin')}
 {const G={};H.forEach(t=>{if(t.grp&&t.inst)(G[t.grp]=G[t.grp]||[]).push(t)});let e='',k=0;Object.values(G).forEach(x=>{const n=x[0].inst.n;if(x.length<n)return;const b=x.reduce((a,t)=>t.date>a?t.date:a,'');if(b<=td){if(!e||b<e)e=b}else{const c=x.filter(t=>t.date>td).length;if(!k||c<k)k=c}});ad('tak','calendar-check','Biten taksit',e,'Taksitli bir alışverişin son taksiti',k?k+' taksit kaldı':'Taksit bitince')}
 {let e='',k=0;loans.forEach(l=>{const i=loanInfo(l);if(i.left){if(!k||i.left<k)k=i.left;return}const d=L.filter(t=>t.loan===l.id).pop()?.date;if(d&&(!e||d<e))e=d});ad('kre','landmark','Biten kredi',e,'Bir kredinin son taksiti ödendi',k?k+' taksit kaldı':'Kredi bitince')}
 ad('yil','cake','1. yıl',gun>365?addD(ilk,365):'','Defteriniz bir yaşında',gun+' / 365 gün');
 ad('k1000','trophy','1.000. kayıt',K[999]?.date,'Elle girilen bininci kayıt',NF0.format(K.length)+' / 1.000');
 return o}
const ilTar=d=>d.length===7?mShort(d):dTr(d);
function ilMad(x){const v=!!x.d,ic=/^\d/.test(x.ic)?'<b>'+x.ic+'</b>':gi(x.ic);
 return '<div class="ilM'+(v?' on':'')+'" title="'+esc(x.ne)+'"><span class="ilR" aria-hidden="true"></span><span class="ilO">'+ic+'</span></div>'}
function ilCiz(){const o=ilkler(taze(ilL||[],()=>true)),sr=x=>x.d.length===7?x.d+'-32':x.d,A=o.filter(x=>x.d).sort((a,b)=>sr(a).localeCompare(sr(b))),B=[...A,...o.filter(x=>!x.d)];let h='<p class="ilT"><b>'+A.length+'</b> madalya kazandınız, '+(o.length-A.length)+' tanesi sizi bekliyor.</p>';
 for(let i=0;i<B.length;i+=3){const r=B.slice(i,i+3);h+='<div class="ilS">'+r.map(ilMad).join('')+'</div><div class="ilA">'+r.map(x=>'<div class="'+(x.d?'on':'')+'"><b>'+esc(x.n)+'</b><small>'+esc(x.d?ilTar(x.d):x.p)+'</small></div>').join('')+'</div>'}
 H('ilBody',h+(A.length?'<p class="note" style="margin:14px 0 0">Son madalya: '+esc(A[A.length-1].ne.toLocaleLowerCase('tr-TR'))+', '+esc(ilTar(A[A.length-1].d))+'.</p>':''))}
async function openIlk(){openSheet('ilSheet');if(ilL)ilCiz();else H('ilBody','<p class="empty">Raf diziliyor…</p>');if(ilRq||(ilL&&Date.now()-ilAt<6e5))return;ilRq=true;
 try{const s=await getDocs(col('tx'));if(s.metadata?.fromCache&&!window.FBDEMO)throw 0;ilL=s.docs.map(d=>({id:d.id,...d.data()}));ilAt=Date.now();ilCiz()}
 catch(e){if(!ilL)H('ilBody','<p class="empty">İlk kayıtlarınıza ulaşmak için internet bağlantısı gerekir.</p>')}finally{ilRq=false}}
$('ilBtn').onclick=openIlk;

/* ---------- tarih kutuları ----------
   Telefonun kendi tarih kutusu içeriğine göre genişler ve boşken yazı göstermez; bu yüzden asıl kutu görünmez olarak
   üstte durur (dokununca telefonun takvimi açılır), altında bizim yazımız görünür. Değer yine asıl kutudadır. */
const dtYaz=v=>{if(!v)return '';const [y,m,d]=v.split('-').map(Number);return (d?d+' ':'')+(d?MONTHS[m-1].slice(0,3):MONTHS[m-1])+' '+y};
document.querySelectorAll('input[type=date],input[type=month]').forEach(i=>{const w=document.createElement('span'),t=document.createElement('span'),pr=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
 w.className='dtW'+(i.classList.contains('inp')?' inp':'');t.className='dtV';i.classList.remove('inp');i.classList.add('dtI');i.before(w);w.append(t,i);w.insertAdjacentHTML('beforeend',gi('calendar-days'));
 const yaz=()=>{const v=pr.get.call(i);t.textContent=dtYaz(v)||(i.closest('.dtR')?'Seçin':'Tarih seçin');w.classList.toggle('bos',!v)};
 Object.defineProperty(i,'value',{configurable:true,get(){return pr.get.call(i)},set(v){pr.set.call(i,v);yaz()}});i.addEventListener('input',yaz);i.addEventListener('change',yaz);yaz()});

/* ---------- alışveriş: liste ve sepet ---------- */
const URUN=[['(diş|tıraş|makyaj|parfüm|deodorant|krem(?! ?(peynir|şanti|a))|ruj|kolonya|pamuk)','sparkles','#a8487f'],['(şampuan|sabun|duş|banyo|lif)','bath','#2f86a6'],['(çamaşır|bulaşık|deterjan|yumuşatıcı|temizl|sünger|kireç|yüzey|cam ?sil|domestos)','spray-can','#3b6fc4'],
 ['(tuvalet|peçete|kağıt|havlu)','toilet','#5f7488'],['(kedi|köpek|kuş ?yem)','cat','#7a5bb0'],['(bebek|(^| )bez|ıslak|mama)','baby','#c06a3e'],['(ilaç|vitamin|ağrı|yara)','pill','#c2413b'],['((^| )pil( |$|ler))','battery','#4c7a3f'],['(ampul)','lightbulb','#b88716'],['(poşet|çöp|streç|folyo)','shopping-bag','#5d6470'],
 ['(dondurma)','ice-cream-cone','#c2578a'],['(cips|mısır ?patla|patlamış)','popcorn','#c98a1f'],['(çikolata|(^| )şeker|sakız|lokum|(^| )bal( |$)|reçel|helva|tatlı)','candy','#b5446a'],['(bisküvi|kurabiye|gofret|kraker|(^| )kek|pasta)','cookie','#a2662b'],
 ['(meyve su|kola|gazoz|soda|limonata|ice ?tea|içecek|enerji|maden)','cup-soda','#b8492f'],['(kahve|(^| )çay|nescafe|espresso)','coffee','#7a4e2c'],['((^| )su( |$)|damacana)','glass-water','#2f7fc0'],['(salça|çorba|konserve|(^| )sos|ketçap|mayonez|turşu)','soup','#b84a28'],
 ['(yumurta)','egg','#c08a2e'],['((^| )yağ|zeytinyağ|ayçiçek|sirke)','droplet','#a88a1c'],['(peynir|kaşar|labne|krema|tereyağ|yoğurt|ayran|kefir|(^| )süt)','milk','#4a78b5'],['(ekme[kğ]|simit|poğaça|börek|pide|lavaş|yufka|galeta)','croissant','#b0742c'],
 ['(tavuk|hindi|piliç)','drumstick','#b5682f'],['(balık|balığ|somon|karides|hamsi|levrek|çipura)','fish','#2d7f93'],['((^| )et( |$|i$)|kıyma|sucuk|salam|sosis|pastırma|köfte|biftek|bonfile|kuşbaşı)','beef','#b23a3a'],
 ['(fındık|fıstık|ceviz|badem|kuruyemiş|çekirdek|kuru üzüm|leblebi)','nut','#8a6034'],['((^| )un( |$|u$)|makarna|pirinç|bulgur|mercimek|nohut|fasulye|şehriye|erişte|irmik|yulaf|granola|maya)','wheat','#a9822a'],
 ['(muz)','banana','#c79a16'],['(kiraz|vişne|çilek|erik|böğürtlen|ahududu)','cherry','#b8324e'],['(üzüm)','grape','#74439c'],['(limon|portakal|mandalina|greyfurt)','citrus','#cf7f17'],['(havuç|patates|soğan|sarımsak|turp|pancar|kereviz)','carrot','#c4662a'],
 ['(domates|salatalık|biber|marul|sebze|ıspanak|maydanoz|dereotu|roka|kabak|patlıcan|brokoli|karnabahar|lahana|pırasa|avokado|zeytin|mantar|nane)','salad','#3f8545'],['(elma|armut|ayva|şeftali|kayısı|(^| )nar( |$)|karpuz|kavun|meyve|incir|kivi)','apple','#4d8f3a'],['(çiçek|tohum|baharat|tuz|kekik|nane|kimyon)','leaf','#4a8060']].map(([r,i,c])=>[new RegExp(r),i,c]);
const urunK={};
function urunT(n){const k=n.toLocaleLowerCase('tr');const u=urunK[k]||(urunK[k]=URUN.find(x=>x[0].test(k))||[0,'shopping-basket','#5d6470']);return '<span class="ci gl" style="--c:'+u[2]+'">'+gi(u[1])+'</span>'}
let sepSon='',sepGor=true;document.body.append($('sepUc'));
function shopCiz(open,got){const n=shop.length;
 H('shopList',open.length?open.sort((a,b)=>(a.at||0)-(b.at||0)).map(x=>'<div class="lsR"><button type="button" class="lsB" data-shchk="'+esc(x.id)+'" aria-label="'+esc(x.name)+', sepete koy">'+urunT(x.name)+'<span class="mid"><b>'+esc(x.name)+'</b><small><span class="dot" style="background:'+pCol(x.by)+'"></span>'+esc(who(x.by))+'</small></span><i class="lsP">'+gi('shopping-basket')+'</i></button><button type="button" class="shDel" data-shdel="'+esc(x.id)+'" aria-label="'+esc(x.name)+', listeden sil">×</button></div>').join(''):
  '<p class="lsE">'+(n?gi('circle-check')+'<b>Listedekilerin hepsi sepette</b><span>Yeni ürünleri yukarıdan ekleyebilirsiniz.</span>':gi('notebook-pen')+'<b>Liste boş</b><span>Süt, ekmek, yumurta gibi yazıp ekleyin.</span>')+'</p>');
 const G=got.sort((a,b)=>(b.doneAt||0)-(a.doneAt||0));
 $('lsN').textContent=open.length?open.length+' ürün':'';$('spN').textContent=n?got.length+' / '+n:'';$('spC').textContent=got.length?got.length+' ürün alındı':'Henüz boş';$('spB').style.width=(n?got.length/n*100:0)+'%';
 // sepetin ağzından görünen son ürünler
 H('spU',G.slice(0,5).reverse().map(x=>urunT(x.name)).join(''));
 H('sepL',G.length?G.map(x=>'<button type="button" class="spI'+(x.id===sepSon?' yeni':'')+'" data-shchk="'+esc(x.id)+'" aria-label="'+esc(x.name)+', listeye geri al">'+urunT(x.name)+'<span><b>'+esc(x.name)+'</b><small>aldı: '+esc(who(x.doneBy||x.by))+'</small></span></button>').join(''):'<p class="spE">Listede aldığınız ürüne dokunun, sepete girsin.</p>');
 $('spH').hidden=!G.length;$('sepet').classList.toggle('bos',!G.length);
 $('shopFin').hidden=!G.length;$('shopClr').hidden=!G.length;H('shopFin',gi('receipt')+'<span>Gider olarak kaydet</span>');
 $('sepUc').hidden=sepGor||!G.length||pgOn.li!=='li';H('sepUc',gi('shopping-basket')+'<b>'+G.length+'</b><span>Sepete bak</span>')}
if('IntersectionObserver' in window)new IntersectionObserver(e=>{sepGor=e[e.length-1].isIntersecting;$('sepUc').hidden=sepGor||!shop.some(x=>x.done)||pgOn.li!=='li'},{rootMargin:'0px 0px -90px 0px'}).observe($('sepRim'));
$('sepUc').onclick=()=>$('sepet').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'});
// ürün simgesi listeden sepete uçar
function sepUcur(src){if(!src||!src.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const a=src.getBoundingClientRect(),r=$('sepRim').getBoundingClientRect(),y=Math.min(r.top-10,innerHeight-130),c=src.cloneNode(true),x=r.left+r.width/2-a.width/2;
 c.className+=' lsU';c.style.cssText+=';left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px';document.body.append(c);const dx=x-a.left,dy=y-a.top;
 c.animate([{transform:'none'},{transform:'translate('+dx*.55+'px,'+(Math.min(0,dy)-46)+'px) scale(1.12) rotate(-8deg)',offset:.4},{transform:'translate('+dx+'px,'+dy+'px) scale(.7) rotate(6deg)',opacity:.9}],{duration:460,easing:'cubic-bezier(.4,.1,.5,1)'}).onfinish=()=>c.remove();setTimeout(()=>c.remove(),700)}
function shopTik(e){const c=e.target.closest('[data-shchk]'),d=e.target.closest('[data-shdel]');
 if(c){const x=shop.find(y=>y.id===c.dataset.shchk);if(!x)return;if(!x.done){sepUcur(c.querySelector('.ci'));sepSon=x.id;if(navigator.vibrate)navigator.vibrate(8)}else sepSon='';
  const b=yBatch();b.update(doc(col('list'),x.id),x.done?{done:false,doneBy:null,doneAt:null}:{done:true,doneBy:me.uid,doneAt:Date.now()});commit(b)}
 if(d){const x=shop.find(y=>y.id===d.dataset.shdel);if(!x)return;const {id,...body}=x;const b=yBatch();b.delete(doc(col('list'),id));commit(b);
  toast(x.name+' listeden silindi',()=>{const b2=yBatch();b2.set(doc(col('list'),id),body);commit(b2)})}}
$('shopList').onclick=$('sepL').onclick=shopTik;
$('shopClr').onclick=()=>{const got=shop.filter(x=>x.done);if(!got.length)return;const b=yBatch();got.forEach(x=>b.delete(doc(col('list'),x.id)));commit(b);
 toast('Sepet boşaltıldı ('+got.length+' ürün)',()=>{const b2=yBatch();got.forEach(({id,...body})=>b2.set(doc(col('list'),id),body));commit(b2)})};

/* ---------- araç defteri: bakım, muayene, sigorta, kasko ----------
   bakim/{id}: {car,tip?,date,km,items:[{n,d}],shop,cost,note,nextKm,nextDate,by,at,acc,tx,inst,onc} · tip yoksa bakım
   Temel ilke: tutar yazılan her kayıt kendi giderini de yazar. Gider: tx.bk = bu kaydın kimliği; tutar, tarih ve hesap iki yerde hep aynıdır.
   Araçta: bakim (tarih), bakimKm (sıradaki bakım), muayene / sigorta / kasko (bitiş tarihi) */
hasArac=()=>bakimL.some(b=>b.tx);
const TIP={bakim:{n:'Bakım',shop:'Servis',i:'wrench',c:'#bd4b12',km:1},muayene:{n:'Muayene',shop:'İstasyon',i:'clipboard-check',c:'#2d62a8',km:1,ay:24,son:'Sonraki muayene',tar:'Muayene tarihi'},
 sigorta:{n:'Trafik sigortası',shop:'Sigorta şirketi',i:'shield',c:'#0d7770',ay:12,son:'Poliçe bitişi',tar:'Ödeme tarihi'},kasko:{n:'Kasko',shop:'Sigorta şirketi',i:'shield-check',c:'#6a35b8',ay:12,son:'Poliçe bitişi',tar:'Ödeme tarihi'}};
TIP.vergi={n:'Araç vergisi',shop:'Ödeme yeri',i:'landmark',c:'#8a5a16',son:'Sonraki ödeme günü',tar:'Ödeme tarihi'};
const BK_BOS={cost:null,acc:null,tx:null,inst:null};
const tipOf=x=>TIP[x?.tip]?x.tip:'bakim';
const PARCA=[['Motor yağı','droplet','#a88a1c'],['Yağ filtresi','filter','#b5682f'],['Mazot filtresi','fuel','#bd4b12'],['Hava filtresi','wind','#2f7fc0'],['Polen filtresi','leaf','#4a8060'],['Ön balata','disc-3','#b23a3a'],['Arka balata','disc-3','#8a3a5a'],['Fren diski','disc','#5d6470'],['Fren hidroliği','droplets','#a8326e'],
 ['Antifriz','thermometer-snowflake','#2f86a6'],['Triger seti','cog','#6a35b8'],['V kayışı','circle-dot-dashed','#4a5a70'],['Akü','car-battery','#3f8545'],['Lastik','circle-dot','#24406e'],['Buji','zap','#c98a1f'],['Şanzıman yağı','droplets','#7a4e2c'],['Silecek','cloud-rain','#4a78b5'],['Klima gazı','snowflake','#2d7f93'],['Ampul','lightbulb','#b88716'],['Rot balans','steering-wheel','#5b4bb5']];
const pcI=n=>{const p=PARCA.find(x=>sikKey(x[0])===sikKey(n));return crI(p?p[1]:'wrench',p?p[2]:'#4a5a70')};
const bkL=(id,tip='bakim')=>bakimL.filter(x=>x.car===id&&(tip==='*'?x.tip:tipOf(x)===tip)).sort((a,b)=>b.date.localeCompare(a.date)||(b.km||0)-(a.km||0)||(b.at||0)-(a.at||0));
const carKm=(c,s)=>Math.max((s||carStats(c.id)).km,+c.km||0,...bakimL.filter(x=>x.car===c.id).map(x=>+x.km||0));
// geçen süre: "8 ay", "1 yıl 2 ay", "12 gün"
function sure(d){const g=Math.max(0,-dayDiff(d));if(g<1)return 'bugün';if(g<31)return g+' gün önce';const a=new Date(d+'T12:00'),b=new Date(today()+'T12:00');let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()-(b.getDate()<a.getDate()?1:0);if(m<1)m=1;return (m>=12?Math.floor(m/12)+' yıl ':'')+(m%12?m%12+' ay ':'')+'önce'}
const kmV=n=>n?NF0.format(n):'',km0=n=>NF0.format(n)+' km';
// sıradaki bakım: km ve tarihten hangisi yakınsa o belirler
function bkDur(c,cur){const son=bkL(c.id)[0],k=+c.bakimKm||0,rk=k&&cur?k-cur:null,rg=c.bakim?dayDiff(c.bakim):null;if(rk==null&&rg==null)return null;
 const pk=rk!=null&&son?.km&&k>son.km?(cur-son.km)/(k-son.km):rk!=null&&rk<=0?1:null,pg=rg!=null&&son?.date&&c.bakim>son.date?-dayDiff(son.date)/(-dayDiff(son.date)+Math.max(rg,0)||1):rg!=null&&rg<=0?1:null;
 const gec=(rk!=null&&rk<=0)||(rg!=null&&rg<0),yak=!gec&&((rk!=null&&rk<=1000)||(rg!=null&&rg<=30));
 return{rk,rg,p:gec?1:Math.min(1,Math.max(0,pk||0,pg||0)),b:gec?'late':yak?'soon':'ok',bar:pk!=null||pg!=null,
  t:rk!=null&&rk<=0?km0(-rk)+' geçti':rg!=null&&rg<0?(-rg)+' gün geçti':[rk!=null?km0(rk):'',rg!=null?(rg===0?'bugün':rg+' gün'):''].filter(Boolean).join(' ya da ')+(rg===0&&rk==null?'':' kaldı')}}
let bkAcik={};
function bkPanel(c,cur){const L=bkL(c.id),d=bkDur(c,cur),P=new Map();L.forEach(b=>(b.items||[]).forEach(i=>{const k=sikKey(i.n);if(!P.has(k))P.set(k,{...i,date:b.date,km:b.km})}));const parts=[...P.values()].sort((a,b)=>a.date.localeCompare(b.date)),ac=bkAcik[c.id],son=L[0];
 return '<div class="sh bkH"><h2>Bakım defteri'+(cars.length>1?'<small>'+esc(c.name)+'</small>':'')+'</h2><button type="button" class="addB" data-bkadd="'+esc(c.id)+'" style="--t:#bd4b12"><i>'+gi('wrench')+'</i><span>Bakım ekle</span></button></div>'+
  '<div class="card bkC"><div class="bkK">'+crI('gauge','#24406e')+'<span><small>Şu anki kilometre</small><b>'+(cur?km0(cur):'Girilmedi')+'</b></span><button type="button" class="bkG" data-bkkm="'+esc(c.id)+'">Güncelle</button></div>'+
  (d?'<div class="bkS '+d.b+'"><div class="bkSt"><small>Sıradaki bakım</small><b>'+esc(d.t)+'</b></div>'+(d.bar?'<div class="bkB" role="img" aria-label="Bakım aralığının yüzde '+Math.round(d.p*100)+' kadarı doldu"><div style="width:'+Math.max(3,Math.round(d.p*100))+'%"></div></div>':'')+
   '<div class="bkU"><span>'+(son?'<small>Son bakım</small>'+[son.km?km0(son.km):'',esc(dTr(son.date))].filter(Boolean).map(x=>'<i>'+x+'</i>').join(''):'')+'</span><span><small>Hedef</small>'+[c.bakimKm?km0(c.bakimKm):'',c.bakim?esc(dTr(c.bakim)):''].filter(Boolean).map(x=>'<i>'+x+'</i>').join('')+'</span></div></div>':
   son?'<div class="bkS"><div class="bkSt"><small>Son bakım</small><b>'+[son.km?km0(son.km):'',esc(dTr(son.date))].filter(Boolean).join(', ')+'</b></div><p class="note" style="margin:6px 0 0">Bakıma sonraki kilometre ya da tarih yazarsanız kalan burada görünür.</p></div>':
   '<p class="empty">Son bakımın kilometresini, tarihini ve değişen parçaları ekleyin. Hangi parçanın ne zaman değiştiği burada görünür.</p>')+'</div>'+
  (parts.length?'<div class="faHd bkT">Parça durumu<small>En uzun süredir değişmeyen üstte</small></div><div class="card">'+(ac?parts:parts.slice(0,5)).map(i=>'<div class="carD">'+pcI(i.n)+'<span>'+esc(i.n)+(i.d?'<small>'+esc(i.d)+'</small>':'')+'</span><em>'+(i.km&&cur>=i.km?'<b>'+km0(cur-i.km)+' önce</b>':'')+'<small>'+sure(i.date)+'</small></em></div>').join('')+(parts.length>5?'<button type="button" class="bkM" data-bkall="'+esc(c.id)+'">'+(ac?'Daha az göster':'Tümünü göster ('+parts.length+')')+'</button>':'')+'</div>':'')+
  (L.length?'<div class="faHd bkT">Bakım geçmişi<small>'+L.length+' bakım'+(L.some(b=>b.cost)?', '+esc(fmt(L.reduce((a,b)=>a+(b.cost||0),0))):'')+'</small></div><div class="card">'+L.slice(0,ac?200:6).map(b=>'<div class="swW"><div class="row swR bkR" data-peek><span class="mid"><b>'+esc(dTr(b.date))+(b.km?' <u>'+km0(b.km)+'</u>':'')+'</b>'+(b.shop?'<small>'+esc(b.shop)+'</small>':'')+((b.items||[]).length?'<span class="bkI">'+b.items.map(i=>'<i>'+esc(i.n)+(i.d?' <s>'+esc(i.d)+'</s>':'')+'</i>').join('')+'</span>':'')+(b.note?'<small class="bkN">'+esc(b.note)+'</small>':'')+'</span>'+bkTut(b)+'</div><button type="button" class="swAct" data-swedit="bakim:'+esc(b.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>').join('')+(L.length>6&&!ac?'<button type="button" class="bkM" data-bkall="'+esc(c.id)+'">Tümünü göster ('+L.length+')</button>':'')+'</div>':'')}
document.addEventListener('click',e=>{const a=e.target.closest('[data-bkadd]'),k=e.target.closest('[data-bkkm]'),t=e.target.closest('[data-bkall]');if(a)openBakim(null,a.dataset.bkadd,a.dataset.tip);if(k)openKm(k.dataset.bkkm);if(t){bkAcik[t.dataset.bkall]=!bkAcik[t.dataset.bkall];renderCars(true)}});
// iki telefondan aynı anda bakım girilirse araçtaki hedef daha eski kayda kalabilir: en yeni kaydı ekleyen telefon düzeltir
const bkOn=new Set();function bkOnar(){if(!me)return;cars.forEach(c=>{const n=bkL(c.id)[0];if(!n||!c.bakimD||n.date<=c.bakimD||n.by!==me.uid||bkOn.has(n.id))return;bkOn.add(n.id);
 setTimeout(()=>{bkOn.delete(n.id);const c2=cars.find(x=>x.id===c.id),m=bkL(c.id)[0];if(!c2||!m||m.id!==n.id||!c2.bakimD||m.date<=c2.bakimD)return;const b=writeBatch(fs);b.update(doc(col('cars'),c.id),{bakim:m.nextDate||null,bakimKm:m.nextKm||null,bakimD:m.date});commit(b)},1500)})}
// kilometre güncelleme
let kmCar=null;
function openKm(id){const c=cars.find(x=>x.id===id);if(!c)return;kmCar=c;$('kmN').textContent=c.name;$('kmIn').value='';$('kmIn').placeholder=carKm(c)?'Son: '+NF0.format(carKm(c)):'Örn. 84500';openSheet('kmSheet');setTimeout(()=>$('kmIn').focus(),60)}
$('kmForm').onsubmit=e=>{e.preventDefault();const v=Math.round(num($('kmIn').value)),c=kmCar;if(!c||!v)return $('kmIn').focus();const o=Math.max(carStats(c.id).km,...bakimL.filter(x=>x.car===c.id).map(x=>+x.km||0));
 if(v<o){toast('Kayıtlarınızda '+km0(o)+' var. Daha düşük kilometre yazılamaz.');return}const b=yBatch();b.update(doc(col('cars'),c.id),{km:v});commit(b);$('kmSheet').classList.remove('on');toast('Kilometre güncellendi')};
// muayene, trafik sigortası, kasko
function sgPanel(c){const L=bkL(c.id,'*').filter(b=>b.tip!=='vergi'),ac=bkAcik['s'+c.id];
 return '<div class="sh bkH"><h2>Muayene ve sigorta'+(cars.length>1?'<small>'+esc(c.name)+'</small>':'')+'</h2></div><div class="card">'+['muayene','sigorta','kasko'].map(k=>'<div class="carD sgR">'+crI(TIP[k].i,TIP[k].c)+'<span>'+TIP[k].n+'<small>'+(c[k]?esc(dTr(c[k])):'Tarih girilmedi')+'</small>'+(c[k]?dPill(c[k]):'')+'</span><button type="button" class="bkG" data-bkadd="'+esc(c.id)+'" data-tip="'+k+'" aria-label="'+TIP[k].n+(c[k]?' yenile':' ekle')+'">'+(c[k]?'Yenile':'Ekle')+'</button></div>').join('')+'</div>'+
  (L.length?'<div class="faHd bkT">Muayene ve poliçe geçmişi<small>'+L.length+' kayıt'+(L.some(b=>b.cost)?', '+esc(fmt(L.reduce((a,b)=>a+(b.cost||0),0))):'')+'</small></div><div class="card">'+L.slice(0,ac?200:4).map(b=>{const t=TIP[tipOf(b)];return '<div class="swW"><div class="row swR bkR" data-peek>'+crI(t.i,t.c)+'<span class="mid"><b>'+t.n+'</b><small>'+esc([dTr(b.date),b.shop].filter(Boolean).join(', '))+'</small>'+(b.nextDate?'<small>'+esc(dTr(b.nextDate))+' tarihine kadar</small>':'')+(b.note?'<small class="bkN">'+esc(b.note)+'</small>':'')+'</span>'+bkTut(b)+'</div><button type="button" class="swAct" data-swedit="bakim:'+esc(b.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}).join('')+(L.length>4?'<button type="button" class="bkM" data-bkall="s'+esc(c.id)+'">'+(ac?'Daha az göster':'Tümünü göster ('+L.length+')')+'</button>':'')+'</div>':'')}
const bkTut=b=>b.cost?'<b class="bkA">'+esc(fmt(b.cost))+(b.tx?'<small>'+esc(b.acc?acc(b.acc)?.name||'':'Eski ödeme')+(b.inst?', '+b.inst+' taksit':'')+'</small>':'')+'</b>':'';
/* kaydın gideri */
// kategori: ailenin kendi 🔧 (sigortada 🛡️) kategorisi varsa o, yoksa "Araç bakım ve sigorta"
const bkCat=tip=>(['sigorta','kasko'].includes(tip)&&CATS_OUT.find(c=>c.em==='🛡️')||CATS_OUT.find(c=>c.em==='🔧')||ARAC).id;
const bkNot=d=>{const t=tipOf(d);return (TIP[t].n+(t==='vergi'?(d.don?': '+vgAd(d.don):''):t==='bakim'?': '+((d.items||[]).map(i=>i.n).join(', ')||d.note||d.shop||''):d.shop?': '+d.shop:'')).slice(0,80)};
// Kayda bağlı giderlerin şu anki hâli (taksitliyse hepsi, sırayla)
async function bkEski(x){if(!x?.tx)return [];const ids=x.inst>1?[...Array(x.inst)].map((_,i)=>'abn_bk_'+x.id+'_'+(i+1)):[x.tx];
 const L=await Promise.all(ids.map(async id=>{const t=tum().find(y=>y.id===id);if(t){const{_p,...u}=t;return u}
  const s=await Promise.race([getDoc(doc(col('tx'),id)),new Promise((_,no)=>setTimeout(()=>no({code:'unavailable'}),5000))]);return s.exists()?{id,...s.data()}:null}));
 const O=L.filter(Boolean);if(O.length&&O.length<ids.length)throw{code:'eksik'};return O}
// Kaydın gideri nasıl olmalı: tek kayıt ya da taksitler
function bkTxs(id,d,x,O,n){if(!d.cost)return [];const o=O[0],t0=tipOf(d),now=Date.now();
 const gun=o&&!o.inst&&(!x||(o.date!==x.date&&d.date===x.date))?o.date:d.date,B={kind:'out',cat:bkCat(t0),by:me.uid,at:tekAt(),auto:true,man:true};if(o){const{id:_,inst,grp,amount,date,month,acc:a,accs,...u}=o;Object.assign(B,u);if(!o.auto){delete B.auto;delete B.man}B.upAt=now;B.upBy=me.uid}
 B.note=!o||(x&&o.note===bkNot(x))?bkNot(d):o.note||'';B.car=d.car;B.bk=id;B.acc=d.acc||null;B.accs=d.acc?[d.acc]:[];if(TIP[t0].km){if(d.km)B.km=d.km;else delete B.km}
 if(!(n>1&&acc(d.acc)?.type==='card'))return [{...B,id:o&&!o.inst?o.id:'abn_bk_'+id,amount:d.cost,date:gun,month:gun.slice(0,7)}];
 const per=Math.floor(d.cost/n*100)/100,dd=+d.date.slice(8);B.auto=true;B.man=true;
 return [...Array(n)].map((_,i)=>{const mk=shift(d.date.slice(0,7),i),u={...B};if(i)delete u.km;return{...u,id:'abn_bk_'+id+'_'+(i+1),amount:i===n-1?r2n(d.cost-per*(n-1)):per,date:mk+'-'+pad(Math.min(dd,daysIn(mk))),month:mk,grp:'bk_'+id,inst:{n,i:i+1,total:d.cost}}})}
function bkTxYaz(b,O,N,ek){const g=k=>t=>[t.id,t.amount,t.date,t.acc||'',t.note||'',t.km||'',t.bk||'',t.inst?.total||''].join('|');if(O.map(g()).join()===N.map(g()).join())return;
 const S=new Set(N.map(t=>t.id));O.forEach(t=>{varsa(b,t.id);if(!S.has(t.id))b.delete(doc(col('tx'),t.id))});N.forEach(({id,...u})=>b.set(doc(col('tx'),id),u));applyEff(b,O[0]||null,N[0]||null);
 const tp=t=>t.inst?.total||t.amount;if(N.length)logIt(b,O.length?'edit':'add',N[0],(O.length&&tp(O[0])!==tp(N[0])?' ('+fmt(tp(O[0]))+' → '+fmt(tp(N[0]))+')':'')+(ek||''));else if(O.length)logIt(b,'del',O[0],ek||'')}
// Kayıt eklenince, değişince, silinince araçtaki tarih ve kilometre hedefi (x: eski hâli, d: yeni hâli). Geri almak için önceki değerleri döndürür.
function bkArac(b,c,id,x,d){if(!c)return null;const tip=tipOf(d||x),bk=tip==='bakim',L=bkL(c.id,tip).filter(y=>y.id!==id),sir=(a,z)=>z.date.localeCompare(a.date)||(z.km||0)-(a.km||0)||(z.at||0)-(a.at||0),ilk=y=>[...L,...(y?[y]:[])].sort(sir)[0];
 const on=ilk(x),s=ilk(d),H1=y=>bk?{bakim:y.nextDate||null,bakimKm:y.nextKm||null}:tip==='vergi'?{vergi:y.nextDate||null,vergiT:y.nextCost||null}:{[tip]:y.nextDate||null},ayni=y=>Object.entries(H1(y)).every(([k,v])=>k==='vergiT'||(c[k]||null)===v);let up=null;
 if(d&&s===d){if(tip==='vergi'&&!x&&c.vergi&&(d.nextDate||'')<c.vergi);else if(tip==='vergi'&&x&&c.vergi&&(x.nextDate||null)!==c.vergi);else if(!x||on!==x||JSON.stringify(H1(x))!==JSON.stringify(H1(d)))up=H1(d);if(bk)up={...(up||{}),bakimD:d.date}}
 else if(x&&on===x&&ayni(x)){up=tip==='vergi'&&x.onc?{...x.onc}:s?H1(s):bk?{bakim:null,bakimKm:null,...(x.onc||{})}:{[tip]:null,...(x.onc||{})};if(bk)up.bakimD=s?.date||null}
 if(!up)return null;const geri={};Object.keys(up).forEach(k=>geri[k]=c[k]||null);b.update(doc(col('cars'),c.id),up);return geri}
function bkHata(d,id){const n=TIP[tipOf(d)];if(!d.date||d.date>today())return (n.tar||'Bakım tarihi')+' bugün ya da daha önce olmalı';if(d.nextKm&&d.km&&d.nextKm<=d.km)return 'Sonraki bakım kilometresi, bakım kilometresinden büyük olmalı';
 if(d.nextDate&&d.nextDate<=d.date)return (n.son||'Sonraki bakım tarihi')+', '+(n.tar||'bakım tarihi').toLocaleLowerCase('tr')+'nden sonra olmalı';
 const t=d.km&&bakimL.find(x=>x.car===d.car&&x.id!==id&&x.km&&((x.date<d.date&&x.km>d.km)||(x.date>d.date&&x.km<d.km)));return t?dTr(t.date)+' kaydında '+km0(t.km)+' yazıyor. Kilometreyi kontrol edin.':''}
// Hareketler'den düzeltilen gider, araç kaydını da düzeltir; silinirse kayıt tutarsız kalır
const bkRec=t=>t?.bk?bakimL.find(r=>r.id===t.bk):null;
function bkTxDen(b,r,nd){const id=nd.id;b.update(doc(col('bakim'),id),{cost:nd.cost,acc:nd.acc,date:nd.date,km:nd.km||null,upAt:Date.now()});bkArac(b,cars.find(c=>c.id===r.car),id,r,nd)}
/* form */
let edBk=null,bkCar=null,bkTip='bakim',bkIt=[],bkAcc=null,bkAccT=false,bkSonT=false,bkBag=null,bkBagT=null,bkIs=false;
function openBakim(x,car,tip,pre){edBk=x||null;bkCar=x?x.car:car;bkTip=x?tipOf(x):TIP[tip]?tip:'bakim';const c=cars.find(y=>y.id===bkCar),cur=c?carKm(c):0,T=TIP[bkTip],bk=bkTip==='bakim';
 $('bkFT').textContent=x?(bk?'Bakımı düzenle':T.n+' kaydını düzenle'):T.n+' ekle';$('bkCarN').textContent=c?.name||'Silinmiş araç';$('bkDel').hidden=!x;$('bkDel').textContent=bk?'Bakımı sil':'Kaydı sil';
 $('bkTarL').textContent=T.tar||'Bakım tarihi';$('bkShopL').textContent=T.shop;$('bkSonB').textContent=bk?'Sonraki bakım':T.son;$('bkKmW').hidden=!T.km;$('bkPrW').hidden=!bk;$('bkNKmW').hidden=!bk;$('bkNote').placeholder=bk?'Örn. ön balatalar bir sonraki bakımda değişecek':bkTip==='muayene'?'Örn. egzoz ölçümü dahil':'Örn. poliçe numarası';
 bkIt=(x?.items||[]).map(i=>({...i}));$('bkDate').value=x?.date||today();$('bkKm').value=kmV(x?.km);$('bkKm').placeholder=cur?'Son: '+NF0.format(cur):'Örn. 84500';$('bkShop').value=x?.shop||'';$('bkCost').value=x?.cost||'';$('bkNote').value=x?.note||'';$('bkNKm').value=kmV(x?.nextKm);$('bkNDate').value=x?.nextDate||'';$('bkOzel').value='';
 bkAcc=x?.tx?(x.acc||'-'):null;bkAccT=!!x?.tx;bkSonT=!!x;bkBag=null;bkBagT=null;$('bkInst').value=String(x?.inst||1);$('bakForm')._ikiz=null;$('bkP')._h=null;$('bkD')._h=null;$('bkPays')._h=null;vgForm(x,pre);bkSonOner();drawBk();openSheet('bakSheet');$('bakForm').scrollTop=0}
// poliçe eskisinin bittiği gün başlar; muayene bugünden sayılır
function bkSonOner(){if(bkSonT||bkTip==='bakim'||bkTip==='vergi')return;const d=$('bkDate').value;if(!d)return;const e=cars.find(y=>y.id===bkCar)?.[bkTip],bas=bkTip!=='muayene'&&e&&e>=d&&dayDiff(e)-dayDiff(d)<=45?e:d;$('bkNDate').value=wEnd(bas,TIP[bkTip].ay)}
function drawBk(){const K=new Set(bkIt.map(i=>sikKey(i.n)));H('bkP',PARCA.map(([n,i,c])=>'<button type="button" class="'+(K.has(sikKey(n))?'on':'')+'" data-pc="'+esc(n)+'" aria-pressed="'+K.has(sikKey(n))+'" style="--t:'+c+'">'+gi(i)+'<span>'+esc(n)+'</span></button>').join(''));
 $('bkDW').hidden=!bkIt.length;H('bkD',bkIt.map((i,n)=>'<div class="fmR">'+pcI(i.n)+'<span>'+esc(i.n)+'</span><input type="text" maxlength="60" data-pd="'+n+'" value="'+esc(i.d||'')+'" placeholder="Marka, miktar" aria-label="'+esc(i.n)+' ayrıntısı" autocomplete="off"><button type="button" class="shDel" data-px="'+n+'" aria-label="'+esc(i.n)+' çıkar">×</button></div>').join(''));drawBkS()}
// Aynı tutarda, yakın tarihte, araç kaydına bağlanmamış gider var mı: varsa ikinci kez yazmak yerine ona bağlanır
function bkAday(cost,date){if(!cost||!date||edBk?.tx)return null;const M=new Map();[...carTx,...tum()].forEach(t=>M.set(t.id,t));const uz=t=>Math.abs(dayDiff(t.date)-dayDiff(date));
 return [...M.values()].filter(t=>t.kind==='out'&&!t.bk&&!t.bill&&!t.sub&&!t.loan&&!t.rec&&!t.inst&&!t.lt&&(!t.car||t.car===bkCar)&&r2n(t.amount)===r2n(cost)&&uz(t)<=3).sort((a,b)=>(b.car?1:0)-(a.car?1:0)||uz(a)-uz(b))[0]||null}
function drawBkS(){const km=Math.round(num($('bkKm').value)),d=$('bkDate').value,cost=num($('bkCost').value);document.querySelectorAll('[data-nk]').forEach(b=>{b.disabled=!km;b.classList.toggle('on',!!km&&Math.round(num($('bkNKm').value))===km+ +b.dataset.nk)});document.querySelectorAll('[data-nd]').forEach(b=>b.classList.toggle('on',!!d&&$('bkNDate').value===wEnd(d,+b.dataset.nd)));
 $('bkPW').hidden=!cost;if(!cost){bkBag=null;return}
 bkBag=bkAday(cost,d);$('bkBagW').hidden=!bkBag;let bag=false;if(bkBag){bag=bkBagT??(bkBag.car===bkCar||bkBag.date===d);$('bkBagG').checked=bag;$('bkBagN').textContent=[bkBag.note||catN(bkBag.cat),dTr(bkBag.date),acc(bkBag.acc)?.name].filter(Boolean).join(', ')}
 const eski=!!d&&dayDiff(d)<-7;if(!bkAccT){const l=lastPay('arac');bkAcc=eski?null:l&&acc(l)?l:defPay('out')}
 $('bkPyW').hidden=bag;payGrid('bkPays',bkAcc);const p=$('bkPays');let e=p.querySelector('[data-p="-"]');if(eski||bkAcc==='-'){if(!e){p.insertAdjacentHTML('beforeend','<button type="button" data-p="-"><i class="pgC pgE" aria-hidden="true"></i><span><b>Eski ödeme</b><small>Bakiyeler değişmez</small></span></button>');e=p.lastElementChild}e.classList.toggle('on',bkAcc==='-')}else e?.remove();
 const a=acc(bkAcc);$('bkInW').hidden=bag||a?.type!=='card';if($('bkInW').hidden)$('bkInst').value='1';const n=+$('bkInst').value||1;
 $('bkPN').textContent=bag?'Bu gider zaten Hareketler’de. İkinci kez yazılmaz, bu kayda bağlanır.':bkAcc==='-'?'Hareketler’e ve grafiklere '+dTr(d)+' tarihiyle yazılır. Hesap bakiyeleriniz değişmez.':!a?'Bu ödeme hangi hesaptan yapıldı? Bakiyenize önceden yansıdıysa “Eski ödeme”yi seçin.':'Kaydedince Hareketler’e gider olarak yazılır.'+(n>1?' '+n+' taksit, ayda '+fmt(Math.floor(cost/n*100)/100)+'.':'')}
$('bkP').onclick=e=>{const b=e.target.closest('[data-pc]');if(!b)return;const n=b.dataset.pc,i=bkIt.findIndex(x=>sikKey(x.n)===sikKey(n));if(i<0)bkIt.push({n,d:''});else bkIt.splice(i,1);drawBk()};
$('bkD').addEventListener('input',e=>{const i=bkIt[+e.target.dataset.pd];if(i)i.d=e.target.value});$('bkD').onclick=e=>{const b=e.target.closest('[data-px]');if(b){bkIt.splice(+b.dataset.px,1);$('bkD')._h=null;drawBk()}};
const bkOzel=()=>{const L=$('bkOzel').value.split(/[,\n]+/).map(x=>x.trim().slice(0,40)).filter(Boolean);$('bkOzel').value='';L.forEach(n=>{if(bkIt.length<40&&!bkIt.some(x=>sikKey(x.n)===sikKey(n)))bkIt.push({n:PARCA.find(p=>sikKey(p[0])===sikKey(n))?.[0]||n[0].toLocaleUpperCase('tr')+n.slice(1),d:''})});if(L.length)drawBk()};
$('bkOzelB').onclick=()=>{bkOzel();$('bkOzel').focus()};$('bkOzel').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();bkOzel()}};
['bkKm','bkNKm','bkCost','bkDate','bkNDate','bkInst'].forEach(i=>['input','change'].forEach(k=>$(i).addEventListener(k,()=>{if(i==='bkNDate')bkSonT=true;if(i==='bkDate')bkSonOner();if(i==='bkCost'||i==='bkDate')bkBagT=null;drawBkS()})));
$('bkPays').onclick=e=>{const b=e.target.closest('[data-p]');if(b){bkAcc=b.dataset.p;bkAccT=true;drawBkS()}};$('bkBagG').onchange=e=>{bkBagT=e.target.checked;drawBkS()};
$('bakForm').addEventListener('click',e=>{const k=e.target.closest('[data-nk]'),d=e.target.closest('[data-nd]');if(k){const v=Math.round(num($('bkKm').value))+ +k.dataset.nk;$('bkNKm').value=k.classList.contains('on')?'':kmV(v);drawBkS()}if(d&&$('bkDate').value){bkSonT=true;$('bkNDate').value=d.classList.contains('on')?'':wEnd($('bkDate').value,+d.dataset.nd);drawBkS()}});
const bkYok=e=>e?.code==='eksik'?toast('Taksitlerin tamamı bulunamadı. Ayarlar > Genel > Hesap denetimi ile kontrol edin.'):e?.code==='unavailable'||!navigator.onLine?toast('Eski tarihli bu gideri değiştirmek için internet gerekli'):fail(e);
$('bakForm').onsubmit=async e=>{e.preventDefault();if(bkIs||kBusy)return;bkOzel();let x=edBk;
 if(x){const l=bakimL.find(y=>y.id===x.id);if(!l){$('bakSheet').classList.remove('on');toast('Bu kayıt az önce silinmiş');return}if((l.upAt||0)!==(x.upAt||0)){toast('Eşiniz bu kaydı az önce değiştirdi; son hâli açıldı');openBakim(l);return}x=l}
 const T=TIP[bkTip],bk=bkTip==='bakim',cost=num($('bkCost').value)||null,bag=!!cost&&!!bkBag&&!$('bkBagW').hidden&&$('bkBagG').checked?bkBag:null;
 const d={car:bkCar,date:$('bkDate').value,km:T.km?Math.round(num($('bkKm').value))||null:null,items:bk?bkIt.map(i=>({n:i.n,d:(i.d||'').trim().slice(0,60)})):[],shop:$('bkShop').value.trim().slice(0,60)||null,cost,note:$('bkNote').value.trim().slice(0,300)||null,nextKm:bk?Math.round(num($('bkNKm').value))||null:null,nextDate:$('bkNDate').value||null,by:x?.by||me.uid,at:x?.at||Date.now()};if(!bk)d.tip=bkTip;if(bkTip==='vergi'){d.don=vgDon;d.nextCost=num($('bkNCost').value)||null;if(!cost){toast('Ödediğiniz tutarı yazın');$('bkCost').focus();return}const v=vgCift(bkCar,vgDon,x?.id);if(ikiz($('bakForm'),v,v?vgAd(v.don)+' '+dTr(v.date)+' günü ödenmiş görünüyor':''))return}
 if(bk&&d.date&&!d.items.length&&!d.note){toast('Değişen parçayı seçin ya da not yazın');return}const er=bkHata(d,x?.id);if(er){toast(er);return}if(!bk&&!d.nextDate){toast(T.son+' tarihini yazın');return}
 if(cost&&!bag&&!bkAcc){toast(accts.length?'Ödemenin hangi hesaptan yapıldığını seçin':'Önce Hesaplar\'dan bir hesap ekleyin');$('bkPW').scrollIntoView({block:'center'});return}
 d.acc=!cost?null:bag?bag.acc||null:bkAcc==='-'?null:bkAcc;const c=cars.find(y=>y.id===bkCar),ref=x?doc(col('bakim'),x.id):doc(col('bakim')),id=ref.id,n=+$('bkInst').value||1;
 bkIs=true;try{const O=bag?[bag].map(({_p,...u})=>u):await bkEski(x),N=bkTxs(id,d,x,O,n);
  d.tx=N[0]?.id||null;d.inst=N.length>1?n:null;if(x){d.upAt=Date.now();if(x.onc)d.onc=x.onc}else if(c)d.onc=bk?{bakim:c.bakim||null,bakimKm:c.bakimKm||null}:bkTip==='vergi'?{vergi:c.vergi||null,vergiT:c.vergiT||null}:{[bkTip]:c[bkTip]||null};
  const b=kBatch();b.set(ref,d);bkTxYaz(b,O,N);bkArac(b,c,id,x?bkL(bkCar,bkTip).find(y=>y.id===id)||x:null,{...d,id});
  let al='';if(N.length&&!O.length){al=budgetNote(N[0]);const a=acc(d.acc);if(a?.type==='card'&&a.limit&&cost>avail(a))al+=' · Uyarı: kart limiti yetersiz';if(d.acc)try{localStorage.setItem('pay-arac',d.acc)}catch(z){}}
  if(!await kYaz(b,x?[[ref,s=>(s.upAt||0)===(x.upAt||0)&&(s.tx||null)===(x.tx||null)],...O.map(kChk)]:O.map(kChk)))return;
  $('bakSheet').classList.remove('on');carAt=0;const ad=bk?'Bakım':T.n;toast(N.length?(bag?ad+' kaydedildi, var olan gidere bağlandı':O.length?ad+' ve gideri güncellendi':ad+' kaydedildi, '+fmt(cost)+' gider yazıldı')+al:x?ad+' güncellendi'+(O.length?', gideri silindi':''):ad+' kaydedildi');if(view==='faturalar'&&evMode==='ar')renderCars()}
 catch(z){bkYok(z)}finally{bkIs=false}};
$('bkDel').onclick=async()=>{if(bkIs||kBusy||!edBk||!$('bakSheet').classList.contains('on'))return;const x=bakimL.find(y=>y.id===edBk.id);if(!x){$('bakSheet').classList.remove('on');toast('Bu kayıt zaten silinmiş');return}
 bkIs=true;try{const O=await bkEski(x),{id,...body}=x,ref=doc(col('bakim'),id),c=cars.find(y=>y.id===x.car),b=kBatch();delete body._p;b.delete(ref);bkTxYaz(b,O,[]);const geri=bkArac(b,c,id,x,null);
  if(!await kYaz(b,[[ref,s=>(s.upAt||0)===(x.upAt||0)&&(s.tx||null)===(x.tx||null)],...O.map(kChk)]))return;
  $('bakSheet').classList.remove('on');carAt=0;const ad=bkTip==='bakim'?'Bakım':TIP[bkTip].n+' kaydı';toast(O.length?ad+' ve gideri silindi':ad+' silindi',()=>{const b2=yBatch();b2.set(ref,body);O.forEach(({id:i,...u})=>b2.set(doc(col('tx'),i),u));if(O.length){applyEff(b2,null,O[0]);logIt(b2,'add',O[0],' (geri alındı)')}if(geri&&cars.some(y=>y.id===c.id))b2.update(doc(col('cars'),c.id),geri);commit(b2);carAt=0})}
 catch(z){bkYok(z)}finally{bkIs=false}};

/* ========== Sürüm 1.1.4: araç vergisi, yorum, değdi mi, bekleme odası, birlikte söz, zaman kapsülü, emek, limit önerisi ========== */
const nm1=id=>first(pName(id))||'Eşiniz',esId=()=>(house?.members||[]).find(id=>id!==me?.uid)||null,lsA=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const kEtk=t=>t.kind==='goal'?goals.find(g=>g.id===t.goal)?.name||t.note||'Birikim':t.note||catN(t.cat)||'Kayıt';

/* ---------- araç vergisi (MTV): ocak ve temmuzda iki eşit taksit ----------
   cars.vergi = sıradaki son ödeme günü, cars.vergiT = ödenecek tutar. Ödeme, araç defterine ve gidere birlikte yazılır (bakim, tip vergi, don: 2027-1 | 2027-2 | 2027-y). */
// ayın son günü hafta sonuna gelirse süre pazartesiye uzar
function vgSon(y,h){const d=new Date(y,h===1?1:7,0,12);while(d.getDay()%6===0)d.setDate(d.getDate()+1);return dKey(d)}
const vgDn=k=>{const m=+k.slice(5,7);return k.slice(0,4)+'-'+(m<=6?1:2)},vgAd=d=>{if(!d)return '';const[y,h]=d.split('-');return y+(h==='y'?' yılının tamamı':' '+h+'. taksit')};
const vgNext=d=>{const[y,h]=d.split('-');return h==='1'?vgSon(+y,2):vgSon(+y+1,1)};
const vgSira=()=>{const t=today(),y=+t.slice(0,4);return [vgSon(y,1),vgSon(y,2),vgSon(y+1,1)].find(d=>d>=t)};
function vgPanel(c){const L=bkL(c.id,'vergi'),ac=bkAcik['v'+c.id],y=today().slice(0,4),bu=L.filter(b=>b.date.slice(0,4)===y).reduce((a,b)=>a+(b.cost||0),0);
 return '<div class="sh bkH"><h2>Araç vergisi'+(cars.length>1?'<small>'+esc(c.name)+'</small>':'')+'</h2>'+(c.vergi?'':'<button type="button" class="addB" data-vgadd="'+esc(c.id)+'" style="--t:#8a5a16"><i>'+gi('landmark')+'</i><span>Vergi ekle</span></button>')+'</div><div class="card">'+
  (c.vergi?'<div class="swW"><div class="row swR bkR vgR" data-peek>'+crI('landmark','#8a5a16')+'<span class="mid"><b>'+esc(vgAd(vgDn(c.vergi)))+'</b><small>Son gün '+esc(dTr(c.vergi))+'</small>'+dPill(c.vergi)+'</span><span class="vgT"><b>'+(c.vergiT?esc(fmt(c.vergiT)):'Tutar yok')+'</b><button type="button" class="payBtn" data-vgode="'+esc(c.id)+'">Öde</button></span></div><button type="button" class="swAct" data-swedit="vergi:'+esc(c.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>':
   '<p class="empty">Vergi tutarını ve son ödeme gününü yazın. Günü yaklaşınca hatırlatılır, ödeyince gider olarak kaydedilir.</p>')+
  (c.vergi?'<button type="button" class="bkM" data-vgode="'+esc(c.id)+'" data-eski="1">Geçmiş bir ödeme ekle</button>':'')+'</div>'+
  (L.length?'<div class="faHd bkT">Vergi ödemeleri<small>'+L.length+' kayıt'+(bu?', bu yıl '+esc(fmt(bu)):'')+'</small></div><div class="card">'+L.slice(0,ac?200:4).map(b=>'<div class="swW"><div class="row swR bkR" data-peek>'+crI('landmark','#8a5a16')+'<span class="mid"><b>'+esc(vgAd(b.don)||'Araç vergisi')+'</b><small>'+esc([dTr(b.date),b.shop].filter(Boolean).join(', '))+'</small>'+(b.note?'<small class="bkN">'+esc(b.note)+'</small>':'')+'</span>'+bkTut(b)+'</div><button type="button" class="swAct" data-swedit="bakim:'+esc(b.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>').join('')+(L.length>4?'<button type="button" class="bkM" data-bkall="v'+esc(c.id)+'">'+(ac?'Daha az göster':'Tümünü göster ('+L.length+')')+'</button>':'')+'</div>':'')}
let vgCar=null,vgDon='',vgDonT=false,vgNcT=false;
function openVergi(c){vgCar=c;$('vgT').textContent=c.vergi?'Araç vergisini düzenle':'Araç vergisi ekle';$('vgN').textContent=c.name;$('vgCost').value=c.vergiT||'';$('vgDate').value=c.vergi||vgSira();$('vgDel').hidden=!c.vergi;vgYaz();openSheet('vgSheet')}
const vgYaz=()=>{const d=$('vgDate').value,v=num($('vgCost').value);$('vgNot').textContent=d?vgAd(vgDn(d))+(v?', '+fmt(v):'')+'. Son güne 15 gün kala Özet’te görünür, tutar o ayın ay sonu tahminine eklenir. Ödeyince “Öde”ye dokunun, gider yazılsın.':''};
['vgCost','vgDate'].forEach(i=>['input','change'].forEach(k=>$(i).addEventListener(k,vgYaz)));
$('vgForm').onsubmit=e=>{e.preventDefault();const c=cars.find(x=>x.id===vgCar?.id),v=num($('vgCost').value),d=$('vgDate').value;if(!c){$('vgSheet').classList.remove('on');return}if(!v){toast('Vergi tutarını yazın');$('vgCost').focus();return}if(!d){toast('Son ödeme gününü seçin');return}
 const b=yBatch();b.update(doc(col('cars'),c.id),{vergi:d,vergiT:v});commit(b);$('vgSheet').classList.remove('on');toast('Vergi hatırlatması kaydedildi: '+dTr(d)+', '+fmt(v))};
$('vgOdedim').onclick=()=>{const c=cars.find(x=>x.id===vgCar?.id),v=num($('vgCost').value),d=$('vgDate').value;if(!c)return;$('vgSheet').classList.remove('on');openBakim(null,c.id,'vergi',{cost:v||'',don:d?vgDn(d):''})};
$('vgDel').onclick=()=>{const c=cars.find(x=>x.id===vgCar?.id);if(!c)return;const o={vergi:c.vergi||null,vergiT:c.vergiT||null},b=yBatch();b.update(doc(col('cars'),c.id),{vergi:null,vergiT:null});commit(b);$('vgSheet').classList.remove('on');toast('Vergi hatırlatması kaldırıldı',()=>{const b2=yBatch();b2.update(doc(col('cars'),c.id),o);commit(b2)})};
document.addEventListener('click',e=>{const a=e.target.closest('[data-vgadd]'),o=e.target.closest('[data-vgode]');if(a){const c=cars.find(x=>x.id===a.dataset.vgadd);if(c)openVergi(c)}if(o){const c=cars.find(x=>x.id===o.dataset.vgode);if(c)openBakim(null,c.id,'vergi',o.dataset.eski?{}:{cost:c.vergiT||'',don:c.vergi?vgDn(c.vergi):''})}});
// ödeme formundaki vergi alanları
function vgForm(x,pre){const v=bkTip==='vergi';$('vgDW').hidden=!v;$('bkNCW').hidden=!v;$('bkND').hidden=v;if(!v)return;$('bkFT').textContent=x?'Vergi ödemesini düzenle':'Araç vergisi ödemesi';$('bkSonB').textContent='Bundan sonraki ödeme';vgDon=x?.don||pre?.don||vgDn($('bkDate').value);vgDonT=!!(x||pre?.don);vgNcT=!!x;$('bkNCost').value=x?.nextCost||'';if(pre?.cost)$('bkCost').value=pre.cost;vgSec()}
function vgSec(){const[y,h]=vgDon.split('-'),c=cars.find(z=>z.id===bkCar);$('vgYil').textContent=y+' vergisi';document.querySelectorAll('#vgD button').forEach(b=>b.classList.toggle('on',b.dataset.vd===h));if(!bkSonT)$('bkNDate').value=vgNext(vgDon);
 if(!vgNcT)$('bkNCost').value=$('bkNDate').value===c?.vergi&&c.vergiT?c.vergiT:h==='1'?$('bkCost').value:''}
$('vgD').onclick=e=>{const b=e.target.closest('[data-vd]');if(!b)return;{const c=cars.find(z=>z.id===bkCar),t=!edBk&&c?.vergiT,v=num($('bkCost').value),tam=vgDon.endsWith('y'),y=b.dataset.vd==='y';if(t&&vgDn(c.vergi).slice(-1)==='1'&&tam!==y&&v===(tam?r2n(t*2):t)){$('bkCost').value=paraV(y?r2n(t*2):t);drawBkS()}}vgDon=vgDon.split('-')[0]+'-'+b.dataset.vd;vgDonT=true;bkSonT=false;vgSec()};
$('vgYE').onclick=e=>{const b=e.target.closest('[data-vy]');if(!b)return;const[y,h]=vgDon.split('-');vgDon=Math.min(+today().slice(0,4)+1,+y+ +b.dataset.vy)+'-'+h;vgDonT=true;bkSonT=false;vgSec()};
$('bkNCost').addEventListener('input',()=>vgNcT=true);$('bkCost').addEventListener('input',()=>{if(bkTip==='vergi')vgSec()});
$('bkDate').addEventListener('input',()=>{if(bkTip!=='vergi'||!$('bkDate').value)return;if(!vgDonT)vgDon=vgDn($('bkDate').value);vgSec()});
// aynı taksit iki kez yazılmasın
const vgCift=(car,don,id)=>{const[y,h]=don.split('-');return bakimL.find(b=>b.car===car&&b.tip==='vergi'&&b.id!==id&&b.cost&&b.don&&b.don.slice(0,4)===y&&(b.don===don||h==='y'||b.don.endsWith('y')))};
const vgKalan=nk=>cars.reduce((a,c)=>a+(c.vergi&&c.vergiT&&c.vergi.slice(0,7)<=nk?c.vergiT:0),0);

/* ---------- kayda yorum: yazışma kaydın altında kalır ---------- */
let yorL=[],yoT=null,yoA='';
const yoK=t=>t.grp||t.id,yoOf=k=>yorL.filter(y=>y.tx===k).sort((a,b)=>(a.at||0)-(b.at||0));
let yoM=null,yoMl=null;const yoSay=t=>{if(yoMl!==yorL){yoMl=yorL;yoM={};yorL.forEach(y=>yoM[y.tx]=(yoM[y.tx]||0)+1)}return yoM[yoK(t)]||0};
const yoGK=()=>'yorum-gor-'+me?.uid,yoGor=()=>{try{return JSON.parse(lsA(yoGK())||'{}')}catch(e){return{}}},yoYeni=()=>{const g=yoGor();return yorL.filter(y=>y.by!==me?.uid&&(y.at||0)>(g[y.tx]||0)&&Date.now()-(y.at||0)<30*864e5)};
const yoGordum=k=>{const g=yoGor(),n=Math.max(0,...yoOf(k).map(y=>y.at||0));if(n>(g[k]||0)){g[k]=n;const e=Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,120);lsA(yoGK(),JSON.stringify(Object.fromEntries(e)));setTimeout(render)}};
const yoB=t=>{const n=yoSay(t);if(!n)return '';const y=yoYeni().some(x=>x.tx===yoK(t));return '<span class="yoB'+(y?' yeni':'')+'" title="'+n+' yorum">'+gi('message-circle')+n+'</span>'};
function openYo(t){yoT={k:yoK(t),ti:kEtk(t).slice(0,80),a:t.inst?.total||t.amount,id:t.id};$('yoIn').value='';openSheet('yoSheet');yoCiz();const s=$('yoL');s.scrollTop=s.scrollHeight}
function yoCiz(){if(!yoT)return;$('yoTi').textContent=yoT.ti;$('yoTu').textContent=yoT.a?fmt(Math.abs(yoT.a)):'';const L=yoOf(yoT.k);
 H('yoL',L.length?L.map(y=>{const b=y.by===me?.uid,d=new Date(y.at);return '<div class="yoR'+(b?' ben':'')+'">'+(b?'':avHtml(y.by,'sm'))+'<div class="yoX"><p>'+esc(y.m)+'</p><small>'+esc((b?'Siz':nm1(y.by))+', '+(dKey(d)===today()?'':dTr(dKey(d))+' ')+hm(y.at))+(b?'<button type="button" data-yosil="'+esc(y.id)+'" aria-label="Yorumu sil">Sil</button>':'')+'</small></div></div>'}).join(''):'<p class="empty">Henüz yorum yok. Yazdığınız not '+(esId()?esc(nm1(esId()))+' ile ikinize':'size')+' görünür, kaydın altında kalır.</p>');
 if($('yoSheet').classList.contains('on'))yoGordum(yoT.k)}
$('yoForm').onsubmit=e=>{e.preventDefault();const m=$('yoIn').value.trim().slice(0,300);if(!m||!yoT)return;$('yoIn').value='';const b=yBatch();b.set(doc(col('yorum')),{tx:yoT.k,ti:yoT.ti,a:Math.abs(yoT.a||0),m,by:me.uid,at:Date.now()});commit(b);
 notifyPartner('yo',{t:nm1(me.uid)+' yorum yazdı: '+yoT.ti,b:m},'yorum');setTimeout(()=>{const s=$('yoL');s.scrollTop=s.scrollHeight},80)};
$('yoL').onclick=e=>{const s=e.target.closest('[data-yosil]');if(!s)return;const y=yorL.find(x=>x.id===s.dataset.yosil);if(!y)return;const{id,...g}=y,b=yBatch();b.delete(doc(col('yorum'),id));commit(b);toast('Yorum silindi',()=>{const b2=yBatch();b2.set(doc(col('yorum'),id),g);commit(b2)})};
const yoDt=t=>{const L=yoOf(yoK(t));return L.length?'<div class="faHd dtH">Yorumlar</div><div class="dtBox lgG">'+L.map(y=>'<div><p><b>'+esc(who(y.by))+'</b> <span>'+esc(dLong(y.at))+'</span></p><p class="yoDt">'+esc(y.m)+'</p></div>').join('')+'</div>':''};

/* ---------- iyi ki mi, keşke mi: tek seferde 10.000 ₺ ve üstü harcama, bir hafta sonra ---------- */
let dgL=[];const DG_ESIK=10000,DG_GUN=7;
const dgTut=t=>t.inst?.total||t.amount;
const dgUy=t=>t.kind==='out'&&r2n(dgTut(t))>=DG_ESIK&&(!t.inst||t.inst.i===1)&&!t.bill&&!t.sub&&!t.loan&&!t.rec&&!(t.auto&&!t.man)&&!['fatura','abonelik','kredi'].includes(t.cat)&&!(t.bk&&tipOf(bkRec(t))!=='bakim')&&!/(^|[^a-zçğıöşü])(kira|aidat|vergi|kredi|sigorta|kasko|muayene|mtv)/.test((t.note||(t.cat==='ev'?'kira':'')).toLocaleLowerCase('tr'));
const dgD=k=>dgL.find(x=>x.id===k),dgA=(k,u)=>dgD(k)?.a?.[u]?.v||'';
const dgHep=()=>tum().filter(t=>t.date<=today()&&dgUy(t)).sort((a,b)=>b.date.localeCompare(a.date)||(b.at||0)-(a.at||0));
const dgSor=()=>dgHep().filter(t=>{const g=-dayDiff(t.date);return g>=DG_GUN&&g<=60&&!dgA(yoK(t),me?.uid)&&lsA('dg-son-'+yoK(t))!==today()}).pop()||null;
function dgYaz(k,v,t){const o=dgD(k),eski=dgA(k,me.uid),es=esId(),ev=es&&dgA(k,es),n=eski===v&&v!=='yok'?null:v,b=yBatch(),ref=doc(col('degdi'),k),a={...(o?.a||{})};if(n)a[me.uid]={v:n,at:Date.now()};else delete a[me.uid];
 const g={ti:t?kEtk(t).slice(0,80):o.ti,amount:t?r2n(dgTut(t)):o.amount,date:t?t.date:o.date,cat:(t?t.cat:o.cat)||null,sl:null,a:{[me.uid]:n?a[me.uid]:null}};b.set(ref,g,{merge:true});commit(b);
 if(!n)toast('Cevabınız kaldırıldı');else if(n==='yok')toast('Bu harcama bir daha sorulmaz');else toast(ev&&ev!=='yok'?(ev===n?'İkiniz de “'+DG_N[n]+'” dediniz':'Siz “'+DG_N[n]+'”, '+nm1(es)+' “'+DG_N[ev]+'” dedi'):'“'+DG_N[n]+'” olarak kaydedildi')}
const DG_N={iyi:'İyi ki',kes:'Keşke',yok:'Sorulmasın'};
const dgBt=(k,v)=>'<div class="dgB"><button type="button" class="'+(v==='iyi'?'on':'')+'" data-dg="iyi" data-k="'+esc(k)+'" style="--t:#1b7d50">'+gi('heart')+'İyi ki</button><button type="button" class="'+(v==='kes'?'on':'')+'" data-dg="kes" data-k="'+esc(k)+'" style="--t:#b23a3a">'+gi('heart-crack')+'Keşke</button></div>';
// kaydı silinmiş ya da 10.000 ₺'nin altına düşmüş harcama toplamlara girmez; o ay ekrandaki pencereden çıkınca da geri gelmesin diye işaretlenir
const dgYit=d=>canliAy(d.date.slice(0,7))&&!dgHep().some(t=>yoK(t)===d.id);
let dgTmT=0;const dgTemiz=()=>{clearTimeout(dgTmT);dgTmT=setTimeout(()=>{if(!me||!hid||!navigator.onLine||!NET.server||!tx.length)return;dgL.filter(d=>d.date&&!d.sl&&dgYit(d)).slice(0,20).forEach(d=>setDoc(doc(col('degdi'),d.id),{sl:true},{merge:true}).catch(()=>{}))},15000)};
function dgSatir(){const M=new Map();dgHep().forEach(t=>M.set(yoK(t),{k:yoK(t),ti:kEtk(t),amount:r2n(dgTut(t)),date:t.date,cat:t.cat}));dgL.forEach(d=>{if(!M.has(d.id)&&d.ti&&!d.sl&&!dgYit(d))M.set(d.id,{k:d.id,ti:d.ti,amount:d.amount,date:d.date,cat:d.cat})});return [...M.values()].sort((a,b)=>b.date.localeCompare(a.date))}
// bir harcamanın sonucu: ikinizin cevabı aynıysa o, ayrıysa "karışık"
const dgSon=k=>{const v=Object.values(dgD(k)?.a||{}).map(x=>x?.v).filter(x=>x==='iyi'||x==='kes');return !v.length?'':v.every(x=>x===v[0])?v[0]:'iki'};
function openDg(){dgCiz();openSheet('dgSheet')}
function dgCiz(){const L=dgSatir(),S=v=>L.filter(x=>dgSon(x.k)===v),T=v=>S(v).reduce((a,x)=>a+x.amount,0),es=esId(),r=x=>{const g=-dayDiff(x.date),b=dgA(x.k,me?.uid),e=es?dgA(x.k,es):'';
  return '<div class="dgR">'+ci(CAT[x.cat]?x.cat:'diger')+'<span class="mid"><b>'+esc(x.ti)+'</b><small>'+esc(fmt(x.amount)+', '+dTr(x.date))+'</small>'+(es&&(e==='iyi'||e==='kes')?'<small>'+esc(nm1(es))+': '+DG_N[e]+'</small>':'')+'</span>'+(g<DG_GUN?'<small class="dgS">'+esc(dTr(addD(x.date,DG_GUN)))+' günü sorulacak</small>':dgBt(x.k,b))+'</div>'};
 const i=T('iyi'),k=T('kes'),m=T('iki'),tp=i+k+m;
 H('dgBody',(tp?'<div class="abnSum dgT"><div><small>İyi ki</small><b>'+esc(fmt(tamLira(i)))+'</b></div><div><small>Keşke</small><b>'+esc(fmt(tamLira(k)))+'</b></div><div><small>Ayrı düştük</small><b>'+esc(fmt(tamLira(m)))+'</b></div></div><div class="dgO" role="img" aria-label="Cevaplanan harcamaların yüzde '+Math.round(i/tp*100)+' kadarına iyi ki dediniz">'+[[i,'#1b7d50'],[m,'#8a7f73'],[k,'#b23a3a']].filter(x=>x[0]).map(x=>'<i style="flex:'+x[0]+';background:'+x[1]+'"></i>').join('')+'</div>':'')+
  (L.length?'<div class="card">'+L.map(r).join('')+'</div>':'<p class="empty">Tek seferde 10.000 ₺ ve üstü bir harcama yazdığınızda burada görünür.</p>')+'<p class="note">Tek seferde 10.000 ₺ ve üstü harcamalar bir hafta sonra Özet’te sorulur. Kira, fatura, abonelik, kredi, vergi ve sigorta sorulmaz. İkinizin cevabı ayrı tutulur, değiştirmek için aynı düğmelere dokunun.</p>')}
$('dgBtn').onclick=openDg;
document.addEventListener('click',e=>{const b=e.target.closest('[data-dg]');if(!b)return;const k=b.dataset.k,t=dgHep().find(x=>yoK(x)===k);if(!t&&!dgD(k))return;if(b.dataset.dg==='sonra'){lsA('dg-son-'+k,today());renderEk();toast('Yarın yeniden sorulur');return}dgYaz(k,b.dataset.dg,t)});

/* ---------- bekleme odası: istek 7 gün bekler, sonra yeniden sorulur ---------- */
let bekL=[],edBek=null,bekFrom=null;const BEK_GUN=7;
const bekAc=()=>bekL.filter(x=>x.st==='bekle').sort((a,b)=>a.until.localeCompare(b.until)||(a.at||0)-(b.at||0)),bekVaz=()=>bekL.filter(x=>x.st==='vaz');
// alınan isteğin ödenen tutarı, yazılan giderden okunur: gider düzeltilince ya da silinince burası da değişir
const bekTx=x=>x.tx?tum().find(t=>yoK(t)===x.tx&&t.kind==='out'):null,bekSil=x=>x.st==='al'&&!!x.tx&&!!x.txm&&canliAy(x.txm)&&!bekTx(x),bekOd=x=>{if(x.st!=='al'||bekSil(x))return 0;const t=bekTx(x);return t?r2n(dgTut(t)):x.paid||0};
function renderBek(){const A=bekAc(),B=bekL.filter(x=>x.st!=='bekle').sort((a,b)=>(b.stAt||0)-(a.stAt||0)),V=bekVaz(),s=V.reduce((a,x)=>a+(x.amount||0),0),w=A.reduce((a,x)=>a+(x.amount||0),0);
 H('bekTop','<div class="bekK"><i>'+gi('piggy-bank')+'</i><span><small>Vazgeçerek kazandığınız</small><b>'+esc(fmt(s))+'</b><em>'+(V.length?V.length+' istekten vazgeçtiniz':'Vazgeçtiğiniz isteklerin tutarı burada birikir')+'</em></span></div>');
 $('bekN').textContent=A.length?A.length+' istek, '+fmt(w):'';
 H('bekList',A.length?A.map(x=>{const k=dayDiff(x.until),d=k<=0,p=Math.min(1,Math.max(0,1-k/BEK_GUN));return '<div class="swW"><div class="row swR bekR'+(d?' dol':'')+'" data-peek><span class="bekH" style="--p:'+Math.round(p*100)+'">'+gi(d?'hourglass':'armchair')+'</span><span class="mid"><b>'+esc(x.name)+'</b><small>'+esc(who(x.by))+', '+(d?'süresi doldu':k===1?'yarın sorulacak':k+' gün daha bekleyecek')+'</small></span><b class="bekA">'+esc(fmt(x.amount))+'</b>'+(d?'<div class="ekB"><button type="button" class="payBtn" data-bek="vaz" data-id="'+esc(x.id)+'">Vazgeçtik</button><button type="button" class="payBtn alt" data-bek="al" data-id="'+esc(x.id)+'">Alalım</button></div>':'')+'</div><button type="button" class="swAct" data-swedit="bekle:'+esc(x.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>'}).join(''):'<p class="empty">Bekleyen istek yok. Almayı düşündüğünüz bir şeyi yazın, 7 gün sonra yeniden sorulsun.</p>');
 $('bekGW').hidden=!B.length;H('bekGec',B.slice(0,40).map(x=>'<div class="swW"><div class="row swR" data-peek>'+crI(x.st==='vaz'?'piggy-bank':'shopping-bag',x.st==='vaz'?'#1b7d50':'#4a5a70')+'<span class="mid"><b>'+esc(x.name)+'</b><small>'+(x.st==='vaz'?'Vazgeçildi':bekSil(x)?'Alındı, gideri silinmiş':'Alındı')+', '+esc(who(x.stBy)+', '+dTr(dKey(new Date(x.stAt||x.at))))+'</small></span><b class="bekA '+(x.st==='vaz'?'good':'')+'">'+(x.st==='vaz'?'+':'')+esc(fmt(bekOd(x)||x.amount))+'</b></div><button type="button" class="swAct" data-swedit="bekle:'+esc(x.id)+'" tabindex="-1" aria-label="Düzenle"><b>'+gi('pencil')+'</b>Düzenle</button></div>').join(''))}
$('bekForm').onsubmit=e=>{e.preventDefault();const name=$('bekIn').value.trim().slice(0,60),amount=num($('bekTu').value);if(!name){$('bekIn').focus();return}if(!amount){toast('Yaklaşık tutarını yazın');$('bekTu').focus();return}
 if(ikiz($('bekForm'),bekAc().find(x=>sikKey(x.name)===sikKey(name)),name+' zaten bekliyor'))return;const b=yBatch(),until=addD(today(),BEK_GUN);b.set(doc(col('bekle')),{name,amount,at:Date.now(),by:me.uid,until,st:'bekle'});commit(b);$('bekIn').value='';$('bekTu').value='';$('bekIn').blur();$('bekTu').blur();
 notifyPartner('list',{t:nm1(me.uid)+' bekleme odasına ekledi',b:name+' · '+fmt(amount)},'bekle');toast(name+' bekleme odasında. '+dTr(until)+' günü yeniden sorulur')};
function bekVazgec(x){const o={st:x.st,stAt:x.stAt||null,stBy:x.stBy||null},b=yBatch();b.update(doc(col('bekle'),x.id),{st:'vaz',stAt:Date.now(),stBy:me.uid});commit(b);const s=bekVaz().filter(y=>y.id!==x.id).reduce((a,y)=>a+(y.amount||0),0)+x.amount;
 toast(fmt(x.amount)+' cebinizde kaldı. Toplam '+fmt(s),()=>{const b2=yBatch();b2.update(doc(col('bekle'),x.id),o);commit(b2)});notifyPartner('list',{t:nm1(me.uid)+' vazgeçti: '+x.name,b:fmt(x.amount)+' cebinizde kaldı'},'bekle')}
function bekAl(x){$('bekSheet').classList.remove('on');openTx(null,{kind:'out',amount:x.amount,note:x.name,cat:CATS_OUT.some(c=>c.id==='alisveris')?'alisveris':undefined,bek:x.id});toast('Ödeme şeklini seçip kaydedin, gider olarak yazılsın')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bek]');if(!b)return;const x=bekL.find(y=>y.id===b.dataset.id);if(!x)return;if(b.dataset.bek==='vaz')bekVazgec(x);else bekAl(x)});
function openBek(x){edBek=x;const s=x.st;$('bkeT').textContent=s==='bekle'?'İsteği düzenle':s==='vaz'?'Vazgeçilen istek':'Alınan istek';$('bkeN').value=x.name;$('bkeA').value=x.amount;$('bkeD').value=x.until;$('bkeDW').hidden=s!=='bekle';$('bkeB').hidden=s!=='bekle';$('bkeG').hidden=s==='bekle';openSheet('bekSheet')}
$('bkeForm').onsubmit=e=>{e.preventDefault();const x=bekL.find(y=>y.id===edBek?.id),name=$('bkeN').value.trim().slice(0,60),amount=num($('bkeA').value),until=$('bkeD').value;if(!x){$('bekSheet').classList.remove('on');return}if(!name||!amount||!until){toast(!name?'Bir ad yazın':!amount?'Tutarı yazın':'Tarihi seçin');return}const b=yBatch();b.update(doc(col('bekle'),x.id),{name,amount,until});commit(b);$('bekSheet').classList.remove('on');toast(name+' güncellendi')};
$('bkeV').onclick=()=>{const x=bekL.find(y=>y.id===edBek?.id);$('bekSheet').classList.remove('on');if(x)bekVazgec(x)};$('bkeAl').onclick=()=>{const x=bekL.find(y=>y.id===edBek?.id);if(x)bekAl(x)};
$('bkeG').onclick=()=>{const x=bekL.find(y=>y.id===edBek?.id);$('bekSheet').classList.remove('on');if(!x)return;const b=yBatch();b.update(doc(col('bekle'),x.id),{st:'bekle',stAt:null,stBy:null,paid:null,tx:null,txm:null,until:addD(today(),BEK_GUN)});commit(b);toast(x.name+' yeniden bekliyor'+(bekOd(x)?'. Yazılan gider Hareketler’de duruyor':''))};
$('bkeS').onclick=()=>{const x=bekL.find(y=>y.id===edBek?.id);$('bekSheet').classList.remove('on');if(!x)return;const{id,...g}=x,b=yBatch();b.delete(doc(col('bekle'),id));commit(b);toast(x.name+' silindi'+(bekOd(x)?', gideri Hareketler’de duruyor':''),()=>{const b2=yBatch();b2.set(doc(col('bekle'),id),g);commit(b2)})};

/* ---------- birlikte basılı tutun: hedef "ikimizin sözü" olarak açılır ----------
   soz/{hedef}_{kişi}: {n,h,op} · basılı tutarken n saniyede bir artar. Telefon saatlerine güvenilmez: karşı taraf yalnızca değişim yeni geldiyse sayılır. */
let sozG=null,sozH=false,sozP={},sozIlk=false,sozN=0,sozT=0,sozW=0,sozY=0,sozZ=0,sozB=0,sozOk=false,sozDn=0,sozBt=0;const SOZ_SN=3000;
function sozAl(L){const S=new Set();L.forEach(d=>{S.add(d.id);const p=sozP[d.id];if(!p)sozP[d.id]={n:d.n,h:d.h,op:d.op,t:sozIlk?Date.now():0};else if(p.n!==d.n||p.h!==d.h||p.op!==d.op)sozP[d.id]={n:d.n,h:d.h,op:d.op,t:Date.now()}});Object.keys(sozP).forEach(k=>{if(!S.has(k))delete sozP[k]});sozIlk=true;clearTimeout(sozBt);if(goals.some(g=>sozEs(g.id)))sozBt=setTimeout(()=>render(),9300);if(view==='ozet'&&house&&me)renderEk();if(view==='hesaplar'&&house&&me)renderGoals()}
const sozEs=(g,ms=9000)=>{const e=esId(),p=e&&sozP[g+'_'+e];return p&&p.op&&Date.now()-p.t<ms?p:null};
const sozCagri=()=>goals.find(g=>g.sozI&&!g.soz&&sozEs(g.id))||null;
const sozYaz=(h,op=1)=>{if(!sozG||!me)return;setDoc(doc(col('soz'),sozG+'_'+me.uid),{n:++sozN,h:h?1:0,op}).catch(()=>{})};
function openSoz(g){if(!esId()){toast('Bunun için eşinizin de deftere katılmış olması gerekir');return}sozG=g.id;sozH=false;sozB=0;sozOk=false;sozN=Date.now()%1e6;H('sozA',avHtml(me.uid));H('sozE',avHtml(esId()));$('sozAd').textContent=g.name;$('sozTu').textContent='Hedef '+fmt(g.target);$('sozEn').textContent=nm1(esId());$('sozCag').hidden=!!window.FBDEMO;openSheet('sozSheet');sozYaz(0);clearInterval(sozT);sozZ=performance.now();sozY=Date.now();sozT=setInterval(sozTik,80);sozTik()}
function sozKapat(){if(!sozG)return;clearInterval(sozT);sozYaz(0,0);if(window.FBDEMO)setDoc(doc(col('soz'),sozG+'_'+esId()),{n:++sozDn,h:0,op:0}).catch(()=>{});sozG=null;sozH=false}
new MutationObserver(()=>{if(!$('sozSheet').classList.contains('on'))sozKapat()}).observe($('sozSheet'),{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&sozG)$('sozSheet').classList.remove('on')});
function sozTik(){if(!sozG)return;const g=goals.find(x=>x.id===sozG),t=performance.now(),dt=t-sozZ;sozZ=t;if(!g){$('sozSheet').classList.remove('on');return}
 if(g.soz){const ad=g.name;$('sozSheet').classList.remove('on');kutQ.push({ic:'heart-handshake',t:'Bu hedef artık ikinizin sözü',b:ad,s:fmt(g.target)+' için '+dTr(dKey(new Date(g.soz.at)))+' günü birlikte söz verdiniz.'});if(!$('kut').classList.contains('on'))kutShow(kutQ.shift());return}
 if(Date.now()-sozY>(sozH?900:4000)){sozY=Date.now();sozYaz(sozH);if(window.FBDEMO&&sozH&&Date.now()-sozW>800)setDoc(doc(col('soz'),sozG+'_'+esId()),{n:++sozDn,h:1,op:1}).catch(()=>{})}
 const es=sozEs(sozG),eh=!!(es&&es.h&&Date.now()-es.t<3500),iki=sozH&&eh,sh=$('sozK');if(!sozOk)sozB=iki?Math.min(1,sozB+dt/SOZ_SN):Math.max(0,sozB-dt/900);
 sh.style.setProperty('--b',sozB.toFixed(3));sh.classList.toggle('ben',sozH||sozOk);sh.classList.toggle('es',eh||sozOk);sh.classList.toggle('iki',iki||sozOk);
 $('sozD').textContent=sozOk?'Sözünüz kaydediliyor':!navigator.onLine?'Bunun için ikinizin de internete bağlı olması gerekir':iki?'Bırakmayın':sozH?nm1(esId())+(es?' de bassın':' bekleniyor'):eh?nm1(esId())+' basılı tutuyor, siz de basın':es?nm1(esId())+' burada. Aynı anda basılı tutun':nm1(esId())+' kendi telefonunda bu hedefi açsın';
 if(sozB>=1&&!sozOk){sozOk=true;if(navigator.vibrate)navigator.vibrate([20,50,30]);const id=sozG,u=[me.uid,esId()].sort(),yaz=()=>{const q=goals.find(x=>x.id===id);if(!q||q.soz)return;const b=yBatch();b.update(doc(col('goals'),id),{soz:{at:Date.now(),u},sozI:null});commit(b);setTimeout(()=>{const c=writeBatch(fs);u.forEach(k=>c.delete(doc(col('soz'),id+'_'+k)));c.commit().catch(()=>{})},6000)};if(u[0]===me.uid)yaz();else setTimeout(yaz,2600)}}
{const p=$('sozP'),bas=v=>{if(!sozG||sozOk||sozH===v)return;sozH=v;sozW=Date.now();sozY=Date.now();sozYaz(v);p.classList.toggle('on',v);if(!v&&window.FBDEMO)setDoc(doc(col('soz'),sozG+'_'+esId()),{n:++sozDn,h:0,op:1}).catch(()=>{});if(v&&navigator.vibrate)navigator.vibrate(8);sozTik()};
 p.addEventListener('pointerdown',e=>{e.preventDefault();try{p.setPointerCapture(e.pointerId)}catch(x){}bas(true)});['pointerup','pointercancel','lostpointercapture'].forEach(k=>p.addEventListener(k,()=>bas(false)));p.addEventListener('contextmenu',e=>e.preventDefault());
 p.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();bas(true)}});p.addEventListener('keyup',()=>bas(false));p.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})}
$('sozCag').onclick=()=>{const g=goals.find(x=>x.id===sozG);if(!g)return;notifyPartner('soz',{t:nm1(me.uid)+' sizinle söz vermek istiyor',b:g.name+': uygulamayı açın, birlikte basılı tutun'},'soz');const pd=pushDocs[esId()];toast(pd?.sub?nm1(esId())+' telefonuna bildirim gönderildi':nm1(esId())+' bildirimleri açmamış, siz haber verin')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-soz]');if(b){const g=goals.find(x=>x.id===b.dataset.soz);if(g&&!g.soz)openSoz(g)}});

/* ---------- zaman kapsülü: bugünkü durum, hedefler ve notlar seçilen güne kadar mühürlü ---------- */
let kapL=[],kpAc=null,kpSilT=0;
const kpHaz=k=>k.open<=today(),kpG=k=>[...(house?.members||[])].filter(u=>k.n?.[u]?.m),kpOk=()=>'kapsul-'+me?.uid,kpGor=()=>{try{return JSON.parse(lsA(kpOk())||'[]')}catch(e){return[]}};
const kpYeni=()=>kapL.filter(k=>kpHaz(k)&&dayDiff(k.open)>=-60&&!kpGor().includes(k.id)).sort((a,b)=>a.open.localeCompare(b.open))[0]||null;
// "bir yıl önce", "6 ay önce", "12 gün önce"
const kpNe=k=>{const s=sure(dKey(new Date(k.at)));return s==='bugün'?'Bugün':(s[0]==='1'&&s.startsWith('1 yıl')?'Bir yıl'+s.slice(5):s)};
function kpSnap(){const p=nwParts(),s=sums(tx.filter(t=>t.month===today().slice(0,7)));return{cash:r2n(p.cash),card:r2n(p.card),sv:r2n(p.sv),ln:r2n(p.ln),net:r2n(p.net),i:r2n(s.i),o:r2n(s.o),g:goals.map(g=>({id:g.id,n:g.name,s:r2n(g.saved),t:g.target||0}))}}
const kpF=n=>esc(fmt(tamLira(n||0)).replace(/\s*₺$/,''));
function openKap(){kpCiz();openSheet('kpSheet')}
$('kpBtn').onclick=openKap;
function kpCiz(){const A=[...kapL].sort((a,b)=>a.open.localeCompare(b.open)),M=A.filter(k=>!kpHaz(k)),O=A.filter(kpHaz).reverse();
 H('kpBody',(M.length?M.map(k=>{const g=dayDiff(k.open),n=kpG(k);return '<button type="button" class="kpZ" data-kap="'+esc(k.id)+'"><span class="kpM" aria-hidden="true">'+gi('lock')+'</span><b>'+esc(dTr(k.open))+' günü açılacak</b><small>'+(g===1?'Yarın açılıyor':NF0.format(g)+' gün kaldı')+'</small><small>'+(n.length?'Not bırakan: '+esc(n.map(nm1).join(', ')):'Henüz not yok')+(n.includes(me.uid)?'':'. Siz de not bırakın')+'</small></button>'}).join(''):'<p class="empty">Bugünkü durumunuzu, hedeflerinizi ve birbirinize notunuzu mühürleyin. Seçtiğiniz günde açılır, nereden nereye geldiğinizi birlikte görürsünüz.</p>')+
  '<button type="button" class="go" id="kpYeni">Yeni kapsül hazırla</button>'+(O.length?'<div class="faHd bkT">Açılan kapsüller</div><div class="card">'+O.map(k=>'<button type="button" class="row kpO" data-kap="'+esc(k.id)+'">'+crI('mail-open','#8a5a16')+'<span class="mid"><b>'+esc(dTr(dKey(new Date(k.at))))+'</b><small>'+esc(dTr(k.open))+' günü açıldı</small></span>'+gi('chevron-right')+'</button>').join('')+'</div>':''))}
$('kpBody').onclick=e=>{if(e.target.closest('#kpYeni')){openKpF();return}const b=e.target.closest('[data-kap]');if(b)kapGoster(b.dataset.kap)};
function openKpF(){$('kpDate').value=wEnd(today(),12);$('kpNot').value='';const s=kpSnap();$('kpS').textContent='Mühürlenecekler: toplam varlığınız, hesaplardaki para, borçlar'+(goals.length?', '+goals.length+' hedefin bugünkü durumu':'')+' ve notunuz. '+(esId()?nm1(esId())+' de açılana kadar kendi notunu ekleyebilir.':'');kpCh();openSheet('kpfSheet')}
const kpYb=()=>{const t=new Date();return (t.getFullYear()+(t.getMonth()===11?2:1))+'-01-01'};
function kpCh(){const v=$('kpDate').value,o=[[wEnd(today(),6),'6 ay'],[wEnd(today(),12),'1 yıl'],[wEnd(today(),36),'3 yıl'],[kpYb(),'1 Ocak '+kpYb().slice(0,4)]];H('kpC',o.map(([d,n])=>'<button type="button" class="chip'+(d===v?' on':'')+'" data-kpd="'+d+'">'+n+'</button>').join(''))}
$('kpC').onclick=e=>{const b=e.target.closest('[data-kpd]');if(b){$('kpDate').value=b.dataset.kpd;kpCh()}};['input','change'].forEach(k=>$('kpDate').addEventListener(k,kpCh));
$('kpForm').onsubmit=e=>{e.preventDefault();const o=$('kpDate').value,m=$('kpNot').value.trim().slice(0,1000);if(!o||o<=today()){toast('Açılacağı gün bugünden sonra olmalı');return}if(ikiz($('kpForm'),kapL.find(k=>k.open===o&&dKey(new Date(k.at))===today()),'Bugün aynı güne bir kapsül hazırladınız'))return;
 const b=yBatch();b.set(doc(col('kapsul')),{by:me.uid,at:Date.now(),open:o,s:kpSnap(),n:m?{[me.uid]:{m,at:Date.now()}}:{}});commit(b);$('kpfSheet').classList.remove('on');toast('Kapsül mühürlendi. '+dTr(o)+' günü açılacak');notifyPartner('soz',{t:nm1(me.uid)+' bir zaman kapsülü mühürledi',b:dTr(o)+' günü açılacak. Siz de not bırakabilirsiniz.'},'kapsul')};
function kapGoster(id){const k=kapL.find(x=>x.id===id);if(!k)return;kpAc=id;const hz=kpHaz(k),n=kpG(k);let h='';$('kpgT').textContent=hz?'Zaman kapsülü':'Mühürlü kapsül';
 if(!hz){const b=n.includes(me.uid);h='<div class="kpZ tek"><span class="kpM" aria-hidden="true">'+gi('lock')+'</span><b>'+esc(dTr(k.open))+' günü açılacak</b><small>'+esc(who(k.by))+', '+esc(dTr(dKey(new Date(k.at))))+' günü mühürledi</small></div>'+(b?'<p class="note" style="text-align:center">Notunuz içeride. Açılana kadar kimse göremez.</p>':'<label class="f bkF" for="kpNot2">Notunuz</label><textarea class="inp" id="kpNot2" rows="4" maxlength="1000" placeholder="Açıldığı gün birlikte okuyacaksınız"></textarea><button type="button" class="go" data-kpn="1">Notu kapsüle koy</button>')}
 else{const a=k.s||{},s=kpSnap(),r=(ad,x,y,ters)=>{if(!x&&!y)return '';const d=r2n(y-x),iyi=ters?d<0:d>0;return '<div class="kpK"><span>'+ad+'</span><s>'+kpF(x)+'</s><b>'+kpF(y)+'</b><em class="'+(Math.abs(d)<1?'':iyi?'good':'bad')+'">'+(Math.abs(d)<1?'Aynı':(d>0?'+':'')+kpF(d))+'</em></div>'};
  h='<div class="kpH"><i>'+gi('mail-open')+'</i><b>'+esc(kpNe(k)==='Bugün'?'Bugün buradaydınız':kpNe(k)+' buradaydınız')+'</b><small>'+esc(dTr(dKey(new Date(k.at))))+' günü mühürlendi</small></div>'+
   n.map(u=>'<div class="yoR'+(u===me.uid?' ben':'')+'">'+(u===me.uid?'':avHtml(u,'sm'))+'<div class="yoX"><p>'+esc(k.n[u].m)+'</p><small>'+esc(u===me.uid?'Sizin notunuz':nm1(u)+' yazdı')+'</small></div></div>').join('')+
   '<div class="card kpT"><div class="kpK bas"><span>Tutarlar ₺</span><s>O gün</s><b>Bugün</b><em>Fark</em></div>'+r('Toplam varlık',a.net,s.net)+r('Hesaplardaki para',a.cash,s.cash)+r('Birikim',a.sv,s.sv)+r('Kart borcu',a.card,s.card,1)+r('Kredi borcu',a.ln,s.ln,1)+'</div>'+
   ((a.g||[]).length?'<div class="faHd bkT">O günkü hedefleriniz</div><div class="card kpT">'+a.g.map(g=>{const y=goals.find(x=>x.id===g.id),v=y?y.saved||0:null;return '<div class="kpK"><span>'+esc(g.n)+'</span><s>'+kpF(g.s)+'</s><b>'+(v==null?'Yok':kpF(v))+'</b><em class="'+(v!=null&&v>=g.t&&g.t?'good':'')+'">'+(v==null?'':g.t?'%'+Math.min(100,Math.round(v/g.t*100)):'')+'</em></div>'}).join('')+'</div>':'');
  const G=kpGor();if(!G.includes(id))lsA(kpOk(),JSON.stringify([...G,id].slice(-60)))}
 H('kpgBody',h+'<button type="button" class="del" data-kps="1">Kapsülü sil</button>');openSheet('kpgSheet');if(hz&&view==='ozet')renderEk()}
$('kpgBody').addEventListener('click',e=>{const k=kapL.find(x=>x.id===kpAc);if(!k)return;if(e.target.closest('[data-kpn]')){const m=$('kpNot2').value.trim().slice(0,1000);if(!m){$('kpNot2').focus();return}const b=yBatch();b.set(doc(col('kapsul'),k.id),{n:{[me.uid]:{m,at:Date.now()}}},{merge:true});commit(b);$('kpgSheet').classList.remove('on');toast('Notunuz kapsülde. '+dTr(k.open)+' günü birlikte okuyacaksınız');return}
 const s=e.target.closest('[data-kps]');if(!s)return;if(Date.now()-kpSilT>3500){kpSilT=Date.now();s.textContent='Notlar da silinir. Emin misiniz?';setTimeout(()=>{if(s.isConnected)s.textContent='Kapsülü sil'},3500);return}kpSilT=0;const{id,...g}=k,b=yBatch();b.delete(doc(col('kapsul'),id));commit(b);$('kpgSheet').classList.remove('on');toast('Kapsül silindi',()=>{const b2=yBatch();b2.set(doc(col('kapsul'),id),g);commit(b2)})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-kapac]');if(b)kapGoster(b.dataset.kapac);if(e.target.closest('[data-kapyeni]'))openKpF();const y=e.target.closest('[data-yoac]');if(y){const t=tum().find(x=>yoK(x)===y.dataset.yoac),c=yorL.find(x=>x.tx===y.dataset.yoac);if(t)openYo(t);else if(c){yoT={k:c.tx,ti:c.ti||'Kayıt',a:c.a||0,id:''};$('yoIn').value='';openSheet('yoSheet');yoCiz()}renderEk()}});

/* ---------- kaç günlük emek: tutar, eve giren aylık gelirin kaç iş gününe denk ---------- */
const EMK_GUN=22,emkAcik=()=>lsA('emek')!=='0';
function emkGelir(){const nk=today().slice(0,7),L=tum(),T=m=>L.filter(t=>t.kind==='in'&&t.month===m).reduce((a,t)=>a+t.amount,0),v=[1,2,3].map(i=>T(shift(nk,-i))).filter(x=>x>0);return v.length?v.reduce((a,x)=>a+x,0)/v.length:T(nk)}
function emkYaz(am){if(!am||!emkAcik())return '';const g=emkGelir();if(!g)return '';const d=am/(g/EMK_GUN),s=d*8;return d>=.95?'Yaklaşık '+(d<10?NF1.format(Math.round(d*2)/2):NF0.format(Math.round(d)))+' iş günlük emek':s>=1?'Yaklaşık '+Math.round(s)+' saatlik emek':'1 saatten az emek'}
$('emkTg').checked=emkAcik();$('emkTg').onchange=e=>{lsA('emek',e.target.checked?null:'0');toast(e.target.checked?'Tutarın emek karşılığı gösterilecek':'Emek karşılığı gizlendi')};

/* ---------- limit önerisi: son üç tam ayın ortalaması ---------- */
let loS=[];
const loYuv=v=>{const a=v>=5000?500:v>=500?100:50;return Math.ceil(r2n(v)/a)*a};
async function loHesap(){const nk=today().slice(0,7),A=[1,2,3].map(i=>shift(nk,-i)),L=(await txOf(A)).filter(t=>t.kind==='out'),m0=L.map(t=>t.date).sort()[0];
 // defterin ilk ayı ortasında başladıysa o ay yarımdır, ortalamayı düşürür
 let M=A.filter(m=>L.some(t=>t.month===m));if(M.length>1&&m0&&+m0.slice(8)>10&&M.includes(m0.slice(0,7))){const onc=await txOf([shift(m0.slice(0,7),-1)]);if(!onc.length)M=M.filter(m=>m!==m0.slice(0,7))}
 let bu=false,K=L;if(!M.length){bu=true;M=[nk];K=tum().filter(t=>t.kind==='out'&&t.month===nk)}const b=byCat(K.filter(t=>M.includes(t.month)));
 return{M,bu,s:CATS_OUT.filter(c=>c.id!=='kredi').map(c=>({c,o:r2n((b[c.id]||0)/M.length),l:num(house?.catLimits?.[c.id])})).filter(x=>x.o>0).map(x=>({...x,v:loYuv(x.o)})).sort((p,q)=>q.o-p.o)}}
async function openLo(){if(!isAdmin()){toast(YETKI);return}H('loBody','<p class="empty">Harcamalarınıza bakılıyor…</p>');openSheet('loSheet');try{loS=await loHesap();loCiz()}catch(e){H('loBody','<p class="empty">Geçmiş aylara ulaşmak için internet bağlantısı gerekir.</p>')}}
function loCiz(){const r=loS,cl=house?.catLimits||{};if(!r.s.length){H('loBody','<p class="empty">Öneri için önce birkaç harcama kaydı gerekir.</p>');return}const kl=r.s.filter(x=>num(cl[x.c.id])!==x.v),ay=r.M.map(m=>MONTHS[+m.slice(5)-1]).reverse();
 H('loBody','<p class="note" style="margin:0 0 10px">'+(r.bu?'Tamamlanmış ayınız henüz yok, '+ay[0]+' ayının bugüne kadarki harcamalarına bakıldı. Birkaç ay sonra yeniden bakmak daha doğru olur.':ay.length>1?ay.slice(0,-1).join(', ')+' ve '+ay[ay.length-1]+' harcamalarınızın ortalamasına bakıldı.':ay[0]+' harcamalarınıza bakıldı.')+'</p><div class="card">'+r.s.map(x=>{const l=num(cl[x.c.id]),t=l===x.v;return '<div class="row loR">'+ci(x.c.id)+'<span class="mid"><b>'+esc(x.c.n)+'</b><small>Ayda ortalama '+esc(fmt(tamLira(x.o)))+'</small><small>'+(l?'Şimdiki limit '+esc(fmt(l)):'Şu an limit yok')+'</small></span><button type="button" class="payBtn'+(t?' alt':'')+'" data-lo="'+esc(x.c.id)+'"'+(t?' disabled':'')+'>'+(t?'Kabul edildi':esc(fmt(x.v)))+'</button></div>'}).join('')+'</div>'+(kl.length>1?'<button type="button" class="go" data-lo="*">'+(kl.length===r.s.length?'Hepsini':'Kalan '+kl.length+' öneriyi')+' kabul et</button>':'')+'<p class="note">Tutara dokunduğunuzda o kategorinin limiti olur. İstediğiniz zaman Kategori limitleri’nden değiştirebilirsiniz.</p>')}
function loKabul(ids){const ev=lgEv(),cl={...(house.catLimits||{})},eski={...cl};ids.forEach(id=>{const x=loS.s.find(y=>y.c.id===id);if(x)cl[id]=x.v});const yaz=c=>{const o=lgEv();house.catLimits=c;const b=yBatch(),ch=lgFark('ayar',o,lgEv());b.update(hRef(),{catLimits:c});if(ch.length)lgAyar(b,ch.length===1?ch[0].a:'Kategori limitleri',ch);commit(b);
  if(limDirty)document.querySelectorAll('[data-lim]').forEach(i=>{if(ids.includes(i.dataset.lim))i.value=paraV(c[i.dataset.lim]||'')});else renderLimits();loCiz()};
 yaz(cl);toast(ids.length===1?CAT[ids[0]].n+' limiti '+fmt(cl[ids[0]])+' oldu':ids.length+' kategorinin limiti güncellendi',()=>yaz(eski))}
$('loBtn').onclick=openLo;$('loBody').onclick=e=>{const b=e.target.closest('[data-lo]');if(!b||b.disabled||!isAdmin())return;loKabul(b.dataset.lo==='*'?loS.s.filter(x=>num(house.catLimits?.[x.c.id])!==x.v).map(x=>x.c.id):[b.dataset.lo])};

/* ---------- Özet'teki sorular ve haberler (renderEk içinden, hep en önemlisi tek başına) ---------- */
function ek11(){const h=[],k=(ic,t,s,bs,x)=>'<div class="ekC"><i>'+gi(ic)+'</i><span class="mid"><b>'+t+'</b><small>'+s+'</small></span>'+(x||'')+'<div class="ekB">'+bs+'</div></div>',B=(d,t,alt)=>'<button type="button" class="payBtn'+(alt?' alt':'')+'" '+d+'>'+t+'</button>';
 const s=sozCagri();if(s)h.push(k('heart-handshake',esc(nm1(esId()))+' sizi bekliyor',esc(s.name)+' hedefini birlikte başlatın',B('data-soz="'+esc(s.id)+'"','Katıl')));
 const z=kpYeni();if(z)h.push(k('mail-open','Zaman kapsülünüz açıldı',esc(kpNe(z))+' buradaydınız',B('data-kapac="'+esc(z.id)+'"','Kapsülü aç')));
 const y=yoYeni().sort((a,b)=>b.at-a.at)[0];if(y)h.push(k('message-circle',esc(nm1(y.by))+' yorum yazdı',esc((y.ti||'Kayıt')+': '+(y.m.length>70?y.m.slice(0,68)+'…':y.m)),B('data-yoac="'+esc(y.tx)+'"','Oku ve yanıtla')));
 const b=bekAc().find(x=>x.until<=today());if(b)h.push(k('hourglass',esc(b.name)+': hâlâ istiyor musunuz?',esc(fmt(b.amount))+', '+Math.max(1,-dayDiff(dKey(new Date(b.at))))+' gündür bekliyor',B('data-bek="vaz" data-id="'+esc(b.id)+'"','Vazgeçtik')+B('data-bek="al" data-id="'+esc(b.id)+'"','Alalım',1)));
 const d=dgSor();if(d){const q=esc(yoK(d));h.push(k('scale',esc(kEtk(d))+': değdi mi?',esc(fmt(dgTut(d))+', '+dTr(d.date)),B('data-dg="iyi" data-k="'+q+'"','İyi ki')+B('data-dg="kes" data-k="'+q+'"','Keşke',1)+'<button type="button" class="link ekL" data-dg="sonra" data-k="'+q+'">Yarın sor</button><button type="button" class="link ekL" data-dg="yok" data-k="'+q+'">Bunu sorma</button>'))}
 return h}
const ek11Son=()=>{const d=new Date(),yb=(d.getMonth()===11&&d.getDate()>=28)||(d.getMonth()===0&&d.getDate()<=5),y=d.getFullYear()+(d.getMonth()===11?1:0);return yb&&!hideK('kap'+y)&&!kapL.some(k=>Date.now()-k.at<45*864e5)?['<div class="ekC"><i>'+gi('mail')+'</i><span class="mid"><b>'+y+' için bir zaman kapsülü</b><small>Bugünkü durumunuzu ve birbirinize notunuzu mühürleyin</small></span><button type="button" class="shDel" data-ekx="kap'+y+'" aria-label="Kapat">×</button><div class="ekB"><button type="button" class="payBtn" data-kapyeni="1">Hazırla</button></div></div>']:[]};

/* ---------- uygulama geneli arama (1.1.5): sayfalar, ayarlar, bütün kayıtlar ---------- */
const arTr={'ı':'i','İ':'i','I':'i','ş':'s','Ş':'s','ç':'c','Ç':'c','ğ':'g','Ğ':'g','ö':'o','Ö':'o','ü':'u','Ü':'u','â':'a','Â':'a','î':'i','Î':'i','û':'u','Û':'u','\u00A0':' ','’':"'"};
// harf sayısı değişmez: eşleşen yer özgün yazıda işaretlenebilsin
const arH=/[ıİIşŞçÇğĞöÖüÜâÂîÎûÛ\u00A0’]/g,arF=s=>{s=String(s??'').normalize('NFC').replace(arH,c=>arTr[c]);const l=s.toLowerCase();return l.length===s.length?l:[...s].map(c=>{const x=c.toLowerCase();return x.length===c.length?x:c}).join('')};
let arL=[],arS=[],arG='',arN=40,arQ='',arTx=null,arRq=0,arU=null,arBek=0,arZ=0,arAy=null,arOz='';let arO=new WeakMap(),arNs='';const arM=new Map();
const arAcik=()=>$('arSheet').classList.contains('on');
// eşleşme: 4 tam sözcük, 3 yazının başı, 2 sözcük başı, 1 sözcük içi, 0 yok
function arP(h,t){let i=h.indexOf(t),p=0;while(i>=0){const o=h[i-1],s=h[i+t.length],b=i===0||!/[a-z0-9]/.test(o)&&!(/[.,]/.test(o)&&/\d/.test(h[i-2]||'')&&/\d/.test(t[0])),e=!s||!/[a-z0-9]/.test(s);
  if(b){const v=e?4:i===0?3:2;if(v>p)p=v}else if(t.length>2&&!/^\d/.test(t)&&!p)p=1;if(p===4)break;i=h.indexOf(t,i+1)}return p}
function arSoz(q){let T=arF(q).replace(/₺/g,' ').split(/[\s;:"“”()\/]+/).map(x=>x.replace(/^[.,'+\-−#]+|[.,']+$/g,'')).filter(Boolean);if(T.length>1&&T.some(x=>/^\d/.test(x)))T=T.filter(x=>x!=='tl'&&x!=='lira');return T.slice(0,8)}
const arEk=t=>{if(/\d/.test(t))return t;for(let i=0;i<4;i++){const r=t.replace(/(lar|ler|nin|nun|dan|den|im|um|in|un|yi|yu|si|su|da|de|i|u|m|n)$/,'');if(r===t||r.length<4)break;t=r}return t};
const arK=(b,m,t,q)=>{let s=0;for(const x of t){const a=arP(b,x)*10,c=a?0:arP(m,x);if(!a&&!c)return 0;s+=a+c}return s+(q&&b.startsWith(q)?25:q&&b.includes(q)?8:0)};
// işaretleme: önce eşleşen aralıklar bulunur, her parça ayrı ayrı güvenli yazıya çevrilir
function arIs(s,t){s=String(s??'').normalize('NFC');const h=arF(s),m=[];if(h.length!==s.length)return esc(s);t.forEach(x=>{let i=h.indexOf(x);while(i>=0){if(x.length>2||i===0||!/[a-z0-9]/.test(h[i-1]))m.push([i,i+x.length]);i=h.indexOf(x,i+x.length)}});
 if(!m.length)return esc(s);m.sort((a,b)=>a[0]-b[0]);let o='',k=0;m.forEach(([a,b])=>{if(b<=k)return;a=Math.max(a,k);o+=esc(s.slice(k,a))+'<mark>'+esc(s.slice(a,b))+'</mark>';k=b});return o+esc(s.slice(k))}

/* ---- gidilecek yerler ---- */
function arPar(el){if(!el)return;const r=matchMedia('(prefers-reduced-motion:reduce)').matches;const uzun=el.offsetHeight>innerHeight*.5;el.style.scrollMarginTop=uzun?'84px':'';el.scrollIntoView({block:uzun?'start':'center',behavior:'auto'});document.querySelectorAll('.arPar').forEach(x=>x.classList.remove('arPar'));void el.offsetWidth;el.classList.add('arPar');setTimeout(()=>el.classList.remove('arPar'),r?1500:2300)}
function arYer(v,alt,bul,ac){closeSheets();pgReset();if(v==='faturalar'&&alt)evMode=alt;if(v==='hareketler')arHar(alt||'tx');go(v);if(alt&&v!=='faturalar'&&v!=='hareketler'&&v!=='ayarlar'){pgSet({ozet:'oz',hesaplar:'he',liste:'li'}[v],alt);renderNow()}
 if(v==='ayarlar'&&alt)$('admTabs').querySelector('[data-at="'+alt+'"]')?.click();
 setTimeout(()=>{const el=typeof bul==='function'?bul():bul?document.querySelector(bul):null;if(!el)return;if(ac){el.scrollIntoView({block:'center'});el.click();return}arPar(el.closest('.sh')||el)},70)}
function arHar(k){if(listMode!==k)$('listSeg').querySelector('[data-l='+k+']').click();filter='all';dayF=null;$('q').value=''}
// kaydın satırına git: görünmüyorsa kapalı geçmiş listeleri açılır
function arSatir(v,alt,k,id,car){arYer(v,alt,()=>{const b=()=>document.querySelector('[data-swedit="'+k+':'+CSS.escape(id)+'"]')?.closest('.swW');let el=b();if(!el&&car){['','s','v'].forEach(p=>{if(!bkAcik[p+car]&&!b()){bkAcik[p+car]=true;renderCars(true);if(!b())bkAcik[p+car]=false}});if(!b())renderCars(true);el=b()}if(!el)toast('Bu kayıt artık yok');return el})}
function arLog(id){const i=logs.findIndex(l=>l.id===id);logWho='all';lgTur='all';lgAct='all';lgQ='';$('lq').value='';lgOpen=id;lgN=Math.max(40,i+20);arYer('hareketler','log',()=>document.querySelector('[data-lg="'+CSS.escape(id)+'"]')?.closest('.lgR'))}

/* ---- sayfalar ve özellikler: ad, yer, simge, renk, aranabilecek sözcükler, gidiş ---- */
const AR_S=[
 ['Özet','Ana sayfa','house','#c8371e','genel anasayfa giris kalan butce bakiye',()=>arYer('ozet','ge')],
 ['Gider ekle','Yeni kayıt','plus','#b5321f','harcama ekle yaz gir yeni islem kaydet odeme masraf taksit fis fotografi',()=>{closeSheets();openTx(null,{kind:'out'})}],
 ['Gelir ekle','Yeni kayıt','plus','#1b7d50','maas ekle yaz gir yeni islem kaydet kazanc para girisi',()=>{closeSheets();openTx(null,{kind:'in'})}],
 ['Elinizdeki para','Özet','wallet','#1b7d50','nakit banka bakiye maas kalan param toplam',()=>arYer('ozet','ge',()=>$('elP').hidden?document.querySelector('.bal'):$('elP'))],
 ['Bütçe limiti ve kalan','Özet','wallet','#c8371e','bu ay aylik limit kalan butce harcama gunluk',()=>arYer('ozet','ge','.bal')],
 ['Ay sonu tahmini','Özet','trending-up','#3b5bdb','tahmin ay sonunda kalacak butce ongoru',()=>{const f=!$('fcast').hidden&&month===today().slice(0,7);arYer('ozet','ge',f?'#fcast':'.bal',f)}],
 ['Yaklaşan ödemeler','Özet','calendar-days','#bd4b12','yaklasanlar takvim vade son gun fatura kart taksit muayene',()=>arYer('ozet','ge',()=>arBas('v-ozet','Yaklaşanlar')||document.querySelector('.bal'))],
 ['Takvim','Ay ve gün seçimi','calendar-days','#2d62a8','tarih gun ay sec gunluk harcama',()=>{arYer('ozet','ge','#monLbl',true)}],
 ['Kategori dağılımı','Özet','chart-pie','#8a5a16','grafik pasta kategoriler nereye harcadik gider dagilimi',()=>arYer('ozet','ge','#donut')],
 ['Son hareketler','Özet','arrow-left-right','#4a5a70','son islemler harcamalar',()=>arYer('ozet','ge',()=>arBas('v-ozet','Son hareketler'))],
 ['Raporlar','Özet','chart-pie','#3b5bdb','rapor grafik istatistik analiz karsilastirma ozet',()=>arYer('ozet','ra')],
 ['Ay raporu','Raporlar','file-text','#3b5bdb','aylik rapor ozet',()=>arYer('ozet','ra','#trBtns [data-tb=rep]',true)],
 ['Ayın filmi','Raporlar','clapperboard','#7a5bb0','film video hikaye aylik animasyon',()=>arYer('ozet','ra','#trBtns [data-tb=film]')],
 ['Ayları karşılaştır','Raporlar','git-compare','#2d62a8','karsilastirma iki ay fark',()=>arYer('ozet','ra','#trBtns [data-tb=cmp]',true)],
 ['Son 6 ay grafiği','Raporlar','trending-up','#3b5bdb','gelir gider grafik aylik alti ay',()=>arYer('ozet','ra','#trend')],
 ['Yıllık görünüm','Raporlar','calendar-days','#3b5bdb','yil yillik rapor yilin filmi toplam',()=>arYer('ozet','ra','#yrBtn',true)],
 ['Haftalık harcama','Raporlar','calendar-check','#1b7d50','hafta bu hafta grafik',()=>arYer('ozet','ra','#wkCard')],
 ['En çok nereye ödedik','Raporlar','store','#a86a10','magaza isyeri yer market siralama',()=>arYer('ozet','ra','#plSeg')],
 ['Kim ne harcadı','Raporlar','users','#0d7770','kisi es harcama dagilimi',()=>arYer('ozet','ra','#whoBars')],
 ['İlkler rafı','Raporlar','trophy','#a86a10','ilk basari odul kupa ani rozet',()=>arYer('ozet','ra','#ilBtn',true)],
 ['İyi ki mi, keşke mi?','Raporlar','scale','#a8487f','iyi ki keske degdi mi pismanlik buyuk harcama',()=>arYer('ozet','ra','#dgBtn',true)],
 ['Zaman kapsülü','Raporlar','mail','#5b4bb5','kapsul muhur mektup not gelecek',()=>arYer('ozet','ra','#kpBtn',true)],
 ['PDF rapor indir','Raporlar','file-text','#b5321f','pdf indir yazdir cikti rapor belge',()=>arYer('ozet','ra','#pdfBtn')],
 ['Excel indir','Hareketler','sheet','#1b7d50','excel xlsx tablo indir disa aktar butun kayitlar dosya',()=>arYer('hareketler','tx','#allXl')],
 ['Hareketler','Bütün gelir ve giderler','arrow-left-right','#c8371e','islemler kayitlar harcamalar gelir gider liste gecmis arsiv',()=>arYer('hareketler','tx')],
 ['İşlem kaydı','Hareketler','history','#4a5a70','gunluk log kim ne yapti silinen duzeltilen degisiklik gecmisi',()=>arYer('hareketler','log')],
 ['Hesaplar ve kartlar','Hesaplar','credit-card','#27549f','banka kart kredi karti nakit bakiye para cuzdan',()=>arYer('hesaplar','he')],
 ['Toplam varlık','Hesaplar','landmark','#27549f','net varlik servet toplam para borc',()=>arYer('hesaplar','he','#v-hesaplar .nw')],
 ['Hesap ekle','Hesaplar','plus','#27549f','yeni hesap banka karti kredi karti ekle nakit',()=>arYer('hesaplar','he','#addAcc',true)],
 ['Hesaplar arası aktarma','Hesaplar','arrow-left-right','#3b5bdb','transfer havale eft para gonder aktar kart borcu ode',()=>arYer('hesaplar','he','#trBtn',true)],
 ['Krediler','Hesaplar','landmark','#6a35b8','kredi borc taksit konut tasit ihtiyac banka',()=>arYer('hesaplar','bo')],
 ['Kredi ekle','Hesaplar, Borçlar','plus','#6a35b8','yeni kredi borc taksit ekle',()=>arYer('hesaplar','bo','#addLoan',true)],
 ['Borç ve taksit planı','Hesaplar, Borçlar','calendar-check','#6a35b8','kart borcu kalan taksit plan odeme ne zaman biter',()=>arYer('hesaplar','bo',()=>$('debtWrap').hidden?$('krList'):$('debtWrap').querySelector('.sh'))],
 ['Birikim hedefleri','Hesaplar','target','#1b7d50','hedef birikim tasarruf para biriktir kumbara tatil',()=>arYer('hesaplar','bi')],
 ['Hedef ekle','Hesaplar, Birikim','plus','#1b7d50','yeni hedef birikim ekle tasarruf',()=>arYer('hesaplar','bi','#addGoal',true)],
 ['Birlikte söz verme','Hesaplar, Birikim','heart-handshake','#a8487f','soz ver ikimizin sozu birlikte basili tut hedef es',()=>arYer('hesaplar','bi',()=>document.querySelector('#goalList .sozA,#goalList .sozR')||$('addGoal'))],
 ['Alışveriş listesi','Alışveriş','shopping-cart','#a86a10','liste market urun ekle alinacak',()=>arYer('liste','li')],
 ['Sepet','Alışveriş','shopping-basket','#a86a10','alinan urunler gider olarak kaydet',()=>arYer('liste','li','#sepRim')],
 ['Sık alınanlar','Alışveriş','repeat','#a86a10','sik alinan urunler hizli ekle',()=>arYer('liste','li',()=>$('sikW').hidden?$('shopForm'):$('sikW'))],
 ['Bekleme odası','Alışveriş','hourglass','#7a5bb0','istek bekle 7 gun vazgec alalim dusun',()=>arYer('liste','be')],
 ['Faturalar','Takip','receipt','#bd4b12','fatura elektrik su dogalgaz internet telefon aidat ode son gun',()=>arYer('faturalar','fa')],
 ['Fatura ekle','Takip','plus','#bd4b12','yeni fatura ekle',()=>arYer('faturalar','fa','#addBill',true)],
 ['Fatura arşivi','Takip','archive','#bd4b12','eski faturalar odeme gecmisi aylik tablo',()=>arYer('faturalar','fa','#faSeg')],
 ['Abonelikler','Takip','repeat','#a8326e','abonelik uyelik dijital otomatik odeme aylik yillik',()=>arYer('faturalar','fa',()=>arBas('evFa','Abonelikler'))],
 ['Abonelik ekle','Takip','plus','#a8326e','yeni abonelik uyelik ekle',()=>arYer('faturalar','fa','#addSub',true)],
 ['Abonelik arşivi','Takip','archive','#a8326e','eski abonelik odemeleri gecmis aylik tablo',()=>arYer('faturalar','fa','#saSeg')],
 ['Düzenli gelir ve giderler','Takip','repeat','#0d7770','her ay tekrarla duzenli islem maas kira otomatik',()=>arYer('faturalar','fa',()=>arBas('evFa','Düzenli gelir ve giderler'))],
 ['Hatırlatıcıları takvime ekle','Takip','calendar-days','#2d62a8','iphone takvim hatirlatici ics fatura',()=>arYer('faturalar','fa','#icsBtn')],
 ['Araç','Takip','car','#2d62a8','araba oto arac defteri yakit kilometre bu ay araca bu yil',()=>arYer('faturalar','ar')],
 ['Araç ekle','Takip, Araç','plus','#2d62a8','yeni araba arac ekle plaka',()=>arYer('faturalar','ar','#addCar',true)],
 ['Yakıt ekle','Takip, Araç','fuel','#2d62a8','benzin mazot litre depo yakit gideri',()=>arYer('faturalar','ar','#carList [data-caradd]')],
 ['Bakım defteri','Takip, Araç','wrench','#bd4b12','bakim yag filtre servis gecmis kilometre',()=>arYer('faturalar','ar','#carList [data-bkadd]')],
 ['Muayene, sigorta ve kasko','Takip, Araç','clipboard-check','#2d62a8','muayene trafik sigortasi kasko police bitis',()=>arYer('faturalar','ar','#carList [data-bkadd][data-tip]')],
 ['Araç vergisi','Takip, Araç','landmark','#8a5a16','vergi mtv motorlu tasitlar taksit hatirlatma ode',()=>arYer('faturalar','ar',()=>document.querySelector('#carList .vgR,#carList [data-vgadd]')||$('carList'))],
 ['Garanti takibi','Takip','shield-check','#0d7770','garanti urun fis belge bitis',()=>arYer('faturalar','ga')],
 ['Taahhütler','Takip','file-signature','#6a35b8','taahhut sozlesme internet telefon kira sigorta bitis pazarlik yenileme kontrat',()=>arYer('faturalar','ta')],
 ['Taahhüt ekle','Takip, Taahhüt','plus','#6a35b8','yeni taahhut sozlesme ekle kontrat',()=>arYer('faturalar','ta','#addTh',true)],
 ['Fişi oku','+ paneli','scan-text','#1b7d50','fis oku kamera fotograf makbuz okut tarama ocr',()=>{closeSheets();openTx();setTimeout(()=>$('okW').scrollIntoView({block:'center'}),80)}],
 ['Garanti ekle','Takip, Garanti','plus','#0d7770','yeni garanti urun belge ekle',()=>arYer('faturalar','ga','#addWarr',true)],
 ['Ayarlar','Bütün ayarlar','settings','#4a5a70','ayar yonetim panel secenek',()=>arYer('ayarlar','genel')],
 ['Etiketler','Hareketler','tag','#0d7770','etiket hashtag grupla',()=>arYer('hareketler','tx','#filt')],
 ['Emoji ve yorum bırakma','Hareketler','message-circle','#2d62a8','emoji tepki yorum kayda not es mesaj',()=>arYer('hareketler','tx',()=>{const w=document.querySelector('#txList .swW');if(w)toast('Bir kayda dokunun; Emoji, Yorum ve Detaylar açılır');return w})],
 ['Hesap makinesi','Yeni kayıt, tutar kutusu','plus','#4a5a70','hesapla topla carp calculator',()=>{closeSheets();openTx(null,{kind:'out'})}],
 ['Yenilikler','Bu sürümde neler var','sparkles','#a86a10','surum guncelleme yeni ozellik versiyon',()=>arYer('ayarlar','profil','.verRow')]
];
const arBas=(kok,ad)=>[...$(kok).querySelectorAll('.sh h2')].find(x=>x.textContent.trim()===ad&&x.offsetParent);

/* ---- ayarlar ekrandaki yazılardan çıkarılır: yeni bir ayar eklenince aramada kendiliğinden görünür ---- */
function arAyar(){const O=[],gor=e=>{for(let x=e;x&&!x.classList.contains('admP');x=x.parentElement)if(x.hidden)return false;return true},yaz=e=>{const c=e.cloneNode(true);c.querySelectorAll('select,input,svg,i,.x,small').forEach(x=>x.remove());return c.textContent.replace(/[\u{1F300}-\u{1FAFF}\u23F0\u2600-\u27BF\uFE0F]/gu,'').replace(/^\+\s*/,'').replace(/\s+/g,' ').trim()};
 $('admTabs').querySelectorAll('[data-at]').forEach(b=>{const k=b.dataset.at,ad=b.textContent.trim(),P=$('adm-'+k),I=b.querySelector('svg')?.outerHTML||gi('settings');if(!P)return;
  const ek=(t,yer,no,el)=>{if(t&&t.length>2&&!O.some(o=>o.t===t&&o.s===yer))O.push({t,s:yer,k:no,ik:I,go:()=>arYer('ayarlar',k,()=>el.isConnected?el:null)})};
  ek(ad,'Ayarlar','',P.querySelector('.sh,.seg')||P);let bas='',yer='Ayarlar, '+ad;
  P.querySelectorAll('.sh,label.f,label.tg,.hatH,.hatG>label,button,label.go').forEach(e=>{if(!gor(e)||e.closest('#limCats,#katList,#members,#avGrid,#accSw,#cardSw'))return;
   if(e.classList.contains('sh')){const h=e.querySelector('h2');if(!h)return;bas=yaz(h);let n='';for(let x=e.nextElementSibling;x&&!x.classList.contains('sh');x=x.nextElementSibling)if(!x.matches('#limCats,#members'))x.querySelectorAll('.note,label,option').forEach(y=>n+=' '+y.textContent),x.matches('.note')&&(n+=' '+x.textContent);ek(bas,yer,n,e);return}
   if(e.closest('.sh')&&e.tagName!=='BUTTON')return;const t=yaz(e);if(t===bas)return;const no=e.nextElementSibling?.matches?.('.note')?e.nextElementSibling.textContent:'';
   ek(t,bas?yer+', '+bas:yer,no+(e.closest('.hatG')?' hatırlatma bildirim '+[...e.querySelectorAll('option')].map(o=>o.textContent).join(' '):''),e.closest('.hatG,.tg')||e)})});
 [['Karanlık görünüm','koyu tema gece modu siyah dark mode acik renk',"tema",'#modeSeg'],['Bildirimleri aç ya da kapat','push telefon bildirimi sessiz','profil','#pushW'],['Şifre ve oturum','sifre parola hesaptan cik oturum giris','profil','#logout'],['Eşimi davet et','davet kodu es ekle uye','uye','#copyInvite'],['Uygulama sürümü','versiyon guncelleme denetle surum '+SURUM,'profil','.verRow']].forEach(([t,k,p,el])=>O.push({t,s:'Ayarlar, '+$('admTabs').querySelector('[data-at='+p+']').textContent.trim(),k,ik:gi('settings'),go:()=>arYer('ayarlar',p,el)}));
 return O}

/* ---- kayıtlar ---- */
const arTarih=k=>{if(!k)return '';const[y,m,d]=k.split('-');return +d+' '+MONTHS[+m-1]+' '+y+' '+d+'.'+m+'.'+y+' '+MONTHS[+m-1]+' '+y},arPara=n=>n||n===0?NF2.format(Math.abs(n)).replace(/,00$/,'')+' '+String(Math.abs(n)).replace('.',','):'';
const AR_T={in:'gelir',out:'gider harcama',xfer:'kart borcu ödemesi',goal:'birikim',adj:'bakiye düzeltme'};
// ad değişince (hesap, hedef, kategori, kişi) hazır yazılar yenilenir; değişmeyen kayıt yeniden hazırlanmaz
function arNesil(){const n=[accts.map(a=>a.id+a.name),goals.map(g=>g.id+g.name),Object.values(CAT).map(c=>c.id+c.n),(house?.members||[]).map(i=>i+pName(i)),me?.uid].join('|');if(n!==arNs){arNs=n;arO=new WeakMap();arM.clear()}}
function arKayit(t){const hz=arO.get(t);if(hz)return hz;const a=acc(t.acc),b=t.to?acc(t.to):null,g=t.kind==='goal'?goals.find(x=>x.id===t.goal):null,kat=['in','out'].includes(t.kind)?catN(t.cat):'',an=[t.note,t.amount,t.date,t.cat,kat,a?.name,b?.name,g?.name,(t.tags||[]).join(),t.by,pName(t.by),t.kind,t.lt,!!t.ph,t.inst?.i,t.inst?.n,!!t.sub,!!t.bill,!!t.rec,!!t.lno,!!t.auto,!!t.man,!!t.tr].join('|');let o=arM.get(t.id);if(o&&o.an===an){arO.set(t,o);return o}
 const ti=t.kind==='goal'?(g?.name||t.note||'Birikim'):(t.note||kat||(t.tr?'Hesaplar arası aktarma':'Kart borcu ödemesi')),tur=t.tr?'hesaplar arası aktarma':AR_T[t.kind]||'';
 o={an,ti,kat:kat||tur.replace(/^./,c=>c.toLocaleUpperCase('tr')),b:arF([ti,t.note,kat,(t.tags||[]).join(' '),arPara(t.amount),arTarih(t.date)].join(' ')),m:arF([tur,a?.name,b?.name,pName(t.by),who(t.by),t.inst?'taksit '+t.inst.i+'/'+t.inst.n:'',t.lno?'kredi taksiti':'',t.auto&&!t.man?'otomatik':'',t.rec?'düzenli':'',t.sub?'abonelik':'',t.bill?'fatura':'',t.lt?NF2.format(t.lt)+' lt litre yakıt':'',t.ph?'fiş fotoğraf':''].join(' '))};arO.set(t,o);arM.set(t.id,o);return o}
// arama yazılmadan önce kayıtlar küçük parçalar hâlinde hazırlanır: ilk harfte bekleme olmaz
let arHz=0;function arHazir(){clearTimeout(arHz);arNesil();const L=arHepsi();let i=0;const f=()=>{if(!arAcik())return;const s=performance.now();while(i<L.length&&performance.now()-s<7)arKayit(L[i++]);if(i<L.length)arHz=setTimeout(f,4)};arHz=setTimeout(f,60)}
function arHepsi(){const m=new Map();(arTx||[]).forEach(t=>m.set(t.id,t));if(!arTx||arBek)tum().forEach(t=>m.set(t.id,t));return [...m.values()]}
// eski ayların kayıtları da aransın: arama açıkken bütün kayıtlar canlı izlenir, kapanınca bırakılır
function arYukle(){clearTimeout(arZ);if(arU||!hid)return;arBek=1;arU=onSnapshot(col('tx'),s=>{if(arTx&&metaOnly(s))return;arTx=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>typeof t.amount==='number'&&typeof t.date==='string');arBek=s.metadata?.fromCache&&navigator.onLine?1:0;if(arAcik()){arHazir();arSoon()}},()=>{arBek=2;arU=null;if(arAcik())arSoon()})}
function arBirak(){clearTimeout(arZ);arU&&arU();arU=null;arTx=null;arBek=0;arM.clear()}
const arSoon=()=>{clearTimeout(arRq);arRq=setTimeout(arCiz,90)};

/* ---- arama ---- */
function arBul(T){arNesil();const q=T.join(' '),R=[],say=T.some(x=>/^\d/.test(x));
 const ekle=(id,ad,L,sirala)=>{L=L.map(x=>{x.p=arK(arF(x.t+(x.b?' '+x.b:'')),arF((x.s||'')+' '+(x.k||'')),T,q);return x}).filter(x=>x.p);if(sirala!==0)L.sort((a,b)=>b.p-a.p);if(L.length)R.push({id,ad,L})};
 ekle('sayfa','Sayfalar ve özellikler',AR_S.map(([t,s,i,c,k,g])=>({t,s,k,ik:crI(i,c),go:g})));
 ekle('ayar','Ayarlar',[...(arAy=arAy||arAyar()).map(o=>({...o,ik:'<i class="crI" style="--t:#4a5a70">'+o.ik+'</i>'})),...(house?.catLimits?CATS_OUT.filter(c=>num(house.catLimits[c.id])).map(c=>({t:c.n+' limiti',s:'Ayarlar, Genel, aylık '+fmt(num(house.catLimits[c.id])),k:'kategori limiti',ik:ci(c.id),go:()=>arYer('ayarlar','genel',()=>document.querySelector('#limCats [data-lim="'+CSS.escape(c.id)+'"],#limCats [data-c="'+CSS.escape(c.id)+'"]')?.closest('.row,.limRow,div')||$('limCats'))})):[])]);
 {let A=[],B=[];arHepsi().forEach(t=>{const o=arKayit(t);let p=arK(o.b,'',T,'');if(p)A.push([t,o]);else if(arK(o.b,o.m,T,''))B.push([t,o])});
  if(T.length>1&&say){const F=A.filter(x=>x[1].b.includes(q));if(F.length)A=F}
  const bg=today(),sr=L=>L.sort(([a],[b])=>{const x=a.date>bg,y=b.date>bg;return x!==y?x-y:x?a.date.localeCompare(b.date):b.date.localeCompare(a.date)||(b.at||0)-(a.at||0)}),
  it=([t,o])=>({t:o.ti,s:[o.kat===o.ti?'':o.kat,dTr(t.date),acc(t.acc)?.name,who(t.by)].filter(Boolean).join(' · '),ik:t.sub&&subOf(t)?subCi(subOf(t)):ci(t.kind==='xfer'?(t.tr?'tr':'xfer'):t.kind==='adj'?'adj':t.kind==='goal'?'goal':t.cat),a:t.kind==='in'?'+'+fmt(t.amount):t.kind==='out'?'−'+fmt(t.amount):fmt(t.amount),ac:t.kind==='in'?'in':t.kind==='out'?'out':'',e:t.date>bg?'İleri tarihli':(t.tags||[]).length?'#'+t.tags.join(' #'):'',go:()=>arAc(t)}),
  top=L=>{let i=0,o=0;L.forEach(([t])=>{if(t.date<=bg){if(t.kind==='in')i+=t.amount;if(t.kind==='out')o+=t.amount}});return [o?'gider '+fmt(r2n(o)):'',i?'gelir '+fmt(r2n(i)):''].filter(Boolean).join(', ')};
  if(A.length)R.push({id:'kayit',ad:'Kayıtlar',L:sr(A),it,al:top(A)});if(B.length)R.push({id:'kayit2',ad:A.length?'Hesabı, kişisi ya da türü eşleşen kayıtlar':'Kayıtlar',L:sr(B),it,al:top(B)})}
 ekle('hesap','Hesaplar ve kartlar',accts.map(a=>({t:a.name,s:a.type==='card'?'Kredi kartı, borç '+fmt(a.debt||0):'Nakit / banka',b:arPara(a.type==='card'?a.debt:a.balance),k:'hesap banka para kart',ik:crI(a.type==='card'?'credit-card':'wallet','#27549f'),a:fmt(a.type==='card'?a.limit?a.limit-(a.debt||0):-(a.debt||0):a.balance||0),e:a.type==='card'&&a.limit?'kullanılabilir':'',go:()=>openAccView(a.id)})));
 ekle('fatura','Faturalar',bills.map(b=>({t:b.name,s:'Her ayın '+b.dueDay+'. günü',b:arPara(b.amount),k:'fatura düzenli takip',ik:crI('receipt','#bd4b12'),a:fmt(b.amount||0),e:'tahmini',go:()=>arSatir('faturalar','fa','bill',b.id)})));
 ekle('abon','Abonelikler',subs.map(s=>({t:s.name,s:subWhen(s)+(s.active===false?', duraklatıldı':''),b:arPara(s.amount),k:'abonelik üyelik takip',ik:subCi(s),a:fmt(s.amount||0),e:s.per==='y'?'yılda':'',go:()=>arSatir('faturalar','fa','sub',s.id)})));
 ekle('duzen','Düzenli gelir ve giderler',recurs.map(r=>({t:r.note||catN(r.cat),s:(r.kind==='in'?'Gelir':'Gider')+', her ayın '+r.day+'. günü',b:arPara(r.amount)+' '+catN(r.cat),k:'düzenli her ay tekrar',ik:ci(r.cat),a:(r.kind==='in'?'+':'−')+fmt(r.amount||0),ac:r.kind,go:()=>arYer('faturalar','fa',()=>document.querySelector('#recList [data-recdel="'+CSS.escape(r.id)+'"]')?.closest('.row'))})));
 ekle('hedef','Birikim hedefleri',goals.map(g=>({t:g.name,s:fmt(g.saved||0)+' birikti, hedef '+fmt(g.target||0),b:arPara(g.target)+' '+arPara(g.saved),k:'hedef birikim'+(g.soz?' ikimizin sözü':''),ik:crI('target','#1b7d50'),go:()=>arSatir('hesaplar','bi','goal',g.id)})));
 ekle('kredi','Krediler',loans.map(l=>({t:l.name,s:'Ayda '+fmt(l.amount||0)+', '+l.n+' taksit',b:arPara(l.amount),k:'kredi borç taksit',ik:crI('landmark','#6a35b8'),a:fmt(loanInfo(l).debt||0),e:'kalan',go:()=>arSatir('hesaplar','bo','loan',l.id)})));
 ekle('arac','Araç',[...cars.map(c=>({t:c.name,s:[c.plate,(k=>k?NF0.format(k)+' km':'')(carKm(c,carStats(c.id)))].filter(Boolean).join(', ')||'Araç',b:(c.plate||'')+' '+(c.plate||'').replace(/\s/g,''),k:'araç araba oto muayene '+arTarih(c.muayene)+' sigorta '+arTarih(c.sigorta)+' kasko '+arTarih(c.kasko),ik:carIc(),go:()=>arSatir('faturalar','ar','car',c.id)})),
  ...[...bakimL].sort((a,b)=>b.date.localeCompare(a.date)).map(b=>{const T=TIP[tipOf(b)],v=b.tip==='vergi';return{t:v?'Araç vergisi'+(b.don?', '+vgAd(b.don):''):T.n+((b.items||[]).length?': '+b.items.map(i=>i.n).join(', '):''),s:[dTr(b.date),b.shop,b.km?NF0.format(b.km)+' km':''].filter(Boolean).join(', '),b:[T.n,arTarih(b.date),arPara(b.cost),b.shop,b.note,(b.items||[]).map(i=>i.d).join(' ')].join(' '),k:'araç bakım servis geçmiş',ik:crI(v?'landmark':T.i,v?'#8a5a16':T.c),a:b.cost?fmt(b.cost):'',go:()=>arSatir('faturalar','ar','bakim',b.id,b.car)}})]);
 ekle('taah','Taahhütler',thL.map(x=>({t:x.name,s:x.kapat?'Arşivde':(x.until<today()?'Bitti: ':'Bitiş: ')+dTr(x.until),b:arPara(x.amount)+' '+arTarih(x.start)+' '+arTarih(x.until)+' '+(x.firma||''),k:'taahhut sozlesme '+thT(x)[0]+' '+(x.note||''),ik:crI(thT(x)[1],thT(x)[2]),a:thFy(x),go:()=>arSatir('faturalar','ta','taah',x.id)})));
 ekle('garanti','Garantiler',warr.map(w=>({t:w.name,s:(w.until<today()?'Garanti bitti: ':'Garanti sonu: ')+dTr(w.until),b:arPara(w.price)+' '+arTarih(w.buy)+' '+arTarih(w.until),k:'garanti belge fiş',ik:crI('shield-check','#0d7770'),a:w.price?fmt(w.price):'',go:()=>arSatir('faturalar','ga','warr',w.id)})));
 ekle('liste','Alışveriş listesi',shop.map(x=>({t:x.name,s:x.done?'Sepette':'Listede, '+who(x.by)+' ekledi',k:'alışveriş liste ürün market',ik:urunT(x.name),go:()=>arYer('liste','li',()=>document.querySelector('[data-shchk="'+CSS.escape(x.id)+'"]'))})));
 ekle('bekle','Bekleme odası',bekL.map(x=>({t:x.name,s:({bekle:'Bekliyor, '+dTr(x.until)+' sorulacak',vaz:'Vazgeçildi',al:'Alındı'})[x.st]||'',b:arPara(x.amount),k:'bekleme odası istek '+who(x.by),ik:crI('hourglass','#7a5bb0'),a:fmt(x.amount||0),go:()=>arSatir('liste','be','bekle',x.id)})));
 ekle('yorum','Yorumlar',[...yorL].sort((a,b)=>(b.at||0)-(a.at||0)).map(y=>({t:y.m,s:who(y.by)+', '+(y.ti||'Kayıt')+(y.a?' '+fmt(y.a):'')+', '+dTr(dayKey(y.at||Date.now())),k:'yorum',ik:crI('message-circle','#2d62a8'),go:()=>{const t=arTxBul(y.tx);t?arAc(t):toast('Yorumun kaydı silinmiş')}})),0);
 ekle('degdi','İyi ki mi, keşke mi?',dgL.filter(d=>d.ti&&!d.sl).map(d=>({t:d.ti,s:Object.entries(d.a||{}).map(([u,v])=>who(u)+': '+(DG_N[v?.v]||'')).join(', ')||'Cevap bekliyor',b:arPara(d.amount),k:'iyi ki keşke değdi',ik:crI('scale','#a8487f'),a:fmt(d.amount||0),go:()=>openDg()})));
 ekle('kapsul','Zaman kapsülleri',kapL.map(k=>{const ac=k.open<=today();return{t:'Zaman kapsülü',s:ac?dTr(k.open)+' günü açıldı':dTr(k.open)+' gününe kadar mühürlü',b:arTarih(k.open),k:'kapsül mühür '+(ac?Object.values(k.n||{}).map(n=>n?.m||'').join(' '):''),ik:crI(ac?'mail-open':'mail','#5b4bb5'),go:()=>openKap()}}));
 ekle('etiket','Etiketler',allTags().map(t=>({t:'#'+t,b:t,s:'Bütün zamanların toplamı',k:'etiket',ik:crI('tag','#0d7770'),go:()=>openTag(t)})));
 ekle('kat','Kategoriler',ALLCATS.map(c=>({t:c.n,s:(c.kind==='in'?'Gelir':'Gider')+' kategorisi'+(c.hidden?', gizli':''),k:'kategori',ik:ci(c.id),go:()=>c.hidden?arYer('ayarlar','kat','#katList'):arKat(c)})));
 ekle('uye','Aile üyeleri',(house?.members||[]).map(u=>({t:pName(u),s:'Aile üyesi',k:'üye kişi eş aile',ik:avHtml(u),go:()=>arYer('ayarlar','uye','#members')})));
 {const L=logs.filter(l=>{const o=lgOku(l);l._f===undefined&&Object.defineProperty(l,'_f',{value:arF(o.s+' '+arTarih(dayKey(l.at)))});return T.every(x=>arP(l._f,x))});if(L.length)R.push({id:'log',ad:'İşlem kaydı',L,al:logTum?'':'son '+logs.length+' işlem içinde',it:l=>{const o=lgOku(l);return{t:o.ti,s:[(LG_A[l.act]||LG_A.add)[0],o.al].filter(Boolean).join(' · '),e:dTr(dayKey(l.at))+', '+hm(l.at)+', '+who(l.by),ik:lgIk(l,o),a:lgTutar(l),ac:l.act!=='del'&&(l.kind==='in'||l.kind==='out')?l.kind:'',go:()=>arLog(l.id)}}})}
 return R}
const arTxBul=id=>findTx(id)||(arTx||[]).find(t=>t.id===id);
async function arAc(t){if(!arTx&&!canliAy(t.month)&&navigator.onLine)try{const s=await getDoc(doc(col('tx'),t.id));if(!s.exists()){toast('Bu kayıt silinmiş');return}t={id:t.id,...s.data()}}catch(e){}openDt(arTxBul(t.id)||t)}
function arKat(c){arYer('hareketler','tx',()=>{filter=c.kind==='in'?'in':c.id;renderNow();setTimeout(()=>document.querySelector('#filt .on')?.scrollIntoView({inline:'center',block:'nearest'}),60);return null})}
// yazım yanlışı: en yakın sözcük önerilir
function arYakin(t){if(t.length<4||/\d/.test(t))return '';const W=new Set(),ek=s=>String(s||'').split(/[\s,.:;()\/?!'’]+/).forEach(w=>w.length>3&&W.add(w));AR_S.forEach(x=>{ek(x[0])});arAy?.forEach(o=>ek(o.t));ALLCATS.forEach(c=>ek(c.n));[...accts,...bills,...subs,...goals,...loans,...cars,...warr,...thL,...bekL,...shop].forEach(x=>ek(x.name));arHepsi().forEach(x=>ek(x.note));
 const uz=(a,b,mx)=>{if(Math.abs(a.length-b.length)>mx)return 9;let p=[...Array(b.length+1).keys()],pp=null;for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1)}pp=p;p=c}return p[b.length]};
 const mx=t.length>6?2:1;let en=mx+1,o='';W.forEach(w=>{const f=arF(w);for(const y of f.length>t.length+1?[f,f.slice(0,t.length)]:[f]){const d=uz(t,y,mx)+(y===f?0:.5);if(d<en){en=d;o=w}}});return o}

/* ---- ekran ---- */
const arSonO=()=>{let v=[];try{v=JSON.parse(lsA('arSon')||'[]')}catch(e){}return Array.isArray(v)?v.filter(x=>typeof x==='string').slice(0,6):[]};
function arHatir(){const v=$('arIn').value.trim();if(v.length<2||!arS.length)return;const f=arF(v);lsA('arSon',JSON.stringify([v.slice(0,40),...arSonO().filter(x=>arF(x)!==f)].slice(0,6)))}
const arSat=(x,T)=>{const i=arL.push(x)-1;return '<button type="button" class="arR" data-ar="'+i+'">'+x.ik+'<span class="mid"><b>'+arIs(x.t,T)+'</b>'+(x.s?'<small>'+arIs(x.s,T)+'</small>':'')+(x.e&&!x.a?'<small>'+arIs(x.e,T)+'</small>':'')+'</span>'+(x.a?'<span class="arA '+(x.ac||'')+'">'+esc(x.a)+(x.e?'<small>'+arIs(x.e,T)+'</small>':'')+'</span>':gi('chevron-right'))+'</button>'};
function arCiz(){if(!arAcik()||!house||!me)return;const v=$('arIn').value,T0=arSoz(v);$('arSil').hidden=!v;arL=[];const Q=T0.join(' ');if(Q!==arQ){arQ=Q;arG='';arN=40;$('arGov').parentElement.scrollTop=0}
 if(!T0.length){arS=[];H('arCip','');$('arCip').hidden=true;const S=arSonO(),B=['Hareketler','Raporlar','Faturalar','Abonelikler','Araç','Birikim hedefleri','Bekleme odası','Ayarlar'];
  H('arGov',(S.length?'<div class="arB"><b>Son aramalar</b><button type="button" class="link" id="arTem">Temizle</button></div><div class="arC">'+S.map(s=>'<button type="button" class="chip" data-aro="'+esc(s)+'">'+gi('history')+'<span>'+esc(s)+'</span></button>').join('')+'</div>':'')+
   '<div class="arB"><b>Neler arayabilirsiniz?</b></div><p class="note arNo">Bir sözcük, kişi, tutar ya da tarih yazın. Sayfalar, ayarlar, özellikler ve bütün aylardaki kayıtlar birlikte aranır.</p><div class="arC">'+['Market','Fatura',mLabel(today().slice(0,7)),'Yazı boyutu','Kredi kartı','Vergi'].map(s=>'<button type="button" class="chip" data-aro="'+esc(s)+'">'+gi('search')+'<span>'+esc(s)+'</span></button>').join('')+'</div>'+
   '<div class="arB"><b>Sayfalar</b></div><div class="card arK">'+B.map(n=>AR_S.find(x=>x[0]===n)).map(([t,s,i,c,k,g])=>arSat({t,s,ik:crI(i,c),go:g},[])).join('')+'</div>');return}
 let T=T0,R=arBul(T),es='';if(!R.length){const E=T0.map(arEk);if(E.join()!==T0.join()){R=arBul(E);T=E}}arS=R;
 if(!R.length){const o=T0.map(t=>arYakin(t)||t),d=o.join(' ');es=arF(d)!==T0.join(' ')?'<button type="button" class="go alt" data-aro="'+esc(d)+'">Bunu mu aradınız: '+esc(d)+'</button>':'';
  $('arCip').hidden=true;H('arGov','<div class="arY">'+gi('search')+'<b>Sonuç bulunamadı</b><p class="note">'+(arBek===1?'Eski aylar hâlâ taranıyor, birazdan görünebilir.':'“'+esc(v.trim().slice(0,40))+'” ile eşleşen sayfa, ayar ya da kayıt yok.')+'</p>'+es+'</div>');return}
 if(arG&&!R.some(g=>g.id===arG))arG='';
 const N=R.reduce((a,g)=>a+g.L.length,0);$('arCip').hidden=R.length<2;H('arCip','<button type="button" class="chip'+(arG?'':' on')+'" data-arg="">Tümü <em>'+NF0.format(N)+'</em></button>'+R.map(g=>'<button type="button" class="chip'+(arG===g.id?' on':'')+'" data-arg="'+g.id+'">'+(g.id==='kayit2'?'Diğer kayıtlar':esc(g.ad))+' <em>'+NF0.format(g.L.length)+'</em></button>').join(''));
 H('arGov',R.filter(g=>!arG||g.id===arG).map(g=>{const n=arG?arN:R.length===1?20:5,L=g.L.slice(0,n).map(x=>g.it?g.it(x):x);return '<div class="arB"><b>'+esc(g.ad)+'</b><small>'+NF0.format(g.L.length)+' sonuç'+(g.al?', '+esc(g.al):'')+'</small></div><div class="card arK">'+L.map(x=>arSat(x,T)).join('')+(g.L.length>n?'<button type="button" class="arD" '+(arG?'data-armore="1">Daha fazla göster ('+NF0.format(g.L.length-n)+')':'data-arg="'+g.id+'">Tümünü göster ('+NF0.format(g.L.length)+')')+'</button>':'')+'</div>'}).join('')+
  (arBek===1?'<p class="note arNo">Eski aylar da taranıyor…</p>':arBek===2||!navigator.onLine?'<p class="note arNo">Bağlantı yok; bu cihazda duran kayıtlar arandı.</p>':''))}
function arAc0(q){if(!house||!me)return;arAy=null;openSheet('arSheet');if(typeof q==='string')$('arIn').value=q;const i=$('arIn');i.focus({preventScroll:true});if(i.value)i.select();arCiz();arYukle();if(cars.length)carLoad()}
$('arBtn').onclick=()=>arAc0();
$('arIn').addEventListener('input',arSoon);$('arForm').onsubmit=e=>{e.preventDefault();arCiz();arHatir();$('arIn').blur()};
$('arSil').onclick=()=>{$('arIn').value='';arCiz();$('arIn').focus()};
$('arSheet').addEventListener('click',e=>{const r=e.target.closest('[data-ar]'),o=e.target.closest('[data-aro]'),g=e.target.closest('[data-arg]');
 if(r){const x=arL[+r.dataset.ar];if(!x)return;e.stopPropagation();arHatir();$('arIn').blur();x.go();return}
 if(o){$('arIn').value=o.dataset.aro;arCiz();arHatir();return}
 if(g){arG=g.dataset.arg;arN=40;arCiz();$('arGov').parentElement.scrollTop=0;$('arCip').querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'});return}
 if(e.target.closest('[data-armore]')){arN+=60;arCiz();return}
 if(e.target.closest('#arTem')){lsA('arSon',null);arCiz()}});
// sonuçları kaydırırken klavye kapansın, liste görünsün
$('arGov').parentElement.addEventListener('touchmove',()=>{if(document.activeElement===$('arIn'))$('arIn').blur()},{passive:true});
new MutationObserver(()=>{if(arAcik())clearTimeout(arZ);else if(arU||arTx){clearTimeout(arZ);arZ=setTimeout(arBirak,12e4)}}).observe($('arSheet'),{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(arU)arBirak()}else if(arAcik()){arYukle();arSoon()}});
/* ---------- sürüm ve güncelleme ----------
   SURUM, sw.js içindeki SURUM ile aynı olmalı. Her güncellemede ikisi birlikte artar ve YENILIK'e kısa not eklenir. */
$('verInfo').textContent='Sürüm '+SURUM;
function showNew(){if(document.querySelector('.gate.on')||document.querySelector('.sheetBg.on'))return;
 const buyuk=/^1\.0\./.test(eskiS);$('newT').innerHTML=buyuk?'Büyük Güncelleme,<br>Yeni Özellikler':'Yenilikler · Sürüm '+SURUM;H('newBody',(buyuk?[...YENILIK['1.1.0'],'# Son eklenenler',...YENILIK[SURUM]]:YENILIK[SURUM]||[]).map(x=>x.startsWith('# ')?'<li class="nH">'+esc(x.slice(2))+'</li>':'<li>'+esc(x)+'</li>').join(''));openSheet('newSheet')}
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
const pgOn={oz:'ge',he:'he',li:'li'};
function pgSet(p,k){pgOn[p]=k;document.querySelectorAll('[data-pgs="'+p+'"] button').forEach(b=>b.classList.toggle('on',b.dataset.pg===p+':'+k));document.querySelectorAll('[id^="pg-'+p+'-"]').forEach(d=>d.hidden=d.id!=='pg-'+p+'-'+k)}
const pgReset=()=>{pgSet('oz','ge');pgSet('he','he');pgSet('li','li');evMode='fa'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;const[p,k]=b.dataset.pg.split(':');if(pgOn[p]===k)return;pgSet(p,k);if(house&&me)renderNow();scrollTo(0,0)});

// ---- Aile Defteri Adı: Ayarlar › Genel; boşsa üyelerin adları
function aileOto(){const n=(house?.members||[]).map(id=>first(pName(id))).filter(Boolean);return n.length>1?n.slice(0,-1).join(', ')+' & '+n[n.length-1]:n[0]||''}
function aileAd(){return house?.adi||aileOto()}

// ---- üst çubuk yapışınca düz renk olur (sayfanın en üstündeyken saydam)
addEventListener('scroll',(()=>{let q=0;const b=document.querySelector('.bar'),f=()=>{q=0;document.documentElement.classList.toggle('ustte',scrollY>4&&b.getBoundingClientRect().top<=(parseFloat(getComputedStyle(b).top)||0)+.5)};return()=>{if(!q)q=requestAnimationFrame(f)}})(),{passive:true});
