---
slug: gec-odeme-yasal-faiz-talebi
found: 2026-12-15
category: fintech
source: auto
score: 3.83
priority: 1
---
# İngiltere'de geç ödenen faturalar için yasal faiz ve tazminat talebi

## Sorun
İngiltere'deki serbest çalışanlar ve mikro işletmeler geç ödenen B2B faturalarında yasal faiz (Merkez Bankası faizi + 8 puan) ile fatura başına £40/£70/£100 sabit tazminat talep edebiliyor. Ama hesaplamak, takip etmek ve kibar ama yasal dayanaklı bir talep mektubu yazmak zahmetli olduğu için çoğu bu hakkı kullanmıyor. Yeni Ticari Ödemeler Yasası tasarısı faizi zorunlu ve sözleşmeyle devre dışı bırakılamaz hale getiriyor, itirazlara da süre sınırı koyuyor.

## Kanıtlar
- https://www.ipse.co.uk/advice/late-payment-guide — "chasing missed or late payments is almost inevitable" / "many freelancers never do it, often for fear of damaging the client relationship" / tasarı "had its first reading in the House of Lords on 19 May 2026"
- https://www.gov.uk/government/news/time-to-pay-up-government-unveils-toughest-crackdown-on-late-payments-in-over-25-years — (arama özeti, doğrulanmadı) geç ödemelerin yıllık maliyeti ~£11 milyar; küçük işletme sahipleri yılda ~86 saati geç ödeme kovalamaya harcıyor
- https://www.smallbusinesscommissioner.gov.uk/interest-calculator-guidance-page/ — resmi faiz hesaplayıcısı var ama tek fatura için, takip ya da talep yazısı üretmiyor (arama özeti, doğrulanmadı)
- https://dev.to/landolio/uk-freelancers-you-are-probably-owed-money-right-now-and-do-not-know-it-4jlg — (arama özeti, doğrulanmadı) serbest çalışanların çoğu bu alacaktan habersiz

## Hedef kullanıcı
İngiltere'de B2B fatura kesen serbest çalışanlar (yazılımcı, tasarımcı, çevirmen, danışman) ve 1–10 kişilik ajanslar.

## Mevcut çözümler ve eksikleri
- Muhasebe/fatura yazılımlarının otomatik hatırlatmaları — https://www.xero.com/uk/guides/late-payment-law/ — hatırlatma gönderiyorlar ama yasal faiz ve tazminatı fatura bazında işletip kademeli talep yazısı üretmiyorlar (doğrulanmadı)
- Resmi hesaplayıcı ve London Freelance hesaplayıcısı (https://www.londonfreelance.org/interest.html) — tek seferlik hesap, birden çok fatura ve müşteri takibi yok
- Tahsilat ajansları ve avukatlar — yüzde/ücret karşılığı çalışıyorlar; müşteri ilişkisini koparma korkusu nedeniyle küçük tutarlarda tercih edilmiyorlar

## Değerlendirme (2026-12-15)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `fintech` (bkz. `pipeline/logs/2026-12-15-trustmrr.md`): 543 toplam, 33 ≥$2K gelir, oran %6.1 — orta sinyal. Sorun büyük (hükümet: ~£11 milyar/yıl, ~86 saat/yıl — https://www.gov.uk/government/news/time-to-pay-up-government-unveils-toughest-crackdown-on-late-payments-in-over-25-years, arama özeti) ama freelancer'ların çoğu müşteri ilişkisi korkusuyla hakkını kullanmıyor (https://www.ipse.co.uk/advice/late-payment-guide) → ödeme isteği belirsiz. |
| büyüme | 4 | Ticari Ödemeler tasarısı 19 Mayıs 2026'da Lordlar Kamarası'nda ilk okumada; faizi zorunlu kılacak ve faturaya itiraz için 30 günlük süre getirecek (https://www.ipse.co.uk/advice/late-payment-guide). Yasalaşması farkındalığı artırır. |
| rekabet | 3 | Ücretsiz tek-fatura hesaplayıcıları var: resmi OSBC (https://www.smallbusinesscommissioner.gov.uk/interest-calculator/), London Freelance (https://www.londonfreelance.org/interest.html), ContractorCalculator, bağımsız bir geliştiricinin ücretsiz hesaplayıcısı (https://dev.to/landolio/i-built-a-free-late-payment-interest-calculator-uk-law-most-freelancers-miss-5l6). Hiçbiri çok faturalı takip yapmıyor. |
| farklılaşma | 4 | Somut cevap: birden çok müşteri/faturayı tek defterde izleme, faiz değişim dönemlerine göre günlük işleyen faiz, fatura başına £40/£70/£100 tazminat, kademeli (nazik → resmi) talep yazısı üretimi. Mevcut araçlar tek hesap ya da tek paragraf veriyor (yukarıdaki dev.to sayfası: "a paste-ready paragraph for your chase email"). |
| dağıtım | 4 | Yüksek niyetli SEO ("late payment interest calculator") + IPSE gibi freelancer toplulukları; ücretsiz hesaplayıcı → kayıtlı takip modeli doğal huni. |
| yapılabilirlik | 5 | Tamamen istemci tarafı hesap + şablon; BoE taban faiz tablosu elle güncellenebilir; ücretli API ya da kişisel sağlık/finans verisi entegrasyonu yok. |

**Ortalama:** 3.83 — **Karar:** geçti

## MVP Kapsamı
### Çekirdek özellikler (3–5)
1. Kullanıcı müşteri adı, fatura no, tutar, fatura tarihi ve vade (varsayılan 30 gün) girerek fatura ekleyebilir; faturalar tarayıcıda kalıcı saklanır.
2. Her ödenmemiş fatura için bugüne kadar geçen gecikme günü, yasal faiz (ilgili dönemlerin BoE taban faizi + 8 puan, günlük basit faiz) ve tutar dilimine göre sabit tazminat (£40 / £70 / £100) otomatik hesaplanıp listede gösterilir.
3. Kullanıcı bir fatura için üç kademeden (dostça hatırlatma, resmi talep, son uyarı) birini seçip faiz ve tazminat dökümü + yasal dayanak içeren talep yazısını üretip kopyalayabilir.
4. Gösterge panosu müşteri bazında toplam gecikmiş anapara, birikmiş faiz ve tazminatı ile en uzun gecikmeyi gösterir; fatura "ödendi" işaretlenince faiz ödeme tarihinde durur.
5. Kullanıcı tüm faturaları ve hesapları CSV olarak dışa aktarabilir.
### Kapsam dışı
- Muhasebe yazılımı entegrasyonu, e-posta gönderimi, mahkeme/Money Claim başvurusu, İskoçya'ya özgü farklar, sözleşmeyle belirlenmiş özel faiz oranları, hukuki danışmanlık.
### Kabul kriterleri
- £1,500 tutarlı, vadesi 60 gün geçmiş bir fatura eklenince listede 60 gün, £70 tazminat ve sabit bir test oranıyla elle hesaplanan faize ±£0.01 eşit faiz görünür; sayfa yenilenince fatura kaybolmaz.
- £500 ve £12,000 tutarlı faturalarda tazminat sırasıyla £40 ve £100 gösterilir; vadesi gelmemiş faturada faiz £0.00'dır.
- Taban faizin değiştiği bir tarihi kapsayan gecikmede faiz, iki dönemin oranlarının gün ağırlıklı toplamına eşittir.
- "Resmi talep" kademesi seçilince üretilen metin fatura no, tutar, gecikme günü, faiz, tazminat ve toplamı içerir ve "Kopyala" düğmesi panoya yazar.
- Aynı müşteriye iki fatura eklenince panoda o müşterinin toplamları doğru toplanır; biri "ödendi" işaretlenince faizi artık artmaz (ertesi gün simülasyonunda değişmez).
- "CSV indir" her fatura için bir satır ve faiz/tazminat sütunlarını içeren bir dosya indirir.
