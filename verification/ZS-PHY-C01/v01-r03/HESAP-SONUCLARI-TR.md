# ZS-PHY-C01 — Hesap sonuçları ve sınama kapsamı

Veysi yê MALA SAF · v01-r03 · 13 Aralık 2026

36 koşullu matematik/uygulama denetimi geçti. Bu sayı, farklı deneylerin veya ontolojinin 36 kez doğrulanmasının sayısı değildir. Hesaplar belirtilen varsayımların sonuçlarını inceler. [Kod](CALCULATION.py), [birleşik sonuç](CALCULATION-CHECK.json), [kuantum/ışık](QUANTUM-LIGHT-CHECK.json) ve [akışkan özdeşlikleri](DARK-FLUID-CHECK.json) birlikte okunur.

## 1. Kuruluş ve kayıt

İdeal iki durumlu kuantum örneğinde ρ₊ ve I/2, Z ölçümünde aynı dağılımı; X ölçümünde farklı dağılımları verir. Durumların normu/pozitifliği ve ölçüm etkilerinin tamlığı hesaplandı. Sonlu n bağımsız ideal denemede karışık durumdan art arda + gelme olasılığı 2^−n'dir. Gerçek aygıt çalıştırılmadı.

Coulomb yaklaşımında e^−r/a radyal fonksiyonu için a=ℏ²/(μk) konulduğunda E=−μk²/(2ℏ²) ve sıfır özdeğer artığı elde edildi. Bu, bağlı durum örneğidir; ilk atomun fiilî oluşumu veya çevreden yakalanma süreci hesaplanmadı.

500 nm varsayımsal vakum dalga boyu için tam SI sabitleri kullanılarak enerji yaklaşık 2,47968 eV bulundu. Bu sayı bir spektrum ölçümü veya kaynağın ontolojik kimliği değildir.

## 2. Karanlık dönüşümün koşullu hesabı

Seçilmiş uzaysal düz GR/FLRW örneğinde, pozitif basınçsız madde ve serbest izotropik relativistik ışınım altında iç Q aktarımı toplam süreklilikte iptal olur. İvme parantezi ρ_m+2ρ_r'dir. Homojen kanonik alanın w<−1/3 koşulu ise pozitif toplam enerji altında V>2K'dır; toplam kozmik ivmede diğer bileşenler de önemlidir. Bu iki açıklama aynı model değildir.

Q=γHρ_m için tam çözümler ile DOP853 sayısal ODE çözümü karşılaştırıldı. Seçilmiş boyutsuz başlangıç yoğunlukları m₀=0,8 ve r₀=0,2; a aralığı [1,20]; 241 değerlendirme noktasıdır. γ=1'in logaritmalı sınırı ayrıca sembolik olarak kontrol edildi.

| γ | En büyük bağıl sayısal fark | q aralığı — ek sabit yoğunluk yok |
|---:|---:|---|
| 0 | 2,22 × 10^−10'dan küçük | 0,50617–0,60000 |
| 0,2 | 2,34 × 10^−11'den küçük | 0,60000 (yuvarlamayla) |
| 1 | 1,20 × 10^−10'dan küçük | 0,60000–0,88224 |
| 2 | 5,85 × 10^−10'den küçük | 0,60000–0,98864 |

q<0 hızlanmadır. Bu dört örnekte ek sabit yoğunluk olmadan q≥0 bulundu. γ=0,2 örneğine Λ benzeri 0,7 sabit yoğunluk ve p=−ρ ilişkisi eklenince q yaklaşık −0,05882 ile −0,99984 arasında oldu. Bu parametreler gözlemden seçilmedi; negatif basınç katkısının görevini göstermeye yarar.

![Koşullu enerji aktarımı ve ivme](conditional-transfer.svg)

Bu sonuç, “ışıksız süreç olabilir” ile “bu süreç karanlık enerjiyi açıklar” savları arasındaki ek gereği belirginleştirir. Bütün etkileşen karanlık sektörleri dışlayan genel bir sonuç değildir. Scherrer'in k-essence modeli ayrıca kuramsal karşılaştırmadır; burada onun sayısal çözümü yapılmadı.

## 3. Yıldızın parçalanması ve ufuk ölçeği

Newtoncu mertebe hesabında r_t≈R_*(M/m_*)^(1/3) ve dönmeyen kara delik için r_s=2GM/c² kullanıldı. Nominal Güneş yarıçapı 6,957 × 10⁸ m ve nominal Güneş kütle parametresi 1,3271244 × 10²⁰ m³/s² tam dönüşüm değerleri olarak alındı. Gerçek Güneş'in kusursuz bilinen fiziksel değerleri oldukları ileri sürülmez.

| M / nominal Güneş kütlesi | Newtoncu r_t/r_s | Yorum |
|---:|---:|---|
| 10⁴ | 507,52228 | Mertebe ölçeği |
| 10⁶ | 23,55710 | Mertebe ölçeği |
| 10⁷ | 5,07522 | Ufka yaklaşan ekstrapolasyon; görelilik önem kazanır |
| 10⁸ | 1,09342 | Güvenilir parçalanma/yakalanma eşiği değil |
| 10⁹ | 0,23557 | Aynı formülün sınırlı ekstrapolasyonu |

Formel eşitlik yaklaşık 1,14336 × 10⁸ nominal Güneş kütlesindedir. Bu, dönme ve relativistik yakalanma hesabının yerine geçen gerçek Hills kütlesi sonucu değildir. Kaynak Kesden'in de vurguladığı gibi yaklaşım ufka yakın güvenilmezleşir.

![Yaklaşık gelgit ölçekleri](tidal-scales.svg)

Hesap yıldızın kuruluşunun çözülmesiyle ufku geçmesinin farklı sorular olduğunu gösterir. Atomların, çekirdeklerin veya iç kuantum durumun son bileşimi hesaplanmadı.

## 4. Tekrar çalıştırma ve sınırlar

CALCULATION.py kendi dizinindeki quantum_light.py ve dark_fluid.py dosyalarını çalıştırır; sonuç JSON'larını ve SVG çizimleri yeniden üretir. NumPy, SciPy, SymPy ve Matplotlib gerekir. Paket sürümleri birleşik sonuçta yazılıdır. build_diagrams.py için Graphviz dot gerekir.

İnek için metabolik bütçe, yeni canlı deneyi, kara delik içi benzetimi, astronomik ham veri analizi veya kozmolojik veri uyumu yapılmadı. Kavramsal bağların denetlenmesi [Rasterast incelemesinde](RASTERAST-REVIEW.md), açık fiziksel köprüler [soru defterinde](DUGUMLER-VE-ACIK-SORULAR-TR.md) izlenir.
