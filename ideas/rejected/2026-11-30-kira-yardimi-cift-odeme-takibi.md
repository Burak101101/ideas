---
slug: kira-yardimi-cift-odeme-takibi
found: 2026-11-30
category: real-estate
source: auto
score: 3.00
---
# Kira yardımlı dairelerde çift ödeme ve yenileme takibi

## Sorun
Devlet kira yardımı (ABD Section 8 / HCV) alan kiracılara ev veren küçük ev sahiplerinde kira iki parçadan gelir: konut idaresinin ödediği kısım ve kiracının payı, farklı tarih ve durumlarla. Ayrıca her daire için yıllık yeniden belgelendirme, denetim döngüsü ve kira artışı başvuru penceresi vardır; pencere kaçarsa o yılın kira artışı kaybedilir, başarısız denetim ödemeyi haftalarca geciktirir.

## Kanıtlar
- https://www.biggerpockets.com/forums/52/topics/1250968-looking-for-insights-from-landlords-managing-section-8-affordable-housing (2025-07-14) — büyük mülk yönetim yazılımları "don't have great built-in features for tracking subsidy payments vs. tenant portions", yeniden belgelendirme ve denetim tarihleri için tablo kullanıyor; hafif bir araç için "I'd absolutely be open to trying it".
- https://www.biggerpockets.com/forums/899/topics/1272165-how-to-manage-section-8-recerts-rent-increases-and-inspections-efficiently (2025-12-18, son etkinlik 2026-09) — "If it's not tracked, it gets missed. Missed deadlines equal delayed rent."; başarısız denetim her döngüye 2–4 hafta ekliyor.
- https://www.biggerpockets.com/forums/517/topics/1287722-built-a-mobile-app-specifically-for-section-8-landlords-hap-payment-tracking-nspir (2026-05-10) — bir ev sahibi bu yüzden kendi uygulamasını yapmış: "Every property management app I tried treated rent as one payment."; Pro plan $12.99/ay (ödeme isteği işareti, aynı zamanda doğrudan rakip).
- Arama özetinde (doğrulanmadı) aynı forumdan: kira artışı penceresi kaçarsa o yılki sözleşme kira artışı kaybediliyor; idare, açık denetim kusuru olan dairede artışı onaylamıyor (https://www.biggerpockets.com/posts/7281482).

## Hedef kullanıcı
ABD'de 1–20 kira yardımlı dairesi olan, birden çok konut idaresiyle çalışan bireysel ev sahipleri.

## Mevcut çözümler ve eksikleri
- Küçük ev sahiplerine yönelik genel mülk yönetimi uygulaması — 3 daireye kadar ücretsiz, Pro $12/ay + ek daire başına $1 (https://www.landlordstudio.com/pricing) — idare payı ve kiracı payını ayrı kayıt olarak tutabildiğini söylüyor; denetim/kira artışı penceresi iş akışı derinliği belirsiz.
- Bu nişe özel yeni bir mobil uygulama — $12.99/ay (yukarıdaki forum başlığı, kendi tanıtımı) — doğrudan rakip; olgunluğu doğrulanmadı.
- Büyük mülk yönetimi ve uygun fiyatlı konut uyum platformları — forumda 50+ daireli operasyonlara uygun ve $100+/ay olarak anılıyor; bir yönetici kira sözleşmesini iki ayrı tahakkuka bölerek çözülebileceğini savunuyor.
- Tablolar + paylaşılan takvim — forumda yaygın geçici çözüm.

## Kullanıcı notu

## Değerlendirme (2026-11-30)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `real-estate`: 204 toplam, 17 ≥$2K gelir, oran %8.3 (orta, 10'un altında; `pipeline/logs/2026-11-30-trustmrr.md`). Kanıtlar üç BiggerPockets başlığı (tek forum); bir ev sahibinin aynı sorun için uygulama yapıp $12.99/ay istemesi ödeme isteğine işaret ediyor (https://www.biggerpockets.com/forums/517/topics/1287722-built-a-mobile-app-specifically-for-section-8-landlords-hap-payment-tracking-nspir), ancak bağımsız ikinci kaynak yok. |
| büyüme | 3 | Alanın büyüdüğüne dair trend/rapor verisi yok; kira yardımı programı kapsamı politika ve bütçeye bağlı. Nötr puan. |
| rekabet | 2 | Genel küçük ev sahibi uygulaması idare payı ile kiracı payını ayrı kayıt olarak tutup denetim raporu ve HAP sözleşmesi saklıyor (https://www.landlordstudio.com/property-type/affordable-housing); nişe özel yeni bir uygulama bölünmüş ödeme, denetim kontrol listesi ve yeniden belgelendirme uyarısı vaat ediyor (forum başlığı, yukarıda); HUD rehberi konut idarelerinin ev sahibi portallarında HAP geçmişi ve denetim tarihlerini ücretsiz gösterdiğini anlatıyor (https://www.hud.gov/sites/dfiles/PIH/documents/LLGuidebookforPHAs_Technology_Portal.pdf). |
| farklılaşma | 3 | Birden çok konut idaresini tek takvimde birleştirmek ve kira artışı penceresini daire bazında saymak somut bir açı (https://www.biggerpockets.com/forums/899/topics/1272165-how-to-manage-section-8-recerts-rent-increases-and-inspections-efficiently), fakat çekirdek iki parçalı ödeme ve tarih uyarısı rakiplerde zaten var. |
| dağıtım | 3 | Hedef kitle BiggerPockets Section 8 forumlarında toplanıyor (yukarıdaki başlıklar); ABD dışından erişim ve güven inşası zor, SEO alanında mülk yönetimi satıcıları baskın (https://www.turbotenant.com/property-management-software/affordable-housing/). |
| yapılabilirlik | 4 | Daire, idare, iki parçalı tahakkuk/ödeme ve tarih penceresi hesapları; tarayıcıda CRUD, harici ücretli API yok. Her idarenin farklı kuralları yapılandırma gerektiriyor. |

**Ortalama:** 3.00 — **Karar:** kaldı
