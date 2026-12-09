---
status: in-progress
day: 1
---
## Son oturum (2026-12-09)
- Build: geçti · Birim: 41/41 · E2E: 13/13
- Proje kuruldu; 5 çekirdek özelliğin tamamı çalışıyor: CSV içe aktarma (esnek başlık, `;`/`,`, ondalık virgül, satır bazında hata raporu), Ek I'e göre kapsam etiketleme (elektrik/hidrojen sayılmaz, istisnalar), çift kayıt ayıklama, elle ekleme/silme, yükleme silme; gösterge paneli (kalan, %, sektör/müşavir kırılımı, tahmini aşım tarihi, %80 bandı, aşım tarihi), kalıcı kontrol listesi, yazdırılabilir yıllık özet.
- Her kabul kriteri için E2E testi var (`e2e/import.spec.ts`, `manual.spec.ts`, `dashboard.spec.ts`) + 375 px yatay kaydırma testi.
- Kapsamdan bilinçli sapma: çift kayıt anahtarı beyan no + CN + **net kütle** (aynı beyan + CN, farklı kütle → sayılır ama uyarı rozeti). Gerekçe README'de: aynı CN'li çok kalemli beyannamede eksik saymayı önlemek.
## Sıradaki işler
- Tester review'ındaki maddeler.
- "check code" satırları için tam CN kodunu düzeltme (satır düzenleme) akışı.
- Satır düzenleme (şu an sil + yeniden ekle).
- Çift kayıt için elle "say / sayma" geçersiz kılma.
## Bilinen sorunlar
- Tahmin basit doğrusal (1 Ocak'tan bugüne ortalama); mevsimsellik yok.
- Tek virgüllü kütle (`1,500`) ondalık kabul edilir (1,5 kg); README "Eksikler"de belirtildi. Yükleme ekranında uyarı yok.
