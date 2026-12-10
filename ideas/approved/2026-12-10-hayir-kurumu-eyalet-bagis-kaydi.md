---
slug: hayir-kurumu-eyalet-bagis-kaydi
found: 2026-12-10
category: legal
source: auto
score: 3.50
priority: 1
---
# Küçük hayır kurumlarının çok eyaletli bağış toplama kaydı ve yenileme takvimi

## Sorun
ABD'de çevrimiçi bağış toplayan küçük kâr amacı gütmeyen kuruluşlar, bağış istedikleri eyaletlerin çoğunda (yaklaşık 40 eyalet) önceden "charitable solicitation" kaydı yaptırmak ve her yıl farklı tarihlerde, farklı belgelerle (çoğunlukla son Form 990) yenilemek zorunda. Gönüllü ya da tek kişilik ekipler hangi eyalette kayıt gerektiğini, hangi yenilemenin ne zaman dolduğunu ve hangi eyaletin hangi ek belgeyi istediğini takip edemiyor; geç yenileme aylık gecikme cezası, kayıtsız bağış toplama ise para cezası doğuruyor. Profesyonel hizmetle tüm eyaletleri yaptırmak yılda birkaç bin dolar.

## Kanıtlar
- https://www.harborcompliance.com/fundraising-registration — "forty states require nonprofits to register and report annually BEFORE they start fundraising" (sayfa doğrulandı; hizmet sağlayıcının kendi sayfası)
- https://portal.ct.gov/dcp/knowledge-base/articles/charities/faqs/charity-renewals-and-filings/renewal-fee — Connecticut: "The registration renewal fee is $50." / "If the renewal is received after it has expired, a $25 per-month late fee is charged." (sayfa doğrulandı)
- https://www.oag.ca.gov/charities/delinquency — Kaliforniya: eksik yıllık dosyalamada kayıt "delinquent" duruma düşüyor; kanun ayda $25 gecikme ücreti öngörüyor (https://codes.findlaw.com/ca/government-code/gov-sect-12586-1/) (arama özeti, doğrulanmadı)
- https://governor.hawaii.gov/?p=12662 — Hawaii Başsavcılığı 30 Haziran 2026'da gecikmiş kuruluşlar için 60 günlük af ilan etti: "Some organizations have fallen behind on their required annual filings or payments." Uygun olanlar "may receive a waiver of applicable late fees and penalties." (sayfa doğrulandı)
- https://nolo.com/legal-encyclopedia/nonprofit-fundraising-registration-rules-illinois.html — Pennsylvania'da kayıtsız bağış toplamaya asgari $1.000 ceza; küçük kuruluşlar için "bir eyaletten yılda $250'dan az bağış geliyorsa kaydın anlamı yok" önerisi ve bağış formunda eyalet engelleme tavsiyesi (arama özeti; sayfa 402, doğrulanmadı)
- https://www.harborcompliance.com/blog/?p=5074 ve https://www.wolterskluwer.com/en/expert-insights/charitable-solicitation-registration — yenileme tarihlerinin eyaletten eyalete değiştiği, merkezi bir uyum takvimi önerildiği, ulusal kayıt eyalet harçlarının $1.400–$5.000 aralığında olduğu (arama özeti; Wolters Kluwer sayfası 403, doğrulanmadı)

Ödeme isteği işareti: Kuruluşlar bu işi eyalet başına ücretli hizmetlere yaptırıyor — 2022 karşılaştırmasında hizmet ücretleri eyalet başına ~$150–$200/yıl, tüm ABD için ~$4.750–$6.840 (eyalet harçları hariç) (https://pbpatl.org/wp-content/uploads/2022/08/Comparison-of-Charitable-Solicitation-Compliance-Companies-Aug-2022.pdf, PDF doğrulandı). Hata maliyeti: aylık gecikme cezaları ve kayıtsız toplama cezaları.

## Hedef kullanıcı
Yıllık bağışı birkaç yüz bin doların altında olan, çevrimiçi bağış sayfası/e-posta kampanyasıyla birden çok eyaletten bağış alan ve tam zamanlı uyum personeli olmayan ABD'li küçük 501(c)(3) kuruluşları; ikincil olarak onlara hizmet veren küçük muhasebe büroları.

## Mevcut çözümler ve eksikleri
- Tam hizmet kayıt/yenileme firmaları (en büyük sağlayıcı kayıtlı kuruluşların yarısından fazlasına hizmet verdiğini söylüyor) — https://www.harborcompliance.com/fundraising-registration — fiyat sayfada yok, teklif usulü; yazılım erişimi eyalet başına yıllık hizmet ücretine bağlı — küçük kuruluş için tüm eyaletleri yaptırmak binlerce dolar; "yalnızca gerçekten bağış gelen eyaletleri" seçmeye yönelik kendi kendine araç yok.
- Kurumsal hizmet sağlayıcıların DIY seçenekleri (50 eyalet rehberi, form hazırlama) — https://www.cogencyglobal.com/diy-options — fiyat listelenmemiş (arama özeti) — rehber; bağış verisine göre eyalet önceliği ve yenileme hatırlatması yok.
- Genel görev/sözleşme takip şablonları — https://www.mangoapps.com/templates/tasks/state-charitable-solicitation-registration-renewal-tracker — eyalet kurallarını kullanıcı kendisi girmek zorunda.
- Eyaletlerin kendi portalları ve Unified Registration Statement — tek eyalet ya da kısmi; birçok eyalet ek belge/harç istiyor.

Çözüm fikri (kendi tasarımımız): bağış platformu dışa aktarımından (CSV) bağışçı eyaletlerine göre bağış tutarı/adedi özeti → eyalet bazlı muafiyet eşikleri ve kayıt gerekliliği kuralları tablosu → "kayıt önerilir / eşik altında / muaf olabilir" listesi → her eyalet için yenileme tarihi, gerekli belge listesi (990, denetim raporu vb.), harç ve gecikme cezası tahmini → yaklaşan tarihler için e-posta hatırlatma.

## Değerlendirme (2026-12-10)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 4 | TrustMRR `legal`: 105 toplam, 13 ≥$2K gelir, oran %12.4 (`pipeline/logs/2026-12-10-trustmrr.md`) — oran güçlü, sayı küçük. Ödeme kanıtı: küçük kuruluşlar için (1–3 eyalet) hizmet planı "$500/yr per state" (https://labyrinthinc.com/?p=29106, sayfa doğrulandı); dosyadaki 2022 karşılaştırmasında eyalet başına ~$150–$200/yıl hizmet ücreti; Connecticut $25/ay gecikme ücreti (resmî sayfa). |
| büyüme | 3 | Çevrimiçi bağış 2025'te ~%11 arttı ve birçok eyalet "Donate Now" sayfalarını, e-postayı ve kitle fonlamayı bağış talebi sayıyor; bu da kayıt yükünü artırıyor (https://institute.blackbaud.com/2025-trends-in-giving/, https://www.harborcompliance.com/blog/?p=5074, arama özeti). Ancak küçük kuruluşlarda toplam bağış 2025'te ~%6.4 düştü (aynı Blackbaud raporu); kayıt gerektiren eyalet sayısı ise sabit (~40–41). |
| rekabet | 3 | Alan yerleşik tam hizmet firmalarına ait (en büyük sağlayıcı kayıtlı kuruluşların yarısından fazlasına hizmet verdiğini söylüyor, https://www.harborcompliance.com/fundraising-registration; Labyrinth, Cogency DIY rehberi). Yayımlanmış fiyatlı, kendi kendine kullanılan ucuz bir kayıt takip aracı bulunamadı (arama, veri yok); bağış CRM'leri (Anedot, Neon) eyalet kaydını takip etmiyor (https://www.anedot.com/blog/best-software-for-nonprofits, arama özeti). |
| farklılaşma | 4 | Mevcut çözümler eyalet başına hizmet satıyor; bizim cevabımız somut: bağış CSV'sinden eyalet bazlı tutar/adet özeti → eşik ve muafiyet kurallarına göre "kayıt önerilir / eşik altında" listesi → yalnızca gerekli eyaletlerin yenileme takvimi. Böylece küçük kuruluş, tüm eyaletler yerine gerçekten bağış gelen eyaletler için para harcar. |
| dağıtım | 3 | Ulaşım kanalları var ama hiçbiri garanti değil: TechSoup indirim pazaryeri (Labyrinth burada indirimli listeleniyor, https://labyrinthinc.com/?p=31734, arama özeti), nonprofit toplulukları ve "charitable solicitation registration <eyalet>" türü uzun kuyruk SEO. Bu aramalarda yerleşik firmalar güçlü içerik üretiyor (yorum). |
| yapılabilirlik | 4 | CSV içe aktarma, eyalet bazlı toplama, statik kural tablosu, takvim ve .ics/e-posta hatırlatma ücretli API gerektirmiyor. Asıl risk kural verisinin doğruluğu: MVP, kaynak linkleriyle ~10 eyaletlik doğrulanmış bir tabloyla sınırlanmalı. |

**Ortalama:** 3.50 — **Karar:** geçti (sınırda)

## MVP Kapsamı
### Çekirdek özellikler (3–5)
1. Kullanıcı bağış platformundan aldığı CSV'yi (tarih, tutar, bağışçı eyaleti sütunları; sütun eşleme ekranıyla) yükleyip son 12 ayın eyalet bazlı bağış tutarı ve adet tablosunu görebilir.
2. Uygulama, içinde gömülü kural tablosundaki (en az 10 eyalet; her satırda resmî kaynak linki, muafiyet eşiği, harç, gecikme ücreti) verilere göre her eyalete "kayıt önerilir / eşik altında / kural tabloda yok" etiketi koyar.
3. Kullanıcı bir eyaleti "kayıtlı" olarak işaretleyip son kayıt tarihini girebilir; uygulama sonraki yenileme tarihini, gerekli belge listesini (ör. Form 990, denetim raporu) ve tahmini harcı gösterir.
4. Yaklaşan (90 gün içinde) ve gecikmiş yenilemeler tarihe göre sıralı bir takvim listesinde görünür; gecikmişler için kural tablosundaki aylık gecikme ücretine göre tahmini ceza hesaplanır.
5. Kullanıcı takvimi .ics dosyası olarak indirebilir; veriler tarayıcıda (localStorage) saklanır ve JSON olarak dışa/içe aktarılabilir.

### Kapsam dışı
- Eyalet portallarına otomatik başvuru/dosyalama, form doldurma
- 50 eyaletin tamamı için kural tablosu; hukuki tavsiye
- Hesap sistemi, sunucu tarafı e-posta gönderimi, ödeme
- Bağış platformlarıyla doğrudan API entegrasyonu

### Kabul kriterleri
- Örnek CSV (repo içinde, en az 3 eyalet, 20+ satır) yüklenip sütunlar eşlendiğinde eyalet tablosu her eyalet için doğru toplam tutarı ve adedi gösterir.
- Eşiğin altında bağış alan bir eyalet "eşik altında", üstünde olan "kayıt önerilir", tabloda olmayan eyalet "kural tabloda yok" olarak görünür; her kural satırında tıklanabilir kaynak linki vardır.
- Connecticut "kayıtlı" işaretlenip son kayıt tarihi bugünden 13 ay öncesi girildiğinde, eyalet gecikmiş listesinde görünür ve tahmini gecikme ücreti ($25/ay kuralına göre) gösterilir.
- Son kayıt tarihi 10 ay önce girilen bir eyalet "90 gün içinde" listesinde görünür.
- ".ics indir" düğmesi en az bir VEVENT içeren geçerli bir dosya indirir; sayfa yenilendiğinde işaretlemeler korunur; JSON dışa aktarılıp temizlenen uygulamaya geri yüklendiğinde aynı durum geri gelir.

