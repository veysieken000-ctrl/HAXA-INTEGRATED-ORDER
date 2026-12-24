# H01 animatik v01 — gerçek çıktı incelemesi

**2026-12-25 · H01 v15-r01 · cut-sample-v01**

## Gerçek teknik çıktı

84,000 saniyelik, 1280 × 720, 25 kare/saniye MP4 üretildi: 2100 kare, H.264 High Level 4.0, yuv420p; mevcut Kurmancî kayıttan AAC ses. English ve Türkçe `mov_text` altyazı izleri bulunur; English varsayılan, Türkçe isteğe bağlıdır. Tam dosya kod çözme kontrolü hata vermedi.

MP4 içindeki iki altyazı izi yeniden çıkarıldı. Her dildeki 10 birimin metni ve zamanları mevcut VTT/JSON kaynaklarıyla karşılaştırıldı; metinler aynı, zamanlar 2 milisaniyeden küçük fark sınırı içindedir. Bu yapısal denetim konuşmayla anlamsal eşzamanlamanın dinlemeyle onayı değildir.

## Görülen gerçek video kareleri

Video Tool ile gerçek MP4'ün 5,000; 43,400; 43,650; 43,900; 44,150 ve 82,720 saniye kareleri incelendi. İlk geniş kadrajda iki ayrı ağaç seçiliyor. 43,760 saniyedeki kesmeden sonraki karelerde aynı görüntü, ışık ve eksenden daha yakın kadraj görülüyor; yeni bir kişi, ağaç veya mekân uydurulmuyor. Kaynak, kurgu denemesi ve Newroza Kawa canlandırma bilgileri ayrı üst bantta okunuyor. İncelenen karelerde metin kesilmesi veya örtüşmesi saptanmadı.

Bu örnek kareler bütün videonun normal hızda insan tarafından izlenmesi veya dar ekranda kabulü anlamına gelmez. Bahçedeki merdiven, kanal ve ağaçlar önceki tasarım adayının parçalarıdır; mevcut şehrin belgeli kaydı veya ontolojik iddianın deneysel kanıtı değildir.

## Oynatıcı ve dil seçimi

Gerçek MP4, önceki bahçe posteri ve değişmemiş 10 EN/TR altyazı birimi tek HTML dosyasına gömüldü. English / Türkçe / Kapalı seçimi vardır; ses daima Kurmancîdir. Destekleyen tarayıcıda altyazılar `VTTCue` ve yerel video altyazı izleriyle gösterilir; MP4'ün diğer izleri çift gösterimi önlemek için kapatılır. Bu destek yoksa ayrı okunur altyazı alanı kullanılır.

Yer tutucuların kalmadığı, kimlik/ARIA bağlarının tutarlı olduğu, seçeneklerin EN/TR/Kapalı olduğu ve JavaScript sözdizimi kontrol edildi. **Gerçek tarayıcı, cihaz ve tam ekran oynatım incelemesi yapılmadı**; bu kabul açık kalır.

## Açık kabul noktaları

Bu oturumun etkin çalışma biçimi ses girdisini algılayamadığından mevcut kaydın kelime doğruluğu, doğal Kurmancî telaffuzu ve altyazıyla anlamsal eşzamanlaması önceki gibi PENDING kalır. Yeni ses veya müzik üretilmedi. Yeni kurguya yazarın kabulü verilmiş sayılmaz.

Bu çıktı **CUT_SAMPLE_DRAFT_FOR_AUTHOR_REVIEW** durumundadır. Sunucu görüntüsü, oyunculuk/kimlik sürekliliği ve dudak eşzamanlaması bu animatiğin kapsamında yapılmış değildir. Tam kısa örnek paketi, kesin son medya incelemesi ve yayın kapıları açık kalır.
