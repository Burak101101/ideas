---
slug: veteriner-kontrollu-ilac-kaydi
found: 2026-12-08
category: health-fitness
source: auto
score: 3.00
---
# Veteriner kliniği kontrollü ilaç kaydı ve mutabakatı

## Sorun
Küçük ABD veteriner klinikleri kontrollü ilaçların (ketamin, opioidler vb.) kullanım/imha kaydını çoğunlukla kâğıt defterlerde tutuyor; defter bakiyesi, fiziksel stok ve hasta kaydı arasındaki farklar ancak DEA ya da eyalet kurulu denetiminde ortaya çıkıyor. Kayıt hataları kişi başı idari para cezasına, on binlerce dolarlık federal uzlaşmalara ve ruhsat kısıtlamasına dönüşebiliyor.

## Kanıtlar
- https://www.veterinary.texas.gov/documents/enforce/Drug_Log_Violation_Matrix.pdf — Texas Veteriner Hekimler Kurulu yaptırım tablosu: "No log" için "Formal + $1,000 - $2,500 administrative penalty"; "Log present, but no balance on hand – last updated more than 4 weeks before inspection" ve "log balance incorrect" için ayrı cezalar (PDF metninden doğrulandı)
- https://www.dvm360.com/view/best-practices-for-logbooks — "The DEA does not want variances."; tutarsızlık bulunursa "you have 24 hours to make notification to the DEA"; "it affects their entire license and livelihood" (sayfadan doğrulandı)
- https://www.justice.gov/usao-nh/pr/tilton-veterinarian-agrees-pay-53500-settle-allegations-controlled-substances-act — bir klinik ve sahibinin hatalı kontrollü madde kayıtları nedeniyle $53.500 ödemeyi kabul ettiği (arama özetinden; doğrulanmadı, sayfa erişilemedi)
- https://www.justice.gov/usao-ndga/pr/veterinary-clinic-owner-pays-civil-penalty-settle-alleged-controlled-substances-act — kayıt ihlalleri için $90.000 uzlaşma; "civil monetary penalties of up to $14,502 for each violation" (arama özetinden; doğrulanmadı)
- https://www.aaha.org/trends-magazine/publications/5-signs-your-controlled-drug-routine-needs-an-immediate-checkup — "if logging gets put off until 'later,' it often doesn't happen at all" (arama özetinden; doğrulanmadı, 403)

Ödeme isteği işareti: ücretli dijital defter/dolap ürünleri var (aşağıda); bir sağlayıcının sayfasında bir hastanenin rakip için "$25,000 per year with a five-year contract" teklif aldığı yazıyor.

## Hedef kullanıcı
ABD'de 1–5 hekimli, otomatik ilaç dolabı olmayan küçük hayvan ve karma pratik veteriner klinikleri; kayıtları tutan veteriner teknisyenleri ve klinik yöneticileri.

## Mevcut çözümler ve eksikleri
- Dijital kontrollü ilaç defteri yazılımları — https://go.vetsnap.com/pricing — fiyat listesi yok ("depend on the DVM count"), $150 kurulum ücreti; bir pazar yeri listesine göre hekim başı ~$25/ay'dan başlıyor (https://www.medicalexpo.com/prod/vetsnap/product-4580685-1133080.html, doğrulanmadı). Donanım/kamera/dolap paketleriyle birlikte satılıyor.
- Uygulama başına sabit ücretli defter uygulaması — arama özetine göre $125/ay/uygulama (doğrulanmadı).
- Otomatik ilaç dolapları — bir uygulamanın iki dolap için yılda ~$50.000 ödediği belirtiliyor (aynı fiyat sayfasındaki vaka) — küçük klinik için pahalı.
- Basılı ciltli defterler (dernek defterleri) — yasal asgariyi karşılıyor ama otomatik bakiye, fatura girişi ile mutabakat ve uyarı yok.

Farklılaşma fikri: donanımsız, tablet üzerinde şişe bazlı yürüyen bakiye + günlük sayım + tedarikçi faturası girişiyle mutabakat + eyalet kuralına göre saklama süresi ve denetim çıktısı; klinik başına düşük sabit ücret.

## Değerlendirme (2026-12-08)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 4 | TrustMRR `health-fitness`: oran %7.9 (orta; `pipeline/logs/2026-12-08-trustmrr.md`). Dosyada güçlü doğrulanmış kanıtlar: Texas kurulu ceza matrisi ($1.000–2.500) ve dvm360 'DEA does not want variances'; DOJ uzlaşmaları ($53.500, $90.000) doğrulanmamış. Ücretli ürünler ve yıllık ~$25K teklif ödeme isteğini gösteriyor. |
| büyüme | 3 | Alan büyümesine dair özel veri yok; düzenleme sabit, kâğıttan dijitale geçiş zorunlu değil (federal 'bound book' şartı yok — https://www.isvma.org/wp-content/uploads/2023/02/Controlled_Drug_Logs_Documenting_the_Ins_and_Outs.pdf, arama özeti). Yeni dijital defter ürünlerinin çıkması ılımlı bir eğilim. |
| rekabet | 2 | VetSnap ücretsiz uygulama olarak listeleniyor ve otomatik hata kontrolü + PIMS mutabakatı iddia ediyor (https://apps.apple.com/us/app/vetsnap/id1550211985, arama özeti); Vet S8 bulut defteri (https://sourceforge.net/software/product/Vet-S8/), MWI Repleni-Trac Vault (https://www.mwiah.com/our-insights/streamline-and-simplify-controlled-substances-monitoring), Cubex dolapları (https://software.idexx.com/resources/blog/controlled-drug-management-best-practices). |
| farklılaşma | 2 | Donanımsız tablet defteri + yürüyen bakiye + mutabakat, VetSnap ve Vet S8'in çekirdek vaadiyle örtüşüyor; ücretsiz rakibe karşı 'düşük sabit ücret' farkı zayıf. |
| dağıtım | 3 | Eyalet veteriner dernekleri (AAHA, ISVMA kaynakları) ve veteriner teknisyeni toplulukları erişilebilir; ancak ruhsat riski nedeniyle klinikler yerleşik/onaylı çözüm tercih eder (yorum; veri yok). |
| yapılabilirlik | 4 | Şişe/işlem/bakiye/sayım CRUD + denetim çıktısı tek kişiyle yapılabilir; ancak DEA/eyalet kayıt alanlarının eksiksiz ve hatasız olması yüksek sorumluluk taşıyor (DEA yazılım sertifikalamıyor — yukarıdaki arama özeti). |

**Ortalama:** 3.00 — **Karar:** kaldı
