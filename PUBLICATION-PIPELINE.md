# Dört aşamalı yayın sırası

Corpus → Zenodo → Hebûn–Zanabûn → .org araştırma sitesi.

Her rolün 75 satırlık yayın listesi vardır. Aynı sabit numara her listede aynı makaleyi gösterir. 1–73 numaralı sabit konumlar korunur. Katalog 44 (NK-RAB-C14) 73., katalog 68 (NK-ART-C15) 74. ve katalog 71 (NK-ECO-C16) 75. sabit konumdadır. Devirler sabit konum, makale kimliği ve sürümle eşleştirilir. “sıradaki işe başla” veya “geç” komutu o sohbetin kendi listesindeki ilk tamamlanmamış işi başlatır.

İşi bitiren sohbet gerçek sonucunu kendi listesinde işaretler ve sürüm, dosya/SHA-256, DOI, canlı adres ve alındıyı sonraki listenin aynı numaralı kaydına aktarır. Sonraki aşamanın işaretini sonraki sohbet koyar. Eksik devir açık durumuyla kalır. Ayrıntılı seçim, idempotans, sürüm ve eşzamanlı yazma düzeni [PUBLICATION-PIPELINE.json](PUBLICATION-PIPELINE.json) içindedir.

| Aşama | Liste | Sonraki aşama |
|---|---|---|
| Corpus | Özel Corpus / CORPUS-UPDATE-QUEUE | Zenodo |
| Zenodo | Özel Corpus / ZENODO-UPDATE-QUEUE | Hebûn–Zanabûn |
| Hebûn–Zanabûn | HEBUN-ZANABUN-UPDATE-QUEUE | .org araştırma sitesi |
| .org araştırma sitesi | RESEARCH-SITE-UPDATE-QUEUE | Zincirin sonu |

.org sitesi veysieken000-ctrl/zanistarast-ai-native-model deposudur; mevcut canlı adres GitHub Pages adresidir. Vitrinde EN/Kurmancî, araştırma sitesinde EN/TR/Kurmancî kullanılır. DOI taşıyan Zenodo yayın dili mevcut kayıt ve dil politikasıyla doğrulanır; çeviriye ayrı DOI verilmez.
