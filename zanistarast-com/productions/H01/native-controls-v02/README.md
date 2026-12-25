# H01 — altyazısız v02 ve yerel oynatıcı

[Karar 43](../../../../docs/zanistarast-com/43-h01-native-player-controls.md) güncel davranışı belirler. Önceki üç dilli grafik/anlatım üretimi [language-matched-v01](../language-matched-v01/README.md) paketinde korunur.

`strip_subtitles.py` önceki teslim manifestindeki üç MP4'ü doğrular; yalnız video ve ses akışlarını kopyalayarak `H01-Hebun-{locale}-v02.mp4` dosyalarını oluşturur. Kaynakların üzerine yazmaz, yeniden ses veya görüntü üretmez ve hız/kazanç filtresi uygulamaz. Tam kod çözme, kare/süre kontrolü, sıralı AV paket eşliği, sıfır altyazı akışı ve MP4 hızlı başlangıcı sonuç manifestine yazılır.

```sh
python strip_subtitles.py --source-root PREVIOUS_DELIVERY_ROOT --output-root NEW_OUTPUT_ROOT
```

Her dilin güncel Site klasöründe yalnız MP4, `poster.webp` ve `captions.json` vardır. Son dosya, tarihî adına rağmen yalnız açılabilir konuşma metninin veri kaynağıdır; HTML veya gömülü altyazı izi olarak kullanılmaz. VTT dosyaları yayımlanmaz. Grafik üzerindeki konu açıklamaları yerel dilde korunur.

1,25× hız, Site oynatıcısının `defaultPlaybackRate` / `playbackRate` ayarıdır; dosyanın 84 saniyelik süresi ve AV paketleri değişmez. `preservesPitch` açık tutulur. Native tam ekran ve geri dönüş kontrolü kullanılır; ayrı metin düğmesi bulunmaz. Kullanıcı kendi hız tercihini yerel menüden değiştirebilir.

Kesin dosya boyutları, SHA-256 değerleri ve açık incelemeler `technical-manifest.json` içindedir. Ücretsiz Site adresi değişmez; genel katalog/production ve nihai yazar kabulü bu arayüz düzeltmesiyle açılmaz.
