---
status: in-progress
day: 2
---
## Son oturum (2026-12-02)
- Build: geçti · Birim: 38/38 · E2E: 13/13
- **K1 düzeltildi:** `importPayments` tekrar kontrolünü yalnızca defterdeki kayıtlara karşı ve sayıyla yapıyor; aynı dosyadaki iki eş $75 "DEP SAME" yatırması artık ikisi de içe aktarılıyor, çakışan ekstrede yalnızca fazla kopyalar ekleniyor. Hatalı davranışı sabitleyen `tests/ledger.test.ts` testi düzeltildi, iki yeni birim testi + e2e (`e2e/import.spec.ts`) eklendi.
- **Y1 düzeltildi:** `formatDays` → "1 day" / "20 days" (ortalama ödeme süresi ve gecikmiş iş gün sayısı).
- **Y2 düzeltildi:** `parseCsvLines` her satırın dosyadaki gerçek satır numarasını tutuyor; `buildPayments` bunu kullanıyor. Boş satırlı dosyada bozuk satır doğru numarayla bildiriliyor (birim + e2e).
- **Y3 düzeltildi:** sekme çubuğu yatay kaydırma yerine satır kırıyor; 375 px'te dört sekmenin de ekran içinde göründüğünü doğrulayan e2e testi.
- **Y4 düzeltildi:** JSON içe aktarmada bir işe atanan toplam iş ücretini aşarsa yedek reddediliyor.

## Sıradaki işler
- Yeni review maddeleri.
- İsteğe bağlı: DD/MM/YYYY tarih biçimi seçeneği; şirket bazında gecikmiş iş listesini kopyalama/CSV indirme (hatırlatma yazmak için).
- İsteğe bağlı: fazla ödeme ve borç silme (write-off) kaydı.

## Bilinen sorunlar
- Kombinasyon önerisi en fazla 3 iş / en yeni 80 açık iş ile sınırlı.
- Aynı gün/tutar/açıklamalı yatırmalarda "yeni mi, önceki ekstreden mi" ayrımı yalnızca kopya sayısına göre yapılır.
