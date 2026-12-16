# DisTeknik

DentFlow, diş teknisyeni için iş ve patron ödemesi takibi yapar. Standart ücret diş başına 3 ₼. Özel fiyatlı bir işte toplam tutar girilebilir. Ödemeler en eski işten başlar. Aynı tarihte önce girilen iş önceliklidir.

## Vercel

1. Repoyu Vercel’e aktarın. Kök dizini değiştirmeyin. Proje ayarları `vercel.json` içinde bulunur.
2. Production ortamına aşağıdaki üç değişkeni ekleyip dağıtımı başlatın. Gerçek değerler bu repoda tutulmaz.
3. Uygulama adresini açıp yönetici e-postası ve şifresiyle oturum açın. Oturum 30 gün sürer. Ayarlardan çıkış yapılabilir.

| Değişken | Kullanım |
| --- | --- |
| FIREBASE_PROJECT_ID | Firebase proje kimliği |
| FIREBASE_API_KEY | Firebase Web API anahtarı |
| DENTFLOW_DATA_KEY | Mevcut şifreli defterin 64 haneli onaltılık anahtarı. Değiştirilirse defter açılamaz. |

Giriş sunucuda doğrulanır. Tek yönetici için tuz ve anahtarlı scrypt doğrulama değeri `server/verifier.js` içindedir. Yönetici bilgilerini değiştirirken `server/admin.js` içindeki `makeVerifier` ile mevcut veri anahtarını, yeni e-postayı ve şifreyi kullanarak doğrulama değerini yeniden üretin. Ham şifreyi ve veri anahtarını repoya koymayın.

Eski bağlantı anahtarı artık kullanılmıyor. Önceki dağıtımların ve yerel kopyaların erişimini ayrıca yönetin. Gerçek değişkenleri önizleme dağıtımlarına veya istemci paketine eklemeyin. İndirilen JSON yedekleri şifresizdir.

## Yerel geliştirme

Node.js 24 ile `npm ci`, `npm test` ve `npm run build` çalıştırın. Uygulama için `.env.example` dosyasının biçiminde bir `.env.local` hazırlayarak `npm run dev` çalıştırın. Adres `http://127.0.0.1:4173`. Canlı ayarlarla kaydetmek gerçek defteri değiştirir. Otomatik testler sahte verilerle çalışır.

## Veri modeli

Bu sürüm mevcut şifreli Firestore defterine bağlanır. Yeni bir veritabanı kurmaz. `firestore.rules` mevcut defterin adres özetine bağlıdır. Web uygulamasında sunucu, defteri doğrulayıp çözer ve değişiklikleri sürüm kontrolüyle kaydeder. Eski bir sürümden kayıt yapmak çakışma hatası verir. İnternet bağlantısı gereklidir.

Günü bilinmeyen işlerin yalnızca ayı saklanır. Tarihsiz ödemeler tüm zamanlar toplamına girer. Şifreli defter tek belgede saklanır. Sınırlar sıkıştırılıp kodlanmış yük için 980.000 karakter ve 131.072 sürümdür. Sınıra yaklaşmadan verileri yedekleyip yeni depolamaya taşıyın.
