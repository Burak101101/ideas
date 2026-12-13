---
slug: ceviri-eslesme-indirimi-faturasi
found: 2026-12-13
category: productivity
source: auto
score: 3.17
---
# Serbest çevirmenlerin eşleşme indirimli fatura hesabı

## Sorun
Birden çok ajansla çalışan serbest çevirmenler her ajansın farklı "bulanık eşleşme" (fuzzy match) indirim tablosunu, CAT araçlarının farklı formatlardaki analiz raporlarına elle uygulayıp faturaya çeviriyor. Çoğu kişi Excel'de hesaplıyor ya da ajansın kendi hesapladığı tutarı kontrol edemeden kabul ediyor; hata veya fazla indirim doğrudan gelir kaybı.

## Kanıtlar
- https://www.proz.com/forum/general_technical_issues/355880-how_to_convert_statistics_analyses_into_an_invoice.html — CAT araçlarının faturaya hazır toplam üretmediği, "So I suppose Excel is your friend." (arama özeti; sayfa 403 — doğrulanmadı)
- https://www.proz.com/forum/money_matters/361382-free_tm_match_calculator_online.html — ücretsiz çevrimiçi eşleşme hesaplayıcısında kelime sayılarını elle girmek gerektiği ve eşleşme bantlarının değiştirilemediği şikâyeti (arama özeti; doğrulanmadı)
- https://www.proz.com/forum/money_matters/338794-do_you_give_reduced_rates_for_cat_tool_generated_fuzzy_matches.html — müşteriye göre değişen indirim tabloları ve ajansların kendi hesapladığı tutarı dayatması tartışması (arama özeti; doğrulanmadı)
- https://community.rws.com/product-groups/trados-portfolio/business-manager/w/wiki/4825/importing-analysis-data-from-cat-tools — ücretli bir iş yönetimi aracı çeşitli CAT analizlerini içe aktarıyor ama farklı araçların farklı eşleşme kodları yüzünden türleri her zaman doğru eşleyemediğini belgeliyor (arama özeti).
- Not: forum başlıkları 2009–2018 arasından; sorun güncelliği doğrulanmadı.

## Hedef kullanıcı
3+ ajansla çalışan, Trados/memoQ/Wordfast gibi CAT araçları kullanan serbest çevirmenler ve 2–5 kişilik çeviri büroları.

## Mevcut çözümler ve eksikleri
- Masaüstü çevirmen iş yönetimi yazılımları (ücretli, Windows'a bağlı) — fiyat sayfası doğrulanmadı — kurulumu ağır, CAT formatı eşleme sorunları belgelenmiş.
- Genel faturalama/zaman takip araçları — CAT analizi içe aktaramıyor.
- Ücretsiz çevrimiçi hesaplayıcılar — elle giriş, sabit bantlar, müşteri bazında şema yok.
- Fırsat: analiz dosyasını sürükle-bırak, müşteri bazında indirim şeması, ajansın hesabıyla karşılaştırma ve fatura satırı çıktısı veren web aracı.

## Değerlendirme (2026-12-13)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 2 | TrustMRR `productivity`: 4007 toplam, 268 ≥$2K gelir, oran %6.7 (orta-zayıf; çok kalabalık ve genel kategori, `pipeline/logs/2026-12-13-trustmrr.md`). Fikirdeki tüm kanıtlar 2009–2018 forum başlıkları ve hiçbiri doğrulanmadı; güncel şikâyet kanıtı veri yok. |
| büyüme | 2 | Genel çeviri pazarı büyüyor (2026 ≈ 65 milyar $, %8.4 YBBO — https://www.mordorintelligence.com/industry-reports/translation-services-market) ama hedef kitle olan serbest çevirmenler daralıyor: Aralık 2025 çalışması işin daha düşük ücretli post-editing'e kaydığını, yalnızca %57'nin serbest çalışmadan yeterli kazandığını söylüyor (https://research.dial.uclouvain.be/bitstreams/149e7a5a-6761-4c67-82e2-215b5fef51da/download). MT ile bulanık eşleşme indirim modeli de anlamını yitiriyor. |
| rekabet | 3 | Masaüstü çevirmen iş yönetimi yazılımları ve ücretsiz hesaplayıcılar var (fikir dosyasındaki kaynaklar); doymuş değil ama boş da değil. |
| farklılaşma | 4 | Çoklu CAT formatı içe aktarma + müşteri bazında indirim şeması + ajans hesabıyla karşılaştırma, mevcut ücretsiz hesaplayıcıların belgelenen eksiklerine somut cevap (https://community.rws.com/product-groups/trados-portfolio/business-manager/w/wiki/4825/importing-analysis-data-from-cat-tools). |
| dağıtım | 4 | Çevirmenler ProZ gibi büyük forumlarda toplanıyor; "fuzzy match calculator" türü aramalar SEO ile hedeflenebilir (https://www.proz.com/forum/money_matters/361382-free_tm_match_calculator_online.html). |
| yapılabilirlik | 4 | Tarayıcıda analiz dosyası (CSV/XML) ayrıştırma ve hesaplama; harici ücretli API yok. Risk: gerçek CAT rapor örneklerine erişim. |

**Ortalama:** 3.17 — **Karar:** kaldı
