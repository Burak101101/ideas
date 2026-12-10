---
slug: cbam-esik-tonaj-takibi
found: 2026-12-09
category: green-tech
source: auto
score: 3.50
priority: 1
---
# CBAM 50 ton eşiği için yıllık ithalat tonaj takibi

## Sorun
AB'ye az miktarda çelik/alüminyum/gübre/çimento ürünü ithal eden küçük şirketler, CBAM muafiyetinin (yıllık kümülatif 50 ton net kütle) altında kalıp kalmadıklarını farklı gümrük müşavirlerinin ve kargo firmalarının kendi adlarına verdiği beyannamelerden elle toplayarak izlemek zorunda. Eşik aşıldığında o yılın tüm ithalatı kapsama giriyor ve eşiği aşacak sevkiyattan *önce* yetkili CBAM beyancısı statüsü gerekiyor; geç fark etmek geriye dönük yükümlülük ve tedarikçiden aylar süren emisyon verisi toplama demek.

## Kanıtlar
- https://traderoute-eu.com/cbam-50-tonne-threshold-confirmed-october-2026/ — "All consignments are added together, including those declared for you by indirect representatives." / "Go over, and you need the status of authorised CBAM declarant before the goods that take you past the limit are imported." (2 Ekim 2026; sayfa doğrulandı)
- https://cargolinked.com/guides/cbam-definitive-period-2026-importer-guide — "Track cumulative mass by CN code from January, or you will discover you needed authorisation in retrospect." Küçük ithalatçıların eşiğin altında olduğunu belgeleyebilmesi gerektiği; AB dışı üreticilerin emisyon verisini "often have neither the data nor a reason to prioritise your request." (sayfa doğrulandı)
- https://eur-lex.europa.eu/legal-content/en/ALL/?uri=CELEX:32025R2083 — Tüzük (AB) 2025/2083: importer başına, takvim yılı başına kümülatif 50 ton net kütle eşiği; elektrik ve hidrojen hariç (arama özeti, doğrulanmadı).
- https://www.flexport.com/blog/cbam-update-a-welcome-break-for-small-importers/ — küçük ithalatçılar için eşik değişikliği (arama özeti, doğrulanmadı).

Ödeme isteği işareti: ücretli kurumsal CBAM yazılımları var (ör. bir danışmanlık firmasının CBAM modülü Standard kademe €990/ay, 3 yıl minimum sözleşme — https://www.sap.com/turkey/products/scm/partners/pwc-solutions-gmbh-carbon-border-manager-check-your-value-chains-cbam-module.html, arama özeti, doğrulanmadı); eşiği yanlış hesaplamanın maliyeti tüm yılın emisyonlarına yükümlülük.

## Hedef kullanıcı
AB'de yerleşik, yılda birkaç ile birkaç yüz ton arası CBAM kapsamındaki ürünü (cıvata, vida, alüminyum profil, çelik boru, gübre vb.) birden çok müşavir/kargo firması üzerinden ithal eden küçük toptancı, üretici ve e-ticaret şirketleri; ayrıca bu müşterilere hizmet veren küçük gümrük müşavirlikleri.

## Mevcut çözümler ve eksikleri
- Kurumsal CBAM raporlama yazılımları (büyük danışmanlık/ERP eklentileri) — €990/ay ve üzeri, 3 yıl sözleşme (yukarıdaki link) — emisyon beyanı odaklı; eşik altında kalmaya çalışan küçük ithalatçı için pahalı ve gereksiz.
- Ücretsiz CBAM rapor oluşturucular (arama özetinde "plans starting at €0" diye geçen bir sürdürülebilirlik bulutu) — beyan hazırlığına odaklı; çoklu müşavir beyannamelerinden CN koduna göre kümülatif tonaj toplama ve "eşiğe X ton kaldı" uyarısı bulunamadı (veri yok).
- Tablolar — her müşavirden gelen beyanname dökümlerinin elle birleştirilmesi; aynı sevkiyatın çift sayılması ve CN kodu kapsam hataları.
- Resmî bir AB eşik takip aracı bulunamadı (arama sonucu, veri yok).

Çözüm fikri (kendi tasarımımız): müşavir/kargo beyanname dökümlerini (CSV/PDF) içe al → CBAM kapsamındaki CN kodlarını işaretle → yıl içi kümülatif tonaj, eşiğe kalan miktar ve tahmini aşım tarihi → aşım riski olduğunda yetkili beyancı başvurusu ve tedarikçi emisyon verisi isteme kontrol listesi; eşik altında kalındığını gösteren yıllık belge çıktısı.

## Değerlendirme (2026-12-09)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `green-tech`: 33 toplam, 6 ≥$2K gelir, oran %18.2 — oran güçlü ama örneklem çok küçük (`pipeline/logs/2026-12-09-trustmrr.md`). Dosyada 2 doğrulanmış kanıt; Fin gümrüğü eşik aşılıp yetki yoksa CBAM mallarının ithalatının engelleneceğini ve izlemenin ithalatçıya ait olduğunu yazıyor (https://tulli.fi/en/-/do-you-import-cbam-goods-make-sure-that-your-imports-are-not-blocked-in-2026). Ödeme isteğine dair doğrudan kanıt yok. |
| büyüme | 4 | CBAM kesin dönemi 1 Ocak 2026'da başladı (https://trade.ec.europa.eu/access-to-markets/en/news/start-definitive-period-cbam-eu); 2025/2083 ile gelen 50 ton eşiği yeni ve Komisyon her yıl gözden geçirecek (https://www.ey.com/en_gl/technical/tax-alerts/eu-adopts-cbam-omnibus-regulation). Yeni ve genişleyen bir yükümlülük. |
| rekabet | 4 | Aramada küçük ithalatçıya yönelik özel eşik takip aracı bulunamadı (veri yok); mevcutlar kurumsal beyan yazılımları (dosyadaki €990/ay örneği, doğrulanmadı). Resmî taraf ithalatçıyı uyarmıyor, izleme yükü ithalatçıda (tulli.fi). |
| farklılaşma | 3 | Çoklu müşavir dökümünü birleştirme, CN kapsam işaretleme, çift kayıt temizleme ve tahmini aşım tarihi somut; ancak çekirdek bir tablo toplamı olduğundan tablolarla rekabet ediyor. |
| dağıtım | 3 | "CBAM 50 tonne threshold" aramaları ve gümrük müşavirleri kanalı var; fakat 27 ülke, çok dil ve Big4 içerikleriyle dolu SEO (yorum, veri yok). |
| yapılabilirlik | 4 | CSV içe aktarma + kamuya açık CBAM CN kod listesi (Tüzük Ek I) + toplama/projeksiyon; ücretli API yok. PDF ayrıştırma kapsam dışı bırakılırsa ~10 günde yapılabilir. |

**Ortalama:** 3.50 — **Karar:** geçti

## MVP Kapsamı
### Çekirdek özellikler (3–5)
1. Kullanıcı yıl seçip CSV beyanname dökümü (tarih, beyan no, CN kodu, net kütle kg, müşavir) yükleyebilir; satırlar tabloda listelenir, aynı beyan no + CN kodu tekrarları çift kayıt olarak işaretlenip toplama alınmaz.
2. Sistem her satırın CN kodunu yerleşik CBAM kapsam listesiyle (demir-çelik, alüminyum, gübre, çimento; elektrik/hidrojen hariç) eşleştirip "kapsamda / kapsam dışı" etiketler; kullanıcı elle satır ekleyip silebilir.
3. Gösterge paneli yıl içi kapsamdaki kümülatif tonajı, 50 tona kalan miktarı, sektör ve müşavir kırılımını ve mevcut aylık ortalamaya göre tahmini eşik aşım tarihini gösterir; %80 üzerinde uyarı bandı çıkar.
4. Eşik riski varsa (≥%80 ya da tahmini aşım yıl içinde) yetkili beyancı başvurusu ve tedarikçi emisyon verisi isteme kontrol listesi açılır; maddeler işaretlenebilir ve kalıcıdır.
5. Kullanıcı yazdırılabilir "yıllık eşik özeti" sayfası alabilir (toplam, CN koduna göre döküm, satır listesi, oluşturma tarihi).
### Kapsam dışı
- PDF/görsel beyanname ayrıştırma, gümrük sistemleriyle entegrasyon
- Emisyon hesaplama, CBAM beyanı hazırlama, sertifika alımı
- Çok kullanıcılı hesaplar, ödeme altyapısı, çoklu dil
### Kabul kriterleri
- Örnek CSV'yi (en az biri 7318 cıvata, biri 7601 alüminyum, biri 0901 kahve olmak üzere 5 satır, bir satır tekrarlı) yükle; 5 satır listelenir, tekrarlı satır "çift kayıt" işaretlidir ve toplama dahil edilmez; 0901 satırı "kapsam dışı" etiketlidir.
- Elle 2523 (çimento) kodlu 1000 kg satır ekle; sayfa yenilendikten sonra satır listede kalır ve kümülatif toplam 1 ton artar.
- Kapsamdaki toplam 42 ton olacak veri girildiğinde panel "kalan 8 ton" gösterir, %80 uyarı bandı ve kontrol listesi görünür; bir maddeyi işaretle, yenileyince işaretli kalır.
- Panelde sektör kırılımı (demir-çelik, alüminyum, çimento) ve müşavir kırılımı toplamları satırlarla tutarlıdır; tahmini aşım tarihi bir tarih olarak görünür.
- "Yıllık özet" sayfası açıldığında toplam tonaj, CN kodu dökümü ve satır listesi panel değerleriyle aynıdır.
