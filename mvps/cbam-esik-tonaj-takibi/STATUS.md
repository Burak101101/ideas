---
status: in-progress
day: 2
---
## Son oturum (2026-12-10)
- Build: geçti · Birim: 56/56 · E2E: 20/20
- K1 düzeltildi: satır başına üst sınır 2 000 t (CSV'de satır hatası, elle eklemede form hatası); Int taşması artık oluşamıyor, yıl sayfaları 200 dönüyor (E2E).
- K2 düzeltildi: `1,500` / `12.500` gibi belirsiz kütleler sessizce okunmuyor. Biçim dosyadaki belirsiz olmayan değerlerden çıkarılıyor; çıkarılamazsa satır "ambiguous" hatasıyla atlanıyor. Yükleme formuna "Number format" seçimi eklendi (birim + E2E: 13.5 t).
- Ö1 düzeltildi: çift kayıt anahtarı ve özetteki CN dökümü ilk 8 haneyi kullanıyor (TARIC 10 hane = CN 8 hane).
- Ö2 düzeltildi: her sütun tek alana atanıyor; tarih içeren başlıklar beyan no adayı değil.
- Ö3 düzeltildi: ithalatçı adı + EORI (yeni `Profile` tablosu, migration `importer_profile`), yıllık özet başlığında gösteriliyor; EORI doğrulaması.
- Y1 düzeltildi: kırılım tablolarında `overflow-wrap:anywhere`; 80 karakterlik müşavir adıyla 375 px E2E testi.
- Y2 düzeltildi: geçersiz `?year=` gösterilen yılın URL'sine yönlendiriliyor.
## Sıradaki işler
- "check code" satırları için tam CN kodunu düzeltme (satır düzenleme) akışı.
- Satır düzenleme (şu an sil + yeniden ekle).
- Çift kayıt için elle "say / sayma" geçersiz kılma.
## Bilinen sorunlar
- Tahmin basit doğrusal (1 Ocak'tan bugüne ortalama); mevsimsellik yok.
- Sayı biçimi yükleme başına seçilir; tek dosyada karışık biçim desteklenmez.
- 2 000 t sınırından önce (gün 1 sürümüyle) kaydedilmiş daha büyük satırlar varsa veritabanından elle silinmeli.
