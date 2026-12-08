---
slug: evde-bakim-personel-belge-takibi
found: 2026-12-08
category: health-fitness
source: auto
score: 3.00
---
# Evde bakım ajansı bakıcı belge ve tarama takibi

## Sorun
Küçük ABD evde bakım (kişisel bakım) ajansları her bakıcı için işe girişte TB taraması, yıllık TB risk değerlendirmesi, CPR kartı, eğitim/yeterlilik ve sağlık raporu gibi farklı süreli belgeleri tablolarda tutuyor; eksik ya da süresi geçmiş belgeler eyalet denetimi ve akreditasyon incelemesinde düzeltme emrine dönüşüyor.

## Kanıtlar
- https://www.lrl.mn.gov/docs/2025/mandated/251971.pdf — Minnesota Sağlık Bakanlığı raporu: FY2024'te 340 evde bakım denetimi, "1,344 home care correction orders"; "Compliance with tuberculosis (TB) prevention and control was the top licensing violation." (PDF metninden doğrulandı)
- https://assets.chapinc.org/wp-content/uploads/2026/05/Home-Care-Top-10-Deficiencies_2025_Final-Revised.pdf — bir akreditasyon kuruluşunun 2025 evde bakım en sık 10 eksiği: #7 TB taraması ("must be screened for TB upon hire (prior to patient contact)"), #8 personel dosyası ("Orientation and training according to policy timelines; Competency and evaluation…; Evidence of health reports, background checks") (PDF metninden doğrulandı)
- https://WWW.IN.GOV/fssa/da/files/FAQsonProviderComplianceReviews.pdf — Indiana: doğrudan bakım personeli için güncel CPR kopyası ve "a negative TB test or chest x-ray upon hire, and then to complete an annual risk assessment" (arama özetinden; doğrulanmadı)

Ödeme isteği işareti: ücretli bakıcı yönetimi/uyum yazılımları ve bakıcı başına ücretli eğitim-uyum platformları mevcut (aşağıda); düzeltme emirleri ruhsat riski taşıyor.

## Hedef kullanıcı
ABD'de 10–80 bakıcılı, tıbbi olmayan kişisel bakım ajanslarının sahipleri ve İK/uyum sorumluları (çoğu zaman aynı kişi).

## Mevcut çözümler ve eksikleri
- Tam evde bakım platformları (planlama + EVV + faturalama + belge) — kullanıcı başına ~$8–$25/ay'dan, ya da ~$200–$295/ay sabit (arama özetleri; doğrulanmadı) — belge hatırlatması var ama yalnızca bitiş tarihi olan belgeler için; eyalet kuralına göre "hangi bakıcı hangi belgeyi ne zaman yenilemeli" kural seti hazır değil (veri yok).
- Bakıcı başına ücretli eğitim/uyum platformları — ~$9,90/bakıcı/ay (arama özeti; doğrulanmadı) — eğitim odaklı; TB/CPR/sağlık raporu belgeleri ikincil.
- Excel/Google Sheets — koşullu biçimlendirme ile hatırlatma; denetim öncesi elle dosya taraması.

Farklılaşma fikri: eyalet seçimine göre hazır gereksinim şablonu, bakıcıya mobil yükleme bağlantısı, 60/30 gün uyarıları ve denetçiye verilecek tek sayfalık "personel dosyası uyum raporu"; tam platformsuz, düşük sabit ücret.

## Değerlendirme (2026-12-08)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `health-fitness`: 840 toplam, 66 ≥$2K gelir, oran %7.9 (orta sinyal; `pipeline/logs/2026-12-08-trustmrr.md`). Dosyada iki doğrulanmış kamu/akreditasyon kaynağı (MN: TB önleme en sık ruhsat ihlali; CHAP top-10 eksik listesi) — sorun gerçek, ama ayrı ödeme isteği kanıtı yok. |
| büyüme | 3 | Sektör büyüyor ama ılımlı: ABD evde bakım sağlayıcı sayısı 2025'te ~467 bin, +%3.3; pazar büyümesi %3.0 (https://www.ibisworld.com/united-states/number-of-businesses/home-care-providers/1579, arama özeti). Medicaid kesintileri risk olarak belirtiliyor (aynı kaynak). |
| rekabet | 2 | Çok sayıda oyuncu belge/sertifika bitiş takibini zaten sunuyor: ShiftCare uyum modülü, Netchex (30/60/90 gün uyarı), Axxess, HHAeXchange Caregiver Compliance, AlayaCare, WorkBright, Teambridge, ayrıca ayrı bir 'compliance tracker' (https://netchex.com/home-health-payroll-hr-software-netchex/, https://knowledge.hhaexchange.com/texas/Content/Documentation/Admin/Admin-N-Caregiver-Compliance-P.htm, https://homecareatlas.com/for-agencies/compliance-tracker — arama özetleri). |
| farklılaşma | 3 | Eyalet bazlı hazır gereksinim şablonu + denetçi için tek sayfa rapor somut bir fark; ancak rakipler bitiş uyarısı, mobil belge yükleme (WorkBright) ve planlamayı engelleme (Teambridge) sunuyor — fark ince (yukarıdaki kaynaklar). |
| dağıtım | 3 | Eyalet evde bakım dernekleri ve HCAOA gibi topluluklar var (https://www.hcaoa.org/uploads/1/3/3/0/133041104/hcaoa_home_care_industry_fact_sheet.pdf); ama hedef ajanslar çoğu zaman zaten bir planlama/EVV platformuna bağlı, ayrı araç satışı zor (yorum; veri yok). |
| yapılabilirlik | 4 | Bakıcı/belge türü/bitiş tarihi CRUD, eyalet şablonu, yükleme bağlantısı ve rapor — ücretli API gerektirmez. Eyalet kural setinin doğruluğu ek araştırma ister. |

**Ortalama:** 3.00 — **Karar:** kaldı
