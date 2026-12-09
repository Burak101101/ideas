---
slug: cbam-esik-tonaj-takibi
found: 2026-12-09
category: green-tech
source: auto
---
# CBAM 50 ton eşiği için yıllık ithalat tonaj takibi

## Sorun
AB'ye az miktarda çelik/alüminyum/gübre/çimento ürünü ithal eden küçük şirketler, CBAM muafiyetinin (yıllık kümülatif 50 ton net kütle) altında kalıp kalmadıklarını farklı gümrük müşavirlerinin ve kargo firmalarının kendi adlarına verdiği beyannamelerden elle toplayarak izlemek zorunda. Eşik aşıldığında o yılın tüm ithalatı kapsama giriyor ve eşiği aşacak sevkiyattan *önce* yetkili CBAM beyancısı statüsü gerekiyor; geç fark etmek geriye dönük yükümlülük ve tedarikçiden aylar süren emisyon verisi toplama demek.

## Kanıtlar
- https://traderoute-eu.com/cbam-50-tonne-threshold-confirmed-october-2026/ — "All consignments are added together, including those declared for you by indirect representatives." / "Go over, and you need the status of authorised CBAM declarant before the goods that take you past the limit are imported." (2 Ekim 2026; sayfa doğrulandı)
- https://cargolinked.com/guides/cbam-definitive-period-2026-importer-guide — "Track cumulative mass by CN code from January, or you will discover you needed authorisation in retrospect." Küçük ithalatçıların eşiğin altında olduğunu belgeleyebilmesi gerektiği; AB dışı üreticilerin emisyon verisini "often have neither the data nor a reason to prioritise your request." (sayfa doğrulandı)
- https://eur-lex.europa.eu/legal-content/en/ALL/?uri=CELEX:32025R2083 — Tüzük (AB) 2025/2083: importer başına, takvim yılı başına kümülatif 50 ton net kütle eşiği; elektrik ve hidrojen hariç (arama özeti, doğrulanmadı).
- https://www.flexport.com/blog/cbam-update-a-welcome-break-for-small-importers/ — küçük ithalatçılar için eşik değişikliği (arama özeti, doğrulanmadı).

Ödeme isteği işareti: ücretli kurumsal CBAM yazılımları var (ör. bir danışmanlık firmasının CBAM modülü Standard kademe €990/ay, 3 yıl minimum sözleşme — https://www.sap.com/turkey/products/scm/partners/pwc-solutions-gmbh-carbon-border-manager-check-your-value-chains-cbam-module.html, arama özeti, doğrulanmadı); eşiği yanlış hesaplamanın maliyeti tüm yılın emisyonlarına yükümlülük.

## Hedef kullanıcı
AB'de yerleşik, yılda birkaç ile birkaç yüz ton arası CBAM kapsamındaki ürünü (cıvata, vida, alüminyum profil, çelik boru, gübre vb.) birden çok müşavir/kargo firması üzerinden ithal eden küçük toptancı, üretici ve e-ticaret şirketleri; ayrıca bu müşterilere hizmet veren küçük gümrük müşavirlikleri.

## Mevcut çözümler ve eksikleri
- Kurumsal CBAM raporlama yazılımları (büyük danışmanlık/ERP eklentileri) — €990/ay ve üzeri, 3 yıl sözleşme (yukarıdaki link) — emisyon beyanı odaklı; eşik altında kalmaya çalışan küçük ithalatçı için pahalı ve gereksiz.
- Ücretsiz CBAM rapor oluşturucular (arama özetinde "plans starting at €0" diye geçen bir sürdürülebilirlik bulutu) — beyan hazırlığına odaklı; çoklu müşavir beyannamelerinden CN koduna göre kümülatif tonaj toplama ve "eşiğe X ton kaldı" uyarısı bulunamadı (veri yok).
- Tablolar — her müşavirden gelen beyanname dökümlerinin elle birleştirilmesi; aynı sevkiyatın çift sayılması ve CN kodu kapsam hataları.
- Resmî bir AB eşik takip aracı bulunamadı (arama sonucu, veri yok).

Çözüm fikri (kendi tasarımımız): müşavir/kargo beyanname dökümlerini (CSV/PDF) içe al → CBAM kapsamındaki CN kodlarını işaretle → yıl içi kümülatif tonaj, eşiğe kalan miktar ve tahmini aşım tarihi → aşım riski olduğunda yetkili beyancı başvurusu ve tedarikçi emisyon verisi isteme kontrol listesi; eşik altında kalındığını gösteren yıllık belge çıktısı.
