# CertRounds: talep testi

**Soru:** MSP'ler elle yenilenen sertifikaların takibi için para öder mi?
**Durum (2026-12-24):** Sayfa yayında. Hiçbir mesaj gönderilmedi. Form çalışıyor. Sıradaki iş: 5 Ocak 2027 gönderimleri.

## Dosyalar
- `site/index.html`: tanıtım sayfası, denenebilir örnek, iş yükü hesabı, başvuru formu
- `prospects.csv`: 35 aday firma, kaynak ve iletişim sayfasıyla (A = konu hakkında yazmış, B = güvenlik duvarı yönetiyor ya da genel BT yapıyor, C = uygunluğu zayıf)
- `OUTREACH-A.md`: A listesindeki 7 firma için hazır, kişiye özel mesajlar
- `MESSAGES.md`: e-posta, topluluk ve görüşme metinleri

## Takvim
| Tarih | İş |
|---|---|
| 4 Ocak 2027'ye kadar | Aşağıdaki yayın listesini tamamla |
| 5–8 Ocak | A listesine yaz, yanıtlara göre metni düzelt |
| 11–15 Ocak | B ve C listesine, topluluklara yaz |
| 18–22 Ocak | Hatırlatmalar ve görüşmeler |
| 26 Ocak | Karar |

Tatil haftasında gönderim yok. 26 Ocak'tan 15 Mart 2027'ye 48 gün kalıyor.

## Karar kuralı
| 26 Ocak'taki sonuç | Karar |
|---|---|
| Fiyatı bilerek en az 5 firmadan yazılı "açılınca abone olurum" | SaaS'ı tamamla, şirket ve ödeme işini başlat |
| 2–4 yazılı onay, ya da elle değişimden zaman veya para kaybettiğini anlatan en az 5 firma | Teklifi değiştir, 2 hafta daha dene |
| Bunların altı | Dur, `hayir-kurumu-eyalet-bagis-kaydi` için aynı testi yap |

Şirket olmadığı için ön ödeme alınmıyor. Yazılı onay, ödemeden zayıf bir kanıttır; bu yüzden eşik 3 yerine 5.

35 soğuk mesajdan 5 onay zor bir hedef. Topluluk gönderileri ve tanıdık tavsiyesi bu yüzden plana dahil. Hiç yanıt gelmezse bu talep olmadığını kanıtlamaz; önce mesajın ulaştığını kontrol et.

## Haftalık ölçüm
Gönderilen, yanıt, görüşme, başvuru (`source` alanına göre), yazılı onay.

## Yayından önce
- [x] Ad: CertRounds. 2026-12-24'te `certrounds.com` ve `.app` RDAP'ta kayıtlı görünmüyordu, `certrounds.netlify.app` boştu, web aramasında aynı adlı ürün çıkmadı. Marka taraması yapılmadı.
- [x] İletişim e-postası: `certrounds@gmail.com` (kullanıcı teyit etti). Alan adı alınınca `hello@` adresine geçilir.
- [x] Fiyat: ayda 20 $ (2026-12-24). Ön ödeme ve iade sözü yok.
- [x] `CONFIG`: iletişim e-postası ve işletmeci adı (Burak) girildi
- [x] Gizlilik metni sayfada (taslak; 12 ay içinde silme sözü veriyor)
- [x] Yayında: https://certrounds.netlify.app (2026-12-24; dışarıdan açılıyor, form Netlify tarafından tanınmış)
- [x] Deneme başvurusu Netlify paneline düştü (kullanıcı doğruladı, 2026-12-24)
- [ ] Toplu e-posta kurallarını hedef ülke için kontrol et. Listede e-posta ilk olarak yalnızca ABD ve Birleşik Krallık'ta öneriliyor, diğerlerinde iletişim formu. Bu bir tedbir, hukuki görüş değil.

Prototip uygulama (`mvps/elle-yenilenen-sertifika-takvimi`) bu testte internete açılmaz: girişi yok ve doğrulama özelliği verilen her adrese bağlanıyor. Sayfadaki örnek bu yüzden sahte veriyle, tarayıcı içinde çalışıyor.
