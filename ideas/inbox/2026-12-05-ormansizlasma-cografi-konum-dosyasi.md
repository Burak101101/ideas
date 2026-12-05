---
slug: ormansizlasma-cografi-konum-dosyasi
found: 2026-12-05
category: legal
source: auto
---
# Küçük kahve/kakao ithalatçılarının AB ormansızlaşma (EUDR) parsel konum dosyası

## Sorun
Yeşil kahve ya da kakao çekirdeğini doğrudan çiftlik/kooperatiflerden AB'ye getiren küçük ithalatçılar ve "direct trade" kavurucular, EUDR kapsamında her partinin geldiği tüm parsellerin coğrafi konumunu (4 ha altı GPS noktası, üstü poligon) toplamak, saklamak ve beyan etmek zorunda; mikro/küçük işletmeler için tarih 30 Haziran 2027. Konum verisi üreticiden e-posta/tablo ile dağınık geliyor, parti–parsel eşleştirmesi ve 5 yıllık kayıt elle yapılıyor; eksik veri malın AB pazarına girmesini engelliyor.

## Kanıtlar
- https://www.goerg.de/en/insights/publications/02-07-2026/cocoa-coffee-rubber-and-more-why-the-watered-down-eu-deforestation-regulation-eudr-is-already-affecting-many-enterprises — "For other micro and small undertakings, the EUDR applies from 30 June 2027."; operatörler "provide the geolocation of all plots of land on which the relevant commodities were produced or held"; mikro/küçük birincil operatörler için "a simplified declaration in accordance with the requirements of Annex III to the Regulation is sufficient"
- https://efi.int/sites/default/files/2026-01/eudr_coffee_factsheet.pdf — "GPS point of the plot < 4 ha, or polygons for plots > 4 ha"; "Geolocation data must be transferred and preserved throughout every stage of the value chain" (bu bilgi notundaki tarihler değişiklik öncesine ait)
- https://dailycoffeenews.com/2026/10/07/eudr-compliance-gaps-persist-for-smallholders-new-report-finds/ — "many smallholders still lack the resources needed to meet EUDR-related buyer requirements"; bazı üreticiler "cannot afford mapping, traceability or other compliance costs"
- https://efi.int/sites/default/files/files/flegtredd/TF/Documents/Ethiopia%20preparedness%20check%20coffee%20EFI_10022025.pdf — veri toplamanın kooperatiflere nokta başına en az 2–4 € maliyeti olduğu tahmini (arama özetinden; doğrulanmadı)
- Arama özetlerinde (doğrulanmadı): küçük ve orta şirketlerin büyüklere göre "more significant challenges" yaşadığı; 30 Aralık 2026–30 Haziran 2027 arasında büyük alıcıların istediği referans numaralarının küçük tedarikçilerde henüz olmayabileceği (https://tracextech.com/how-coffee-roasters-can-comply-with-eudr/).

## Hedef kullanıcı
AB'de yerleşik, yılda birkaç–birkaç düzine konteyner/parti ithal eden mikro/küçük yeşil kahve ithalatçıları, doğrudan ithalat yapan butik kavurucular ve "bean-to-bar" çikolata üreticileri.

## Mevcut çözümler ve eksikleri
- EUDR izlenebilirlik platformları (ör. kavuruculara yönelik yapay zekâ destekli bir uyum yazılımı) — https://tracextech.com/eudr-coffee-roasters/ — fiyat: veri yok (deneme/teklif tabanlı); büyük tedarik zincirleri ve kooperatif saha haritalaması odaklı, birkaç partilik küçük ithalatçı için ağır.
- Büyük yeşil kahve tüccarlarının kendi EUDR programları (ör. https://www.nkg.net/eudr) — yalnızca o tüccardan alanlar için; doğrudan ithalat yapanı kapsamıyor.
- AB TRACES sistemi — beyanın kendisi; üreticiden poligon toplama, doğrulama (dosya biçimi, 4 ha kuralı, mükerrer parsel), parti–parsel eşleştirme ve 5 yıllık arşiv sunmuyor.
- Tablo + e-posta ile GeoJSON/KML dosyası toplama — hataya açık, sürüm kontrolü yok.
