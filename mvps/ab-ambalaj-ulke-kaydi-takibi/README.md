# Packaging Register Tracker — AB ambalaj (EPR) ülke kaydı takibi

Fikir: `ideas/in-progress/2026-12-01-ab-ambalaj-ulke-kaydi-takibi.md`

Birden çok AB ülkesine doğrudan tüketiciye satan küçük e-ticaret dükkânları için tek sayfalık araç. Her ülkenin ambalaj kaydı/beyan kuralını kaynak linkiyle gösterir, sipariş CSV'sinden ülke × malzeme ambalaj ağırlığını hesaplar, kayıt numaralarını ve yaklaşan beyan tarihlerini tek yerde tutar. Arayüz İngilizce (hedef kitle AB geneli).

## Ne yapıyor
1. **Where you sell:** Almanya, Fransa, İspanya, İtalya seçilir. Her ülke kartında kayıt kurumu (link), beyan sıklığı + ilgili kaynak, yetkili temsilci durumu (gerekli / isteğe bağlı / belirsiz) ve kaynak listesi. İtalya'da birden çok beyan sıklığı var (yıllık/üç aylık/aylık, önceki yılın katkı tutarına göre); kullanıcı kendi sıklığını seçer.
2. **Products:** ürün adı, isteğe bağlı SKU, birim başına kâğıt/plastik/cam/metal gramı. Düzenleme/silme (siparişlerde kullanılıyorsa uyarıyla).
3. **Orders CSV:** mağaza/pazaryeri sipariş dışa aktarımı. Gerekli: teslimat ülkesi (AB ISO kodu, `EL`, ya da İngilizce/yerel ad) ve ürün (ad ya da SKU, büyük/küçük harf duyarsız). İsteğe bağlı: miktar, sipariş numarası, sipariş tarihi. Sütunlar başlıklarından puanlanarak seçilir (`Shipping Country` > `Billing Country`, `Lineitem name` > `Name`, `Discount Code` miktar sayılmaz); yüklemeden sonra **Columns used** panelinden her rol için başka sütun seçilebilir. Satır kalemli dışa aktarımlarda aynı siparişin ek satırları ülke/tarihi ilk satırdan alır. AB dışı ülkeler sayılmaz ve ayrı özetlenir. Ayraç `,` `;` sekme, tırnaklı alan, BOM desteklenir. Hatalı satırlar dosyadaki satır numarasıyla bildirilir. Yeni yükleme öncekinin yerine geçer. Dosyada okunabilir tarih (`2026-11-03…`, `2026/11/03`, `03.11.2026`) varsa tarih aralığı gösterilir ve **Reporting period** (yıl / çeyrek) ile tablo daraltılır. Tablo ülke × malzeme gram + toplam; listede seçili olmayan ülkeler "not in your list" ile işaretlenir. **Download CSV** aynı gram değerlerini + kg sütunlarını indirir. Ağırlıklar miligram tam sayısıyla toplanır (kayan nokta hatası yok).
4. **Registrations:** seçili her ülke için kayıt numarası, kayıt tarihi, temsilci adı. Numara yoksa **missing** rozeti.
5. **Deadlines:** seçili ülkelerin beyan tarihleri, bugünden 12 ay ileriye, tarihe göre sıralı; kalan gün, dönem, kaynak linki. Kayıt tarihinden önce biten dönemler listelenmez.

Tüm veriler `localStorage`'da (`packaging-epr-tracker:v1`); sunucuya hiçbir şey gitmez.

## Ülke kuralları
`data/countries.json` elle derlendi (doğrulama tarihi 2026-12-03). Her alan bir kaynağa bağlı; doğrulanamayan noktalar metinde açıkça yazıyor:
- İtalya eşikleri (€2.000 / €31.000) 2020 için yayımlanmış CONAI genelgesinden; 2026 için doğrulanmadı.
- FR/IT temsilci zorunluluğu "belirsiz": AB 2025/40 md. 45(3) 12.08.2026'dan itibaren istiyor, ancak askıya alınması için Komisyon önerisi var.
- Fransa'nın 28 Şubat tarihi Citeo'nun 2026 tarife kılavuzundan.

## Stack ve gerekçe
Next.js 15 (App Router) + TypeScript + Tailwind v4, Vitest, Playwright. **Prisma/SQLite kullanılmadı:** MVP kapsamı verilerin tarayıcıda (localStorage) saklanmasını şart koşuyor, sunucu tarafı depolama kapsam dışı. Bu yüzden `npx prisma migrate deploy` adımı yok. İş mantığı `lib/` altında saf fonksiyonlar: `csv.ts`, `aggregate.ts`, `schedule.ts`, `storage.ts`, `rules.ts`, `dates.ts`.

## Çalıştırma
```bash
cp .env.example .env   # değişken gerekmiyor
npm ci
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest
npm run test:e2e             # Playwright; kendi build + start'ını 3123 portunda yapar
```
E2E ortamdaki Chromium'u kullanır (`PW_CHROMIUM`, varsayılan `/opt/pw-browsers/chromium`), tarihi `page.clock` ile 2026-12-03'e sabitler.

## Ortam değişkenleri
Yok. Ücretli API ya da gizli anahtar gerekmez.

## Eksikler
- Yalnızca 4 ülke; diğer AB ülkeleri tabloda görünür ama kural verisi yok.
- Ücret hesabı, portal entegrasyonu, pazaryeri API'si yok (kapsam dışı).
- Almanya'da ikili sistem sözleşmesinin kendi raporlama dönemleri modellenmedi (yalnızca LUCID yıl sonu raporu).
- JSON yedek dışa/içe aktarma yok.
- Tek sipariş dosyası tutulur; dönem filtresi yıl ve çeyrek düzeyinde (ay yok). `11/03/2026` gibi gün/ay belirsiz tarihler okunmaz.
- Sütun eşlemesi yalnızca yükleme sırasında değiştirilebilir (ham dosya saklanmaz).
