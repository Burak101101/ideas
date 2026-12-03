---
slug: ab-siber-uyum-dosyasi
found: 2026-12-03
category: security
source: auto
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
