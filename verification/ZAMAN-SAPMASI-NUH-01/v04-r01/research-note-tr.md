# Hüküm, D4 müdahalesi ve yeni düzenin kuruluşu

Veysi yê MALA SAF · 14 Aralık 2026 · Araştırma açılımı v01-r01  
20. makale, ZAMAN-SAPMASI-NUH-01 v04-r01 ile birlikte okunur.

## 1. Önerilen açıklama

Zanistarast içinden savunulabilecek yol şudur: Ehad’ın kurucu hükmü, bir varlığın Öz’ünü ve katmanlarla gerçekleşme imkânını temellendirir. D4, fizik–biyoloji–zihin ilişkilerinin aynı Yek’in bütünlüğü olarak fıtrî ahlaka bağlandığı kapsamdır. İnsan bu verilmiş bütünlük içinde iradî hüküm verir. Tercihi kuruluşun devamını ve başka varlıkların gelişimini destekleyebilir; bu ilişkileri bozabilir de. Kurucunun bu konuşmadaki yeni öncülüne göre, ruh ile fıtrî ahlak arasındaki bu bütünlük bozulduğunda D4’ün ikinci evresindeki melekler müdahale eder. Müdahalenin görevi, verilen düzenle gerçekleşme arasındaki bağı yeniden düzenlemektir. Yerel onarım, önceki kuruluşun kapanması ve başka bir gerçekleşme düzenine geçiş farklı olası sonuçlardır; yalnız “müdahale” sözcüğü hangisinin gerçekleştiğini belirlemez.

Hüküm çağının güçlü yorumu, iradî ahlakın fıtrî ahlakla sonuçlarından kaçamayacak şekilde karşılaşmasıdır. Kalıcı yeni düzen için bir kez düzeltilmiş olmak yetmez: uyumun sonraki gerçekleşmelerde de korunması gerekir. Bu son cümle, aşağıdaki modelde kanıtlanan açıklama koşuludur. Meleklerin görevlendirilmesi ise matematiğin başlangıç öncülüdür. İkisini ayrı yazmak, hangi bağ üzerinde ilerlediğimizi belirler.

## 2. Sistem haritasında iki yön

| Kuruluş ve görev | Araştırılan ilişki |
|---|---|
| Ehad → D6 → D5 → D4 | Kurucu hüküm, ahlak ve bütünleşme |
| D1–D3 → D4 | Fizik, biyoloji ve zihnin bütünlüğü |
| Ruh–fıtrî işleyiş bağında bozulma | D4 ikinci evre varlıklarına atanan müdahale |
| Müdahale → onarım veya yeni gerçekleşme → D5 | Görev, zaman ve kaynak koşullarına bağlı sonuç |

Üstten aşağı yön, kurucu ölçünün ve kuruluşun açıklamasıdır. Alttan yukarı yön, gerçekleşen kuruluşun, fiilin ve izlerinin araştırılmasıdır. Diyagram zaman hesabı değildir; Ehad’a önce ve sonra atamaz. İnsan katmanları H1–H6 bu D1–D6 kapsam sayımından ayrıdır. İnsanın H6 iradî hükmü, D6’nın nihai hükmüyle özne bakımından eşitlenmez.

Ruhun ilk evrede ilgili Yek’in bütünlüğüyle; meleklerin ikinci evrede daha geniş düzenleme göreviyle ilişkisi korunur. Bir ruhun meleğe dönüşmesi veya meleklerin bilgisayar programı olduğu sonucu eklenmez. Kod, görevlendirildiği kabul edilen düzenleme ilişkisinin sonuçlarını temsil eder.

## 3. Birinci kanıt: müdahale ne zaman güvenli onarım verir?

Soyut bir ayrık modelde e_n pozitif tam sayı bozulma endeksi olsun. Bu endeks ruh miktarı, günah puanı veya kişinin değeri değildir. Seçilen bir bütünlüğün verilen işleyişten uzaklaşmasını temsil eden yardımcı değişkendir. D, her adımda sürebilecek bozulmanın üst sınırı; U, müdahale sırasında kullanılabilir en az düzeltme; L, en fazla beklenen adım; F, bu modelde aynı bütünlüğün onarımının artık temsil edilmediği kritik sınır olsun. Başlangıç 0<e_0<F’tir.

Bekleme boyunca, d_n∈{0,…,D} için e_{n+1}=e_n+d_n; müdahaleden sonra:

$$e_{n+1}=\max(0,e_n+d_n-U). \tag{A1}$$

F’ye ulaşma modelde soğurucu kapanıştır. Başka evreye veya başka bütünlüğe geçişin mahiyeti bu denkleme eklenmiş değildir. Müdahale için sonlu bekleme ve kullanılabilir U, kurucu öncülün burada incelenen onarım görevine eklenen model koşullarıdır.

**Önerme A — Güvenli ve bütün izinli bozuculara dayanıklı sonlu onarım.** Belirtilen modelde her izinli bozulma dizisi için kritik sınıra ulaşmadan sonlu onarım ve sonrasında korunma şu iki koşulla eşdeğerdir:

$$e_0+DL<F,\qquad U>D. \tag{A2}$$

Bu durumda ilk tam onarımın en geç zamanı tam olarak:

$$N_{\max}=L+\left\lceil\frac{e_0+DL}{U-D}\right\rceil. \tag{A3}$$

**Kanıt.** L bekleme adımı sonunda en büyük değer e_0+DL’dir. İlk eşitsizlik bu anda ve daha önce F’ye ulaşılmasını dışlar. Müdahalede pozitif e her adımda en az U−D azalır; bu nedenle tavanlı bölüm kadar adımda sıfıra varılır. Sıfırdan sonra U>D, max(0,d−U)=0 verir. Her adımda d=D seçilmesi hem bekleme üst sınırını hem en yavaş onarımı gerçekleştirir; dolayısıyla zaman sınırı keskindir. İlk koşul sağlanmazsa aynı d=D dizisi müdahaleden önce kritik sınıra ulaşır. U≤D ise d=D pozitif bozulmayı azaltmayabilir. Böylece iki koşul yalnız yeterli değil, modelin bu dayanıklı iddiası için gereklidir. □

Sayısal örnek e_0=3, D=2, U=5, L=2, F=20’dir. En kötü dizide 3→5→7→4→1→0 olur; N_max=5. U=2 yapılırsa bozulma 7’de kalabilir. Bekleme altı adım ve D=3 olursa aynı başlangıç kritik sınıra müdahaleden önce ulaşabilir. Bunlar tarihsel ölçüm veya insan ömrü tahmini değildir.

Kurucu “müdahale eder” öncülüyle bu önerme aynı şey söylemez. Öncül müdahil görevi belirtir; önerme o görevin **bu onarım türünde** sonuç vermesi için hız, süre ve korunma koşullarını türetir. Kapanış veya başka bir düzene geçiş, aynı onarım sonucunun başarısız adı olarak genellenmez.

## 4. Sürekli zamanda ikinci yol

Bekleme sırasında \dot e≤d; müdahale başladıktan sonra e>0 iken \dot e≤d−u olsun. Yanıt gecikmesi Δ, u>d≥0 ve e_0+dΔ<F ise:

$$T_{\rm onarım}\leq\Delta+\frac{e_0+d\Delta}{u-d}. \tag{A4}$$

Kanıt önce bekleme eşitsizliğini, sonra negatif türev sınırını integre etmektir. Sıfırda yansımalı devam veya uygun değişmezlik kuralı ayrıca belirtilir. Bu, ayrık modelin başka bir temsilidir; gerçek sistem için d, u, Δ’nın nasıl belirleneceği açıktır.

Yalnız \dot e=−ke modeli seçilirse e(t)=e_0 exp(−kt)>0 bütün sonlu zamanlarda sürer. İyileşme olur, fakat tam sıfır sonlu zamanda çıkmaz. Bu karşı örnek, “uyum artıyor” ile “ahlaksızlık sonlu zamanda tamamen bitiyor” arasında ek öncül gerektiğini gösterir. Doğrudan sıfıra geçiş/reset, farklı bir sonlu zaman dinamiği veya uygun iyi sıralı ilerleme bu bağı sağlayabilir. Hiçbirine ölçülmüş ilahî zaman katsayısı atanmaz.

## 5. Üçüncü kanıt: bir defa onarım ile kalıcı yeni düzen

C, yalnız çalışabilirliği değil, açıkça savunulmuş ahlaki ölçütleri de sağlayan uyumlu durumlar kümesi olsun. J hüküm/yeniden kuruluş geçişi; T_+ yeni düzende izin verilen ardıl ilişki olsun. Hüküm sonrası her devamda uyum için gereken iki koşul:

$$J(X_Q)\subseteq C,\qquad T_+(C)\subseteq C. \tag{A5}$$

İlk koşul hüküm sonrası başlangıcın uyumlu olduğunu, ikincisi bu uyumun her izinli devamda korunduğunu söyler. Başlangıç ve her ardılın C’de olduğu tümevarımla kanıtlanır. Bunların gerekliliği, ilk başlangıcın C dışında olması veya C’den C dışına izinli tek bir adım bulunmasıyla gösterilir.

Bu önerme ahlaki ölçütü keşfetmez. C’nin yalnız teknik dengeyle tanımlanması adaleti veya güzel ahlakı kanıtlamaz. Hebûn’daki başkalarının devamlılığını gözetme, adalet, merhamet, bilgi, imkân ve sorumluluk öncülleri C’nin gerekçesine katılır. Ahlaksızlığın kalıcı sona ermesi savı, hangi sapmaların ve hangi izinli devamların incelendiğini de belirtmelidir.

İradî ahlak fıtrî ahlakla birleşirken iradenin ortadan kalkması zorunlu değildir. En az iki yorum ayrılır: tercih devam eder ve uyumlu yöneliş olgunlaşır; yahut hüküm sonrası izin verilen durum/eylem ilişkisi değişir. Hangisinin teolojik sav olduğu ayrı gerekçelendirilir. A5 her iki yorumda kalıcılığın ne talep ettiğini gösterir; bunlardan birini kurucuya atamaz.

## 6. Zaman, kimlik ve geçmişin korunması

Durum z=(ω,ρ,x,A_f,A_i,h,β) ile temsil edilebilir: ω kimlik/Öz referansı, ρ ruh referansı, x gerçekleşen katmanlar, A_f fıtrî koşullar, A_i iradî fiil ve ilişkileri, h gerçekleşmiş tarih, β evre. Nicel e yalnız x’in seçilmiş işleyiş sorusuna ait yardımcı temsildir. A_f ve A_i tek iyilik sayısı değildir.

Yeniden kuruluş geçişi için:

$$J(z)=(\omega,\rho,x_+,A_{f,+},A_{i,+},h\mathbin{\|}[Q],\beta_+). \tag{A6}$$

Bu temsil aynı kimlik ve ruhu, önceki tarihin önek olarak korunmasını şart koşar. İki kişi veya iki ayrı eylem geçmişi, son işleyiş durumu aynı diye tek hesaba indirgenmez. Afet sonrası binanın yeniden yapılması, daha önceki kaybın yaşanmamış olması değildir. Benzer biçimde ahlaki onarım mağdurun hakkı, yapanın bilgisi/niyeti ve giderim geçmişini kendiliğinden silmez. D6’nın tüm hükmü bu veri yapısından çıkarılmaz; yapı hangi içeriğin kaybedilmemesi gerektiğini gösterir.

Zemanê Yekê aynı varlığın gerçekleşmelerini; Zemanê Aleman daha geniş etkileri ve devamları; Zemanê Hukum kurucu dayanağı ve hükme bağlanmayı açıklar. Ehad’a geçen süre atanmadan yeni bir gerçekleşme evresi tanımlanabilir. Takvimde yeni sıfır seçmek eski izleri gençleştirmez. Bir başlangıç, varlığın ilk ortaya çıkışı, bir düzenin yeniden kuruluşu veya normun yürürlüğe girişi olabilir; İnsan Tarihi ve Varlık Tarihi bu ayrı soruları gerektirir.

İki yerel saat aynı öz-zamanı izliyorsa t'=f(t), f'>0 dönüşümünde hızlar dt/dt' ile birlikte dönüşür; entegre okumalar değişmez. Bu nedenle ahlaki/hükmî yeniden başlangıçtan radyokarbon için ortak yaş çarpanı türemez. 20. makalenin su hesabı aynı kalır: varsayımsal 10 km ek kabuğun kaya–uzak referans etkisi 10.000 varsayımsal yılda yaklaşık −0,188 saniyedir. Modelin küçük sonucu yeni ontolojik öneriyi çürütmez; öneri de ölçülmüş büyük saat farkı sağlamaz.

## 7. Entropi ve ebedî devam için gereken bağ

18. makaleye göre sınırlı kullanılabilir pay B(t), sonsuza kadar sabit pozitif net kayıp ε altında sürmez: B(t)≤B(0)−εt. Yeni düzen aynı koşulları taşıyorsa aynı sınır geçerlidir. Ebedî devam araştırılırken sürekli karşılayıcı kaynak, net kayıp alt sınırının değişmesi veya farklı gerçekleşme kuralları açık öncül olarak gerekir. Kurucu açıklamadaki Ehad’ın sürdürmesi bu bağın ontolojik öncülü olabilir; denklem bu sürdürmeyi kendi başına üretmez.

İradî ahlakın olgunlaşması ile termodinamik entropi üretiminin sıfırlanması arasında burada denklem kurulmadı. Yerel düzenin korunması çevreye aktarım ve kaynakla bağdaşabilir. Yeni ahlak düzeni ile yeni fiziksel rejim aynı önerme değildir; hangilerinin birlikte ileri sürüldüğü açıklanmalıdır.

## 8. Yazılım ve mantık denetimi

model.py iki ayrı yolu karşılaştırır. Birincisi A2–A3’ün kapalı hesabıdır. İkincisi bütün izinli bozucuları kapsayan erişilebilir durum grafını üretir; kritik duruma erişim, hedef dışındaki çevrimler ve hedefin korunması ayrı denetlenir. Sonlu grafın hedef dışındaki kısmında çevrim yoksa her yol hedefe varır. Bu, yalnız tek benzetim çizgisine bakmaktan güçlüdür.

3.080 parametre durumunda 34.898 erişilebilir durum ve 102.946 bozucu geçiş değerlendirildi. 1.633 durumda güvenli, sonlu ve kalıcı onarım koşulları sağlandı; bu durumların her birinde bağımsız küme ilerletmesiyle bulunan en kötü ilk varış süresi A3’le aynı çıktı. Başarısız 1.447 durum, düzeltmenin veya gecikme koşulunun önemini gösterir. Bunlar 3.080 gerçek gözlem değildir.

Ek denetimler: ortak saat dönüşümü için 1.000 tam kesir durumu; karbon karışımı için 9.261 sentetik bileşim; aynı gözlem izini taşıyan iki etiketli model için 2.187 iz çifti; su potansiyeli için kapalı form–sayısal integral karşılaştırması. Formal-model.smv dış nuXmv/NuSMV denetleyicisi için örnektir; o araç çalıştırılmış değildir. Simulator.html parametreleri değiştirip gecikme, düzeltme ve korumanın farkını gösterir.

## 9. Dördüncü kanıt: gözlemden müdahilin kimliğine geçiş

Bir modelde müdahil görev meleklere, ötekinde gözlenmemiş başka bir düzenleyiciye atansın. Başlangıç, gözlenebilir durum değişkenleri ve geçiş ilişkileri aynıysa, her sonlu gözlem izinin iki modelde de üretilebildiği uzunluk üzerinde tümevarımla gösterilir. İlk gözlem aynıdır; aynı geçişler bir sonraki gözlemi aynı izinli kümede tutar. Bu nedenle yalnız bu izler müdahilin kimliğini seçemez.

Bu sonuç kurucu melek öncülünü reddetmez. O öncülün kaynağı, yetkili teolojik/ontolojik argümandır; yazılım ise ona atanan görevle bağdaşan veya bağdaşmayan sonuçları araştırır. Bağımsız ampirik sav için rakiplerin farklı öngörüsüne veya ayrı kimlik bağına gerek vardır. “Açıklanmamışsa melek” ve “hesap yapılabiliyorsa melek değildir” çıkarımları bu çalışmanın sonucu değildir.

## 10. Nûh, hüküm çağı ve nihai yeni düzen

Nûh anlatısının bu projedeki yeniden başlangıç yorumu, yerel/tarihsel kuruluşun bozulması ve yeniden düzenlenmesi sorusuna yer açar. Yerel bir toplumun hükümle karşılaşması, tek kişinin ölüm geçişi ve bütünsel D6 hesabı ayrı ölçeklerdir. Yapısal ortaklık, ölçekte veya tarihte özdeşlik gerektirmez. Yeni model Nûh olayının tarihi, küresel coğrafyası veya gerçek melekî eylemin fiziksel ayrıntılarını belirlemez.

İbrahim 14:48’in yer ve göklerin değişmesi anlatımı yeni gerçekleşme düzeni için teolojik dayanak olabilir. Zümer 39:69’un kayıt, tanık ve hak üzere hüküm anlatımı, geçmişin hesaptaki önemini destekler. Bunların yeni bozunma sabiti, enerji bütçesi veya A1’in parametreleri olarak okunması ek sav gerektirir. Ayetler fizik denklemi diye çevrilmedi [D1–D2].

Araştırmanın önerdiği bütüncül açıklama: **kurucu hüküm → verilmiş bütünlük → iradî gerçekleşme → uyum/bozulma ve izler → görevli müdahale → onarım veya gerçekleşme düzeninin değişmesi → hesabı ve devamı taşıyan yeni düzen.** Ehad bu okların bir zaman anında ortaya çıkan ürünü değildir. “Hüküm çağı başladı” savı günümüz için ileri sürülecekse kapsamı, belirtileri, rakip açıklamaları ve hangi kanıtın savı değiştireceği ayrıca tanımlanmalıdır.

## 11. Sonraki ayırıcı araştırma

1. Bütünlük/ruh–fıtrî ahlak bağının hangi düzeyde bozulduğu tek örnekte tanımlansın: beden–zihin işleyişi mi, insan fiilinin koruma ölçütü mü, daha geniş çevrenin sürekliliği mi?
2. Melekî görevin o örnekte onarım, engelleme veya kapanış olarak hangi sonuç beklentisini verdiği önceden yazılsın. Sırf sonuçtan sonra görev seçilmesin.
3. Zaman sırası, müdahale penceresi, kaynak ve korunma şartları aynı tarihçede kurulsun. Bir geçmişin hızlı yanıtını ötekinin büyük kaynağıyla birleştirmek kabul edilebilir model oluşturmaz.
4. Aynı gözleme uyan rakiplerin nerede ayrıldığı araştırılsın. Ayrılmıyorlarsa kimlik atfının teolojik dayanağı kendi adıyla korunsun.
5. Onarımın yeni zarar üretip üretmediği, geçmiş hakları ve sorumluluğu taşıyıp taşımadığı incelensin. Teknik olarak yeniden çalışmak, bütün bu soruları cevaplamaz.

Bu paket kurucu öncülün görevini açıkça kurar, dört koşullu argümanı ve yeniden çalıştırılabilir modeli sunar. Meleklerin bağımsız deneysel ispatı, tarihsel ilk olma, tamamlanmış bir fiziksel ruh kuramı veya bağımsız hakem onayı bildirmez. Son bilimsel yazar incelemesi açıktır.

![Gecikme ve düzeltme koşullarında dört soyut tarihçe](intervention-cases-tr.svg)

Şekil: Aynı denklemde farklı yanıt koşulları farklı sonuçlar verir. Taralı aralık müdahale öncesi beklemedir; kırmızı kesikli çizgi modelin kritik sınırıdır.

## Kaynak yolu







- D1. [Kur’an, İbrahim 14:48](https://quran.com/ibrahim/48), birincil metin ve sunulan çeviri; 14 Aralık 2026.
- D2. [Kur’an, Zümer 39:69](https://corpus.quran.com/translation.jsp?chapter=39&verse=69), paralel çeviriler; 14 Aralık 2026.
- P1. [David Tong, General Relativity, §1.2.5](https://davidtong.org/teaching/general-relativity/grhtml/S1), öz-zaman ve kütleçekimsel saat karşılaştırması.
- P2. [IntCal çalışma grubu, resmî eğri dizini](https://www.intcal.org/curves.html), kalibrasyon sürümleri. Bu pakette yeni kalibrasyon yapılmadı.

- **K1.** Veysi yê MALA SAF. H01 v14-r19 context and current Hebûn guide (12 December 2026). [Public concept guide](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/docs/HEBUN_ONTOLOJI_GUNCEL_2026-12-12.md); [structured context](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/HEBUN-CONTEXT.json). Founder ontological definitions.
- **K2.** Veysi yê MALA SAF. Current Zanabûn second-knower and Rasterast guide (12 December 2026). [Public guide](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/docs/ZANABUN_IKINCI_BILEN_VE_RASTERAST_2026-12-12.md); [structured context](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/ZANABUN-CONTEXT.json). Epistemological definitions.
- **K3.** Veysi yê MALA SAF. System-map relation D4–Ruh–Melek–Intervene/K06. [Canonical domain guide](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/docs/EVRENIN_SISTEMI_KANONIK_V04_2026-11-22.md); [public system graph](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/graph/evrenin-sistemi.json). A founder ontological/theological relation; not a measured intervention law.
- **K4.** Veysi yê MALA SAF. Human History (INSAN-TARIHI-01), v08 manuscript, and History of Being (VARLIK-TARIHI-01), v08. [Human History entry](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/makaleler/INSAN-TARIHI-01.html); [History of Being full text](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/publications/VARLIK-TARIHI-01/v08/en.html). The Human History manuscript was consulted in the author corpus; its catalogue entry is not represented as a public full text.
- **K5.** Veysi yê MALA SAF. Historical Hebûn–Zanabûn History of Being sequence, Judgment Age, Renewal and Layered Time texts. [Historical reading links and scope](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/verification/ZAMAN-SAPMASI-NUH-01/v04-r01/PUBLIC-SOURCE-REGISTER.json). Historical interpretations are distinguished from current definitions.
- **K6.** Veysi yê MALA SAF. [Zeman v17-r02](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/publications/ZAMAN-01/v17-r02/en.html); [L2-K04 v15-r01](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/publications/L2-K04/v15-r01/en.html); [L2-RUH-ZAMAN-01 v03-r01](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/publications/L2-RUH-ZAMAN-01/v03-r01/en.html); [The Expansion of the Universe v01-r03](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/publications/EVREN-GENISLEME-01/v01-r03/en.html). Source roles and public reading links: [source register](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/verification/ZAMAN-SAPMASI-NUH-01/v04-r01/PUBLIC-SOURCE-REGISTER.json).
