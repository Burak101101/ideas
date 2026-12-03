---
slug: ab-siber-uyum-dosyasi
found: 2026-12-03
category: security
source: auto
score: 3.00
---
# AB siber dayanıklılık yasası uyum dosyası (mikro/küçük yazılım ve cihaz üreticileri)

## Sorun
AB'de dijital ürün (yazılım, bağlı cihaz, firmware) satan mikro ve küçük üreticiler, Siber Dayanıklılık Yasası (Regulation (EU) 2024/2847) kapsamında 11 Eylül 2026'dan beri aktif istismar edilen açıkları bildirmekle yükümlü. 11 Aralık 2027'den itibaren de teknik dokümantasyon, SBOM, açık yönetimi süreci ve destek süresi beyanı hazırlamak zorundalar. On kişilik bir ekipte bu işi geliştirme ve müşteri işini de yürüten kişi üstleniyor. Gereksinimleri anlayan firma oranı düşük ve hazırlık ertelendikçe CE işareti ile AB satışı riske giriyor.

## Kanıtlar
- https://www.enisa.europa.eu/news/where-do-smes-stand-in-preparing-for-the-cyber-resilience-act (ENISA, 13.07.2026; 31 ülkeden 194 KOBİ anketi) — "Gap between awareness and practical readiness"; "Technical documentation templates and secure development templates were each requested by more than 70 % of respondents."; "142 of the responded underlining the need for financial support". Rapor özetine göre katılımcıların yalnızca %13'ü dokümantasyon gereksinimlerini iyi anladığını söylüyor (arama özeti, PDF açılmadı, doğrulanmadı: https://www.enisa.europa.eu/sites/default/files/2026-06/SME%20CRA%20survey%20report.pdf).
- https://chambers.com/articles/the-eu-cyber-resilience-act-over-200-compliance-checkpoints-can-smes-really-cope-no-they-can-t (23.11.2026, teknoloji hukukçusu) — "A software company employing ten developers cannot afford a regulatory affairs department"; "The economic burden is therefore not proportionate to the size of the business."
- https://news.ycombinator.com/item?id=50157847 (19.10.2026, "Addressing EU Cyber Resilience Act") — "Reporting obligations began on Sept. 11, with full enforcement commencing on Dec. 11, 2027."
- https://digital-strategy.ec.europa.eu/en/policies/cra-msmes (Avrupa Komisyonu) — "The Commission may also establish a simplified technical documentation form". Basitleştirilmiş form henüz yayımlanmamış, yalnızca bir olasılık olarak geçiyor.

## Hedef kullanıcı
AB pazarına yazılım, uygulama, firmware ya da bağlı cihaz satan 1–50 kişilik üreticiler (AB içi veya dışı), bağımsız yazılım evleri, bunlara danışmanlık veren küçük uyum ve güvenlik danışmanları.

## Mevcut çözümler ve eksikleri
- CRA'ya özel SaaS uyum araçları — https://www.capterra.com/p/10045966/CRA-Ready/ (aylık $49 başlangıç planı; arama özeti, sayfa 403, doğrulanmadı) — SaaS ekiplerine yönelik SBOM ve açık iş akışı. Fiziksel cihaz ve firmware üreticisine uygunluğu belirsiz.
- Kurumsal yazılım bileşen analizi / SBOM araçları (ör. https://www.mend.io/blog/eu-cyber-resilience-act-compliance-guide/) — fiyat teklif usulü (veri yok) — açık taraması güçlü. Teknik dosya, uygunluk beyanı ve bildirim süreci için tasarlanmamışlar, küçük ekibe pahalı ve ağırlar.
- Ücretsiz rehberler (ENISA "Secure by Design and Default Playbook", https://openssf.org/cra-ebook-pdf) — bilgi veriyor ama doldurulabilir dosya, son tarih takibi ya da 24 saatlik bildirim akışı sunmuyor.
- Hukuk ve danışmanlık firmaları — saatlik ücret. Belgeleri yine üretici hazırlıyor.

## Kullanıcı notu

## Değerlendirme (2026-12-03)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 4 | TrustMRR `security`: 215 toplam, 24'ü ≥$2K gelir (%11.2), 21'i ≥$2K MRR (`pipeline/logs/2026-12-03-trustmrr.md`). Oran %10'un üstünde ama mutlak sayı düşük. ENISA anketinde katılımcıların %70'ten fazlası teknik dokümantasyon şablonu istiyor (https://www.enisa.europa.eu/news/where-do-smes-stand-in-preparing-for-the-cyber-resilience-act). Ödeme isteğine dair doğrudan kanıt yok. |
| büyüme | 4 | Bildirim yükümlülüğü 11.09.2026'da başladı, tam uygulama 11.12.2027'de (https://news.ycombinator.com/item?id=50157847). Yükümlülük kapsamı ve son tarih yaklaştıkça talep artacak. AB, KOBİ'ler için ayrı fonlama ve projeler açtı (https://digital-strategy.ec.europa.eu/en/policies/cra-msmes). |
| rekabet | 2 | Alan hızla doluyor. Eclipse Foundation, KOBİ'ler için ücretsiz bir CRA araç seti yayımladı (10.09.2026): öz değerlendirme portalı, SBOM ve "CRA-ready reports" üretimi (https://newsroom.eclipse.org/node/44033). AB fonlu CONFIRMATE, CRACY, CYBERFORT projeleri var (https://digital-strategy.ec.europa.eu/en/policies/cra-msmes). Ücretli SaaS'lar da var: Cyber Resilience Platform (https://www.producthunt.com/products/cyber-resilience-platform/launches), ONEKEY Compliance Wizard (https://drj.com/industry_news/onekey-vulnerability-management-and-sbom-generation-are-key-to-cra-compliance/), $49/ay'dan başlayan CRA aracı (dosyadaki Capterra linki, doğrulanmadı). ENISA'nın ücretsiz olgunluk modeli ve öz denetim anketi de mevcut (https://www.enisa.europa.eu/sites/default/files/2026-07/SME%20maturity%20assessment%20model_final.pdf). |
| farklılaşma | 2 | Dosyadaki boşluk (doldurulabilir teknik dosya + son tarih takibi + 24 saatlik bildirim akışı), ücretsiz Eclipse/OCCTET araçlarının (öz değerlendirme, raporlama) ve ENISA modelinin büyük ölçüde kapsadığı bir alan. Somut ayrıştırıcı olarak yalnızca "firmware/cihaz üreticisine odak" kalıyor; bu da bir hipotez, kanıtı yok. Komisyonun basitleştirilmiş teknik dokümantasyon formu yayımlaması ihtimali (digital-strategy.ec.europa.eu) şablon değerini düşürebilir. |
| dağıtım | 3 | ENISA, Digital SME, Eclipse/OpenSSF toplulukları ve "CRA technical documentation template" gibi SEO aramaları mevcut (https://openssf.org/cra-ebook-pdf). Ancak hedef kitle 27 ülkeye ve yazılım/donanım arasında dağınık. Ücretsiz resmi araçlar da aynı kanallarda öne çıkıyor. |
| yapılabilirlik | 3 | Şablon + kontrol listesi + takvim, ücretli API olmadan ~10 günde yapılabilir. Ancak bir uygulayıcının "over 200 compliance checkpoints" tahmini (https://chambers.com/articles/the-eu-cyber-resilience-act-over-200-compliance-checkpoints-can-smes-really-cope-no-they-can-t) ve hukuki doğruluk gereği, güvenilir bir çekirdeği 10 günde çıkarmayı zorlaştırıyor. |

**Ortalama:** 3.00 — **Karar:** kaldı
