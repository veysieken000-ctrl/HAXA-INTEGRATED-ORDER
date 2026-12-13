## Güncel sıra kararı · 13 Aralık 2026

Kurucu yeni 16. Evrenin Genişlemesi konusunu ekledi. Güncel sayım 72: 36 Zanistarast ve 36 Newroza Kawa. ZS 16–35 sırası 17–36 oldu; özgün kimlikler ve NK kayıtları değişmedi. 12–15 dergiye gönderilmeyen açık araştırma kaynaklarıdır. Yeni 16 yalnız konu ve 18 soru programıdır. Eski sayımlar aşağıda tarihçedir. Güncel üretici 72 kaydı, ZS 1–36 sırasını ve 36 NK kaydını denetler.

## 13 Aralık 2026 — güncel kurucu sırası

Toplam 72 çalışma: 36 Zanistarast ve 36 Newroza Kawa. EVREN-GENISLEME-01, bilimsel sırada 16. Önceki 16–35 sıraları 17–36 oldu; kalıcı kodlar, özgün 1–58 numaraları ve eski sürümler değişmedi. 12–15 dergiye gönderilmeyecek araştırma kaynaklarıdır. Aşağıdaki tarihsel 71/35/36 ifadeleri bu güncellemeden önceki durumu kaydeder.

## Güncel dil kapsamı · 13 Aralık 2026

[Kalıcı site/dil kuralı](../SITE-LANGUAGE-POLICY.json): İngilizce + Türkçe + Kurmancî tam metinler bu .org araştırma sitesinde birlikte sunulur; yeni Türkçe ilave diğer vitrine veya .com yüzüne otomatik aynalanmaz. Zenodo İngilizce kalır. Aşağıdaki ortak konu yerleşimi kuralı bu dil kapsamına göre uygulanır.

# Makale yerleşim kuralı · 12 Aralık 2026

Kurucunun onayladığı düzen: **konu bağlantısı → alt konu → kalıcı makale girişi → yayımlanmış HTML tam metin**. Gerektiğinde bir alt konu daha açılır. Hebûn ana makalesi Hebûn altında, ilişkili çalışmalar da ilgili diğer başlıkların altında bulunur. Rasterast bilim ve toplum alt bağlantılarıyla aynı düzende yer alır.

- Toplam **71** kayıt korunur: **35 Zanistarast**, **36 Newroza Kawa**. Özgün 1–58 numaraları, kodlar ve kimlikler değişmez. Adayların C kodları özgün kimlikleriyle tutulur.
- H03 yalnız Zanistarast içinde sayılır. Newroza Kawa ve ilgili konu sayfaları aynı H03 girişine bağlantı verir. Çapraz bağlantılar yeni makale veya ikinci bir kayıt oluşturmaz.
- Zanistarast’ın yedi bölümü ve mevcut 1–35 sırası korunur. Newroza Kawa konu grupları gezinme içindir. Site yerleşimi bilimsel geliştirme veya dergi gönderim sırasını değiştirmez.
- `publication-catalog.json` bu yerleşimin tek veri kaynağıdır. Her makalenin sabit adresi `makaleler/KIMLIK.html` biçimindedir. Konu, sürüm ve dil bağlantıları buradan üretilir. Yeni açık sürüm eklendiğinde aynı giriş güncellenir; sürümlenmiş eski metin, atıf ve DOI kaydı korunur.
- Yayımlanmamış tam metin veya geliştirme başlığı yayımlanmış gibi gösterilmez. Giriş bağlantısı çalışır; tam metin durumu açıkça yazılır. Çeviri yapılmadıysa dil bağlantısı üretilmez.
- Doğrulama dosyaları yalnız **zanistarast-ai-native-model** deposunda tutulur. Hebûn–Zanabûn vitrini ve makaleler bu dosyalara tıklanabilir kaynakça bağlantısı verir; dosyaları çoğaltmaz.
- Özel gönderim alındıları, e-postalar, hesap bilgileri ve dergi hedefleri kamu kataloğuna aktarılmaz.
- Ana sayfadaki etiket düğmeleri, makale kartları ve vitrin aynı konu dizinine bağlanır. Çalışan eski konu adresleri uygun yeni konu girişine gider; tarihsel arşiv korunur.

Güncelleme ve denetim:

```sh
python3 scripts/build-publication-navigation.py
python3 scripts/build-publication-navigation.py --check
```

Denetim 71 benzersiz girişi, 35/36 ayrımını, Zanistarast sırasını, konu ve sürüm bağlantılarını, HTML yerleşimini ve yerel bağlantı hedeflerini kontrol eder. Bu denetim bilimsel hakemlik veya makalelerin ampirik doğrulaması değildir.
