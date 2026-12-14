---
slug: alt-yuklenici-haciz-feragat-takibi
found: 2026-12-14
category: real-estate
source: auto
score: 2.83
---
# Alt yüklenici haciz feragatnamesi (lien waiver) takibi

## Sorun
ABD'de küçük genel yükleniciler her aylık hakediş döneminde her alt yükleniciden ve alt-alt tedarikçiden doğru türde (koşullu/koşulsuz, ara/nihai) haciz feragatnamesi toplamak zorunda; bu takip tablolarda ve telefon/e-posta kovalamacasıyla yapılıyor. Tek bir alt yüklenici geç kalınca tüm hakediş paketi bekliyor; eksik ya da yanlış türde belgeyle ödeme yapılırsa projede haciz riski kalıyor.

## Kanıtlar
- https://getbuilt.com/blog/lien-waiver-retrieval/ — "chasing subs by phone and email" / "tracking status in a spreadsheet that goes stale by the afternoon" / "When one sub goes quiet, the whole billing package waits on that single line."
- https://invoicedataextraction.com/blog/subcontractor-lien-waiver-tracker-gc-ap — "A first-tier waiver does not clear exposure from lower-tier suppliers, sub-subs, or rental vendors with lien rights." Eksik zincirle ödeme yapmayı "the most expensive mistake the tracker is designed to prevent" diye niteliyor.
- https://www.levelset.com/tools/lien-waiver-tracking-spreadsheet/ — feragatname takibi için tablo kullanımının "incredibly common" olduğu söyleniyor (arama özeti; sayfa 403 — doğrulanmadı).

Ödeme isteği işareti: bu iş için ücretli ürünler var (inşaat ödeme/feragat yazılımları, kurumsal proje ödeme platformları) ve yanlış ödeme doğrudan para kaybı.

## Hedef kullanıcı
ABD'de aynı anda 2–10 proje yürüten, ayda onlarca feragatname toplayan küçük genel yükleniciler ve onların muhasebe/ön muhasebe sorumlusu.

## Mevcut çözümler ve eksikleri
- Kurumsal inşaat ödeme platformları (ör. büyük GC'lere yönelik proje ödeme yönetimi sistemleri) — fiyat herkese açık değil / veri yok — tüm tedarik zincirinin platforma katılmasını bekliyor, küçük GC için ağır.
- İnşaat kredi/ödeme yazılımları içindeki feragat modülleri — veri yok — çoğunlukla kredi veren/büyük proje odaklı.
- Ücretsiz tablo şablonları — hatırlatma yok, belge türü (koşullu/koşulsuz) ve önceki dönemin koşulsuz feragatnamesiyle çapraz kontrol elle; alt-alt tedarikçi zinciri görünmüyor.

## Değerlendirme (2026-12-14)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR real-estate: 205 toplam, 16 ≥$2K gelir, oran %7.8 (orta-zayıf; pipeline/logs/2026-12-14-trustmrr.md). Fikir dosyasındaki kanıtlar ödenmemiş/yanlış ödeme riskini gösteriyor (getbuilt.com, invoicedataextraction.com) ama ikisi de satıcı içeriği. |
| büyüme | 3 | veri yok — alanın büyüdüğüne dair bağımsız rapor bulunamadı; 2026 tarihli 'en iyi 10 feragat yazılımı' listesi (https://myquoteiq.com/top-10-best-lien-waiver-software-for-general-contractors-in-2026/) kategoride hareket olduğunu gösteriyor. |
| rekabet | 2 | Küçük GC'ye yönelik hazır feragat araçları var: biri $99/ay (https://www.capterra.com/p/10045597/liendone/), biri $49'dan başlıyor (https://www.capterra.com/p/10044019/Waivr/); ayrıca ücretsiz tablo şablonu (levelset.com) ve kurumsal platformlar (https://getbuilt.com/products/lien-waiver-management-payments/pricing). Kalabalık. |
| farklılaşma | 2 | Önerilen tür kontrolü/zincir takibi rakiplerin temel özelliği; https://myquoteiq.com/top-10-best-lien-waiver-software-for-general-contractors-in-2026/ adanmış araçları zaten bu iş için konumluyor. Somut bir boşluk yok. |
| dağıtım | 3 | 'lien waiver tracker/template' araması SEO fırsatı sunuyor ama aynı aramaları köklü satıcılar dolduruyor (levelset.com şablon sayfası); GC toplulukları dağınık. |
| yapılabilirlik | 4 | Proje/alt yüklenici/dönem tablosu + belge türü kuralları + hatırlatma; ücretli harici API gerektirmez. Eyalete özgü form metinleri kapsam dışı bırakılırsa ~10 günde yapılabilir. |

**Ortalama:** 2.83 — **Karar:** kaldı
