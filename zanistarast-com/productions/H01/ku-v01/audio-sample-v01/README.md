# H01 — Kurmancî sesli okuma denemesi v01

**2026-12-24 · H01 v15-r01 · Kurmancî ana ses · İngilizce altyazı**

Yazar bir kurgu anlatıcı sesinin oluşturulup özel ses çalışma alanına kaydedilmesini açıkça onayladı; önce H01'in sesli okuma denemesini istedi. Önceki Türkçe deneme sesi seçimi bu yeni Kurmancî tercihle değiştirilmiştir. Türkçe metin ve üç sabit görsel için verilen önceki onay korunur; bu yeni çevirinin, sesin ve altyazının kendi incelemesi vardır.

## Kaynak ve uyarlama bağı

- Bilimsel kaynak: H01 v15-r01, sabit commit `21ac9523c8156a9a9cd56f2b766c54c4eb8b3479`.
- Kurmancî kaynak: `publications/H01/v15-r01/H01-KU-v15-r01.md`; Git blob `37656a2bcf50b68bcdda8e6a77df8db2d41e7c8c`.
- İngilizce kaynak: `publications/H01/v15-r01/H01-EN-v15-r01.md`; Git blob `cc95e88b8362b282087c1a1d4be3961536b2d19a`.
- Anlatımın kapsamı: onaylı `tr-v01/rehearsal-v01/OKUMA-KESITI.txt`, ana metin §1'in 1., 3., 4. ve 5. paragrafları.
- `script.json`, bu kısa kamusal anlatımın Kurmancî çevirisi ile İngilizce altyazı karşılığını eşler. Akademik özetin seslendirilmesi değildir. Kaynak makale değiştirilmez.

## Ses ve dil kararı

Bir adet tamamen kurgu, yetişkin, ana dili Kurmancî olan anlatıcı sesi özel ses çalışma alanına kaydedildi. Gerçek bir kişinin sesi klonlanmadı; bu anlatımın daha sonra görüntüsü kullanılabilecek özel sunucunun kendi sesi olduğu ileri sürülmez. Özel ses kimliği ve teknik devam dosyaları kamu deposuna eklenmez.

Deneme, temiz ve müziksiz konuşma olarak hazırlanır. Ana ses dili Kurmancîdir. Deneme oynatıcısındaki dil seçimi İngilizce / Kurmancî / Kapalı altyazı seçeneklerini değiştirir; henüz üretilmemiş İngilizce ses seçeneği gösterilmez. Bir ses modeline Kurmancî talimat verilmesi, gerçek çıktıdaki dil ve telaffuz incelemesinin yerine geçmez.

`player-template.html` gerçek medya ve ölçülmüş altyazı aralıklarıyla doldurulacak kaynak şablondur. Dosyadaki yer tutucular teslim edilmiş bir ses veya çalışan son örnek sayılmaz. Gerçek medya, süre ve inceleme durumu ayrı sonuç kaydına bağlanır.

## Sıradaki inceleme

Gerçek deneme kaydı **84 saniye** olarak üretildi; WAV/MP3 ve ses ile görseli içeren tek dosyalık altyazı oynatıcısı özel teslim paketi olarak kaydedildi. İngilizce ve Kurmancî VTT dosyaları hazırdır. Kesin dosya özetleri `package.json`, gerçekleştirilen kontroller ve dinleme sınırı `QA-REPORT.md` içindedir. Kamu deposu özel medya bağlantısı veya erişim kimliği içermez.

Gerçek kayıtta kelimeler, Kurmancî telaffuz, Hebûn adının okunması, konuşma hızı, sessizlikler ve son kelimenin kesilmemesi kontrol edilir. Altyazı gerçek konuşma aralıklarına bağlanır. Çeviri ve telaffuzun son yazar değerlendirmesi ile bütün kısa örnek paketinin kabulü açık kalır. Sesli okuma, özel sunucu fotoğrafları veya video aracı bağlantısı bekletilmeden kendi aşamasında hazırlanır; sunuculu hareketli deneme ayrı iş olarak korunur.
