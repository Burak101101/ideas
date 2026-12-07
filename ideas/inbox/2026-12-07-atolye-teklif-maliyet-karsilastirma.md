---
slug: atolye-teklif-maliyet-karsilastirma
found: 2026-12-07
category: productivity
source: auto
---
# Küçük talaşlı imalat atölyesi teklif hesaplama ve teklif-gerçekleşen karşılaştırması

## Sorun
Küçük CNC/talaşlı imalat ve sac işleme atölyeleri teklifleri tablo ya da tahminle hazırlıyor; tek teklif saatler sürüyor, kazanılmayan tekliflere giden zaman boşa gidiyor ve biten işlerin gerçek saat/malzeme maliyeti teklifle karşılaştırılmadığı için hangi tekliflerin zarar ettiği görülmüyor.

## Kanıtlar
- https://www.cnccookbook.com/job-quote-cost-estimation-survey-results — 100 katılımcılı anket: "The number one player by a wide margin is spreadsheets." / "Some of the software out there for Job Quoting is thousands of dollars." / "Shops are clearly saying it's not worth that much to them." (sayfadan doğrulandı; anket ~2018)
- https://www.practicalmachinist.com/forum/threads/need-advice-on-quoting.336113/ — bir tahminci: "just take an educated guess... making money on some, losing on others" (arama özetinden; 403, doğrulanmadı)
- https://mmsonline.com/columns/managing-quotes — yüksek teklif dönüşüm oranının düşük teklif vermenin sonucu olabileceği, biten işlerin hangilerinin gerçekten para kazandırdığını görmek için maliyet analizi önerisi (arama özetinden; 403, doğrulanmadı)
- https://www.thefabricator.com/article/shopmanagement/it-s-time-to-accelerate-the-quoting-process — küçük atölyelerin tahmine dayalı teklifinin hâlâ olağan olduğu; küçük atölyelerin kalem kâğıt ya da basit tablo kullandığı ve sürecin "very time-consuming and inconsistent" olduğu (arama özetinden; 403, doğrulanmadı)

Ödeme isteği işareti: ücretli teklif yazılımları mevcut ve pazarlanıyor; teklif başına 2–8 saat harcandığı sağlayıcı vaka çalışmalarında geçiyor (https://www.amfg.ai/case-studies/bensonscnc-slash-time-to-quote-by-83-with-amfg; sağlayıcı iddiası, doğrulanmadı).

## Hedef kullanıcı
1–20 çalışanlı talaşlı imalat, sac/kaynak ve lazer kesim atölyelerinin sahipleri/tahmincileri; ERP'si olmayan, teklifi Excel'de yapan işletmeler.

## Mevcut çözümler ve eksikleri
- Kurumsal teklif/tahmin platformları (CAD analizi ile) — https://paperlessparts.com/processes/cnc-machining (fiyat teklif usulü; veri yok) — küçük atölye için pahalı ve ağır (cnccookbook.com anketi).
- Atölye ERP/MRP sistemleri — teklif modülü var ama tam üretim sistemi kurulumu gerektiriyor (veri yok).
- Ücretsiz tablo şablonları (ör. https://paperlessparts.com/blog/where-can-i-find-the-best-spreadsheet-template-for-quoting-parts) — operasyon satırlı hesap yapıyor ama teklif geçmişi, kazanma/kaybetme oranı ve iş bitince gerçek saatle karşılaştırma yok.

Farklılaşma fikri: atölyenin kendi makine saat ücretleri/malzeme fiyatlarıyla operasyon bazlı teklif + iş bitince gerçek saat girişi → "bu tür işlerde %X eksik teklif veriyorsun" geri bildirimi; CAD analizi yok, düşük aylık ücret.
