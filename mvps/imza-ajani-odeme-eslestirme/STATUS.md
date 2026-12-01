---
status: in-progress
day: 1
---
## Son oturum (2026-12-01)
- Build: geçti · Birim: 32/32 · E2E: 11/11
- Proje kuruldu (Next.js + TS + Tailwind, localStorage; Prisma yok — README'de gerekçe).
- MVP Kapsamı'nın 5 çekirdek özelliği de yapıldı: iş CRUD + durum, CSV içe aktarma (sütun eşleme, yalnızca gelenler, tekrar atlama), eşleştirme (tam tutar adayları, 2–3 işlik toplu ödeme önerisi, elle bölme, unassign), şirkete göre gecikmiş işler + ortalama ödeme süresi, JSON dışa/içe aktarma.
- Her kabul kriteri için e2e testi: `e2e/jobs`, `import`, `match`, `overdue`, `persistence`; ayrıca 375 px'te yatay taşma testi (`e2e/mobile`).

## Sıradaki işler
- Tester review'ındaki Kritik/Önemli maddeler.
- İsteğe bağlı: DD/MM/YYYY tarih biçimi seçeneği; şirket bazında "bu şirkete hatırlatma" için gecikmiş iş listesini kopyalama/CSV indirme.
- İsteğe bağlı: fazla ödeme ve borç silme (write-off) kaydı.

## Bilinen sorunlar
- Kombinasyon önerisi en fazla 3 iş / en yeni 80 açık iş ile sınırlı.
