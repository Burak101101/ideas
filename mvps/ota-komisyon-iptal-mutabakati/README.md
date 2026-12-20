# Commission Check — OTA komisyon faturası mutabakatı

Küçük otel/pansiyonlar için: çevrimiçi seyahat acentesinin komisyon faturası CSV'si ile PMS rezervasyon dışa aktarımı CSV'sini
tarayıcıda karşılaştırır, rezervasyon numarasıyla eşleştirir ve fazla kesilmiş olabilecek komisyon satırlarını listeler.

## Ne yapıyor
- İki CSV yükleme (virgül, noktalı virgül ya da sekme ayraçlı; tırnaklı alanlar, BOM, CRLF desteklenir).
- Her dosya için sütun eşleme; başlıklardan otomatik tahmin. Eşleme, başlık imzasına göre `localStorage`'da saklanır — aynı başlıklı dosya tekrar yüklenince otomatik dolar.
- Sınıflandırma: **Matched**, **Suspect**, **Not in PMS** (yalnızca faturada), **Not on invoice** (yalnızca PMS'te).
- Şüpheli nedenleri: `cancelled`, `no-show` (PMS'te iptal/no-show ama komisyon > 0), `stay mismatch` (faturadaki gece sayısı PMS'tekinden fazla),
  `base above PMS` (komisyon tabanı PMS tutarından yüksek), `rate mismatch` (sözleşme oranından farklı oran), `duplicate charge` (aynı rezervasyon faturada iki kez).
- Beklenen komisyon = oran × min(fatura tutarı, PMS tutarı). Oran: girilen sözleşme oranı; boşsa satırın kendi efektif oranı (o durumda oran kontrolü yapılmaz).
  İptal/no-show için yalnızca PMS'teki "tahsil edilen ceza/ücret" sütunu (isteğe bağlı) komisyona tabidir; sütun yoksa beklenen 0.
- Şüpheli satırları seçip tahmini fazla ödeme toplamı; seçili satırlar için 4 sütunlu itiraz CSV'si (rezervasyon no, neden, beklenen, kesilen) ya da kopyalanabilir itiraz metni.
- "Try with sample data" ile uydurma örnek verilerle (`lib/sample.ts`) tüm akış denenebilir.

## Stack ve gerekçe
Next.js (App Router) + TypeScript + Tailwind. **Prisma/SQLite yok:** MVP kapsamı sunucu tarafı depolamayı açıkça dışarıda bırakıyor;
dosyalar yalnızca tarayıcıda okunur, hiçbir veri sunucuya gitmez. Kalıcı olan tek şey sütun eşlemeleri, sözleşme oranı ve para birimi (`localStorage`).

## Çalıştırma
```bash
cp .env.example .env   # ortam değişkeni gerekmiyor
npm ci
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest birim testleri
npm run test:e2e             # Playwright (port 3141'de kendi sunucusunu kurar)
```
Tarayıcı yolu: `PW_CHROMIUM` (varsayılan `/opt/pw-browsers/chromium`). `npx prisma migrate deploy` adımı bu projede gerekmez.

## Ortam değişkenleri
Yok.

## Eksikler / sınırlar
- PDF fatura okunmaz (kapsam dışı); fatura CSV'ye çevrilmeli.
- Tarih biçimi: `YYYY-MM-DD`, `GG.AA.YYYY`, `GG/AA/YYYY` (gün > 12 ise `AA/GG/YYYY`). Belirsiz eğik çizgili tarihler gün/ay kabul edilir.
- Durum metinleri İngilizce/Türkçe anahtar kelimeyle tanınır ("cancel", "iptal", "no-show"); farklı PMS terimleri için durum eşleme ekranı yok.
- Birden çok para birimi ve vergi dahil/hariç tutar ayrımı yok.
