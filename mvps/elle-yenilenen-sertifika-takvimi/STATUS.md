---
status: in-progress   # tester değiştirir: ready | ready-with-issues
day: 1
---
## Son oturum (2026-12-14)
- Build: geçti · Birim: 33/33 · E2E: 13/13 (+1 atlandı: `E2E_ONLINE=1` gerektiren example.com testi; elle çalıştırıldı, geçti)
- Proje kuruldu (Next.js + Prisma/SQLite). MVP Kapsamı'nın 5 çekirdek özelliğinin hepsi yapıldı:
  1. Sertifika + cihaz CRUD (müşteri, host:port, runbook, sorumlu)
  2. Ömür kuralları (200/100/47 gün, yürürlük tarihleriyle otomatik) → 24 aylık yenileme + DCV takvimi, müşteri × ay iş yükü tablosu, "Re-validation needed" etiketi
  3. Penceredeki sertifikalar için cihaz başına görev listesi, "Mark installed"/"Undo", kalan sayısı, "Complete renewal"
  4. "Verify": host:port'tan sunulan sertifikanın bitişi + SHA-256 parmak izi; beklenenden farklıysa "Serving old certificate"
  5. Müşteri + tarih aralığı raporu ve CSV indirme
- Her kabul kriteri için e2e testi: `e2e/certificates.spec.ts`, `calendar.spec.ts`, `tasks-report.spec.ts`, `verify.spec.ts`; 375 px yatay taşma testi `mobile.spec.ts`.

## Sıradaki işler
- Tester review'ındaki maddeler.
- Sertifika silinirken kurulum kayıtlarını rapor için koruma seçeneği.
- IP ile girilen cihazlar için isteğe bağlı SNI alanı.
- Görev listesinde müşteriye göre filtre.

## Bilinen sorunlar
- Kimlik doğrulama yok; "Verify" sunucunun erişebildiği her adrese bağlanır (README'de uyarı).
- Bu sandbox'ta giden TLS trafiği bir proxy'den geçebiliyor; example.com için okunan parmak izi proxy ortamına göre değişebilir (beklenenden farklı → "Serving old certificate" testi yine geçerli).
