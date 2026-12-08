---
slug: atolye-teklif-maliyet-karsilastirma
found: 2026-12-07
category: productivity
source: auto
score: 3.50
priority: 1
---
# Küçük talaşlı imalat atölyesi teklif hesaplama ve teklif-gerçekleşen karşılaştırması

## Sorun
Küçük CNC/talaşlı imalat ve sac işleme atölyeleri teklifleri tablo ya da tahminle hazırlıyor; tek teklif saatler sürüyor, kazanılmayan tekliflere giden zaman boşa gidiyor ve biten işlerin gerçek saat/malzeme maliyeti teklifle karşılaştırılmadığı için hangi tekliflerin zarar ettiği görülmüyor.

## Kanıtlar
- https://www.cnccookbook.com/job-quote-cost-estimation-survey-results — 100 katılımcılı anket: "The number one player by a wide margin is spreadsheets." / "Some of the software out there for Job Quoting is thousands of dollars." / "Shops are clearly saying it's not worth that much to them." (sayfadan doğrulandı; anket ~2018)
- https://www.practicalmachinist.com/forum/threads/need-advice-on-quoting.336113/ — bir tahminci: "just take an educated guess... making money on some, losing on others" (arama özetinden; 403, doğrulanmadı)
- https://mmsonline.com/columns/managing-quotes — yüksek teklif dönüşüm oranının düşük teklif vermenin sonucu olabileceği, biten işlerin hangilerinin gerçekten para kazandırdığını görmek için maliyet analizi önerisi (arama özetinden; 403, doğrulanmadı)
- https://www.thefabricator.com/article/shopmanagement/it-s-time-to-accelerate-the-quoting-process — küçük atölyelerin tahmine dayalı teklifinin hâlâ olağan olduğu; küçük atölyelerin kalem kâğıt ya da basit tablo kullandığı ve sürecin "very time-consuming and inconsistent" olduğu (arama özetinden; 403, doğrulanmadı)

Ödeme isteği işareti: ücretli teklif yazılımları mevcut ve pazarlanıyor; teklif başına 2–8 saat harcandığı sağlayıcı vaka çalışmalarında geçiyor (https://www.amfg.ai/case-studies/bensonscnc-slash-time-to-quote-by-83-with-amfg; sağlayıcı iddiası, doğrulanmadı).

## Hedef kullanıcı
1–20 çalışanlı talaşlı imalat, sac/kaynak ve lazer kesim atölyelerinin sahipleri/tahmincileri; ERP'si olmayan, teklifi Excel'de yapan işletmeler.

## Mevcut çözümler ve eksikleri
- Kurumsal teklif/tahmin platformları (CAD analizi ile) — https://paperlessparts.com/processes/cnc-machining (fiyat teklif usulü; veri yok) — küçük atölye için pahalı ve ağır (cnccookbook.com anketi).
- Atölye ERP/MRP sistemleri — teklif modülü var ama tam üretim sistemi kurulumu gerektiriyor (veri yok).
- Ücretsiz tablo şablonları (ör. https://paperlessparts.com/blog/where-can-i-find-the-best-spreadsheet-template-for-quoting-parts) — operasyon satırlı hesap yapıyor ama teklif geçmişi, kazanma/kaybetme oranı ve iş bitince gerçek saatle karşılaştırma yok.

Farklılaşma fikri: atölyenin kendi makine saat ücretleri/malzeme fiyatlarıyla operasyon bazlı teklif + iş bitince gerçek saat girişi → "bu tür işlerde %X eksik teklif veriyorsun" geri bildirimi; CAD analizi yok, düşük aylık ücret.

## Değerlendirme (2026-12-07)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `productivity`: 3958 toplam, 271 ≥$2K gelir, oran %6.8 (orta sinyal; `pipeline/logs/2026-12-07-trustmrr.md`). Dosyada tek doğrulanmış kanıt (https://www.cnccookbook.com/job-quote-cost-estimation-survey-results: tablolar baskın, pahalı yazılıma ödeme isteksizliği); diğerleri doğrulanmamış. |
| büyüme | 4 | Üretim teklif/tahmin yazılımı pazarı 2024'te ~850 M$, 2033'e ~2,25 Mr$, %11.5 YBBO; atölyeler "high-growth" segment (https://datahorizzonresearch.com/manufacturing-quoting-and-estimating-software-market-65928 — tek rapor, çapraz doğrulama yok). |
| rekabet | 2 | Çok sayıda oyuncu: CAD tabanlı (Paperless Parts, DigiFabster), ERP içinde teklif (MRPeasy $49/kullanıcı/ay'dan, ProShop, Fulcrum, Steelhead), yeni girişimler (QuoteForge €349+/ay) (https://www.capterra.com/job-shop-software/s/small-businesses/, https://slashdot.org/software/p/Paperless-Parts/alternatives, https://www.softwaresuggest.com/quoteforge). Ucuz, ERP'siz, CAD'siz katman daha az dolu. |
| farklılaşma | 4 | Anket atölyelerin binlerce dolarlık teklif yazılımını değerli bulmadığını söylüyor (cnccookbook.com); tablolarda teklif geçmişi ve iş sonrası gerçek saat karşılaştırması yok (paperlessparts.com şablon yazısı). Hafif "teklif → gerçekleşen → sapma geri bildirimi" döngüsü somut bir cevap; ERP'ler iş maliyetlemesi yapsa da tam kurulum istiyor. |
| dağıtım | 3 | Practical Machinist forumu, r/Machinists ve "machine shop quote calculator" tipi SEO aramaları mevcut; ancak hedef kitle yazılıma muhafazakâr, satış döngüsü yavaş olabilir (veri yok, yorum). |
| yapılabilirlik | 5 | Çekirdek: makine saat ücretleri, malzeme, operasyon satırları, teklif PDF'i, gerçek saat girişi ve sapma raporu — saf CRUD + hesap; ücretli API gerekmiyor, CAD analizi kapsam dışı. |

**Ortalama:** 3.50 — **Karar:** geçti

## MVP Kapsamı
### Çekirdek özellikler (3–5)
1. Kullanıcı makine/iş istasyonlarını saat ücretiyle ve malzemeleri birim fiyatıyla tanımlayabilir.
2. Kullanıcı bir teklif oluşturup operasyon satırları (makine, hazırlık süresi, parça başı süre) ve malzeme satırları ekleyebilir; adet ve kâr marjına göre toplam fiyat ve parça başı fiyat otomatik hesaplanır.
3. Kullanıcı teklifi "gönderildi / kazanıldı / kaybedildi" olarak işaretleyebilir ve yazdırılabilir teklif sayfası alabilir; liste ekranı kazanma oranını gösterir.
4. Kazanılan bir iş bitince kullanıcı her operasyon için gerçekleşen süreyi ve malzeme maliyetini girebilir; sistem teklif-gerçekleşen farkını tutar ve yüzde olarak gösterir.
5. Rapor ekranı makine/operasyon türüne göre ortalama sapmayı ("bu makinede ortalama %X eksik teklif veriyorsun") ve zarar eden işleri listeler.
### Kapsam dışı
- CAD/STEP dosyası analizi, otomatik süre tahmini
- Üretim planlama, envanter, faturalama, ERP entegrasyonu
- Çok kullanıcılı hesaplar ve ödeme altyapısı
### Kabul kriterleri
- "CNC-1" makinesini 75 $/saat ve "Al 6061" malzemesini 4 $/kg ile ekle; sayfa yenilenince ikisi de listede görünür.
- Yeni teklifte CNC-1 için 1 saat hazırlık + parça başı 0,25 saat, 100 adet, %20 marj gir; toplam maliyet ve fiyat doğru hesaplanır (makine maliyeti 75 + 100×0,25×75 = 1950 $ + malzeme) ve parça başı fiyat gösterilir.
- Teklifi "kazanıldı" işaretle; listede durum güncellenir ve kazanma oranı değeri değişir; yazdırılabilir teklif sayfası müşteri ve kalemlerle açılır.
- Kazanılan teklife gerçekleşen 32 saat CNC-1 gir; teklif-gerçekleşen farkı (+%23 gibi) iş ekranında görünür.
- En az iki tamamlanmış işten sonra rapor ekranında CNC-1 için ortalama sapma yüzdesi ve zarar eden işler listesi görünür.
