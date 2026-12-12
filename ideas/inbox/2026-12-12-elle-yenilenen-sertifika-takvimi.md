---
slug: elle-yenilenen-sertifika-takvimi
found: 2026-12-12
category: security
source: auto
---
# Otomatik yenilenemeyen TLS sertifikalarının yenileme takvimi

## Sorun
Genel TLS sertifikalarının azami ömrü 15 Mart 2026'da 398 günden 200 güne indi; Mart 2027'de 100, Mart 2029'da 47 güne inecek. ACME desteklemeyen cihazlarda (eski sunucular, gömülü cihazlar, ağ cihazları, yazıcılar) sertifikayı elle yenileyip yükleyen küçük BT ekipleri ve MSP'ler için bu, yılda 2 olan elle değişimi 2027'de ~4'e, 2029'da ~8'e çıkarıyor; kaçan bir yenileme kesintiye yol açıyor. Ayrıca alan adı doğrulaması (DCV) artık en fazla 200 gün yeniden kullanılabildiğinden her yenilemede yeniden doğrulama gerekiyor.

## Kanıtlar
- https://news.ycombinator.com/item?id=50154803 — "legacy systems and embedded devices I have to deal with that have no certificate automation functionality ... still require manual enrollment ... the decreasing certificate lifetimes makes the problem that much more excruciating" (19 Ekim 2026, API ile doğrulandı)
- https://news.ycombinator.com/item?id=50009650 — "I recently purchased an yearly wildcard SSL certificate and was notified that the certificate needs to be resigned every 200 days, why!?" (8 Ekim 2026, API ile doğrulandı)
- https://news.ycombinator.com/item?id=50026465 — önerilen erken yenileme oranı yüzünden "I can no longer take a month off without needing to be prepared to debug a certificate re-issuance problem" (9 Ekim 2026, API ile doğrulandı)
- https://www.ssl.com/article/the-200-day-certificate-deadline-is-coming-are-you-ready/ — takvim: 200 gün (Mart 2026), 100 gün (Mart 2027), 47 gün (Mart 2029); DCV 2029'da 10 günde bir (arama özeti)
- https://www.digicert.com/blog/your-tls-certificate-may-expire-soon — büyük bir CA'nın 24 Şubat 2026'da 199 gün azami ömre geçtiği (arama özeti, doğrulanmadı)
- https://www.ssl.com/guide/certificate-renewal-and-the-dcv-200-day-domain-reuse-policy-what-changes-for-renewals/ — "A domain validated for last year's certificate will almost always be outside the 200-day window by renewal time" (arama özeti)

Ödeme isteği işareti: ücretli izleme/yaşam döngüsü araçları var (aşağıda); bir CA'nın MSP satış rehberi elle yapılan her sertifika değişimi için $750–$1K hizmet bedeli örneği veriyor (https://www.digicert.com/content/dam/digicert/pdfs/guide/msp-partner-program-sellers-guide.pdf, arama özeti, doğrulanmadı — satıcı iddiası).

## Hedef kullanıcı
Birden çok müşterinin ACME desteklemeyen cihaz/uygulamalarında sertifika değiştiren küçük MSP'ler ve 1–5 kişilik BT ekipleri.

## Mevcut çözümler ve eksikleri
- Sertifika bitiş izleme servisleri — https://trackssl.com/pricing/ (200 sertifika ~$72/ay, arama özeti), CertWatch ($12–29/ay, arama özeti), https://sslmate.com/certspotter/pricing ($15–500/ay, arama özeti) — bitişi uyarıyor ama sertifikanın hangi cihazlara elle kurulacağını, adımlarını, sorumlusunu ve yeniden DCV gerekliliğini takip etmiyor.
- Kurumsal sertifika yaşam döngüsü platformları — https://sectigo.com/certificate-manager-pro, https://www.manageengine.com/key-manager/ssl-certificate-monitoring.html — otomasyonları büyük ölçüde ACME/ajan temelli; küçük ekip için pahalı/karmaşık (yorum).
- ACME otomasyon araçları — yalnızca ACME konuşabilen hedeflerde çözüm; sorun tam olarak bunların dışında kalan cihazlar.

Çözüm fikri (kendi tasarımımız): her sertifika için "nereye kuruluyor" listesi (cihaz, müşteri, kurulum adımları/runbook, sorumlu) → ömür kurallarına (200/100/47 gün) göre ileriye dönük yenileme ve DCV takvimi, müşteri bazında aylık iş yükü tahmini → yenileme yaklaşınca görev oluşturma, her cihaz için "kuruldu" onayı ve uzak uç noktadan gerçekten yeni sertifikanın sunulduğunu kontrol etme; MSP için değişim başına faturalanabilir iş raporu.
