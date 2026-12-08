---
status: in-progress
day: 2
---
## Son oturum (2026-12-08)
- Build: geçti · Birim: 40/40 · E2E: 19/19
- **K1 düzeltildi:** gerçek değer girilmiş kazanılmış işin durumu kilitlendi (`lib/rules.ts` `transitionsFor`); "Back to sent"/"Mark lost"/"Edit" gizli, `setStatus` ve `saveQuote` sunucu tarafında da reddediyor, düzenleme sayfası yönlendiriyor. Sonucu değiştirmek için onaylı "Clear actuals" eylemi eklendi. "won" dışına geçişte `completedAt` sıfırlanıyor. Rapor yalnızca tüm gerçek değerleri dolu işleri sayıyor (`isCompleteJob`, eksik değer artık 0 sayılmıyor). Migration eski veride gerçekleri silinmiş ama "completed" kalan işlerin işaretini kaldırıyor. Bu sırada bulunan hata: gerçekleşen formu temizlemeden sonra eski değerleri gösteriyordu — sunucudaki değerlerle eşitleniyor.
- **Ö1 düzeltildi:** makinesi seçili ama süresi 0/boş operasyon ve malzemesi seçili ama miktarı boş/0 satır artık hata veriyor (sessizce atlanmıyor); toplam fiyat 0 ise teklif kaydedilmiyor.
- **Y1:** telefonda toplam paneli tek satır özet (≈100 px altında).
- **Y2:** teklife "Customer address / contact" alanı; yazdırma sayfasında müşteri adının altında.
- **Y3:** yeni `quotedAt` alanı; her kayıt/düzenlemede güncelleniyor, yazdırma tarihi ve geçerlilik buna göre. Eski teklifler oluşturma tarihini korur.
- **Y4:** uzunluk sınırları (müşteri/parça 120, adres 300, not 2000, açıklama 80) hem sunucu doğrulamasında hem `maxLength`.
- **Y5:** Rates listesinde Save ve Delete aynı satırda.
- Yeni testler: `tests/rules.test.ts`, `tests/parse.test.ts` (Ö1/Y2/Y4), `e2e/review-fixes.spec.ts` (K1 kilit + temizleme + onay iptali, Ö1 iki senaryo, Y1, Y2).

## Sıradaki işler
- Rapora dönem filtresi (son 3/6/12 ay) ve müşteri bazında kazanma oranı.
- Teklifi kopyalayarak yeni teklif ("tekrar sipariş").
- Adet kademeleri (aynı teklifte 10/50/100 adet fiyatları).
- Rapor ve teklif listesini CSV olarak indirme.

## Bilinen sorunlar
- Taslak teklifi düzenleyip kaydetmek tüm satırları güncel ücretlerle yeniden fiyatlar (sayfada yazıyor).
- Form hata mesajlarındaki satır numaraları, tamamen boş satırlar atlandıktan sonraki sıraya göre.
- Kimlik doğrulama yok; tek kullanıcı, yerel/özel kullanım için.
