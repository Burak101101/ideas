# A listesi: firmaya özel mesajlar

Hazırlandı: 2026-12-24. Hiçbiri gönderilmedi. Sıra, uygunluğa göre.

**Göndermeden önce:** Yazıyı kendin de oku; yanıt verirlerse konuşabilmelisin. E-postalarda `{POSTA ADRESİ}` yerini doldur. Bağlantıyı ancak formun deneme başvurusu Netlify'a düştükten sonra gönder. Yanıt gelmezse 5 iş günü sonra bir kez hatırlat (en altta).

---

## 1. Emerge IT Solutions (ABD) — form
- **Neden ilk:** Ek sertifika işini müşteriye harcanan zamana göre fatura ettiklerini yazmışlar. Ocakta müşterilerine hatırlatma da gönderecekler.
- **Yazı:** https://emergeits.com/blog/your-ssl-certificates-are-about-to-expire-a-lot-more-often-ssl-certificate-renewal/
- **Form:** https://emergeits.com/contact-emerge/
- **Konu (varsa):** Billing certificate reinstalls by the hour

> Hi Emerge team,
>
> I read your post on certificate lifetimes, including the part about billing extra certification and validation work on a time-and-materials basis. Most posts on this skip the billing question.
>
> I'm building CertRounds for the certificates people still install by hand. It gives your team one job per device, checks that the new certificate is live, and produces a report per client to bill from. It's a prototype with no customers yet.
>
> How do you record that time today: tickets, a spreadsheet, something else?
>
> There's a short demo here, no sign-up needed: https://certrounds.netlify.app/?r=emerge
>
> Burak
> certrounds@gmail.com

## 2. iFeeltech (ABD, Miami) — e-posta
- **Neden:** Yenilenen sertifikanın her zaman kullanılan sertifika olmadığını ayrı bir bölümde anlatmış. Doğrulama özelliğimiz tam bunun için.
- **Yazı:** https://ifeeltech.com/blog/ssl-certificate-200-day-limit-small-business (yazar: Nandor Katai, kurucu)
- **Adres:** info@ifeeltech.com
- **Konu:** Your point about renewed certificates not in use

> Hi Nandor,
>
> Your 200-day certificate checklist has a section on why a renewed certificate isn't always the one in use. The standby firewall example is one I hadn't seen anyone else mention.
>
> I'm building CertRounds around that gap, for devices you still update by hand. Your team gets one job per device, and a check shows which certificate the device is really serving. Finished jobs go into a report for each client. It's a prototype with no customers yet.
>
> How often do you find a client device still serving the old certificate?
>
> There's a short demo here, no sign-up needed: https://certrounds.netlify.app/?r=ifeeltech
>
> Burak
> {POSTA ADRESİ}
> If you'd rather not hear from me, reply "no" and I won't write again.

## 3. Platinum Systems (ABD, Wisconsin) — e-posta
- **Neden:** Cihaza özel kurulum adımlarının yazılı olmasını ve kurulum sonrası testi öneriyorlar. İkisi de prototipte var.
- **Yazı:** https://www.platinumsystems.net/what-is-certificate-management-and-why-can-expired-certificates-cause-outages/
- **Adres:** info@platinumsystems.net
- **Konu:** Renewing a certificate vs deploying it

> Hi Platinum Systems team,
>
> Your article on expired certificates says "renewing a certificate is not always the same as deploying it." I think that's the part most reminder tools miss.
>
> I'm building CertRounds for certificates that are still installed by hand. Each device gets its own job with the install steps attached, then a check that the new certificate is live. Finished work goes into a report per client. It's a prototype with no customers yet.
>
> Where do you keep the install steps for each client's firewall or server today?
>
> There's a short demo here, no sign-up needed: https://certrounds.netlify.app/?r=platinum
>
> Burak
> {POSTA ADRESİ}
> If you'd rather not hear from me, reply "no" and I won't write again.

## 4. The NetSys Group (ABD, New York) — e-posta
- **Neden:** Elle yenilenen cihazların listesini çıkarmışlar ve yönetilen ağ hizmeti veriyorlar.
- **Dikkat:** Otomatikleşmeyen cihazlar için özel CA ya da ters vekil öneriyorlar. "Bize gerek yok" diyebilirler; bu da değerli bir yanıt.
- **Yazı:** https://www.netsysgroup.com/blog/ssl-certificate-lifetime-changes-smb (yazar: Joe Laboy)
- **Adres:** info@netsysgroup.com
- **Konu:** The devices left after you automate

> Hi Joe,
>
> Your post on certificate lifetimes lists where the work really lands: VPN portals, Remote Desktop gateways, NAS boxes, door controllers, printers. You suggest a private CA or a reverse proxy for whatever can't use ACME.
>
> In practice, how many client devices are still left to update by hand after that?
>
> I ask because I'm building CertRounds for that remainder. It gives your team one job per device, checks that the new certificate is live, and produces a report per client. It's a prototype with no customers yet, so "almost none" would be a useful answer too.
>
> There's a short demo here, no sign-up needed: https://certrounds.netlify.app/?r=netsys
>
> Burak
> {POSTA ADRESİ}
> If you'd rather not hear from me, reply "no" and I won't write again.

## 5. Inmove IT Solutions (İspanya) — form
- **Neden:** Yenilemenin kurulumu garanti etmediğini ve her sertifikanın bir sorumlusu olması gerektiğini yazmışlar.
- **Yazı:** https://www.inmoveit.com/en/ssl-tls-certificates-are-getting-shorter-how-to-prevent-outages-caused-by-a-missed-renewal/
- **Form:** https://www.inmoveit.com/en/contact/
- **Konu (varsa):** Checking that a renewed certificate was installed

> Hi Inmove team,
>
> In your article on shorter certificates you write that renewing a certificate doesn't guarantee it was deployed, and that each one needs a named owner. I agree with both.
>
> I'm building CertRounds for the devices that still need a manual install. Each device gets a job with an owner, then a check that the new certificate is live, and the finished work goes into a report per client. It's a prototype with no customers yet.
>
> Do you check each device after a renewal today, and if so, how?
>
> There's a short demo here, no sign-up needed: https://certrounds.netlify.app/?r=inmove
>
> Burak
> certrounds@gmail.com

## 6. Peace of Mind IT (Avustralya) — form
- **Neden:** Müşterilerini elle takipten otomatik yönetime geçiriyorlar.
- **Dikkat:** Zaten bir sertifika yönetim aracı kullanıyorlar. Satıştan çok, otomasyonun dışında ne kaldığını öğrenmek için yaz.
- **Yazı:** https://www.peaceofmindit.com.au/post/ssl-tls-certificate-lifespan-changes-how-they-impact-your-business
- **Form:** https://www.peaceofmindit.com.au/contact
- **Konu (varsa):** Devices that can't be automated

> Hi Peace of Mind IT team,
>
> I read your post about moving clients from manual tracking to automated certificate management. What do you do with the devices that can't be automated, such as an older firewall, a NAS or a printer?
>
> I'm building CertRounds for those. It gives your team one job per device, checks that the new certificate is live, and produces a report per client. It's a prototype with no customers yet, so I'm trying to learn how common the problem is.
>
> There's a short demo here, no sign-up needed: https://certrounds.netlify.app/?r=peaceofmind
>
> Burak
> certrounds@gmail.com

## 7. Oreon IT (Birleşik Krallık) — e-posta
- **Neden:** Sertifikanın bir web formuna yapıştırıldığı cihazları ayrı bir grup olarak ele almış.
- **Dikkat:** Bulut ve Kubernetes ağırlıklı bir firma, müşteri olma ihtimali düşük. Teknik görüş almak için iyi.
- **Yazı:** https://www.oreonit.com/tls-certificate-lifetimes-100-days-automation/ (yazar: Fahri Cap)
- **Adres:** info@oreonit.com
- **Konu:** Step 3 of your certificate guide

> Hi Fahri,
>
> I liked that Step 3 of your certificate guide lists what isn't automatic, including appliances and VPNs "where a certificate is pasted into a web form."
>
> I'm building CertRounds for that group. It gives a team one job per device, checks which certificate the device is really serving, and produces a report per client. It's a prototype with no customers yet.
>
> Do your clients still have many of these, or is it a handful of leftovers?
>
> There's a short demo here, no sign-up needed: https://certrounds.netlify.app/?r=oreon
>
> Burak
> {POSTA ADRESİ}
> If you'd rather not hear from me, reply "no" and I won't write again.

---

## Yazısı okunamayan iki firma
Siteleri otomatik erişimi engelliyor (403), bu yüzden özel metin yazılmadı.
- **Empower IT:** https://www.empowerit.com.au/ssl-certificate-guide-australia/
- **Intellect IT:** https://www.intellectit.com.au/automated-47-day-ssl-certificate/

Yazıyı tarayıcıda aç ve metnini sohbete yapıştır. Arama sonucunda görünen başlığa bakıp okumuş gibi yazma.

## Hatırlatma: 5 iş günü sonra, bir kez
Aynı e-postaya yanıt olarak gönder. Formdan yazılanlara hatırlatma gönderme.

> Hi {ad}, one last note on this. If hand-installed certificates aren't a problem for you, a one-word "no" would help me too. If they are, I'd like to hear how you handle them.
>
> Burak
