---
status: in-progress
day: 1
---
## Son oturum (2026-12-26)
- Build: geçti · Birim: 59/59 · E2E: 12/12
- Proje kuruldu; kapsamdaki beş çekirdek özellik yapıldı: sözleşme profili, mutabakat girişi ve doğru pay hesabı, satır işaretleri (hariç kalem, pay oranı, tavan), itiraz son tarihi ve liste vurgusu, düzenlenebilir/yazdırılabilir itiraz mektubu.
- Beş kabul kriterinin her biri için e2e testi: `e2e/criteria.spec.ts`. Yolculuk, iki sekme, yedek ve uç girdiler: `e2e/journey.spec.ts`.
- Kapsama ek küçük kolaylıklar: tablodan satır yapıştırma, önceki yılın kalemlerini kopyalama, JSON yedek, örnek veri.

## Sıradaki işler
- Tester review'ından gelecek maddeler.
- Yılın bir kısmında kiracı olunan yıllar için ay oranı (ilk/son yıl).
- Sözleşme şartlarının yıla göre saklanması (alan ya da tavan değişince eski yıllar etkilenmesin).

## Bilinen sorunlar
- Kısmi yılda pay tam yıl hesaplanır; gerçek bir fazla ödeme "eksik faturalanmış" görünebilir.
- Sözleşme şartını değiştirmek o kiranın bütün yıllarını yeniden hesaplar.
- Tavan yalnızca bir önceki yılın gerçek gideriyle karşılaştırılır; kümülatif tavan yok.
- Hariç kalem eşleşmesi kelime tabanlıdır ("legal fees", "Legal and accounting fees" satırıyla da eşleşir); satır elle "Allowed" yapılabilir.
