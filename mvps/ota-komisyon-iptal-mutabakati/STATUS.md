---
status: in-progress
day: 6
---
## Son oturum (2026-12-25)
- Build: geçti · Birim: 167/167 · E2E: 40/40
- 2026-12-24 review'ının bütün maddeleri yapıldı:
  - K1 düzeltildi: işaretler ve durum anlamları yazılmadan önce depodan yeniden okunup birleştiriliyor; diğer sekmedeki değişiklik yenilemeden görünüyor (`updateStored`, `storage` olayı).
  - Ö1 düzeltildi: komisyonların çoğu eksiyse işaret dosya düzeyinde çevriliyor ve not çıkıyor; tekil alacak satırları alacak kalıyor. Alacak satırında artık "Charged below your contract rate" yazmıyor.
  - Ö2 düzeltildi: gün/ay sırası dosyanın tamamından çıkarılıyor; belirsizse not çıkıyor, "Date order" ile seçilebiliyor.
  - Y1 düzeltildi: işaretlenen satırlar seçimden çıkıyor.
  - Y2 düzeltildi: son işaretleme ya da sıfırlama "Undo" ile geri alınıyor (seçim de geri geliyor).
- Yeni testler: `tests/review5.test.ts`, `e2e/review5.spec.ts`.

## Sıradaki işler
- Tester review'ından gelecek maddeler. Kapsamdaki beş çekirdek özellik tamam; planlanmış başka iş yok.

## Bilinen sorunlar
- Hiçbir tarihi 12'den büyük gün içermeyen dosyada gün/ay varsayılır (ekranda not ve seçim var; seçim hatırlanmaz). İki haneli yıl yalnızca ay adlı tarihlerde okunur.
- Tutarları artı, komisyonları eksi yazan bir alacak dekontu tek başına yüklenirse kesinti sanılır (ekranda not var).
- Yalnızca bir fatura dosyası ve bir PMS dosyası aynı anda yüklenebilir.
- Birebir aynı iki PMS satırı iki oda sayılıp toplanır; yanlışlıkla iki kez aktarılmışsa gerçek mükerrer kaçabilir (ekranda not var).
- İtiraz işareti yalnızca rezervasyon numarasına bağlı; aynı numara sonraki faturada eski işaretiyle görünür.
- UTF-8 dışı dosyalar yalnızca Windows-1254 olarak denenir (Kiril, Yunan, Orta Avrupa kodlamaları bozuk görünür; ekranda not var).
