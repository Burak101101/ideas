---
slug: kucuk-uretici-gida-izlenebilirlik
found: 2026-12-16
category: productivity
source: auto
score: 2.67
---
# Küçük üreticiler için gıda izlenebilirlik kaydı (FSMA 204)

## Sorun
ABD'de market/distribütöre satış yapan küçük ve orta ölçekli taze ürün üreticileri, FDA Gıda İzlenebilirlik Kuralı (Temmuz 2028'e ertelendi) için her hasat/paketleme/sevkiyatta izlenebilirlik lot kodu ve temel veri öğelerini kaydetmek, FDA isteyince 24 saat içinde sıralanabilir elektronik tablo vermek zorunda. Muaf olsalar bile alıcılar aynı kayıtları istiyor; mevcut yazılımlar aylık ~$200–300 ve büyük işletmeye göre kurgulanmış.

## Kanıtlar
- https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-requirements-additional-traceability-records-certain-foods — kayıtlar "must be made available to the FDA within 24 hours after a request is made"; "an electronic sortable spreadsheet containing relevant traceability information must be provided"; uyum tarihi 20 Temmuz 2028'e (30 ay) erteleme.
- https://edustore.purdue.edu/pub/media/wysiwyg/downloads/pubs/FS/FS-74-W-a.pdf — "Even if you qualify for an exemption, buyers such as grocery stores or distributors may still expect traceability records as part of doing business."
- https://www.thepacker.com/news/smart-first-steps-simplify-fsma-204-produce-traceability — sektörde küçük-orta üreticilerin, gıda güvenliğine ayrılmış personeli olan büyük işletmelere göre uyumda daha çok zorlanacağı endişesi (arama özeti; sayfa 403, doğrulanmadı).
- https://www.producemarketguide.com/news/fsma-204-readiness-hinges-moving-past-paper-logs-and-disconnected-erps — hazırlığın kâğıt kayıtlar ve birbirine bağlanmayan ERP'lerden kurtulmaya bağlı olduğu (arama özeti; sayfa 403, doğrulanmadı).
- https://beancount.io/blog/2026/08/16/fda-food-traceability-rule-fsma-204-delay-2028-compliance-guide.md — FDA kâğıt kayda izin veriyor ama bunu 24 saatte sıralanabilir tabloya çevirmek pratikte zor (arama özeti, doğrulanmadı).

## Hedef kullanıcı
Yıllık satışı muafiyet eşiğinin üstünde, 1–3 ürün listesi kalemi (yapraklı yeşillik, domates, kavun vb.) yetiştirip market/distribütöre satan aile çiftlikleri ve küçük paketleme tesisleri.

## Mevcut çözümler ve eksikleri
- Taze ürün ERP/izlenebilirlik paketleri — $299/ay sabit (GetApp listelemesi, doğrulanmadı) — küçük çiftlik için pahalı ve ağır.
- Genel gıda izlenebilirlik SaaS'ları — $199/ay civarı (Capterra/inceleme siteleri, doğrulanmadı) — üretici değil işleyici/üretici-firma odaklı.
- FDA'nın örnek sıralanabilir tablo şablonu ve sektör kuruluşlarının ücretsiz kayıt aracı — ücretsiz ama lot kodu üretimi, etiket basma, alıcıya veri gönderme ve 24 saatlik dışa aktarımı otomatik yapmıyor.
- Eksik: telefondan hasat/paketleme/sevkiyat olayını girip lot kodu etiketi basan, alıcıya gerekli veri öğelerini gönderen ve tek tuşla FDA tablosunu üreten düşük fiyatlı araç.

## Değerlendirme (2026-12-16)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `productivity`: 4046 toplam, 275 ≥$2K gelir, oran %6.8 (orta; kategori çok geniş, gıda uyumuna özgü değil). FDA kuralı resmi ve alıcıların muaflara da kayıt sorduğu belirtiliyor (Purdue, dosyada). |
| büyüme | 3 | Kural kesin ama uyum tarihi 20 Temmuz 2028'e ertelendi (FDA sayfası, dosyada); ödeme isteği büyük olasılıkla 2027 sonuna kadar düşük kalır. |
| rekabet | 2 | Ücretsiz/düşük maliyetli seçenekler çoğaldı: GS1 US Rapid Record ücretsiz (https://www.food-safety.com/articles/11968-new-gs1-us-rapid-record-helps-produce-growers-capture-traceability-data), FarmTabs ve FDA'nın düşük maliyetli izlenebilirlik yarışması kazananları (https://www.fda.gov/food/new-era-smarter-food-safety/meet-winners-fdas-low-or-no-cost-food-traceability-challenge), ReposiTrak ücretsiz uygulaması (https://apps.apple.com/app/id6446915481), Farmable freemium ve lot kodu etiketi (https://farmable.tech/), Wholechain küçük işletme planı (https://wholechain.com/small-business). |
| farklılaşma | 2 | Önerilen özellikler (telefondan olay girişi, lot kodu, sıralanabilir FDA tablosu) ücretsiz araçların zaten sunduğu çekirdekle örtüşüyor. |
| dağıtım | 2 | Hedef çiftliklere ulaşım yavaş ve güven odaklı (üniversite yayım servisleri, sektör birlikleri); ücretsiz kurumsal araçlar bu kanalları zaten kullanıyor. |
| yapılabilirlik | 4 | KDE/CTE formları, lot kodu üretimi, etiket PDF'i ve CSV dışa aktarımı ~10 günde yapılabilir; harici ücretli API gerekmez. |

**Ortalama:** 2.67 — **Karar:** kaldı
