# H01 — aynı dilde içerik ve anlatım, üç sürüm

H01 v15-r01 §§1–3.2 ve mevcut B01 kısa anlatımının Türkçe, English ve Kurmancî türevleri. [Karar 42](../../../../docs/zanistarast-com/42-h01-language-matched-versions.md) geçerli üretim yönüdür. Sunucu kullanılmaz; aynı hareketli grafik sahneleri korunur.

- `texts.json`: mevcut anlatım metinleri, 10 birimin zamanları, her dilin 41 grafik karşılığı ve kaynak izi. Üretim öncesi planlama alanlarını da korur; güncel çıktı durumu `technical-manifest.json` dosyasındadır.
- `provenance.md`: metinlerin kaynağı ve kavram/kapsam denetimi.
- `renderer/`: SVG/Sharp/FFmpeg görsel üretimi, altyazı yazımı, montaj ve kodlanmış kare denetimi.
- `audio/assemble_narration.py`: özel kaynak WAV/DAT çiftlerini koruyarak düzey eşleme ve bölüm birleştirme aracı. Özel dosya yolları ve ses/iş kimlikleri bu pakette tutulmaz.
- `technical-manifest.json`: kesin çıktı kimlikleri, boyutları, SHA-256 değerleri ve doğrulanmış teknik sınırlar.

İzleme dosyaları özel Site kaynağında `review-assets/H01/{tr,en,ku}/` altındadır. Her klasörde `H01-Hebun-{locale}-v01.mp4`, `poster.webp`, `captions.json`, `captions.en.vtt` ve `captions.tr.vtt` bulunur. HAM sesler ve imzalı devam dosyaları kamu deposuna konmaz.

Grafik üretimi için Node.js/Sharp, DejaVu Sans yazı tipleri ve FFmpeg; ölçüm/montaj için Python, NumPy ve Pillow gerekir. Kodlanmış görsel denetimindeki yardımcı OCR ayrıca Tesseract'ın English modelini kullanır; TR/KU doğruluğunu kanıtlamaz. Önce kendi ortamına bu bağımlılıkları kur. Örnek görsel üretim:

```sh
node renderer/render_localized.mjs --locale tr --texts texts.json --output output/tr/video-only-v01.mp4 --qa-dir output/qa/tr
python renderer/write_captions.py --help
python renderer/assemble_localized.py --help
python audio/assemble_narration.py --help
```

Yeni ses üretimi, mevcut Kurmancî kaydı yeniden üretme talimatı değildir. Türkçe ve İngilizce seslerin ayrı dil kayıtları gerekir; yalnız dosya etiketi değiştirilerek sürüm oluşturulmaz. Genel katalog ve final kabul durumu bu deneme paketiyle değiştirilmez. Teknik manifestteki açık dinleme, telaffuz, anlamsal eşzaman ve cihaz inceleme sınırları korunur.
