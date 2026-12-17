---
slug: sigorta-amortisman-payi-takibi
found: 2026-12-17
category: fintech
source: auto
score: 3.67
priority: 1
---
# Hasar sonrası geri alınabilir amortisman payının süresini kaçırmak

## Sorun
ABD'de yangın, fırtına ya da sel sonrası konut sigortası tazminatı alan ev sahiplerine önce "fiili nakit değer" ödeniyor; amortisman olarak kesilen kısım (holdback) ancak onarım/yeniden alım belgelenince ve poliçedeki süre (çoğu zaman 180 gün ya da 1 yıl) içinde talep edilirse geri ödeniyor. Ödemeleri, kalan bakiyeyi, harcama belgelerini ve son tarihleri takip edemeyen sahipler bu parayı kaybediyor.

## Kanıtlar
- https://uphelp.org/ask-an-expert/question/claim-extensions-for-recoverable-depreciation/ — Iowa'lı bir ev sahibi: "can be recovered ... within 180 days from last Actual Cash Value payment." / "The time frame for recoverable depreciation did expire." Uzman yanıtı: "The insurance companies have the authority to extend those deadlines."
- https://uphelp.org/ask-an-expert/tag/depreciation/ — Marshall yangınında evini kaybeden bir sahip: "The insurance company paid out the limit on our structure minus depreciation." (Getting Depreciation Back)
- https://www.insurancejournal.com/blogs/academy-journal/2022/05/09/666951.htm — Güney Carolina'da şirketin 180 günden sonra bildirilen hasarda yenileme bedelini reddetmesi; yazar poliçede böyle bir şart olmadığını savunuyor (arama özeti, doğrulanmadı).
- https://uphelp.org/claim-guidance-publications/construction-expense-tracking-spreadsheet/ — kâr amacı gütmeyen kuruluş, ödemeleri, kapsam kalemlerini ve kalan limiti izlemek için ev sahiplerine ücretsiz tablo dağıtıyor; rehberi "what has been paid ... and what is still owed" izlenmesini öneriyor (arama özeti).

## Hedef kullanıcı
Büyük bir konut hasarı (yangın, kasırga, dolu, sel) sonrası tazminat süreci yürüten ABD'li ev sahipleri; ikincil olarak az sayıda dosyayla çalışan bağımsız kamu eksperleri (public adjuster).

## Mevcut çözümler ve eksikleri
- Kamu eksperleri — tazminatın %10–20'si ve üzeri ücret (eyalet tavanları: Teksas %10; NAIC model önerisi felaket hasarında %10, diğerlerinde %15 — https://www.tigeradjusters.com/blog/how-much-do-public-adjusters-charge ve https://content.naic.org/sites/default/files/call_materials/Meeting%20Materials.pdf, arama özeti). Pahalı; küçük ve orta hasarlarda ekonomik değil.
- Ev eşyası envanter uygulamaları — ücretsiz + uygulama içi satın alma (https://apps.apple.com/app/id6785073846) — envanter odaklı; ödeme, holdback ve süre takibi yok.
- Eksper/sigorta şirketi araçları (ör. bir içerik hasar yazılımının ödeme takibi, https://verisk.com/products/xactcontents) — sigortacıya yönelik, ev sahibine açık değil.
- Müteahhit/satış temsilcisi uygulamaları (https://apps.apple.com/om/app/roof-tracker/id1626674643) — çatı müteahhidi için alacak takibi; ev sahibi tarafı yok.
- Ücretsiz tablo şablonu (United Policyholders) — son tarih hatırlatması ve belge eşleştirmesi yok.
- Eksik: poliçedeki süreleri, alınan çekleri, amortisman payını ve onarım faturalarını kalem bazında eşleştirip "şu tarihe kadar şu belgelerle şu tutarı talep et" diyen ev sahibi tarafı araç.

## Değerlendirme (2026-12-17)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `fintech`: 544 toplam, 34 ≥$2K gelir, oran %6.3 (orta sinyal; `pipeline/logs/2026-12-17-trustmrr.md`). Gerçek ev sahiplerinin süre kaçırma vakaları (https://uphelp.org/ask-an-expert/question/claim-extensions-for-recoverable-depreciation/) ve amortisman/yaşam gideri süre takibini hasar başına $99'a satan ücretli bir hizmetin varlığı (https://www.insuranceopedia.com/insurance-claim-help?state=CO, arama özeti, doğrulanmadı) ödeme isteğine işaret ediyor. |
| büyüme | 4 | 2025'te ABD'de 23 milyar dolarlık iklim felaketi, ~$115 milyar (kayıtlardaki 3. en yüksek) ve konut hasar şiddeti tüm zamanların en yükseği (https://www.insurancebusinessmag.com/us/news/catastrophe/2025-was-costliest-year-on-record-for-home-insurance-severity--lexisnexis-583384.aspx). |
| rekabet | 4 | Web aramasında (2026-12-17) ev sahibi tarafında amortisman payı süresini takip eden özel bir uygulama bulunamadı; sigorta şirketi uygulamaları yalnızca hasar durumunu gösteriyor (https://www.usaa.com/support/insurance/claims/homeowners/faq/); alternatifler pahalı kamu eksperleri ya da ücretsiz tablo (https://uphelp.org/claim-guidance-publications/construction-expense-tracking-spreadsheet/). |
| farklılaşma | 4 | Ödemeleri, holdback bakiyesini ve onarım faturalarını kalem bazında eşleştirip son tarihe göre "talep edilecek tutar + eksik belge" listesi üretmek tablonun ve envanter uygulamalarının vermediği somut bir cevap. |
| dağıtım | 3 | "Recoverable depreciation" konusu büyük kişisel finans sitelerinde sürekli işleniyor (https://www.bankrate.com/insurance/homeowners-insurance/recoverable-depreciation, https://www.policygenius.com/homeowners-insurance/recoverable-depreciation/) → SEO yolu var; felaket sonrası topluluk grupları ve kâr amacı gütmeyen kuruluşlar ikinci kanal. Kullanım dönemsel/tek seferlik, arama hacmi verisi yok. |
| yapılabilirlik | 4 | Saf CRUD + tarih hesabı + CSV/PDF dışa aktarma; harici ücretli API gerektirmiyor, tek kişi + ajanla ~10 günde yapılabilir. |

**Ortalama:** 3.67 — **Karar:** geçti

## MVP Kapsamı
### Çekirdek özellikler (3–5)
1. Kullanıcı bir hasar dosyası (hasar tarihi, poliçe türü, amortisman talep süresi: 180 gün / 1 yıl / özel gün sayısı, sürenin başladığı olay: hasar tarihi ya da son ACV ödemesi) oluşturup düzenleyebilir; uygulama son talep tarihini ve kalan gün sayısını gösterir.
2. Kullanıcı sigortacının kapsam kalemlerini (kalem adı, kategori: yapı/eşya, yenileme bedeli RCV, kesilen amortisman) ve alınan ödemeleri (tarih, tutar, ilgili kalemler) girebilir; uygulama kalem ve dosya bazında ödenen, bekleyen amortisman payı (holdback) ve kalan bakiyeyi hesaplar.
3. Kullanıcı onarım/yeniden alım faturalarını (tarih, tutar, açıklama, isteğe bağlı dosya eki) girip bir ya da daha fazla kapsam kalemine eşleştirebilir; uygulama her kalem için "geri alınabilir tutar" = min(harcanan − ödenen ACV, kesilen amortisman) hesaplar ve faturası olmayan kalemleri "belge eksik" olarak işaretler.
4. Kullanıcı son tarihe 30 gün kala ya da daha az kaldığında dosya listesinde ve dosya sayfasında uyarı görür; uyarı talep edilebilir toplam tutarı ve belgesi eksik kalem sayısını içerir.
5. Kullanıcı sigortacıya gönderilmek üzere talep özetini (kalem, RCV, ödenen ACV, harcanan, talep edilen amortisman, eşleşen fatura listesi) CSV olarak indirebilir ve yazdırılabilir sayfa olarak açabilir.

### Kapsam dışı
- Sigorta şirketi sistemlerine bağlantı, otomatik talep gönderimi
- OCR ile fatura/çek okuma
- Ev eşyası envanteri, fotoğraf kataloğu
- E-posta/SMS bildirimleri, çok kullanıcılı paylaşım, ödeme
- Hukuki/sigorta danışmanlığı; poliçe yorumlama

### Kabul kriterleri
- Hasar tarihi 2026-07-01, süre 180 gün, başlangıç "son ACV ödemesi" seçilmiş dosyaya 2026-08-15 tarihli bir ödeme eklenince son talep tarihi 2027-02-11 olarak gösterilir; sayfa yenilendiğinde dosya korunur ve düzenlenip silinebilir.
- RCV $20.000, amortisman $5.000 olan "Çatı" kalemine $15.000 ödeme eşlenince kalemde ödenen $15.000, bekleyen amortisman $5.000 görünür; dosya toplamları aynı değerleri gösterir.
- "Çatı" kalemine $18.000'lık fatura eşlenince geri alınabilir tutar $3.000 olur; $21.000'a güncellenince $5.000'da sınırlanır; faturası olmayan ikinci bir kalem "belge eksik" etiketi taşır.
- Son tarihi bugünden 20 gün sonra olan dosya, listede uyarı rozetiyle ve talep edilebilir toplamla görünür; son tarihi 60 gün sonra olan dosyada uyarı yoktur.
- "Talep özeti" ile indirilen CSV'de kalem sayısı ekrandaki kalem sayısıyla aynıdır ve talep edilen amortisman toplamı ekrandaki toplamla eşleşir; yazdırılabilir sayfa aynı tabloyu gösterir.
