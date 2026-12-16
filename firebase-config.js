// Firebase konsolundan (Proje ayarları → Genel → Web uygulamanız → SDK yapılandırması)
// kopyaladığınız değerler. Bu değerler gizli değildir; verileri firestore.rules dosyasındaki güvenlik kuralları korur.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBnrL0pv0W1CXpZPMXKz7mAhy6K7HxBfaM",
  authDomain: "aile-butce-c3a94.firebaseapp.com",
  projectId: "aile-butce-c3a94",
  storageBucket: "aile-butce-c3a94.firebasestorage.app",
  messagingSenderId: "523223168499",
  appId: "1:523223168499:web:7119e0f9685a7b223fce86"
};

// Hesap açabilecek e-postalar (yalnızca siz ikiniz). firestore.rules içindeki izinliler() ile aynı olmalı: asıl koruma oradadır.
window.IZINLI_EPOSTALAR = [
  "hakancanalsaat@gmail.com",
  "karazeynep0930@gmail.com"
];
