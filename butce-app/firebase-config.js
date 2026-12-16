// Firebase konsolundan (Proje ayarları → Genel → Web uygulamanız → SDK yapılandırması)
// kopyaladığınız değerleri aşağıya yapıştırın. Bu değerler gizli değildir;
// verileri firestore.rules dosyasındaki güvenlik kuralları korur.
window.FIREBASE_CONFIG = {
  apiKey: "BURAYA_API_KEY",
  authDomain: "PROJE-ID.firebaseapp.com",
  projectId: "PROJE-ID",
  storageBucket: "PROJE-ID.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000"
};

// Hesap açabilecek e-postalar (yalnızca siz ikiniz). Boş [] bırakılırsa herkes hesap açabilir.
// Aynı listeyi firestore.rules dosyasındaki izinliler() içine de yazın: asıl koruma oradadır.
window.IZINLI_EPOSTALAR = [
  // "hakan@ornek.com",
  // "zeynep@ornek.com"
];
