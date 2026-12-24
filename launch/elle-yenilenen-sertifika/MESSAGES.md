# Ulaşma metinleri

`{...}` alanlarını doldurmadan gönderme. Her mesaj elle ve tek tek gönderilir. Bağlantıdaki `?r=` değeri başvurunun hangi mesajdan geldiğini gösterir.
Her e-postanın sonunda gerçek ad ve posta adresi (henüz şirket yok; varmış gibi yazma) ile "istemiyorsan yaz, bir daha yazmam" cümlesi bulunmalı.

## A: Sertifikalar hakkında yazmış firmalar
Önce yazılarını gerçekten oku ve ikinci cümleyi ona göre yaz.

**Subject:** Your post on certificate lifetimes

> Hi {name or team},
>
> I read your post on shorter certificate lifetimes. {One specific point from it that is relevant to manual installs.}
>
> I'm working on a tool for the certificates that can't be automated: firewalls, NAS boxes, printers. It gives your team one job per device, checks that the new certificate is live, and produces a work report for each client. There's a prototype but no customers yet.
>
> How do you track those installs today? If it's a problem, a two-minute demo is here: {URL}?r=mail-a
>
> {Full name}
> {Postal address}
> If you'd rather not hear from me, reply "no" and I won't write again.

## B: Güvenlik duvarı yöneten ya da genel MSP'ler

**Subject:** Who swaps your clients' firewall certificates?

> Hi {name or team},
>
> From 15 March 2027, new public TLS certificates can last 100 days at most, down from 200. For any client firewall or NAS you update by hand, that doubles the work.
>
> I'm working on a tool that gives your team one job per device, checks that the new certificate is live, and produces a report you can bill from. There's a prototype but no customers yet.
>
> Roughly how many devices do you still update by hand? You can try a sample here: {URL}?r=mail-b
>
> {Full name}
> {Postal address}
> If you'd rather not hear from me, reply "no" and I won't write again.

## Hatırlatma: 5 iş günü sonra, yalnızca bir kez

> Hi {name}, one last note on this. If hand-installed certificates aren't a problem for you, a one-word "no" would help me too. If they are, I'd like to hear how you handle them.

## Topluluk gönderisi (r/msp)
Üçüncü taraf rehberlere göre tanıtım yalnızca haftalık tanıtım başlığında serbest ve satıcı olduğunu belirtmek gerekiyor. Göndermeden önce subreddit'in güncel kurallarını oku.

> Vendor here, pre-launch. I'm building a tracker for certificates you still install by hand: one job per device, a check that the new certificate is live, and a report per client. It doesn't issue or deploy anything. The demo works without signing up: {URL}?r=rmsp
>
> I'd like to know whether you bill clients for these swaps or absorb the time.

## Yanıt verenle 15 dakikalık görüşme
Ürünü anlatmadan önce sor:
1. Son elle sertifika değişimini anlatır mısın? Kim yaptı, ne kadar sürdü?
2. Kaç müşteride, kaç cihazda elle yapıyorsunuz?
3. Yeni sertifika alınıp cihaza kurulmadığı için sorun yaşadınız mı?
4. Bu işi müşteriye fatura ediyor musunuz?
5. Bugün neyle takip ediyorsunuz, buna ne ödüyorsunuz?
6. Mart 2027'den sonra ne yapmayı planlıyorsunuz?

Sonra demoyu göster ve fiyatı söyle: "It will be $20 a month. Nothing to pay now. If the hosted version did what you just saw, would you subscribe when it opens?"

Evet derse yazılı onay iste:

> Thanks for the call. To confirm: you'd subscribe at $20 a month when the hosted version opens, for about {n} devices, as long as it {their must-have}. Is that right? No payment or contract now.

"Güzel fikir" talep sayılmaz. Bu e-postaya verilen yazılı "evet" sayılır.
