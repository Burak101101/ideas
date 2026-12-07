---
status: in-progress
day: 1
---
## Son oturum (2026-12-07)
- Build: geçti · Birim: 28/28 · E2E: 13/13
- Proje kuruldu (Next.js 15 + Prisma/SQLite + Tailwind v4 + Vitest + Playwright).
- Çekirdek 1: makine (saat ücreti) ve malzeme (birim + fiyat) ekleme/düzenleme/silme, atölye ayarları (`/rates`).
- Çekirdek 2: operasyon + malzeme satırlı teklif editörü, canlı toplam; fiyat = maliyet × (1 + marj), parça başı fiyat yukarı yuvarlanıp toplam = parça başı × adet. Ücretler satıra kopyalanıyor. Taslak/gönderilmiş teklif düzenlenebilir.
- Çekirdek 3: durum geçişleri (draft/sent/won/lost), liste + kazanma oranı + filtre, yazdırılabilir teklif (iç maliyet gizli).
- Çekirdek 4: kazanılan işe gerçek saat ve malzeme maliyeti; satır bazında ve iş bazında fark yüzdesi, gerçek kâr, zarar uyarısı; tüm satırlar dolunca "completed".
- Çekirdek 5: rapor — makine başına saat ağırlıklı ortalama sapma + açıklama cümlesi, malzeme sapması, zarar eden işler, tamamlanan işler tablosu.
- Her kabul kriteri için e2e: `e2e/rates.spec.ts`, `quote.spec.ts`, `status.spec.ts`, `actuals.spec.ts`, `report.spec.ts`; ayrıca 390 px genişlikte yatay kaydırma yok (`mobile.spec.ts`).

## Sıradaki işler
- Tester review'ındaki maddeler.
- Rapora dönem filtresi (son 3/6/12 ay) ve müşteri bazında kazanma oranı.
- Teklifi kopyalayarak yeni teklif ("tekrar sipariş").
- Adet kademeleri (aynı teklifte 10/50/100 adet fiyatları).
- Rapor ve teklif listesini CSV olarak indirme.

## Bilinen sorunlar
- Taslak teklifi düzenleyip kaydetmek tüm satırları güncel ücretlerle yeniden fiyatlar (sayfada yazıyor).
- Form hata mesajlarındaki satır numaraları, boş satırlar atlandıktan sonraki sıraya göre.
- Kimlik doğrulama yok; tek kullanıcı, yerel/özel kullanım için.
