---
status: in-progress
day: 1
---
## Son oturum (2026-12-18)
- Build: geçti · Birim: 29/29 · E2E: 7/7
- Proje kuruldu (Next.js 15 + TS + Tailwind v4, veri localStorage'da — gerekçe README'de).
- Çekirdek özellik 1–5'in hepsi yapıldı: hasar dosyası + son tarih (180 gün / 1 yıl / özel; hasar tarihi ya da son ACV ödemesi), kapsam kalemleri, ödemeler (ACV / amortisman serbest bırakma, kalemlere ACV oranında dağıtım), faturalar (RCV oranında dağıtım, ≤1 MB ek), kalem/dosya bazında ödenen–holdback–harcanan–talep edilebilir, "Missing receipt" etiketi, ≤30 gün / süresi geçmiş uyarısı (liste + dosya sayfası), CSV + yazdırılabilir özet.
- Beş kabul kriterinin her biri için e2e testi var (deadline, items, alerts, summary); ayrıca doğrulama, ek dosya ve 375px taşma testi.

## Sıradaki işler
- Tester review'ındaki maddeler.
- Mobilde kalem tablosu yatay kayıyor (kendi kutusunda); dar ekranda kart düzeni düşünülebilir.
- Tüm verinin JSON yedeği / içe aktarma (tarayıcı verisi silinirse kayıp riski).
- Ödeme düzenlenirken kalem dağıtımını elle girme seçeneği (şu an yalnızca orantılı).

## Bilinen sorunlar
- Ekler localStorage'da tutulduğu için toplam ~5 MB sınırı var; dolunca kayıt hata mesajıyla reddediliyor.
