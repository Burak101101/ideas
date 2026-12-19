---
slug: kiraci-ortak-gider-denetimi
found: 2026-12-19
category: real-estate
source: auto
score: 3.50
priority: 2
---
# Küçük ticari kiracının yıllık ortak gider mutabakatını denetlemesi

## Sorun
Net kira (NNN) sözleşmesiyle dükkân/ofis kiralayan küçük işletmeler, ev sahibinin yılda bir gönderdiği ortak alan gideri (CAM) mutabakatını sözleşmedeki tavan, hariç kalemler ve pay oranıyla karşılaştırmadan ödüyor. Hatalar yaygın ve genelde ev sahibi lehine; itiraz/denetim hakkı ise mutabakat alındıktan sonra kısa bir süre (çoğu zaman 30–90 gün) içinde kullanılmazsa düşüyor.

## Kanıtlar
- https://www.wealthmanagement.com/real-estate/retailers-are-fighting-back-against-cam-charge-errors — bir kiracı hizmetleri firmasının "finds errors in approximately 40 percent of the leases it reviews" dediği aktarılıyor; denetim firmalarının "bill on a percentage basis" (makale 2010 tarihli)
- https://www.icsc.com/uploads/event_documents/2025LC_Workshop_12.pdf — örnek sözleşme hükmü: kiracı denetim bildirimini "no later than 30 days after receipt of Landlord's annual reconciliation statement" göndermezse ev sahibi denetimi reddedebilir (arama özeti, PDF açılmadı, doğrulanmadı)
- https://www.claconnect.com/en/resources/blogs/real-estate/how-cam-audits-can-improve-real-estate-portfolio-management — "Tenants may inadvertently pay for expenses that are not deductible operating costs"
- https://www.nolo.com/legal-encyclopedia/what-is-a-lease-audit.html — hataların yaygın olduğu ve genelde ev sahibi lehine olduğu (403, arama özetinden, doğrulanmadı)

## Hedef kullanıcı
ABD'de 1–5 lokasyonda NNN/değiştirilmiş brüt kirayla dükkân, restoran, klinik veya ofis kiralayan, gayrimenkul ekibi olmayan küçük işletme sahipleri.

## Mevcut çözümler ve eksikleri
- Ücret karşılığı kira denetim firmaları — geri kazanılan tutarın %30–50'si gibi başarı ücreti (https://dev.to/aissam_baidi_2934207fc2c3/cam-charges-calculator-reconciliation-guide-2026-2d3o — ikincil kaynak, doğrulanmadı); küçük tutarlı kiracılar için ilgi çekici değil.
- Ev sahibi tarafı mülk yönetim yazılımları (mutabakatı hazırlayan taraf) — kiracı tarafını korumaz.
- Kiracı tarafı tek seferlik denetim araçları bulunuyor (https://alternativeto.net/software/camaudit-io/about — fiyat bilgisi yok) — sözleşme maddelerini (tavan, hariç kalemler, pay oranı) her yıl kayıtlı tutup itiraz son tarihini hatırlatan sürekli bir kiracı aracı belirgin değil.

## Değerlendirme (2026-12-19)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR real-estate 2026-12-19: 208 toplam, 15 ≥$2K gelir, oran %7.2 (`pipeline/logs/2026-12-19-trustmrr.md`) — orta sinyal; kira denetim firmalarının yüzde bazlı ücretle iş yapması ödeme isteğini gösteriyor, "~%40 hata" iddiası ise 2010 tarihli (https://www.wealthmanagement.com/real-estate/retailers-are-fighting-back-against-cam-charge-errors) |
| büyüme | 3 | Trend raporu verisi yok; kiracı tarafı yeni bir adli denetim aracının listelenmesi ilgiye işaret ediyor (https://alternativeto.net/software/camaudit-io/about) — nötr puan |
| rekabet | 3 | Mutabakat yazılımlarının neredeyse tamamı ev sahibi tarafı (https://www.buildium.com/blog/best-common-area-maintenance-software/, https://stratafolio.com/features/cam-reconciliation/); kiracı tarafında bulunan tek araç tek seferlik belge yükleyip rapor alma modeli (https://alternativeto.net/software/camaudit-io/about) |
| farklılaşma | 4 | Sözleşme maddelerini (pay oranı, tavan, hariç kalemler, itiraz süresi) bir kez kaydedip her yıl mutabakatı satır bazında kontrol eden ve itiraz son tarihini sayan sürekli kiracı aracı; uygulayıcılar da hükümlerin sözleşmeye göre değiştiğini ve buna göre kontrol gerektiğini vurguluyor (https://www.biggerpockets.com/posts/7277410) |
| dağıtım | 3 | Küçük kiracılar dağınık; ancak "CAM reconciliation dispute/audit" aramaları, küçük işletme toplulukları ve ücretsiz hesaplayıcı sayfası ile SEO yolu var |
| yapılabilirlik | 5 | Elle veri girişi + kural hesaplaması (pay, tavan, hariç kalem, yıllık artış), harici API yok; tek kişi + ajanla 10 günde rahat |

**Ortalama:** 3.50 — **Karar:** geçti

## MVP Kapsamı
### Çekirdek özellikler (3–5)
1. Kullanıcı bir kira sözleşmesi profili oluşturabilir: kiracının alanı (ft²), binanın toplam kiralanabilir alanı, kontrol edilebilir giderler için yıllık artış tavanı (%), hariç kalem listesi ve mutabakat sonrası itiraz süresi (gün).
2. Kullanıcı bir yılın ev sahibi mutabakatını gider kalemi satırları (kalem adı, bina toplam tutarı, kontrol edilebilir mi) ve ev sahibinin talep ettiği kiracı payı ile girebilir; uygulama sözleşmeye göre doğru kiracı payını hesaplar.
3. Uygulama her satırı işaretler: hariç kalem listesinde olan kalemler, yanlış pay oranı kullanılması ve önceki yıla göre tavanı aşan kontrol edilebilir gider artışı; toplam olası fazla ödeme tutarını gösterir.
4. Kullanıcı mutabakatın alındığı tarihi girdiğinde itiraz son tarihi ve kalan gün sayısı gösterilir; son tarihi geçmiş/yaklaşan (≤14 gün) mutabakatlar listede vurgulanır.
5. Kullanıcı işaretli kalemleri içeren, kopyalanabilir/yazdırılabilir bir itiraz ve belge talep mektubu taslağı üretebilir.
### Kapsam dışı
- PDF/OCR ile mutabakat okuma, kullanıcı hesapları ve sunucu tarafı depolama (veri tarayıcıda kalır)
- Ödeme, e-posta gönderimi, ev sahibi tarafı mutabakat hazırlama
- Hukuki danışmanlık; brüt-yukarı (gross-up) ve yönetim ücreti gibi karmaşık hükümler
### Kabul kriterleri
- Alan 2.000 ft², bina 20.000 ft² girilen bir sözleşmede, bina toplamı $100.000 olan giderlerin doğru kiracı payı $10.000 olarak gösterilir; ev sahibi $12.000 talep ettiyse $2.000 fark işaretlenir.
- Hariç kalem listesine "roof replacement" eklenmişse, bu adla girilen mutabakat satırı "hariç kalem" olarak işaretlenir ve kiracı payı olası fazla ödemeye eklenir.
- Tavan %5, önceki yıl kontrol edilebilir gider toplamı $50.000 ve bu yıl $56.000 girildiğinde, $3.500'lük tavan aşımı (kiracı payıyla) işaretlenir.
- İtiraz süresi 60 gün, mutabakat alım tarihi bugünden 50 gün önce girildiğinde son tarih ve "10 gün kaldı" uyarısı görünür.
- "İtiraz mektubu oluştur" düğmesi, işaretli her kalemi ve toplam farkı içeren bir metin üretir; sayfa yenilendikten sonra girilen sözleşme ve mutabakat verileri korunur.
