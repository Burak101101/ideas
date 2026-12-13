---
status: in-progress
day: 3
---
## Son oturum (2026-12-13)
- Build: geçti · Birim: 61/61 · E2E: 18/18
- **Ö1 düzeltildi:** Muafiyet izlenen bir eyalette son 12 ayın bağışı limiti aşmışsa (`verdict === "register"`) `renewals()` artık `bucket: "register"`, `due: bugün`, `overLimitCents` döndürüyor (tek seferlik ve yıllık muafiyetler için; dosyalama tarihi girilmemiş olsa da). Takvimde en üstte "Action needed — register" grubu (tutar, limit metni, belge listesi); kartta kırmızı "Over the limit — register now." uyarısı ve "Registered" işaretleme yönlendirmesi; "One-time exemption filings done" grubuna girmiyor. `.ics`'e bugün tarihli "Charity registration needed: <eyalet>" olayı (tutar, limit, belgeler, harç, kaynak). Birim + E2E testleri eklendi.
- **Y1 düzeltildi (uyarı seçeneği):** Dosyalama mali yıl sonundan sonraki 3 ay içindeyse ve otomatik mali yıl seçiliyse kartta "Filed within 3 months of your fiscal year end…" uyarısı (`lib/schedule.ts` `filedSoonAfterFye`). Varsayılan değiştirilmedi; aksi hâlde FYE Aralık + Mart dosyalamasında önceki Ö1 (sahte "Overdue") geri gelirdi.
## Sıradaki işler
- Muafiyet ek koşulları için soru (ücretli bağış toplayıcı kullanıyor musunuz?) → etiketi buna göre ayarlama.
- Kayıt numarası alanı; kayıtlı eyalet için yenileme tarihini elle düzeltme (eyaletin bildirdiği tarih).
- Kural tablosunu genişletme (NJ, MI, TN vb. resmî sayfalar açılabildiğinde).
## Bilinen sorunlar
- Eşik son 12 ay üzerinden; eyaletler kendi mali/takvim yılını kullanır (arayüzde uyarı var). "Action needed — register" da bu yaklaşıma dayanır.
- Mali yıl sonu seçilmezse FYE tabanlı eyaletlerde tarih yaklaşık (son kayıt + 12 ay, "approx.").
- MD muafiyet bildiriminin son tarihi Annual Update ile aynı varsayılıyor (FAQ "in lieu of the Annual Update" diyor, ayrı bir tarih belirtmiyor).
- Washington son tarihi "son iş günü" yerine ayın son günü.
- Massachusetts yenileme kuralı doğrulanamadı.
