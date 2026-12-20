# Rakip analizi: izlenme alacak ama rakiplerin boş bıraktığı konular

Tarih: 20.12.2026. Yöntem:
- 53 temel konu yazıldı (kira, bakım, iş, devlet, belge…). YouTube otomatik tamamlamasından her biri için en çok aranan 6 ifade alındı. Toplam 299 arama ifadesi çıktı.
- Her ifade için YouTube'daki ilk 10 sonuç okundu. Bakılanlar:
  - **Talep:** ilk 10 videonun medyan izlenmesi.
  - **Arz:** ilk 10'da son 6 ayda çıkmış video sayısı.
  - **Büyük kanal sayısı:** FinanzNerd, Finanzfluss, GegenHartz, Pott, smartsteuer, Finanztip, WBS.
  - **Sonuçların yaşı.**
- Ayrıca 10 rakip kanalın son 30 videosu okundu: hangi konular kanal medyanının 2–36 katı izlendi?
- Ham veri: `scratchpad/gap/cache.json`, `rows.json`, `channels_videos.json` (kalıcı değil).

## 1. Kalabalık olanlar (girmeyelim)

| Konu | Son 6 ayda video | Büyük kanal | Not |
|---|---|---|---|
| Pflegegeld / Pflege 2027 / Verhinderungspflege 2027 | 10/10 | 4 | GegenHartz 414k, betaCare 203k. Önceki "dar Pflege videosu" önerim yanlıştı. |
| Stromsteuer 2027 | 9–10/10 | 0 | Çok yeni video var, talep düşük (medyan 16–29k) |
| Wohngeld 2027 / Kürzung | 9–10/10 | 2–3 | |
| Minijob 2027 | 10/10 | 1 | smartsteuer 461k |
| Steuererklärung (genel, Elster) | 2–4/10 | 6–9 | Finanzfluss baskın |
| "Was ändert sich 2027" | çok | çok | 20.12 videomuz burada boğuldu |

## 2. Boşluklar: talep var, rakip yok veya eski

| Sıra | Konu (arama ifadesi) | Medyan izlenme ilk 10 | En yeni güçlü video | Büyük kanal | Değerlendirme |
|---|---|---|---|---|---|
| 1 | **Arbeitslos melden online / Arbeitslosengeld beantragen** | 24k–43k (en iyi: 110k, 87k) | 24–48 ay önce (BA kendi videosu 48 ay) | 0 | Her yıl yüz binlerce kişi arıyor. Adım adım rehber eski. Sen bu süreci şu an bizzat yaşıyorsun: gerçek deneyim. |
| 2 | **Führerschein umtauschen: Frist 19.1.2027** (2002–2004 tarihli ehliyetler) | 29k–66k | rentenbescheid24 208k (1 ay), Stimme des Alters 59k, ADAC 27k | 0 | Tarih kesin (FeV Anlage 8e, kontrol 20.12.2026). Talep kanıtlı ama son 1 ayda 3 orta video çıktı. Acil: en geç 5.1'de yayında olmalı. |
| 3 | **Personalausweis aufs Handy / Online-Funktion / EUDI-Wallet** | 32k–68k (en iyi 160k, 137k, 108k) | 12–24 ay önce | 0 | Cüzdan 2.1.2027'de başlıyor (Bundesrat). Adım adım EUDI videosu henüz yok. Şart: uygulama gerçekten çıkmış olmalı, kontrol 2.1'de. |
| 4 | **Heizkostenverteiler ablesen / Nebenkostenabrechnung prüfen (Mieter)** | 37k–94k | 36–108 ay önce (üretici videoları) | 0–1 | Kira kanalın en güçlü konusu (Shorts). Yan gider faturası Şubat–Mayıs döneminde geliyor. |
| 5 | **Rente beantragen: Schritt für Schritt** | 50k | 48–72 ay önce | 0 | Kalıcı konu, yaşlı izleyici. Pott'un en büyük videoları da bu kitleye. |
| 6 | Kündigung durch Arbeitgeber: was tun? | 33k | 42–84 ay | 0 | 1 numarayla birleşebilir. |
| 7 | Wohnberechtigungsschein / Wohngeldantrag ausfüllen | 19k–28k | 30–48 ay | 0 | Form doldurma, kolay görselleştirilir. |
| 8 | Lohnsteuerklassen einfach erklärt | 40k–78k | 48–72 ay | 2–3 (eski) | Kalıcı, ama vergi detayları dikkat ister. |

## 3. Rakip kanallardan dersler (kanal medyanının kaç katı)

- **Pott** (medyan 247k): "Wenn dein Partner stirbt, passieren mit eurem Konto 2 Dinge" 3,3x, "Unbekannte Nummer, 3 Sekunden Stille" 2,9x. Bunlar haber değil, gündelik hayatta karşılaşılan durumlar.
- **GegenHartz** (medyan 109k): Schwerbehinderung 4,5x, Witwenrente 2,1x, Erwerbsminderungsrente. Belirli bir kesime hitap eden net konular.
- **smartsteuer** (medyan 18k): mahkeme kararları 36x ve 7x, "Minijobber 2027" 25x, "Mieter so nicht zahlen" 5,4x.
- **Finanztip/Finanzfluss**: yatırım ve Altersvorsorgedepot. Bizim kitlemiz değil.
- **Ortak nokta:** Bu kanalların hiçbiri sade Almanca (A2–B1) konuşmuyor; başlıklar büyük harf ve şok dilinde. Bizim farkımız: sakin, kolay Almanca, adım adım ve resmi kaynakla.

## 4. Öneri

**Ocak'ın 1. uzun videosu:** "Führerschein umtauschen: Frist 19. Januar 2027"
- Süresi kısa (5–6 dk). Malzeme hazır, sadece maliyet ve adımlar resmi kaynaktan kontrol edilecek.
- 2–3 Ocak'ta yayında olmalı. 19.1'e kadar arama zirve yapacak.
- Riski: son 1 ayda 3 orta büyüklükte video çıktı. Farkımız 2002–2004 kuşağına özel olması ve adım adım anlatması.

**Ocak'ın 2. uzun videosu:** "Arbeitslos melden: Schritt für Schritt online"
- Kalıcı bir konu. Rakip yok, en yeni güçlü video 2 yıllık.
- Kendi deneyiminden ekran adımları (kişisel veri olmadan) videoyu çok değerli yapar.
- Zaman baskısı yok, aylarca aranır.

**2.1.2027'den sonra:** "Personalausweis aufs Handy: EUDI-Wallet einrichten". Sadece uygulama gerçekten yayındaysa.

**"Neu seit 1. Januar" videosu:** Aynı kalabalık aramaya giriyor. Hazır olduğu için çöpe atmayalım:
- Ya kısa bir sürüm olarak yayınlansın.
- Ya da bölümleri (Kindergeld ohne Antrag, Ausweis ab 70, Tabak) Shorts'a dönüştürülsün.

**Her uzun videoyla birlikte:** 2–3 Short, hepsi "İlgili video" ile uzun videoya bağlı.
