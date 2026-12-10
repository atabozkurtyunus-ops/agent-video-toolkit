# Alltag Klar: devir notu (10.12.2026)

Bu dosya, bulut oturumunda yapılan işi yerel oturumun devralması için. Önce bunu oku, sonra
`plans/2026-12-abone-plani.md` ve `learnings.md`.

## Kurallar (değişmez)

- Kullanıcıyla Türkçe konuş, kısa yaz. Kanal içeriği Almanca, "du".
- Hiçbir şeyi onaysız YÜKLEME ya da YAYINLAMA. Yüklemede her zaman `--privacy private --publish-at`.
- Kişisel kanal içeriğini commit etmeden önce sor.
- Her rakamı, tarihi ve yasa maddesini resmi kaynaktan kontrol et ve "abgerufen am" tarihi yaz.
  Kesinleşmemiş şeyi kesin gibi söyleme (ör. 2027 Regelsatz, Kindergeld, Grundfreibetrag; Bundesrat 18.12).
- Ekrandaki ve açıklamadaki her yeni metni `uv run tools/copy_lint.py --text "..."` ile kontrol et.
- Yayında olan videolara dokunma (Strom 7.12, Krank im Urlaub 8.12, Frühstart 9.12, Vermieter 10.12, Riester 11.12).
- Dublaj ayarı: "Otomatik seslendirmeye izin ver" açık, "Manuel olarak yayınla" seçili. Değiştirme.

## Ses

- Standart ses: Alltag Klar tasarlanmış Qwen3 sesi (9.12.2026'dan beri). Stimme A artık kullanılmıyor.
- Komut: `uv run tools/voiceover.py --provider qwen3 --brand alltag-klar --cloud modal --script <txt> --output <mp3>`
- Referans: `brands/alltag-klar/assets/voice-design-ref.wav`. Silme.
- Zamanlama: Whisper (`--extra whisper`, model small, language de, word_timestamps) ile kelime zamanları al,
  cümle başlangıçlarını kelime sayısına göre hizala. Hizalamanın tutup tutmadığını render'dan sonra kontrol et.
- Sayıları yazıyla yaz (fünfzehnhundert, dreitausendfünfhundert). Whisper "1.500" yerine "500" duyabiliyor.

## Video üretimi (Remotion, Shorts 1080x1920)

- Kaynak: `brands/alltag-klar/videos/<klasör>/` (Grundsicherung, Umtausch, Flug, Fristen 2027).
- Bileşen parçaları: `SourceCard.tsx` (resmi sayfanın cümlesi sarı işaretlenir), `Sfx.tsx` (klik/fiş/kalem),
  `source_shot.cjs` (sayfa görüntüsü ve satır kutuları), `kit/README.md`.
- Ses efektleri: `videos/sfx/` (earshot: click.wav, whoosh_fast.wav, pen.wav). Yeni ses için:
  `uvx --from "git+https://github.com/Leonxlnx/earshot@7a7f7c5c70d4a763a1eca4b3666af7c77e313f97" earshot make "<tarif>" -o x.wav`
- Render: `npx remotion render src/Root.tsx <Kompozisyon> out/<ad>.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
- QC: `uv run tools/qc.py --render <mp4> --fix` (-14 LUFS). "İlk 12 sn'de kesme yok" uyarısı bilinen yanlış alarm.
- Başlık: 60 karakter altı, rakam içeren. `python3 .claude/skills/yt-package/title.py --title "..."`.
- Shorts kapağı: DİKEY 1080x1920 PNG. YouTube'un `--thumbnail` aracı 1280x720 bekliyor; Shorts kapağını yüklemeden sonra Studio'dan ekle.

## Yükleme

- Araç: `tools/youtube_upload.py`. Giriş bir kez: `uv run --extra youtube tools/youtube_upload.py --auth --account default`
  (client_secret.json toolkit kökünde; Google Cloud'da YouTube Data API v3 açık olmalı).
- Komut örneği (12.12):
  `uv run --extra youtube tools/youtube_upload.py --video <mp4> --description-file <youtube.txt> --title "Jobcenter-Termin verpasst? Ab dem 2. Mal 30 % weniger" --category 27 --default-language de --privacy private --publish-at 2026-12-12T19:00:00Z`
- 20:00 Berlin kışın 19:00 UTC.
- Oynatma listesi ID'leri doğrulanmadı (devir özetindekiler kısa görünüyor). Studio'dan kontrol et.
- "Veränderte oder synthetische Inhalte" sorusu açık. Kullanıcı karar verir; `--synthetic-media` varsayılan değil.
- Bulut oturumu YouTube'a bağlanamaz, yükleme sadece yerel makinede yapılır.

## Durum (10.12.2026)

| Tarih | Video | Dosya | Durum |
|---|---|---|---|
| 12.12 20:00 | Jobcenter-Termin verpasst? (Grundsicherung) | grundsicherung-12-12-pen.mp4, -youtube.txt, -cover-9x16.png | Kullanıcı: yüklendi, kontrol edildi ("hepsi doğru") |
| 13.12 20:00 | Geschenk umtauschen? | umtausch-13-12-pen.mp4, -youtube.txt, -cover-9x16.png | Hazır, yüklenmedi |
| 14.12 (tarih senin) | Flug zu spät? | flug-14-12-sfx.mp4 (sfx sürümü), flug-14-12-youtube.txt | Hazır, yüklenmedi, kaynak EUR-Lex açılmadı |
| 27–29.12 (tarih senin) | 2027: 6 Dinge für dein Geld | fristen-2027-sfx.mp4, youtube.txt | Hazır, tarih seçilmedi, Kindergeld satırı 18.12 sonrası güncellenecek |

MP4 ve PNG dosyaları depoda YOK (gitignore). Sohbetteki dosya kartlarından indirilmeli.

## Açık işler

- 13.12 yüklemesi, 14.12 ve Fristen tarihleri.
- Flug: "Entschädigung 400 € Mittelstrecke" tablosu tam kontrol edilmeli (Verbraucherzentrale, EUR-Lex).
- Kindergeld/Grundfreibetrag (Bundesrat 18.12).
- Krankenkasse Zusatzbeitrag: "wird teurer" genellemesi yok (BMG: 2,9 %, 2026 ile aynı).
- Frühstart-Rente: rückwirkend ab 2026 (Bundesrat 20.11.2026). Düzeltildi.
- Abone planı: `plans/2026-12-abone-plani.md`.
- PC'deki git deposu bozuktu ("unable to read tree"); temiz klon öner.
