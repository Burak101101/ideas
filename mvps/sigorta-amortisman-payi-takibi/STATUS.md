---
status: in-progress
day: 2
---
## Son oturum (2026-12-19)
- Build: geçti · Birim: 40/40 · E2E: 13/13
- **Ö3 düzeltildi:** geri alınabilir tutar = `min(holdback, max(0, harcanan − max(ödenen, ACV)))`. ACV ödenmemiş/eksik ödenmişken harcama artık amortisman talebi sayılmıyor; kalemde "ACV owed $…" etiketi ve dosya sayfasında ödenmemiş ACV uyarısı var. Kabul kriteri 3'ün rakamları ($3.000 → $5.000 sınırı) değişmedi.
- **Ö1 düzeltildi:** dosyaya isteğe bağlı sigortacı, poliçe no, hasar (claim) no, sigortalı, riskli adres, iletişim alanları eklendi. Yazdırma sayfasının başında tablo hâlinde, CSV'nin başında "alan,değer" bloğu olarak (boş satırdan sonra kalem tablosu) çıkıyor; dosya sayfasında da görünüyor, boşsa doldurma hatırlatması var. Eski kayıtlar boş alanlarla yükleniyor.
- **Ö2 düzeltildi:** ana sayfada "Back up & restore": tüm dosyalar + ekler tek JSON olarak indiriliyor, geri yükleme aynı id'li dosyaları değiştirip yenileri ekliyor (geçersiz dosya reddediliyor). Hiç yedek yoksa ya da son yedek 30 günden eskiyse uyarı gösteriliyor.
- **Y1:** dar ekranda kalem tablosunun üstünde "yana kaydır" ipucu.
- **Y2:** yazdırma sayfası görüntü (PNG/JPEG/GIF/WebP) faturaları yeni sayfada çoğaltıyor; PDF ekler için "ayrıca ekleyin" listesi ve indirme bağlantıları; mektup metni buna göre düzeltildi.
- **Y3:** kalemsiz dosyada uyarı metni "No line items yet — …".
- **Y4:** kalemi olan ve bekleyen holdback'i 0 olan dosya "All depreciation recovered" rozeti alıyor, süre uyarısı gösterilmiyor (ayrı "kapat" düğmesi yerine otomatik).

## Sıradaki işler
- Tester review'ındaki yeni maddeler.
- Ödeme düzenlenirken kalem dağıtımını elle girme seçeneği (şu an yalnızca orantılı).
- Dar ekranda kalem tablosu için kart düzeni (şu an ipucu + yatay kaydırma).
- PDF ekleri tek dosyada toplama (zip ya da birleştirilmiş PDF) — bağımlılık gerektirir.

## Bilinen sorunlar
- Ekler localStorage'da tutulduğu için toplam ~5 MB sınırı var; dolunca kayıt hata mesajıyla reddediliyor.
- Yedek hatırlatması tarayıcı başına "son indirme" tarihine bakar; yedeğin gerçekten saklandığını bilemez.
