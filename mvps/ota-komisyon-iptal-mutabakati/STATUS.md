---
status: in-progress
day: 4
---
## Son oturum (2026-12-23)
- Build: geçti · Birim: 141/141 · E2E: 30/30
- Ö1 düzeltildi: aynı numaralı fatura satırları (oda başına satır, bölünmüş konaklama, alacak satırı) toplanıp rezervasyon başına tek sonuç satırı oluyor (`mergeInvoice`). Aynı satırın tekrarı, yalnızca PMS'teki oda sayısından fazlaysa ve o satır olmadan da toplam PMS tutarının altına inmiyorsa "duplicate charge" sayılıyor.
- Ö2 düzeltildi: dosya önce katı UTF-8, olmazsa Windows-1254 okunuyor (`decodeCsv`; BOM'lu UTF-16 da). Ekranda not çıkıyor. Geçerli dosyayı reddeden bozuk karakter eşiği kaldırıldı.
- Ö3 düzeltildi: `1.500` binlik okunuyor. Dosyadaki diğer tutarlar ondalık işaretini gösteriyorsa ona uyuluyor (`22.125` + `147.5` → ondalık); kanıt yoksa ekranda not var.
- Y1 düzeltildi: ay adlı tarihler (İngilizce/Türkçe) okunuyor; okunamayan gece sayısı ekranda bildiriliyor.
- Y2 düzeltildi: "Total"/"Toplam" satırları ve numarasız satırlar atlanıyor, sayısı gösteriliyor.
- Y3 düzeltildi: başlık satırı ilk 20 satırda otomatik bulunuyor, "Header row" listesinden elle de seçilebiliyor.
- Y4 düzeltildi: aynı adlı sütunlar numaralanıyor (`Amount (2)`) ve uyarı çıkıyor.
- Dünkü review'daki yolculuk benzer verilerle tekrarlandı: istenen toplam 705.00 (doğru değer).
- Yeni e2e: `e2e/review4.spec.ts`.

## Sıradaki işler
- Satır bazında "itiraz edildi / kabul edildi" işareti (tarayıcıda).
- Sonuç tablosunda arama/sıralama.
- Sözleşme oranının altında kesilen satırlar için ayrı bilgi notu (şu an sessizce Matched).

## Bilinen sorunlar
- Belirsiz `AA/GG` – `GG/AA` tarihleri gün/ay varsayılır; iki haneli yıl yalnızca ay adlı tarihlerde okunur.
- Yalnızca bir fatura dosyası ve bir PMS dosyası aynı anda yüklenebilir.
- Birebir aynı iki PMS satırı iki oda sayılıp toplanır; PMS satırı yanlışlıkla iki kez aktarılmışsa faturadaki gerçek mükerrer kaçabilir.
- UTF-8 dışı dosyalar yalnızca Windows-1254 olarak denenir (Kiril, Yunan, Orta Avrupa kodlamaları bozuk görünür; ekranda not var).
