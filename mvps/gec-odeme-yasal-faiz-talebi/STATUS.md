---
status: in-progress
day: 2
---
## Son oturum (2026-12-17)
- Build: geçti · Birim: 41/41 · E2E: 18/18
- **Ö1 düzeltildi:** Talep yazısının panelinde "Your details" alanları var: ad, işletme adı, adres/iletişim ve ödeme bilgisi.
  Bunlar localStorage'da saklanıyor (`lib/sender.ts`; gün 1'deki düz ad anahtarı otomatik taşınıyor). Her yazı artık
  "Calculate as of" tarihiyle tarihli, başında gönderen bilgisi var. Resmi talep "within 14 days" yerine somut bir son ödeme
  tarihi veriyor ("by 30 December 2026 (14 days from the date of this letter)"). Ödeme bilgisi girildiyse yazıya "Payment details" satırı ekleniyor.
- **Y1 düzeltildi:** Ödeme tarihi fatura tarihinden önce ya da as-of tarihinden sonra olamaz; satırda hata gösteriliyor (`lib/validate.ts`).
- **Y2 düzeltildi:** Müşteri adı 120, fatura no 40 karakterle sınırlı (`maxLength` + doğrulama). Tablo hücrelerinde uzun kelimeler sarıyor.
- **Y3 düzeltildi:** Son uyarıda "Despite previous reminders" yalnızca "I have already sent reminders" işaretlenince yazılıyor.
- **Y4 düzeltildi:** İşletme adı varsa yazılar "we", yoksa "I" ile yazılıyor (üç kademede de tutarlı).
- **Y5 düzeltildi:** Vadesi gelmemiş faturada oranın altında "estimate" notu var. Referans tarihi henüz gelmediyse tooltip bunu söylüyor.
- **Y6 / fatura düzenleme:** "Edit" ile fatura forma yükleniyor, "Save changes" ile güncelleniyor. Mükerrer kontrolü düzenlenen
  faturayı hariç tutuyor. Kayıtlı ödeme tarihi yeni fatura tarihinden önce kalırsa düzenleme reddediliyor.
- Form doğrulaması bileşenden `lib/validate.ts`'e taşındı (birim testli).

## Sıradaki işler
- Elle vade tarihi girme seçeneği (terms yerine doğrudan tarih).
- Birden çok faturayı tek talep yazısında birleştirme (aynı müşteri).
- Masaüstünde işlem düğmelerinin satırda sarmasını azaltma (artık 4–5 düğme var; menüye toplanabilir).
- CSV'den geri yükleme (şu an yalnızca dışa aktarma var).

## Bilinen sorunlar
- Veriler yalnızca bu tarayıcıda; temizlenirse kaybolur (CSV yedeği önerilir).
- Bank Rate tablosu elle güncellenmeli (`lib/late.ts`).
- s.5A(2A) makul tahsil masrafları desteklenmiyor.
