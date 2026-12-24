# Makaleleri sesli okuma

Güncel katalogdaki İngilizce, Türkçe ve Kurmancî tam metin sayfaları ortak
`js/read-aloud.js` modülünü kullanır. Okuma paneli makale sayfasında görünür.
Başlatma, duraklatma, sürdürme, durdurma, baştan başlatma, hız ve ses seçimi
panelden yapılır. Makale metnine veya sayfanın etkileşimli olmayan bir yerine
dokunmak da okumayı başlatır; okuma sürerken dokunmak duraklatır, yeniden
dokunmak sürdürür. Kaydırma, metin seçme ve sürükleme okumayı değiştirmez.
Bağlantılar, menüler ve kontrol alanları kendi işlevlerini sürdürür.

Ekranın ortasındaki pembe oynat simgesi (▶) başlatma veya sürdürme sırasında
bir saniye görünür, ardından kaybolur. Duraklat simgesi (⏸), okuma duraklatılınca
veya kayıtlı konumla yeniden açılınca sabit kalır; simgeye dokunmak da okumayı
sürdürür. Paneldeki tuşların standart medya simgeleri, yerelleştirilmiş adları
ve klavye erişimi vardır. Ekran simgeleri makale metnine katılmaz ve yazdırılmaz.

Okuma konumu makale, bilimsel sürüm ve dil için ayrı saklanır. Sayfa yeniden
açıldığında okuma kendiliğinden başlamaz; okuyucunun dokunuşu veya okuma tuşu
kaydedilmiş yerden devam eder. Durdurma ve sayfadan ayrılma mevcut konumu
korur. **Baştan başlat** bu konumu sıfırlayarak metnin başına döner. Okunacak
metin değişmişse eski konum kullanılmaz. Konum kaydı tarayıcının yerel
depolamasındadır; makale metnini içermez ve sunucuya gönderilmez. Yerel
depolama kullanılamadığında sesli okuma çalışmayı sürdürür.

Okuma; makale başlığı, özet, bilimsel bölümler, tablolar ve bilimsel ekleri kapsar.
Kaynakça, yayın menüleri, indirme bağlantıları, kimlik bilgileri ve idari beyan
bölümleri okunmaz. Bu bölümler sayfada görünür kalır. Makale ve indirilebilir
yayın metinleri seslendirme için yeniden yazılmaz.

Sayfanın dili varsayılan ses dilini belirler. Varsayılan, erkek sesidir:
aynı dilde açıkça erkek olarak adlandırılmış veya Microsoft'un resmî erkek
ses listesinde tanınan cihaz sesi önceliklidir. Tarayıcı ses API'si cinsiyet
alanı sunmadığı için adı belirsiz ses erkek diye etiketlenmez; İngilizce,
Türkçe ve Kurmancî için yerleşik erkek site sesi kullanılır. Kurmancî için
`kmr` ve `ku` sesleri eşdeğer tanınır. Site sesi, mevcut eSpeak NG motorunun
gerçek `m3` erkek ses varyantını kullanır; yalnız perdeyi düşürmez.
İlk okuma sırasında küçük ses paketi indirilir. Yerleşik site sesinin üretimi
tarayıcıda gerçekleşir; bu motora verilen metin bir sunucuya gönderilmez. Başka dilde bir
ses ancak okuyucu açıkça seçerse kullanılır. Matematik işaretlerinin telaffuzu
seçilen sese bağlıdır. Yerleşik ses temel, sentetik bir sestir; doğal
insan sesi veya kusursuz telaffuz iddiası taşımaz. Okuma otomatik başlamaz.

Site ses motoru ve verileri `vendor/espeak-ng/` içindedir. Lisans ve kaynak
bilgileri aynı dizindedir. `js/kurmanji-reader.js` ve ayrı Worker dosyası kısa
metin parçalarını sese dönüştürür; ses yüklenirken duraklatma ve durdurma da
çalışır. Aynı okuma filtresi üç dilde de uygulanır. Pembe tuşlar basılma efekti
gösterir; destekleyen telefonlarda kısa titreşim verir.

Yerleşik site sesinde duraklatma sırasında mevcut ses parçasının konumu
korunur. Cihazın seçilmiş sesi kelime konumunu bildiriyorsa okuma
bu sınırdan sürer; konum bildirmeyen motorlarda mevcut kısa parçanın başından
devam edebilir. Hız veya ses değiştirildiğinde önceki sesin çalmayı sürdürmesi
engellenir.

Ses menüsünden farklı bir cihaz sesi açıkça seçilebilir. Site sesini
çalıştıramayan eski tarayıcılarda mevcut cihaz sesi kullanılabilir; panel
bu sesi erkek site sesi olarak göstermez. Erkek varyantına geçiş eski okuma
yerini korur; önceki sesin farklı ses saatini yeni varyanta taşımaz.

Ses tanıma dayanakları: [Web Speech API ses alanları](https://webaudio.github.io/web-speech-api/#speechsynthesisvoice),
[Microsoft erkek ses listesi](https://support.microsoft.com/en-gb/accessibility/windows/narrator/appendix-a-supported-languages-and-voices)
ve [eSpeak erkek varyantları](https://espeak.sourceforge.net/commands.html).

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
`tests/read-aloud-overlay.test.cjs` simgelerin sürelerini, kalıcı duraklatma
durumunu, dokunmayı ve erişilebilir adları ayrıca denetler.
`tests/read-aloud-male-voice.test.cjs` erkek varsayılanını, üç dildeki site
sesine geçişi ve açık cihaz sesi seçimini denetler.
`tests/reading-cache.test.cjs` sürümlü okuyucu ve ses paketinin çevrimdışı
önbelleğini denetler.
`tests/kurmanji-engine.test.mjs` yerleşik motorla gerçek Kurmancî metninden ses
üretimini ve Worker üzerinden ses verisinin aktarılmasını ayrıca denetler.
