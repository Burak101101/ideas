# Hand Renewals — elle yenilenen TLS sertifikalarının takvimi

Fikir: `ideas/in-progress/2026-12-12-elle-yenilenen-sertifika-takvimi.md`

ACME desteklemeyen cihazlarda (yazıcı, NAS, eski sunucu, ağ cihazı…) sertifikayı elle değiştiren küçük MSP'ler ve BT ekipleri için web uygulaması. Arayüz İngilizce (hedef kitle uluslararası).

## Ne yapıyor
1. **Certificates** (`/certificates`, `/certificates/[id]`): sertifika kaydı (ortak ad, bitiş, son DCV, ömür kuralı, yenileme penceresi — varsayılan 30 gün, **kullanımdaki** sertifikanın ve (yenileme sırasında) **yerine geçecek** sertifikanın SHA-256 parmak izleri, not) ekle/düzenle/sil. Her sertifikaya elle kurulduğu cihazlar: müşteri, cihaz adı, host + port (`host:port`, `[v6]:port` ya da URL yapıştırılabilir), kurulum adımları (runbook), sorumlu. Cihaz düzenlenir/silinir; silinen cihazın geçmiş kurulum kayıtları raporda kalır.
2. **Ömür kuralları ve 24 aylık projeksiyon**: genel TLS azami ömrü 398 → 200 (2026-03-15) → 100 (2027-03-15) → 47 gün (2029-03-15); DCV yeniden kullanım süresi 398 → 200 → 100 → 10 gün (kaynak: https://www.ssl.com/article/the-200-day-certificate-deadline-is-coming-are-you-ready/). Her yenileme bitişten "pencere" kadar önce yapılır (pencere ömrün yarısını aşamaz), yeni sertifika o tarihte izin verilen en uzun ömrü alır. Sabit 200/100/47 seçilirse yine yürürlükteki üst sınırı aşmaz. Her satırda "Re-validation needed" (DCV o tarihte yeniden kullanılamıyorsa). Sertifika başlığında: bir sonraki yenilemede DCV yaşı limiti aşıyorsa ya da DCV tarihi yoksa **Re-validation needed**.
3. **Calendar** (`/calendar`): tüm sertifikaların 24 aylık yenilemeleri + müşteri × ay elle değişim sayısı tablosu (yenileme başına cihaz sayısı).
4. **Tasks** (`/`): penceresi açık (bitişe ≤ pencere gün kalan ya da süresi geçmiş) her sertifika için cihaz başına görev; "Mark installed" (tarih seçilebilir, gelecek tarih reddedilir), "Undo", kalan cihaz sayısı, runbook, görev kartında yerine geçecek sertifikanın parmak izi alanı. Birden fazla müşteri varsa görevler müşteriye göre filtrelenir (`/?client=`; filtreliyken "Complete renewal" gizlenir). Tüm cihazlar bitince "Complete renewal": yeni bitiş tarihi, (varsa) yeni DCV tarihi ve yeni parmak izi (girilmişse yerine geçecek parmak izi önceden doldurulur) girilir; yeni parmak izi "kullanımdaki" olur, "yerine geçecek" alanı boşalır; döngü kapanır, kurulum kayıtları raporda kalır. Önümüzdeki 60 günde açılacak pencereler listelenir.
5. **Verify**: cihazın host:port'una TLS bağlantısı açılır, sunulan sertifikanın bitiş tarihi, konu (CN) ve SHA-256 parmak izi okunur ve kaydedilir. Karar kayıtta saklanmaz, her gösterimde sertifikanın **o günkü** durumuna göre hesaplanır (`lib/fingerprint.ts` `judgeServed`), böylece önceki döngünün kararı sonraki döngüye taşınmaz:
   - Sunulan sertifikanın süresi geçmişse → **Serving old certificate**.
   - Yerine geçecek parmak izine eşitse → **Serving expected certificate**.
   - Pencere açıkken: kullanımdaki (değiştirilen) sertifikaya eşitse ya da bitişi değiştirilen sertifikanınkinden sonra değilse → **Serving old certificate**; yerine geçecek parmak izi girilmiş ama farklıysa → **Serving old certificate**; daha yeni ama parmak izi girilmemişse → **Not confirmed** (parmak izini girmeniz istenir).
   - Pencere kapalıyken: kullanımdaki parmak izine eşitse **Serving expected certificate**, farklıysa **Serving old certificate**, parmak izi yoksa **Not confirmed**. Sertifika doğrulanmaz/güvenilmez (cihazlar çoğu zaman özel CA kullanır), yalnızca okunur; 8 sn zaman aşımı.
6. **Report** (`/report`): müşteri + tarih aralığı (varsayılan: bu ayın başı → bugün) için "installed" işaretlenen değişimler tablosu (geçersiz tarih parametreleri varsayılana döner ve sayfada uyarı gösterilir) ve aynı filtreyle **CSV** (`/report/csv?client=&from=&to=`; UTF-8 BOM, `=`/`+`/`-`/`@` ile başlayan hücreler formül olarak çalışmasın diye `'` ile başlar).

## Stack
Next.js 15 (App Router) + TypeScript + Tailwind v4 + SQLite (Prisma 6), Vitest, Playwright. Saf iş mantığı `lib/`: `dates.ts`, `rules.ts` (ömür/DCV kuralları, projeksiyon, iş yükü), `fingerprint.ts`, `endpoint.ts`, `validate.ts`, `report.ts`, `tls-check.ts` (Node `tls`). Ücretli API yok.

## Çalıştırma
```bash
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run build && npm start      # http://localhost:3000
npm test                        # Vitest (birim; tls-check testleri openssl ile geçici sertifika üretir)
npm run test:e2e                # Playwright; 3123 portunda kendi build + start'ı, ayrı prisma/e2e.db, APP_TODAY=2026-12-14
E2E_ONLINE=1 npm run test:e2e   # ek olarak example.com:443'ü doğrulayan test (dış TLS bağlantısı gerekir)
```
E2E ortamdaki Chromium'u kullanır (`PW_CHROMIUM`, varsayılan `/opt/pw-browsers/chromium`). "Verify" e2e testi test sürecinin içinde, openssl ile üretilen geçici sertifikayla yerel bir TLS sunucusu açar; depoya anahtar konmaz.

## Ortam değişkenleri
- `DATABASE_URL` — SQLite dosyası (`.env.example`: `file:./dev.db`).
- `APP_TODAY` — (yalnızca test) "bugün"ü `YYYY-MM-DD` olarak sabitler. Boşsa sunucunun yerel tarihi (`TZ`) kullanılır.

## Güvenlik notu
"Verify" sunucunun erişebildiği her host:port'a bağlanır (iç ağ cihazları için tasarlandı). Uygulamada kimlik doğrulama yok; yalnızca güvenilen iç ağda/yerelde çalıştırın, internete açmayın.

## Eksikler
- Çok kullanıcılı yetkilendirme, e-posta/SMS bildirimi yok (kapsam dışı).
- Sertifika silinince kurulum kayıtları da silinir (onay penceresi uyarır).
- Doğrulama SNI olarak host adını kullanır; IP ile girilen cihazlarda SNI gönderilmez (bazı cihazlar farklı sertifika sunabilir).
- Projeksiyon her yenilemenin tam pencere başında yapıldığını varsayar.
