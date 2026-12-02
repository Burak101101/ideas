---
slug: saas-kullanim-vergisi-takibi
found: 2026-12-02
category: fintech
source: auto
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
