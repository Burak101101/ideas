---
status: in-progress
day: 2
---
## Son oturum (2026-12-27)
- Build: geçti · Birim: 107/107 · E2E: 17/17
- **Ö1 düzeltildi:** 2–4 ondalığa yuvarlanmış pay (yazılı ya da faturadan anlaşılan) yuvarlama olarak açıklanıyor, itiraz başlatmıyor.
- **Ö2 düzeltildi:** boşluklu metinde ilk (ve en büyük) tutar bina toplamı alınıyor; belirsiz satırlar eklenmeyip kutuda kalıyor; "CAM total", "Reconciliation 2025" gibi satırlar atlanıp bildiriliyor.
- **Ö3 düzeltildi:** kiracı olunan ay/gün girilebiliyor, bütün bulgular oranlanıyor; "yarım yıl kiracıya tam yıl faturası" yeni bulgu. Süre girilmemiş düşük faturada "nothing to dispute" yerine uyarı çıkıyor.
- **Y1:** eskiyen mektup tarihi için uyarı ve tek tıkla güncelleme. **Y2:** mektup metni boşaltılabiliyor. **Y3:** faturaya yansımamış bulgular mektuba girmiyor, yuvarlama numaralı madde değil. **Y4:** mutabakat kendi sözleşme şartlarıyla sabitlenebiliyor.
- Testler: `tests/review1.test.ts`, `e2e/review1.spec.ts`. `tests/calc.test.ts` içindeki bir beklenti Y3 gereği değişti (faturalanmamış hariç kalem artık bulgu + düşüm çifti değil, `notBilled`).

## Sıradaki işler
- Tester review'ından gelecek maddeler.

## Bilinen sorunlar
- Tavan yalnızca bir önceki yılın gerçek gideriyle karşılaştırılır; kümülatif tavan yok.
- Hariç kalem eşleşmesi kelime tabanlıdır ("legal fees", "Legal and accounting fees" satırıyla da eşleşir); satır elle "Allowed" yapılabilir.
- Yapıştırmada ilk sütun bütçe ya da önceki yıl gibi başka bir bina toplamıysa ayırt edilemez; ekranda "check them" uyarısı çıkar.
- Süre girilmediğinde, yüksek oranla kesilmiş ve tesadüfen tam yıla denk gelen kısmi yıl faturası ancak mutabakattaki yüzde yazılırsa fark edilir.
- Yüzde girilmemişse, kısmi yılda en çok 2 günlük farka denk gelen küçük bir oran hatası sayım farkı olarak gösterilir.
