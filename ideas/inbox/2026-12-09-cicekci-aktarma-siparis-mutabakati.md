---
slug: cicekci-aktarma-siparis-mutabakati
found: 2026-12-09
category: fintech
source: auto
---
# Çiçekçilerin aktarma ağı ekstresi ve sipariş kârlılığı mutabakatı

## Sorun
Bağımsız çiçekçiler birden çok çiçek aktarma (wire) ağından sipariş alıp gönderiyor; her ağın aylık takas ekstresinde komisyon, takas ücreti, iletim ücreti, gecikme cezası ve dolum alacakları ayrı satırlarda geliyor. Ekstreleri kendi sipariş kayıtlarıyla elle eşleştirmek zor olduğu için eksik dolum alacakları ve fazla kesintiler gözden kaçıyor, aktarma siparişlerinin gerçekte zarar mı kâr mı getirdiği görülmüyor.

## Kanıtlar
- https://metrobi.com/blog/pros-and-cons-of-flower-wire-service/ — üyelik maliyetleri "commonly totalling $280-$900 monthly before a single order arrives"; "Some shops report making close to 1% profit on orders through the major services."; "Fees are inconsistent and can vary depending on the service..." (sayfa doğrulandı; teslimat yazılımı satıcısı blogu)
- https://flowermerchantservices.com/ftd-teleflora-florist-fees-clearing-statements/ — "Investigate differences rather than forcing the clearing account to zero."; araştırılacak işaretler arasında "an apparently missing filling credit"; büyük ağların tüm ücretlerini kamuya açıklamadığı belirtiliyor (sayfa doğrulandı; ödeme hizmetleri satıcısı)
- https://floristwiki.ftdi.com/index.php/Automatic_Reconciliation — bir ağın kendi POS'unda otomatik eşleştirme, ekstre tarihinden 3 aydan eski kayıtlar için çalışmıyor; daha eskiler elle mutabakat (arama özeti, doğrulanmadı)
- https://safnow.org/wp-content/uploads/2015/09/SkipPaal-DiggingForIncomeonIncomingOrders.pdf — sektör derneğinin gelen aktarma siparişlerinde gelir kaybı üzerine sunumu (arama özeti, doğrulanmadı)

Ödeme isteği işareti: aylık $280–900 sabit ağ maliyeti ve çok düşük marj; kayıp alacak doğrudan para kaybı. Ücretli florist POS yazılımları var.

## Hedef kullanıcı
ABD/Kanada'da 1–3 şubeli, en az iki aktarma ağına üye, ayda onlarca–yüzlerce aktarma siparişi dolduran/gönderen bağımsız çiçekçiler ve onların muhasebecileri.

## Mevcut çözümler ve eksikleri
- Bir aktarma ağının kendi POS yazılımı — https://floristwiki.ftdi.com/index.php/Wire_Reconciliation_Report — kendi ağının ekstresini eşleştiriyor; diğer ağlar için yalnızca gelen/giden sipariş listesi veriyor, birleşik kârlılık görünümü yok (arama özeti).
- Genel florist POS/web yazılımları (Floranext, FloristWare vb.) — aktarma siparişi alma/gönderme var; çoklu ağ ekstresi mutabakatı ve sipariş başı net kâr raporu bulunamadı (veri yok).
- Tablolar/muhasebe programı — ekstre satırlarının elle eşleştirilmesi.

Çözüm fikri (kendi tasarımımız): ağ ekstrelerini (PDF/CSV) ve dükkânın sipariş dökümünü içe al → sipariş numarası/tarih/tutar ile otomatik eşleştir → eşleşmeyen dolum alacakları ve beklenmeyen ücretler için itiraz listesi → ağ ve sipariş tipine göre gerçek net marj (çiçek+işçilik+teslimat maliyeti girilerek) → "hangi ağ bize para kaybettiriyor" aylık özeti.
