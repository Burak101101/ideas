---
slug: fizyoterapi-ilerleme-raporu-takibi
found: 2026-12-15
category: health-fitness
source: auto
score: 2.50
---
# Fizik tedavi kliniğinde Medicare ilerleme raporu ve plan yenileme takibi

## Sorun
Küçük ABD ayakta fizik tedavi kliniklerinde her Medicare hastası için en az her 10 tedavi gününde bir ilerleme raporu yazılmalı. Bakım planı da en geç 90 günde yeniden onaylatılmalı. İki saat birbirinden bağımsız işliyor. Bir rapor kaçırılırsa sigorta son rapordan sonraki 10 seansın tamamını reddedebiliyor. Terapistler bu sayaçları EHR uyarıları ya da tablolarla elle izliyor.

## Kanıtlar
- https://www.cms.gov/transmittals/downloads/R88BP.pdf — (arama özeti, doğrulanmadı) ilerleme raporu "at least once every 10 treatment days"; bakım planı yenileme "at least every 90 days"
- https://aapc.com/codes/coding-newsletters/my-physical-medicine-rehab-coding-alert/reader-questions-give-re-cert-periods-an-efficient-edge-41179-article — (arama özeti; sayfa giriş istiyor, doğrulanmadı) son ilerleme raporundan sonra seans aşılırsa sigorta son rapora dönüp 10 seansın tamamını reddedebilir; plan yenileme tarihleri ilerleme raporu tarihini etkilemiyor
- https://www.nethealth.com/blog/medicare-progress-notes-essential-guide-pt-ot-success/ — "Failure to document this accurately may result in delays or denials of payment." / "Medicare contractors can trigger audits if they notice a pattern of non-compliance with documentation."

## Hedef kullanıcı
1–5 terapistli bağımsız fizik tedavi, ergoterapi ve konuşma terapisi klinikleri; özellikle hafif bir EHR kullanan ya da faturalamayı dışarıdan alan klinikler.

## Mevcut çözümler ve eksikleri
- Rehabilitasyon odaklı tam EHR/faturalama paketleri — fiyatlar genelde teklif usulü (veri yok) — pahalı ve geçişi zor; küçük klinikler için yalnızca uyarı katmanı yok
- Genel EHR'lerin hatırlatıcıları — ilerleme raporu ile plan yenileme sayaçlarını ayrı ayrı göstermiyorlar; çok terapistli takvimde toplu "bu hafta raporu düşecek hastalar" listesi vermiyorlar (doğrulanmadı)
- Excel / kâğıt takip — seans sayısı elle güncelleniyor, tatil ve iptallerde kayıyor
- Not: ürün PHI'ye dokunacağı için HIPAA gerektiriyor. MVP yalnızca hasta kodu, tarih ve seans sayısıyla (kimlik bilgisi olmadan) çalışabilir.

## Değerlendirme (2026-12-15)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `health-fitness` (bkz. `pipeline/logs/2026-12-15-trustmrr.md`): 853 toplam, 70 ≥$2K gelir, oran %8.2 — orta sinyal. Ret riski gerçek (OIG: PT taleplerinin %43'ü uygun bulunmadı — https://aapc.com/codes/scc_articles/article_pdf/44/compliance-oig-43-percent-of-physical-therapy-claims-didnt-pass-muster-148370, arama özeti), ama kanıtların çoğu satıcı blogu. |
| büyüme | 2 | Kural yeni değil ve değişmiyor (10 tedavi günü / 90 gün; https://www.cms.gov/transmittals/downloads/R88BP.pdf); alanı büyüten bir tetikleyici bulunamadı. |
| rekabet | 2 | Rehab EHR'leri bu uyarıyı zaten sunuyor: WebPT (https://www.webpt.com/blog/how-to-write-physical-therapy-progress-notes-and-discharge-summaries), SPRY (https://www.sprypt.com/blog/medicare-progress-note-requirements), Net Health, EmpowerEMR. |
| farklılaşma | 2 | Ayrı uyarı katmanı, EHR'deki seans verisinin ikinci kez girilmesini gerektiriyor; ayrıca "10 tedavi günü veya 30 takvim günü, hangisi kısaysa" kuralı EHR'lerce de işleniyor. |
| dağıtım | 3 | PT toplulukları ve SEO mümkün, ama klinikler EHR satıcısından aldıkları özelliği ayrı araçla almaya isteksiz (veri yok). |
| yapılabilirlik | 3 | Sayaç mantığı basit; ancak PHI/HIPAA riski kimliksiz modda bile ürünü sınırlar. |

**Ortalama:** 2.50 — **Karar:** kaldı
