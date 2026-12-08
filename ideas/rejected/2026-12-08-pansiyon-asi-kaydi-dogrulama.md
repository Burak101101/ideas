---
slug: pansiyon-asi-kaydi-dogrulama
found: 2026-12-08
category: productivity
source: auto
score: 3.17
---
# Köpek pansiyonu/kreşi aşı kaydı toplama ve süre takibi

## Sorun
Küçük köpek pansiyonu ve kreş işletmeleri her hayvan için 3–5 farklı aşının kanıtını sahiplerden ya da veterinerlerden kovalayarak topluyor ve bitiş tarihlerini tabloda izliyor; eksik veya süresi geçmiş kayıtlar check-in anında fark ediliyor, personel veterinerleri arayarak saat harcıyor ve eyalet denetimlerinde kayıt eksiği bulunuyor.

## Kanıtlar
- https://blog.doggiedashboard.com/blog/online-pet-vaccine-monitoring-software-dog-daycare-boarding-kennel-2021 — "one of the most time consuming aspects of running a doggie daycare or boarding facility"; "three, four or even five different vaccines per pet using a spreadsheet can be time-consuming" (sayfadan doğrulandı; sağlayıcı blogu)
- https://www.ncagr.gov/veterinary/petsuites-cabarrus/open — Kuzey Carolina Tarım Bakanlığı pansiyon denetim raporu: "several animals did not have records of any vaccinations" (arama özetinden; doğrulanmadı)
- https://franpos.com/daycare-vaccination-tracking-dog-daycare-records — politikalar "easy to write and hard to enforce at 7:15 a.m. with eleven dogs in the lobby" (arama özetinden; doğrulanmadı; sağlayıcı blogu)
- https://vetverifi.squarespace.com/boarding-daycare — müşteri yorumu: "saves us countless employee hours per month previously spent calling vets to get client records" (arama özetinden; doğrulanmadı, 401)

Ödeme isteği işareti: veterinerden doğrulanmış aşı kaydı çeken ücretli hizmetler ve aşı takibi içeren ücretli pansiyon yazılımları mevcut; personel saati doğrudan maliyet.

## Hedef kullanıcı
ABD'de tek lokasyonlu, 20–150 köpek kapasiteli bağımsız pansiyon, kreş ve tımar işletmeleri; ön büro personeli.

## Mevcut çözümler ve eksikleri
- Tam pansiyon yönetim yazılımları (rezervasyon + ödeme + aşı alanı) — fiyatlar genelde teklif usulü (veri yok) — süresi geçmiş aşıyı işaretliyor ama sahipten/veterinerden kanıt toplamayı otomatikleştirmiyor; bir sağlayıcı süresi geçmiş kaydı rezervasyonu engellemeden yalnızca simgeyle işaretliyor (https://pocketsuite.io/post/flagging-expired-vaccination-records-before-check-in/, doğrulanmadı).
- Veterinerden doğrulanmış kayıt çeken hizmetler — fiyat sayfası erişilemedi (veri yok) — ayrı ürün, mevcut rezervasyon akışıyla entegrasyon belirsiz.
- Sınırlı ücretsiz aşı takip uygulaması — ilk 10 müşteri ücretsiz (yukarıdaki blog) — ücretli kademe bilgisi yok.
- Kâğıt/PDF + tablo — rezervasyondan önce otomatik hatırlatma yok.

Farklılaşma fikri: rezervasyon tarihine göre "bu tarihte geçerli olacak mı?" kontrolü, sahibe otomatik yükleme bağlantısı, veterinere hazır kayıt isteği e-postası, denetim için hayvan bazlı aşı raporu; mevcut rezervasyon aracının yanında hafif bir eklenti olarak.

## Değerlendirme (2026-12-08)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `productivity`: 3974 toplam, 271 ≥$2K gelir, oran %6.8 (orta; `pipeline/logs/2026-12-08-trustmrr.md`). Dosyadaki tek doğrulanmış kanıt bir sağlayıcı blogu; diğerleri doğrulanmamış. |
| büyüme | 4 | ABD evcil hayvan kreşi pazarı 2024'te ~1,7 Mr$, %8.6 YBBO (https://www.gminsights.com/industry-analysis/us-pet-daycare-market); küresel pansiyon %7 civarı (https://mordorintelligence.com/industry-reports/pet-boarding-services-market) — arama özetleri. |
| rekabet | 2 | Doymuş: ücretsiz kademeli DoggieDashboard (5 aşıya kadar takip), VetVerifi (veteriner ağı üzerinden doğrulama, Gingr/MoeGo entegrasyonu), PocketSuite (süresi geçmiş aşıda rezervasyon engelleme), Gingr, ProPet, Paw Partner, MoeGo (https://doggiedashboard.com/frequently_asked_questions, https://vetverifi.squarespace.com/boarding-daycare, https://pocketsuite.io/post/flagging-expired-vaccination-records-before-check-in/ — arama özetleri). |
| farklılaşma | 2 | Önerilen farklar (rezervasyon tarihine göre geçerlilik, sahibe yükleme bağlantısı, veterinere istek) mevcut ürünlerde büyük ölçüde var: rezervasyon engelleme (PocketSuite), veteriner doğrulaması (VetVerifi), ücretsiz takip (DoggieDashboard). |
| dağıtım | 3 | Pansiyon/kreş toplulukları ve 'dog daycare software' SEO aramaları var, ancak işletmeler rezervasyon yazılımına bağlı; eklenti olarak entegrasyonsuz ulaşım zor (yorum; veri yok). |
| yapılabilirlik | 5 | Hayvan/aşı/bitiş tarihi CRUD, yükleme bağlantısı, tarih kontrolü ve rapor — saf web uygulaması, ücretli API yok. |

**Ortalama:** 3.17 — **Karar:** kaldı
