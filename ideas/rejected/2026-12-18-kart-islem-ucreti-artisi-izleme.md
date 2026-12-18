---
slug: kart-islem-ucreti-artisi-izleme
found: 2026-12-18
category: fintech
source: auto
score: 3.00
---
# Küçük işletmelerin kart işlem (POS) ücreti artışlarını aylık izlemesi

## Sorun
Kartla ödeme alan küçük işletmeler, ödeme kuruluşlarının yaptığı oran artışlarını, yeni "hizmet"/uyumsuzluk ücretlerini ve aylık minimumları karmaşık aylık ekstrelerde fark edemiyor. Ücretsiz ekstre analizleri çoğunlukla başka bir ödeme kuruluşunun satış aracı; bağımsız denetim ise yüzlerce dolar ya da kurtarılan tutardan pay istiyor.

## Kanıtlar
- https://vnews.com/2026/12/09/small-business-rate-hike-tips/ (9 Ara 2026) — "acquiring banks typically charge $25 to $50 a month" (PCI uyumsuzluk ücreti) / "a monthly minimum kicked in during his slow months"
- https://merchantcostconsulting.com/how-it-works/monitoring-auditing-credit-card-merchant-fees/ — ödeme kuruluşlarının yeni anlaşmadan birkaç ay sonra oranları tekrar artırdığı; aylık izleme hizmeti: "We catch those fees immediately and work on your behalf"
- https://merchantcostconsulting.com/lower-credit-card-processing-fees/rate-creep-payment-processing/ — yıl sonu artışlarının oran artışı, yıllık ücret artışı ve yeni ücretler şeklinde geldiği (arama özeti, doğrulanmadı).
- https://cardpaymentoptions.com/audit-your-merchant-account-statement — ücretsiz "analiz"in gerçek denetim olmadığı, kapsamlı denetimin ~$799 olduğu (arama özeti; sayfa 403, doğrulanmadı).

## Hedef kullanıcı
Aylık $10K–$200K kartla ödeme alan restoranlar, perakendeciler, klinikler ve hizmet işletmeleri; ödeme kuruluşu sözleşmesini okumaya zamanı olmayan sahipler.

## Mevcut çözümler ve eksikleri
- Ödeme kuruluşlarının ücretsiz ekstre analizleri — https://www.paychex.com/payment-processing/fee-review, https://www.helcim.com/guides/merchant-statement-analysis/ — tek seferlik ve satış amaçlı; aylık izleme yok.
- Maliyet danışmanlığı/denetim firmaları — https://merchantcostconsulting.com — fiyat yayınlanmamış ("No upfront fees"), tasarruftan pay modeli.
- Bayi/aracı odaklı analiz araçları — https://www.nmi.com/products/merchant-central/fee-navigator/ — işletmeye değil satış temsilcisine yönelik.
- Eksik: işletmenin kendi aylık ekstresini (PDF/CSV) yükleyince efektif oranı ay ay çizen, yeni ücret kalemlerini ve oran artışlarını işaretleyen, sözleşmedeki fiyatla karşılaştırıp ödeme kuruluşuna gönderilecek itiraz metnini hazırlayan, satış komisyonu almayan aylık abonelikli araç.

## Değerlendirme (2026-12-18)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR 2026-12-18 (`pipeline/logs/2026-12-18-trustmrr.md`): fintech 543 toplam, 34 ≥$2K gelir, oran %6.3 (orta-zayıf). Sorun gerçek ve güncel (https://vnews.com/2026/12/09/small-business-rate-hike-tips/), danışmanlık sektörü bu işten para kazanıyor (https://merchantcostconsulting.com/how-it-works/monitoring-auditing-credit-card-merchant-fees/). |
| büyüme | 3 | Ödeme kuruluşu birleşmeleri ücret yapısını değiştiriyor (https://beancount.io/blog/2026/09/07/global-payments-worldpay-acquisition-merchant-statement-fee-guide); yapay zekâ ile ekstre analizi yeni ürün kategorisi olarak çıkıyor (https://www.practicalecommerce.com/ai-unravels-payment-processing-statements). Pazar büyüklüğü/trend rakamı: veri yok. |
| rekabet | 3 | Aylık ücret izleme aboneliği zaten var (https://www.verifee.com/monitoring-reporting/), ayrıca denetim yazılımı (https://mcpservers.org/servers/www-swipesum-com-audit), danışmanlık firmaları ve ödeme kuruluşlarının ücretsiz analizleri (https://www.paychex.com/payment-processing/fee-review). Self-servis, komisyonsuz, ucuz araç alanı kısmen boş. |
| farklılaşma | 3 | 'Satış komisyonu yok + ay ay efektif oran + itiraz metni' somut, ancak izleme servisleri (VeriFee Radar) aynı işi zaten vaat ediyor; fark ağırlıkla fiyat ve self-servis. |
| dağıtım | 3 | Hedef kitle çok geniş ama dağınık (restoran, perakende, klinik); 'merchant statement analysis' aramalarında ödeme kuruluşları ve bayiler SEO'da güçlü (https://www.merchantmaverick.com/analyze-your-credit-card-processing-statement/, https://www.helcim.com/guides/merchant-statement-analysis/). |
| yapılabilirlik | 3 | Asıl değer ekstredeki ücret satırlarını okumak; ekstreler işlemciye göre çok farklı PDF'ler ve güvenilir ayrıştırma ücretli OCR/LLM API'si olmadan 10 günde zor. CSV ya da elle aylık ücret girişiyle daraltılmış bir çekirdek yapılabilir ama değeri düşer. |

**Ortalama:** 3.00 — **Karar:** kaldı
