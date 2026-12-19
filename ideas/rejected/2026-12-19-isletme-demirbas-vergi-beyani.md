---
slug: isletme-demirbas-vergi-beyani
found: 2026-12-19
category: fintech
source: auto
score: 2.83
---
# Çok ilçeli küçük işletmelerin yıllık demirbaş (kişisel mülk) vergi beyanı

## Sorun
ABD'de birçok eyalette işletmeler her yıl sahip oldukları demirbaş, ekipman ve stoğu her ilçe/değerleme bürosuna ayrı beyan etmek zorunda; son tarihler ve formlar ilçeye göre değişiyor. Birden çok lokasyonu olan küçük işletmeler varlık listesini lokasyon bazında güncel tutmadığı veya tarihi kaçırdığı için %5–50 arası, çoğu zaman affedilmeyen gecikme cezası ödüyor.

## Kanıtlar
- https://www.avalara.com/us/en/blog/understanding-business-property-tax-discounts-and-penalties.html — "Property tax is more complicated if your business has offices, stores, or warehouses in multiple jurisdictions." / "Each county sets its own filing deadlines for personal property tax returns."
- https://multco.us/info/business-personal-property-return-penalties — "Returns filed after March 15 but on or before June 1st, are subject to a 5% late filing penalty." (2 Haziran'dan sonra %25, 1 Ağustos'tan sonra %50)
- https://blog.swbc.com/businesshub/texas-property-tax-renditions-deadlines-penalties-explained — "The standard filing deadline is April 15 each year." ve geç/eksik beyan "subject to a mandatory 10% penalty added directly to its property tax bill"
- https://dgcoks.gov/appraiser/faq/what-penalties-apply-personal-property — Kansas'ta ilçelerin yasal cezayı kaldırma yetkisi olmadığı (arama özeti, doğrulanmadı)

## Hedef kullanıcı
Teksas, Kuzey Karolina, Oregon, Kansas gibi demirbaş vergisi olan eyaletlerde 2–20 lokasyonlu restoran, klinik, perakende ve hizmet işletmeleri ile bunların serbest muhasebecileri.

## Mevcut çözümler ve eksikleri
- Kurumsal mülk vergisi uyum yazılımları ve vergi danışmanlık firmaları (https://www.avalara.com/us/en/blog/understanding-business-property-tax-discounts-and-penalties.html — fiyat yayımlanmamış, teklif usulü) — büyük portföy odaklı, küçük işletme için pahalı/ağır.
- Muhasebe yazılımlarının sabit kıymet modülleri — varlıkları ilçe/lokasyona eşleyip her ilçenin formuna ve son tarihine göre beyan listesi ve hatırlatma üretmiyor.
- Tablo + ilçe sitelerinden elle takip.

## Değerlendirme (2026-12-19)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR fintech 2026-12-19: 544 toplam, 35 ≥$2K gelir, oran %6.4 (`pipeline/logs/2026-12-19-trustmrr.md`) — orta sinyal; ceza oranları somut ve resmi kaynaklı (https://multco.us/info/business-personal-property-return-penalties, %5–50), ancak doğrudan ödeme isteği/kullanıcı şikâyeti kanıtı yok |
| büyüme | 2 | Yıllık yasal yükümlülük, alanın büyüdüğüne dair trend/rapor verisi yok |
| rekabet | 3 | Orta pazar için hazır ürünler var: jurisdiksiyon formlarını otomatik dolduran yazılım (https://www.avalara.com/us/en/products/property-tax-returns-pro.html), TX/FL/OK'nin 398 ilçesi için beyan yazılımı (https://www.cpapracticeadvisor.com/company/torqueware-inc/), kurumsal PTMS (https://cscglobal.com/service/corptax/ptms-property-tax); küçük işletme ucu daha boş |
| farklılaşma | 3 | Varlık→lokasyon→ilçe eşleme + ilçe bazlı son tarih takvimi somut, ama asıl değer olan ilçe formlarını üretmek rakiplerin zaten yaptığı ve veri yükü büyük bir iş |
| dağıtım | 3 | Serbest muhasebeciler ve "rendition deadline" aramaları (SEO) ulaşılabilir; hedef işletmeler eyalet bazında dağınık |
| yapılabilirlik | 3 | Varlık kaydı + takvim çekirdeği 10 günde yapılabilir; ama yüzlerce ilçenin tarih/form verisini elle toplamak ve güncel tutmak gerekir, MVP birkaç eyaletle sınırlı kalır |

**Ortalama:** 2.83 — **Karar:** kaldı
