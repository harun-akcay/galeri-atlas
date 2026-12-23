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

// Paspartu içindeki görsel; tıklanınca detay sayfasına gider
function paspartuOlustur(eser, detayAdresi) {
  const baglanti = ogeOlustur("a", "paspartu");
  baglanti.href = detayAdresi;

  const gorsel = document.createElement("img");
  // Ekrana yaklaşmayan görseller hemen inmesin (src'den önce yazılmalı)
  gorsel.loading = "lazy";
  gorsel.alt = eser.ad + ", " + eser.sanatci;
  gorsel.src = eser.gorsel;

  // Görsel açılamazsa kırık resim simgesi yerine yazı gösterilir
  gorsel.addEventListener("error", () => {
    gorsel.replaceWith(ogeOlustur("span", "gorsel-yok", "Görsel yok"));
  });

  baglanti.append(gorsel);
  return baglanti;
}

// Müze etiketi: sanatçı, uyruk ve yıllar, eser adı ve yılı, teknik
function etiketOlustur(eser, detayAdresi) {
  const etiket = ogeOlustur("div", "etiket");
  etiket.append(ogeOlustur("p", "sanatci", eser.sanatci));

  if (eser.uyruk) {
    etiket.append(ogeOlustur("p", "uyruk", eser.uyruk));
  }

  const baslik = ogeOlustur("h3", "eser-adi");
  const baglanti = ogeOlustur("a", "", eser.ad);
  baglanti.href = detayAdresi;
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

// Parçaları birleştirip kartın tamamını döndürür
function kartOlustur(eser) {
  const detayAdresi = "eser.html?id=" + encodeURIComponent(eser.id);

  const dugme = ogeOlustur("button");
  dugme.type = "button";
  dugme.append(simgeOlustur(ARTI_SIMGESI), ogeOlustur("span", "", "Koleksiyona ekle"));

  const kart = ogeOlustur("article", "eser-karti");
  kart.append(
    paspartuOlustur(eser, detayAdresi),
    etiketOlustur(eser, detayAdresi),
    dugme
  );

  return kart;
}

// Eserler yüklenirken kartların yerini tutan boş (iskelet) kart
function iskeletOlustur() {
  const kart = ogeOlustur("div", "eser-karti iskelet");
  // Ekran okuyucu boş kartları okumasın, "Eserler yükleniyor…" yazısı yeterli
  kart.setAttribute("aria-hidden", "true");
  kart.append(
    ogeOlustur("div", "paspartu"),
    ogeOlustur("div", "iskelet-satir"),
    ogeOlustur("div", "iskelet-satir kisa")
  );

  return kart;
}
