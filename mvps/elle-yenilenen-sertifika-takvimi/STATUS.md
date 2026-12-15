---
status: in-progress   # tester değiştirir: ready | ready-with-issues
day: 2
---
## Son oturum (2026-12-15)
- Build: geçti · Birim: 45/45 · E2E: 17/17 (+1 atlandı: `E2E_ONLINE=1` gerektiren example.com testi)
- **Ö1 düzeltildi** — "Verify" artık sonraki döngülerde eski sertifikayı "expected" göstermiyor:
  - Şema: `expectedFingerprint` → `currentFingerprint` (kullanımdaki sertifika) olarak yeniden adlandırıldı, `newFingerprint` (yerine geçecek sertifika) eklendi. Migration `20261215090000_split_fingerprints` eski veriyi korur (eski "expected" = tamamlanan yenilemeden sonra kullanımdaki sertifika); 1. gün şemalı bir DB'de denendi.
  - Karar kayıtta saklanmıyor; her gösterimde sertifikanın o günkü durumuna göre hesaplanıyor (`lib/fingerprint.ts` `judgeServed`): süresi geçmiş sertifika her zaman eski; pencere açıkken değiştirilen sertifika ya da bitişi ondan sonra olmayan sertifika eski; yerine geçecek parmak izi girilmemişse "Not confirmed" + gerekçe. Gerekçe cihaz satırında gösteriliyor.
  - Görev kartına "Replacement certificate's SHA-256 fingerprint" formu; "Complete renewal" bu parmak izini önceden dolduruyor, tamamlanınca kullanımdaki olur ve yerine geçecek alanı boşalır.
  - Testler: `tests/fingerprint.test.ts` (10 karar senaryosu), `e2e/renewal-cycle.spec.ts` (eski/yeni iki yerel TLS sunucusuyla tam döngü).
- **Y1 düzeltildi** — cihaz/müşteri adlarında `break-all`/`overflow-wrap:anywhere` (Tasks ve sertifika sayfası); 100 karakterlik boşluksuz adla 375 px e2e testi.
- **Y3 düzeltildi** — geçersiz `from`/`to` rapor parametreleri sayfada uyarıyla bildiriliyor (`readFilter` artık `lib/report.ts`'te, birim testli).
- Y2: değişiklik yok (tarayıcı `max` + sunucu kontrolü yeterli).
- Yeni: Tasks sayfasında müşteri filtresi (`/?client=`); filtreliyken "Complete renewal" gizli (diğer müşterilerin cihazları görünmüyor).

## Sıradaki işler
- Tester review'ındaki yeni maddeler.
- Sertifika silinirken kurulum kayıtlarını rapor için koruma seçeneği.
- IP ile girilen cihazlar için isteğe bağlı SNI alanı.

## Bilinen sorunlar
- Kimlik doğrulama yok; "Verify" sunucunun erişebildiği her adrese bağlanır (README'de uyarı).
- Bu sandbox'ta giden TLS trafiği bir proxy'den geçebiliyor; example.com için okunan parmak izi proxy ortamına göre değişebilir.
- Pencere kapalıyken kullanımdaki parmak izinden farklı ama daha yeni bir sertifika (ör. erken yenileme) "Serving old certificate" görünür; yenilemeyi "Complete renewal" ile kaydetmek gerekir.
