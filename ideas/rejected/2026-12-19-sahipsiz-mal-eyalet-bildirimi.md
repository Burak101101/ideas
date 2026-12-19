---
slug: sahipsiz-mal-eyalet-bildirimi
found: 2026-12-19
category: fintech
source: auto
score: 2.67
---
# Bozdurulmamış çek ve alacakların eyalete sahipsiz mal bildirimi

## Sorun
ABD'deki küçük işletmeler bozdurulmamış maaş/tedarikçi çeklerini, müşteri alacak bakiyelerini ve kullanılmamış hediye kartlarını eyalete göre değişen sürelerle "sahipsiz mal" olarak bildirmek zorunda. Hangi kalemin hangi eyalette ne zaman bildirilmesi gerektiğini, sahibine son tarihten önce mektup gönderilip gönderilmediğini çoğu küçük işletme takip etmiyor; denetimde ceza ve faiz küçük tutarları aşabiliyor.

## Kanıtlar
- https://www.wipfli.com/insights/articles/tax-understand-the-rules-related-to-unclaimed-property-in-your-state — "Each state and U.S. territory has its own reporting, or escheatment, requirements." / "Dormancy periods for unclaimed property vary by state and by property type." (ayrıca sahibine bildirim mektuplarının devirden 60–180 gün önce gönderildiğini yazıyor)
- https://sovos.com/blog/trr/common-unclaimed-property-issues-for-small-businesses/ — küçük işletmelerin denetimde "penalties, interests and estimations" ile karşılaştığını ve "checks that remain outstanding greater than 90 days" incelenmesini öneriyor
- https://www.entrepreneur.com/article/206130 — küçük işletmelerin sahipsiz mal yükümlülüğünü fark etmeden birikmesi üzerine makale (arama özeti; sayfa açılmadı, doğrulanmadı)

## Hedef kullanıcı
Birden çok eyalette çalışanı, müşterisi veya tedarikçisi olan, muhasebesini kendisi ya da dış muhasebeci ile yürüten 5–100 kişilik ABD işletmeleri ve bunlara hizmet veren serbest muhasebeciler.

## Mevcut çözümler ve eksikleri
- Kurumsal sahipsiz mal raporlama yazılımları — kayıt sayısına göre yıllık abonelik; küçük ölçekli ürünün yıllık ~$299'dan başladığı listeleniyor (https://www.capterra.com/p/10052838/ReportMyUP/ — 403, arama özetinden, doğrulanmadı) — eyalet dosyası üretmeye odaklı; açık çekleri muhasebe verisinden otomatik yaşlandırıp "bu kalem şu tarihte şu eyalete gider, sahibine şu tarihe kadar mektup gönder" takvimi çıkarma kısmı zayıf.
- Bankaların ödeme hizmetleri içindeki otomatik devir hizmetleri — https://www.usbank.com/corporate-and-commercial-banking/insights/risk/compliance/automate-escheatment.html — orta/büyük kurumsal müşteriye yönelik, küçük işletmeye uygun değil.
- Tablo + muhasebe yazılımındaki açık çek raporu — eyalet kuralı ve son tarih içermez.

## Değerlendirme (2026-12-19)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR fintech 2026-12-19: 544 toplam, 35 ≥$2K gelir, oran %6.4 (`pipeline/logs/2026-12-19-trustmrr.md`) — orta sinyal; denetimde ceza/faiz riski kaynaklı (https://sovos.com/blog/trr/common-unclaimed-property-issues-for-small-businesses/), ancak küçük işletmelerin aktif çözüm aradığına dair doğrudan kanıt zayıf |
| büyüme | 2 | Eyalet yasalarına bağlı, durağan yükümlülük; büyüme trendi verisi yok |
| rekabet | 2 | Küçük/orta işletmeye yönelik hazır ürünler var: ~$299/yıl başlangıçlı SMB ürünü (https://slashdot.org/software/p/ReportMyUP/), ~$1.200/yıl ürün (https://slashdot.org/software/p/Simple-Escheat/), kurumsal çözümler (https://sovos.com/trr/products/unclaimed-property-reporting/) — düşük fiyatlı segment bile dolu |
| farklılaşma | 3 | Açık çek yaşlandırma + sahibine mektup son tarihi takvimi somut bir eksik, ancak mevcut SMB ürünü zaten "reportable property" tespitinden NAUPA dosyasına kadar kapsıyor (https://www.capterra.com/p/10052838/ReportMyUP/) |
| dağıtım | 3 | Serbest muhasebeciler üzerinden ulaşılabilir; işletme sahipleri yükümlülüğün farkında olmadığı için doğrudan talep düşük |
| yapılabilirlik | 3 | Çekirdek (çek listesi içe aktarma + yaşlandırma) kolay; ama eyalet × mülk tipi bekleme süresi tablosu (https://www.wipfli.com/insights/articles/tax-understand-the-rules-related-to-unclaimed-property-in-your-state) büyük ve hata maliyeti yüksek bir veri işi |

**Ortalama:** 2.67 — **Karar:** kaldı
