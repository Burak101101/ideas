---
slug: canli-performans-setlist-bildirimi
found: 2026-12-04
category: entertainment
source: auto
score: 3.00
---
# Canlı konser setlistlerinin telif kuruluşlarına bildirilmemesi

## Sorun
Kendi şarkılarını sahnede çalan bağımsız müzisyenler, her konserin setlistini üye oldukları performans hakları kuruluşuna (PRO) kendileri girmek zorunda. Her kuruluşun ayrı portalı ve çeyreklik son tarihi var. Bu iş sıkıcı olduğu için atlanıyor, kaçırılan konserlerin telifi de kalıcı olarak kayboluyor: bildirilmeyen performansın parası başka eser sahiplerine dağıtılıyor ya da BMI gibi kuruluşlar geç bildirimi kabul etmiyor.

## Kanıtlar
- https://www.hypebot.com/vollou-is-using-bandsintown-data-to-help-artists-find-live-royalties.md (02.07.2026) — "Independent artists often leave live performance royalties unclaimed simply because reporting every setlist is tedious, especially after years of touring."
- https://www.musicbusinessworldwide.com/setlist-reporting-isnt-an-optional-extra-its-a-fundamental-part-of-the-live-music-economy (28.11.2025, İngiltere PRS Üye Konseyi başkanının görüş yazısı) — "too many setlists are simply not being submitted"; "There are still unclaimed royalties that we need to get to the songwriters who have earned them." PRS 2024'te canlı performans için 39.000'den fazla söz yazarına £68.5m ödemiş.
- https://routenote.com/blog/uk-songwriters-missing-millions-in-royalties-from-gigs/ (17.07.2025, Guardian haberine dayanıyor) — "missing millions in royalties"; PRS sitesinde parası toplanmış ama dağıtılmamış yaklaşık 106.000 performans var. Dağıtılamayan fon 2019'da £2.7 milyon.
- https://www.hypebot.com/hypebot/2025/08/how-to-report-setlists-to-pros-after-performing-live.html (07.08.2025) — Her PRO'nun ayrı süreci var. ABD'de yalnızca en çok hasılat yapan 300 turne otomatik ödeniyor, diğerleri setlisti kendisi girmeli. Küçük gruplar "often unrepresented."
- https://www.bmi.com/faq/category/bmi_live — BMI kaçırılan BMI Live performansları için düzeltme yapmıyor (arama özeti, sayfa açılmadı, doğrulanmadı). Örnek takvim satırı: 01.04–30.09.2026 performansları için son giriş tarihi 21.12.2026.

## Hedef kullanıcı
Yılda 20–150 konser veren, kendi bestelerini çalan bağımsız müzisyenler ve gruplar. Ayrıca birden çok sanatçının işini yürüten küçük menajerlik ve booking ofisleri. ABD (ASCAP/BMI/SESAC) ve İngiltere (PRS) öncelikli.

## Mevcut çözümler ve eksikleri
- PRO portalları (BMI Live, ASCAP OnStage, PRS "My setlists") — ücretsiz ama her biri ayrı. Konser takvimi, şarkı listesi ve son tarih hatırlatması birleşik değil. BMI'da yayıncı, yazar adına setlist giremiyor (https://bmi.com/faq/entry/can_publishers_submit_setlists_on_behalf_of_their_writers).
- Yayın yönetimi (admin publisher) hizmetleri — ör. https://www.songtrust.com/pricing: kişi başı $100 tek seferlik ücret ve performans telifinin %15'i. Fiyat sayfası setlist girişinin dahil olup olmadığını söylemiyor; Hypebot'a göre yalnızca bazı ülkeler için iletiyorlar.
- Kalabalık kaynaklı setlist ve konser verisini doldurup gönderen araçlar (https://muzooka.com/artist/live-performance-royalties; Hypebot'ta anlatılan, Temmuz 2026'da hâlâ testte olan bir yönetim platformu özelliği). Fiyatları sayfada yok. Daha çok büyük turnelere ya da yayıncı müşterilerine yönelik görünüyor.
- Tablo ve takvim — konser başına elle giriş, son tarih takibi yok.

## Kullanıcı notu

## Değerlendirme (2026-12-04)
| Kriter | Puan | Gerekçe + kaynak |
|---|---|---|
| talep | 3 | TrustMRR `entertainment`: 676 startup, 62'si ≥$2K gelir, oran %9.2 (orta sinyal, `pipeline/logs/2026-12-04-trustmrr.md`). Sorun gerçek ve büyük: PRS 2024'te canlı performans için £68.5m ödemiş, ~106.000 dağıtılmamış performans var (musicbusinessworldwide.com, routenote.com). Ama bildirimin ödemeyi artırmayacağı da not ediliyor (https://www.hypebot.com/how-to-report-setlists-to-pros-after-performing-live.md); kullanıcının ödeme isteği kanıtı yok. |
| büyüme | 3 | Alan sabit, otomasyon yönünde hareket var: Nisan 2026'da çoklu PRO setlist otomasyonu yapan bir tur aracı NIVA ile ortaklık duyurdu (https://www.pulse.bot/entertainment/news/tour-tech-teams-up-with-niva-on-all-things-pro-7bba4c67-3819-4876-a009-744bf22e88a7/), Temmuz 2026'da Bandsintown verisiyle setlist yeniden kurma testi (hypebot.com). Pazar büyüklüğünde belirgin büyüme verisi yok. |
| rekabet | 2 | ASCAP/BMI/SESAC'a otomatik setlist bildirimi yapan bir araç zaten var (pulse.bot haberi); ücretsiz konser sonrası tek tık gönderim (https://muzooka.com/artist/live-performance-royalties); PRS el yazısı setlist fotoğrafını yapay zekâyla metne çeviriyor ve mobil gönderim sunuyor (https://prsformusic.com/creators/memberresources/gigsandclubs/Pages/gigsandclubs.aspx); APRA AMCOS uygulaması da konser sonrası bildirim sağlıyor (https://www.apraamcos.com.au/about-us/news-and-events/get-paid-performance-reports). |
| farklılaşma | 2 | Bizim yapabileceğimiz birleşik takvim + son tarih hatırlatması. PRO'ların açık gönderim API'si olmadığından (kanıt yok) gerçek gönderimi otomatikleştiremeyiz; rakipler ise doğrudan gönderim yapıyor. Hatırlatıcı + tablo cevabı, rakiplerin otomasyonuna karşı zayıf. |
| dağıtım | 3 | Bağımsız müzisyen toplulukları ve "setlist royalties" SEO'su ulaşılabilir; CD Baby gibi içerik siteleri konuyu düzenli işliyor (https://diymusician.cdbaby.com/music-rights/missing-live-performance-royalties/). Ancak hedef kitle düşük bütçeli, ücretsiz alternatiflere alışkın. |
| yapılabilirlik | 5 | Konser takvimi, şarkı kütüphanesi, PRO başına son tarih kuralları ve bildirim durumu takibi tamamen yerel/CRUD; harici ücretli API gerekmez, 10 günde yapılabilir. |

**Ortalama:** 3.00 — **Karar:** kaldı
