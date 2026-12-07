---
slug: tedarikci-fiyat-artisi-uyarisi
found: 2026-12-07
category: ai
source: auto
score: 2.50
---
# Restoran tedarikçi fatura fiyatı sinsi artış uyarısı

## Sorun
Tek ya da birkaç şubeli bağımsız restoranlar, toptancı faturalarındaki kalem bazlı fiyat artışlarını ve sipariş listesi/sözleşme fiyatıyla uyuşmayan satırları ancak ay sonu maliyet raporunda fark ediyor; faturaları elle tabloya geçirmek zaman aldığından küçük kalemlerdeki sızıntı hiç yakalanmıyor.

## Kanıtlar
- https://www.wisk.ai/blog/how-do-you-get-automatic-price-updates-from-restaurant-invoices — "Someone retypes line items into a spreadsheet, usually days later." / artışlar "At month-end close, 30–60 days after delivery" fark ediliyor / "No single line crosses a threshold that makes anyone stop and look." (sağlayıcı blogu; sayfadan doğrulandı)
- https://www.nrn.com/supplier-news/making-food-cost-reduction-a-priority-can-make-profits-soar — "Purchasing personnel are far too busy with purchasing to become experts at distributor price verification." ; üçüncü taraf denetimde "mistakes were discovered and we received credits every month." (2018, sponsorlu içerik; sayfadan doğrulandı)
- https://thinktank.pmq.com/t/how-many-food-vendors-do-you-use/17113?page=2 — pizzacı forumunda bir işletmecinin toptancı temsilcisinin marjinal kalemlerde fiyat değiştirdiğini yakalayıp sipariş listelerini izlemek için kendi Excel makrosunu yazdığı, bir diğerinin hafta başı sipariş listesi fiyatından farklı fatura fiyatlarını düzenli yakaladığı (arama özetinden; site bu oturumda erişilemedi, doğrulanmadı)
- https://www.moneris.com/en/blog/posts/growth-strategy/how-restaurants-can-combat-rising-food-and-inventory-costs-in-2026 — gıda maliyetlerinin ay sonu rakamlarında yükselene kadar görünmez kaldığı (arama özetinden; 403, doğrulanmadı)

Ödeme isteği işareti: ücretli fatura işleme/maliyet platformları yaygın (aşağıda); fiyat sızıntısı doğrudan marj kaybı.

## Hedef kullanıcı
ABD'de 1–3 şubeli bağımsız restoran, pizzacı ve kafe sahipleri/şefleri; haftada birkaç toptancıdan fatura alan ve kurumsal maliyet platformuna aylık şube başı yüzlerce dolar ödemek istemeyen işletmeler.

## Mevcut çözümler ve eksikleri
- Restoran fatura işleme + maliyet platformları — https://www.marginedge.com/pricing (arama özetine göre şube başına $350/ay; doğrulanmadı) — tam muhasebe/envanter paketi, tek şubeli küçük işletme için pahalı.
- Envanter araçlarının fiyat değişim uyarıları — https://www.wisk.ai/blog/how-do-you-get-automatic-price-updates-from-restaurant-invoices (fiyat sayfada yok, demo ile) — envanter sayımı odaklı paketin parçası.
- POS sağlayıcılarının entegre çözümleri ve ücretsiz şablonlar — POS'a bağlı; şablon yine elle giriş.
- Excel/elle karşılaştırma — pahalı kalemler yakalanıyor, uzun kuyruk kaçıyor (wisk.ai).

Farklılaşma fikri: yalnızca fatura fotoğrafı/PDF → kalem çıkarma → önceki fiyat ve sipariş listesiyle karşılaştırma → haftalık "şu kalemler pahalandı / şu satır anlaşılan fiyattan farklı, kredi iste" e-postası; envanter/muhasebe yok, düşük sabit fiyat.

## Değerlendirme (2026-12-07)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 4 | TrustMRR `ai`: 4991 toplam, 485 ≥$2K gelir, oran %9.7 (sınırda güçlü; `pipeline/logs/2026-12-07-trustmrr.md`). Dosyada iki doğrulanmış kanıt (wisk.ai, nrn.com). |
| büyüme | 3 | Gıda maliyeti baskısı süregiden bir tema (dosyadaki moneris.com, doğrulanmadı); kategoriye özgü büyüme verisi yok. |
| rekabet | 1 | Önerilen ürünün neredeyse aynısı mevcut: KitchenIQ (bağımsız restoranlar için fatura tarama + fiyat uyarısı, $25/ay iddiası — https://www.getapp.com/all-software/a/kitcheniq/), haftalık fiyat artışı e-postası gönderen InvoiceWatch (https://www.producthunt.com/products/invoicewatch), VendorWatch (https://apps.apple.com/us/app/-/id6760472888), ayrıca WISK, Supy, MarginEdge. |
| farklılaşma | 2 | "Yalnızca fatura → haftalık uyarı e-postası, düşük fiyat" farkı InvoiceWatch/KitchenIQ ile örtüşüyor; somut ek cevap yok. |
| dağıtım | 3 | Restoran sahibi toplulukları ve forumlar var (https://chat.skool.com/restaurant-owner-community-6305/the-price-protector-tip-how-to-stop-suppliers-from-creeping-your-prices) ancak kalabalık pazarda ayrışma zor. |
| yapılabilirlik | 2 | Çekirdek değer fatura fotoğrafından güvenilir kalem çıkarmaya dayanıyor; bu pratikte ücretli OCR/LLM API'si gerektiriyor; elle giriş çekirdek vaadi boşa çıkarır. |

**Ortalama:** 2.50 — **Karar:** kaldı
