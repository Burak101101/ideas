---
slug: tedarikci-karbon-veri-talebi
found: 2026-12-12
category: green-tech
source: auto
---
# Küçük tedarikçilere gelen farklı formatlı karbon/sürdürülebilirlik veri talepleri

## Sorun
Büyük müşteriler (CSRD, Kaliforniya iklim yasaları, kendi Scope 3 hedefleri nedeniyle) küçük tedarikçilerden emisyon ve sürdürülebilirlik verisi istiyor; her müşteri farklı soru seti ve formatla geliyor. Uzmanı ve aracı olmayan küçük tedarikçi aynı veriyi her ankete yeniden hesaplayıp yazıyor; yanıt veremezse ihale ve sözleşme kaybetme riski var. AB'nin Omnibus I düzenlemesi 1.000 çalışan altı tedarikçilere VSME standardının ötesindeki talepleri reddetme hakkı tanıyor, ama bunu bilmek ve uygulamak da tedarikçiye kalıyor.

## Kanıtlar
- https://www.accaglobal.com/content/dam/gb/policy-and-insights/reports/2026/measure-what-matters.pdf — "fragmentation of data requests – with SMEs often being asked for different information by various large organisations, leading to confusion and inefficiencies. The difference in styles and formats and lack of standardised approach exacerbates the burden on SMEs" (2026, PDF metni doğrulandı)
- https://www.bdo.com/insights/sustainability-and-esg/why-your-next-customer-contract-may-require-ghg-emissions-data-and-how-to-prepare — emisyon yükümlülükleri "customer contracts" içinde; talepler "often go beyond a basic GHG inventory"; tedarikçiler "at risk of losing contract bids, delaying deals" (9 Nisan 2026, sayfa doğrulandı)
- https://ecovadis.com/blog/efrag-vsme-standard/ — ayrıntılı açıklama taleplerinin küçük tedarikçilere ağır idari yük bindirdiği, tedarikçilerin hesaplama için uzmanlık ve araçtan yoksun olduğu (arama özeti, doğrulanmadı)
- https://www.weforum.org/stories/climate-action/building-smarter-climate-reporting-for-smes/ — tedarikçilerin yalnızca %50'sinin müşterilere karbon ayak izi verisi iletebildiği (Ocak 2026, arama özeti, doğrulanmadı)
- https://www.compareyourfootprint.com/en-gb/blog/eu-vsme-standard-uk-sme-suppliers-guide — "Instead of bespoke, inconsistent requests that vary by customer, you'll face a common data format" (VSME yetkili düzenlemesi Haziran 2026'da bekleniyordu; sayfa doğrulandı, satıcı içeriği)

Ödeme isteği işareti: KOBİ'lere yönelik ücretli karbon hesaplama araçları ve tedarikçi derecelendirme platformları var; sözleşme/ihale kaybı riski açıkça para kaybı (BDO kaynağı).

## Hedef kullanıcı
Büyük şirketlere ürün/hizmet satan 10–250 çalışanlı tedarikçiler (imalat, lojistik, ambalaj, profesyonel hizmet), özellikle AB ve İngiltere'de; sürdürülebilirlik sorumlusu olmayan, işi genelde finans/kalite sorumlusunun yaptığı şirketler.

## Mevcut çözümler ve eksikleri
- KOBİ karbon hesaplama araçları — ör. https://www.compareyourfootprint.com/ (ücretsiz deneme, fiyat sayfası doğrulanmadı) — ayak izini hesaplıyor; ama gelen her müşteri anketini tek veri setine eşleyip yanıtlamayı ve VSME ötesi soruları işaretlemeyi odak almıyor (yorum).
- Tedarikçi sürdürülebilirlik derecelendirme platformları — https://ecovadis.com/ — alıcı odaklı; tedarikçi için ücretli ve kendi formatı, diğer müşterilerin anketlerini çözmüyor.
- Danışmanlar ve tablolar — her talep için elle yeniden çalışma.

Çözüm fikri (kendi tasarımımız): tedarikçi yılda bir kez VSME temel modülüne uygun veri setini (enerji, yakıt, harcama tabanlı Scope 3 tahmini, çalışan sayısı vb.) girer → müşteriden gelen anket (Excel/CSV soru listesi) yüklenir, sorular bu veri setine eşlenir, cevaplanabilenler otomatik doldurulur, VSME kapsamı dışında kalan sorular "reddetme hakkı" notuyla işaretlenir → müşteri başına talep, son tarih ve gönderilen yanıt geçmişi tek panelde.
