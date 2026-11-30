# Grant Report Calendar — hibe sonrası rapor takvimi ve bütçe takibi

Fikir: `ideas/in-progress/2026-11-25-hibe-raporlama-takvimi.md`

Yılda birkaç hibe yöneten küçük ABD'li kâr amacı gütmeyen kuruluşlar için tek sayfalık araç. Arayüz İngilizce (hedef kullanıcı ABD).

## Ne yapıyor
1. **Hibeler:** fon veren, isteğe bağlı hibe adı, tutar ve başlangıç/bitiş tarihiyle eklenir, düzenlenir, silinir (silme onay ister). Tutar doğrulanır: sayı olmayan, negatif, çok büyük ya da ikiden fazla ondalıklı değer hata verir, sessizce yuvarlanmaz.
2. **Raporlar:** her hibeye birden çok rapor (Narrative / Financial, son tarih, isteğe bağlı etiket). Tüm hibelerin raporları "Upcoming reports" listesinde tarih sırasıyla birlikte görünür. Bekleyen rapor son tarihe 14 gün (dahil) veya daha az kaldıysa **Due soon**, geçtiyse **Overdue** olarak işaretlenir; "Sent" kutusu işaretlenince durum `submitted` olur ve işaret kalkar. Üstte gecikmiş / 14 gün içinde / bekleyen sayaçları.
3. **Bütçe vs. gerçekleşen:** hibe başına bütçe kalemleri (planlanan) ve harcamalar (tarih, kalem, tutar, not). Kalem bazında planlanan / harcanan / kalan / kullanılan % ve toplam; aşım kırmızı. Tutarlar sent cinsinden tam sayı olarak tutulur.
4. **Takvime aktarma:** "Download .ics" her rapor için bir tüm gün `VEVENT` içeren dosya indirir (`lib/ics.ts`; RFC 5545 metin kaçışlama, 75 oktet satır katlama, CRLF). Gönderilmiş raporlar `[Submitted]` önekiyle yer alır.
5. **Kalıcılık:** veriler `localStorage`'da (`grant-report-calendar:v1`). "Export JSON" sürümlü bir yedek indirir; "Import JSON" dosyayı tamamen doğrular (tek geçersiz kayıt varsa hiçbir şey içe aktarılmaz), mevcut veri varsa değiştirmeden önce onay ister. "Clear all data" onayla tüm veriyi siler.

## Stack ve gerekçe
Next.js 15 (App Router) + TypeScript + Tailwind v4. **Prisma/SQLite kullanılmadı:** MVP kapsamı "veriler tarayıcıda kalıcı, çok kullanıcılı hesap ve sunucu tarafı kimlik doğrulama yok" diyor; saklanacak sunucu verisi yok. Bu yüzden temiz kurulumda `npx prisma migrate deploy` adımı **yoktur**.

## Çalıştırma
```bash
cp .env.example .env   # değişken gerekmiyor
npm ci
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest birim testleri (lib/)
npm run test:e2e             # Playwright; kendi build + start'ını 3123 portunda yapar
```
E2E ortamdaki Chromium'u kullanır (`PW_CHROMIUM`, varsayılan `/opt/pw-browsers/chromium`) ve tarihi `page.clock` ile 2026-11-30'a sabitler.

## Ortam değişkenleri
Yok. Ücretli API veya gizli anahtar gerekmez.

## Eksikler
- Var olan rapor, bütçe kalemi ve harcama düzenlenemiyor (silinip yeniden eklenir); harcaması olan kalem silinemez.
- Tekrarlayan rapor (ör. çeyreklik) tek seferde oluşturulamıyor.
- Ekip paylaşımı yalnızca JSON/.ics dosyasıyla; takvim aboneliği (otomatik güncellenen URL) ve e-posta hatırlatma yok (kapsam dışı / sunucu gerektirir).
- `localStorage`'daki bozuk kayıtlar yüklenirken sessizce atlanır.
