---
slug: ortak-mulk-ceyreklik-gelir-payi
found: 2026-12-11
category: real-estate
source: auto
score: 3.00
---
# Ortak mülk sahibi ev sahiplerinin çeyreklik gelir payı bildirimi (İngiltere MTD)

## Sorun
İngiltere'de Making Tax Digital for Income Tax kapsamındaki ev sahipleri, ortak sahip oldukları kiralık mülklerde her ortak için ayrı çeyreklik bildirim göndermek zorunda; ama kira kaydını çoğunlukla tek bir ortak tutuyor ve çoğu yazılım mülkü tek bir varlık gibi ele alıyor. Ortaklar her çeyrekte kendi gelir paylarını elle bölüyor, ortak + tek başına sahip olunan mülkleri karıştırınca farklı kurallar (ortak mülkte gider yıllık, tek mülkte çeyreklik) işi karmaşıklaştırıyor. Kapsam Nisan 2027'de £30.000, Nisan 2028'de £20.000 üstüne iniyor.

## Kanıtlar
- https://www.uk-propertynews.co.uk/tax/mtd-solution-for-jointly-owned-rental-properties/ — "most accounting systems have treated the property as a single entity" (26 Şubat 2026, sayfa doğrulandı)
- https://www.att.org.uk/technical/making-tax-digital-compliance-tips-joint-property-owners — mevcut düzen "may be problematic where digital records have to be kept on a more timely basis"; "This will require more frequent updates by the joint owner who deals with record-keeping" (Nisan 2026, güncelleme Eylül 2026; sayfa doğrulandı)
- https://www.nrla.org.uk/news/making-tax-digital-joint-ownership — ortak mülk geliri çeyreklik, giderler yalnızca yıllık; kolaylık yalnızca ortak mülke uygulandığı için tek başına sahip olunan mülkleri de olan ev sahipleri için durum karmaşıklaşıyor; eşit olmayan paylarda ortaklar MTD'ye farklı yıllarda girebiliyor (3 Ekim 2025, sayfa doğrulandı)
- https://community.hmrc.gov.uk/customerforums/ifp/338f8c51-dd0e-f011-a4de-0022481afb17 — HMRC forumunda bir ev sahibi ortak + tek mülk karışımında geliri nasıl böleceğini ve hangi yazılımın bunu desteklediğini soruyor (arama özeti; sayfa 503, doğrulanmadı)
- https://www.accountingweb.co.uk/node/229086 — bir ev sahibi yazılımının ortakların ayrı çeyreklik bildirim yapmasını yeni bir özellik olarak eklediği; "most software solutions have treated a jointly owned property as a single reporting entity — creating duplication, workarounds, or manual adjustments" (arama özeti; sayfa 403, doğrulanmadı)
- https://www.gov.uk/government/news/436000-sole-traders-and-landlords-make-their-tax-digital — 436.000+ şahıs/ev sahibi ilk çeyreklik bildirimi gönderdi; https://www.gov.uk/government/news/five-things-you-need-to-know-ahead-of-making-tax-digital-for-income-tax-quarterly-deadline — eşik Nisan 2027'de £30.000, Nisan 2028'de £20.000 (arama özeti)

Ödeme isteği işareti: MTD için ücretli ev sahibi yazılımları var (ör. bir muhasebe aracının ev sahibi planı ~£5/ay, https://www.freeagent.com/landlords/; bir ev sahibi derneğinin MTD'li planı £17/ay, arama özeti, doğrulanmadı). HMRC tanınmış yazılım zorunluluğu nedeniyle bir araç kullanmak zorunlu.

## Hedef kullanıcı
Eşi, kardeşi ya da ortağıyla 1–10 kiralık mülkü ortak sahip olan, kaydı tek kişinin tuttuğu İngiltere'deki bireysel ev sahipleri; ikincil olarak bu ev sahiplerine hizmet veren küçük muhasebe büroları.

## Mevcut çözümler ve eksikleri
- Genel muhasebe yazılımlarının ev sahibi planları — https://www.freeagent.com/landlords/ — bazıları mülk başına sahiplik oranı tanımlayıp geliri bölüyor; ama her ortak için ayrı hesap/abonelik gerekiyor, kaydı tutan ortaktan diğerine çeyreklik özet paylaşımı yok (arama özeti).
- Ev sahibi/mülk yönetim yazılımları — https://www.landlordstudio.com/pricing-uk/ — çoğu mülkü tek varlık olarak ele alıyor; ortak sahiplik bazılarında "yakında" (arama özeti, doğrulanmadı).
- Tablolar + köprü (bridging) yazılımları — ortak/tek mülk ayrımı ve pay hesabı tamamen elle.

Çözüm fikri (kendi tasarımımız): mülk başına sahip listesi ve pay oranları → tek ortak kira/gider hareketlerini (CSV) bir kez girer → uygulama her ortak için çeyrek bazında ortak mülk brüt gelir payı ve tek mülk gelir+gider özetini ayrı ayrı çıkarır, ortak mülk giderlerini yıl sonu için biriktirir, her ortağın MTD eşiğine göre hangi yıldan itibaren kapsama girdiğini gösterir ve ortaklara paylaşılabilir özet/CSV üretir (HMRC'ye gönderim kapsam dışı; köprü yazılımına aktarılır).

## Değerlendirme (2026-12-11)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `real-estate`: 207 toplam, 15 ≥$2K gelir, oran %7.2 — orta sinyal, %10'un altında (`pipeline/logs/2026-12-11-trustmrr.md`). MTD tanınmış yazılım kullanımını zorunlu kılıyor ve ev sahipleri ödüyor (dosyadaki ~£5–£17/ay planlar), ama ödeme HMRC'ye gönderim yapan araca gidiyor; gönderim yapmayan bir pay hesaplayıcı için ödeme isteği kanıtı yok. |
| büyüme | 4 | Eşik Nisan 2027'de £30.000, Nisan 2028'de £20.000'e iniyor (https://www.nrla.org.uk/news/making-tax-digital-joint-ownership, https://landbay.co.uk/making-tax-digital-for-landlords-the-complete-2026-guide/, arama özeti); 436.000+ kişi ilk çeyreklik bildirimi gönderdi (dosyadaki gov.uk kaynağı). Kapsam her yıl genişliyor. |
| rekabet | 2 | HMRC listesinde 60+ tanınmış ürün var (https://www.gov.uk/guidance/choose-the-right-software-for-making-tax-digital-for-income-tax, arama özeti) ve ortak mülk desteği hızla yaygınlaşıyor: ortakların ayrı çeyreklik bildirimi (https://www.accountingweb.co.uk/node/229086), sahiplik payına göre gelir/gider dağıtımı ve sahip başına ayrı bildirim (https://landlordstudio.com/uk/property-accounting/mtd-tax-preparation), bir muhasebe aracının ortak mülk desteği (https://www.freeagent.com/blog/freeagent-landlords-mtd-ready/) — hepsi arama özeti, doğrulanmadı. Boşluk kapanıyor. |
| farklılaşma | 2 | Önerilen çözüm HMRC'ye gönderim yapmıyor; kullanıcı yine tanınmış bir yazılım (köprü dahil) kullanmak zorunda ve bu yazılımların bir kısmı pay bölmeyi zaten yapıyor (yukarıdaki kaynaklar). "Ortaklara paylaşılabilir özet" ve sahip başına MTD giriş yılı gösterimi küçük bir ek değer; tek başına ödeme sebebi olacak kadar güçlü değil. |
| dağıtım | 3 | Ev sahibi dernekleri, forumlar ve "MTD joint property" türü aramalar mevcut (https://www.nrla.org.uk/news/making-tax-digital-joint-ownership, https://www.att.org.uk/technical/making-tax-digital-compliance-tips-joint-property-owners); ancak bu kanallar ve SEO, yerleşik yazılımların ve derneklerin içeriğiyle dolu (yorum). |
| yapılabilirlik | 4 | Mülk/sahip/pay tanımı, CSV içe aktarma, çeyrek bazlı toplama, eşik hesabı ve CSV dışa aktarma ücretli API olmadan ~10 günde yapılabilir. Vergi kuralı yorumunda hata riski var (ortak mülk kolaylığının isteğe bağlılığı kaynaklarda farklı anlatılıyor — https://www.which.co.uk/news/article/making-tax-digital-7-tricky-questions-answered-for-landlords-aQ3K40J8tgTe, arama özeti). |

**Ortalama:** 3.00 — **Karar:** kaldı
