---
slug: fizyoterapi-ilerleme-raporu-takibi
found: 2026-12-15
category: health-fitness
source: auto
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
