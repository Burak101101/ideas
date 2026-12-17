---
slug: fuar-saticisi-satis-vergisi
found: 2026-12-17
category: ecommerce
source: auto
score: 2.67
---
# Farklı şehir/eyaletlerde fuar ve pazarlara katılan satıcıların satış vergisi takibi

## Sorun
ABD'de el sanatları fuarı, festival ve pazar yerlerinde satış yapan küçük satıcılar, her etkinlik için o adresin birleşik (eyalet + ilçe + şehir) vergi oranını uygulamak, bazı eyaletlerde etkinliğe özel geçici izin almak ve beyannamede satışları lokasyona göre ayırmak zorunda. Kurallar her eyalette farklı adlandırılıyor ve değişiyor; yanlış oran ya da eksik izin cezaya yol açıyor.

## Kanıtlar
- https://www.taxjar.com/blog/festival-sales-tax — "Every state is different when it comes to sales tax on temporary sales such as at a craft fair or festival!" / "Getting sales tax compliant is a hassle, but don't skip it!" / New Jersey: "Seasonal vendors are required to register at least 15 days before the event."
- https://www.avalara.com/us/en/blog/2016/11/if-youre-a-craft-fair-vendor-you-probably-need-to-collect-sales-tax.html — "tax requirements for short-term or temporary vendors vary from state to state." / "California and New York, require a separate sales tax license or permit for each location within the state." / "different cities in the same state can have different tax rules and rates."
- https://stripe.com/resources/more/craft-fair-sales-tax — seyahat eden satıcının etkinlik yerinin birleşik oranını uygulaması ve birden çok eyalet/şehirde "separate reporting by location" gerekmesi (arama özeti).
- https://www.tax.ny.gov/pdf/memos/sales/m80_8s.pdf — New York'ta gösteri düzenleyicilerinin her ay gösteri yeri/tarihi ve satıcı bilgilerini bildirmesi (arama özeti, doğrulanmadı).
- Not: Kaynaklar vergi yazılımı satıcılarının ve resmi kurumların içerikleri; satıcıların kendi forum şikâyeti bulunamadı (Reddit erişilemedi).

## Hedef kullanıcı
Yılda 5–40 fuar/festival/pazara katılan, birden çok ilçe veya eyalette satış yapan el yapımı ürün, gıda ve sanat satıcıları; çoğunlukla tek kişilik işletmeler.

## Mevcut çözümler ve eksikleri
- Kurumsal satış vergisi otomasyon yazılımları (https://www.taxjar.com, https://www.avalara.com) — ücretli, çevrimiçi satış odaklı; etkinlik takvimi, geçici izin son tarihleri ve nakit fuar satışlarının lokasyona ayrılması asıl kullanım değil.
- POS sistemleri — etkinlik öncesi oran elle girilirse hesaplar; hangi izin gerektiği, kayıt son tarihi ve dönem sonu lokasyon bazlı beyan özeti yok.
- Eyalet gelir idaresi siteleri — her eyalet farklı terim ("temporary vendor", "transient vendor", "occasional sales") kullanıyor; tek yerde değil.
- Eksik: etkinlik takvimini girince her etkinlik için izin gerekip gerekmediğini, son kayıt tarihini ve adresin birleşik oranını gösteren, satışları içe aktarıp dönem sonunda yargı bölgesi bazlı beyan özetini çıkaran ucuz araç.

## Değerlendirme (2026-12-17)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `ecommerce`: 755 toplam, 110 ≥$2K gelir, oran %14.6 (kategori güçlü; `pipeline/logs/2026-12-17-trustmrr.md`). Ancak fikir dosyasındaki tüm kanıtlar vergi yazılımı satıcılarının ve resmi kurumların içerikleri; satıcıların kendi şikâyeti bulunamadı — sorun-özel talep kanıtı zayıf. |
| büyüme | 2 | Fuar/festival satıcısı segmentinin büyüdüğüne dair veri yok; kaynakların çoğu eski (Avalara 2016). Bazı eyaletler geçici izni kaldırıp kalıcı izne geçiyor (Iowa 2016 — https://www.avalara.com/us/en/learn/whitepapers/craft-fairs-and-sales-tax-a-state-by-state-guide.html), bu karmaşıklığı artırmıyor, azaltıyor. |
| rekabet | 3 | Etkinlik/izin takvimine özel araç bulunamadı (web araması 2026-12-17), ancak satış vergisi otomasyonu güçlü oyuncularla dolu (https://www.taxjar.com, https://www.avalara.com, https://stripe.com/resources/more/craft-fair-sales-tax) ve bu oyuncular aynı kitleye ücretsiz rehber içerikle zaten ulaşıyor. |
| farklılaşma | 3 | Etkinlik takvimi + izin son tarihi + lokasyon bazlı beyan özeti birleşimi somut bir boşluk; ama oran hesabı ve beyanda büyük oyuncuların yanında ikincil kalır. |
| dağıtım | 3 | Etsy/el sanatı satıcı toplulukları ve fuar ilan siteleri var; tek kişilik, düşük gelirli satıcıların ödeme isteği belirsiz. |
| yapılabilirlik | 2 | Adres bazlı birleşik oran (eyalet+ilçe+şehir+özel bölge) için ücretsiz ulusal veri kaynağı yok; ya ücretli vergi API'si ya da 50 eyaletin oran tablolarını ve geçici satıcı kurallarını elle derleyip güncel tutmak gerekiyor — harici ücretli API'ye bağımlı olmadan 10 günde güvenilir çekirdek zor. |

**Ortalama:** 2.67 — **Karar:** kaldı
