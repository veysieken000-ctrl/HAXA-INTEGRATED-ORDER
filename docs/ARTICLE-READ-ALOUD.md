# Makaleleri sesli okuma

Güncel katalogdaki İngilizce, Türkçe ve Kurmancî tam metin sayfaları ortak
`js/read-aloud.js` modülünü kullanır. Okuma paneli makale sayfasında görünür.
Başlatma, duraklatma, sürdürme, durdurma, hız ve ses seçimi panelden yapılır.

Okuma; makale başlığı, özet, bilimsel bölümler, tablolar ve bilimsel ekleri kapsar.
Kaynakça, yayın menüleri, indirme bağlantıları, kimlik bilgileri ve idari beyan
bölümleri okunmaz. Bu bölümler sayfada görünür kalır. Makale ve indirilebilir
yayın metinleri seslendirme için yeniden yazılmaz.

Sesler tarayıcı ve işletim sisteminin konuşma hizmetinden gelir. Sayfanın dili
varsayılan ses dilini belirler. Kurmancî için `kmr` ve `ku` sesleri eşdeğer
olarak tanınır. Uygun ses bulunamazsa panel bunu bildirir; başka dilde bir
ses ancak okuyucu açıkça seçerse kullanılır. Matematik işaretlerinin telaffuzu
seçilen sese bağlıdır. Okuma otomatik başlamaz.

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
