# DisTeknik

DentFlow, diş teknisyeni için iş ve patron ödemesi takibi yapar. Standart ücret diş başına 3 ₼. Özel fiyatlı bir işte toplam tutar girilebilir. Ödemeler en eski işten başlar. Aynı tarihte önce girilen iş önceliklidir.

## Vercel

1. Repoyu Vercel’e aktarın. Kök dizini değiştirmeyin. Proje ayarları `vercel.json` içinde bulunur.
2. Production ortamına aşağıdaki dört değişkeni ekleyip dağıtımı başlatın. Gerçek değerler bu repoda tutulmaz.
3. İlk erişimde uygulama adresinin sonuna `/#access=<DENTFLOW_ACCESS_KEY değeri>` ekleyin veya açılış ekranına erişim anahtarını yapıştırın. Anahtar tarayıcı adresinden kaldırılır. Aynı cihazda oturum 30 gün sürer. Ayarlardan çıkış yapılabilir.

| Değişken | Kullanım |
| --- | --- |
| FIREBASE_PROJECT_ID | Firebase proje kimliği |
| FIREBASE_API_KEY | Firebase Web API anahtarı |
| DENTFLOW_DATA_KEY | Mevcut şifreli defterin 64 haneli onaltılık anahtarı. Değiştirilirse defter açılamaz. |
| DENTFLOW_ACCESS_KEY | Özel bağlantı için bağımsız, rastgele 64 haneli onaltılık anahtar |

Özel bağlantıyı alan kişi defteri okuyup değiştirebilir. Erişimi iptal etmek için yalnızca `DENTFLOW_ACCESS_KEY` değerini yenileyip tekrar dağıtın. Önceki dağıtımların ve yerel kopyaların erişimini ayrıca yönetin. Gerçek değişkenleri önizleme dağıtımlarına veya istemci paketine eklemeyin. İndirilen JSON yedekleri şifresizdir.

## Yerel geliştirme

Node.js 24 ile `npm ci`, `npm test` ve `npm run build` çalıştırın. Uygulama için `.env.example` dosyasının biçiminde bir `.env.local` hazırlayarak `npm run dev` çalıştırın. Adres `http://127.0.0.1:4173`. Canlı ayarlarla kaydetmek gerçek defteri değiştirir. Otomatik testler sahte verilerle çalışır.

## Veri modeli

Bu sürüm mevcut şifreli Firestore defterine bağlanır. Yeni bir veritabanı kurmaz. `firestore.rules` mevcut defterin adres özetine bağlıdır. Web uygulamasında sunucu, defteri doğrulayıp çözer ve değişiklikleri sürüm kontrolüyle kaydeder. Eski bir sürümden kayıt yapmak çakışma hatası verir. İnternet bağlantısı gereklidir.

Günü bilinmeyen işlerin yalnızca ayı saklanır. Tarihsiz ödemeler tüm zamanlar toplamına girer. Şifreli defter tek belgede saklanır. Sınırlar sıkıştırılıp kodlanmış yük için 980.000 karakter ve 131.072 sürümdür. Sınıra yaklaşmadan verileri yedekleyip yeni depolamaya taşıyın.
