---
status: in-progress
day: 1
---
## Son oturum (2026-12-20)
- Build: geçti · Birim: 47/47 · E2E: 11/11
- Proje kuruldu (Next.js + TS + Tailwind, istemci tarafı; Prisma yok — gerekçe README'de).
- Çekirdek 1: iki CSV yükleme + sütun eşleme, başlık imzasıyla `localStorage`'da hatırlama.
- Çekirdek 2: rezervasyon no ile eşleştirme (büyük/küçük harf, boşluk, `#` yok sayılır); Matched / Suspect / Not in PMS / Not on invoice.
- Çekirdek 3: iptal, no-show, konaklama farkı, taban tutar farkı, oran farkı, mükerrer satır kuralları.
- Çekirdek 4: seçim, tahmini fazla ödeme toplamı, 4 sütunlu itiraz CSV'si, kopyalanabilir/görüntülenebilir itiraz metni.
- Çekirdek 5: örnek veri düğmesi.
- Tüm kabul kriterleri için e2e testleri (`e2e/sample`, `mapping`, `rules`, `dispute`).

## Sıradaki işler
- Tester review'ındaki maddeler.
- PMS durum değerleri için elle eşleme (tanınmayan durum metinleri).
- Satır bazında "itiraz edildi / kabul edildi" işareti (tarayıcıda).
- Sonuç tablosunda arama/sıralama.

## Bilinen sorunlar
- Belirsiz `AA/GG` – `GG/AA` tarihleri gün/ay varsayılır.
- Yalnızca bir fatura dosyası ve bir PMS dosyası aynı anda yüklenebilir.
