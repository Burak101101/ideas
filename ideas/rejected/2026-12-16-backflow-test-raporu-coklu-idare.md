---
slug: backflow-test-raporu-coklu-idare
found: 2026-12-16
category: utilities
source: auto
score: 3.33
---
# Çok idareye backflow test raporu gönderimi

## Sorun
ABD'de birden çok su idaresinin bölgesinde çalışan bağımsız/küçük backflow (geri akış önleyici) test teknisyenleri, her idarenin ayrı portalına, ayrı formatta ve farklı sürelerde (24 saat – 14 gün) test sonucu girmek, her idarede ayrı yıllık kayıt/sertifika yenilemek zorunda. Süre kaçırmak veya eksik form, tester kaydının askıya alınmasına (ör. Austin'de 2 yılda 3 ihlal bildirimi → 1 yıl kayıt kaybı) ve müşteri işinin kaybına yol açıyor.

## Kanıtlar
- https://www.columbus.gov/Services/Columbus-Water-Power/Information-for-Customers/Public-Utility-Contractors/Cross-Connection-Backflow-Control/Testers-Information — "testers must use the web site for all annual test submittals" / "not to exceed 5 days after the test"; 30 günden uzun onaysız kalırsa "$100 initial fee" yeniden ödeniyor.
- https://www.austintexas.gov/department/backflow-prevention-assembly-tester-information — 5 takvim günü içinde gönderim; 2 yılda 3 Tester NOV kaydı tester kaydını 1 yıl kaybettirebilir (arama özeti, sayfa açılarak doğrulanmadı).
- https://bouldercolorado.gov/backflow-portal-frequently-asked-questions — portal geçmiş test raporlarını göstermiyor, her testi PDF olarak kaydetmek öneriliyor (arama özeti; sayfa 403, doğrulanmadı).
- https://longmontcolorado.gov/wp-content/uploads/2026/02/Backflow-Website-FAQs-SC-Edits-2026.pdf — 2 Şubat 2026'dan itibaren tüm testerlar belirli bir üçüncü taraf portalı kullanmak zorunda; başarısız test 24 saat içinde bildirilmeli (arama özeti, doğrulanmadı).
- https://www.portland.gov/water/backflow-prevention/submit-backflow-test-reports — yalnızca idare etiketli basılı kopya posta ile kabul (arama özeti, doğrulanmadı). Yakima, Tualatin Valley, Mesa gibi idareler ise kâğıt/e-posta kabul etmiyor → aynı teknisyen için zıt kanallar.

## Hedef kullanıcı
3–10 farklı su idaresinin bölgesinde test yapan bağımsız backflow testerları ve 1–10 teknisyenli tesisat/yangın sprinkler firmaları.

## Mevcut çözümler ve eksikleri
- Tester odaklı saha/rapor yazılımları — https://r2utility.com/subscriptions/service-subscription/ (Basic $25/ay "Independent testers and smaller service operations", Professional $150/ay, Enterprise $300/ay) — rapor üretimi var; ancak her idarenin kendi portalına girişi ve idare bazlı süre/kayıt yenileme takibi yine elle.
- Per-tester ücretli raporlama aracı — Capterra listelemesi $15/ay/aktif tester (https://www.capterra.com/p/165034/C3Backflow/, doğrulanmadı) — çoğunlukla tek idare tarafı.
- Genel saha hizmeti yazılımları (teknisyen başına ~$265–485/ay, üçüncü taraf tahmin, doğrulanmadı) — küçük tester için pahalı ve idare kurallarını bilmiyor.
- Eksik: "hangi cihaz hangi idarede, hangi formla, kaç gün içinde, hangi kanaldan gönderilecek; hangi idarede kaydım/kalibrasyon sertifikam ne zaman bitiyor" tek panosu yok.

## Değerlendirme (2026-12-16)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `utilities`: 1262 toplam, 80 ≥$2K gelir, oran %6.3 (orta sinyal, `pipeline/logs/2026-12-16-trustmrr.md`). Dosyadaki kanıtlar resmi idare sayfaları (Columbus 5 gün kuralı doğrulandı), ama teknisyenlerin kendi ağzından şikâyet/ödeme isteği kanıtı yok. |
| büyüme | 3 | İdareler portala geçiyor: Tualatin Valley kâğıt rapor kabul etmiyor (https://www.tvwd.org/district/page/certified-testers), Longmont 2026'da portal zorunluluğu getirdi (dosyadaki kanıt, doğrulanmadı). Pazar büyüklüğü/trend verisi yok. |
| rekabet | 3 | Tester tarafında çok sayıda araç var: Syncta "correct purveyor forms" ile sonuç gönderdiğini söylüyor (https://www.syncta.com/backflow-testers), SwiftComply idareye özel formları destekliyor (https://intercom.help/swiftcomply/en/articles/9077827-test-report-entry), R2 $25/ay'dan başlıyor (dosyadaki kanıt). İdareler de farklı portallar (BSI Online, Tokay, iBAK) kullanıyor. Boşluk dar. |
| farklılaşma | 3 | "Hangi idarede hangi süre/kanal + kayıt/kalibrasyon yenileme takvimi" panosu somut ama mevcut rapor yazılımlarının kolayca ekleyebileceği bir özellik; portallara otomatik gönderim yapamayacağımız için asıl zaman kaybını çözmüyor. |
| dağıtım | 3 | Hedef kitle niş ama tanımlı (sertifikalı tester listeleri idare sitelerinde, ASSE/AWWA eğitim kanalları); şehir bazlı "backflow tester registration" SEO sayfaları mümkün. Topluluk/forum kanalı kanıtı yok. |
| yapılabilirlik | 5 | Cihaz/idare/süre kayıtları, kural tablosu, hatırlatma ve PDF arşivi; harici ücretli API gerekmez. |

**Ortalama:** 3.33 — **Karar:** kaldı
