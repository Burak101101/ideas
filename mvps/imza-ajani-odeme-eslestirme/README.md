# Signing Fee Matcher — imza ajanı ödeme ↔ iş eşleştirme

Fikir: `ideas/in-progress/2026-11-26-imza-ajani-odeme-eslestirme.md`

Onlarca aracı şirketten iş alan ABD'li serbest kredi imza noterleri (signing agent) için tek sayfalık araç: banka hareketlerini CSV olarak içe aktarır, her gelen ödemeyi ait olduğu imza işine (ya da toplu havalede birden çok işe) eşler, ödemeyen şirketleri gösterir. Arayüz İngilizce (hedef kullanıcı ABD).

## Ne yapıyor
1. **İşler (Jobs):** tarih (varsayılan bugün), şirket (önceki şirketlerden otomatik tamamlama), isteğe bağlı sipariş no ve ücretle eklenir, düzenlenir, silinir (satır içi onay). Durum: **Unpaid / Partly paid / Paid**; kısmi ödemede kalan borç, tam ödemede ödeme tarihi gösterilir. Arama ve durum filtresi var. Ücret, zaten atanmış tutarın altına düşürülemez.
2. **CSV içe aktarma (Payments):** dosya seçilince ilk satırlar önizlenir; tarih / açıklama / tutar sütunları başlıklardan tahmin edilir, kullanıcı değiştirebilir. İki tutar biçimi: tek işaretli sütun (eksi = çıkan para) veya ayrı "credit/deposit" sütunu. Ayraç (`,` `;` sekme), tırnaklı alanlar, BOM, `$1,234.56`, `(12.00)` ve `MM/DD/YYYY`, `M/D/YY`, `YYYY-MM-DD` tarihleri desteklenir. **Yalnızca gelen (pozitif) hareketler** tutulur; defterde zaten bulunan satırlar (aynı tarih+tutar+açıklama) atlanır — çakışan ekstreler için; tekrar kontrolü **sayıyla** yapılır: aynı gün aynı şirketten gelen iki eş yatırma iki ayrı ödeme olarak alınır, dosyada 3 kopya defterde 2 kopya varsa yalnızca 1'i eklenir. Okunamayan satırlar dosyadaki gerçek satır numarasıyla bildirilir (boş satırlar numarayı kaydırmaz).
3. **Eşleştirme:** bir ödemede "Match" ile panel açılır:
   - **Jobs owing exactly $X** — kalan borcu ödemenin atanmamış kısmına eşit olan, ödeme tarihinde veya öncesinde yapılmış açık işler. Banka açıklamasında şirket adı geçenler önce (genel kelimeler — "Title", "Escrow", "LLC" — yok sayılır), sonra en eskisi. Bilinçli olarak "en eskiye otomatik uygula" yapılmaz; kullanıcı seçer.
   - **Possible batch payouts** — tek iş uymazsa, toplamı tutan 2–3 açık iş kombinasyonu (aynı şirkettekiler önce), "Assign all" ile tek tıkta.
   - **Split across jobs** — her açık işe elle tutar yazılır; canlı "Assigning $a of $b" toplamı. Ödemenin kalanından ya da işin borcundan fazlası reddedilir (hiçbir şey kaydedilmez).
   - Atananlar listelenir, tek tek **Unassign** edilebilir. Ödeme listesinde "Fully assigned" ya da "$X unassigned". İşle ilgisiz bir yatırma "Remove" ile kaldırılabilir.
4. **Gecikmiş işler (Overdue):** "Overdue after (days)" (varsayılan 30, 0–365, kalıcı) günden eski ve tam ödenmemiş işler şirkete göre gruplanır (şirket başına toplam borç, iş başına gün sayısı). **Şirket ödeme süreleri** tablosu: iş tarihinden işi tamamen kapatan ödemenin tarihine kadar geçen ortalama gün (yalnızca tam ödenmiş işler; şirket adları büyük/küçük harf ve boşluk farkını yok sayar).
5. **Kalıcılık / yedek (Backup):** veriler `localStorage`'da (`signing-fee-matcher:v1`). "Export JSON" sürümlü yedek indirir; "Import JSON" dosyayı tamamen doğrular (yinelenen kimlik, var olmayan iş/ödemeye atama, ödemeden ya da iş ücretinden fazla atama → hiçbir şey içe aktarılmaz) ve mevcut veri varsa onay ister. "Clear all data" onayla siler.

Üstte özet: toplam alacak, gecikmiş iş sayısı, eşleştirilecek ödeme sayısı. "Bugün" her dakika yeniden hesaplanır.

## Stack ve gerekçe
Next.js 15 (App Router) + TypeScript + Tailwind v4, birim testleri Vitest, e2e Playwright. **Prisma/SQLite kullanılmadı:** MVP kapsamı "veriler tarayıcıda kalıcı" diyor, çok kullanıcılı hesap kapsam dışı; banka verisi sunucuya hiç gitmez (gizlilik açısından da tercih edilir). Bu yüzden temiz kurulumda `npx prisma migrate deploy` adımı **yoktur**. Tüm iş mantığı `lib/` altında saf fonksiyonlardır (`ledger.ts`, `csv.ts`, `money.ts`, `dates.ts`, `storage.ts`); tutarlar sent cinsinden tam sayıdır.

## Çalıştırma
```bash
cp .env.example .env   # değişken gerekmiyor
npm ci
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest birim testleri
npm run test:e2e             # Playwright; kendi build + start'ını 3123 portunda yapar
```
E2E ortamdaki Chromium'u kullanır (`PW_CHROMIUM`, varsayılan `/opt/pw-browsers/chromium`) ve tarihi `page.clock` ile 2026-11-30'a sabitler.

## Ortam değişkenleri
Yok. Ücretli API, banka bağlantısı veya gizli anahtar gerekmez.

## Eksikler
- Banka hesabına doğrudan bağlantı ve OFX/QFX yok (kapsam dışı); yalnızca CSV.
- Gün/ay sırası `DD/MM/YYYY` olan (ABD dışı) CSV tarihleri desteklenmiyor — ABD biçimi varsayılır.
- Aynı gün, aynı tutar ve aynı açıklamayla gelen iki yatırmadan biri gerçekten yeni, diğeri önceki ekstreden kalmışsa ayırt edilemez; uygulama yalnızca sayı farkı kadarını ekler.
- Kombinasyon önerisi en fazla 3 iş ve en yeni 80 açık işle sınırlı; daha büyük toplu ödemeler "Split across jobs" ile elle bölünür.
- Ödemeden fazla ücret (fazla ödeme/bahşiş) ya da ücret indirimi/silme (write-off) kaydı yok.
- İş listesi için CSV içe aktarma yok (işler elle girilir).
