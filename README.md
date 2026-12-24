# Galeri Atlas

- **Canlı site:** https://harun-akcay.github.io/galeri-atlas/
- **GitHub deposu:** https://github.com/harun-akcay/galeri-atlas

## Sitenin amacı

Galeri Atlas, CEN303 Web Mobil Programlama dersinin final projesi olarak hazırlanan bir sanal sanat galerisidir. Cleveland Sanat Müzesi'nin (Cleveland Museum of Art) kamu malı yağlı boya tablolarını gösterir. Ziyaretçi tabloları arayabilir, konuya ve döneme göre süzebilir, beğendiklerini gerçek boyutlarıyla kendi duvarına asabilir.

Yalnızca HTML, CSS ve JavaScript ile yazıldı, framework veya kütüphane kullanılmadı. Bu site müzeyle bağlantılı değildir, bir öğrenci projesidir.

## Sayfalar

| Sayfa | Dosya | İçerik |
| --- | --- | --- |
| Galeri | `index.html` | Yana kayan beş yüzyıllık duvar (45 tablo, gerçek boyutlarıyla), arama, konu ve dönem filtresi, sıralama ve bütün tablolar |
| Tablo Detayı | `eser.html` | Seçilen tablonun büyük görseli, künyesi ve aynı yıllarda yapılmış tablolar |
| Duvarım | `koleksiyon.html` | Seçilen tabloların asıldığı duvar: sürükleyerek yerleştirme, duvar rengi, çerçeve; altında liste ve ressam filtresi. Tablolar sığmazsa duvar uzaklaşır, daha da çoksa yana kayar. Duvar boşken örnek bir duvar asılabilir |
| Ziyaret Planla | `ziyaret.html` | Sanal galeri turu talep formu ve form doldukça değişen bilet |

Dört sayfada da aynı menü, koyu tema düğmesi ve telefonda açılıp kapanan menü vardır. Galeri ve Duvarım sayfalarında tabloya tıklayınca tablo büyüyerek bir pencerede açılır. Pencerede tablo 170 cm boyunda bir kişinin yanında görünür, altında aynı yıllarda yapılmış tablolar durur. Kapat düğmesi, Esc ve tarayıcının geri tuşu pencereyi kapatır.

## Siteyi bilgisayarda açmak

Kurulum gerekmez, `index.html` dosyasına çift tıklamak yeterlidir. Tablolar API'den geldiği için internet bağlantısı gerekir.

## Kullanılan API

[Cleveland Museum of Art Open Access API](https://openaccess-api.clevelandart.org/): herkese açık ve ücretsizdir, anahtar gerektirmez. İstekler `js/api.js` dosyasındadır.

- **Liste:** yalnızca kamu malı (`cc0`), görseli olan yağlı boya tablolar istenir. Arama, dönem ve sayfalama adres parametreleriyle yapılır.
- **Konu filtresi:** API'de konu alanı olmadığı için her konunun İngilizce kelimeleri (natürmort için still, flowers, vase gibi) tabloların adında aranır. Kelimeler `js/veri.js` dosyasındadır. Konusu uyduğu halde adında bu kelimeler geçmeyen tablolar listeye girmez.
- **Hata durumu:** 15 saniyede yanıt gelmezse istek bırakılır, ekranda hata mesajı ve "Tekrar dene" düğmesi görünür.
- **Müzenin sunucusu kapalıysa:** `js/yedek.js` dosyasında kayıtlı 45 tablo kullanılır. Ana sayfadaki duvar hemen kurulur, 3 saniyede gelmeyen tablo kayıtlı bilgisiyle asılır. Liste, arama ve filtreler bu 45 tabloyla çalışır, bu tabloların detay sayfaları da açılır.

Müzeden İngilizce gelen uyruk, teknik ve bölüm bilgileri `js/ceviri.js` ile Türkçe gösterilir, nadir görülen birkaç teknik İngilizce kalır. Tablo adları özgün dilinde bırakıldı.

## Tarayıcıda saklanan bilgiler

Duvara asılan tablolar, yerleri, duvar rengi, çerçeve, son arama ve tema tercihi `localStorage` içinde, yalnızca kullanıcının kendi tarayıcısında saklanır. Ziyaret formu hiçbir yere gönderilmez.

## Gereksinimlerin karşılandığı yerler

| Gereksinim | Dosya ve satır |
| --- | --- |
| Ortak menülü en az 3 sayfa | Dört sayfada aynı menü: [`index.html:34`](index.html#L34), [`eser.html:31`](eser.html#L31), [`koleksiyon.html:34`](koleksiyon.html#L34), [`ziyaret.html:29`](ziyaret.html#L29) |
| Semantik etiketler | `header` [`index.html:21`](index.html#L21), `nav` [`index.html:34`](index.html#L34), `main` [`index.html:50`](index.html#L50), `section` [`index.html:51`](index.html#L51), `footer` [`index.html:139`](index.html#L139), `article` [`eser.html:50`](eser.html#L50) ve [`ziyaret.html:101`](ziyaret.html#L101) |
| Tek harici CSS dosyası | `css/style.css`, bağlandığı yer: [`index.html:9`](index.html#L9) |
| `:root` değişkenleri | [`css/style.css:5`](css/style.css#L5), koyu temanın renkleri [`css/style.css:65`](css/style.css#L65) |
| Flexbox | Üst bölüm ve menü [`css/style.css:205`](css/style.css#L205), yana kayan duvar [`css/style.css:369`](css/style.css#L369), filtreler [`css/style.css:922`](css/style.css#L922), tablo kartları [`css/style.css:1007`](css/style.css#L1007) |
| CSS Grid | Alt bölüm [`css/style.css:314`](css/style.css#L314), tablo penceresi [`css/style.css:739`](css/style.css#L739), form ve bilet [`css/style.css:1551`](css/style.css#L1551) |
| En az 2 kırılma noktası | 599px ve altı [`css/style.css:1726`](css/style.css#L1726), 600px [`css/style.css:1796`](css/style.css#L1796), 1024px [`css/style.css:1881`](css/style.css#L1881) |
| Mobil menü | Düğme [`index.html:27`](index.html#L27), açıp kapatan kod [`js/ortak.js:158`](js/ortak.js#L158) |
| Geçiş ve animasyon | Geçişler [`css/style.css:1952`](css/style.css#L1952), bilete basılan damga [`css/style.css:1691`](css/style.css#L1691), azaltılmış hareket tercihi [`css/style.css:2132`](css/style.css#L2132) |
| `:hover` ve `:focus` | Hover [`css/style.css:2000`](css/style.css#L2000), klavye odağı [`css/style.css:1969`](css/style.css#L1969), form alanının odağı [`css/style.css:2114`](css/style.css#L2114) |
| Harici JavaScript, `addEventListener` ile en az 3 olay türü | `click` [`js/ortak.js:141`](js/ortak.js#L141), `submit` [`js/galeri.js:378`](js/galeri.js#L378), `change` [`js/galeri.js:385`](js/galeri.js#L385), `input` [`js/form.js:212`](js/form.js#L212), `keydown` [`js/ortak.js:151`](js/ortak.js#L151), `pointerdown` [`js/duvarim.js:398`](js/duvarim.js#L398) |
| Diziden `createElement` ile içerik üretme | Öğe oluşturan yardımcı [`js/kart.js:6`](js/kart.js#L6), tablo kartı [`js/kart.js:134`](js/kart.js#L134), sabit veri dizisi [`js/veri.js:6`](js/veri.js#L6) |
| Arama ve filtreleme | Arama ve filtre olayları [`js/galeri.js:378`](js/galeri.js#L378), API isteği [`js/api.js:86`](js/api.js#L86), ressam filtresi [`js/koleksiyon.js:42`](js/koleksiyon.js#L42), konuların kelimeleri [`js/veri.js:120`](js/veri.js#L120) |
| `classList` kullanımı | Koyu tema [`js/ortak.js:133`](js/ortak.js#L133), asılı tablo düğmesi [`js/kart.js:88`](js/kart.js#L88) |
| `fetch` ile `async/await` | [`js/api.js:16`](js/api.js#L16), galeriyi yükleyen kod [`js/galeri.js:261`](js/galeri.js#L261) |
| Yükleniyor ve hata durumları | Yükleniyor [`js/galeri.js:84`](js/galeri.js#L84), hata ve "Tekrar dene" [`js/galeri.js:182`](js/galeri.js#L182), API kapalıyken kullanılan kayıtlı tablolar [`js/api.js:164`](js/api.js#L164) |
| `localStorage` | Okuma [`js/ortak.js:5`](js/ortak.js#L5), yazma [`js/ortak.js:16`](js/ortak.js#L16), duvarın düzeni [`js/duvarim.js:33`](js/duvarim.js#L33) |
| Form doğrulama | Kurallar [`js/form.js:29`](js/form.js#L29), hatayı alanın altına yazma [`js/form.js:79`](js/form.js#L79), `preventDefault` [`js/form.js:187`](js/form.js#L187), başarı mesajı [`js/form.js:164`](js/form.js#L164) |
| Güvenli yazdırma | API'den ve kullanıcıdan gelen yazılar yalnızca `textContent` ile yazılır: [`js/kart.js:14`](js/kart.js#L14). `innerHTML` hiç kullanılmadı. |

## Ekran görüntüleri

**Galeri, beş yüzyıllık duvar**

![Bordo duvarda yapıldıkları sırayla asılı tablolar ve altta dönem düğmeleri](img/ekran/galeri-duvari.jpg)

**Galeri, bütün tablolar**

![Arama kutusu, filtreler ve tablo kartları](img/ekran/butun-tablolar.jpg)

**Tablo penceresi**

![Büyüyen tablo, yanında gerçek boy karşılaştırması ve aynı yıllardan tablolar](img/ekran/tablo-penceresi.jpg)

**Tablo Detayı**

![Tablonun büyük görseli ve künyesi](img/ekran/tablo-detayi.jpg)

**Duvarım**

![Lacivert duvarda pirinç çerçeveli beş tablo ve 170 cm boyunda bir kişi](img/ekran/duvarim.jpg)

**Ziyaret Planla**

![Solda doldurulmuş form, sağda forma göre dolan bilet](img/ekran/ziyaret-bileti.jpg)

**Telefonda Duvarım ve açık menü**

![Telefon genişliğinde açık menü ve duvar](img/ekran/telefon.jpg)

## Yapay zekâ ve kaynak beyanı

Bu projede yapay zekâ aracı olarak Anthropic'in Claude'u kullanıldı.

| Aşama | Claude'un yaptığı | Benim yaptığım |
| --- | --- | --- |
| Planlama | Sayfa yapısı, iş sırası ve API seçenekleri için öneri hazırladı | Konuyu, API'yi ve planı seçtim |
| Tasarım | Renk, yazı tipi, yerleşim taslaklarını, logoyu ve ziyaretçi siluetlerini çizdi | Taslaklar arasından seçim yaptım, değişiklik istedim |
| Kod | HTML, CSS ve JavaScript kodunu adım adım yazdı ve denedi | Her adımı inceledim, onayladıktan sonra depoya eklettim |
| README | Metni yazdı | Okuyup onayladım |

Hazır şablon veya başka bir projenin kodu kullanılmadı.

- **Tablo bilgileri ve görselleri:** Cleveland Museum of Art Open Access (CC0)
- **Yazı tipleri:** [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda) ve [Figtree](https://fonts.google.com/specimen/Figtree), Google Fonts
