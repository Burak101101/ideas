---
slug: elle-yenilenen-sertifika-takvimi
found: 2026-12-12
category: security
source: auto
score: 3.83
priority: 1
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

## Değerlendirme (2026-12-12)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 4 | TrustMRR `security`: 222 toplam, 23 ≥$2K gelir, oran %10.4 (güçlü sinyal; `pipeline/logs/2026-12-12-trustmrr.md`). Dosyada API ile doğrulanmış 3 HN şikâyeti (50154803, 50009650, 50026465) ve ücretli izleme araçları var. |
| büyüme | 5 | Azami ömür 200 → 100 (Mart 2027) → 47 gün (Mart 2029), elle değişim sayısı zorunlu olarak artıyor (https://www.entrust.com/resources/learn/47-day-tls-certificates-certificate-lifecycle-management). Sertifika yaşam döngüsü yönetimi pazarının 2026'da ~$1.77 milyar, yıllık ~%19.8 büyüme tahmini (https://www.mordorintelligence.com/industry-reports/certificate-lifecycle-management-market, tek kaynak tahmini). |
| rekabet | 3 | Bitiş izleme araçları çok ve ucuz (TrackSSL, CertWatch, Cert Spotter — dosyadaki fiyat linkleri); kurumsal CLM platformları otomasyon/ACME odaklı (https://www.digicert.com/blog/shorter-certificate-lifespans-time-to-automate). Elle kurulan cihaz başına runbook/onay takibi için küçük ekip aracı bulunamadı (arama sonucu MSP'ye özel araç göstermedi). |
| farklılaşma | 4 | Cihaz başına kurulum listesi + runbook + "kuruldu" onayı + uç noktadan yeni sertifikanın gerçekten sunulduğunun doğrulanması + DCV yeniden doğrulama takvimi: izleme araçlarının bıraktığı boşluğa somut cevap. |
| dağıtım | 3 | r/sysadmin, r/msp, HN tartışmaları ve "200 day certificate" gibi yüksek niyetli SEO sorguları var; ancak MSP'lere ulaşmak güven/satış süreci istiyor (yorum). |
| yapılabilirlik | 4 | Çekirdek: CRUD + tarih hesaplama + sunucu tarafında TLS el sıkışmasıyla sertifika okuma (Node `tls` modülü, ücretli API yok). ~10 günde tek kişi + ajanla yapılabilir. |

**Ortalama:** 3.83 — **Karar:** geçti

## MVP Kapsamı
### Çekirdek özellikler (3–5)
1. Kullanıcı bir sertifika kaydı (ortak ad, bitiş tarihi, son DCV tarihi) ve bu sertifikanın elle kurulduğu cihazları (müşteri, cihaz adı, host:port, kurulum adımları, sorumlu) ekleyebilir, düzenleyebilir, silebilir.
2. Kullanıcı seçtiği ömür kuralına (200/100/47 gün, verilen yürürlük tarihlerine göre otomatik) göre her sertifika için ileriye dönük 24 aylık yenileme ve DCV yeniden doğrulama tarihlerini ve müşteri bazında aylık elle değişim sayısını görebilir.
3. Yenileme penceresine (varsayılan bitişe 30 gün kala) giren her sertifika için cihaz başına görev listesi oluşur; kullanıcı her cihazı "kuruldu" olarak işaretleyebilir ve kalan cihazlar görünür.
4. Kullanıcı bir cihaz için "doğrula" dediğinde uygulama host:port'a bağlanıp sunulan sertifikanın bitiş tarihini ve parmak izini okur; beklenen yeni sertifikayla eşleşmiyorsa cihazı "eski sertifika sunuyor" olarak işaretler.
5. Kullanıcı bir müşteri ve tarih aralığı için tamamlanan değişimleri (cihaz, tarih, sorumlu) listeleyen faturalanabilir iş raporunu CSV olarak indirebilir.

### Kapsam dışı
- ACME/otomatik sertifika alma veya CA entegrasyonu
- Cihaza uzaktan sertifika yükleme
- E-posta/SMS bildirimleri, çok kullanıcılı yetkilendirme, ödeme
- Sertifika şeffaflık (CT) günlüğü tarama

### Kabul kriterleri
- Yeni sertifika ve ona bağlı iki cihaz eklenir; sayfa yenilendiğinde kayıtlar korunur; bir cihaz düzenlenip silinebilir.
- Bitişi 2027-02-01 olan sertifika için takvim görünümünde bir sonraki yenilemenin 2027 Mart sonrası 100 günlük kurala göre hesaplandığı ve müşteri bazında aylık değişim sayısının gösterildiği görülür; DCV tarihi 200 günü aşan kayıt "yeniden doğrulama gerekli" etiketi taşır.
- Bitişi bugünden 20 gün sonra olan sertifikanın cihazları görev listesinde görünür; biri "kuruldu" işaretlenince kalan sayısı 1 azalır.
- Bir cihaz için host olarak erişilebilir genel bir HTTPS sitesi (ör. `example.com:443`) girilip "doğrula"ya basıldığında okunan bitiş tarihi ve parmak izi ekranda gösterilir; beklenen parmak izi farklıysa "eski sertifika sunuyor" uyarısı çıkar.
- Bir müşteri seçilip tarih aralığıyla rapor istendiğinde "kuruldu" işaretlenen değişimleri içeren CSV indirilir ve satır sayısı ekrandakiyle aynıdır.
