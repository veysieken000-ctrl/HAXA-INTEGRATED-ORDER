# H01 Kurmancî sesli okuma denemesi: kontrol kaydı

**2026-12-24 · kaynak H01 v15-r01 · açıklama ku-v01 · ses denemesi v01**

## Gerçek çıktı

Sound ile bir adet Kurmancî kurgu anlatıcı kaydı üretildi. WAV süresi **84,000 saniye**; PCM 16 bit, 48 kHz, stereo. Aynı kayıttan MP3 ve sesi içeren tek dosyalık altyazı oynatıcısı dışa aktarıldı. Özgün WAV ve eşleşen devam verisi özel üretim paketinde korunur. İngilizce ses kaydı üretilmedi.

## Metin ve dil

Onaylı Türkçe açılış kesitinin kapsamı korundu. Kurmancî çeviri ve İngilizce altyazı 10 birime ayrıldı; kaynak H01'in §§1–3 kavramlarıyla karşılaştırıldı. `script.json` kaynak ve paragraf haritasını taşır. Yeni çevirinin yazar incelemesi açıktır.

## Yapılan kontroller ve sınırlar

| Kontrol | Gerçek bulgu |
|---|---|
| Dosya ve kod çözme | WAV ve MP3 çözümlendi; süreler 84,000 ve 84,024 saniye. MP3 farkı kodlayıcı dolgusudur. |
| Seviye | WAV tepe seviyesi −5,5 dBFS, ortalama seviye −25,6 dB; dijital sessizlik veya tepe kırpılması saptanmadı. |
| Son kısım | Son düşük seviyeli aralık yaklaşık 81,441–84,000 saniye. Bu ölçüm tek başına son kelimenin doğru veya tam olduğunu doğrulamaz. |
| Altyazı zamanları | Üretim isteğinin metin pencereleri, bu gerçek kayıtta ölçülen duraklarla eşlendi. 10 İngilizce/Türkçe zaman aralığı sıralı ve çakışmasızdır; hepsi dosya süresi içindedir. |
| Dinleme | Bu oturumun etkin çalışma biçimi ses girdisini algılayamadı. Hazırlanan dinleme parçaları dinlenmiş sayılmadı. Kelime doğruluğu, doğal Kurmancî telaffuz, Hebûn adı, ses karakteri ve anlamsal eşzamanlama **PENDING** kalır. |
| Oynatıcı | Gerçek MP3, bahçe görseli ve altyazı verisi tek HTML dosyasına gömüldü; English/Türkçe/Kapalı seçimi bulunur. Dış medya bağlantısı gerekmez. Sözdizimi ve veri tutarlılığı kontrol edilir; gerçek tarayıcı/cihaz incelemesi ayrı kalır. |

## Karar

**AUDIO_SAMPLE_DRAFT_FOR_AUTHOR_REVIEW.** Gerçek sesli okuma denemesi üretildi ve özel teslim paketi olarak kaydedildi. Telaffuz ve altyazı eşzamanlaması doğrulanmış kabul edilmez. Kayıt yalnız belirsizliği gidermek amacıyla yeniden üretilmedi; aynı kurgu ses ve mevcut çıktı korunur.

Tam kısa örnek paketinin, sunuculu iki planın, kesin son medyanın ve yayının kabulü bu işlemle kapanmaz. Dinlemeyle saptanacak somut düzeltmeler ilgili ses veya altyazı aralığına uygulanır.

## 25 Aralık 2026 güncellemesi

Altyazı seçenekleri EN/TR/Kapalı olarak düzeltildi; varsayılan EN korundu. 10 Türkçe birim, onaylı 122 sözcüklük Türkçe kesitle eksiksiz eşleştirildi; bağımsız iç metin kontrolünde maddi sorun saptanmadı. İngilizce metin, zaman aralıkları ve gömülü ses baytları değişmedi. Önceki telaffuz ve anlamsal senkron incelemesi durumu korunur.
