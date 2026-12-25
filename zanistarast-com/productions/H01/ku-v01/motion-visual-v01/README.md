# H01 — sunucusuz hareketli görsel deneme v01

**2026-12-25 · H01 v15-r01 · B01 · 84 saniye · render r03**

Yazarın güncel yönüyle sekiz sahneli sunucusuz hareketli grafik/pano ve açıklayıcı canlandırma üretildi. Su, yaprak, dal, zaman izi ve ilişki öğeleri sahne içinde hareket eder. Mevcut Kurmancî kayıt korunur; English / Türkçe / Kapalı altyazı seçenekleri aynı özel izleme sayfasında bulunur.

[40. karar](../../../../../docs/zanistarast-com/40-h01-presenter-free-motion-trial.md), güncel B01 örneğini `additionalTrialRevision: 1`, `parentPlanRevision: 1` olarak izler. Onaylı kaynak/metin/senaryo, önceki ses ve ana plan1 hazırlıkları yeniden başlatılmaz. Sunucu, yüz, özel portre, avatar ve dudak eşleme bu üretimde kullanılmaz; önceki sunucu kayıtları tarihî olarak korunur.

Kaynak H01 v15-r01 §§1–3.2'nin kamusal B01 anlatımıdır. Grafikler Hebûn'un kavramsal çerçeve önerisini açıklayan temsillerdir; yeni deneysel kanıt veya ontolojik kaynağın fiziksel görüntüsü değildir. Kısa ek açıklamalar bu kapsamı olumlu ve sade ifadelerle belirtir.

- `scene-plan.json`: sekiz sahnenin kaynak/altyazı ve zaman bağı.
- `render_motion.mjs`: hareketli vektör görüntü üretimi.
- `assemble_motion.py`: mevcut AAC ve EN/TR altyazılarla MP4 birleştirme.
- `captions-source.json`: değişmemiş on birimlik altyazı kaynağı.
- [QA-REPORT.md](QA-REPORT.md) ve `package.json`: kesin dosya özetleri ve gerçek inceleme sonuçları.

Yeni MP4 ve aynı sahibe özel HTTPS sayfasının güncellemesi dağıtım alındısıyla doğrulandı. Özel bağlantı, hesap ve dağıtım kimlikleri kamu deposunda tutulmaz. Gerçek tarayıcı/cihaz kabulü, doğal Kurmancî telaffuzu, çeviri/anlamsal senkron, yeni örneğin yazar kabulü ve genel üretim/yayın kapıları açıktır.
