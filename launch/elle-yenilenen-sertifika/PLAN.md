# Hand Renewals: talep testi

**Soru:** MSP'ler elle yenilenen sertifikaların takibi için para öder mi?
**Durum (2026-12-24):** Hazırlık bitti. Hiçbir mesaj gönderilmedi, sayfa yayında değil.

## Dosyalar
- `site/index.html`: tanıtım sayfası, denenebilir örnek, iş yükü hesabı, başvuru formu
- `prospects.csv`: 35 aday firma, kaynak ve iletişim sayfasıyla (A = konu hakkında yazmış, B = güvenlik duvarı yönetiyor ya da genel BT yapıyor, C = uygunluğu zayıf)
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
| En az 3 ön ödeme | SaaS'ı tamamla |
| 1–2 ön ödeme, ya da elle değişimden zaman veya para kaybettiğini anlatan en az 5 firma | Teklifi değiştir, 2 hafta daha dene |
| Bunların altı | Dur, alınan ödemeleri iade et, `hayir-kurumu-eyalet-bagis-kaydi` için aynı testi yap |

35 soğuk mesajdan 3 ödeme zor bir hedef. Topluluk gönderileri ve tanıdık tavsiyesi bu yüzden plana dahil. Hiç yanıt gelmezse bu talep olmadığını kanıtlamaz; önce mesajın ulaştığını kontrol et.

## Haftalık ölçüm
Gönderilen, yanıt, görüşme, başvuru (`source` alanına göre), ön ödeme.

## Yayından önce
- [ ] Ad: "Hand Renewals" çalışma adı. `handrenewals.com` RDAP'ta kayıtlı görünmüyor (2026-12-24); satın alırken ve marka kaydında tekrar kontrol et.
- [ ] Fiyat ve iade sözünü onayla: ayda 39 $, 3 ay peşin 117 $, 15 Mart 2027'de yayında değilse tam iade. Bu bağlayıcı bir taahhüt.
- [ ] `site/index.html` içindeki `CONFIG`: form adresi (JSON POST kabul eden ve başka alan adından isteğe izin veren bir servis), iletişim e-postası, işletmeci adı
- [ ] Gizlilik metni: form kişisel veri topluyor
- [ ] Ödeme bağlantısı: şirketin bulunduğu ülkeyi destekleyen bir sağlayıcı. Sayfada ödeme alınmıyor, bağlantı başvurana elle gönderilir.
- [ ] Statik barındırma, ardından yayındaki sayfadan gerçek bir deneme başvurusu
- [ ] Toplu e-posta kurallarını hedef ülke için kontrol et. Listede e-posta ilk olarak yalnızca ABD ve Birleşik Krallık'ta öneriliyor, diğerlerinde iletişim formu. Bu bir tedbir, hukuki görüş değil.

Prototip uygulama (`mvps/elle-yenilenen-sertifika-takvimi`) bu testte internete açılmaz: girişi yok ve doğrulama özelliği verilen her adrese bağlanıyor. Sayfadaki örnek bu yüzden sahte veriyle, tarayıcı içinde çalışıyor.
