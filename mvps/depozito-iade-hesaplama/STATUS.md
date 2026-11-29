---
status: in-progress
day: 3
---
## Son oturum (2026-11-29)
- Build: geçti · Birim: 29/29 · E2E: 22/22
- `reviews/2026-11-28.md` maddeleri:
  - **Ö1 düzeltildi:** "Delete" artık onay soruyor ("Delete Ben Carter's move-out? Its deductions will be removed too."; düzenlenen kayıtta kaydedilmemiş değişiklik varsa bu da mesajda belirtiliyor). İptal edilirse hiçbir şey silinmiyor. Onaylanırsa listenin üstünde `role="status"` bildirimi "Deleted X. Undo · Dismiss" çıkıyor; Undo kaydı tüm kesinti kalemleriyle geri koyuyor ve localStorage'a yazıyor; silinen kayıt editörde açıksa editör içeriği (kaydedilmemiş düzenlemeler dahil) de geri geliyor.
  - **Y1 düzeltildi:** tutarlarda sent kesri (`1500.555`, `1e-3`) artık sessizce yuvarlanmıyor; alan altında "Use at most 2 decimal places." hatası, Save kapalı.
  - **Y2:** yalnızca not olduğu için değişiklik yapılmadı.
- Yeni e2e: `delete.spec.ts` (iptal → kayıt kalıyor, reload sonrası da; onay + Undo → kalemler ve iade $1,150 geri; düzenlenen kaydın Undo'su düzenlemeleri geri getiriyor), `validation.spec.ts`'e ondalık testi. `list.spec.ts` silme adımı onayı kabul edecek şekilde güncellendi. Birim: `amount.test.ts`'e sent kesri testi (eski "12.345 → 12.35" beklentisi kaldırıldı).

## Sıradaki işler
- Tester review'ındaki yeni maddeler.
- Daha fazla eyalet (yalnızca resmi kaynağı doğrulanabilenler; Texas sayfası daha önce açılmadı).

## Bilinen sorunlar
- Arayüz etiketleri İngilizce: "Overdue" = süre geçti, "Due soon" = yaklaşıyor.
- Kaydedilmemiş düzenlemeler uyarıyla korunuyor ama taslak olarak saklanmıyor; kullanıcı uyarıyı onaylayıp yenilerse kaybolur.
- Silme geri alma yalnızca son silinen kayıt için ve sayfa açıkken geçerli; yenilemeden sonra Undo yok.
- Mobilde (375px) sabit alt çubuk bazı form alanlarını kaydırana kadar kapatıyor (review Y2, not).

## Yeniden açılış (2026-11-24)
`ready` kuralı sıkılaştırıldığı için yeniden açıldı ve kuyruğa (priority 1) geri kondu. Proje yeniden kurulmadı; `reviews/2026-11-23.md`'deki Ö1, Ö2 ve Y7 gün 2'de düzeltildi.
