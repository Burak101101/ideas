# Donor State Register — eyalet bazlı bağış kaydı ve yenileme takvimi

Fikir: `ideas/in-progress/2026-12-10-hayir-kurumu-eyalet-bagis-kaydi.md`

ABD'de çevrimiçi bağış toplayan küçük kâr amacı gütmeyen kuruluşlar için tek sayfalık web uygulaması. Bağış platformundan alınan CSV'yi eyalet bazında toplar, gömülü kural tablosuna göre hangi eyalette kayıt gerektiğini işaretler, kayıtlı eyaletlerin yenileme tarihlerini, belge listesini, harcını ve gecikme cezasını tek takvimde gösterir. Arayüz İngilizce (hedef kitle ABD'deki kuruluşlar).

## Ne yapıyor
1. **Import donations**: CSV yükleme (≤ 20 MB, ≤ 100 000 satır) → sütun eşleme ekranı (tarih / tutar / bağışçı eyaleti; başlıklardan otomatik tahmin, elle değiştirilebilir; aynı sütun iki alana seçilemez) → içe aktarma. Tarih `YYYY-MM-DD`, `YYYY/M/D`, ABD biçimi `M/D/YYYY` ya da ay adıyla (`Nov 3, 2026`, `3 Nov 2026`, `03-Nov-2026`); tutar `$1,234.56`, `1234.5`, `USD 20`. Eyalet 2 harfli kod ya da tam ad (büyük/küçük harf fark etmez). Sıfır/negatif tutar (iade), ABD dışı ya da boş eyalet, okunamayan tarih/tutar satır numarasıyla "Skipped rows" listesinde. Yeni içe aktarma öncekinin yerini alır. Örnek dosya: `public/example-donations.csv` ("Try the example file" düğmesi).
2. **Where do your donors live?**: son 12 ay (bugünden 12 ay öncesi hariç, bugün dahil) için eyalet başına toplam tutar ve adet. Etiketler: *Registration recommended* (limit aşıldı ya da eyalette boyut muafiyeti yok), *Below threshold*, *Below threshold — exemption filing required* (NY, MD: her yıl; CT, VA: bir kez — yapılacak iş ve kaynak linki satırda), *Not in rule table*, *No donations*. Her kural satırında resmî kaynak linki. "less than $X muaf" yazan eyaletlerde $X'e ulaşmak, "$X or less / not more than $X" yazanlarda $X'i geçmek kayıt gerektirir (`registerAt`).
3. **Your registrations**: "Registered" ya da (muafiyet beyanı isteyen eyaletlerde) "Exemption" işaretlenen her eyalet için son kayıt/yenileme tarihi, bir sonraki yenileme tarihi, kuralın metni, harç, gecikme cezası ve belge listesi. **Mali yıl sonu** (isteğe bağlı) seçilirse "mali yıl sonundan N ay sonra" kuralı olan eyaletlerde tarih o kurala göre hesaplanır (son dosyalamanın, dosyalama tarihinden önce biten en son mali yılı karşıladığı varsayılır, sonraki mali yılın son tarihi gösterilir; geç dosyalamada kart üzerinden 1–2 yıl önceki mali yıl seçilebilir; dosyalama mali yıl sonundan sonraki 3 ay içindeyse kart doğru mali yılı seçmeyi hatırlatır); seçilmezse son kayıt + 12 ay kullanılır ve "(approx.)" yazılır.
Gelecek tarihli ya da 10 yıldan eski son dosyalama tarihi uyarı verir ve hesaba alınmaz. Muafiyet beyanlarında: yıllık olanlar aynı son tarihle takvime girer (gecikme cezası tahmini yok), tek seferlikler yenileme tarihi almaz.
4. **Renewal calendar**: Action needed — register (muafiyet izleniyor ama son 12 ayın bağışı eyaletin limitini aşmış; kart kırmızı uyarı gösterir, `.ics`'e bugün tarihli "Charity registration needed" olayı girer) / Overdue / Due within 90 days / Later / Missing last filing date / One-time exemption filings done grupları. Gecikmişlerde aylık sabit ücreti olan eyaletler için tahmini ceza = başlamış ay sayısı × aylık ücret (ör. CT: "$25 (1 month × $25)"). `.ics` indirme: kayıtlı her eyalet için tüm gün VEVENT + 30 gün önce hatırlatma.
5. **Backup**: veriler yalnızca tarayıcıda (localStorage). JSON dışa aktarma / geri yükleme (biçim ve içerik doğrulanır; bozuk dosya hiçbir şeyi değiştirmez), "Clear all data".
6. **State rule table**: 12 eyalet (CT, CA, NY, PA, IL, MA, FL, NC, VA, MD, WA, MN) — muafiyet koşulu, harç, gecikme cezası, yenileme kuralı, belgeler, resmî kaynak linkleri. `lib/rules.ts`, kontrol tarihi 2026-12-11.

## Kural tablosu notları
- Değerler resmî sayfalardan / kanun metinlerinden alındı (linkler dosyada). New Jersey, Michigan ve Tennessee resmî sayfaları bot korumasıyla açılamadığı için tabloda yok.
- Massachusetts'in yenileme tarihi resmî sayfada doğrulanamadı (`renewal.kind = "unknown"` → son kayıt + 12 ay, "approx.").
- Washington'ın son tarihi "11. ayın son iş günü"; uygulama ayın son gününü gösterir.
- Gecikme cezası tahmini yalnızca düz aylık ücretli eyaletlerde (CT, CA, PA, FL). MD (60 gün sonra başlar), NC (uzatma bittikten sonra başlar) ve diğerlerinde yalnızca kural metni gösterilir.
- Muafiyetlerin neredeyse hepsinde ek koşul var (ücretsiz gönüllü, profesyonel bağış toplayıcı yok); metinde yazılı. Eşik karşılaştırması son 12 ay üzerinden yapılır, eyaletler kendi mali/takvim yılını kullanır.
- Hukuki tavsiye değildir.

## Stack
Next.js 15 (App Router) + TypeScript + Tailwind v4, Vitest, Playwright. **Prisma/SQLite kullanılmadı:** MVP kapsamı verilerin tarayıcıda (localStorage) saklanmasını ve JSON dışa/içe aktarmayı şart koşuyor; hesap sistemi ve sunucu tarafı depolama kapsam dışı. Bu yüzden temiz kurulumda `npx prisma migrate deploy` adımı **yoktur**. İş mantığı `lib/` altında saf fonksiyonlar: `csv.ts`, `money.ts`, `states.ts`, `aggregate.ts`, `schedule.ts`, `calendar.ts`, `ics.ts`, `storage.ts`, `rules.ts`. Tutarlar sent cinsinden tam sayı.

## Çalıştırma
```bash
npm ci
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest (birim)
npm run test:e2e             # Playwright; 3123 portunda kendi build + start'ı, saat 2026-12-11'e sabitlenir
```
E2E ortamdaki Chromium'u kullanır (`PW_CHROMIUM`, varsayılan `/opt/pw-browsers/chromium`).

## Ortam değişkenleri
Yok. Ücretli API ya da gizli anahtar yok (`.env.example` bu yüzden yok).

## Eksikler
- Kural tablosu 12 eyalet; kalan ~30 kayıt isteyen eyalet yok (kapsam dışı: 50 eyalet).
- Sunucu tarafı e-posta hatırlatma yok; hatırlatma `.ics` alarmıyla.
- Eşik kontrolü eyaletin kendi raporlama yılına göre değil, son 12 aya göre.
- Muafiyet ek koşulları (ücretli bağış toplayıcı vb.) kullanıcıya sorulmuyor; yalnızca metinde.
- Muafiyet beyanı izleniyor ama kayıt numarası alanı yok.
