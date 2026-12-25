# Hebûn Ontolojisi — tam yapımın ilk bölüm üretimi

**Yazar: Veysi yê MALA SAF · H01 v15-r01 · Oynatma: 1,25×**

[Karar 44](../../../../docs/zanistarast-com/44-hebun-ontology-production-start.md) güncel yapım yönüdür. Tam kaynak anlatım dokuz bölümdür; bu paketin ilk gerçek medya çıktısı **B01'in 114 saniyelik tam bölüm kurgusudur**. B02–B09'un tamamlandığı veya arka planda kendiliğinden üretildiği ileri sürülmez.

## Hazırlık ve güncel durum

- `script-bundle.json`: onaylı 1.696 sözcüklük TR gövde, B01–B09; bulunan EN/KU türevlerinin açık durumları.
- `b01-gap.json`: önceki 84 saniyelik kesitte eksik 43 sözcük, sadık EN/KU çeviri taslakları ve iki fazlı açıklama grafikleri.
- `b02-script.json` ve `b02-translations.json`: B02 için TR onaylı metin ve EN/KU taslakları; yeni bölüm ses/görüntü alındısı değildir.
- `inventory.json`, `source-audit.json`, `claim-locators.json`, `SOURCE-AUDIT.md`: değiştirilmeden korunan üretim öncesi kaynak/ilerleme denetimi.
- `production-state.json`: gerçek alındılarla güncellenen güncel üretim aşaması ve açık kalan bölümler.
- `technical-manifest.json`: kesin video dosyaları, boyutları, SHA-256 değerleri ve teknik inceleme sınırları.
- `audio/assemble_b01.py`: mevcut 84 saniyeyi PCM düzeyinde koruyup yeni 30 saniyeyi 23,24'e yerleştiren araç.
- `renderer/`: yeni başlık/yazar bandı, eksik paragrafın iki fazlı canlandırması ve 114 saniyelik kurgu/montaj kaynakları.

## Korunan ve eklenen medya

Önceki 122 sözcüklük Türkçe eşdeğerine sahip ses kesiti yeniden üretilmez. Yalnız eksik paragraf üç yerleşik anlatıcı sesiyle üretilir. Orijinaller ve imzalı Sound devam dosyaları özel Site kaynağında tutulur; kamu paketine özel ses/iş kimliği veya yerel girdi yolları eklenmez.

Mevcut sesin iki yanında PCM byte eşliği doğrulanır. Yeni paragrafın düzeyi eski kaydın ölçülen düzeyine eşlenir; hız ve perde ses dosyasında değiştirilmez. 1,25× ayarı oynatıcıya aittir. Kaynak dosya 114 saniye, izleme süresi yaklaşık 91,2 saniyedir. Birleştirilen bölüm AAC olarak bir kez kodlanır; son videoya AAC kopyalanır.

Her dilin Site klasöründe `H01-Hebun-{locale}-v04.mp4`, `poster.webp` ve tarihî adlı `captions.json` vardır. Son dosya yalnız açılabilir konuşma metni verisidir. Konuşma altyazısı, HTML/VTT izleri ve özel tam ekran düğmesi yoktur. Konu açıklama yazıları ve yerel video kontrolleri korunur.

## Açık üretim

Sıradaki yeni bölüm B02'dir. B03–B09 için tam EN/KU kamusal uyarlamalar, kalan bölümlerin sesleri, hareketli kurguları ve gerçek incelemeleri henüz tamamlanmamıştır. Onaylı ana TR metni, kaynak izi ve statik grafikler yeniden hazırlanmaz.

Dinleme girdisi bu oturumda kullanılamadı. Telaffuz, yeni çeviri kabulü, kesin konuşma–grafik eşzamanı ve gerçek cihaz incelemesi PENDING kalır. Bu medya, sahibe özel üretim incelemesidir; tam yapımın nihai kabulü veya genel katalog yayını değildir.
