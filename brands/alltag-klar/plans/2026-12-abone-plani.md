# Alltag Klar: Abone planı ve açık işler

Başlangıç: 9 Aralık 2026. Her oturumun başında bu dosyayı oku; biten maddeyi [x] yap ve tarih yaz.

## Neden

9.12.2026 itibarıyla (herkese açık veriler, yt-dlp): 19 yayında Short, toplam yaklaşık 6.150 izlenme, 3 abone.
İzlenme kanalın yaşına göre normal (her Short ilk gün 200–400). Eksik olan abone: izleyiciye geri gelmesi için
bir sebep verilmiyor. En iyi gidenler: 3 Dinge bis 31. Dezember (1.000), Vertrag verlängert? (896),
Geld vom Finanzamt zurück? (447), Wohnung kündigen? (416).

## Abone planı (sırayla)

1. [ ] **Veri: hangi video abone getirdi?** Studio → Analytics → İçerik → video → Abone kazanımı. En çok
   abone getiren 3 videonun ekran görüntüsü. Sonraki kararlar buna göre.
2. [ ] **Kapanış: yarına vaat.** Her Short'un sonu: "Morgen: [gerçek konu]. Folge mir, dann verpasst du es
   nicht." ve ardından yorum sorusu. Yalnızca o konu gerçekten çıkacaksa. İlk uygulandığı video: 12.12.
3. [ ] **Seri: "Ab 1.1.2027".** Ayrı oynatma listesi aç. Her bölümde üstte "Teil X". Her bölümün ilgili
   videosu bir öncekini göstersin.
4. [ ] **30.12 uzun video ile bağ.** Seri bölümlerinin kapanışına: "Alle Änderungen 2027 in einem Video:
   am 30. Dezember." Yayından sonra Shorts'ların ilgili videosu uzun video olsun.
5. [ ] **Kanal sayfası** (Studio'da yaklaşık 10 dk):
   - Kanal açıklaması:
     "Geld, Behörden und Papierkram in Deutschland, einfach erklärt. Jeden Tag um 20 Uhr ein Short: eine Frist
     oder eine Regel, und was du jetzt tun musst. Jede Zahl mit Quelle in der Beschreibung."
   - En üstte seri oynatma listesi.
6. [ ] **Her yoruma cevap.** Taslakları yt-comment ile Claude hazırlar, kullanıcı gönderir.
7. Yapılmayacak: "abone olursan şunu gönderirim" gibi abone karşılığı ödül (YouTube kurallarına takılabilir).
8. **Ölçü:** iki hafta boyunca video başına abone kazanımı. 23.12.2026'da bak.

## Her yeni videoda (öğrenilenlerden, bkz. ../learnings.md)

- Kaynak kartı: resmi sayfanın ilgili cümlesi ekranda, söylendiği anda sarı (kit: ../kit/).
- Başlık her bölümde değişsin, ikinci satır sarı (izin/olumlu: yeşil).
- Başlık en fazla 60 karakter, içinde rakam; hashtag'ler açıklamaya.
- Açıklamada kaynak linkleri ve "abgerufen am".
- Ses: 9.12.2026'dan itibaren HER videoda Alltag Klar tasarlanmış sesi (brands/alltag-klar/voice.json,
  `--provider qwen3 --brand alltag-klar`). Stimme A artık kullanılmıyor. Ses tekrar değişmesin.

## Hazır bekleyen videolar ve kartlar

| Ne | Durum | Yayından önce |
|---|---|---|
| **Grundsicherung Short** ("Jobcenter-Termin verpasst? Ab dem 2. Mal 30 % weniger"), 35 sn | Render hazır, ses standart (tasarlanmış marka sesi). Paket: grundsicherung-12-12-paket.zip | 12.12 20:00 yükle |
| **Fristen 2027 Short** ("Ab Januar: 6 Dinge für dein Geld 2027"), 33,5 sn | Render hazır (tasarlanmış marka sesi), kaynaklar 9.12.2026 | Tarih seç (öneri 27–29.12); "Alle Details am 30. Dezember" ancak uzun video kesinse; ses standart (kullanıcı 9.12'de onayladı); Bundesrat 18.12 sonrası "Noch offen" satırını güncelle |
| **Geschenk umtauschen Short** ("Geschenk umtauschen? Online 14 Tage, im Laden kein Recht"), 31 sn | Render hazır, standart ses, kaynaklar 9.12.2026 (BGB) | 13.12 20:00 yükle; 12.12 videosu bunu vaat ediyor |
| **Fristen 2027 kartı** (4:5 ve 9:16) | Hazır, Stand 9.12.2026 | Kullanım: Short (yukarıda), 30.12 videosunun içerik listesi, YouTube gönderisi ("Beiträge" açıksa), ileride Fristen-Liste |

Kaynak dosyaları: `brands/alltag-klar/videos/` (commit edildiyse). Videoların kendisi oturum makinesinde durur;
makine kapanınca silinir, o yüzden kullanıcıya gönderilen kopyalar esas.

## Açık işler

- [ ] **12.12 Grundsicherung:** ses standart, yeniden seslendirme gerekmiyor. Yükle ve 12.12 20:00'ye zamanla
  (telefondan ya da PC oturumundan; bu bulut oturumunda YouTube girişi yok).
- [x] **13.12 "Geschenk umtauschen"** hazır (9.12.2026), yüklenmesi bekliyor. 12.12 videosu bunu vaat ediyor.
- [ ] 14.12 ve sonrası için konular: PLAN-KW50/51 PC'de; kullanıcıdan alınacak.
- [ ] 10.12 Vermieter ve 11.12 Riester'ı kaynak kartıyla yeniden yapmak (isteğe bağlı; eskileri ancak yenisi
  zamanlandıktan sonra sil). Yayındaki videolara (7.12, 8.12, 9.12) dokunma.
- [ ] İlgili video: her video yayına girdiği akşam Studio'da ayarlanır (zamanlanmış videoda seçilemiyor).
- [ ] "Veränderte oder synthetische Inhalte" sorusu: yapay zekâ sesi için YouTube kuralını kontrol et.
- [ ] Oynatma listesi ID'lerini Studio'dan doğrula (devir özetindekiler kısa görünüyor).
- [ ] ElevenLabs ücretsiz planla yapılmış 14 video (20.11–3.12): ticari lisans durumu.
- [ ] PC'deki git deposu bozuk ("unable to read tree"); bu haftanın dosyaları commit edilmedi.
- [ ] Kindergeld ve Grundfreibetrag videoları: Bundesrat 18.12 kararından sonra.
- Not (uzun video oturumu, 9.12.2026): ortalama Zusatzbeitrag 2027 = %2,9, 2026 ile aynı (BMG, BAnz AT
  30.10.2026 B5). "Krankenkasse wird teurer" genellemesi yapılmasın; bu oturumda ayrıca doğrulanmadı.
- Düzeltme (9.12.2026): Frühstart-Rente geriye dönük 2026 başından geçerli (Bundesrat 20.11.2026,
  bundesregierung.de/breg-de/suche/fruehstartrente-2449404). Kart ve Short buna göre düzeltildi.

## Para kazanma (bilgi, 9.12.2026)

YouTube Help'e göre şu an: 1.000 abone + (son 90 günde 10 milyon Shorts izlenmesi veya son 12 ayda 4.000 saat
uzun video). Shorts akışı izlenmeleri 4.000 saate sayılmaz. YouTube blogunda 1.2.2027'den yeni başvurular için
daha yüksek eşik yazıyor (arama sonucunda görüldü, resmi sayfa açılıp doğrulanmadı). Sonuç: gelir için uzun
videolar (30.12 ile başlar) ve YouTube dışı gelir (affiliate, ileride bir Fristen-Liste).
https://support.google.com/youtube/answer/72851
