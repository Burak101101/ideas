# Commons Check — kiracı için yıllık ortak gider (CAM) denetimi

ABD'de NNN kirayla dükkân/ofis kiralayan küçük işletmeler için: sözleşme şartlarını bir kez kaydeder, ev sahibinin yıllık CAM
mutabakatını bu şartlarla karşılaştırır, itiraz son tarihini sayar ve itiraz mektubu taslağı üretir. Arayüz İngilizcedir.

## Ne yapıyor
- **Sözleşme:** kiracı ve bina alanı (ya da sözleşmede yazan pay %'si), kontrol edilebilir gider tavanı, hariç kalemler, itiraz süresi, mektup için taraflar ve adresler.
- **Mutabakat:** gider satırları tek tek ya da tablodan yapıştırılarak girilir; önceki yılın kalem adları kopyalanabilir.
- **Kontroller:** hariç kalem, tavan aşımı, yanlış pay oranı, listelenen giderlerle açıklanamayan tutar. Bulguların toplamı her zaman "talep edilen − doğru pay" farkına eşittir; ev sahibinin zaten düştüğü tutar eksi satır olarak görünür.
- **Son tarih:** kalan gün, liste üzerinde ≤14 gün ve geçmiş vurgusu; bildirim tarihi girilince sayaç durur.
- **Mektup:** düzenlenebilir, kopyalanabilir, yazdırılabilir. Rakamlar düzenlemeden sonra değişirse uyarır.
- **Yedek:** JSON indirme ve geri yükleme.

## Hesap kuralları
- Doğru pay = pay oranı × (toplam − hariç kalemler − tavan aşımı).
- Tavan aşımı = hariç olmayan kontrol edilebilir giderler − önceki yılın toplamı × (1 + tavan). Önceki yıl elle girilir; boşsa aynı kiranın bir önceki yıl mutabakatından alınır. İkisi de yoksa "kontrol edilmedi" uyarısı çıkar.
- Satır adı, hariç kalemin bütün kelimelerini içeriyorsa eşleşir (büyük/küçük harf, sıra ve çoğul eki önemsiz). Kısmi benzerlik yalnızca ipucudur; satır elle "Excluded" / "Allowed" yapılabilir.
- Vergi, sigorta, su/elektrik/gaz ve kar kalemleri "kontrol edilemez" tahmin edilir; kutuyla değiştirilir.
- 1 doların altındaki açıklanamayan fark yuvarlama sayılır.
- Okunamayan tutar varsa sonuç ve mektup gösterilmez.

## Stack ve gerekçe
Next.js (App Router) + TypeScript + Tailwind. **Prisma/SQLite yok:** MVP kapsamı sunucu tarafı depolamayı dışarıda bırakıyor; veri yalnızca tarayıcının `localStorage`'ında durur, sunucuya gitmez.

## Çalıştırma
```bash
cp .env.example .env   # ortam değişkeni gerekmiyor
npm ci
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest
npm run test:e2e             # Playwright (port 3152'de kendi sunucusunu kurar)
```
Tarayıcı yolu: `PW_CHROMIUM` (varsayılan `/opt/pw-browsers/chromium`). `npx prisma migrate deploy` bu projede gerekmez.

## Ortam değişkenleri
Yok.

## Eksikler / sınırlar
- Kümülatif tavan, brüt-yukarı (gross-up) ve yönetim ücreti hükümleri hesaplanmaz.
- Yılın yalnızca bir kısmında kiracı olunan (oranlanmış) yıllar desteklenmez.
- Sözleşme şartları yıla göre ayrılmaz: alan ya da tavan değiştirilirse eski yılların sonucu da değişir.
- Son tarih takvim günüyle sayılır; tatil ve hafta sonu ayarı yoktur.
- Yalnızca ABD sayı biçimi (`12,345.67`). Hukuki danışmanlık değildir.
