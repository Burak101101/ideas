---
slug: satici-finansmani-odeme-takibi
found: 2026-12-02
category: real-estate
source: auto
score: 2.83
---
# Satıcı finansmanıyla ev satan küçük yatırımcıların taksit ve borç bakiyesi takibi

## Sorun
ABD'de evini ya da yatırım mülkünü satıcı finansmanıyla (owner financing, alıcıya kendisi kredi verir) satan ya da "subject-to" yöntemiyle alıp alıcıya taksitlendiren bireysel yatırımcılar, her senet için amortisman tablosunu, gelen ödemeleri, gecikme ücretlerini, kalan anapara bakiyesini ve yıl sonu faiz bildirimini (1098/1099-INT) elle tutuyor. Tablodaki tek bir formül hatası yıllarca fark edilmeden birikiyor; alıcı ile satıcının elinde farklı ödeme geçmişi olması anlaşmazlık çıkarıyor. Profesyonel servis şirketleri senet başına aylık ücret aldığı için birkaç senedi olan küçük satıcıya pahalı geliyor.

## Kanıtlar
- https://www.biggerpockets.com/forums/80/topics/1146132-owner-financing-payment-tracking-app (başlık 2023-10-04, yanıtlar 2026-07-27'ye kadar) — Açan kişi ödemeleri ve "amortization schedules" takip edecek araç arıyor. 2026-07-27 tarihli yanıt: "The core of it is the amortization schedule, get that right at the start", tablo hatası için "compounds quietly for years". 2025-06-16 tarihli yanıt: kullandığı bir senet takip aracı "from $36/year to $23-47 per month" fiyat artırmış; kendisi ayda yaklaşık $10 ödemeye razı olduğunu söylüyor.
- https://www.biggerpockets.com/forums/50/topics/1121094-software-to-track-a-promissory-note-and-existing-mortgage-with-a-subject-to-purchase (2023-06-03) — "I know I could throw together a google spreadsheet to track payments and equity remaining balance" ama "low cost or free software" arıyor; bir yanıt: "Most of the paid stuff is very expensive."; başka bir yanıt servis şirketinin "$18-$35/ month" aldığını söylüyor.
- https://www.biggerpockets.com/forums/49/topics/733873-private-lending-tracking-system ve https://www.biggerpockets.com/forums/48/topics/26633-software-for-keeping-track-of-owner-finance-deals — aynı ihtiyaç için ayrı başlıklar; arama özeti (doğrulanmadı): küçük portföyler için senet başına bir sekmeli Excel çalışma kitabı kullanıldığı, 4–5 senetten sonra alt servis şirketi önerildiği.

## Hedef kullanıcı
ABD'de 1–15 adet satıcı finansmanlı / subject-to / özel borç senedi tutan bireysel gayrimenkul yatırımcıları ve evini taksitle satan ev sahipleri.

## Mevcut çözümler ve eksikleri
- Üçüncü taraf kredi servis şirketleri (ör. forumda anılan Note Servicing Center, FCI) — fiyat sayfası incelenmedi; forumda senet başına aylık ~$5–35 + kurulum ücreti aktarılıyor — birkaç senet için pahalı, para çekme gecikmesi ve kötü iletişim şikâyetleri var (aynı başlıkta 2024–2025 yanıtları).
- Bireysel senet takip yazılımları — forumda $23–47/ay'a çıkan fiyat aktarılıyor (doğrulanmadı) — küçük kullanıcı için fiyat/değer dengesi bozulmuş.
- Genel kira yönetimi araçları — başlıktaki kullanıcı Pro üyeliğindeki kira aracında senet takibi yapamadığını söylüyor.
- Elle: Google Sheets / Excel amortisman tablosu — formül hatası riski, alıcıyla paylaşılan tek kayıt yok, yıl sonu faiz toplamı elle çıkarılıyor.

## Değerlendirme (2026-12-02)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `real-estate`: 207 toplam, 18'i ≥$2K gelir (oran %8.7, orta sinyal ama mutlak sayı düşük; `pipeline/logs/2026-12-02-trustmrr.md`). Aynı ihtiyacı soran çok sayıda BiggerPockets başlığı var (dosyadaki kaynaklar; ayrıca https://biggerpockets.com/forums/49/topics/1232769-looking-for-a-low-cost-loan-servicing-software, https://www.biggerpockets.com/forums/899/topics/1188455-software-for-tracking-both-rentals-and-seller-financed-notes). Ancak belirtilen ödeme isteği düşük: ayda ~$10 (dosyadaki 2025-06-16 yanıtı). |
| büyüme | 2 | Satıcı finansmanının 2026'da arttığına dair ulusal veri bulunamadı (veri yok). Pew'e göre land contract'lar 2005–2025 arasında tek aileli konut satışlarının tahmini %0.4'ü (https://www.pew.org/es/research-and-analysis/issue-briefs/2026/08/expanding-mortgage-access-can-help-reduce-reliance-on-land-contracts). |
| rekabet | 2 | Küçük senet sahibine yönelik ürünler zaten var: ilk senedi ücretsiz takip eden, amortisman, gecikme ücreti, yıl sonu faiz özeti ve borçlu portalı sunan bir araç (kurucu tanıtımı, https://www.biggerpockets.com/forums/517/topics/1296049-loanloop-loan-tracking-software-for-private-lenders-first-loan-free); ACH, borçlu portalı ve gecikme bildirimi sunan, senet başına $25/ay'dan başlayan bir hizmet (https://noteserv.netlify.app); senet yönetim yazılımı (https://www.capterra.com/p/139965/Note-Dashboard/); ücretsiz özel kredi defteri şablonu (https://www.taskade.com/app/private-loan-ledger-u6ncc7prcp0e1opq). Bunlara üçüncü taraf servis şirketleri ekleniyor. |
| farklılaşma | 2 | Planlanan çekirdek (amortisman, ödeme kaydı, gecikme ücreti, yıl sonu faiz toplamı, alıcıyla paylaşılan kayıt) yukarıdaki ücretsiz veya ucuz rakiplerde zaten var. Kalan fark yalnızca fiyat. |
| dağıtım | 3 | BiggerPockets'ta yoğun ve erişilebilir bir topluluk var, ancak aynı forumda rakip kurucular zaten ürün tanıtıyor (yukarıdaki LoanLoop başlığı). |
| yapılabilirlik | 5 | Amortisman hesabı, ödeme defteri, gecikme ücreti kuralı ve yıllık faiz özeti saf hesaplama. ~10 günde ve ücretli API olmadan yapılabilir. |

**Ortalama:** 2.83 — **Karar:** kaldı
