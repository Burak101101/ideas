---
slug: aba-yetki-birimi-takibi
found: 2026-12-13
category: health-fitness
source: auto
score: 3.00
---
# ABA terapisinde sigorta yetki birimi takibi

## Sorun
Küçük ABA (uygulamalı davranış analizi) kliniklerinde her danışanın sigorta yetkisi hizmet koduna göre (doğrudan terapi 97153, süpervizyon 97155, ebeveyn eğitimi 97156) ayrı birim tavanı ve bitiş tarihi içeriyor; bu bakiyeler tablolarda, seanslar ise ayrı takvimde tutuluyor. Birimler beklenenden hızlı tükendiğinde ya da yetki süresi yenilemeden dolduğunda verilen seanslar faturalanamıyor ve bu reddedilen talepleri itiraz yoluyla geri almak zor.

## Kanıtlar
- https://bluebrix.health/blogs/aba-billing-software-authorization-tracking — "Spreadsheet-based tracking works for a handful of BCBAs managing a handful of caseloads." / "unbilled units, write-offs on sessions delivered without valid authorization"
- https://getsolum.com/authorization-units-tracking.html — "Static spreadsheets can drift." / "That helps for a week, then volume returns and the gaps reappear."
- https://centralreach.com/blog/aba-authorization-management-6-challenges-organizations-face/ — yetki takibinin farklı formatlarda farklı tablolarda tutulduğu anlatılıyor (arama özeti, sayfa açılmadı — doğrulanmadı)
- https://www.etsy.com/listing/4596222040 — ABA yetki takip tablosu şablonu ~14 $'a satılıyor; CPT koduna göre kullanılan/planlanan/kalan birim ve bitiş tarihi gösteriyor (arama özeti; sayfa 403 — doğrulanmadı). Ödeme isteği işareti: insanlar tablo şablonu için bile para ödüyor.

## Hedef kullanıcı
1–10 BCBA'lı, ABD'de sigorta ile çalışan küçük ABA klinikleri; klinik direktörü / faturalama sorumlusu.

## Mevcut çözümler ve eksikleri
- Kapsamlı ABA pratik yönetimi/EHR paketleri (CentralReach, Theralytics, Measure PM vb.) — fiyat sayfası herkese açık değil / veri yok — tüm EHR'a geçiş gerektiriyor, küçük klinik için ağır ve pahalı.
- Etsy/Google Sheets şablonları (~14 $) — takvimle bağlı değil, planlanan seanslar bakiyeyi otomatik düşmüyor, uyarı yok.
- Fırsat: mevcut takvim/EHR'ın yanına oturan, planlanan seanslara göre "birimler X tarihinde biter" tahmini ve yenileme uyarısı veren hafif araç.

## Değerlendirme (2026-12-13)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `health-fitness`: 853 toplam, 69 ≥$2K gelir, oran %8.1 (orta sinyal; `pipeline/logs/2026-12-13-trustmrr.md`). Kanıtların ikisi satıcı blogu (bluebrix, getsolum), biri doğrulanmamış; Etsy şablon satışı doğrulanmadı. |
| büyüme | 4 | BCBA sayısı 83.586 (1 Nisan 2026, https://bacb.com/bacb-certificant-data); BCBA iş ilanları 2024'te %59 arttı (https://bhbusiness.com/2025/02/24/job-postings-for-bcbas-up-59-in-2024/); L.E.K. ABD ABA pazarını yıllık %10–13 büyüyor diye tahmin ediyor (https://www.lek.com/insights/healthcare-services/investing-autism-therapy-key-trends-shaping-us-aba-therapy-sector). |
| rekabet | 2 | Yetki birimi takibi ABA pratik yönetimi paketlerinin standart özelliği; ayrıca tek başına çözümler de var: bir ürün kullanılan/kalan birimleri gerçek zamanlı izleyip "flags the schedule before a session would exceed the limit" diyor (https://getsolum.com/authorization-units-tracking.html). Kalabalık alan. |
| farklılaşma | 3 | Planlanan seanslara göre tükenme tarihi tahmini, incelenen rakip sayfasında yok (https://getsolum.com/authorization-units-tracking.html — forecasting geçmiyor); ancak fark dar ve EHR'lar kolayca ekleyebilir. |
| dağıtım | 3 | Hedef kitle net (küçük ABA klinikleri) ama danışan yetki verisi sağlık verisi (PHI) — ABD'de HIPAA/BAA beklentisi satış ve güven engeli; doğrudan topluluk kanalına dair kanıt veri yok. |
| yapılabilirlik | 3 | Çekirdek hesap basit (birim bakiyesi − planlanan seans), ama gerçek kullanım takvim/EHR entegrasyonu ve HIPAA uyumlu barındırma gerektirir; 10 günlük MVP yalnızca anonim kimliklerle elle girişle mümkün. |

**Ortalama:** 3.00 — **Karar:** kaldı
