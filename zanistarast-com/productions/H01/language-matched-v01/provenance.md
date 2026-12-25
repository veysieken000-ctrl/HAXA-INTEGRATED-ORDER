# H01 — Üç dilde kısa denemenin metin ve kaynak izi

**Kaynak: H01 v15-r01 · Ana anlatım: tr-v01 / B01 · Görsel taban: motion-visual-v01 r03**

Bu paket aynı kısa anlatım ve sekiz sahnenin Türkçe/Türkçe, English/English ve Kurmancî/Kurmancî sürümleri içindir. Yeni makale, düşünce deneyi veya bilimsel iddia eklenmez. Akademik özet seslendirilmez.

## Metinlerin kaynağı

| Dil | Alınan metin | Doğrulanan kapsam |
|---|---|---|
| TR | Onaylı `ANLATIM-METNI.md` §1'in 1., 3., 4., 5. paragraflarını taşıyan mevcut `captions-source.json` | 10 birim, 122 sözcük; mevcut Türkçe cümleler değiştirilmedi. |
| EN | Aynı denemenin mevcut İngilizce `captions-source.json` metinleri | 10 birim, 156 sözcük; yeniden çevrilmedi. |
| KU | Mevcut 84 saniyelik sesin `audio-sample-v01/script.json` Kurmancî metni | 10 birim, 176 sözcük; mevcut kayıt korunur, yeniden ses üretimi yapılmaz. |

Her üç dilin cue kimlikleri ve başlangıç/bitişleri aynı mevcut zaman kaynağından aynen alındı. `captions-source.json` SHA-256: `55300e6e2525449fe20ffa705693ae92972dbe1cfb2e9c16d57c465420a5e614`.

TR/EN üretimi için dört bölüm hedefi **0–23,3 / 23,3–43,4 / 43,4–65,2 / 65,2–84 saniye** olarak kaydedildi. Bunlar 23,3 / 20,1 / 21,8 / 18,8 saniyelik üretim bölümleridir; mevcut 10 cue zamanını değiştirmez. TR/EN metinleri 84 saniyelik kısa anlatım hedefi içinde ele alınabilir; yeni seslerin gerçek süresi ve cümle hizası kayıttan ölçülmeden tamamlandı sayılmaz.

## Akademik kaynak ve kavram denetimi

Kesin kaynak kaydı `21ac9523c8156a9a9cd56f2b766c54c4eb8b3479` commitindeki H01 v15-r01'dir. Bu adımda üç dildeki akademik metinlerin §§1–2 başlangıç, kaynak, bireysel aidiyet ve yöntem ayrımları GitHub üzerinden karşılaştırıldı:

- [Türkçe kaynak](https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/21ac9523c8156a9a9cd56f2b766c54c4eb8b3479/publications/H01/v15-r01/H01-TR-v15-r01.md)
- [English source](https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/21ac9523c8156a9a9cd56f2b766c54c4eb8b3479/publications/H01/v15-r01/H01-EN-v15-r01.md)
- [Çavkaniya Kurmancî](https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/21ac9523c8156a9a9cd56f2b766c54c4eb8b3479/publications/H01/v15-r01/H01-KU-v15-r01.md)

Kurmancîde çavkaniya sazker, tekîtî, yekparebûn, aîdiyet ve berpirsiyarî kaynak görevleriyle korundu. Ehad, Öz, Tek ve Yek'in adları veya yerleşik anlamları yeniden tanımlanmadı. Ehad fiziksel kaynak nesnesi veya sınıflama katmanı yapılmaz; ortak toprak/su yerel destek örneği olarak kalır. Ontolojik öneri, kavramsal temsil ve gözlemsel bulgu birbirinin yerine konmaz. Aidiyet örneği, bir sözün bütün koşullarda aynı yükümlülüğü koruduğu iddiasına çevrilmez; sorumluluk görselleri araştırılacak soruları taşır.

## Grafik sözlüğü ve üretim kuralları

`renderer/visual-keys.json` içindeki **41 anahtar** her dilin `locales.*.visuals` sözlüğünde eksiksiz bulunur. TR değerleri r03'ün aynı metinleridir; EN/KU aynı etiketlerin çevirileridir. HEBÛN, Veysi Eken, A/B ve kesin kaynak kimliği/konumu özel ad veya izleme kimliği olarak korunur. Sözcükler aynı sahnelerin bilgi görevini taşır; farklı bir veri veya sonuç eklemez.

- **34:** Kaynak/sahne/çeviri bağı ve konuşma altyazısının kaynak bandından ayrı görevi korunur; telaffuz ve anlamsal senkron açık kalır.
- **35–36:** Gerekçelendirilmiş hareketli açıklama formatı korunur. Görsel, gerçekleşmiş saha başarısı veya belgesel yer kaydı sayılmaz.
- **37–38:** Kesin H01 kimliği/sürümü, aynı ana soru ve kısa anlatım kullanılır; bitmiş hazırlıklar yeniden başlatılmaz.
- **39–40:** Mevcut örnek sunucusuzdur; yeni yüz, oyuncu veya dudak eşleme eklenmez. Kullanıcının sonraki açık üç dil talimatı, aynı örneğin konuşma ve grafik dilini eşleştirir.

## İnceleme durumu

JSON yapısı, 10 birimin kaynak metin/zaman eşliği ve her dilde 41 grafik anahtarı denetlendi. Bu, iç metin ve kaynak izi kontrolüdür. EN/KU yeni grafik çevirileri yazar değerlendirmesine açıktır. Her yeni dil sürümünün gerçek okuma, telaffuz, grafik okunurluğu ve anlamsal eşzaman incelemesi bekler. Dosyaların hazırlanması ses üretimi, final yazar kabulü veya genel yayın kararı değildir.
