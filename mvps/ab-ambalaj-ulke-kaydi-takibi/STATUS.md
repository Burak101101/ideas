---
status: in-progress
day: 1
---
## Son oturum (2026-12-03)
- Build: geçti · Birim: 29/29 · E2E: 12/12
- Proje kuruldu; MVP Kapsamı'ndaki 5 çekirdek özelliğin hepsi yapıldı: ülke kural kartları (DE/FR/ES/IT, kaynaklı JSON), ürün + sipariş CSV → ülke × malzeme tablosu, kayıt defteri + "missing" rozeti, 12 aylık beyan takvimi, localStorage + CSV indirme.
- Her kabul kriteri için e2e testi var (`e2e/countries`, `weights`, `registrations`, `deadlines`, `download`) + mobil taşma testi.

## Sıradaki işler
- Tester review'ındaki maddeler.
- JSON yedek dışa/içe aktarma ve "tüm veriyi sil".
- Sipariş CSV'sinde tarih sütunu varsa döneme (ay/çeyrek/yıl) göre filtre — beyan dönemiyle eşleşen tablo.
- Ülke kapsamını genişletmek (ör. AT, NL, BE) — yalnızca resmi kaynak bulunursa.

## Bilinen sorunlar
- İtalya CONAI eşikleri 2020 tarihli kaynaktan; 2026 için doğrulanamadı (kartta yazıyor).
- FR ve IT temsilci zorunluluğu belirsiz (AB md. 45(3) askıya alma önerisi).
