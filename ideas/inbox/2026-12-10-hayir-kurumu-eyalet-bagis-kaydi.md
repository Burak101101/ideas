---
slug: hayir-kurumu-eyalet-bagis-kaydi
found: 2026-12-10
category: legal
source: auto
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
