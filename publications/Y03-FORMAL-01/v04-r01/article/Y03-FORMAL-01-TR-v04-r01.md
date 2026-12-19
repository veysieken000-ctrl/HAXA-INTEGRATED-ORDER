# Zanistarast İşleçlerinde Bileşim, Düzeltilebilir Doğrulama ve Sonlanma

Veysi yê MALA SAF

## Öz

Bu çalışma, Zanistarast araştırmasında farklı görevler üstlenen beş işlecin hangi koşullarda denetlenebilir bir işlem zinciri oluşturduğunu inceler. Model, aşama tiplerini, başarılı, başarısız ve belirsiz dönüşleri, rapor izini ve değerlendirme bağlamını açıkça tanımlar. Yalnız başarılı dönüşte devam eden bileşim birleşmelidir ve boş izli birimi vardır. Uçtan uca koşul korunumu her işlecin yerel sözleşmesine ve aşamalar arasındaki geçiş yüklerine bağlıdır. Rasterast açısından kanıt ve karar geçmişi korunurken yeni dayanakla güncel bir kabul yeniden incelenebilir. Sonlu pozitif gerekçe kurallarının en küçük kapanışı köksüz döngülerden kabul üretmez. Aynı kural kümesinde bir kök kaldırıldığında destek kaybeden savlar, kaldırılan kökten erişilebilenlerle sınırlıdır. Zincirin sonlanması için yerel işlemlerin dönüş sınırı veya kendi adımları sonlu olan kesilebilir bir yorumlayıcı kullanılır. Çalıştırılabilir ek, birleşme için 8.192 karşılaştırma ve pozitif kapanış için 4.096 model dahil olmak üzere tanımlı sonlu denetimleri yeniden üretir. Bulgular, tip uyumu, gerekçe korunumu, kararın düzeltilebilirliği ve çalışma sınırının hangi varsayımlar altında birlikte sağlanabildiğini gösterir.

**Anahtar sözcükler:** Zanistarast, tipli bileşim, Rasterast, gerekçe kapanışı, düzeltilebilir doğrulama, sonlanma.

## 1. Araştırma sorusu

Bir araştırma kaydının ontolojik tutarlılığı, dayandığı bilgi, kaynak gereksinimi, uygulama yetkisi ve son değerlendirmesi farklı sorular içerir. Bu soruların aynı araştırmada yer alabilmesi, ilk işlemin çıktısının sonraki işlemin girdisine uyduğu veya yürütmenin biteceği konusunda tek başına bir gerekçe sağlamaz. Üstelik yeni kanıt geldiğinde bir hükmü yeniden incelemek gerekebilir. Araştırma sorusu şudur. Beş işleç hangi arayüz, dayanak ve yürütme koşullarında birlikte çalışabilir ve daha önce verilmiş bir kararın geçmişi korunurken güncel kabul hangi koşullarda yeniden açılabilir?

Bu soruya, önceki biçimsel incelemedeki işleç ve koşul ayrımlarını açık bir modelde işleterek cevap veriyorum. Rasterast çalışmasının kaynak ve çıkarım ayrımı, L6-02'nin tip, kapanış ve kararlılık çözümlemesi ve A25'in durum ile puan ayrımı modelin dayanaklarıdır. Bu makalenin katkısı, yerleşik biçimsel tekniklerle beş aşamalı belirli bir sözleşmede dört yükü birlikte karşılamaktır. Bunlar yürütme bileşimi, koşul korunumu, yeni dayanakla yeniden inceleme ve sınırlı dönüş koşuludur. Başarı, çalışma boyunca yalnız ilgili aşamanın açıkça belirlenmiş koşullarına göre kullanılır.

## 2. Zanistarast çerçevesi ve matematiksel nesneler

Hebûn varlık, kuruluş ve ontolojik tutarlılık sorusunu taşır. Zanabûn, bilenin belirli bir nesneye yönelimiyle elde ettiği sonucun hangi dayanakla bilgi olarak kabul edilebildiğini araştırır. Mabûn ihtiyaç ve kaynak ilişkilerine, Rabûn yetki ve yönetim koşullarına yönelir. Rasterast, Xwendin, Şopandin, Rexne, Nirxandin ve Sererastkirin işlevleriyle kaynağın okunmasını, dayanağın izlenmesini, itirazın incelenmesini, sonucun değerlendirilmesini ve gerekçeli düzeltmeyi birbirine bağlar (ANA-SENTEZ-01, §§2, 5–6, 8; H03, §§1–3). Zanabûn’da ikinci bilen, ulaşılan sonucun doğruluk karşılığının kesinleşmesini ifade eder (H02, §3.2). Bir değerlendiricinin kabulü, kayıtlanabilir bir işlemdir. Bu kabulün bilimsel değeri, sonucun ilgili nesne ve kanıtla doğruluk ilişkisine bağlıdır. Her girdide OK üreten bir denetleyici bir kabul etiketi üretir, fakat etiketten alan doğruluğuna köprü kurmak için ayrıca sağlam bir ölçüt gerekir.

H, Z, M, B ve S harfleri sırasıyla kayıt üzerinde bu beş soruya karşılık gelen biçimsel aşamaları belirtir. Sıra, kaydın ontolojik koşullarını inceleme, gerekçeyi değerlendirme, kaynak planı hazırlama, yetkiyi denetleme ve son raporu değerlendirme işidir. M'nin bir plan üretmesi ile B'nin uygulanabilir yetki vermesi ayrı sonuçlar doğurur. Biçimsel modelin nesneleri kayıtlar, aşama koşulları ve yorumlayıcı adımlarıdır. Ehad, kurucu hüküm, kozmik boyutlar ve insana ilişkin katmanlar, Zanistarast Sentezi'ndeki kendi kapsamlarında ele alınır.

Bir değerlendirme bağlamı $\kappa$ hedef kimliğini ve bilimsel sürümü, kullanılabilir kanıt kesimini, ölçütü, işleç sürümlerini ve yetkiyi sabitler. $X_0$ başlangıç kayıtlarının kümesidir. $X_1,\ldots,X_5$ ardışık aşamalardan geçmiş, farklı etiketli kayıt kümeleridir. Etiket tip yönünden uygunluğu gösterir. Bir aşamanın koşullarını gerçekten sağlama yükü ayrıca temellendirilir. Sonlu rapor dizileri kümesine $W$, gerekçeli başarısızlık ayrıntılarına $E$, belirsizlik ayrıntılarına $U$ diyelim. Bir dönüşün tipi şöyledir.

$$
\operatorname{Res}(X)=(X\sqcup E\sqcup U)\times W.
$$

Ayrık toplamın etiketleri $\operatorname{OK}(x)$, $\operatorname{FAIL}(e)$ ve $\operatorname{UNKNOWN}(u)$ biçimindedir. Başarılı dönüş sonraki uyumlu aşamaya değer sağlar. Başarısızlık belirli bir şartın ihlalini kaydeder. Belirsizlik, tamamlanmamış kontrolü, yetersiz kanıtı veya yürütme sınırını bildirir. Son iki etiket zinciri durdurur ve kendisine kadar üretilen izi taşır. Hiç dönmeyen bir hesap bunların dışında kısmi yürütmedir. Sonlu dönüşü ayrıca güvenceye almak gerekir.

## 3. Bileşim ve başarılı zincirde koşul korunumu

$f:X\to\operatorname{Res}(Y)$ ve $g:Y\to\operatorname{Res}(Z)$ sonlu sonuç döndüren, raporlanmamış dış yan etkisi bulunmayan işlemler olsun. $f(x)$ durdurucu etiket taşıyorsa $g$ çağrılmaz. $f(x)$ başarılıysa $g$ onun değerini alır. Rapor dizileri çalışma sırasıyla art arda eklenir.

$$
(g\star f)(x)=\operatorname{bind}(f(x),g).
$$

Bileşimin birleşmeli olduğunu göstermek için $f,g,h$ zincirindeki ilk durdurucu dönüşün yerini ele alalım. $f$ durdurucuysa iki parantezleme de yalnız $f$'nin sonucunu ve raporunu döndürür. $f$ başarılı ve $g$ durdurucuysa iki parantezleme de aynı iki aşamayı çağırır ve izleri aynı sırayla ekler. İlk iki aşama başarılıysa $h$ aynı girdiyi alır. Son etiket, son değer ve sıra aynıdır. Sonlu dizi eklemesinin birleşmeli olmasıyla sonuç elde edilir.

$$
h\star(g\star f)=(h\star g)\star f.
$$

$\eta_X(x)=(\operatorname{OK}(x),[\,])$ birimidir. Önce uygulandığında aynı girdiyi boş iz ile taşır. Sonda uygulandığında başarı değerini korur ve durdurucu bir etiket sonrasında çağrılmaz. Birleşme parantezlemenin etkisini açıklar. İşlem sırasını değiştirmek ayrı bir koşuldur. Örneğin $f(x)=x+1$, $g(x)=2x$ için $g(f(1))=4$ ve $f(g(1))=3$ elde edilir. Moggi'nin değer ile etkili hesap ayrımı, başarılı devam ve raporun birlikte ele alınmasını anlamlandıran yöntemsel dayanaktır (Moggi, 1991, §§1–2).

Bir işleç $T(x)=(y,q)$ biçiminde durum ile puan veriyorsa eşik $q$ üzerine uygulanır. Durum $y$ sonraki aşamaya ancak ilgili önkoşulu sağladığında geçebilir. Örneğin iki aşama da aynı kayıt tipini kabul ederken gerekli izin alanı boş olabilir. Alanın açıkça ihlal edildiği durumda FAIL, izin henüz doğrulanamadığında UNKNOWN verilir. $q$ değerinin $[0,1]$ aralığında olması olasılık yorumu için kalibrasyon sağlamaz. Zorunlu koşul $J$ ile puan eşiği ayrı değerlendirilir. Kabul $J\land q\geq\tau$ gerektiriyorsa $q=1$, $J$ yanlışken kabul üretmez. Nicel puanı bulunmayan işlem de uygun kanıt ve koşulla değerlendirilebilir.

Yerel sözleşme $i$. aşamaya girişte $P_i$ ile $J_{i-1}$ koşullarını varsayar. Başarılı dönüş doğru $X_i$ tipindeki bir değer verir, $\kappa$'yı korur ve $J_i$'yi sağlar. $P_{i+1}$, $J_i$'den çıkarılmalı veya geçişte ayrıca denetlenmelidir. Başlangıç koşulları verildiğinde, her adımın başarılı olduğu bir zincirde bu sonuçlar tümevarımla aktarılır ve $J_5$ elde edilir. Bu, Hoare'ın önkoşul ve sonkoşulla akıl yürütmesinin bu arayüze uygulanmasıdır (Hoare, 1969, §§3.3, 4). $J_5$ bir alan savıysa etiketin o savı desteklemesi için yerel sınamaların yeterliliği de gerekçelendirilir.

## 4. Düzeltilebilir doğrulama ve destek hesabı

$L_t$ değerlendirme olaylarının tarihsel dizisini, $D_t$ güncel karar görünümünü göstersin. Her olay hedefi, değerlendirme bağlamını, dayanakları, itirazı ve sonucu kaydeder. Yeni olayı eklemek, eski dizinin önek olarak kalmasını sağlar.

$$
L_{t+1}=L_t\mathbin{\Vert}\Delta_t .
$$

$D_t$, etkin bağlamdaki güncel desteği gösterir. Bir sav $c$ yalnız $g$ dayanağıyla destekleniyorsa ve sonraki değerlendirmede $g$'nin yeterliliği geri çekiliyorsa, $L_{t+1}$ eski kabulü ve yeni inceleme kararını birlikte taşır. Başka yeterli yol kalmadığı durumda güncel karar açık olur. Aynı $\kappa$ ve girdiyle deterministik yeniden hesap aynı sonucu üretebilir. Aynı değerlendirme olayının günlüğe yeniden eklenmesini önlemek için ayrıca bir olay kimliği ve yinelenen kayıt denetimi gerekir. Değişen bağlamdaki yeniden değerlendirme ise yeni bilginin etkisini gösterir. Bu ayrım, gerekçeli inanç değişimi ve teori revizyonu üzerine Doyle (1979) ile Alchourrón, Gärdenfors ve Makinson'ın (1985) çalışmalarından yararlanır. Buradaki kayıt mekanizmasının kapsamı değerlendirme geçmişi ve açık destek koşullarıdır.

Sonlu sav kümesi $V$, aynı bağlamda ayrıca gerekçelendirilmiş kökler $B\subseteq V$ olsun. Kurallar $\mathcal R$ içindeki $(S,c)$, $S\neq\varnothing$ öncüllerinin birlikte $c$ sonucunu desteklediğini belirtir. Önkoşullar aynı değerlendirme bağlamında birlikte kullanılabilmelidir. Destek şu yinelemeyle hesaplanır.

$$
K_0=B,\qquad K_{n+1}=K_n\cup\{c:(S,c)\in\mathcal R\text{ ve }S\subseteq K_n\}.
$$

Dizi artandır. Her sıkı adım en az bir yeni sav eklediği için en çok $|V|-|B|$ sıkı artış olabilir. Bir sonraki eşitlik kontrolünde durulur. $B$'yi içeren herhangi bir kapalı $C$ kümesi için $K_0\subseteq C$'dir. $K_n\subseteq C$ olduğunda $K_{n+1}$'deki yeni savların öncülleri $C$'de bulunur ve kapalılık sonuçları da $C$'ye alır. Böylece sabit nokta $K^*$, $B$'yi içeren en küçük kapalı kümedir. Birbiriyle bağdaşmayan iki sav için ayrı kökler varsa her birinin destek durumu ayrı hesaplanabilir. Çelişki, bağdaşmaz öncüller ve olumsuz kurallar kendi çözümleme koşullarını gerektirir. Pozitif kuralların en küçük sabit noktayla yorumlanması, van Emden ve Kowalski'nin (1976, §6) çalışmasıyla doğrudan ilişkilidir.

$\{a\}\to b$ ve $\{b\}\to a$ kurallarında kök bulunmadığında $K^*=\varnothing$ olur. $a$ için bağımsız yeterli kök verildiğinde $b$ eklenebilir. Kuralların alan açısından sağlamlığı ve köklerin doğruluğu, kapanış üyelerinin doğruluğu için ayrıca gerekir. Aynı kaynağa bağımlı iki kayıt iki bağımsız kök olarak sayılamaz.

Tek kök $g$ kaldırıldığında ve kurallar değişmediğinde destek kümesi ancak küçülebilir. Kaldırılan $g$'den erişilebilirlik, etkilenebilecek savları üstten kapsar. Bunu görmek için eski kapanışta bulunup yenisinde bulunmayan bir $c$ seçelim. $c$ kaldırılan kökse sıfır uzunluklu erişim yeterlidir. $c$ bir kuraldan gelmişse seçilen sonlu türetimin en az bir öncülü yeni kapanışta eksiktir. Bu öncülün daha erken türetimine dönerek sonunda kaldırılan köke varılır. Dolayısıyla $g$'den $c$'ye öncül-sonuç yolu vardır. Erişilen her sav destek kaybetmeyebilir. Örneğin $a$ ve $b$ ayrı ayrı $c$'yi destekliyorsa, $a$ geri çekildiğinde $b$ yolu kalabilir. Kural veya kapsam değiştiğinde yeni bağımlılıklar ayrıca değerlendirilir.

## 5. Sonlanma ve sınırlı yürütme

Her aşama çağrısı uygun girdide en çok $b_i$ temel adımda dönerse ve geçişlerle rapor işlemlerinin toplam sınırı $b_0$ ise zincir için şu üst sınır geçerlidir.

$$
T\leq b_0+\sum_{i=1}^{5} b_i .
$$

İşlem sayısı en çok beştir ve durdurucu etiket daha az çağrıya yol açabilir. Yerel sınır varsayımı esastır. Sonlanmamış bir $s$ durumunu tekrar $s$'ye dönüştüren tek aşama, sonlu sayıda aşama yazmanın tek başına sonlanmayı güvenceye almadığını gösterir.

Kesilebilir yorumlayıcı sonlu doğal sayı $F$ ile çalışır. Her dönen mikro adım bütçeden bir birim düşürür. Yorumlayıcı, başlangıçta ve her dönen adımın ardından önce tamamlanmış sonuç olup olmadığına bakar. Sonuç $F$. adımda çıkarsa korunur. Tamamlanmamış durum bütçesiz kaldığında UNKNOWN verilir. $F=0$ iken hazır bir sonuç kabul edilebilir, fakat yeni adım çalıştırılamaz. Böylece en çok $F$ mikro adım çalışır. Doğal sayılardaki azalma iyi temellenmiş sonlanmanın basit bir örneğidir (Dershowitz ve Manna, 1979). Kesilemeyen ağ çağrısı veya sınırsız alt hesap bir mikro adımın içine konduğunda sayaç dönüşü garanti edemez. Yeniden denemeler için de sonlu bir sayaç veya ayrı bir iyi temellenmiş azalma gerekir.

Kapanış algoritmasında $L=\sum_{(S,c)\in\mathcal R}|S|$ toplam öncül sayısıysa, sabit maliyetli küme üyeliği altında doğrudan taramanın öncül denetimi maliyeti $O((|V|-|B|+1)L)$ ile sınırlıdır. Tam kümeyi her turda kopyalayan veya karşılaştıran bir uygulamada ayrı kayıt maliyeti oluşabilir. Bu hesap, biçimsel kapanışın tarama yükünü verir. Kaynak okuma, günlük büyümesi ve gerçek hizmet zamanları kendi ölçümlerini gerektirir.

## 6. Yeniden üretilebilir sonlu denetimler

`Y03-FORMAL-01-v04-r01-checks.py` adlı standart Python eki, bu modelin sonlu örneklerini denetler. İki giriş değerinden OK(0), OK(1), FAIL ve UNKNOWN'a giden 16 tablo fonksiyonunun üçlüleri, her iki girişte $16^3\times2=8192$ birleşme karşılaştırması verir. İki birim yönü $16\times2\times2=64$ eşitlik üretir. Beş aşamada dört sabit sonuç ve iki başlangıç değeriyle $4^5\times2=2048$ durum incelenir. Başarılı izin beş adımı ve ilk durdurucu etiketten sonra çağrı yapılmadığı kontrol edilir. Ayrıca iki doğrudan kısa devre ve 30 aşama etiketi çifti incelenir. Bu çiftlerin beşi uyumlu, yirmi beşi uyumsuzdur.

Üç sav üzerinde, sonucu kendi öncüllerine koymayan dokuz pozitif kuralın 512 altkümesi ve sekiz kök seçimi $512\times8=4096$ model verir. Her modelde ileri yineleme, bütün kapalı üst kümelerin kesişimini bulan ayrı hesapla karşılaştırılır. 6.144 tek kök kaldırma durumunda gerçek destek kaybının erişilebilirlik kümesi içinde kaldığı kontrol edilir. Bir doğrulama örneği tarihsel kabul kaydının korunup güncel görünümün yeniden açılmasını, altı puan örneği de zorunlu koşulun uygulanmasını sınar. İki makineye 0 ile 20 arasındaki bütçeler uygulanınca 42 yürütme durumu elde edilir.

Dört adlandırılmış örnek, zincirin tamamının başarısını, ikinci aşamada duruşu, yedi adımda bütçesi dolan bir makineyi ve köksüz iki sav döngüsünü gösterir. 42 durumun içinde, tamamlanan makinenin tam son adımda ürettiği sonucu koruyan bütçe sınırı da denetlenir. Pozitif kapanış taramasında eşitlik denetimi dahil en çok üç tur görülür. Beş ayrı gerekçe tanığı, köksüz öz-döngü ve alternatif yol gibi sınır durumlarını ayrıca sınar. Sonlu taramalarda bildirilen karşılaştırmalarda uyuşmazlık gözlenmedi. Kod ve kapalı küme referansı farklı hesap yolları kullanır. Bu sonuçlar tanımlı girdilerde yazılım davranışını denetler. Genellik, ilgili analitik ispatların varsayımlarıyla sınırlıdır.

## 7. Sonuç

Zanistarast işleçlerinin bir zincir oluşturması açık giriş ve çıkış tipleri, koşullu devam ve denetlenebilir yerel sözleşmeler gerektirir. Sonlu izler çalışma sırasını koruyarak birleşir. Her başarılı adımın sağladığı koşul, bir sonraki aşamanın giriş yüküyle bağlandığında zincir sonucu gerekçelendirilebilir. Rasterast'ta önceki kararın gerekçesi geçmişte izlenebilir kalırken, güncel kabul yeni kanıta göre yeniden incelenebilir. Pozitif destek modeli köksüz döngü, alternatif gerekçe ve erişime bağlı yeniden inceleme arasındaki farkı biçimsel olarak gösterir. Yerel dönüş sınırları veya gerçekten kesilebilir sonlu bütçe tamamlandığında sonuç ya da gerekçeli belirsizlik alınır. Bir araştırma işleminin bu sınırlar içinde denetlenebilmesi, hem gerekçenin niteliğini hem yöntemin nerede yeniden işletileceğini görünür kılar.

## Kaynakça

- Alchourrón, Carlos E., Peter Gärdenfors ve David Makinson. 1985. “On the Logic of Theory Change: Partial Meet Contraction and Revision Functions.” *Journal of Symbolic Logic* 50(2), 510–530. https://doi.org/10.2307/2274239
- Dershowitz, Nachum ve Zohar Manna. 1979. “Proving Termination with Multiset Orderings.” *Automata, Languages and Programming*, LNCS 71, 188–202. https://doi.org/10.1007/3-540-09510-1_15
- Doyle, Jon. 1979. *A Truth Maintenance System*. MIT Artificial Intelligence Laboratory, AI Memo 521. https://hdl.handle.net/1721.1/5733
- Hoare, C. A. R. 1969. “An Axiomatic Basis for Computer Programming.” *Communications of the ACM* 12(10), 576–580, 583. https://doi.org/10.1145/363235.363259
- Moggi, Eugenio. 1991. “Notions of Computation and Monads.” *Information and Computation* 93(1), 55–92. https://doi.org/10.1016/0890-5401(91)90052-4
- van Emden, Maarten H. ve Robert A. Kowalski. 1976. “The Semantics of Predicate Logic as a Programming Language.” *Journal of the ACM* 23(4), 733–742. https://doi.org/10.1145/321978.321991
- Veysi yê MALA SAF. *Zanistarast Sentezi*. ANA-SENTEZ-01 v07-r01, §§2, 5–6, 8.
- Veysi yê MALA SAF. *Bilim ve Toplumda Rasterast*. H03 v14-r01, §§1–3.
- Veysi yê MALA SAF. *What Can Be Combined? Types, Units and Boundaries in the Zanistarast Models*. L6-02 v03, §§2, 5–6.
- Veysi yê MALA SAF. *The Mabûn Economic Model: Time, Place, Institutional Development, and the Protection of Individual Capacity*. A25 v04, §7.1.
- Veysi yê MALA SAF. *Zanabûn Epistemolojisi*. H02 v13-r01, §3.2.
