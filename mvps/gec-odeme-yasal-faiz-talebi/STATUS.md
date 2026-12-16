---
status: in-progress
day: 1
---
## Son oturum (2026-12-16)
- Build: geçti · Birim: 24/24 · E2E: 12/12
- Proje kuruldu (Next.js + TS + Tailwind, localStorage; Prisma yok — gerekçe README'de).
- Çekirdek 1–5 tamamlandı: fatura ekleme (varsayılan 30 gün vade) + kalıcılık; gecikme günü / yasal faiz / £40-£70-£100 tazminat;
  3 kademeli talep yazısı + Kopyala; müşteri bazında pano + "ödendi" ile faizin donması + "Calculate as of" tarihi; CSV dışa aktarma.
- BoE Bank Rate tablosu resmi sayfadan alındı (2026-12-16 kontrol).
- **Kabul kriteri 3 hakkında sapma:** Kriter "taban faizin değiştiği tarihi kapsayan gecikmede iki dönemin gün ağırlıklı toplamı"
  diyor. Yürürlükteki düzenleme buna aykırı: 2002 Faiz Oranı Emri md. 4'e göre oran, faizin işlemeye başladığı günden önceki
  30 Haziran / 31 Aralık'taki Bank Rate + %8'dir ve borç boyunca **sabittir** (https://www.legislation.gov.uk/uksi/2002/1675/made).
  Yanlış tutarlı talep yazısı üretmemek için yasal kural uygulandı; `e2e/rate-change.spec.ts` bunu Bank Rate'in 18 Ara 2025'te
  değiştiği bir gecikme üzerinden doğruluyor (tooltip'te referans tarihi/oranı görünüyor).

## Sıradaki işler
- Tester review'ındaki Kritik/Önemli maddeler.
- Fatura düzenleme (şu an yalnızca silip yeniden ekleme var).
- Elle vade tarihi girme seçeneği (terms yerine doğrudan tarih).
- Birden çok faturayı tek talep yazısında birleştirme (aynı müşteri).
- Masaüstünde işlem düğmelerinin satırda sarmasını azaltma.

## Bilinen sorunlar
- Veriler yalnızca bu tarayıcıda; temizlenirse kaybolur (CSV yedeği önerilir).
- Bank Rate tablosu elle güncellenmeli (`lib/late.ts`).
- s.5A(2A) makul tahsil masrafları desteklenmiyor.
