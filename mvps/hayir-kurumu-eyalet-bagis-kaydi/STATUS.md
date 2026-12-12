---
status: in-progress
day: 2
---
## Son oturum (2026-12-12)
- Build: geçti · Birim: 52/52 · E2E: 16/16
- **Ö1 düzeltildi:** FYE seçiliyken son dosyalamanın, dosyalama tarihinden önce biten en son mali yılı karşıladığı kabul ediliyor; sonraki son tarih bir sonraki mali yılın son tarihi (`lib/schedule.ts` `coveredFyYear`). Erken dosyalama artık "Overdue" olmuyor (CT 2026-03-15, FYE Aralık → 30 Nov 2027, "Later"). Geç dosyalama için kart üzerinde "This filing was for the fiscal year ending" seçimi (en fazla 2 yıl geriye); dosyalama tarihi değişince seçim sıfırlanır.
- **Ö2 düzeltildi:** Kural tablosuna `exemptionFiling` alanı eklendi: NY (CHAR500, her yıl), MD (Fund-Raising Notice, her yıl — resmî FAQ: "file a Fund-Raising Notice Form annually"), CT (bir kez), VA (bir kez, §57-60: "The letter of exemption shall remain in effect as long as the organization continues to solicit…"). Bu eyaletler eşik altındayken "Below threshold — exemption filing required" (sarı) etiketi + "To do" metni + kaynak linki. Tabloda "Exemption" kutusuyla muafiyet beyanı izlenebiliyor (kayıtla birbirini dışlar, tarih korunur): yıllık olanlar aynı son tarihle takvime ve .ics'e ("Charity exemption filing due: …") giriyor, gecikme cezası tahmini yok; tek seferlikler "One-time exemption filings done" grubunda.
- **Y1 düzeltildi:** `.ics` TEXT içinde `;` artık `\;` olarak kaçışlanıyor; test de düzeltildi.
- **Y2 düzeltildi:** Gelecek tarihli ya da 10 yıldan eski son dosyalama tarihi için alan altında uyarı; tarih hesaplamaya alınmıyor ("Missing last filing date" grubunda kalır).
- **Y3 düzeltildi:** `Nov 3, 2026`, `November 3, 2026 2:15 PM`, `Sept 30 2026`, `3 Nov 2026`, `03-Nov-2026` biçimleri okunuyor.
- JSON yedek biçimi aynı (version 1); eski yedekler (kind/fyCovered olmadan) geri yüklenebiliyor.
## Sıradaki işler
- Muafiyet ek koşulları için soru (ücretli bağış toplayıcı kullanıyor musunuz?) → etiketi buna göre ayarlama.
- Kayıt numarası alanı; kayıtlı eyalet için yenileme tarihini elle düzeltme (eyaletin bildirdiği tarih).
- Kural tablosunu genişletme (NJ, MI, TN vb. resmî sayfalar açılabildiğinde).
## Bilinen sorunlar
- Eşik son 12 ay üzerinden; eyaletler kendi mali/takvim yılını kullanır (arayüzde uyarı var).
- Mali yıl sonu seçilmezse FYE tabanlı eyaletlerde tarih yaklaşık (son kayıt + 12 ay, "approx.").
- MD muafiyet bildiriminin son tarihi Annual Update ile aynı varsayılıyor (FAQ "in lieu of the Annual Update" diyor, ayrı bir tarih belirtmiyor).
- Washington son tarihi "son iş günü" yerine ayın son günü.
- Massachusetts yenileme kuralı doğrulanamadı.
