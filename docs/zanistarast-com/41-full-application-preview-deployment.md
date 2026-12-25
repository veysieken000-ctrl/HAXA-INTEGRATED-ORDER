# 41 — Zanistarast.com tam uygulama önizlemesi ve adres sicili

**2026-12-25 · Doğrulanmış tam uygulama özel önizlemesi · Production etkin değil**

Asıl `.com` uygulaması: **[Zanistarast.com](https://zanistarast-com.fairladle4096.chatgpt.site)**. Uygulama içindeki **[H01 inceleme yolu](https://zanistarast-com.fairladle4096.chatgpt.site/#/review/H01-motion-visual-v01)** aynı tam uygulamanın parçasıdır. Platform dağıtımı SUCCEEDED sonucu ve HTTPS adresiyle doğrulandı; erişim yalnız sahibine aittir. Kalıcı adres kaydı [deployment-registry.json](../../zanistarast-com/deployment-registry.json) dosyasıdır.

## Adreslerin görevi

| Kayıt | Görev ve durum |
|---|---|
| Tam uygulama önizlemesi | Mevcut `zanistarast-com/` kaynağının Home / Discover / Search / Library ve ku/en/de/tr arayüzleriyle sunulduğu asıl uygulama. |
| `#/review/H01-motion-visual-v01` | Uygulama içindeki H01 incelemesi; genel katalog kabulü değildir. |
| Planlanan `https://zanistarast.com` | Kullanıcı satın almadığını ve alımı sonraya bıraktığını doğruladı. Bekleyen eşleme kaldırıldı (`DEFERRED_NOT_PURCHASED`); geçerli çalışma adresi platform önizlemesidir. |
| GitHub Pages araştırma sitesi | Kamu araştırma/kaynak katmanı; asıl uygulamanın giriş adresi olarak verilmez. |
| Önceki bağımsız H01 oynatıcısı | Eski, ayrı deneme; tam uygulamanın yerine gösterilmez. |

## Kaynak ve doğrulama

Kaynak tabanı `55392894992750d485fa5cae5039a5de7976bef5`; uygulama kökü `zanistarast-com/` dizinidir. Uygulama/sunum adı Zanistarast.com; kaynak tarayıcı başlığı “Zanistarast — Gör · Hisset · Anla · Derinleş”tir. Paket 48 uygulama çalışma dosyası ve 5 H01 varlığı içerir. Tam uygulama kabuğu ve import bağı doğrulandı.

Mevcut `.com`/API temel testleri PASS; entegrasyon sonrası uygulama ve H01 controller durum/temizleme/kapı testleri PASS. Özel pakette H01 inceleme izni ve ana sayfa bağlantısı doğrulandı. Kamu kaynak yapılandırmasında inceleme bayrağı false kalır; özel staging paketinde true olması kimlik doğrulama yerine geçmez. Erişimi barındırma katmanı sınırlar. Gerçek tarayıcı/cihaz incelemesi `UNVERIFIED_ENVIRONMENT` olarak açık kalır.

## Korunan çalışma sınırı

Ortam staging, API tabanı null, production ve production-content etkinliği false kalır. Üretim alan adı, API ve PWA doğrulamaları açılmaz. `production-operations.md` ve API'nin üretim hazırlık kayıtları değiştirilmedi. Seçili Render çalışma alanında salt okunur envanter alındı: 5 servis listelendi, 2 statik servis yapılandırması incelendi. Bu incelemede `feat/zanistarast-com` dalı ve `zanistarast-com` köküyle eşleşen yayın bulunmadı (`INSPECTED_NO_MATCHING_COM_DEPLOYMENT`). Mevcut `https://zanistarast-ai-native-model.onrender.com` yayını aynı deponun `main` dalını ve depo kökünü kullanır; asıl `.com` uygulamasının adresi değildir. Diğer statik servis farklı depo/kök kullanır. Bu sonuç yalnız seçili çalışma alanının bu tarihteki okuma kapsamıdır; hiçbir servis değiştirilmedi.

Özel Site proje kimlikleri, kişi/Library kimlikleri ve kimlik bilgileri kaydedilmez. Kullanıcının istediği doğrulanmış uygulama adresi, sonraki oturumların doğru giriş bağlantısını verebilmesi için bu sicilde tutulur. H01 kaynak/metin/senaryo ve medya inceleme durumları kendi kayıtlarında korunur.

## 2026-12-25 — İlk alan adı bağlama girişimi (sonraki kararla ertelendi)

Kullanıcı `zanistarast.com` alan adını bu siteye bağlamayı ve Chrome’dan H01 izlemeyi açıkça istedi. Barındırma tarafında hostname eklendi; sağlayıcı durumu `pending`, TLS `pending_validation`. DNS kayıtları henüz uygulanmadı. Mevcut platform adresi ve OWNER_ONLY erişim korunuyor; yeni alan adında oynatım doğrulanmadı.

Verisign `.com` RDAP sorgusu HTTP 404 verdi; aynı uçta kayıtlı kontrol alanı HTTP 200 döndü. Google NS/A/AAAA/CNAME ve bağımsız Cloudflare NS sorguları NXDOMAIN döndürdü. Bu bulgular tescil/delegasyon kaydı bulunmadığıyla uyumludur; kesin satın alınabilirlik veya sahiplik iddiası değildir. Kayıt firması bilinmiyor. Kullanıcıdan satın alma durumu ve varsa kayıt firması istendi; ücretli satın alma başlatılmadı.

Sonraki adım, alan adı kontrolünü sağlamak; sağlayıcının verdiği DNS kayıtlarını uygulamak ve native alan adı/TLS durumunu aktif olarak doğrulamaktır. DNS doğrulanmadan `https://zanistarast.com` tamamlanmış izleme bağlantısı olarak sunulmaz. Doğrulama değerleri ve özel platform kimlikleri kamu kaydına eklenmedi.

## 2026-12-25 — Platform adresiyle devam kararı

Kullanıcı alan adını satın almadığını belirtti ve önce mevcut siteyi ücretsiz platform adresinde düzenlemek, alan adını daha sonra almak istedi. Geçerli çalışma adresi `https://zanistarast-com.fairladle4096.chatgpt.site`; H01 yolu aynı uygulamada `#/review/H01-motion-visual-v01` olarak korunur. Tam uygulama ve bitmiş H01 hazırlıkları yeniden oluşturulmaz.

Bekleyen hostname eşlemesi kaldırıldı; native özel alan adı listesi boş olarak doğrulandı. DNS/TLS doğrulaması veya satın alma bekleyen aktif iş değildir. Gelecekteki alan adı satın alma/bağlama adımı ertelendi (`DEFERRED_NOT_PURCHASED`). OWNER_ONLY erişim, staging ortamı ve içerik kabul kapıları korunur. Bu karar H01 metin, ses, görseller veya genel katalog durumunu değiştirmez.

Aynı platform adresindeki özel önizleme güncellendi: H01 altyazı seçimi ve tam ekran düğmesinin yazı boyutu `1rem`, en az yüksekliği `48px` oldu; mobil etiket `0.9rem` olarak düzenlendi. Medya SHA-256 değeri değişmedi ve kaynak kontrolleri geçti. Native yayın `succeeded` sonucu verdi. Gerçek cihaz/tarayıcı kontrolü hâlâ `UNVERIFIED_ENVIRONMENT`; bu küçük stil değişikliği içerik kabul durumunu açmaz.
