---
slug: fazla-mesai-w2-bildirimi
found: 2026-12-03
category: fintech
source: auto
score: 3.17
---
# Vergisiz fazla mesai için W-2 (kod TT) tutarının hesaplanması

## Sorun
ABD'de 2026 vergi yılından itibaren işverenler, çalışanların vergiden düşebileceği "nitelikli fazla mesai" tutarını W-2 formunun 12. kutusunda kod TT ile ayrıca bildirmek zorunda. Bu tutar yalnızca FLSA'nın zorunlu kıldığı primin "yarım" kısmı. Bordro kaydındaki fazla mesai toplamı tatil/pazar primleri, eyalet kaynaklı günlük fazla mesai, bordro dönemi ile iş haftasının uyuşmaması ve ikramiyeli "regular rate" nedeniyle bu rakamla örtüşmüyor. Küçük işverenler ve onlara W-2 hazırlayan muhasebeciler bu tutarı 31 Ocak 2027'ye kadar haftalık saat kayıtlarından elle yeniden hesaplamak zorunda. Hatalı form W-2c düzeltmesi ve cezayla sonuçlanıyor.

## Kanıtlar
- https://www.cpapracticeadvisor.com/2026/10/13/when-box-12-code-tt-will-not-tie-to-the-payroll-register/191510/ (13.10.2026) — "For the 2026 Form W-2, that line is the wrong number, and it is wrong by design."; "Only the premium is reported, and only the premium the FLSA required." Makaleye göre iş haftası bazında saatlerin yeniden kurulması, kazanç kodlarının sınıflanması, regular rate'in yeniden hesabı ve hatalılar için W-2c gerekiyor; hatalı formlar IRC 6721/6722 cezalarına konu.
- https://accountants.intuit.com/community/proseries-product-discussions-9/overtime-code-12tt-71043 (29–30.01.2026, vergi hazırlayıcıları forumu) — bir hazırlayıcı müşterisinin W-2'sindeki 12TT tutarını fazla mesai, tatil ve pazar ödemeleriyle tutturamıyor: "don't see why the amount in Box 14 doesn't seem to match up". Başka bir kullanıcı da aynı sorunu yaşadığını söylüyor: "run across the same issue". Hesaplanan yaklaşık $786'lık fark açıklanamıyor.
- https://www.journalofaccountancy.com/news/2026/aug/irs-updates-overtime-deduction-faqs-adds-reporting-details/ (Ağustos 2026) — arama özeti (sayfa açılmadı, doğrulanmadı): işveren tutarı eksik bildirirse çalışan daha yüksek indirim için önce W-2c almak zorunda. 2025'teki isteğe bağlı 14. kutu yöntemi ve ceza muafiyeti yalnızca 2025 için geçerliydi.
- https://tax.thomsonreuters.com/news/payroll-professionals-weigh-overtime-reporting-changes-as-related-irs-drafts-forms-surface/ (02.09.2025) — "An employer should keep track of all Fair Labor Standards Act-mandated overtime for all employees"; bahşiş kayıtları için "it was unlikely that such records were kept."

## Hedef kullanıcı
Saatlik çalışanı olan 5–100 kişilik ABD işletmeleri (restoran, sağlık, inşaat, perakende). Özellikle temel bordro yazılımı ya da elle bordro kullananlar ve W-2'leri hazırlayan serbest muhasebeciler/bordro bürolar.

## Mevcut çözümler ve eksikleri
- Tam hizmet bordro sağlayıcıları — kendi sistemlerinde kod TT'yi üretiyor (ör. https://netchex.com/blog/qualified-overtime-compensation-w2/). Ancak kazanç kodları yanlış eşlenmişse ya da ikramiye/vardiya farkı regular rate'e katılmamışsa, kayıttaki toplamı olduğu gibi aktarabiliyor (CPA Practice Advisor makalesi).
- Ücretsiz fazla mesai hesaplayıcıları (https://webapps.dol.gov/elaws/whd/flsa/otcalc/i2.asp, https://www.aihr.com/blog/overtime-pay-calculator/) — tek çalışan ve tek hafta için. Yıllık TT tutarı, eyalet fazla mesaisi ayrımı ve toplu W-2/W-2c çıktısı üretmiyorlar.
- Muhasebeci saatlik ücreti ve tablolar — hesap her çalışan için elle tekrarlanıyor.
- Aramada bordro kaydı ve zaman çizelgesinden işçi başına kod TT tutarını hesaplayan bağımsız bir araç bulunamadı.

## Kullanıcı notu

## Değerlendirme (2026-12-03)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `fintech`: 524 toplam, 27'si ≥$2K gelir (%5.2), 20'si ≥$2K MRR (`pipeline/logs/2026-12-03-trustmrr.md`). Oran %3–10 arasında, yani orta sinyal. Dosyadaki somut kanıt bir CPA makalesi ve bir forum başlığındaki iki kullanıcı (https://accountants.intuit.com/community/proseries-product-discussions-9/overtime-code-12tt-71043). Bunlar sorunu gösteriyor ama ödeme isteği göstermiyor. |
| büyüme | 3 | Kod TT bildirimi 2026 vergi yılıyla zorunlu oldu (https://taxnews.ey.com/news/2026-1738-irs-updates-2026-guidance-on-overtime-deduction-with-information-for-employers-and-employees). Ancak indirim geçici: "The deduction is available only for tax years 2025 through 2028, unless Congress extends it." (https://quickbooks.intuit.com/r/taxes/no-tax-on-overtime/). Talep de yılda bir kez, Ocak'ta yoğunlaşıyor. |
| rekabet | 3 | Bordro sağlayıcıları özelliği kendi ürünlerine ekliyor: otomatik "OBBBA overtime premium" kalem tipi (https://www.thomsonreuters.com/en-us/help/accounting-cs/enter-payroll-checks/set-up-pay-items-obbba-ot-prem), gerçek regular rate üzerinden dönem bazlı prim hesabı (https://fingercheck.com/payroll-software/overtime-reported-on-w2/), TaxBandits rehberi (https://blog.taxbandits.com/obbbas-no-tax-on-overtime-rule-what-small-business-owners-must-report-on-2026-w-2s/). Aramada bağımsız bir yıllık TT hesaplayıcısı bulunamadı. |
| farklılaşma | 4 | Somut bir cevap var: haftalık saat CSV'sinden FLSA iş haftası bazında primi yeniden kurmak, ikramiyeyi regular rate'e katmak ve bordro kaydıyla farkı açıklamak. CPA Practice Advisor'ın tarif ettiği uyuşmazlık tam olarak bu (https://www.cpapracticeadvisor.com/2026/10/13/when-box-12-code-tt-will-not-tie-to-the-payroll-register/191510/). |
| dağıtım | 3 | Muhasebeci forumları ve "code TT calculator" gibi yüksek niyetli aramalar var. Ancak pencere dar: W-2 son tarihi 31.01.2027 ve kuyrukta önde bir fikir bekliyor. MVP çıktığında sezonun büyük kısmı geçmiş olabilir. |
| yapılabilirlik | 3 | Hesap deterministik ve tarayıcıda yapılabilir, ücretli API gerekmiyor. Ama eyalet günlük fazla mesaisi (FLSA dışı, TT'ye girmez), bordro dönemi ile iş haftasının kayması ve regular rate istisnaları doğruluk riski taşıyor. Hatalı çıktı W-2c ve IRC 6721/6722 cezası doğurur (CPA Practice Advisor). |

**Ortalama:** 3.17 — **Karar:** kaldı
