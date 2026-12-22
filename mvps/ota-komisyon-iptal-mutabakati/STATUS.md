---
status: in-progress
day: 3
---
## Son oturum (2026-12-22)
- Build: geçti · Birim: 81/81 · E2E: 24/24
- K1 düzeltildi: `toCsv` formül olarak çalışabilecek hücrelerin başına `'` ekliyor (`= + - @`, sekme, CR ve tam genişlikli biçimler; düz negatif sayılar hariç). `;` ve sekme içeren hücreler de tırnaklanıyor.
- Ö1 düzeltildi: "Channel booking no" gibi başlıklar PMS'in kendi numarasından önce geliyor; iki dosya yüklüyken en çok ortak numara içeren sütun seçiliyor (`bestIdColumns`, elle seçim korunur). Eşleşme %50'nin altındaysa uyarı ve tek tıkla düzeltme önerisi var.
- Y1 düzeltildi: fazla ödemesi 0 olan şüpheli satırlar "tümünü seç"e girmiyor (ekranda not var); elle seçilirse itiraz metninde kredi istemeyen ayrı bölümde.
- Y2 düzeltildi: "Final amount" "Original amount"tan önce geliyor. Yüzde/oran sütunları artık kesilen komisyon sayılmıyor.
- Ek: beklenen komisyon hesaplanamadığında itirazda "0.00" yazılmıyor (CSV'de boş). Eşleme kaydı artık yalnızca elle seçilen alanları tutuyor.
- Ek: "Status values" listesinde durum adı görünmüyordu (açılır kutu tüm satırı kaplıyordu, CSS katman sorunu); düzeltildi.
- Yeni e2e: `e2e/review3.spec.ts`.

## Sıradaki işler
- Satır bazında "itiraz edildi / kabul edildi" işareti (tarayıcıda).
- Sonuç tablosunda arama/sıralama.
- Sözleşme oranının altında kesilen satırlar için ayrı bilgi notu (şu an sessizce Matched).

## Bilinen sorunlar
- Belirsiz `AA/GG` – `GG/AA` tarihleri gün/ay varsayılır.
- Yalnızca bir fatura dosyası ve bir PMS dosyası aynı anda yüklenebilir.
- Birebir aynı iki PMS satırı da iki oda sayılıp toplanır.
