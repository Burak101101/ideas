---
slug: ortak-sayac-fatura-paylastirma
found: 2026-11-30
category: real-estate
source: auto
score: 3.00
---
# Ortak sayaçlı faturayı kiracılara paylaştırma

## Sorun
Tek su/gaz sayacı olan 2–20 daireli binaların küçük ev sahipleri, her ay ana faturayı kiracılara kişi sayısı, m² veya oda sayısına göre (oran esaslı paylaştırma) elle bölüyor; taşınma aylarında gün bazlı oranlama ve formülün kiracıya şeffaf gösterilmesi gerekiyor. İş her ay tekrarlanıyor, tablolarla hata yapılıyor ve kiracılar "formül adil değil / görmedim" diye itiraz ediyor; bazı eyaletler önceden yazılı bildirim ve ana faturayı görme hakkı şart koşuyor.

## Kanıtlar
- https://www.biggerpockets.com/forums/899/topics/1171941-splitting-out-shared-utilities (2024-02-14) — "After 2 years we were over all this extra work each month." / "Tenants may complain about your method of calculating how much each unit pays."
- https://www.biggerpockets.com/forums/12/topics/1183276-how-to-split-water-bill-for-duplex-with-single-meter (2024-04, güncelleme 2024-09) — "It's a very manual process that is often not transparent."; alt sayaç seçeneği: "would have to pay thousands to meter it out."
- https://chicago.suntimes.com/real-estate/2026/11/17/ratio-utility-billing-leads-to-volatile-gas-water-bills-rubs (2026-11-17, bağımsız haber) — Illinois'te ev sahibi geçişten önce bildirim yapmak zorunda, kiracı ana faturaları görme hakkına sahip; bir kiracı formülü yönetimden alamadığını söylüyor. Connecticut yasakladı, Seattle ve Los Angeles yasak tartışıyor.
- BiggerPockets'ta aynı konuda çok sayıda ayrı başlık var (ör. https://biggerpockets.com/forums/52/topics/547558-rubs-help-factoring-the-number-of-occupants-into-ratio , https://biggerpockets.com/forums/48/topics/238125-water-bill-breakout-spreadsheet ; içerikleri açılmadı, yalnızca başlıklar arama sonucundan).

## Hedef kullanıcı
ABD'de tek sayaçlı dubleks–küçük apartman (2–20 daire) sahibi, mülkünü kendi yöneten bireysel ev sahipleri.

## Mevcut çözümler ve eksikleri
- Büyük çok daireli siteler için oran esaslı faturalama yazılımları — "starting at $0.50 per unit" (https://vitality.io/rubs) — hedef pazar multifamily/öğrenci/askerî konut; küçük sahip için kurulum ve asgari tutar belirsiz.
- Üçüncü taraf faturalama şirketleri — birim başına ek servis ücreti ekliyor; haberde bu şirketlerden birinin BBB puanının ~1/5 olduğu belirtiliyor (Sun-Times, yukarıda).
- Genel mülk yönetimi yazılımları — birim başı $1'dan, aylık $100 asgari (ikincil kaynak, doğrulanmadı: https://www.baselane.com/resources/property-management-billing-utility-software).
- Etsy'de satılan tablo şablonları (https://www.etsy.com/listing/4599195343) — formülü hesaplıyor, ama kiracıya şeffaf açıklama, taşınma oranlaması ve eyalet kurallarına uygun bildirim üretmiyor.

## Kullanıcı notu

## Değerlendirme (2026-11-30)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `real-estate`: 204 toplam, 17 ≥$2K gelir, oran %8.3 (orta, 10'un altında; `pipeline/logs/2026-11-30-trustmrr.md`). Aynı konuda çok sayıda BiggerPockets başlığı (https://www.biggerpockets.com/forums/899/topics/1171941-splitting-out-shared-utilities, https://www.biggerpockets.com/forums/12/topics/1183276-how-to-split-water-bill-for-duplex-with-single-meter) ve Etsy'de satılan şablon (https://www.etsy.com/listing/4599195343) küçük bir ödeme isteği gösteriyor. |
| büyüme | 2 | Düzenleme daralma yönünde: Connecticut yasakladı, Seattle ve Los Angeles yasak tartışıyor (https://chicago.suntimes.com/real-estate/2026/11/17/ratio-utility-billing-leads-to-volatile-gas-water-bills-rubs; LA belediye belgesi: https://cityclerk.lacity.org/onlinedocs/2022/22-0178_PC_AM_02-24-2026.pdf); Massachusetts su için yasaklıyor (https://www.hemlane.com/resources/ratio-utility-billing/). |
| rekabet | 2 | Ücretsiz hesaplayıcılar mevcut (https://landager.com/en/tools/rubs-ratio-utility-billing), büyük mülk yönetimi yazılımları ve faturalama ortakları RUBS sunuyor (https://appfolio.com/partners/livable, https://vitality.io/rubs), genel küçük ev sahibi araçları da konuyu ele alıyor (https://doorloop.com/blog/rubs-rental-property-utility-billing). |
| farklılaşma | 3 | Taşınma ayı gün oranlaması + kiracıya formülü ve ana faturayı gösteren şeffaf döküm, Sun-Times haberindeki "formülü alamadım" şikâyetine somut cevap; ama ücretsiz hesaplayıcılara göre fark dar. |
| dağıtım | 3 | BiggerPockets'ta sürekli yeni başlıklar açılıyor; "RUBS calculator" araması satıcı içerikleriyle dolu (yukarıdaki arama sonuçları), ücretsiz araçlarla rekabet SEO'yu zorlaştırıyor. |
| yapılabilirlik | 5 | Fatura girişi, daire/kişi/m² faktörleri, gün oranlaması ve yazdırılabilir döküm; tamamen tarayıcıda, harici API yok. |

**Ortalama:** 3.00 — **Karar:** kaldı
