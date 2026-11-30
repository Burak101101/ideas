---
status: in-progress
day: 1
---
## Son oturum (2026-11-30)
- Build: geçti · Birim: 29/29 · E2E: 12/12
- Proje kuruldu (Next.js 15 + TS + Tailwind v4, veri `localStorage`'da; Prisma yok — gerekçe README'de).
- Çekirdek 1: hibe ekle/düzenle/sil (fon veren, isteğe bağlı hibe adı, tutar, başlangıç/bitiş); doğrulama (zorunlu alanlar, ≤2 ondalık, bitiş ≥ başlangıç); silme satır içi onaylı.
- Çekirdek 2: hibe başına rapor (anlatı/mali, son tarih, isteğe bağlı etiket); tüm hibelerin raporları tek "Upcoming reports" listesinde tarih sıralı; ≤14 gün "Due soon", geçmiş+bekliyor "Overdue"; "Sent" kutusu durumu "submitted" yapar ve işareti kaldırır; özet sayaçlar (gecikmiş / 14 gün / bekleyen).
- Çekirdek 3: bütçe kalemleri + harcamalar; kalem bazında planlanan / harcanan / kalan / % (sent cinsinden tam sayı), toplam satırı, aşımda kırmızı; kalem toplamı hibe tutarından farklıysa not.
- Çekirdek 4: ".ics indir" — her rapor için bir all-day `VEVENT` (RFC 5545 kaçışlama + 75 oktet katlama, CRLF).
- Çekirdek 5: `localStorage` kalıcılığı; JSON dışa/içe aktarma (sürümlü biçim, geçersiz dosya hiç içe aktarılmaz ve hata gösterir; mevcut veri varsa değiştirme onayı); "Clear all data".
- Mobil: 390 px'te yatay kaydırma yok (e2e ile doğrulandı).

## Sıradaki işler
- Var olan raporun son tarihini/türünü/etiketini düzenleme (şimdilik sil + yeniden ekle)
- Tekrarlayan rapor oluşturma (ör. hibe dönemi boyunca her çeyrek mali rapor) — kapsamda yok ama veri girişini çok kısaltır
- Bütçe kalemi ve harcama düzenleme; harcaması olan kalemi silme (şimdilik devre dışı)
- Yaklaşan raporlar listesinde "gönderilenleri gizle" filtresi
- Kaydedilmemiş form girdisi varken başka hibeye geçince uyarı

## Bilinen sorunlar
- Veri yalnızca bu tarayıcıda; ekip paylaşımı JSON dışa/içe aktarma ve .ics ile.
- `localStorage`'daki bozuk kayıtlar yüklenirken sessizce atlanır.
- .ics anlık görüntüdür; takvim aboneliği (otomatik güncellenen URL) yok — sunucu gerektirir.
