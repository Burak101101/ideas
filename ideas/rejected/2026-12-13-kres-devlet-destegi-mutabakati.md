---
slug: kres-devlet-destegi-mutabakati
found: 2026-12-13
category: fintech
source: auto
score: 2.83
---
# Evde kreşlerde devlet çocuk bakım desteği ödeme mutabakatı

## Sorun
Devlet çocuk bakım desteği (subsidy/voucher) alan çocuklara bakan küçük ve evde çalışan kreşler, her ay devamlılık kaydını, eyaletin onay (authorization) saatlerini, velinin katkı payını ve eyaletten gelen ödemeyi ayrı araçlarda elle eşleştiriyor. Gelen ödeme hesaplananla tutmadığında farkı bulmak saatler alıyor; denetimde devam kaydı yetersiz bulunursa alınmış paranın bir kısmı geri isteniyor.

## Kanıtlar
- https://mybrightwheel.com/in-home-child-care/manually-reconciling-subsidy-and-vouchers-across-systems/ — "subsidy and voucher reconciliation can quietly become one of the biggest drains on your week" / "Cross-checking attendance, authorizations, parent co-pays, agency payments, and ledger balances across disconnected tools."
- https://beancount.io/blog/2026/08/06/childcare-business-model-attendance-subsidy-reimbursement-accounting-guide — "Reconciliation hell when actual checks don't match your calculations." / "you may owe back a portion of the reimbursement."
- https://lawfilesext.leg.wa.gov/Law/WACArchive/2021/htm/WAC%20110%20%20TITLE/WAC%20110%20-%2015%20%20CHAPTER/WAC%20110%20-%2015%20-0034.htm — Washington: destek kabul eden tüm sağlayıcılar günlük doğru devam kaydı tutmak ve eyalet faturalama prosedürüne uymak zorunda (arama özeti).
- https://dese.mo.gov/childhood/child-care-subsidy/payments — Missouri ödeme itirazları için ayrı "Payment Resolution Request" süreci işletiyor (arama özeti) — uyuşmazlıkların düzenli yaşandığının işareti.

## Hedef kullanıcı
ABD'de devlet desteğiyle çocuk kabul eden 1–3 çalışanlı evde kreşler (family child care home) ve küçük kreş merkezlerinin sahipleri.

## Mevcut çözümler ve eksikleri
- Kreş yönetim yazılımları (ör. bir kreş yönetim platformu) — fiyat sayfası doğrulanmadı / veri yok — destek mutabakatını eyalete özgü kurallarla ayrıntılı yapmıyor; satıcının kendi blogu bu işi "ayrı araçlar arasında elle" yapılan iş olarak anlatıyor.
- Eyalet portalları / elektronik devam sistemleri (ör. WA DCYF Electronic Attendance System) — yalnızca eyalet tarafını gösteriyor, sağlayıcının beklenen ödeme hesabı ve fark analizi yok.
- Kâğıt devam takvimleri + tablo — hatalı, denetimde savunulması zor.

## Değerlendirme (2026-12-13)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `fintech`: 535 toplam, 34 ≥$2K gelir, oran %6.4 (orta-zayıf, `pipeline/logs/2026-12-13-trustmrr.md`). Acı iki blog yazısıyla anlatılıyor (biri satıcı blogu), doğrudan kullanıcı şikâyeti veri yok. |
| büyüme | 2 | Hedef kitle küçülüyor: evde kreş sayısı düşüyor (https://www.minneapolisfed.org/article/2026/what-is-behind-the-disappearance-of-home-day-cares; NC'de pandemi öncesine göre %22 düşüş — https://www.wfae.org/health/2025-08-30/number-of-licensed-child-care-homes-continues-to-decline-after-end-of-stabilization-grants); destek kabul eden sağlayıcı sayısı da azalıyor (https://www.clasp.org/wp-content/uploads/2026/08/CCDF-101-CLASP-2026.pdf). |
| rekabet | 3 | Kreş yönetim platformları fatura raporlarını "key inputs when you're reconciling subsidy and voucher activity" diye konumluyor (https://mybrightwheel.com/in-home-child-care/manually-reconciling-subsidy-and-vouchers-across-systems/) ama eyalete özgü beklenen ödeme/fark analizi sunmuyor. |
| farklılaşma | 3 | Beklenen ödeme − gelen ödeme fark analizi somut bir boşluk, fakat kurallar eyaletten eyalete değişiyor (WA, MO örnekleri); tek eyalet dışında genellemek zor. |
| dağıtım | 3 | Eyalet kreş dernekleri ve Facebook grupları üzerinden ulaşılabilir; hedef kitle yaşlı ve teknolojiye mesafeli (https://msmagazine.com/?p=416357) — veri yok düzeyinde somut kanal kanıtı. |
| yapılabilirlik | 3 | Genel hesap (onaylı saat × oran − veli payı vs. ödenen) 10 günde yapılır, ama işe yarar olması için en az bir eyaletin ödeme kurallarını doğru modellemek gerekir. |

**Ortalama:** 2.83 — **Karar:** kaldı
