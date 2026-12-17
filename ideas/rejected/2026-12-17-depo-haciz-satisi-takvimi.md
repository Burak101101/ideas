---
slug: depo-haciz-satisi-takvimi
found: 2026-12-17
category: real-estate
source: auto
score: 2.83
---
# Kiralık depo haciz satışında eyalete özel adım ve süre takibi

## Sorun
ABD'de bağımsız, küçük kiralık depo (self-storage) işletmecileri kirası ödenmeyen birimler için haciz (lien) satışı yaparken her eyaletin farklı ihbar içeriği, gönderim yöntemi, ilan ve bekleme sürelerini elle takip ediyor. Tek bir teknik adımın atlanması "haksız satış" davasına yol açıyor; bu davalarda tazminatlar satılan eşyanın değerini çok aşabiliyor.

## Kanıtlar
- https://www.insideselfstorage.com/automation/using-automation-to-streamline-the-self-storage-lien-sale-process — "You don’t make money on lien sales. You break even, if you’re lucky." / "You must also factor in the value of staff hours spent tracking deadlines" / "the affidavit is tracked in a folder outside the operating platform" (A. Hadzi-Pavlovic, 13.07.2026)
- https://www.insideselfstorage.com/legal-issues/the-self-storage-lien-sale-operators-will-get-it-right-or-pay-the-price — "Many people think they can simply follow the procedure from one state, but this is incorrect." / "While many statutes are similar, they’re not identical." / mahkemeler "awarding punitive damages well in excess of the value of the property sold" (J. J. Greenberger, 2010)
- https://www.insideselfstorage.com/legal/self-storage-self-help-remedy-overview-lien-sales-process — yasalar eyaletten eyalete "significantly different" olabiliyor; ihbarların yasal ifade içermesi ve yöntemin (posta, e-posta, verified mail) eyalete göre değişmesi (arama özeti, sayfa açılmadı — doğrulanmadı).
- Arama özeti (insideselfstorage.com, "Avoiding wrongful sale" yazı dizisi): bir avukat, ele aldığı haksız satış davalarının "100 percent" oranında atlanmış bir teknik adım içerdiğini yazıyor; Teksas'ta $1,2M jüri kararı (sonra $750K'ya indirildi) aktarılıyor (doğrulanmadı).

## Hedef kullanıcı
1–3 tesisli, bağımsız (zincir olmayan) kiralık depo sahipleri ve tesis müdürleri; özellikle tam kapsamlı yönetim yazılımı kullanmayan ya da yazılımının haciz modülü eyalet adımlarını tam kapsamayanlar.

## Mevcut çözümler ve eksikleri
- Kiralık depo yönetim yazılımları — tipik fiyat ~$100–500/ay, medyan ~$300/ay (Capterra arama özeti, https://capterra.com/self-storage-software/, doğrulanmadı); tek tesis için pahalı, haciz takibi tüm paketin küçük bir parçası.
- Düşük maliyetli tek-tesis yazılımları — ~$75/tesis/ay (https://www.insideselfstorage.com/suppliers-products/storage-facility-creator-offers-low-cost-management-software-for-independent-self-storage-operators, arama özeti).
- Toplu ihbar postalama hizmetleri — ~$1,31/ihbar'dan (https://postalocity.com/self-storage, arama özeti) — sadece gönderim, eyalet takvimi ve kanıt dosyası yok.
- Online açık artırma platformları — satışın kendisi; ayrı giriş, elle veri girişi (Hadzi-Pavlovic yazısı).
- Eyalet derneklerinin el kitapları ve avukat — kağıt; birim bazında takvim üretmiyor.
- Eksik: birim temerrüt tarihini girince eyalet yasasına göre en erken satış tarihini, gerekli ihbar/ilan adımlarını ve her adımın kanıt belgesini tek dosyada tutan, yönetim yazılımından bağımsız basit araç.

## Değerlendirme (2026-12-17)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `real-estate`: 208 toplam, 15 ≥$2K gelir, oran %7.2 (orta sinyal; `pipeline/logs/2026-12-17-trustmrr.md`). Acı somut (haksız satış davaları, personel saati — https://www.insideselfstorage.com/automation/using-automation-to-streamline-the-self-storage-lien-sale-process) ama kanıtlar sektör yayını/avukat yazıları; operatörlerin kendi şikâyeti yok. |
| büyüme | 3 | Eyalet yasaları sürekli değişiyor (2021'de en az 13 eyalet depo yasasını değiştirdi, e-posta ihbarı ve online açık artırma izinleri — https://www.insideselfstorage.com/legal-issues/what-you-need-to-know-about-recent-changes-in-state-self-storage-legislation, 2021); sektörün kendi büyümesine dair güncel veri yok. |
| rekabet | 2 | Eyalet tüzüğüne göre ihbar takvimi üreten özel araç 2013'ten beri var ve yönetim yazılımıyla entegre (https://www.insideselfstorage.com/products/late2lien-releases-automated-system-self-storage-late-lien-sale-process); açık artırma platformları zaman çizelgesi garantisi veriyor (https://www.insideselfstorage.com/suppliers-products/storageauctions-com-announces-timeline-guarantee-for-online-lien-sales); yönetim yazılımlarında haciz modülü ve ücretsiz eyalet yasa referansları mevcut (https://www.lockerfox.com/lien-law-reference/). |
| farklılaşma | 3 | "Yönetim yazılımından bağımsız, ucuz" bir açı var; ancak bağımsızlık aynı zamanda çift veri girişi demek — Hadzi-Pavlovic yazısı tam da ayrı sistemlere elle veri girişini sorun olarak gösteriyor. |
| dağıtım | 3 | Dar ama ulaşılabilir kitle: eyalet depo dernekleri, Inside Self-Storage / Modern Storage Media okuyucuları; ancak bağımsız operatörlerin çoğu zaten bir yönetim yazılımına bağlı. |
| yapılabilirlik | 3 | Takvim/görev/belge çekirdeği 10 günde yapılır; fakat değer 50 eyaletin doğru, güncel yasal kurallarına dayanıyor — yanlış kural kullanıcıya dava olarak döner; birkaç eyaletle sınırlansa bile hukuki doğrulama tek kişiyle zor. |

**Ortalama:** 2.83 — **Karar:** kaldı
