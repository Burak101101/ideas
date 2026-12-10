# Tonnage Ledger — CBAM 50 t eşik takibi

Fikir: `ideas/in-progress/2026-12-09-cbam-esik-tonaj-takibi.md`

AB'ye az miktarda CBAM kapsamındaki ürün (çelik, alüminyum, çimento, gübre) ithal eden küçük şirketler için tek kullanıcılı web uygulaması. Farklı gümrük müşavirlerinden/kargo firmalarından gelen beyanname dökümlerini yükler, CN koduna göre kapsamı işaretler, tekrarları ayıklar ve takvim yılı içindeki **kümülatif net kütleyi 50 ton eşiğine** karşı izler. Arayüz İngilizce (hedef kitle AB'deki ithalatçılar).

## Ne yapıyor
1. **Declarations** (`/declarations?year=YYYY`)
   - **CSV yükleme**: başlık satırı zorunlu; sütun adları esnek (`date`/`datum`, `declaration_no`/`mrn`, `cn_code`/`hs`/`taric`, `net_mass_kg`/`net weight`, `broker`/`agent`/`forwarder`), sıra serbest. Ayırıcı virgül, noktalı virgül ya da sekme; tarih `2026-03-05`, `05.03.2026`, `05/03/2026`; kütle ondalık virgül/nokta ve binlik ayırıcı kabul eder (`1.234,5`, `1,234.5`). **Sayı biçimi**: `1,500` ya da `12.500` gibi (tek ayırıcı + tam 3 hane) belirsiz değerlerde biçim dosyadaki diğer, belirsiz olmayan değerlerden çıkarılır; ipucu yoksa ya da çelişkiliyse satır "ambiguous" hatasıyla atlanır ve kullanıcı yükleme formundaki "Number format" seçimiyle (`1,234.5` / `1.234,5`) yeniden yükler. Elle eklemede belirsiz değer reddedilir. Bir satır en fazla **2 000 t** olabilir (birim hatalarını yakalar; veritabanındaki Int sınırının altında kalır). Seçili yıl dışındaki, geçersiz tarihli/CN kodlu/kütleli satırlar satır numarasıyla raporlanır, geçerliler yüklenir. Dosya ≤ 5 MB, ≤ 20 000 satır. Örnek: `samples/example-2026.csv`.
   - **Elle satır ekleme** (tarih seçili yılda olmalı), satır silme (onaylı), bir yüklemeyi tüm satırlarıyla silme.
   - **Sütun eşleştirme**: her sütun yalnızca bir alana atanır; `Declaration date` gibi tarih içeren başlıklar beyan no sayılmaz.
   - **Çift kayıt**: aynı beyan no + CN kodu (ilk 8 hane; müşavirin 10 haneli TARIC'i ile kargo firmasının 8 haneli CN'i aynı kalemdir) + net kütle daha önce varsa satır "Duplicate · not counted" olur ve toplama girmez (ilk yüklenen asıl kabul edilir; asıl silinirse tekrar sayılmaya başlar). Aynı beyan no + CN kodu ama **farklı kütle** → sayılır, "same declaration + CN — counted" uyarısı gösterilir. Gerekçe: bir beyannamede aynı CN kodlu birden çok kalem olabilir; bunları düşürmek toplamı eksik gösterir ve eşik aşımını gizler (eksik saymak fazla saymaktan daha tehlikeli). Beyan numarası boş satırlar hiçbir zaman çift sayılmaz.
2. **Kapsam** (`lib/cn.ts`): Tüzük (AB) 2023/956 Ek I (2025/2083 ile değişik) CN listesi — demir-çelik (72 fasıl, istisnalar: 7202 2, 7202 30/50/70/80/91/92/93, 7202 99, 7204; ayrıca 2601 12 00 ve 7301–7311, 7318, 7326 başlıkları), alüminyum (7601, 7603–7614, 7616), çimento (2507 00 80 kısmi, 2523 10/21/29/30/90), gübre (2808 00 00, 2814, 2834 21 00, 3102, 3105 hariç 3105 60 00). Elektrik (2716) ve hidrojen (2804 10 00) CBAM malıdır ama 50 t eşiğine **sayılmaz**. Kısa (4–6 haneli) kodlar istisnalarla çakışıyorsa ya da başlık kısmen kapsamdaysa satır **sayılır** (temkinli) ve "check code" etiketi alır. TARIC'in 9–10. haneleri yok sayılır. Liste kaynağı: https://eur-lex.europa.eu/eli/reg/2023/956/oj (karşılaştırma: https://cbamguide.com/compliance/cbam-goods-list/). Komisyon eşiği/kapsamı yıllık gözden geçirir; listeyi güncel tutmak gerekir.
3. **Dashboard** (`/?year=YYYY`): sayılan toplam, 50 t'ye kalan, kullanım yüzdesi ve çubuk; %80 ve üzerinde sarı uyarı bandı, 50 t aşıldıysa kırmızı bant ve aşımın gerçekleştiği tarih + beyan numarası (kronolojik kümülatif). Sektör ve müşavir kırılımı (toplamlar satırlarla aynı). **Tahmin**: 1 Ocak'tan bugüne (ya da daha ileri tarihli en son satıra) kadarki günlük ortalama hızla 50 t'ye ulaşılacak tarih; yıl sonundan sonraysa "bu yıl beklenmiyor" yazar. Geçmiş yıl için "final total".
4. **Kontrol listesi**: %80'i geçince, tahmini aşım yıl içindeyse ya da eşik aşıldıysa açılır; 6 madde (yetkili beyancı başvurusu, müşavirleri uyarma, tedarikçi listesi, emisyon verisi talebi, önceki ithalatın raporlanması, kayıt saklama). İşaretler yıl bazında veritabanında saklanır. Hukuki tavsiye değildir.
5. **Annual summary** (`/summary?year=YYYY`): başlıkta ithalatçının adı ve EORI numarası (aynı sayfadaki "Importer details" formundan kaydedilir, yazdırmada form gizlenir; EORI = 2 harf ülke kodu + en fazla 15 harf/rakam), sayılan/kalan/yüzde/sayılmayan, 8 haneli CN koduna göre döküm, tüm satırlar (sayıldı mı, neden değil), oluşturma zamanı; "Print / save PDF".

## Stack
Next.js 15 (App Router, server actions) + TypeScript + Tailwind v4 + **SQLite (Prisma 6)**, Vitest, Playwright. Kütleler gram cinsinden tam sayı (toplamlarda yuvarlama hatası yok). Saf mantık `lib/`: `cn.ts` (kapsam), `csv.ts` (ayrıştırma), `calc.ts` (çift kayıt, toplamlar, tahmin), `format.ts`, `date.ts`, `checklist.ts`.

## Çalıştırma
```bash
cp .env.example .env
npm ci                       # postinstall: prisma generate
npx prisma migrate deploy    # prisma/dev.db
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest (birim)
npm run test:e2e             # Playwright; prisma/e2e.db'yi sıfırlar, 3123 portunda kendi build + start'ı
```
E2E ortamdaki Chromium'u kullanır (`PW_CHROMIUM`, varsayılan `/opt/pw-browsers/chromium`). Geçersiz `?year=` değeri gösterilen yıla yönlendirilir. E2E testleri farklı yıllar (2023–2025, 2030–2034 ve içinde bulunulan yıl) kullanarak birbirinden yalıtılır.

## Ortam değişkenleri
- `DATABASE_URL` — SQLite dosyası (`file:./dev.db`, `prisma/` klasörüne göre).
- `TZ` (isteğe bağlı) — "bugün" ve varsayılan yıl için saat dilimi.
Ücretli API ya da gizli anahtar yok.

## Eksikler
- Tek kullanıcı, oturum açma yok (kapsam dışı) — internete açarken önüne kimlik doğrulama koy.
- PDF/görsel beyanname ayrıştırma ve gümrük sistemi entegrasyonu yok (kapsam dışı); yalnızca CSV.
- Eşik (50 t) kodda sabit; Komisyon değiştirirse `lib/calc.ts` güncellenmeli.
- Tek bir ithalatçı (EORI) varsayılır; birden çok şirket için ayrı kurulum gerekir.
- "check code" etiketli satırlar için kullanıcıya tam 8 haneli kodu girdirme akışı yok.
- Satır düzenleme yok (sil + yeniden ekle); çift kayıt için elle "say / sayma" geçersiz kılma yok.
- Sayı biçimi seçimi yükleme başına; dosya içinde karışık biçimler desteklenmez.
