# Makaleleri sesli okuma

Güncel katalogdaki İngilizce, Türkçe ve Kurmancî tam metin sayfaları ortak
`js/read-aloud.js` modülünü kullanır. Okuma paneli makale sayfasında görünür.
Başlatma, duraklatma, sürdürme, durdurma, hız ve ses seçimi panelden yapılır.

Okuma; makale başlığı, özet, bilimsel bölümler, tablolar ve bilimsel ekleri kapsar.
Kaynakça, yayın menüleri, indirme bağlantıları, kimlik bilgileri ve idari beyan
bölümleri okunmaz. Bu bölümler sayfada görünür kalır. Makale ve indirilebilir
yayın metinleri seslendirme için yeniden yazılmaz.

Sayfanın dili varsayılan ses dilini belirler. İngilizce ve Türkçe sesler tarayıcı
ve işletim sisteminin konuşma hizmetinden gelir. Kurmancî için `kmr` ve `ku`
sesleri eşdeğer tanınır. Cihazda Kurmancî sesi yoksa yerleşik site sesi seçilir;
ilk okuma sırasında küçük ses paketi indirilir. Ses üretimi cihazın tarayıcısında
gerçekleşir; makale metni bir seslendirme sunucusuna gönderilmez. Başka dilde bir
ses ancak okuyucu açıkça seçerse kullanılır. Matematik işaretlerinin telaffuzu
seçilen sese bağlıdır. Yerleşik ses temel, sentetik bir Kurmancî sestir; doğal
insan sesi veya kusursuz telaffuz iddiası taşımaz. Okuma otomatik başlamaz.

Kurmancî motoru ve verileri `vendor/espeak-ng/` içindedir. Lisans ve kaynak
bilgileri aynı dizindedir. `js/kurmanji-reader.js` ve ayrı Worker dosyası kısa
metin parçalarını sese dönüştürür; ses yüklenirken duraklatma ve durdurma da
çalışır. Aynı okuma filtresi üç dilde de uygulanır. Pembe tuşlar basılma efekti
gösterir; destekleyen telefonlarda kısa titreşim verir.

Yeni tam metin sayfasını kataloğa ekledikten sonra:

```sh
python3 scripts/add-article-read-aloud.py
python3 scripts/add-article-read-aloud.py --check
python3 scripts/update-read-aloud-manifests.py
python3 scripts/build-publication-navigation.py --check
```

Davranış denetimi `tests/read-aloud.test.cjs` içindedir; Node.js ve `jsdom`
gerektirir. Testler konuşma motorunu taklit ederek metin seçimini ve okuma
kontrollerini sınar; cihazın gerçek ses kalitesini ölçmez.
