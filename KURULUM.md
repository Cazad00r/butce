# Aile bütçe defteri: kurulum rehberi

Uygulama tamamen ücretsiz iki hizmetle çalışır ve Claude'a bağlı değildir:

- **Firebase (Google)**: giriş sistemi (her kişiye ayrı e-posta ve şifre) ve ortak veritabanı. Ücretsiz "Spark" planı yeterlidir: günde 50.000 okuma, 20.000 yazma. Bir ailenin kullanımı bunun çok altında kalır. Kredi kartı istenmez.
- **GitHub Pages**: uygulama dosyalarının yayınlandığı ücretsiz adres (örneğin `https://kullaniciadi.github.io/butce/`).

Toplam süre yaklaşık 15 dakika.

## 1. Firebase projesini açın

1. https://console.firebase.google.com adresine Google hesabınızla girin.
2. **Proje oluştur** → ad: `aile-butce` → Google Analytics'i kapatabilirsiniz → **Oluştur**.

## 2. E-posta ile girişi açın

1. Sol menü → **Build (Derleme) → Authentication** → **Başlayın**.
2. **Sign-in method** sekmesi → **E-posta/Şifre** → **Etkinleştir** → Kaydet.

## 3. Veritabanını oluşturun

1. Sol menü → **Build → Firestore Database** → **Veritabanı oluştur**.
2. Konum: **eur3 (Europe)** ya da `europe-west1` → **Üretim modunda başlat**.
3. Yapıştırmadan önce **firestore.rules** dosyasında `izinliler()` bölümünü bulun ve ikinizin e-postasını küçük harfle yazın:
   ```
   function izinliler() {
     return ["hakan@ornek.com", "zeynep@ornek.com"];
   }
   ```
   Böylece bu iki adres dışında kimse uygulamayı kullanamaz; başka biri hesap açsa bile hiçbir veriye erişemez.
4. **Kurallar (Rules)** sekmesine geçin, oradaki metni tamamen silin, **firestore.rules** dosyasının içeriğini yapıştırın → **Yayınla**.
   Bu kurallar sayesinde verileri yalnızca sizin defterinize üye olan kişiler görebilir.

## 4. Web uygulaması ayarlarını alın

1. Proje ana sayfası → **</>** (Web) simgesi → takma ad: `butce` → **Uygulamayı kaydet** (Hosting kutusunu işaretlemeyin).
2. Ekranda çıkan `firebaseConfig = { ... }` içindeki değerleri kopyalayın.
3. Bu klasördeki **firebase-config.js** dosyasını açın ve `BURAYA_API_KEY`, `PROJE-ID` gibi yer tutucuları bu değerlerle değiştirin.
4. Aynı dosyanın altındaki `IZINLI_EPOSTALAR` listesine de aynı iki e-postayı yazın (baştaki `//` işaretlerini silerek):
   ```
   window.IZINLI_EPOSTALAR = [
     "hakan@ornek.com",
     "zeynep@ornek.com"
   ];
   ```
   Bu liste, kayıtlı olmayan biri hesap açmaya çalışınca uygulamanın "Bu e-posta bu aile defterine kayıtlı değil" demesini sağlar. Asıl koruma 3. adımdaki kurallardadır; iki liste aynı olmalı.

## 5. Uygulamayı ücretsiz yayınlayın (GitHub Pages)

1. https://github.com/new → depo adı: `butce` → **Public** → **Create repository**.
2. **uploading an existing file** bağlantısına tıklayın ve bu klasördeki dosyaların hepsini (icons klasörü dahil, KURULUM.md hariç tutabilirsiniz) sürükleyip bırakın → **Commit changes**.
3. Depoda **Settings → Pages** → Source: **Deploy from a branch**, Branch: **main / (root)** → **Save**.
4. Bir iki dakika sonra adresiniz görünür: `https://KULLANICIADI.github.io/butce/`.

> Not: Firebase ayarları (apiKey vb.) gizli bilgi değildir, herkese açık depoda durabilir. Verilerinizi 3. adımdaki kurallar korur.

## 6. Firebase'e bu adresi tanıtın

Firebase → **Authentication → Settings → Authorized domains (Yetkili alanlar)** → **Alan ekle** → `KULLANICIADI.github.io`.

## 7. iPhone'a kurun

1. iPhone'da **Safari** ile adresinizi açın.
2. Safari'de **Paylaş → Ana Ekrana Ekle**. Uygulama ana ekranda kendi simgesiyle, tam ekran açılır.
3. Uygulamayı **ana ekrandaki simgeden** açın (Safari'den değil: iPhone, ana ekran uygulamasının oturumunu Safari'den ayrı tutar).
4. **Hesap oluştur** → adınız, e-postanız, şifreniz. iPhone şifreyi kaydetmeyi önerirse kabul edin.
5. **Yeni defter aç**.

Bir kez giriş yaptıktan sonra uygulama sizi hatırlar: uygulamayı silmedikçe ya da **Ayarlar → Çıkış yap** demedikçe tekrar giriş sorulmaz. İnternet yokken açtığınızda da giriş sormadan kayıtlı verilerle açılır. Şifrenizi başka bir cihazda değiştirirseniz bir kez yeniden giriş istenir.

## 8. Eşinizi ekleyin

1. Uygulamada **Ayarlar → Üyeler → Eşinizi davet edin → Davet bağlantısını kopyala** ve bağlantıyı eşinize WhatsApp vb. ile gönderin.
2. Eşiniz bağlantıyı Safari'de açar, kendi hesabını oluşturur ve **Deftere katıl**'a dokunur (kod otomatik dolar).
3. Eşiniz de 7. adımdaki gibi ana ekrana ekler.

Artık ikiniz aynı anda kayıt girebilirsiniz; biri bir harcama eklediğinde diğerinin ekranında birkaç saniye içinde görünür. Her kayıtta kimin girdiği yazar.

## 9. İlk ayarlar (5 dakika)

1. **Hesaplar**: Kredi kartınıza limit, güncel borç, **hesap kesim günü** ve **son ödeme günü** girin; Nakit / Maaş hesabına güncel bakiyeyi yazın. Borç ve taksit planı bu bilgilerle çalışır.
2. **Ayarlar → Genel**: Aylık gider limitini ve isterseniz kategori limitlerini girin. Ay sonu tahmini bu limitlerle karşılaştırılır.
3. **Faturalar**: Düzenli faturaları (elektrik, su, doğalgaz…) ve **Abonelikler**'i (Netflix, Spotify, iCloud…) ekleyin. Abonelikler günü gelince seçtiğiniz hesaptan kendiliğinden ödenir.
4. **Ayarlar → Profil → Simgede rozet göster**: Açıp bildirim iznini verin; yaklaşan ya da geciken ödeme sayısı uygulama simgesinde görünür. (Her telefonda ayrı açılır.)
5. **Ayarlar → Genel → Yedekle**: İlk yedeği alın, **Dosyalar'a Kaydet → iCloud Drive** seçin. 30 gün geçince uygulama hatırlatır.

## Fatura hatırlatmaları

**Faturalar → Hatırlatıcıları iPhone takvimine ekle** düğmesi bir takvim dosyası indirir. Açtığınızda faturalar iPhone Takvim'ine aylık tekrarlayan etkinlik olarak eklenir ve son ödeme gününden 2 gün önce ve aynı gün sabah 9'da bildirim gelir. Yeni fatura eklediğinizde bu adımı tekrarlayın.

## Güncelleme

Telefonlara tek tek bir şey yapmanız gerekmez; uygulama kendini günceller.

**Yeni sürümü yayınlamak (bilgisayardan, 2 dakika):**
1. Size verilen güncel `butce-app` klasöründe değişen dosyaları bulun. Her sürümde en az `sw.js` ve `app.js` değişir.
2. GitHub'da deponuzu açın → **Add file → Upload files** → dosyaları sürükleyip bırakın → **Commit changes**.
3. **firebase-config.js** dosyanızı yüklemeyin; o sizin ayarlarınızı (Firebase bilgileri ve izinli e-postalar) taşır. Yanlışlıkla üzerine yazarsanız eski değerleri geri yazın.
4. **firestore.rules** değiştiyse, içindeki `izinliler()` listesine e-postalarınızı yeniden yazıp Firebase konsolunda **Kurallar → Yayınla** yapın.
5. GitHub Pages'in yeni sürümü yayınlaması 1–2 dakika sürer.

**Telefonlarda ne olur?**
- Uygulama her açıldığında, ekrana her geri dönüldüğünde ve açık kaldıkça yarım saatte bir yeni sürüm var mı diye bakar (internet gerekir).
- Yeni sürüm açılış ekranı sırasında bulunursa uygulama doğrudan yeni sürümle açılır.
- Kullanırken bulunursa üstte **"✨ Yeni sürüm hazır · Güncelle"** çıkar. Basmazsanız, uygulamadan çıktığınızda kendiliğinden güncellenir. Açık bir formunuz varsa yarıda kesilmez.
- Güncellemeden sonra bir kez **Yenilikler** kartı görünür.
- **Ayarlar → Profil**'de sürüm numarasını görebilir, **Güncellemeleri denetle**'ye basabilirsiniz.
- Verileriniz Firebase'de durduğu için güncelleme hiçbir kaydı silmez. Bir telefon geç güncellense de iki sürüm aynı defterle çalışır.

**Zorunlu güncelleme (nadiren gerekir):** Firebase konsolu → Firestore → `households` → defteriniz → `minSurum` alanı ekleyin (metin, ör. `1.2.0`). Bu sürümden eski uygulamalar "Güncelleme gerekli" ekranı gösterir ve tek dokunuşla güncellenir.
