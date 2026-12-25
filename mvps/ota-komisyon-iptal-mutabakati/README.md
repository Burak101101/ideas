# Commission Check — OTA komisyon faturası mutabakatı

Küçük otel/pansiyonlar için: çevrimiçi seyahat acentesinin komisyon faturası CSV'si ile PMS rezervasyon dışa aktarımı CSV'sini
tarayıcıda karşılaştırır, rezervasyon numarasıyla eşleştirir ve fazla kesilmiş olabilecek komisyon satırlarını listeler.

## Ne yapıyor
- İki CSV yükleme (virgül, noktalı virgül ya da sekme ayraçlı; tırnaklı alanlar, BOM, CRLF desteklenir). UTF-8, BOM'lu UTF-16 ve Windows-1254 dosyalar okunur.
- Başlıktan önceki açıklama satırları atlanır; başlık satırı elle de seçilebilir. Aynı adlı sütunlar numaralanır, toplam satırları ve numarasız satırlar atlanır; sonucu etkileyebilecek her durum dosya panelinde not olarak yazılır.
- `1.500` / `1,500` binlik okunur; dosyadaki diğer tutarlar o işaretin ondalık olduğunu gösteriyorsa ondalık sayılır.
- Komisyonların çoğu eksi yazılmışsa (`-150`) işaret dosya düzeyinde çevrilir ve panelde not çıkar; tutarı eksi olan ya da ters işaretli satırlar alacak sayılır.
- `11/05/2026` gibi tarihlerde gün/ay sırası dosyanın tamamından çıkarılır; belirsizse not çıkar. "Date order" ile elle seçilebilir (seçim hatırlanmaz).
- PDF / Excel / ikili dosya yüklenirse tablo yerine "CSV'ye çevirin" mesajı gösterilir.
- Her dosya için sütun eşleme; başlıklardan puanlı otomatik tahmin (ör. "Commissionable amount" → taban, "Commission" → komisyon; "Kanal"/"Channel" rezervasyon no sayılmaz). Aynı sütun iki alana seçilirse uyarı çıkar. Elle yapılan sütun seçimleri, başlık imzasına göre `localStorage`'da saklanır — aynı başlıklı dosya tekrar yüklenince otomatik dolar (elle seçilmeyen alanlar yeniden tahmin edilir).
- Rezervasyon numarası sütunu içerikten de doğrulanır: iki dosya yüklenince, elle seçilmemişse, en çok ortak numara içeren sütunlar seçilir (PMS'in kendi numarası ile acente numarası ayrı sütunlardaysa). Fatura numaralarının yarısından azı PMS'te bulunursa uyarı ve varsa tek tıkla düzeltme önerisi çıkar.
- PMS'teki durum değerleri dosyadan listelenir; her birinin anlamı (stayed / cancelled / no-show) elle değiştirilebilir ve `localStorage`'da hatırlanır. Türkçe "İptal", "Gelmedi", "Gelmeyen", "Giriş yapmadı" kendiliğinden tanınır.
- Aynı rezervasyon numaralı birden çok PMS satırı (oda başına bir satır) toplanır: en az bir oda kaldıysa tutar = kalan odaların tutarı + iptal/no-show odalarında tahsil edilen ücret; hiçbiri kalmadıysa grup no-show/iptal sayılır ve ücretler toplanır.
- Aynı rezervasyon numaralı fatura satırları da (oda başına satır, bölünmüş konaklama, alacak satırı) toplanır; sonuçta rezervasyon başına tek satır görünür.
- Sınıflandırma: **Matched**, **Suspect**, **Not in PMS** (yalnızca faturada), **Not on invoice** (yalnızca PMS'te).
- Şüpheli nedenleri: `cancelled`, `no-show` (PMS'te iptal/no-show ama komisyon > 0), `stay mismatch` (faturadaki gece sayısı PMS'tekinden fazla),
  `base above PMS` (komisyon tabanı PMS tutarından yüksek), `rate mismatch` (sözleşme oranından **yüksek** oran; düşük oran şüpheli sayılmaz), `duplicate charge` (aynı satır faturada PMS'teki oda sayısından fazla ve toplam PMS tutarını aşıyor).
- Beklenen komisyon = oran × min(fatura tutarı, PMS tutarı). Oran: girilen sözleşme oranı; boşsa satırın kendi efektif oranı (o durumda oran kontrolü yapılmaz).
  İptal/no-show için yalnızca PMS'teki "tahsil edilen ceza/ücret" sütunu (isteğe bağlı) komisyona tabidir; sütun yoksa beklenen 0.
- Şüpheli satırları seçip tahmini fazla ödeme toplamı; seçili satırlar için 4 sütunlu itiraz CSV'si (rezervasyon no, neden, beklenen, kesilen) ya da kopyalanabilir itiraz metni (isteğe bağlı fatura no/dönem ve tesis adıyla). Fazla ödemesi olmayan şüpheli satırlar "tümünü seç"e girmez; elle seçilirse metinde ayrı, kredi istemeyen bölümde listelenir. Beklenen komisyon hesaplanamıyorsa CSV hücresi boş kalır.
- İtiraz takibi: şüpheli satırlar "To do / Disputed / Credited / Rejected" olarak işaretlenir (tek tek ya da "Mark as disputed" ile topluca); durum başına adet ve tutar gösterilir. İşaretli satırlar "tümünü seç"e girmez, böylece aynı itiraz iki kez gönderilmez; işaretlenen satır seçimden de çıkar. Son işaretleme ya da sıfırlama "Undo" ile geri alınır. Birden çok sekmede yapılan işaretler ve durum anlamları birleştirilir ve diğer sekmede hemen görünür.
- Sonuç tablosunda rezervasyon numarasıyla arama ve sıralama (numara, kesilen, beklenen, fazla ödeme). "Tümünü seç" yalnızca görünen satırlara uygulanır; filtre dışında kalan seçimler ayrıca bildirilir.
- Sözleşme oranının altında kesilen satırlar Matched kalır ama satırda not olarak yazılır.
- İndirilen CSV'de `=`, `+`, `-`, `@` ile başlayan metinler başına `'` eklenerek etkisizleştirilir (formül enjeksiyonu; düz negatif sayılar hariç).
- "Try with sample data" ile uydurma örnek verilerle (`lib/sample.ts`) tüm akış denenebilir.

## Stack ve gerekçe
Next.js (App Router) + TypeScript + Tailwind. **Prisma/SQLite yok:** MVP kapsamı sunucu tarafı depolamayı açıkça dışarıda bırakıyor;
dosyalar yalnızca tarayıcıda okunur, hiçbir veri sunucuya gitmez. Kalıcı olanlar: sütun eşlemeleri, durum anlamları, sözleşme oranı, para birimi, tesis adı ve itiraz işaretleri (rezervasyon numarasıyla) (`localStorage`).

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
- Tarih biçimi: `YYYY-MM-DD`, `GG.AA.YYYY`, `GG/AA/YYYY`, `AA/GG/YYYY`. Ay adlı tarihler de okunur (`1 Nov 2026`, `1 Kasım 2026`). Dosyada hiçbir kanıt yoksa gün/ay kabul edilir ve not gösterilir. İki haneli yıl yalnızca ay adlı tarihlerde okunur.
- Tamamen aynı iki PMS satırı (yanlışlıkla iki kez dışa aktarılmış) da oda sayılır ve toplanır; bu, "base above PMS" ve "duplicate charge" kontrollerini gevşetir. Böyle satır varsa PMS panelinde not çıkar.
- İtiraz işaretleri yalnızca rezervasyon numarasına bağlıdır: aynı rezervasyon sonraki faturada yeniden çıkarsa eski işaretiyle görünür. Başka tarayıcıya taşınmaz.
- Tek satırda birden çok oda gösteren PMS dökümünde faturadaki "oda-gece" sayısı gece sayısından büyük görünebilir (konaklama farkı).
- Tutarları artı, komisyonları eksi yazan bir alacak dekontu tek başına yüklenirse kesinti sanılır; panelde bunu söyleyen not çıkar.
- Birden çok para birimi ve vergi dahil/hariç tutar ayrımı yok.
