---
slug: gumruk-vergisi-iade-takibi
found: 2026-12-04
category: fintech
source: auto
score: 3.33
---
# Küçük ithalatçıların iptal edilen ek gümrük vergilerini geri alması

## Sorun
ABD Yüksek Mahkemesi'nin IEEPA kapsamındaki ek gümrük vergilerini iptal etmesinin ardından, ödenen vergiler yalnızca başvuran ithalatçılara iade ediliyor. Başvuru, CBP'nin ACE portalındaki CAPE aracından aşamalı olarak yapılıyor. Küçük ithalatçılar hangi giriş beyannamesinin hangi aşamaya girdiğini, tasfiye (liquidation) ve itiraz tarihlerini, ACH banka kaydını ve eski gümrük müşavirlerinin elindeki kayıtları takip edemiyor. Para ya hiç alınmıyor ya da talep alıcılarına çok düşük fiyata satılıyor.

## Kanıtlar
- https://www.hickenlooper.senate.gov/wp-content/uploads/2026/03/CBP-Tariff-Refund-Letter.pdf (27.03.2026, senatör mektubu) — "Others lack the technical infrastructure, records retention systems, or staff expertise to submit a complete and accurate CAPE declaration."; talep alıcıları "already offering small businesses as little as twenty cents on the dollar to purchase their refund". 330.000'den fazla ithalatçı yaklaşık $166 milyar ödemiş.
- https://www.tariffstool.com/tariff-refunds — "Small businesses need to file themselves through an ACE account or coordinate through the original broker that handled their entries."; ACH kaydı için "Fewer than 10% of eligible importers had completed this as of early March 2026". Müşavirlerde birikmiş iş ve katı CSV doğrulama kurallarından söz ediyor. Kesin tahliye edilmiş girişler (Phase 3) yalnızca dava açmış ve IOR numarasını 30.07.2026'ya kadar bildirmiş ithalatçılara açık.
- https://mirabilys.com/en/insights/ieepa-tariff-refunds-small-importers (2026) — "Many owners also assume their broker filed; brokers file when instructed and paid to."; "a stale Form 5106, or missing ACH enrollment gets the declaration rejected."
- https://www.nortonrosefulbright.com/en-us/knowledge/publications/44450c73/cbp-issues-tariff-refund-instructions — CAPE 20.04.2026'da açıldı. Beyan, yalnızca giriş numaralarını içeren bir CSV dosyası (en fazla 9.999 satır). Açık itirazlı, uzlaştırmalı ya da kesin tasfiye edilmiş girişler ilk aşamanın dışında. İadeler kabulden 60–90 gün sonra ödeniyor.
- Veri yok (doğrulanmadı): bir web araması özeti Ekim 2026 itibarıyla ACH bilgisi eksik olduğu için yaklaşık 20.362 iadenin (~$1.1 milyar) bekletildiğini söylüyor, ancak rakam açılan hiçbir sayfada bulunamadı. Değerlendirmede kullanılmamalı.
- https://www.gtlaw.com/de/insights/2026/10/ieepa-refund-litigation-continues-as-importers-consider-individual-cit-filings (Ekim 2026) — kesin tasfiye edilmiş girişler için dava süreci sürüyor. İthalatçılar tek tek CIT davası açmayı düşünüyor (arama özeti).

## Hedef kullanıcı
2025–2026'da kendi adına (importer of record) ithalat yapan, yılda 10–500 giriş beyannamesi olan küçük ABD işletmeleri: e-ticaret satıcıları, butik perakendeciler, küçük üreticiler. Ayrıca bu müşterilere hizmet veren küçük gümrük müşavirlikleri ve muhasebeciler.

## Mevcut çözümler ve eksikleri
- Gümrük müşavirleri — talimat ve ücret olmadan başvurmuyor. Müşavir değiştirenler eski müşavirin iş birliğine muhtaç (mirabilys.com, tariffstool.com).
- Başarıya bağlı ücretle başvuran ekipler (https://www.tariffstool.com/tariff-refunds: "No recovery, no fee", oran sayfada yok) ve sabit ücretli danışmanlık (mirabilys.com, ücret görüşmede belirleniyor).
- Talep alıcıları — iadeyi peşin ama dolar başına 20 sente kadar düşük fiyattan satın alıyor (senatör mektubu).
- ACE'nin kendi raporları ve CAPE — giriş listesini veriyor, ama aşama uygunluğu, itiraz son tarihi, bekleyen/ödenen iade mutabakatı ve ACH eksikliği uyarısı tek ekranda yok.

## Kullanıcı notu

## Değerlendirme (2026-12-04)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 4 | TrustMRR `fintech`: 525 startup, 30'u ≥$2K gelir, oran %5.7 (orta-zayıf kategori sinyali, `pipeline/logs/2026-12-04-trustmrr.md`). Fikre özgü kanıt çok güçlü: 330.000+ ithalatçı ~$166 milyar ödemiş, talep alıcıları dolar başına 20 sente kadar teklif ediyor (senatör mektubu, hickenlooper.senate.gov); Mart 2026'da uygun ithalatçıların %10'undan azı ACH kaydını tamamlamış (tariffstool.com); erken ret oranları ve sıkı süreler endişe yaratıyor (https://www.foodnavigator.com/Article/2026/05/14/tariff-refunds-what-brands-need-to-know/). |
| büyüme | 2 | Tek seferlik, süreli bir olay: CAPE aşamaları 20.04.2026'da başladı, iadeler kabulden 60–90 gün sonra ödeniyor (nortonrosefulbright.com). Talep 2026–2027 içinde azalacak; tekrar eden bir pazar değil. |
| rekabet | 3 | Gümrük müşavirleri, büyük danışmanlık firmaları (gönderim + durum takibi hizmeti: https://www.bdo.com/insights/tax/cape-opens-in-ace-what-importers-need-to-know-about-ieepa-refund-processing), başarıya bağlı ücretli ekipler (tariffstool.com) ve kurumsal ticaret yazılımları (https://tax.thomsonreuters.com/blog/the-cape-tariff-refund-system-is-here-is-your-global-trade-team-ready/) var. Küçük ithalatçının kendi başına kullanacağı bir takip aracı aramada bulunamadı. |
| farklılaşma | 4 | ACE giriş raporunu yükleyip aşama uygunluğu, tasfiye/itiraz son tarihi, ACH eksikliği uyarısı ve CAPE CSV doğrulamasını tek ekranda vermek, mevcut hizmetlerin (insan emeği, ücret görüşmeli) somut bir eksiğine cevap. |
| dağıtım | 3 | "tariff refund" aramaları yüksek niyetli; SCORE ve ABD Ticaret Odası rehber yayımlıyor (https://www.score.org/articles/how-apply-small-business-tariff-refunds/, https://www.uschamber.com/co/start/strategy/how-to-apply-for-small-business-tariff-refunds). Ama hedef kitle dağınık (e-ticaret, perakende, üretim) ve güven gerektiren finansal/hukuki bir konu. |
| yapılabilirlik | 4 | CSV içe aktarma, kural tabanlı aşama sınıflaması, tarih hesapları ve CAPE CSV üretimi harici API gerektirmeden yapılabilir. Risk: aşama kuralları değişken ve hukuken hassas; düzeltilemeyen ret senaryoları hâlâ belirsiz (strtrade.com, foodnavigator.com). |

**Ortalama:** 3.33 — **Karar:** kaldı
