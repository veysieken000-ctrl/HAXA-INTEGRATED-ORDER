# Rasterast — Makale Doğrulama Filtresi

Sürüm 1.0.0 · Yürürlük: 14 Aralık 2026 · Kurucu ve tek yazar: Veysi yê MALA SAF

Bu kural, yazarın açık talimatıyla mevcut 72 makaleye ve sonraki makalelerin hazırlanması, düzenlenmesi, çevrilmesi ve yayın dosyalarının eşitlenmesine uygulanır. Projeyle çalışan her sohbet, işe başlamadan kök AGENTS.md ve RASTERAST-ARTICLE-POLICY.json üzerinden bu kuralı okur. Aşağıdaki makale uygulaması, Hebûn ontolojisi ve Zanabûn epistemolojisine dayanan Rasterast’ın kabul edilmiş beş işlevini korur. Yerel değerlendirme filtresi Nirxandin içinde çalışır.

**Birlikte okunacak yazar profili:** [Veysi yê MALA SAF — tam profil](https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/main/docs/YAZAR-PROFILI.md) · [Profil kaydı](https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/main/YAZAR-PROFILI.json). Yazarın bilimsel sesi, erdemleri, insanın bütünlüğüne yaklaşımı ve Newroza Kawa’yı kurma amacı bu profil üzerinden korunur.

## Bağlayıcı çalışma ilkesi

Makale, Veysi yê MALA SAF’ın tek yazarlı, özgün, iddialı ve gerekçeli bilimsel çalışması olarak hazırlanır. Kavram, yöntem ve sonuç doğrudan açıklanır. Akıl, mantık, tutarlılık, matematik, kaynak ve araştırma türüne uygun dayanak birlikte değerlendirilir. İnsanın bütünlüğü, adalet, sorumluluk ve kurumsal sonuçlar ilgili araştırma sorusunda gözetilir. Bu çalışma ölçütleri makaleye övgü, profil veya süreç notu olarak eklenmez.

## Rasterast’ın beş işlevinin makale uygulaması

| İşlev | Makaledeki uygulama |
|---|---|
| Xwendin — Okuma | Makalenin sorusu, kaynakları, kavramları, öncülleri ve mevcut bilimsel gövdesini bağlamıyla oku. |
| Şopandin — İzleme / takip | Savı kaynak ve gerekçesine; metni depo, dosya, sürüm ve içerik kimliğine; değişikliği etkilenen kullanımlara bağla. |
| Rexne — Eleştiri | Çıkarımları, karşı örnekleri, alternatif açıklamaları, hesapları, kaynak kullanımını ve anlatımı incele. |
| Nirxandin — Değerlendirme | Yerel makale filtresini uygula; her uygun ölçüt için kapsam, dayanak ve gerekçeli durum kaydet. |
| Sererastkirin — Düzeltme / revizyon | Gerekçeli düzeltmeyi yeni sürüme, çevirilere ve ilgili yayın dosyalarına aktar; son içeriği geri okuyarak doğrula. |

Kabul edilmiş işlev adları ve RED/REVIEW/HIFZ kavramları değiştirilmez. Buradaki inceleme durumları çalışma kayıtlarıdır; yeni ontolojik katman, makale kimliği veya bilimsel kesinlik derecesi oluşturmaz. İnsan veya model sayısı Zanabûn’daki ikinci bilenin tanımı yerine kullanılmaz.

## Her incelemenin kaydı

Makale kimliği, bilimsel sürüm, dil ve incelenen dosyanın değişmez içerik kimliği yazılır. Git kaynağında depo/yol/commit/blob; başka girdide dosya/sürüm/SHA-256 kullanılabilir. Her sonuç ilgili bölüm veya pasaj, denetlenen dayanak ve gerekçeyle eşleşir.

Her ölçüt için UNREVIEWED, PASS, REVISION_REQUIRED, OPEN, NOT_APPLICABLE veya OUT_OF_SCOPE durumu kaydedilir. PASS, gerçekten incelenmiş dayanak ve yer gerektirir. NOT_APPLICABLE ve OUT_OF_SCOPE gerekçesiz kullanılamaz. Kapsamdaki uygulanabilir ölçütlerde eksik, açık veya düzeltme gerektiren konu varken inceleme tamamlandı denmez. Tam makale incelemesinde OUT_OF_SCOPE kullanılarak incelenmeyen alan geçirilmez.

Dil düzeltmesi, çeviri veya yayın eşitlemesi gibi sınırlı bir görev PARTIAL_REVIEW_COMPLETE olarak kendi kapsamıyla kapanabilir; bu kayıt bütün makalenin bilimsel incelemesi yerine geçmez. Sonuç yalnız incelenen sürüm ve içerik kimliği içindir. Yeni değişiklik, etkilenen kontrolleri yeniden açar. Önceki geçerli yazar incelemeleri kendi sürümleriyle korunur; yeni kural onları otomatik olarak iptal etmez. Değişmiş metin için önceki onay son sürüme kendiliğinden aktarılmaz.

## Yirmi dört değerlendirme alanı

| Kimlik | Alan | Gereklilik |
|---|---|---|
| RF01 | Tek yazarlık ve yazar kimliği | Veysi yê MALA SAF tek insan yazardır; anlatım kendi araştırmasının sorumluluğunu taşıyan doğrudan yazar sesidir. |
| RF02 | Araştırma sorusu ve kapsam | Soru, önem, nesne, kapsam ve hedef okuyucunun gerekli ön bilgisi açıkça kurulmuştur. |
| RF03 | Bağımsız katkı | Yeni açıklama, yöntem veya sonuç yakın ilgili çalışmalar ve diğer makalelerle karşılaştırılarak görünürdür. |
| RF04 | Zanistarast kavram ve temel ilişkileri | Hebûn, Zanabûn ve Rasterast ilgili soruda işlevleriyle kullanılmış; Öz/Tek/Yek ile boyut/katman/evre ayrımları korunmuştur. |
| RF05 | Yöntemin kuruluşu | Başlangıç ilişkisi, çözümleme işlemi, ayırt edilen durum ve değerlendirme yolu açıklanmıştır. |
| RF06 | Mantık, itiraz ve karşı örnek | Öncül-sonuç ilişkileri, iç tutarlılık, güçlü itirazlar ve ilgili alternatif açıklamalar incelenmiştir. |
| RF07 | Savın türü ve dayanağı | Tanım, ontolojik veya normatif öncül, türetim, model ve gözlemsel bulgu kendi gerekçelendirme kapsamıyla sunulmuştur. |
| RF08 | Matematik ve ispat | Semboller, birimler, varsayımlar, ispat adımları, nicelikler ve gerekli/yeterli koşullar doğru ve açıklanmıştır. |
| RF09 | Kod, hesap ve model | Parametreler, girdiler, karşılaştırmalar, ilgili kontroller ve yeniden üretim bilgisi kullanılan hesaplamaya uygundur. |
| RF10 | Gözlem ve istatistik | Veri kaynağı, ölçüm, örneklem, analiz, hata ve belirsizlik ilgili ampirik sav için uygundur. |
| RF11 | Normatif ve kurumsal gerekçe | Değer, hak, yetki, kaynak, uygulanabilirlik, yük ve sonuç ilişkileri ilgili öneride açıklanmıştır. |
| RF12 | Tarihsel kaynak ve kronoloji | Kaynak kökeni, bağlam, tarih ve kaynak bağımlılıkları ilgili tarihsel savı taşıyacak biçimde incelenmiştir. |
| RF13 | Literatür ve atıf doğruluğu | İlgili birincil pasajlar incelenmiş, erişim kapsamı doğru tutulmuş, kaynak bilgileri ve savı destekleyen atıf ilişkisi kontrol edilmiştir. |
| RF14 | Dil ve okunabilirlik | Cümle, özne, gönderme, noktalama, kısaltma ve teknik terimler açık ve tutarlıdır. |
| RF15 | Paragraf, terim ve akış | Paragraflar ana düşünceyi geliştirir; kavramların anlamı ve geçiş ilişkileri tutarlıdır. |
| RF16 | Kararlı bilimsel anlatım | İddia dayanağına uygun güçlü ve kesin ifadeyle sunulur; kapsam ilgili yerde özlüdür; gereksiz savunmacı tekrar çıkarılmıştır. |
| RF17 | Bilimsel gövde ile çalışma kaydının düzeni | Sohbet tarihleri, doğrudan talimatlar, başka sohbetin durumu ve gereksiz işlem günlükleri bilimsel anlatıya taşınmamıştır; ilgili bilimsel ve bibliyografik tarihler korunmuştur. |
| RF18 | Başlık, özet, yapı ve sonuç | Başlık, bağımsız okunabilir özet, araştırma türüne uygun ana yapı ve sonuç aynı tamamlanmış katkıyı yansıtır. |
| RF19 | Tablo, şekil ve gösterim | Görseller araştırmaya katkı verir; açıklama, eksen, birim, değer, kaynak ve okunabilirlik kontrol edilmiştir. |
| RF20 | Çeviri eşdeğerliği | Dillerde iddia, koşul, olumsuzluk, nicelik, ispat ve sonuç aynı bilimsel anlamı taşır; anlatım her dilde doğaldır. |
| RF21 | Biçim ve yayın kimliği uyumu | İlgili PDF/Word/HTML/JSON dosyalarında gövde, başlık, yazar, sürüm, DOI, kaynakça, denklem, tablo ve şekil bilgileri eşleşir. |
| RF22 | Dürüstlük ve gerekli beyanlar | Gerçek katkı ve sorumluluk açıklanır; AI desteği gerçek kapsamıyla gerekli yerde özlüdür; gerçekleşmemiş inceleme veya hakemlik ileri sürülmez. |
| RF23 | Hedef yayının koşulları | Dergi hedefi söz konusuysa güncel kapsam, biçim, dil, AI, ön baskı ve diğer ilgili koşullar gerçek kaynakla kontrol edilmiştir. |
| RF24 | Bilimsel içeriğin korunması ve düzeltmenin doğrulanması | Düzenleme bilimsel anlamı korur; bilimsel değişiklikler ayrıca gösterilir; gerekçeli düzeltme son sürüm ve etkilenen kullanımlarda geri okunarak doğrulanır. |

Matematik, hesap, gözlem, normatif gerekçe, tarih, görsel, çeviri ve dergi alanları makalenin gerçek içeriğine ve görevin kapsamına göre uygulanır. Yalnız alan adlarını doldurmak değerlendirme sayılmaz. Yapılmamış deney, okunmamış kaynak, gerçekleşmemiş dil incelemesi veya bağımsız hakemlik tamamlanmış gibi yazılmaz.

## Bilimsel içerik, yazar sesi ve yayın düzeni

Sohbet tarihleri, düzenleme talimatları, başka sohbetin yürüyen durumu ve gereksiz dosya/okuma günlükleri çalışma kayıtlarında tutulur. İçerdikleri kavram makalede kendi tanımı ve gerekçesiyle açıklanır. Tarihsel araştırma, kaynakça, yayın kimliği ve gerekli erişim tarihlerinin bilimsel işlevi korunur. Sırf bütün tarihleri silen bir değiştirme uygulanmaz.

AI desteği gerçek kapsamıyla, yöntemin ve hedef yayının gerektirdiği yerde özlü biçimde açıklanır. Genel ve tekrarlanan süreç açıklamaları bilimsel anlatının önüne geçirilmez. Bilimsel savın dayanağına uygun güçlü ifade korunur; kapsam ve koşullar ilgili yerde açıkça belirtilir.

Düzeltme; öncülü, kavramın anlamını, sonucu veya ispatı değiştiriyorsa bilimsel değişiklik olarak ayrıca gösterilir. Aynı bilimsel gövde ilgili Türkçe, İngilizce ve Kurmancî karşılıklarda korunur. PDF, Word, HTML ve makinece okunabilir dosyalar; yazar, sürüm, DOI ve kaynakça bakımından eşleştirilir. Zenodo, Hebûn–Zanabûn, araştırma sitesi ve Corpus kayıtları gerçek durumla güncellenir; yayınlanmamış veya doğrulanmamış işlem tamamlandı sayılmaz.

Mevcut makale sırası, korunan başvurular, tarihsel alındılar ve DOI aileleri korunur. Bu kuralın kabulü tek başına yeni başvuru, transfer veya ödeme talimatı değildir. İlgili işlemin oturumdaki mevcut açık yetkisi ve güncel koruma kayıtları esas alınır; verilmiş izin aynı kapsam için tekrar istenmez.

## Sohbet başlangıcı ve sonuç bildirimi

1. Kök AGENTS.md, RASTERAST-ARTICLE-POLICY.json ve bu tam metni oku; sürüm 1.0.0 olduğunu kaydet.
2. Güncel makale kimliğini, çalışma sürümünü, kaynak içeriklerini ve aktif görev kapsamını doğrula.
3. Uygun ölçütleri gerçek pasaj ve dayanaklarla incele; gerekiyorsa düzelt ve son sürümde kontrol et.
4. İnceleme kaydını bilimsel gövdeden ayrı tut. Sonuçta incelenen sürümü, tamamlanan kapsamı ve açık kalan işi doğru bildir.

Kuralın depoda veya hafızada bulunması, başka bir sohbetin ya da modelin onu otomatik uyguladığının kanıtı değildir. Başlangıçtaki okuma ve yapılan inceleme kaydı uygulanmayı gösterir. Bu kuralın kabulü 72 makalenin tümünün incelendiği veya geçtiği anlamına gelmez; her makalenin kendi sürümüne ait kaydı tutulur.

## Ayrıntılı yazım ve kalite ölçütleri

## 1. Amaç, okur ve katkı

- Makalenin cevapladığı soru açıkça belirlenir. Girişte okuyucu sorunun önemini ve çözülmemiş yanını görür.
- Makalenin ana iddiası ve katkısı bir veya birkaç açık cümleyle ifade edilir.
- Konunun sınırları ve hedef okuyucunun ihtiyaç duyacağı ön bilgiler belirlenir.
- Önceki çalışmalardan alınan temel, bu makalenin yeni geliştirdiği açıklama, yöntem veya sonuçtan ayırt edilebilir.
- 72 çalışmanın her birinin bağımsız katkısı değerlendirilir. Ana sentezle bağ, ilgili kavram ve yöntem üzerinden kurulur; her makale bütün projeyi yeniden anlatmak zorunda değildir.
- Yenilik iddiası, en yakın ilgili çalışmalarla karşılaştırılarak gerekçelendirilir. “İlk”, “benzersiz” veya “en kapsamlı” gibi öncelik ve üstünlük iddiaları özel araştırma ve dayanak gerektirir.

## 2. Tek yazarlı yazar sesi

- Tek insan yazarın adı Veysi yê MALA SAF olarak korunur. Unvan, kurum veya uzmanlık belgesi uydurulmaz.
- Makale kendi araştırmasını doğrudan anlatır: “Bu çalışma tanımlar”, “Bu çözümleme gösterir”, “Model şu koşulu verir”.
- Tek yazara uygun anlatım kullanılır; gerekli ve dergiye uygun olduğunda birinci tekil şahıs kullanılabilir.
- Yazarın kendi kavramları, dışarıdan bir sohbet katılımcısını yorumlayan sesle sunulmaz.
- Düşüncenin gücü kavramların açıklığı, argümanın sağlamlığı, hesabın doğruluğu ve açıklamanın katkısıyla görünür olur.
- Sonucu elde etmek için gerekli bir koşul açıkça belirtilir. Aynı koşul, tekrar eden genel çekinceler halinde metnin her bölümüne dağıtılmaz.

## 3. Kavramlar ve Zanistarast yöntemi

- Hebûn ontolojisi, Zanabûn epistemolojisi ve Rasterast, araştırmanın ilgili sorusunda nasıl çalıştıkları gösterilerek kullanılır.
- Rabûn ve Mabûn, ilgili yönetim ve ekonomi araştırmalarında kendi kavramsal ve kurumsal kapsamlarıyla ele alınır.
- Yeni kavram ilk gerekli kullanımda tanımlanır. Aynı terim aynı araştırma bağlamında aynı anlamı taşır.
- Öz, Tek, Yek; boyut, katman ve evre gibi ayrımlar korunur. D1–D6, H1–H6 ve L1–L6 sayımları birbirine karıştırılmaz.
- Bir kavramın gündelik anlamıyla araştırmadaki teknik anlamı gerektiğinde ayrılır.
- Kullanılan benzetmenin hangi ortak ilişkiyi açıkladığı belirtilir; farklı alanlar arasında geçişin dayanağı gösterilir.
- Yöntem, başlangıç ilişkisini, yapılan çözümleme işlemini, ayırt ettiği durumu ve sonucunun değerlendirilme yolunu açıklar.

## 4. Dil ve anlatım

| Alan | Uygulanacak ölçüt |
|---|---|
| Açıklık | Özne, eylem ve savın konusu belirgindir. Uzayan cümleler anlamı koruyarak bölünür. |
| Kesinlik | “Bu”, “şey”, “durum”, “sistem” gibi sözcüklerin hangi nesne veya ilişkiye gönderme yaptığı anlaşılır. |
| Paragraf bütünlüğü | Her paragraf bir ana düşünceyi geliştirir; gerekçesini, gerektiğinde örneğini ve argümandaki yerini gösterir. |
| Akış | Cümle ve paragraflar arasındaki neden, koşul, karşılaştırma ve sonuç ilişkileri açıklanır. |
| Doğrudan anlatım | Etken anlatım açıklığı artırdığı yerde tercih edilir. İşlem veya nesneye odaklanmak gerektiğinde edilgen anlatım kullanılabilir. |
| Sözcük ekonomisi | Anlama katkı sağlamayan tekrarlar, dolgu ifadeler ve gereksiz sıfatlar çıkarılır. |
| Teknik terimler | Gerekli terimler tanımlanır; gereksiz jargon ve aşırı kısaltmadan kaçınılır. |
| İddianın fiili | Tanım “tanımlar”, öneri “önerir”, türetim “türetir”, ispat “kanıtlar”, gözlemsel destek “destekler” gibi kapsamına uygun fiille aktarılır. |
| Üslup | Ciddi, kararlı, gerekçeli ve saygılı bir dil kullanılır. Eleştiri sav ve yöntem üzerinden yapılır. |
| Yazım | Noktalama, büyük harf, kısaltma, kaynak biçimi, sayılar, birimler ve matematiksel gösterim tutarlı tutulur. |

Cümleler için keyfî ve bütün dillere uygulanacak sabit bir sözcük sınırı konulmaz. Okunabilirlik anlam, yapı ve okuyucu ihtiyacı üzerinden değerlendirilir. Türkçe, İngilizce ve Kurmancî arasında sözcük sayısı veya cümle yapısı eşitliği aranmaz.

## 5. Makalenin yapısı

Başlık konuyu ve temel katkıyı doğru yansıtır. Özet; soruyu, yaklaşımı, gerçekten elde edilmiş ana sonucu ve bunun önemini bağımsız okunabilir biçimde aktarır. Giriş, problemi ve çalışmanın katkısını kurar.

Ana bölümler araştırmanın türüne göre düzenlenir. Yöntem veya argüman kuruluşu, çözümleme, sonuçlar ve tartışma okuyucunun takip edebileceği sırada sunulur. Her kuramsal makaleye deneysel makale başlıkları zorunlu tutulmaz.

Sonuç bölümü başlangıçtaki soruya cevap verir. Yeni ve gerekçelendirilmemiş bir ana sav sonuçta ilk kez ortaya atılmaz. Devam araştırması önerileri, bu makalenin tamamlanmış katkısından sonra gelir.

Dergiye özgü başlık, özet, kelime sınırı, kaynak biçimi ve ek dosya kuralları, hedef belirlenirken güncel talimatlardan kontrol edilir.

## 6. Çalışma türüne uygun gerekçelendirme

| Çalışma türü | İncelenecek temel unsurlar |
|---|---|
| Ontolojik, epistemolojik ve kavramsal | Kavramların tanımı, öncüller, çıkarım zinciri, iç tutarlılık, alternatif açıklamalar ve karşı örnekler. |
| Matematiksel ve biçimsel | Varsayımlar, tanım kümeleri, nicelik belirteçleri, ispat adımları, sınır durumları ve gerekli/yeterli koşul ayrımı. |
| Deneysel ve gözlemsel | Veri kaynağı, ölçüm, örneklem, uygun karşılaştırma, analiz, hata ve belirsizlik, bulgunun geçerli olduğu kapsam. |
| Hesaplamalı ve model temelli | Modelin kuruluşu, parametreler, başlangıç koşulları, algoritma, karşılaştırma, duyarlılık ve sonucun yeniden üretilebilmesi. |
| Normatif, yönetim ve ekonomi | Değer öncülleri, haklar, yetki, kaynak ve uygulanabilirlik, yüklerin dağılımı, sonuçlar ve düzeltme yolları. |
| Tarihsel ve kaynak incelemesi | Kaynak kökeni, tarihleme, bağlam, bağımlı kaynaklar, karşıt kanıtlar ve yorumun gerekçesi. |

Karışık bir makalede bu gerekçelendirmeler birlikte kullanılabilir. Her ana sav, gerektirdiği dayanakla değerlendirilir. Bir raporlama kontrol listesinin doldurulması, yöntemin bilimsel geçerliliğinin ayrıca incelenmesinin yerine geçmez.

## 7. Matematik, hesap ve veri

- Semboller, değişkenler, birimler ve tanım aralıkları tanımlanır.
- Denklemlerden önce hangi ilişkinin araştırıldığı, sonrasında sonucun ne söylediği açıklanır.
- Varsayımlar ile ispatın sonucu aynı kapsamda tutulur; gerekli ve yeterli koşullar doğru adlandırılır.
- Sınır, sıfır, eşitlik, uç ve karşı örnek durumları ilgili olduğu ölçüde incelenir.
- Hesapta kullanılan parametreler ve veri kaynakları açıklanır. Kod kullanılmışsa yeniden çalıştırmaya yetecek sürüm ve çalıştırma bilgisi sağlanır.
- Matematiksel iddianın ispatı yazıyla verilir; program taramasının neyi kontrol ettiği ayrıca belirtilir.
- Kurulmuş örnekler, sentetik veri ve gerçek gözlemler doğru adlarıyla sunulur.
- İstatistik kullanılan çalışmalarda örneklem, yöntem ve varsayımlar, etki büyüklüğü ve belirsizlik ilgili analize uygun biçimde raporlanır.
- Karşılaştırma ve üstünlük iddiaları açık ölçüt ve uygun karşılaştırma gerektirir.

## 8. Literatür ve kaynak doğruluğu

- En yakın ilgili birincil çalışmalar ve rakip açıklamalar araştırılır; kuramlar kendi anlamlarında aktarılır.
- Atıf yapılan kaynağın ilgili pasajı okunur. Erişimin yalnız özetle sınırlı olduğu bir kaynak, tam metni incelenmiş gibi kullanılmaz.
- Yazar, başlık, yıl, yayın, sayfa ve DOI gibi bilgiler denetlenir.
- Atıf, iliştirildiği savı gerçekten destekler. Bir kaynağın aynı konudan söz etmesi tek başına yeterli değildir.
- Başkasının bulgusu, yazarın yorumu ve yeni makalenin sonucu metinde anlaşılır.
- Kendi çalışmalarına yapılan atıflarda ilgili sürüm ve erişilebilir sabit kaynak seçilir.
- Aynı veriyi veya kaynağı kullanan yayınlar bağımsız kanıt sayısını otomatik olarak artırmaz.
- Kaynak sayısı için keyfî hedef konulmaz; amaç sav için gerekli ve yeterli ilgili literatürü doğru kullanmaktır.

## 9. Şekiller, tablolar ve okunabilirlik

- Her şekil ve tablo bir ilişkiyi, sonucu veya karşılaştırmayı açıklamalıdır.
- Başlıklar, açıklamalar, eksenler, birimler ve kısaltmalar okunabilir olmalıdır.
- Metin, tablo ve şekildeki değerler ve adlandırmalar eşleşmelidir.
- Tablo veya şekil mümkün olduğunca açıklamasıyla birlikte anlaşılmalıdır.
- Görsel düzen mobil ekranda ve baskıda kontrol edilir; metin seçilebilir ve denklemler okunabilir tutulur.
- Sayısal grafikler ve matematiksel diyagramlar gerçek veriden veya açık tanımlardan üretilir.
- Kullanılan üçüncü taraf şekil ve tabloların kaynak ve kullanım koşulları gözetilir.

## 10. Akademik dürüstlük ve beyanlar

Tek yazarlık korunur; kaynakların doğruluğu, sonuçların gerekçesi ve son metin üzerindeki insan sorumluluğu açıktır. Yazarın kendi kuramıyla ilişkisi, finansman, çıkar çatışması, veri/kod erişimi, araştırma etiği ve yapay zekâ desteği gibi beyanlar ilgili olduklarında ve hedef yayının güncel talimatlarına uygun yerde sunulur.

Yapay zekâ katkısı gerçek kapsamıyla, özlü ve açık biçimde açıklanır. Araştırma yönteminin anlaşılması için gerekli kullanım bilgisi yöntemle birlikte verilir. Aynı genel açıklama makale boyunca tekrarlanmaz. Gerçekleşmemiş yazar incelemesi, dil incelemesi veya bağımsız hakemlik yapılmış gibi gösterilmez.

## 11. Çalışma süreci ile bilimsel anlatımın düzeni

- Sohbet tarihleri, doğrudan düzenleme talimatları, dosya aktarımı ve başka sohbetin devam durumu çalışma kayıtlarında tutulur.
- Bu kayıtların içerdiği bilimsel kavram, makalede kendi tanımı ve gerekçesiyle anlatılır.
- “17 Kasım açıklaması”, “14 Aralık yönlendirmesi” gibi ifadeler sırf tarihleri silinerek düzeltilmez; paragrafın bilimsel anlatımı yeniden kurulur.
- Tarihsel bir düşünce gelişimi gerçekten araştırılıyorsa tarihli kaynak incelemesi korunabilir.
- Yayın tarihi, tarihsel olay, kaynakça ve gerekli erişim tarihleri, ilgili bilimsel veya bibliyografik işlevleriyle korunur.
- Kaynak seçimi ve metin çözümlemesinin araştırma için gerekli bilgileri yöntem bölümünde kalabilir; gereksiz okuma ve dosya denetimi günlüğü ana argümanı kesmez.

## 12. Diller ve yayın dosyaları

- Türkçe, İngilizce ve Kurmancî metinler aynı iddiayı, koşulları, gerekçeyi ve sonucu taşır.
- Terimler için tutarlı karşılıklar kullanılır; özel kavramlar gerektiğinde özgün yazımlarıyla korunur.
- Çeviri, ilgili dilde doğal ve akademik olmalıdır.
- Olumsuzluklar, nicelik belirteçleri, zorunluluk/olasılık, gerekli/yeterli koşullar ve matematiksel ilişkiler özellikle karşılaştırılır.
- Başlık, yazar adı, sürüm, DOI, kaynakça, denklemler, tablo ve şekil numaraları dosyalar arasında karşılaştırılır.
- PDF, Word, HTML ve makinece okunabilir metinler aynı onaylı bilimsel gövdeyi taşımalıdır.
- Zenodo, Hebûn–Zanabûn, araştırma sitesi ve Corpus, gerçek yayın ve sürüm bilgileriyle eşleştirilir.
- Mevcut DOI sürüm ailesi, tarihsel yayınlar ve başvuru kayıtları korunarak yeni düzenleme izlenir.
- Bu rehberin hazırlanması, önceki yayınların değiştirilmiş veya yeni metinlerin yazar tarafından son kez incelenmiş olduğu anlamına gelmez.

## 13. Son incelemede tamamlanacak işler

1. Makalenin soru, iddia ve katkısının açık olduğunu doğrula.
2. Kavramları ve ilgili güncel bilimsel kaynakları denetle.
3. Öncül, çıkarım, karşı örnek ve sonuç ilişkisini incele.
4. Kullanılan matematik, kod, veri ve tablo değerlerini ilgili kontrollerle doğrula.
5. En yakın literatürle karşılaştırmayı ve atıfların savı desteklediğini kontrol et.
6. Dil, paragraf akışı, terim ve gösterim birliğini düzenle.
7. Diller arasında sav ve koşul eşitliğini karşılaştır.
8. Başlık, özet ve sonucun son bilimsel gövdeyle uyumunu kontrol et.
9. Gerekli beyanları ve hedef yayının güncel dosya kurallarını tamamla.
10. Son yazar incelemesini ve gerçek sürüm/yayın kaydını doğrula.

Düzeltmelerde mevcut bilimsel içerik korunur. Bir düzenleme öncülü, sonucu veya kavramın anlamını değiştirecekse bu, salt dil düzeltmesinden ayrı bilimsel değişiklik olarak gösterilir.

## Dayanaklar

Ayrıntılı ölçütler, bu konuşmada verilen yazar tercihleri ve aşağıdaki kaynaklardan yararlanılarak geliştirilmiş ve yazarın açık talimatıyla bu çalışma kuralına alınmıştır. Kaynaklar farklı çalışma alanlarına yöneliktir; tek bir derginin veya deneysel araştırma türünün bütün kuralları 72 makaleye aynı biçimde uygulanmaz.

- University of Toronto, University College Writing Centre: [Writing in the Sciences](https://advice.writing.utoronto.ca/types-of-writing/science/). Açıklık, tutarlı paragraf, okuyucu, teknik terimler ve anlatım.
- Iskander ve arkadaşları: [Successful Scientific Writing and Publishing: A Step-by-Step Approach](https://www.cdc.gov/PCD/ISSUES/2018/18_0085.htm). Ana mesaj, başlık, özet, yöntem ve makale bölümlerinin işlevleri.
- EQUATOR Network: [Reporting guidelines](https://equator-network.org/reporting-guidelines/). Araştırma türüne uygun raporlama ve raporlama kontrolü ile yöntem değerlendirmesi ayrımı.
- Royal Society Publishing: [Use of Artificial Intelligence and AI-assisted technologies](https://royalsociety.org/journals/ethics-policies/artificial-intelligence/). Bu yayıncının yazarlık, katkı açıklaması ve yöntemle ilgili kullanım bilgisi kuralları; başka dergiler için kendi güncel talimatları ayrıca okunur.

