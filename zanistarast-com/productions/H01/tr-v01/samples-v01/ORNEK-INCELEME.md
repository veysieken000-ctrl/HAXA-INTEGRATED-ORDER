# H01 — sabit grafik örnekleri v01: iç inceleme

**2026-12-24 · H01 v15-r01 · Anlatım tr-v01 · Plan revizyonu 1**

İncelenenler: `B02.svg`, `B04.svg`, `B05.svg` ve bunları içeren `inceleme.html`. Kesin dosya özetleri üst dizindeki `package.json` içinde bulunur. `build_samples.py` bu dört dosyanın tekrar üretilebilir düzen kaynağıdır. Yazarın metni ve özgün senaryosu değiştirilmemiştir.

## Kaynak kontrolü

Ayrı iç kaynak incelemecisi sabit H01 Türkçe metniyle kartların metinlerini ve kavramsal bağlarını karşılaştırdı. Ana hazırlayıcı da son SVG görüntülerini okudu. Son kaynak bandı düzeltmesi B02'deki Tek/Yek ve koşulun doğrudan konumlarını ekler; içerik değişmez.

| Örnek | Bulgu ve kapsam |
|---|---|
| B02 | Ehad yalnız adı ve kurucu kabul açıklamasıyla anılır. Öz ölçüm değeri yapılmaz. Tek/Yek ayrımı ve her Tek'in otomatik Yek olmadığı koşulu görünürdür. Kaynak bandı §§2–2.1, 3, 3.5, 3.7, 7.5'i kapsar. |
| B04 | D5, H5 ve H6 ile ilişkilidir; D6 nihai değerlendirmeyi anlatır. D4'ün H4'e indirgenmediği açık notla korunur. Öz birliğin merkezinde, Tek bireyin tekilliğidir; yedinci katman değildir. Çizgiler kavramsal ilişkilerdir. |
| B05 | Dört alternatif kurgu varyantı, sabit geçerli sıra ve tercih/girişim/teslim ayrımı korunur. B ve D'nin somut girişimi belirtilmemiştir; bağımsız düzenek önceki kişisel talimata dayanmaz. Güncel sıranın değişmesi HTML'de ayrı koşuldur. |

Maddi kaynak sapması saptanmadı. Bu inceleme bilimsel doğrulama veya yazar onayı değildir.

## Gerçek yapılan teknik ve görsel kontroller

- Üç SVG, XML olarak ayrıştırıldı; 1600 × 900 boyutları ve erişilebilir başlık/açıklamaları kontrol edildi.
- Üç SVG, Sharp ile gerçek PNG görüntülere dönüştürüldü. Ana hazırlayıcı 1600 × 900 görüntüleri açıp metin, kaynak bandı, örnek altyazı ve kavramsal bağ yerleşimini gözle inceledi. Bu çözünürlükte metin taşması veya örtüşme saptanmadı.
- HTML'nin dış varlık gerektirmediği, yer tutucu kalmadığı, kimliklerinin benzersiz olduğu ve ARIA hedeflerinin bulunduğu kontrol edildi. JavaScript sözdizimi `node --check` ile doğrulandı.
- Dar ekran için SVG'nin küçültülmesi yerine metin kartları sağlayan düzen dosyada bulunur. **Gerçek tarayıcıda dar/geniş ekran etkileşim incelemesi yapılmadı.** Yerel tarayıcı çalıştırma girişiminde yürütülebilir dosya bulunamadı; bu madde açık kalır.
- Örnek konuşma altyazıları zamanlanmamıştır. Normal video hızında okunurluk, sesli telaffuz, konuşmayla eşzamanlılık ve gerçek kurgu ritmi incelenmiş sayılmaz.

## Karar ve sıradaki adım

**Sınırlı sonuç:** üç sabit kavramsal grafik, yazarın inceleyebileceği örnek çıktılar olarak hazırdır. Tam kısa örnek paketinin kabulü verilmemiştir. `script` ve `storyboardSample` kuyruk aşamaları PENDING; üretim ve yayın açık kalır.

Yazar mevcut anlatım ve bu kartlar üzerindeki görüşünü verdikten sonra gerekli değişiklik yalnız etkilenen metin/karta işlenir. Gerçek sesli okuma, özel yetkili sunucuyla sahne/süreklilik ve ses-kurgu örneği ayrıca hazırlanır. Önceki tamamlanmış kaynak ve plan çalışmaları yeniden başlatılmaz.
