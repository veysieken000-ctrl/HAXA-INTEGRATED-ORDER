# Savın ve Aktarım Yolunun Kabulü: Kaynak, Kayıt ve Kod Hataları

Veysi yê MALA SAF

## Öz

Bir bildirimin sadakatle iletilmesi, bildirimin olayla uyumunu kendi başına kurmaz. İki sapma birbirini götürdüğünde kusurlu bir yoldan doğru sonuç da çıkabilir. Bu çalışma, olayla örtüşmeyi, aktarım sadakatini ve kabul gerekçesini Zanistarast çerçevesinde ayrı kanıt soruları olarak inceler. Sabit kodlu ikili modelin 16 atamasından sekizi doğru son değer verir. Bunların ikisinde yol kusursuz, altısında iki sapma vardır. Aynı denemenin gönderim ve alım sınırlarını eşleştirmek kanal sapmasını belirler. Sınır değerleri kaydedilirken sapmışsa kayıt paritesi hakkında hangi bilginin mevcut olduğu bu belirlenebilirliği değiştirir. Olay referansındaki belirsizlik, kaynak değerlendirmesini açık bırakırken geçerli bir kanal karşılaştırmasına izin verebilir. Bileşen referansı eksik olduğunda, önerilen inceleme tasarımı saptama oranının erişilebilen alt ve üst sınırlarını verir. Rasterast açısından hangi hükmün hangi ilişkiyi denetlediği, hükmün dayanağında ve düzeltme kaydında gösterilir.

**Anahtar sözcükler:** Zanabûn, Rasterast, savın kabulü, aktarım sadakati, kaynak izi, parite, kısmi belirlenebilirlik.

## 1. Araştırma sorusu ve kapsam

Açık bir kapının kapalı olarak bildirildiğini düşünelim. Bildirim değişmeden ulaşırsa kanal görevini yerine getirmiş ve kaynak olay hakkında yanlış bir değer üretmiştir. Alıcı kapalıyı yanlış kodla açık okursa son bildirimi olayla uyuşur. Kişi doğru bir sonuç söylemiş olsa da bu sonucu üreten yol iki yerde sapmıştır. Aynı sonuç, açık kapının baştan doğru bildirilip sadakatle iletildiği ve doğru çözüldüğü bir yoldan da çıkabilir.

Araştırma sorusu şudur. Bir değerlendirici olayı, savı veya ara kayıtları incelerken **verdiği kabul hangi ilişkiyi gerekçelendirir?** Sorunun yanıtı savın nesnesini, zamanını, sürümünü, kod sözleşmesini ve hedeflenen ilişkiyi belirlemeyi gerektirir. Aynı sözcüklerle dile getirilen iki bildirim farklı denemelere veya olay özelliklerine gönderimde bulunabilir. Bir dosya birden çok sav taşıyabilir. Mesaj, sav, deneme ve değerlendirme sayıları bu nedenle farklı çözümleme birimleridir. Bu çalışmanın katkısı, belirli bir hata hakkında neyi ayırmaya yetecek kaydın gerektiğini sonlu bir yol üzerinde göstermektir.

## 2. Savın ve kanıtın yapısı

Hebûn, olayın ve içindeki ilişkilerin varlık dayanağını ele alır. Bir kişinin kapıyla ilgili bildirimi, kapının durumunu meydana getirmez. Zanabûn, bilenin belirli nesneye yönelimiyle elde ettiği sonucun doğruluk karşılığını araştırır. Teknik anlamıyla ikinci bilen, bu karşılığın kesinleşmesini ve bu nedenle kabulünü anlatır (H02, §3.2; ANA-SENTEZ-01, §5.1). *Zanayê Nirxîner*, değerlendiren bilen, kayda erişen ve savın dayanaklarını inceleyen insandır (A06, §§2.1–2.3). Onun itirazı veya kabulü, gözlem ve çıkarımın hangi özelliğini gerçekten denetlediği üzerinden kanıt değeri kazanır.

**Örtüşme**, ileri sürülen değerin ilgili olay özelliğine uyup uymadığıdır. **Sadakat**, gönderim ile alımın aynı deneme ve kod koşullarında nasıl ilişkilendiğidir. **Kabul gerekçesi**, incelenen örtüşme veya sadakat savının belirli alternatifleri hangi kanıtla dışlayabildiğidir. Bir önceki karar korunurken güncel destek yeniden açılabilir. Rasterast, Xwendin, Şopandin, Rexne, Nirxandin ve Sererastkirin ile bu yargının dayanağını okur, kaynağını izler, karşı örneğini inceler, kapsamını değerlendirir ve gerektiğinde düzeltir (H03, §§5–6; ANA-SENTEZ-01, §6).

Shannon (1948, giriş), seçilen mesajın varışta yeniden üretilmesini bir mühendislik sorusu olarak kurar. Dengeli bir ikili bildirimin her iki değeri de eşit oranda görülüyorsa, bütün bitler korunduğunda ve bütün bitler terslendiğinde çıkış dağılımı aynı olabilir. Bu gözlem kanalın hangi işlemi yaptığını belirlemeye yetmez. Gettier'in (1963, s. 121–122) ilk örneği de bir savı doğru yapan durum ile ona ulaşmada kullanılan gerekçenin ayrılabileceğini gösterir. İkili model bu ilişkinin bir yönünü, doğru son değerin kusurlu yolla birlikte bulunabilmesini, açıkça gösterir.

## 3. Sabit kodlu model ve belirlenebilirlik

Olayın ilgili özelliği $X$, gönderilen kaynak bildirimi $R$, alınan sinyal $Y$, alıcının ileri sürdüğü değer $P$ olsun. Sabit sözleşmede sıfır ve bir aynı özelliğin iki durumunu gösterir. $s,c,d$ sırasıyla kaynak, kanal ve kod çözme sapmasıdır. İlgili bitin sıfır olması uyum, bir olması tersleme anlamına gelir. Dışlayıcı veya işlemi $\oplus$ ile gösterildiğinde model şöyledir.

$$
R=X\oplus s,\qquad Y=R\oplus c,\qquad P=Y\oplus d .
$$

Yerine koyma ile $P=X\oplus s\oplus c\oplus d$ elde edilir. Böylece $P=X$ olması, üç sapmanın paritesinin çift olmasıyla eşdeğerdir. Üç sapmanın sekiz deseninden biri sıfır, üçü ikişer sapmalıdır. $X$ iki değer alabildiği için 16 atamada 8 doğru son değer bulunur. Bunların 2'si uyumlu yol, 6'sı iki sapmalı yoldur. Sayım bir olasılık dağılımı varsaymaz.

Tam ve doğru eşleştirilmiş kayıtlar eldeyse, $R\oplus X$ kaynak sapmasını, $Y\oplus R$ kanal sapmasını, $P\oplus Y$ kod çözme sapmasını geri verir. Yalnız $X$ ile $P$ ölçüldüğünde toplam parite bilinir. Hangi bileşenin saptığı için ayrı sınır karşılaştırmaları gerekir. $X$ ile $P$ sabitken her $R,Y$ çifti bir tam geçmiş belirler. Çünkü her çift için $s,c,d$ bu üç karşılaştırmadan çıkar.

| Aynı olaya ve son değere eklenen kanıt | Bağdaşan geçmiş | Kanal sapması |
|---|---:|---|
| Ara sınırlar yok | 4 | Açık |
| Yalnız gönderilen değer | 2 | Açık |
| Yalnız alınan değer | 2 | Açık |
| Eşleştirilmiş iki sınır değeri | 1 | Belirli |
| Gerekçelendirilmiş doğrudan sınır karşılaştırması | 2 | Belirli |

İki ham sınır değerinin alt kümeleri içinde, ek kısıt konmadığında $c$'yi geri getiren kayıt aynı denemenin tam çiftidir. Ham değerler saklanmamışsa, gerçekten aynı sınırları karşılaştırdığı gerekçelendirilmiş $M=R\oplus Y$ kaydı da yeterlidir. Bu kayıt kanal sapmasını verir. İki sınır bitini birlikte tersine çevirmek $M$'yi koruduğu için bitlerin ayrı değerleri açık kalır.

Aynı sav yeniden gönderilebilir. İlk sadık denemede $R=Y=0$, ikinci sadık denemede $R=Y=1$ olsun. İlk gönderimi ikinci alımla birleştirmek görünürde tersleme üretir. İki inceleyicinin aynı karışmış günlüğü okuması hatayı ortaklaştırabilir. Eşleştirme bu nedenle sav kimliği yanında deneme kimliğini, sürümü, kodu ve yakalama konumunu gerektirir.

## 4. Kayıt hataları ve belirsiz referanslar

Gönderim ve alım sınırları kayda alınırken $a$ ve $b$ bitleri kadar sapmış olsun. Okunan değerler $\tilde R=R\oplus a$ ve $\tilde Y=Y\oplus b$ olur. Görünen uyumsuzluk şöyle ayrışır.

$$
\Delta=\tilde R\oplus\tilde Y=c\oplus a\oplus b .
$$

Ek kanıt dahil mevcut kayıtlarla bağdaşan geçmişlerde $a\oplus b$ için izinli değerlerin kümesine $B$ diyelim. Küme boş olmadığında mümkün kanal değerleri, her $q$ değeri için $c=\Delta\oplus q$ alınarak bulunur. $B$ tek elemanlıysa kanal sapması belirlenir. İki elemanlıysa aynı görünen fark iki karşıt kanal durumuyla bağdaşır. Bunun sebebi, verilen bir kayıt çifti ile her izinli $a,b$ seçiminin gerçek $R,Y$ değerlerini geri vermesidir. Kaynak veya kod çözme hakkında ek kısıt varsa $B$ bütün öncüllere göre yeniden kurulur. Boş bağdaşan küme, kaydın ve öncüllerin tutarsızlığını gösterir.

Doğru sınır kayıtları $B=\{0\}$ verir. İki sınır birlikte ters yazıldığında $a=b=1$ ve yine $B=\{0\}$ olabilir. Her iki kayıt ayrı ayrı yanlış olsa da aralarındaki ilişki kanalı belirleyebilir. Öte yandan, kayıtlı $1,1$ çifti hem doğru kayıtlı sadık $1,1$ ile hem de bir kayıt sapması altında terslenen $1,0$ ile bağdaşır. Eşit görünen kayıt, kayıt sapmalarının ortak paritesi bilinmediğinde tek başına sadakat kanıtı sağlamaz. İleri sürülen doğrudan karşılaştırma kaydı $m=c\oplus e$ biçiminde hatalı olabiliyorsa ve $e$ belirsizse, yine iki kanal durumu mümkündür.

Olay referansı da belirsiz olabilir. Değerlendiricinin eriştiği referans $\hat X=X\oplus u$ olsun. Doğru sınır değerleri altında şu karşılaştırmalar elde edilir.

$$
R\oplus\hat X=s\oplus u,\qquad
P\oplus\hat X=s\oplus c\oplus d\oplus u,\qquad
Y\oplus R=c .
$$

Bilinmeyen $u$, kaynak ve son sav için görünürdeki örtüşmeyi değiştirebilir. Eşleştirilmiş kanal karşılaştırması $X$'e bağlı olmadığı için sadakat yargısı yine kurulabilir. Kodun kendisi belirsizse, ham değerlerin kopyalanması ile onların aynı olgu hakkında aynı anlamı taşıması ayrı ayrı incelenir. Kararlaştırılmış gösterim dönüşümü varsa karşılaştırma ortak gösterim üzerinden yapılır.

## 5. İnceleme düzeni ve sonlu denetimler

Bir inceleme düzeni tek değerlendiriciyi, aynı malzemeyi kullanan iki değerlendiriciyi ve belirli bir hata için ek erişim kazanan bir değerlendirme yolunu karşılaştırabilir. Sonuncusunun yararı hedef hataya ilişkin ayırıcı kanıttan doğar. Sav, deneme ve kaynak sürümü baştan kaydedilir. Referans hükmü, değerlendiricinin gördüğü kayıtlar, takip süresi ve karar durumu ayrı tutulur. Ortak kaynak ve yöntem, analizde bağımlılık olarak ele alınır.

Ortak referansla doğruluk durumu belirlenen savların kümesi $S$, bu kümede referansa göre yanlış olanların kümesi $F$, takip süresinde usulün kabul ettiği $S$ içindeki savların kümesi $A$ olsun. Pozitif paydalarda $|F\cap A|/|F|$ yanlış savların ne kadarının kabul edildiğini, $|F\cap A|/|A|$ kabullerin ne kadarının yanlış olduğunu ölçer. Referansı belirsiz olanlar ayrı sayılır. Referansı belirli olup değerlendiricinin kararı açık kalan bir sav $S$ içinde ve uygun olduğunda $F$ içinde kalır. Payda sıfırsa oran tanımsızdır. Saptama ve yanlış işaret oranları da her bileşen için ayrı referans gerektirir.

Bütün kapsam içi denemelerde işaret kararı bilinsin. Referansın doğruladığı $D>0$ kusurun $T$'si işaretlenmiş olsun. Kusur durumu belirsiz olanlardan $U_1$'i işaretli, $U_0$'ı işaretsiz olsun. Bilinmeyen kusur durumları başka bir öncülle kısıtlanmadığında tam kümenin keskin saptama oranı sınırları şöyledir.

$$
\frac{T}{D+U_0}\leq\text{saptama oranı}\leq\frac{T+U_1}{D+U_1}.
$$

Belirsiz denemelerden gerçekten kusurlu olanlar arasında işaretli sayı $x$, işaretsiz sayı $y$ ise tamamlanmış oran $(T+x)/(D+x+y)$'dir. İşaretli kusur eklemek oranı düşürmez, işaretsiz kusur eklemek yükseltmez. Alt uç $x=0,y=U_0$, üst uç $x=U_1,y=0$ ile elde edilir. $D=4,T=3,U_1=2,U_0=4$ alınırsa değerlendirilen alt kümenin oranı $3/4$, erişilebilen uçlar $3/8$ ve $5/6$ olur. On beş sayım tamamlaması 13 ayrı rasyonel değer verir. Uçlar erişilebilir kesirleri sınırlar. $D=0$ durumunda sıfır payda ayrıca ele alınır.

`L2-ENF-v08-r01-checks.py` adlı Python doğrulama eki, v07 modelindeki temel sonuçları yeniden üretir. 16 yol ataması, 64 sınır kayıt geçmişi, 32 olay referansı geçmişi ve dört gerekçesiz karşılaştırma geçmişi sonlu olarak denetlenir. Eksik referans sınırları 972 parametre durumundaki 11.907 tamamlama ile karşılaştırılır. Yeni ek, kayıt hatalarının 15 boş olmayan izin profili altında 240 sabit uç grubunu ve aynı uçlara sahip farklı sadık denemelerin sekiz sıralı yanlış eşleştirmesini de denetler. Bu sekiz eşleştirmenin tümü görünürde bir uyumsuzluk üretir. Sonuçlar tanımlı sonlu alanlardaki sayımları doğrular. İnceleme usulleri henüz saha verisiyle karşılaştırılmamıştır.

## 6. Sınırlar ve uygulamaya ilişkin sonuçlar

Aynı denemenin iki kaydının belirlenmesi için deneme kimliği, sav ve kod sürümü, yakalama sınırı ve kayıt oluşturan işlem görünür olmalıdır. W3C PROV-DM, kaynak izi için varlık, etkinlik, fail ve türetme ilişkilerini tanımlar (Moreau ve Missier, 2013, §§2, 5). Bir kaydın nasıl türetildiğini belirtmek, yakalamanın maddi doğruluğunu ayrıca inceleme gereğini ortadan kaldırmaz. Saltzer, Reed ve Clark'ın (1984) uçtan uca dosya denetimi örneği, bir hedef kopyasının bütünlüğünü sınama yolunu gösterir. Aynı baytlarla kaydedilen savın olgusal dayanağı ayrı bir inceleme konusudur.

Gerekçeli bir kabul kaydı, hangi savın hangi kapsamda incelendiğini, hedef hatayı, alternatif geçmişi ve karara neyin dayanak olduğunu açıklar. Güvenilir bir olay referansı daha sonra ortaya çıkarsa doğru sav desteklenebilir. Eski kaynak ve kod çözme sapmaları tarihçede korunup düzeltilebilir. Teknik sadakat, olgusal örtüşme ve düzeltmenin sonradan uygulanmış olması üç ayrı sonuçtur. Her biri için aynı kayıtta farklı kanıt tutulabilir.

Model tek bitli, sabit kodlu ve belirlenimcidir. Çok değerli ölçümler, kalibrasyon farkları, raporlanan belirsizlikler ve meşru gösterim dönüşümleri, burada kullanılan tersleme modelini genelleştiren ayrı değişkenler ister. Gerçek bir inceleme karşılaştırmasında değerlendirici deneyimi, önceki kararların görünürlüğü, takip süresi ve kaynak bütçesi ölçülmelidir. Kurulan dışlama koşullarını sahada gözleyebilmek için referans değerlendirmenin hangi kanıta dayandığı da incelenmelidir. Yeni ölçüm geldiğinde kapanmış bir kararın yeniden açılabilmesi bu ayrımların bilimsel işlevlerinden biridir.

## 7. Sonuç

Bir savın doğru çıkması, onu taşıyan bütün aşamaların uyumlu işlediğini belirlemez. Aynı denemenin güvenilir sınırları bilindiğinde kanal sadakati ayrı olarak belirlenebilir. Kayıtların kendisinde hata varsa hangi kayıt paritelerinin desteklendiği açıklanmalıdır. Olay referansının belirsizliği kaynak hükmünü açık bırakabilir ve aktarım karşılaştırmasına engel olmayabilir. Zanabûn doğruluk karşılığı ile insanın değerlendirme kararını kendi işlevleriyle ele alır. Rasterast, kabulün neye dayandığını ve bir hata saptandığında hangi aşamanın yeniden incelenmesi gerektiğini izlenebilir kılar. Böylece savın kabulü ile aktarım yolunun kabulü aynı dosyada kaydedilebilir ve her birinin gerekçesi ayrı denetlenebilir.

## Kaynakça

- Gettier, E. L. (1963). Is justified true belief knowledge? *Analysis, 23*(6), 121–123. https://doi.org/10.1093/analys/23.6.121
- Moreau, L. ve Missier, P. (Ed.). (2013). *PROV-DM: The PROV Data Model*. W3C Recommendation, §§2 ve 5. https://www.w3.org/TR/2013/REC-prov-dm-20130430/
- Saltzer, J. H., Reed, D. P. ve Clark, D. D. (1984). End-to-end arguments in system design. *ACM Transactions on Computer Systems, 2*(4), 277–288. https://doi.org/10.1145/357401.357402
- Shannon, C. E. (1948). A mathematical theory of communication. *Bell System Technical Journal, 27*, 379–423, 623–656. https://doi.org/10.1002/j.1538-7305.1948.tb01338.x
- Veysi yê MALA SAF. *Zanistarast Sentezi*. ANA-SENTEZ-01 v07-r01, §§5–6. https://doi.org/10.5281/zenodo.25201252
- Veysi yê MALA SAF. *Zanabûn Epistemolojisi*. H02 v13-r01, §§3.2, 8.1–8.3. https://doi.org/10.5281/zenodo.25213436
- Veysi yê MALA SAF. *Bilim ve Toplumda Rasterast*. H03 v14-r01, §§5–6. https://doi.org/10.5281/zenodo.25215323
- Veysi yê MALA SAF. *İkinci Bilen ve Belirli Bir Hata*. A06 v11-r01, §§2.1–2.3, 3.5–3.6. https://doi.org/10.5281/zenodo.25405295
