---
status: in-progress
day: 1
---
## Son oturum (2026-12-11)
- Build: geçti · Birim: 41/41 · E2E: 11/11
- Proje kuruldu (Next.js + TS + Tailwind, localStorage; Prisma yok — gerekçe README'de).
- Çekirdek 1: CSV yükleme + sütun eşleme ekranı + son 12 ay eyalet bazlı tutar/adet tablosu; örnek CSV (`public/example-donations.csv`, 24 satır, CT/NY/TX + kapsam dışı satırlar).
- Çekirdek 2: 12 eyaletlik kural tablosu (resmî kaynak linkli; muafiyet limiti, harç, gecikme ücreti, yenileme kuralı, belgeler) ve "Registration recommended / Below threshold / Not in rule table" etiketleri.
- Çekirdek 3: "Registered" işareti + son kayıt tarihi → sonraki yenileme, belge listesi, harç. Mali yıl sonu seçilirse "FYE + N ay" kuralları uygulanır.
- Çekirdek 4: Overdue / 90 gün / Later takvimi, düz aylık ücretli eyaletlerde tahmini gecikme cezası.
- Çekirdek 5: `.ics` indirme, localStorage kalıcılığı, JSON dışa/içe aktarma, tüm verileri silme.
- Tüm kabul kriterleri için E2E testi var (CT 13 ay → gecikmiş + $25; 10 ay → 90 gün; .ics VEVENT; yenileme sonrası kalıcılık; JSON geri yükleme).
## Sıradaki işler
- Muafiyet ek koşulları için soru (ücretli bağış toplayıcı kullanıyor musunuz?) → etiketi buna göre ayarlama.
- Eyalet başına "muafiyet beyanı yapıldı" durumu ve kayıt numarası alanı.
- Kural tablosunu genişletme (NJ, MI, TN vb. resmî sayfalar açılabildiğinde).
- Kayıtlı eyalet için yenileme tarihini elle düzeltme (eyaletin bildirdiği tarih).
## Bilinen sorunlar
- Eşik son 12 ay üzerinden; eyaletler kendi mali/takvim yılını kullanır (arayüzde uyarı var).
- Mali yıl sonu seçilmezse FYE tabanlı eyaletlerde tarih yaklaşık (son kayıt + 12 ay, "approx.").
- Washington son tarihi "son iş günü" yerine ayın son günü.
- Massachusetts yenileme kuralı doğrulanamadı.
