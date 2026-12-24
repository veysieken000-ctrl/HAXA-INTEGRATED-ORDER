# H01 sunuculu sesli deneme v01 — gerçek çıktı incelemesi

**2026-12-25 · H01 v15-r01 · presenter-cut-v01**

## Gerçek dosya ve kurgu

Gerçek MP4 84,000 saniye, 1280 × 720, 25 kare/saniye ve 2100 karedir. H.264 High/yuv420p görüntü, aynı Kurmancî kayıttan AAC 48 kHz stereo ses, English varsayılan ve Türkçe mov_text altyazı izleri bulunur. Dosya 8.256.986 bayttır; kesin SHA-256 özeti package.json içindedir. Tam kod çözme kontrolü hata vermedi. Faststart yerleşiminde moov bloğu medya bloğundan öncedir.

P01 ilk 1094 kareyi (00:00–00:43.76), P02 kalan 1006 kareyi (00:43.76–01:24) oluşturur. Fotoğraflar kırpılmadan alt 1280 × 612 alana sığdırılır; 108 piksellik üst kaynak/açıklama bandı fotoğrafın dışındadır. Girdi fotoğraf, WAV ve VTT özetleri yapım öncesi doğrulandı; yeni yüz, giysi, ses veya müzik üretilmedi.

## Gerçek incelemeler

EN/TR izleri yeniden çıkarıldı. Her dilde 10 birimin metni ve zamanları kaynaklarla aynıdır; en yüksek zaman farkı 0 saniyedir. Bu yapısal kontrol anlamsal eşzamanlama onayı değildir.

Gerçek MP4 Video Tool ile incelendi. 5, 43.68, 43.90, 44.15, 45 ve 82 saniye karelerinde önce geniş, 43.76 saniyelik kesmeden sonra yakın H01-C01 kadrajı görüldü. Yüz, saç, sakal ve kıyafet tutarlı; üst kaynak bandı yüzü örtmüyor. Kaynak ve kurgu etiketi okunur. İncelenen karelerde boş/kayıp kare veya B yüzüyle karışma görülmedi.

Ek kod çözülmüş örnekler 0, 1093, 1094 ve 2099. karelerdir: P01 1093’e kadar, P02 1094’ten son kareye kadar görünür. Bu iç örnek kare incelemesi bütün videonun insan tarafından normal hızda izlenmesi veya yazar kabulü değildir.

## İzleme sayfası

Yerel önizleme altyapısı kullanılamadı. Canlı özel sayfa hesap girişine yönlendirdiğinden gerçek tarayıcı oynatımı, altyazı dil seçimi, tam ekran ve mobil cihaz incelemesi tamamlanmadı. Bu işlemler PENDING; HTML/CSS duyarlı yerleşim kuralları, JavaScript sözdizimi ve göreli varlık bağları statik kontrolde PASS oldu.

Sahibe özel HTTPS izleme sayfasının yerel kaynakla eşleşen dağıtımı platform alındısında SUCCEEDED olarak doğrulandı. Gerçek izleme bağlantısı özel teslimde sunuldu; bu genel .com yayını veya final medya kabulü değildir.

Ses Kurmancî; seçenekler English / Türkçe / Kapalı’dır. Altyazı seçimi ses dilini değiştirmez. Özel izleme bağlantısı, hesap/dağıtım kimlikleri ve ses devam kimlikleri kamu dosyalarına eklenmez.

## Açık kabul noktaları

H01-C01 iki fotoğrafta da yalnız sunucudur; B başka role geçirilmez. Bu sabit fotoğraf kurgusudur; hareketli oyunculuk veya dudak eşleme üretilmedi. Etkin çalışma biçiminde ses dinlenerek kelime/telaffuz değerlendirmesi yapılmadı. Doğal Kurmancî telaffuzu, çeviri, anlamsal altyazı senkronu ve yeni kurgunun yazar incelemesi PENDING kalır. Tam storyboardSample, production, Rasterast, release ve liveCheck açıktır. 84 saniye bütün anlatımın 14–15 dakikalık tahminini ölçülmüş süreye dönüştürmez.
