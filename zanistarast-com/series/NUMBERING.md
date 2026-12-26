# Konu serileri, makale adları ve kalıcı numaralar

Makale başlığı önce gelir: **Varolmanın Düzeni ve Sistem Haritası (Hebûn 2)**. Seri başlığı **Hebûn Ontolojisi**. İlk üç üye H01 (Hebûn 1), VAROLMA-DUZEN-SISTEM-01 (Hebûn 2), H04 (Hebûn 3); ana üyeler sekizdir. Diğer konular kendi serisinde kendi numarasını kullanır.

[Yetkili seri kaydı](https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/main/PUBLIC-MEDIA-SERIES-REGISTRY.json) tekil makale kimliklerini ve numaralarını taşır. “Bu makaleyi ekle” denildiğinde kesin kaynak sürümü/kamu başlığı/okuma adresi ve birincil konu doğrulanır. Tek seriyle eşleşiyorsa doğrudan o seriye en büyük atanmış numaranın bir fazlasıyla eklenir; hedef seri açık verilmişse o kullanılır. Belirsiz konu yanlış seriye atılmaz. Aynı kimlik yeniden sayılmaz; dil, ek video bölümü veya sürüm değişikliği yeni numara değildir. Eski numaralar değişmez ve kaldırılan numaralar tekrar kullanılmaz.

Site kaynak projesinde `production/series/numbering-v01/register-article.mjs`, `registry.json` ile derlenmiş site kopyasını ve önbellek sürümünü birlikte günceller. Kamu kayıt kopyası, site kaynağı ve gerçek yayın aynı revizyonda doğrulanır. Konu, liste, sayaç ve Hebûn video sonu listesi aynı kayıttan genişler. Hazır olmayan videoya hazır bağlantısı verilmez.

İlgili makale kendi ana etiketini korur: A07 Hebûn'da önerilse de **(Ahlak 2)** olarak görünür. Tek ana seri esastır. Kaynak numarası, eski makale numarası, DOI veya Corpus bilimsel sırası değiştirilmez.

YouTube'da her ana seri/dil için ayrı liste hazırlanır; resmî seri doğrulanmış hesap ve hak sahibi olunan yüklemeleri gerektirir. Bir video yalnız bir resmî seri listesine girebilir; ana koleksiyon/ilgili listeler normal liste olur. Shows otomatik bölüm numarası kalıcı makale numarasının yerine geçmez. Örnek çok parça: **Makale adı (Hebûn 2) · Bölüm 1/2**. Video başlığı 100 karakteri aşıyorsa platform başlığı ayrıca incelenir; tam kaynak başlığı sitede/açıklamada korunur. Önce site programı tamamlanır; bu karar YouTube yüklemesi yapmaz.

Resmî kaynaklar (26 Aralık 2026): https://support.google.com/youtube/answer/6084043 · https://support.google.com/youtube/answer/10232933 · https://support.google.com/youtube/answer/16590581 · https://developers.google.com/youtube/data/reference/rest/v3/videos
