# Galeri Atlas

- **Canlı site:** https://harun-akcay.github.io/galeri-atlas/
- **GitHub deposu:** https://github.com/harun-akcay/galeri-atlas

## Sitenin amacı

Galeri Atlas, CEN303 Web Mobil Programlama dersinin final projesi olarak hazırlanan bir sanal sanat galerisidir. Cleveland Sanat Müzesi'nin (Cleveland Museum of Art) kamu malı yağlı boya tablolarını gösterir. Ziyaretçi tabloları arayabilir, konuya ve döneme göre süzebilir, beğendiklerini kendi koleksiyonuna ekleyebilir.

Yalnızca HTML, CSS ve JavaScript ile yazıldı, framework veya kütüphane kullanılmadı. Bu site müzeyle bağlantılı değildir, bir öğrenci projesidir.

## Sayfalar

| Sayfa | Dosya | İçerik |
| --- | --- | --- |
| Galeri | `index.html` | Giriş duvarı, arama, konu ve dönem filtresi, sıralama ve bütün tablolar |
| Tablo Detayı | `eser.html` | Seçilen tablonun büyük görseli ve künyesi |
| Koleksiyonum | `koleksiyon.html` | Beğenilen tablolar ve ressam filtresi |
| Ziyaret Planla | `ziyaret.html` | Sanal galeri turu talep formu |

Dört sayfada da aynı menü, koyu tema düğmesi ve telefonda açılıp kapanan menü vardır.

## Siteyi bilgisayarda açmak

Kurulum gerekmez, `index.html` dosyasına çift tıklamak yeterlidir. Tablolar API'den geldiği için internet bağlantısı gerekir.

## Kullanılan API

[Cleveland Museum of Art Open Access API](https://openaccess-api.clevelandart.org/): herkese açık ve ücretsizdir, anahtar gerektirmez. İstekler `js/api.js` dosyasındadır.

- **Liste:** yalnızca kamu malı (`cc0`), görseli olan yağlı boya tablolar istenir. Arama, dönem ve sayfalama adres parametreleriyle yapılır.
- **Konu filtresi:** API'de konu alanı olmadığı için seçilen konunun İngilizcesi arama metnine eklenir. Bu yüzden sonuçlar arasında başka konular da çıkabilir.
- **Hata durumu:** 15 saniyede yanıt gelmezse istek bırakılır, ekranda hata mesajı ve "Tekrar dene" düğmesi görünür.

Tablo adları ve bilgileri müzeden İngilizce gelir.

## Tarayıcıda saklanan bilgiler

Koleksiyon, son arama ve tema tercihi `localStorage` içinde, yalnızca kullanıcının kendi tarayıcısında saklanır. Ziyaret formu hiçbir yere gönderilmez.

## Gereksinimlerin karşılandığı yerler

Kod tamamlandığında dosya ve satır numaralarıyla eklenecek.

## Ekran görüntüleri

Kod tamamlandığında eklenecek.

## Yapay zekâ ve kaynak beyanı

Bu projede yapay zekâ aracı olarak Anthropic'in Claude'u kullanıldı.

| Aşama | Claude'un yaptığı | Benim yaptığım |
| --- | --- | --- |
| Planlama | Sayfa yapısı, iş sırası ve API seçenekleri için öneri hazırladı | Konuyu, API'yi ve planı seçtim |
| Tasarım | Renk, yazı tipi, yerleşim taslaklarını ve logoyu çizdi | Taslaklar arasından seçim yaptım, değişiklik istedim |
| Kod | HTML, CSS ve JavaScript kodunu adım adım yazdı ve denedi | Her adımı inceledim, onayladıktan sonra depoya eklettim |
| README | Metni yazdı | Okuyup onayladım |

Hazır şablon veya başka bir projenin kodu kullanılmadı.

- **Tablo bilgileri ve görselleri:** Cleveland Museum of Art Open Access (CC0)
- **Yazı tipleri:** [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda) ve [Figtree](https://fonts.google.com/specimen/Figtree), Google Fonts
