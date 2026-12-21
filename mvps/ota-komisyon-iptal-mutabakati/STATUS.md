---
status: in-progress
day: 2
---
## Son oturum (2026-12-21)
- Build: geçti · Birim: 69/69 · E2E: 16/16
- Ö1 düzeltildi: sütun tahmini puanlı ipuçlarına geçti (`lib/mapping.ts`); "Commissionable amount" → taban, "Commission" → komisyon; PMS'te "Channel"/"Kanal"/"Total" rezervasyon no sayılmıyor. Aynı sütun iki alana seçilirse uyarı (`duplicateColumns`). Gerçekçi başlık setleriyle birim testleri eklendi.
- Ö2 düzeltildi: aynı rezervasyon numaralı PMS satırları toplanıyor (`mergePms`); kısmi iptal ve tamamı no-show/iptal grup kuralları; tabloda "N PMS rows".
- Ö3 düzeltildi: Türkçe no-show terimleri ("Gelmedi", "Gelmeyen", "Giriş yapmadı") tanınıyor; PMS panelinde dosyadaki durum değerleri adetleriyle listeleniyor, anlamı elle değiştirilebiliyor ve hatırlanıyor.
- Y1: PDF / Excel / ikili dosyada açıklayıcı hata. Y2: `app/icon.svg` (favicon 404 yok). Y3: itiraz metnine isteğe bağlı fatura no/dönem ve tesis adı. Y4: sözleşme oranının altındaki komisyon artık şüpheli değil.
- Tester'ın Türkçe otel senaryosunu tekrar eden e2e (`e2e/realistic.spec.ts`).

## Sıradaki işler
- Satır bazında "itiraz edildi / kabul edildi" işareti (tarayıcıda).
- Sonuç tablosunda arama/sıralama.
- Sözleşme oranının altında kesilen satırlar için ayrı bilgi notu (şu an sessizce Matched).

## Bilinen sorunlar
- Belirsiz `AA/GG` – `GG/AA` tarihleri gün/ay varsayılır.
- Yalnızca bir fatura dosyası ve bir PMS dosyası aynı anda yüklenebilir.
- Birebir aynı iki PMS satırı da iki oda sayılıp toplanır.
