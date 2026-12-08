# Quote vs Actual — atölye teklif hesaplama ve teklif-gerçekleşen karşılaştırması

Fikir: `ideas/in-progress/2026-12-07-atolye-teklif-maliyet-karsilastirma.md`

Küçük talaşlı imalat / sac / lazer kesim atölyeleri için tek kullanıcılı web uygulaması. Atölye kendi makine saat ücretleri ve malzeme fiyatlarıyla operasyon bazlı teklif hazırlar, teklifin sonucunu (gönderildi / kazanıldı / kaybedildi) işaretler, iş bitince gerçek saatleri girer ve hangi makinede ne kadar eksik teklif verdiğini görür. Arayüz İngilizce (hedef kitle ABD/İngilizce konuşan atölyeler).

## Ne yapıyor
1. **Rates** (`/rates`): makine/iş istasyonu adı + saat ücreti; malzeme adı + birim (kg, m, sheet…) + birim fiyat. Ad tekrarı ve geçersiz tutar mesajla reddedilir (yazılan değerler kaybolmaz). Ücret değiştirilebilir; teklifte kullanılmamış makine/malzeme silinebilir. Atölye adı, iletişim, para birimi simgesi ve teklif geçerlilik süresi (gün) de burada.
2. **Yeni teklif** (`/quotes/new`): müşteri, müşteri adresi/irtibat (yazdırma sayfasında görünür), parça no, adet, marj; operasyon satırları (makine, açıklama, hazırlık saati, parça başı saat) ve malzeme satırları (malzeme, parça başı miktar). Toplamlar canlı hesaplanır:
   - operasyon saati = hazırlık + adet × parça başı saat; maliyet = saat × makine ücreti
   - malzeme maliyeti = parça başı miktar × adet × birim fiyat
   - **fiyat = maliyet × (1 + marj%)** (marj maliyet üzerine eklenir); parça başı fiyat kuruşa **yukarı** yuvarlanır ve toplam = parça başı × adet, böylece müşteri belgesindeki sayılar çarpınca tutar.
   - Ondalık virgül ve nokta kabul edilir. Tamamen boş satırlar atlanır; makinesi seçili ama süresi olmayan operasyon ve malzemesi seçili ama miktarı boş/0 olan satır hata verir. Toplam fiyatı 0 olan teklif kaydedilmez. Metin alanlarında uzunluk sınırı var (müşteri/parça 120, adres 300, not 2000, operasyon açıklaması 80).
   - Telefonda alttaki toplam çubuğu tek satırlık özete (fiyat · parça başı · maliyet) küçülür.
   - Kaydederken makine ücreti ve malzeme fiyatı satıra **kopyalanır**: sonradan ücret değişse eski teklifler değişmez. Taslak/gönderilmiş teklif düzenlenebilir (düzenleme güncel ücretlerle yeniden fiyatlar); kazanılmış/kaybedilmiş teklif düzenlenemez. Düzenleyip kaydetmek yazdırılan teklif tarihini (ve geçerlilik tarihini) bugüne çeker.
3. **Durum ve liste** (`/`): draft → sent → won/lost düğmeleri. Liste: kazanma oranı = kazanılan / (kazanılan + kaybedilen), açık teklif sayısı, tamamlanan iş sayısı, duruma göre filtre. **Printable quote** (`/quotes/<id>/print`): atölye bilgisi, teklif no, tarih, geçerlilik, müşteri, parça × adet × birim fiyat, iş kapsamı (operasyonlar + malzemeler), notlar; iç maliyet/ücret/marj gösterilmez. Tarayıcıdan yazdır / PDF.
4. **Gerçekleşen** (kazanılmış teklif sayfası): her operasyon için gerçek saat, her malzeme için gerçek maliyet. Satır bazında fark yazarken anında görünür (26 s teklif, 32 s gerçek → **+23.1%**). Kaydedince saat farkı, maliyet farkı ve gerçek kâr; gerçek maliyet fiyatı aşarsa "This job lost money". Tüm satırlar dolunca iş "completed" olur ve rapora girer. **Gerçek değer girilmiş işin sonucu kilitlenir**: "Back to sent"/"Mark lost" ve "Edit" görünmez (sunucu da reddeder), böylece gerçek saatler bir düzenlemeyle kaybolamaz. Sonucu değiştirmek için önce onaylı **Clear actuals** ile gerçek değerler bilinçli olarak silinir. Rapor yalnızca tüm gerçek değerleri dolu işleri sayar. Gerçek maliyet teklifteki dondurulmuş ücretlerle hesaplanır (fark yalnızca süre/malzeme sapmasını gösterir).
5. **Report** (`/report`): makine başına operasyon sayısı, teklif saati, gerçek saat, ortalama fark (saat ağırlıklı) ve "you under-quote time by X% on average" cümlesi; malzeme teklif/gerçek farkı; zarar eden işler (en kötüsü önce); tüm tamamlanan işler tablosu.

## Stack
Next.js 15 (App Router, server actions) + TypeScript + Tailwind v4 + **SQLite (Prisma 6)**, Vitest, Playwright. Tutarlar sent cinsinden tam sayı. Hesap mantığı `lib/` altında saf fonksiyonlar: `calc.ts` (teklif/gerçekleşen), `parse.ts` (form doğrulama, ondalık virgül), `report.ts` (kazanma oranı, makine sapması, zarar eden işler), `rules.ts` (durum geçişleri, düzenleme kilidi, iş tamamlanma), `format.ts`.

## Çalıştırma
```bash
cp .env.example .env
npm ci                       # postinstall: prisma generate
npx prisma migrate deploy    # prisma/dev.db oluşturur / günceller (2. migration eski verideki bozuk "completed" işaretlerini düzeltir)
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest (birim)
npm run test:e2e             # Playwright; prisma/e2e.db'yi sıfırlar, kendi build + start'ını 3123 portunda yapar
```
E2E ortamdaki Chromium'u kullanır (`PW_CHROMIUM`, varsayılan `/opt/pw-browsers/chromium`).

## Ortam değişkenleri
- `DATABASE_URL` — SQLite dosyası (`file:./dev.db`, `prisma/` klasörüne göre). Başka değişken, ücretli API ya da gizli anahtar yok.

## Eksikler
- Tek kullanıcı, oturum açma yok (kapsam dışı). Sunucuyu internete açacaksan önüne kimlik doğrulama koy.
- Teklif başına tek parça kalemi; çok kalemli teklif ve adet kademeleri (10/50/100 adet fiyatı) yok.
- Dış işlem (kaplama, ısıl işlem) için ayrı satır türü yok; şimdilik "malzeme" satırı olarak girilebilir.
- Rapor dönem filtresi ve CSV dışa aktarma yok.
- CAD analizi, otomatik süre tahmini, ERP/fatura entegrasyonu kapsam dışı.
