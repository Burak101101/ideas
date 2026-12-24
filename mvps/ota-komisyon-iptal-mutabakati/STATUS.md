---
status: in-progress
day: 5
---
## Son oturum (2026-12-24)
- Build: geçti · Birim: 155/155 · E2E: 35/35
- 2026-12-23 için review yok (tester çalışmamış). En yeni review'ın (2026-12-22) maddeleri gün 4'te kapatılmıştı; bu oturumda "Sıradaki işler" yapıldı. Gün 4 ve gün 5 değişiklikleri henüz test edilmedi.
- İtiraz takibi: satır başına To do / Disputed / Credited / Rejected işareti, toplu "Mark as disputed", durum başına toplam; işaretler tarayıcıda hatırlanıyor, işaretli satırlar "tümünü seç"e girmiyor (`lib/marks.ts`).
- Sonuç tablosunda arama ve sıralama; "tümünü seç" görünen satırlarla sınırlı, gizli kalan seçimler bildiriliyor; "Clear selection" düğmesi (`lib/view.ts`).
- Sözleşme oranının altında kesilen satırlar Matched kalıyor, satırda not çıkıyor.
- Birebir aynı PMS satırları için panelde not (dünkü "Bilinen sorunlar" maddesi; hesap değişmedi).
- 5.000 satırla denendi: "tümünü seç" ve arama 1 saniyenin altında, konsolda hata yok.
- Yeni e2e: `e2e/follow-up.spec.ts`.

## Sıradaki işler
- Tester review'ından gelecek maddeler. Kapsamdaki beş çekirdek özellik tamam; planlanmış başka iş yok.

## Bilinen sorunlar
- Belirsiz `AA/GG` – `GG/AA` tarihleri gün/ay varsayılır; iki haneli yıl yalnızca ay adlı tarihlerde okunur.
- Yalnızca bir fatura dosyası ve bir PMS dosyası aynı anda yüklenebilir.
- Birebir aynı iki PMS satırı iki oda sayılıp toplanır; yanlışlıkla iki kez aktarılmışsa gerçek mükerrer kaçabilir (ekranda not var).
- İtiraz işareti yalnızca rezervasyon numarasına bağlı; aynı numara sonraki faturada eski işaretiyle görünür.
- UTF-8 dışı dosyalar yalnızca Windows-1254 olarak denenir (Kiril, Yunan, Orta Avrupa kodlamaları bozuk görünür; ekranda not var).
