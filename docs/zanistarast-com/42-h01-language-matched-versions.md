# 42 — H01: görsel içerik ve anlatım dilini eşleştirme

**Tarihî kapsam kaydı.** Güncel baştan sona yapım [45 — tam Hebûn Ontolojisi anlatımı](45-full-hebun-ontology-narrative.md) ve [longform-v01 üretim durumu](../../zanistarast-com/productions/H01/longform-v01/production-state.json) ile izlenir. Aşağıdaki süre, kısa örnek ve bekleyen bölüm ifadeleri bu kararın verildiği andaki durumu korur; güncel uzun yapımın eksikliği veya yeniden ses üretme talimatı değildir. Geçerli varsayılan hız 1,25×; son üçlü film yayını bu kayıtta ALL_MEDIA_COMPLETE_SITE_PUBLISHED_OWNER_ONLY durumundadır.

Güncel yapım adı, yazar adı, 1,25× hız ve tam B01 üretimi [karar 44](44-hebun-ontology-production-start.md) ile güncellenmiştir. Aşağıdaki önceki deneme ayarları tarihî kayıttır.

**2026-12-25 · H01 v15-r01 / B01 · Üç dilli, sunucusuz kısa deneme**

Kullanıcı, Türkçe grafiklerle Kurmancî sesin birlikte açıldığı denemeyi düzelterek üç ayrı sürüm istedi: **Türkçe içerik + Türkçe anlatım, English content + English narration, Kurmancî naverok + Kurmancî vegotin**. Bu karar yalnız altyazı dilini değiştirmekle karşılanmaz; seçilen videonun grafik yazıları ve ses kaydı birlikte değişir.

Güncel oynatıcı ayarları [karar 43](43-h01-native-player-controls.md) ile güncellendi: konuşma altyazısı ve ayrı tam ekran düğmesi yoktur; konu açıklama grafikleri korunur, yerel video kontrolleri ve 1,50× hız kullanılır. Aşağıdaki ilk sürümün altyazı tablosu tarihî üretim kaydıdır.

## Korunan hazırlık

Kaynak H01 v15-r01 §§1–3.2, onaylı kamusal anlatımın B01 kesiti, aynı 10 anlatım birimi ve aynı sekiz hareketli sahnedir. Ana metin, senaryo, kaynak izi ve önceki hazırlıklar yeniden başlatılmaz. Türkçe ve İngilizce okumalar mevcut örnek metinlerinden üretilir; Kurmancî sürüm mevcut ses kaydını aynen kullanır. Yeni bir bilimsel iddia, sunucu, avatar, yüz veya müzik eklenmez.

Grafiklerin 41 metin anahtarı her dile çevrilir. HEBÛN, Veysi Eken, H01, kesin kaynak sürümü/konumu ve A/B izleme işaretleri özel ad veya kaynak kimliği olarak korunur. Ehad, Öz, Tek ve Yek'in anlamları yeniden tanımlanmaz. Ortak toprak/su örneği yerel destek ilişkisi olarak kalır; ontolojik öneri deneysel kanıt gibi sunulmaz.

## İlk sürümün izleme davranışı (karar 43 ile güncellendi)

| Video seçimi | Grafik ve ses | İlk altyazı |
|---|---|---|
| Türkçe | Türkçe / Türkçe | Türkçe |
| English | English / English | English |
| Kurmancî | Kurmancî / Kurmancî | Kapalı |

English / Türkçe / Kapalı altyazı seçenekleri çeviri amacıyla ayrıca seçilebilir; Kurmancî altyazı seçeneği eklenmez. İlk video Türkçedir. Video dili değiştiğinde kaynak, kendi transkripti ve altyazı zaman verisi birlikte yenilenir; önceki dilin bekleyen isteği ve izleri temizlenir. Arayüz menüsünün dili ile videonun dili ayrı tercihlerdir.

Güncel izleme yolu, aynı ana uygulamada `#/review/H01-motion-visual-v01` olarak korunur. Ücretsiz platform adresi [dağıtım sicilinde](../../zanistarast-com/deployment-registry.json) kayıtlıdır. Alan adı alımı ertelenmiştir; bu işlem yeni bir site veya genel katalog yayını başlatmaz.

## Üretim ve doğrulama izi

Kaynaklar ve tekrarlanabilir üretim kodu [language-matched-v01](../../zanistarast-com/productions/H01/language-matched-v01/README.md) paketindedir. Her sürüm 84 saniye, 1280×720, 25fps ve 2100 karedir. Türkçe ve İngilizce sesler doğal cümle sınırlarında dört bölüm olarak hazırlanır; orijinaller özel proje kaynağında korunur. Düzeyleri eşlenerek, hız ve perde değiştirilmeden birleştirilir. İmzalı ses devam dosyaları ve özel ses/iş kimlikleri kamu deposuna aktarılmaz.

Teknik sonuçlar, dosya boyutları ve SHA-256 değerleri paketteki manifestte tutulur. Tam kod çözme, hızlı MP4 başlangıcı, yerelleştirilmiş görünür metin denetimi, nesne hareketleri ve EN/TR altyazı dosyalarının eşliği gerçek çıktılar üzerinde denetlenir. Kurmancî sesin özgün AAC paketleri korunur. Teknik kontrol, konuşmanın kelime kelime dinlenmesi veya çevirinin son kabulü anlamına gelmez.

Bu oturumda ses dinleme girdisi kullanılamadı. Telaffuz, gerçek konuşma–grafik–altyazı anlamsal eşzamanı ve yeni üçlü denemenin yazar kabulü **PENDING** kalır. Gerçek Chrome/cihaz oynatımı **UNVERIFIED_ENVIRONMENT** olarak izlenir. Özel inceleme sürümü genel `.com` production/API/PWA veya eser kabul kapılarını açmaz.

