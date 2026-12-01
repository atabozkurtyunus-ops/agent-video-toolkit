---
name: indirim
description: Bir marka veya ürün görseli için aktif indirim kodlarını retailmenot.com, ma-reduc.com ve markanın kendi sitesinde arar, sadece okur ve raporlar. Kullanıcı /indirim yazınca çalışır.
argument-hint: "[marka adı] (boş bırakıp ürün görseli de ekleyebilirsin)"
disable-model-invocation: true
---

# İndirim kodu yakalama

Kaynak: @misserturan.ai'nin "İndirim Kodu Yakalama Promptu" (iki prompt, burada tek komut).

Girdi: `$ARGUMENTS`

## 1. Markayı belirle

- `$ARGUMENTS` doluysa marka odur. Başka bir şey sorma.
- Boşsa ve sohbette bir ürün görseli varsa görseldeki ürünü tanımla. Marka ve modeli net
  göremiyorsan tahmin etme: kullanıcıya sor ve cevabını bekle.
- İkisi de yoksa marka adını sor.

## 2. Siteleri sırayla gez

Elindeki tarayıcı veya web okuma aracıyla (Claude in Chrome, WebFetch, web-fetch agent):

1. retailmenot.com/stores → markayı ara → aktif kodları listele
2. ma-reduc.com → markayı ara → aktif kodları listele
3. [marka].com → "Code promo", "Offres", "Promotions" (Almanca sitede "Gutschein",
   "Angebote", "Rabatt") bölümünü kontrol et

Bir site açılmazsa (ağ izni yok, engel, hata) atla ve raporda hangisinin açılmadığını yaz.

## 3. Raporla

Her geçerli kod için bir satır:

| Kod | İndirim | Son kullanma tarihi | Kaynak site |
|---|---|---|---|

Kod bulamazsan: "Aktif kod bulunamadı" yaz.

## Kurallar

- Asla kod tahmin etme veya üretme. Sadece sayfada gördüğünü yaz.
- Süresi geçmiş ya da "expired" yazan kodları listeye alma.
- Hiçbir siteye giriş yapma, sepete ekleme, form doldurma. Sadece oku ve raporla.
- Kod bir "kodu göster" düğmesinin arkasındaysa ve düğmeye basmadan görünmüyorsa, bunu
  raporda belirt; düğmeye basmak için önce kullanıcıya sor.
