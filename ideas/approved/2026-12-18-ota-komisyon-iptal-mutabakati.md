---
slug: ota-komisyon-iptal-mutabakati
found: 2026-12-18
category: travel
source: auto
score: 3.50
priority: 2
---
# Küçük otellerin çevrimiçi seyahat acentesi komisyon faturası mutabakatı

## Sorun
Bağımsız küçük oteller ve pansiyonlar, çevrimiçi seyahat acentelerinden aylık komisyon faturası alıyor; iptal edilen, gelmeyen (no-show), erken ayrılan ya da ücreti feragat edilen rezervasyonlar için de komisyon kesilebiliyor. Faturayı rezervasyon bazında PMS kayıtlarıyla eşleştirmek elle saatler sürdüğünden fazla ödenen komisyon çoğu zaman geri istenmiyor.

## Kanıtlar
- https://resources.otelier.io/whitepapers/recovering-lost-revenue — "Guests cancel after making their reservation through an OTA, but commissions remain charged." / "Every day, hotel finance teams spend hours reconciling OTA invoices, credit card deposits, and PMS records."
- https://www.smartorder.ai/resources/blog/ota-commission-reconciliation-by-reservation-pms.md — "Commission cannot be reconciled correctly while the OTA and PMS disagree about what happened." / "The invoice total can be correct while individual reservations remain wrong."
- https://www.guesty.com/blog/how-much-does-booking-com-charge-hosts/ — no-show ve geç iptalde komisyonun yalnızca ücret gerçekten tahsil edilirse uygulanacağı (arama özeti, doğrulanmadı).
- https://www.hospitalitynet.org/whitepaper/4128970.html — no-show ve kısa konaklamalarda kesilen komisyonun geri talep edilebildiği, sözleşme dışı ek ücretlere komisyon uygulandığı (arama özeti, doğrulanmadı).

## Hedef kullanıcı
2–3 çevrimiçi acentede listelenen, 5–60 odalı bağımsız oteller, pansiyonlar ve hosteller; finans işini sahibi ya da tek bir ön büro/muhasebe çalışanı yapıyor.

## Mevcut çözümler ve eksikleri
- PMS pazaryeri mutabakat eklentileri — https://www.mews.com/en/products/marketplace/reconcileota — belirli PMS'e bağlı, fiyat sayfada yok.
- Kurumsal otel finans/mutabakat platformları (ör. https://resources.otelier.io) — zincir ve yönetim şirketi odaklı.
- Komisyon denetim BPO'ları — https://www.piton-global.com/blog/ota-commission-audit-recovery-bpo-philippines/ — hizmet modeli, küçük tesis için fiyat yayınlanmamış.
- Eksik: acente komisyon faturasını ve PMS rezervasyon dışa aktarımını (CSV) yükleyince rezervasyon numarasıyla eşleştiren, iptal/no-show/erken ayrılış kaynaklı şüpheli komisyon satırlarını listeleyen ve itiraz listesi çıkaran, PMS'ten bağımsız ucuz web aracı.

## Değerlendirme (2026-12-18)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 4 | TrustMRR 2026-12-18 (`pipeline/logs/2026-12-18-trustmrr.md`): travel 218 toplam, 34 ≥$2K gelir, oran %15.6 (≥%10, güçlü oran; mutlak sayı orta). Sorunu birden çok bağımsız kaynak doğruluyor: https://www.hospitalitynet.org/whitepaper/4128970.html, https://www.smartorder.ai/resources/blog/ota-commission-reconciliation-by-reservation-pms/ (iptal/no-show/değiştirilmiş konaklama hatalı komisyon nedenleri listesi). |
| büyüme | 3 | Alana yeni ürünler giriyor: kurumsal otomatik mutabakat ürünü lansmanı (https://hospitalitynet.org/news/4121017.html), 2026 tarihli rehberler (https://blog.axisrooms.com/hotel-ota-reconciliation-india/, https://www.phacetlabs.com/blog/hotel-revenue-reconciliation-ota-commission-automation). Pazar büyüklüğü rakamı: veri yok. |
| rekabet | 3 | Var olanlar belirli PMS'e bağlı pazaryeri eklentisi (https://www.mews.com/en/products/marketplace/reconcileota), check-out'tan sonra itiraz eden hizmet modeli (https://psmtech.com/?p=4583), PMS içi kısmi özellik (https://stayntouch.freshdesk.com/support/solutions/articles/24000093297-ota-savings) ve kurumsal platformlar. Bir kaynak hiçbirinin sistemler arası mutabakatı tam yapmadığını savunuyor (arama özeti). PMS'ten bağımsız, küçük tesis için self-servis araç boşluğu var. |
| farklılaşma | 4 | Somut cevap: PMS'ten bağımsız iki CSV yükle → rezervasyon numarasıyla eşleştir → iptal/no-show/tarih değişikliği/tutar farkı kurallarıyla şüpheli satırları işaretle → itiraz listesi. Mevcut çözümler ya PMS'e kilitli ya hizmet/kurumsal fiyatlı. |
| dağıtım | 3 | Küçük oteller/pansiyonlar dağınık ama ulaşılabilir: konaklama işletmecisi toplulukları, 'OTA commission reconciliation' gibi uzun kuyruklu aramalar (yukarıdaki rehberlerin çokluğu SEO talebini gösteriyor). Satış döngüsü kısa ama kitle teknik değil. |
| yapılabilirlik | 4 | Çekirdek: CSV içe aktarma + sütun eşleme + kural tabanlı karşılaştırma + itiraz listesi dışa aktarma; tamamen istemci tarafında yapılabilir, ücretli API yok. Risk: acente faturaları çoğu zaman PDF — MVP'de CSV/elle sütun eşleme ile sınırlanır. |

**Ortalama:** 3.50 — **Karar:** geçti

## MVP Kapsamı
### Çekirdek özellikler (3–5)
1. Kullanıcı acente komisyon faturası CSV'sini ve PMS rezervasyon dışa aktarım CSV'sini yükleyip her dosya için sütunları (rezervasyon no, giriş/çıkış tarihi, tutar, komisyon, durum) eşleyebilir; eşleme tarayıcıda hatırlanır.
2. Araç iki dosyayı rezervasyon numarasıyla eşleştirir ve her satırı "uyumlu", "PMS'te yok", "faturada yok" ya da "şüpheli" olarak sınıflandırır.
3. Şüpheli satırlar nedeniyle işaretlenir: PMS'te iptal/no-show olduğu halde komisyon kesilmiş, konaklama kısalmış (gece sayısı farklı), komisyon tabanı tutarı PMS tutarından yüksek, ya da komisyon oranı kullanıcının girdiği sözleşme oranından farklı.
4. Kullanıcı şüpheli satırları seçip tahmini fazla ödenen toplamı görür ve rezervasyon no + neden + beklenen/kesilen komisyon içeren itiraz listesini CSV olarak indirebilir ya da panoya kopyalanabilir metin olarak alır.
5. Örnek veri düğmesi ile iki örnek CSV yüklenip tüm akış kayıt olmadan denenebilir.
### Kapsam dışı
- PDF fatura okuma / OCR, acente veya PMS API entegrasyonu
- İtirazın acente portalına otomatik gönderimi
- Kullanıcı hesabı, sunucu tarafı depolama, ödeme
- Kanal yöneticisi, banka ve ödeme ağ geçidi mutabakatı
### Kabul kriterleri
- "Örnek veri" düğmesine basınca iki tablo yüklenir ve eşleşme özeti (uyumlu / şüpheli / PMS'te yok / faturada yok sayıları) görünür.
- Elle hazırlanmış iki CSV yüklenip sütunlar eşlendiğinde sayfa yenilendikten sonra aynı başlıklı dosya tekrar yüklenince eşleme otomatik dolar.
- PMS'te durumu "cancelled" olan ve faturada komisyonu > 0 olan bir rezervasyon "şüpheli — iptal" olarak listelenir; durumu "no-show" olan "şüpheli — no-show" olarak listelenir.
- PMS'te 2 gece, faturada 3 gece görünen rezervasyon "şüpheli — konaklama farkı" olarak; sözleşme oranı %15 girildiğinde %18 komisyon kesilmiş satır "şüpheli — oran farkı" olarak listelenir.
- Yalnızca faturada olan rezervasyon "PMS'te yok", yalnızca PMS'te olan "faturada yok" olarak görünür.
- İki şüpheli satır seçildiğinde tahmini fazla ödeme toplamı bu iki satırın (kesilen − beklenen) farklarının toplamına eşittir; "CSV indir" ile inen dosyada yalnızca seçili satırlar, rezervasyon no, neden, beklenen ve kesilen komisyon sütunları vardır.
