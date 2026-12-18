---
slug: teslimat-uygulamasi-iade-itirazi
found: 2026-12-18
category: ecommerce
source: auto
score: 3.00
---
# Bağımsız restoranların yemek teslimat platformu iade/kesinti itirazı takibi

## Sorun
Birden çok yemek teslimat platformunda satan bağımsız restoranlar, platformların onayladığı müşteri iadelerini ve "eksik ürün/yanlış sipariş" kesintilerini ödemelerinden karşılıyor. Her platformun ayrı portalı ve kısa itiraz süresi (7–14 gün, raporlara göre) olduğundan, kesintiler haftalık ödeme raporlarından elle ayıklanıp tek tek itiraz edilmezse para kalıcı olarak kayboluyor.

## Kanıtlar
- https://www.restaurantbusinessonline.com/technology/restaurants-say-theyre-bearing-brunt-delivery-chargebacks (5 Nis 2024) — "Sometimes we're on the phone for literally 20 minutes, just for one order." / "I spend a good amount of time worrying about the canceled orders"; aynı yazıda bir franchise sahibinin lokasyon başına ayda ortalama ~$500 iadeye itiraz ettiği (arama özeti).
- https://craverapp.com/blog/delivery-app-refund-abuse — iadeyi platform onaylıyor, ödemeyi restoran yapıyor; itirazların "weeks (or months)" sürebildiği (arama özeti, doğrulanmadı).
- https://www.blogto.com/eat_drink/2021/03/toronto-restaurant-desperate-lose-thousands-delivery-app-scammers/ — bir zincirin sahte "sipariş gelmedi" talepleriyle günde ~$100–200 kaybettiği (arama özeti; sayfa 403, doğrulanmadı).
- https://www.tryotter.com/resource/guides/the-state-of-restaurant-delivery-errors-fraud-2026 — gelirin %2,5–3'ünün anlaşmazlıklara takıldığı tahmini (satıcı içeriği, arama özeti).

## Hedef kullanıcı
2–3 teslimat platformunda satan, 1–5 lokasyonlu bağımsız restoranlar ve küçük zincirler; ayrı bir muhasebe/operasyon ekibi yok.

## Mevcut çözümler ve eksikleri
- Restoran muhasebe paketinin itiraz modülü — https://www.restaurant365.com/accounting/automated-dispute-resolution/ — fiyat yayınlanmamış; tam muhasebe paketine bağlı, küçük işletme için ağır.
- Sipariş entegrasyon/itiraz servisleri — https://www.itsacheckmate.com/pricing (satış görüşmesi + kazanılan itiraz başına ücret, arama özeti), https://info.lunchbox.io/dispute-manager — fiyat şeffaf değil, çoğu zincir odaklı.
- Platformların kendi işletme portalları — her biri ayrı, toplu görünüm ve son tarih takibi yok.
- Eksik: platformların ödeme raporlarını (CSV) içe aktarıp kesinti kalemlerini ayıklayan, her birinin itiraz son tarihini gösteren, kanıt (POS fişi, hazırlama süresi) ekleyip itiraz metni hazırlayan ve geri kazanılan tutarı izleyen sabit ücretli basit web aracı.

## Değerlendirme (2026-12-18)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 4 | TrustMRR 2026-12-18 (`pipeline/logs/2026-12-18-trustmrr.md`): ecommerce 758 toplam, 110 ≥$2K gelir, oran %14.5 (güçlü). Sorun belgeli (https://www.restaurantbusinessonline.com/technology/restaurants-say-theyre-bearing-brunt-delivery-chargebacks); bir sağlayıcı küçük restoranlar için ortalama ~$400 geri kazanım bildiriyor (satıcı iddiası, https://www.businesswire.com/news/home/20240409831093/en/). |
| büyüme | 4 | Alana sürekli yeni oyuncu giriyor ve 2026 karşılaştırma yazıları çıkıyor (https://ourcodeworld.com/articles/read/5076/best-chargeback-recovery-tools-for-restaurants-in-2026, https://neurohive.io/en/spotlight/top-doordash-error-charge-recovery-software-in-2026/, https://www.olo.com/blog/chargebacks-are-costing-restaurants-more-than-they-realize-heres-why). |
| rekabet | 2 | Doymuş: bağımsız restoranlara özel itiraz yazılımları (neurohive listesi), AI itiraz asistanı (https://orders.co/dispute-management-assistant/), muhasebe paketleri (https://www.restaurant365.com/accounting/automated-dispute-resolution/), entegrasyon servisleri (Checkmate, Lunchbox). |
| farklılaşma | 2 | Rakipler platform entegrasyonuyla itirazı otomatik dosyalıyor; bizim CSV + elle itiraz yaklaşımımız yalnızca 'sabit ücret' farkı sunuyor, işlevsel olarak geride kalıyor. |
| dağıtım | 3 | Restoran sahipleri topluluklarda ulaşılabilir ama rakipler aynı kanallarda reklam ve SEO yapıyor (yukarıdaki '2026 en iyi araçlar' yazıları). |
| yapılabilirlik | 3 | CSV ayrıştırma yapılabilir ama platform rapor biçimleri belgelenmemiş (veri yok); itirazın kendisi platform portalında elle yapılmak zorunda, çekirdek değer sınırlı. |

**Ortalama:** 3.00 — **Karar:** kaldı
