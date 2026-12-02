---
slug: saas-kullanim-vergisi-takibi
found: 2026-12-02
category: fintech
source: auto
score: 3.33
---
# Kaliforniya'daki küçük işletmelerin vergi kesilmeyen yazılım aboneliklerinde kullanım vergisi takibi

## Sorun
Kaliforniya 1 Ocak 2027'den itibaren hazır yazılım ve SaaS aboneliklerini satış/kullanım vergisine tabi tutuyor (SB 122). Satıcı vergiyi faturaya eklemezse (kayıtsız satıcı, $500K eşiğinin altındaki yabancı satıcı ya da ürünü yanlışlıkla muaf sayan satıcı) borç alıcıya geçiyor ve alıcı kullanım vergisini kendisi beyan etmek zorunda. Onlarca aboneliği olan küçük şirketlerin hangi satıcının vergi kestiğini, hangisinin kesmediğini, hangi yerel oranın geçerli olduğunu ve yıl sonunda ne kadar kullanım vergisi biriktiğini izleyecek bir düzeni yok; hata denetimde faiz ve ceza olarak dönüyor.

## Kanıtlar
- https://news.ycombinator.com/item?id=50721120 (2026-12-01, "Tell HN: CA starts sales tax on SaaS in 2027") — "CA starts charging sales tax (7.25%+) for SaaS starting in 2027. Every company's software expenses will automatically go up by this much starting next year." ve vergiyi toplama/ödeme yükünden söz ediyor.
- https://www.armanino.com/-/media/pdf/webinars/2026/california-sb-122-saas-sales-tax.pdf (2026 web semineri sunumu, muhasebe firması) — "If it never turns tax on, the liability does not disappear — it moves to you (RTC § 6201.55)."; "$5 million" eşiğinin altında satıcı toplamazsa "you must self-assess use tax"; öneri: "review SaaS and digital invoices for uncollected tax and accrue where it is missing — vendor misclassification becomes your audit exposure."
- https://www.saastr.com/california-is-taxing-saas-and-ai-tools-and-is-about-to-make-your-software-8-10-more-expensive-heres-what-sb-122-does-to-buyers-and-vendors/ (tarih sayfada yok; 2026 yazı) — alıcılara 2027 yazılım bütçesini "clearly exempt, clearly taxable, and gray" diye sınıflamalarını öneriyor; "A lot of B2B companies that have never dealt with CDTFA are about to become registrants."; uyarı: "the penalty for not having it accrues quietly."
- https://cdtfa.ca.gov/taxes-and-fees/qualified-purchaser/qualifications.htm — arama özeti (sayfa açılmadı, doğrulanmadı): 2024–2028 arasında yılda $10.000'dan fazla vergisi ödenmemiş alım yapan kişi "qualified purchaser" olarak kayıt olup kullanım vergisi beyannamesini ertesi yıl 15 Nisan'a kadar vermek zorunda — yazılım harcaması yüksek küçük şirketlerin bu eşiği aşması olası.

## Hedef kullanıcı
Kaliforniya'da kurulu ya da çalışanları orada olan, yılda $10K+ yazılım/SaaS aboneliği ödeyen 5–100 kişilik şirketler, bunların serbest muhasebecileri ve dış CFO'ları.

## Mevcut çözümler ve eksikleri
- Kurumsal vergi motorlarının kullanım vergisi modülleri (ör. https://www.avalara.com/us/en/learn/california-sb-122-software-tax.html) — fiyat teklif usulü (doğrulanmadı) — ERP/AP entegrasyonu ve büyük hacim için tasarlanmış; küçük şirkete ağır.
- SaaS harcama yönetimi araçları — aramada alıcı tarafında abonelik başına kullanım vergisi tahakkuku yapan bir özellik bulunamadı (https://www.avalara.com/blog/en/north-america/2020/11/how-to-tax-recurring-subscription-sales-of-software-and-saas.html gibi kaynaklar satıcı tarafına odaklı).
- Muhasebe firmalarının danışmanlığı — saatlik ücret; abonelik listesini ve fatura taramasını yine müşteri hazırlıyor.
- Elle: kart ekstresinden abonelik listesi + tablo; vergi kesilip kesilmediği her fatura açılarak kontrol ediliyor.

## Değerlendirme (2026-12-02)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `fintech`: 523 toplam, 28'i ≥$2K gelir (oran %5.4, zayıf-orta sinyal; `pipeline/logs/2026-12-02-trustmrr.md`). Dosyadaki kanıtlar (HN, muhasebe firması semineri, SaaStr) yükümlülüğün gerçek ve tarihe bağlı olduğunu gösteriyor, ancak hiçbiri küçük alıcının bu iş için yazılıma para ödeyeceğine dair doğrudan ifade içermiyor. Bir CPA firması alıcıya ilk adım olarak araç değil, AP ve tahakkuk kayıtlarının gözden geçirilmesini öneriyor (https://keitercpa.com/blog/what-should-your-business-when-vendor-asks-about-use-tax-saas/). |
| büyüme | 4 | SB 122, 29 Haziran 2026'da imzalandı ve 1 Ocak 2027'de yürürlüğe giriyor (https://www.avalara.com/us/en/blog/2026/06/california-sales-tax-software-saas, https://www.rsmus.com/insights/tax-alerts/2026/california-expands-sales-tax-to-electronically-delivered-software). Utah'ın da 1 Temmuz 2026'dan itibaren SaaS'ı vergilendirdiği ve 20'den fazla eyaletin SaaS'ı bir biçimde vergilendirdiği aktarılıyor (arama özeti, doğrulanmadı: https://beancount.io/blog/2026/08/14/california-saas-sales-tax-digital-products-state-by-state-guide). |
| rekabet | 3 | Vergi yazılımı şirketleri alıcı tarafı kullanım vergisine yeni giriyor: Eylül 2026'da sales tax ürününe kullanım vergisi hesaplama ve beyan ekleyen bir platform (https://trykintsugi.com/blog/use-tax-now-handled-where-you-already-manage-sales-tax.md, fiyat yok, demo usulü) ve Kasım 2026'da Kaliforniya/Colorado için kullanım vergisi tahakkuku ve beyanını yönetilen hizmet olarak sunan bir firma (https://www.taxwire.com/blog/use-tax-saas-purchases-california-colorado). Kurumsal vergi motorları da aynı alanda. Küçük şirkete yönelik hafif ve self-servis bir ürün için hâlâ boşluk var, ancak büyük oyuncular hızla giriyor. |
| farklılaşma | 3 | Kart ekstresinden abonelik listesi, satıcı başına "vergi kesildi mi" işareti ve yıllık tahakkuk özeti, mevcut çözümlerin (demo veya hizmet usulü) yanında basit ve ucuz kalıyor. Ancak yerel oran ve muafiyet ayrımı ("clearly exempt / taxable / gray", SaaStr) kullanıcı yargısına kalıyor. CDTFA'nın nihai rehberi henüz yok ve kaynaklar eyalet dışı kullanım ile eşik konusunda çelişiyor (PwC: https://pwc.com/us/en/services/tax/library/california-imposes-sales-and-use-tax-on-digital-products-and-saas.html ile diğer yorumlar). Bu yüzden ürünün söyleyebileceği kesin şeyler sınırlı. |
| dağıtım | 3 | "SB 122 use tax" etrafında zamana bağlı SEO fırsatı ve muhasebeci / dış CFO kanalı var. Ancak bu kanalda büyük danışmanlık firmaları ve vergi yazılımları içerik üretiyor (yukarıdaki PwC, RSM, Avalara, BDO kaynakları). Küçük şirketin muhasebecisine ulaşmak yavaş bir satış süreci. |
| yapılabilirlik | 4 | CSV içe aktarma, satıcı sınıflandırma, CDTFA'nın kamuya açık oran tablosuyla tahakkuk hesabı ve yıl sonu özeti ~10 günde, ücretli API olmadan yapılabilir. Mevzuat yorumunun güncel tutulması sürekli bakım gerektiriyor. |

**Ortalama:** 3.33 — **Karar:** kaldı
