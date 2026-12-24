// Eser kartını oluşturan fonksiyonlar. Kartlar galeri, detay ve koleksiyon
// sayfalarında aynı görünsün diye tek yerde yazıldı.

// Yeni bir HTML öğesi oluşturur. Yazı textContent ile eklenir,
// böylece API'den gelen metin HTML kodu olarak çalışamaz.
function ogeOlustur(etiket, sinif, yazi) {
  const oge = document.createElement(etiket);

  if (sinif) {
    oge.className = sinif;
  }

  if (yazi) {
    oge.textContent = yazi;
  }

  return oge;
}

// Simgelerin çizgileri, 24×24'lük bir alanda
const ARTI_SIMGESI = "M12 5v14M5 12h14";
const EKSI_SIMGESI = "M5 12h14";
const ONAY_SIMGESI = "M5 12.5l4.5 4.5L19 7.5";

// Satır içi SVG simgesi oluşturur. SVG öğeleri HTML'den ayrı bir ad alanında
// olduğu için createElement değil createElementNS gerekir.
function simgeOlustur(cizgi) {
  const SVG_ALANI = "http://www.w3.org/2000/svg";
  const simge = document.createElementNS(SVG_ALANI, "svg");
  const yol = document.createElementNS(SVG_ALANI, "path");

  simge.setAttribute("class", "simge");
  simge.setAttribute("viewBox", "0 0 24 24");
  // Düğmenin yazısı yeterli, ekran okuyucu simgeyi okumasın
  simge.setAttribute("aria-hidden", "true");
  yol.setAttribute("d", cizgi);
  simge.append(yol);

  return simge;
}

function detayAdresiOlustur(eser) {
  return "eser.html?id=" + encodeURIComponent(eser.id);
}

function gorselOlustur(eser) {
  const gorsel = document.createElement("img");
  // Ekrana yaklaşmayan görseller hemen inmesin (src'den önce yazılmalı)
  gorsel.loading = "lazy";
  gorsel.alt = eser.ad + ", " + eser.sanatci;
  gorsel.src = eser.gorsel;

  // Görsel açılamazsa kırık resim simgesi yerine yazı gösterilir
  gorsel.addEventListener("error", () => {
    gorsel.replaceWith(ogeOlustur("span", "gorsel-yok", "Görsel yok"));
  });

  return gorsel;
}

// Tablonun görseli; tıklanınca detay sayfasına gider
function gorselBaglantisiOlustur(eser, sinif) {
  const baglanti = ogeOlustur("a", sinif);
  baglanti.href = detayAdresiOlustur(eser);
  baglanti.append(gorselOlustur(eser));

  return baglanti;
}

// Müze etiketi: sanatçı, uyruk ve yıllar, eser adı ve yılı, teknik
function etiketOlustur(eser) {
  const etiket = ogeOlustur("div", "etiket");
  etiket.append(ogeOlustur("p", "sanatci", eser.sanatci));

  if (eser.uyruk) {
    etiket.append(ogeOlustur("p", "uyruk", eser.uyruk));
  }

  const baslik = ogeOlustur("h3", "eser-adi");
  const baglanti = ogeOlustur("a", "", eser.ad);
  baglanti.href = detayAdresiOlustur(eser);
  baslik.append(baglanti);

  if (eser.yil) {
    baslik.append(ogeOlustur("span", "yil", ", " + eser.yil));
  }

  etiket.append(baslik);

  if (eser.teknik) {
    etiket.append(ogeOlustur("p", "teknik", eser.teknik));
  }

  return etiket;
}

/* ---------- Koleksiyon düğmesi ---------- */
// Karttaki çerçevesiz düğme: solda simge, yanında yazı
function kartDugmesiOlustur(cizgi, yazi) {
  const dugme = ogeOlustur("button");
  dugme.type = "button";
  dugme.append(simgeOlustur(cizgi), ogeOlustur("span", "", yazi));

  return dugme;
}

// Düğmenin yazısını ve simgesini eserin koleksiyonda olup olmadığına göre ayarlar.
// Karttaki düğmede simge var, detay sayfasındakinde yalnızca yazı.
function koleksiyonDugmesiniGuncelle(dugme) {
  const ekli = koleksiyondaMi(Number(dugme.dataset.eserId));
  const yazi = dugme.querySelector("span") || dugme;

  yazi.textContent = ekli ? "Koleksiyona eklendi" : "Koleksiyona ekle";
  dugme.querySelector("path")?.setAttribute("d", ekli ? ONAY_SIMGESI : ARTI_SIMGESI);
  dugme.setAttribute("aria-pressed", String(ekli));
  dugme.title = ekli ? "Çıkarmak için tekrar bas" : "";
  dugme.classList.remove("kaydedilemedi");
}

// Düğmeyi verilen esere bağlar: her basışta eser eklenir ya da çıkarılır
function koleksiyonDugmesiniBagla(dugme, eser) {
  dugme.dataset.eserId = eser.id;
  koleksiyonDugmesiniGuncelle(dugme);

  dugme.addEventListener("click", () => {
    const onceEkliydi = koleksiyondaMi(eser.id);
    koleksiyonuDegistir(eser);
    koleksiyonDugmesiniGuncelle(dugme);

    // Tarayıcı kayda izin vermediyse durum değişmez; kullanıcı bunu bilsin
    if (koleksiyondaMi(eser.id) === onceEkliydi) {
      (dugme.querySelector("span") || dugme).textContent = "Kaydedilemedi";
      dugme.classList.add("kaydedilemedi");
    }
  });
}

function butunDugmeleriGuncelle() {
  document.querySelectorAll("[data-eser-id]").forEach(koleksiyonDugmesiniGuncelle);
}

// Koleksiyon başka sekmede ya da detay sayfasında değişmiş olabilir:
// storage diğer sekmeden, pageshow tarayıcının geri tuşundan sonra çalışır
window.addEventListener("storage", butunDugmeleriGuncelle);
window.addEventListener("pageshow", butunDugmeleriGuncelle);

/* ---------- Kart ---------- */
// Galeri kartındaki düğme eseri koleksiyona ekler
function eklemeDugmesiOlustur(eser) {
  const dugme = kartDugmesiOlustur(ARTI_SIMGESI, "Koleksiyona ekle");
  koleksiyonDugmesiniBagla(dugme, eser);

  return dugme;
}

// Parçaları birleştirip kartın tamamını döndürür.
// dugmeOlustur: kartın altındaki düğmeyi hazırlayan fonksiyon
function kartOlustur(eser, dugmeOlustur = eklemeDugmesiOlustur) {
  const kart = ogeOlustur("article", "eser-karti");
  kart.append(
    gorselBaglantisiOlustur(eser, "paspartu"),
    etiketOlustur(eser),
    dugmeOlustur(eser)
  );

  return kart;
}

/* ---------- Sergi kartı ---------- */
// Ana sayfada tablolar kırpılmaz, kendi oranlarında yan yana dizilir.
// CSS kartın genişliğini --oran değerinden hesaplar.
function oraniAyarla(kart, oran) {
  // Çok uzun ya da çok geniş tablolar sırayı bozmasın diye oran sınırlanır
  const sinirli = Math.min(2.4, Math.max(0.72, oran || 1));
  kart.style.setProperty("--oran", sinirli);
}

function sergiKartiOlustur(eser) {
  const kart = ogeOlustur("article", "sergi-karti");
  oraniAyarla(kart, eser.oran);

  const baslik = ogeOlustur("h3", "eser-adi");
  const baglanti = ogeOlustur("a", "", eser.ad);
  baglanti.href = detayAdresiOlustur(eser);
  baslik.append(baglanti);

  const kunye = ogeOlustur("p", "", [eser.sanatci, eser.yil].filter(Boolean).join(", "));
  const yazilar = ogeOlustur("div", "sergi-yazisi");
  yazilar.append(baslik, kunye);

  const alt = ogeOlustur("div", "sergi-etiketi");
  alt.append(yazilar, eklemeDugmesiOlustur(eser));

  kart.append(gorselBaglantisiOlustur(eser, "sergi-gorseli"), alt);
  // Görsele ya da ada tıklanınca tablo penceresi açılır (js/pencere.js)
  kart.querySelectorAll("a").forEach((baglanti) => pencereyeBagla(baglanti, eser, kart));

  return kart;
}

// Tablolar yüklenirken yerlerini tutan boş (iskelet) kart
function iskeletOlustur(oran) {
  const kart = ogeOlustur("div", "sergi-karti iskelet");
  oraniAyarla(kart, oran);
  // Ekran okuyucu boş kartları okumasın, "Tablolar yükleniyor…" yazısı yeterli
  kart.setAttribute("aria-hidden", "true");
  kart.append(
    ogeOlustur("div", "sergi-gorseli"),
    ogeOlustur("div", "iskelet-satir"),
    ogeOlustur("div", "iskelet-satir kisa")
  );

  return kart;
}
