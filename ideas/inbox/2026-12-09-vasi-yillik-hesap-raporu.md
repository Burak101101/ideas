---
slug: vasi-yillik-hesap-raporu
found: 2026-12-09
category: legal
source: auto
---
# Aile vasilerinin mahkemeye yıllık hesap raporu

## Sorun
ABD'de yaşlı ya da kısıtlı bir yakınına mahkemece vasi/kayyum atanan aile üyeleri, her yıl mahkemenin kendi formatında (çizelgeler, açılış/kapanış bakiyeleri, gelir-gider, destekleyici belgeler) hesap raporu vermek zorunda. Bunu banka dökümleri ve fişlerden elle hazırlıyorlar; eksik çizelge ve belge nedeniyle raporlar denetimde geri dönüyor, geç kalınca para cezası, ihtar ve görevden alma riski doğuyor.

## Kanıtlar
- https://www.lakecountyclerkfl.gov/departments/inspector-general/guardianship-audits/ — Florida ilçe katipliği yaygın hataları listeliyor: "Failing to list the opening bank account balances as of the date of letters of guardianship." / "Forgetting schedule E is the most common." (sayfa doğrulandı)
- https://www.utcourts.gov/en/self-help/case-categories/gc/reports.html — Yıllık hesap "Within 60 days after each anniversary of the appointment"; rapor "must list assets, income, investments, expenses and other disbursements"; bilerek rapor vermeyene "The court can impose a $5,000 penalty" (sayfa doğrulandı)
- https://www.mass.gov/info-details/the-hcpfc-registers-office-did-not-schedule-show-cause-hearings-or-assign-guardians-ad-litem-when-conservators-did-not-submit-accounts-within-required-timeframes — Massachusetts denetimi: örneklemdeki 40 kayyumdan 19'u ilk hesabını 15 ay içinde vermemiş (arama özeti; sayfa 403, doğrulanmadı)
- https://www.etsy.com/listing/4608577847/guardian-conservator-annual-accounting — aile vasilerine yönelik ücretli yıllık hesap tablosu şablonları satılıyor (arama özeti; sayfa 403, doğrulanmadı)

Ödeme isteği işareti: ücretli şablonlar ve vaka başına ücretli yazılımlar var (aşağıda); hata/gecikmenin bedeli ceza ve mahkeme süreci.

## Hedef kullanıcı
Tek bir yakını (ebeveyn, engelli çocuk/kardeş) için atanmış, muhasebe bilgisi olmayan ABD'li aile vasi/kayyumları; ikincil olarak onlara yardım eden küçük yaşlılar hukuku büroları.

## Mevcut çözümler ve eksikleri
- Vasilik vaka yönetimi yazılımı (profesyonel vasiler + aileler) — https://guardianpad.com/ — vaka başına $10/ay (1–49 vaka) — genel kâr/zarar ve bilanço raporu; eyalet/ilçe mahkemesinin kendi çizelge formatına (ör. Florida A–E çizelgeleri) birebir çıktı ve "eksik belge" kontrolü belirtilmemiş (sayfa doğrulandı).
- Profesyonel kayyum/fiduciary platformları ve eyalete özel mahkeme muhasebe yazılımları (ör. yalnızca Kaliforniya için olanlar — https://accountingca.com/) — profesyonellere ve tek eyalete yönelik.
- Genel muhasebe programları ve Etsy tablo şablonları — mahkeme formuna uyarlama ve destekleyici belge eşleştirme kullanıcıya kalıyor.
- Bazı eyaletlerin e-dosyalama portalları (ör. Minnesota) — yalnızca dosyalama; hazırlığa yardım etmiyor (arama özeti).

Çözüm fikri (kendi tasarımımız): banka dökümü CSV içe aktarma → harcamaları mahkeme kategorilerine eşleme → her işlem için fiş/belge yükleme ve eksik belge listesi → seçilen eyaletin çizelge yapısına göre rapor taslağı + açılış/kapanış bakiyesi tutarlılık kontrolü → atama yıldönümüne göre son tarih hatırlatma.
