---
slug: bahsis-havuzu-nitelikli-bahsis
found: 2026-12-15
category: fintech
source: auto
---
# Bahşiş havuzu dağıtımı ve 2026 "nitelikli bahşiş" W-2 kaydı

## Sorun
ABD'deki küçük restoran ve barlar bahşiş havuzunu her vardiya sonunda Excel'de dağıtıp bordroya elle aktarıyor. 2026'dan itibaren işveren W-2'de çalışan başına nakit bahşişi (Box 12, kod TP) ve Hazine bahşişli meslek kodunu (Box 14b, TTOC) da bildirmek zorunda. Yönetici/süpervizöre havuzdan giden pay ve zorunlu servis ücretleri "nitelikli bahşiş" sayılmadığı için bu ayrımı ayrıca tutmak gerekiyor. Hata, çalışana eksik ücret ödemesi ve ceza riski demek.

## Kanıtlar
- https://netchex.com/blog/tip-pool-calculation-spreadsheet-to-payroll/ — "the file becomes the system of record for a regulated wage calculation, and nobody treats it that way" / "That's often two full days of work per payroll"
- https://www.littler.com/news-analysis/asap/internal-revenue-service-publishes-final-rule-no-tax-tips-deduction — (arama özeti, doğrulanmadı) havuzdan yönetici/süpervizöre giden tutarlar nitelikli bahşiş değil; işveren W-2'de kod TP ve Box 14b'de TTOC bildirmeli; çalışanın bahşişi uygun meslek kodunda çalışırken alıp almadığını gösteren kayıt gerekiyor
- https://payroll.org/compliance/compliance-overview/hot-topics/one-big-beautiful-bill-act — (arama özeti, doğrulanmadı) TTOC olarak 000 girilirse nakit bahşişler nitelikli sayılmaz
- https://www.inquirer.com/business/small-business/tax-deduction-tipped-workers-gratuity-20260902.html — (arama özeti, doğrulanmadı) yeni W-2 kurallarına uymamak ceza getirebilir ve IRS'in bahşiş takibini daha yakından incelemesi bekleniyor
- 2026 W-2'lerin son teslim tarihi 1 Şubat 2027: https://taxnews.ey.com/news/2025-1745-irs-releases-draft-2026-forms-w-2-and-w-4-with-provisions-for-reporting-tips-and-overtime

## Hedef kullanıcı
1–3 şubeli bağımsız restoran, bar ve kafe sahipleri ile bunların bordrosunu yapan küçük muhasebe büroları. POS'ları bahşiş havuzunu desteklemiyor ya da bu özellik için büyük bir pakete geçmek istemiyorlar.

## Mevcut çözümler ve eksikleri
- Ücretsiz bahşiş havuzu hesaplayıcıları ve şablonları (POS ve vardiya planlama firmalarının sitelerinde) — her vardiyada elle veri girişi gerekiyor; çalışan bazında yıllık nitelikli/niteliksiz ayrımı ve TTOC kaydı tutmuyorlar
- Ödeme ağırlıklı bahşiş yönetimi yazılımları — https://capterra.com/p/217029/KickFin/ (Capterra'da $69/ay'dan başlıyor; resmi sitede teklif usulü, doğrulanmadı) — ücretli ve asıl işleri bahşiş ödemesi; vardiyada rol değiştiren çalışanlar için yıl sonu W-2 TP/TTOC özetine odaklanmıyorlar
- POS'ların kendi bahşiş modülleri — yalnızca o POS'u kullananlar için, çoğu zaman üst paket gerektiriyor
- Etsy'deki $3–13 arası Excel şablonları — mevzuat takibi ya da denetim izi yok
