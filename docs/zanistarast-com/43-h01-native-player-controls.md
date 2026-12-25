# 43 — H01: sade oynatıcı ve 1,50× hız

**Tarihî kapsam kaydı.** Güncel baştan sona yapım [45 — tam Hebûn Ontolojisi anlatımı](45-full-hebun-ontology-narrative.md) ve [longform-v01 üretim durumu](../../zanistarast-com/productions/H01/longform-v01/production-state.json) ile izlenir. Aşağıdaki süre, kısa örnek ve bekleyen bölüm ifadeleri bu kararın verildiği andaki durumu korur; güncel uzun yapımın eksikliği veya yeniden ses üretme talimatı değildir. Geçerli varsayılan hız 1,25×; son üçlü film yayını bu kayıtta ALL_MEDIA_COMPLETE_SITE_PUBLISHED_OWNER_ONLY durumundadır.

Güncel yapım adı, yazar adı, 1,25× hız ve tam B01 üretimi [karar 44](44-hebun-ontology-production-start.md) ile güncellenmiştir. Aşağıdaki önceki deneme ayarları tarihî kayıttır.

**2026-12-25 · Kullanıcının güncel oynatıcı talimatı**

Kullanıcı üç ayrı dil sürümü bulunduğu için konuşmayı satır satır gösteren altyazının kaldırılmasını istedi. Ardından, konuyu açıklamak için kısa yazıların hareketli görsellerde kullanılabileceğini açıkça belirtti. Bu iki görev ayrıdır: **konuşma altyazısı yok; konuya ait kavramlar, açıklama yazıları ve hareketli bilgi panoları korunur.** Grafiklerin kendi yerel dildeki metinleri silinmez.

## Güncel oynatma davranışı

- Türkçe, English ve Kurmancî video seçimi korunur; grafik, anlatım ve konuşma metni aynı dilde kalır.
- Altyazı seçicisi, satır satır altyazı katmanı, HTML metin izleri ve dosyadaki gömülü EN/TR altyazı akışları kaldırılır. VTT dosyaları güncel Site paketine eklenmez.
- Ayrı “Tam ekran” yazılı düğme kaldırılır. Tam ekrana giriş ve dönüş, oynatıcının kendi büyütme simgesi ve yerel kontrolleriyle yapılır.
- Kullanıcının ilk “ses 125” açıklaması 1,25× konuşma hızıydı; sonraki açık talimatla güncel varsayılan **1,50×** oldu. Varsayılan oynatma hızı 1,50× olur; ses yüksekliği artırılmaz. Normal ses perdesi korunur.
- Hız ilk yüklemede ve video dili değiştiğinde uygulanır. Kullanıcı oynatıcının kendi hız menüsünden başka hız seçebilir; sürekli hız zorlama yapılmaz.

Kaynak dosyanın süresi 84 saniyedir; 1,50× hızda izleme yaklaşık 56 saniye sürer. Ses veya hareketli grafikler yeniden üretilmez. Yeni `H01-Hebun-{tr,en,ku}-v02.mp4` dosyaları yalnız video ve ses akışlarını içerir; bu akışların sıralı paket özetleri önceki sürümle birebir eşit olarak denetlenir. Önceki v01 dosyaları tarihî üretim kaynağında korunur.

## Kaynak ve inceleme sınırı

Bu karar [42 — aynı dilde üç sürüm](42-h01-language-matched-versions.md) kararının altyazı/özel tam ekran ayarlarını günceller; makale, metin, ses veya grafiklerin içeriğini değiştirmez. [Altyazısız türev paketi](../../zanistarast-com/productions/H01/native-controls-v02/README.md) montaj kodunu ve kesin teknik manifesti taşır. Varsayılan hız, perde koruma, kaynak değişimi, transkript, yerel kontroller ve eski istek temizliği kaynak testleriyle sınanır.

Tam kod çözme, 84 saniye/2100 kare, yalnız iki AV akışı, sıralı video/ses paket eşliği ve hızlı başlangıç denetlenir. Bu değişiklik telaffuz/anlamsal senkron, yeni çıktı için yazarın nihai kabulü veya gerçek Chrome/cihaz incelemesini tamamlamış sayılmaz. Sahibe özel önizleme ve genel yayın/katalog kapıları korunur; alan adı alımı ertelenmiştir.

