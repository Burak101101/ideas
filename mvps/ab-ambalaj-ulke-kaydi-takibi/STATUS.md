---
status: in-progress
day: 2
---
## Son oturum (2026-12-04)
- Build: geçti · Birim: 43/43 · E2E: 17/17
- **Ö1 düzeltildi:** sütunlar artık puanlanarak seçiliyor (`lib/csv.ts` `detectColumns`): teslimat/shipping ülkesi > fatura ülkesi; "Lineitem name"/"Product name" > SKU > genel "item/product" > çıplak "Name"; miktar için kelime sınırı (`Discount Code` artık miktar sayılmıyor). Sipariş numarası ve sipariş tarihi sütunları da tanınıyor. Aynı siparişin ek kalem satırlarında boş ülke/tarih, o siparişin ilk satırından alınıyor. Yüklemeden sonra "Columns used from <dosya>" panelinde 5 açılır liste (ülke, ürün, miktar, sipariş no, tarih); değiştirince tablo hemen yeniden hesaplanıyor. Ülke/ürün sütunu bulunamazsa da panel çıkıyor, kullanıcı seçip içe aktarabiliyor. Review'daki örnek başlıkla birim + e2e testi eklendi (`tests/csv.test.ts`, `e2e/import.spec.ts`).
- **Y1 düzeltildi:** yalnızca AB ülke kodları sayılıyor; `EL` → `GR`. Bilinen AB dışı ülkeler (US, GB/UK, CH, NO, "United Kingdom" …) "outside the EU — not counted" olarak ayrı sayılıyor ve özetleniyor; `XX` gibi geçersiz kodlar "Unknown country". Toplama ve indirilen TOTAL satırına girmiyorlar.
- **Y2 düzeltildi:** yükleme alanında "raporladığın dönemin siparişlerini yükle" ipucu; dosyada okunabilir sipariş tarihi varsa tarih aralığı gösteriliyor ve "Reporting period" seçimi (yıl ve çeyrek) tabloyu ve indirmeyi o döneme daraltıyor. Seçim localStorage'da kalıyor (eski kayıtlarla uyumlu, alan isteğe bağlı). İndirilen dosya adı dönemi içeriyor.
- **Y3 düzeltildi:** indirilen CSV'de ülke ve TOTAL satırları için `paper_kg … total_kg` sütunları (ekrandaki gram sütunları değişmedi).

## Sıradaki işler
- JSON yedek dışa/içe aktarma ve "tüm veriyi sil".
- Aylık beyan eden ülkeler için (IT aylık) ay bazında dönem seçimi; şu an yıl ve çeyrek var.
- Tarih biçimi `11/03/2026` gibi gün/ay belirsiz olduğunda kullanıcıya biçim seçtirmek (şu an bu satırlar "tarihsiz" sayılıyor).
- Ülke kapsamını genişletmek (ör. AT, NL, BE) — yalnızca resmi kaynak bulunursa.

## Bilinen sorunlar
- İtalya CONAI eşikleri 2020 tarihli kaynaktan; 2026 için doğrulanamadı (kartta yazıyor).
- FR ve IT temsilci zorunluluğu belirsiz (AB md. 45(3) askıya alma önerisi).
- Sütun eşleme seçimi yalnızca yükleme oturumu boyunca değiştirilebilir (ham dosya localStorage'a yazılmıyor); sayfa yenilendikten sonra değiştirmek için dosyayı yeniden yüklemek gerekir.
