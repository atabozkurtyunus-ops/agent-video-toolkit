# Uzun filmlerin yayın ayarları (kullanıcı isteği, 01.01.2027)

Ana oturum, kullanıcının yükleme onayından sonra her uzun filmde bunların hepsini ayarlar ve sonunda tek tek kontrol eder. Onaysız yükleme ve yayın yok.

1. Başlık, açıklama, bölümler, etiketler: `videos/<film>/youtube.txt`
2. Kapak A, test için kapak B
3. Altyazı: `untertitel_de.srt`, dil Almanca
4. Oynatma listesi: youtube.txt içindeki öneri, son karar kullanıcının
5. Bitiş ekranı: BİR video ve abone düğmesi, başka bir şey yok. Filmde "Abonniere Alltag Klar" deniyor, düğme bu yüzden var. Başlangıç saati aşağıda. Yeri sağda, yazının altında (1080 yükseklikte 400'den aşağısı), Lena'nın yüzünü kapatmaz. Tıklama az olursa yalnız video denenir
6. Bitiş ekranındaki video: yayın günü bir önceki uzun film. Filmin sonunda adı geçen sonraki film yayına girince ona çevrilir
7. Bilgi kartı: bir tane, saati aşağıda, aynı videoya ya da oynatma listesine
8. Quiz ve bilgi kartı metni: youtube.txt
9. Sabit yorum: youtube.txt
10. "Değiştirilmiş veya sentetik içerik": Evet. "Çocuklara özel": Hayır
11. Planlama: aşağıdaki tarih, kullanıcı onayından sonra

| Film | Yayın | Bitiş ekranı | Önce gösterilecek | Sonra çevrilecek | Kart |
|---|---|---|---|---|---|
| Nebenkosten (2gXBYpL9noc) | 03.01. 12:00 | kontrol et | Was ändert sich 2027 | Rente, 07.01. | kontrol et |
| Rente | 07.01. 18:00 | 2:59 ile son | Nebenkosten | Telefon, 17.01. | 1:21 |
| Strom (bAQAV72IgFU) | 10.01. 12:00 | kontrol et | Nebenkosten | Torun, 14.01. | kontrol et |
| Torun (Frühstart-Rente) | 14.01. 18:00 | 2:15 ile son | Rente | Telefon, 17.01. | 1:24 |
| Telefon | 17.01. 12:00 | 3:03 ile son | Torun | Ev sahibi, 24.01. | 2:58 |
| Ev sahibi 3.273 euro | 21.01. 18:00 | film bitince | Nebenkosten | Ev sahibi anahtar, 24.01. | film bitince |
| Ev sahibi anahtar | 24.01. 12:00 | 2:36 ile son | Ev sahibi 3.273 euro | İlaç, 31.01. | 1:10 |
