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

/* ---------- "Duvarıma as" düğmesi ---------- */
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

  yazi.textContent = ekli ? "Duvarımdan indir" : "Duvarıma as";
  dugme.querySelector("path")?.setAttribute("d", ekli ? ONAY_SIMGESI : ARTI_SIMGESI);
  dugme.classList.toggle("asili", ekli);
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

document.addEventListener("koleksiyon-degisti", butunDugmeleriGuncelle);

/* ---------- Kart ---------- */
// Galeri kartındaki düğme tabloyu duvara asar
function eklemeDugmesiOlustur(eser) {
  const dugme = kartDugmesiOlustur(ARTI_SIMGESI, "Duvarıma as");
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

/* ---------- Duvara dizme ---------- */
// Galerideki duvar da Duvarım sayfası da tabloları bu sütunlarla dizer

// Bundan kısa iki komşu tablo üst üste asılır (santimetre)
const KISA_TABLO = 78;

// İki tablo üst üste asılabilir mi? İkisi de kısa ve enleri birbirine yakın olmalı.
function ustUsteOlurMu(ust, alt) {
  const kisalar = ust.boy < KISA_TABLO && alt.boy < KISA_TABLO;
  const enFarki = Math.max(ust.en, alt.en) / Math.min(ust.en, alt.en);

  return kisalar && enFarki < 1.9;
}

// Tabloları sütunlara ayırır: [[büyük], [küçük, küçük], …]
function sutunlaraAyir(tablolar) {
  const sutunlar = [];

  tablolar.forEach((tablo) => {
    const sonSutun = sutunlar.at(-1);

    if (sonSutun?.length === 1 && ustUsteOlurMu(sonSutun[0], tablo)) {
      sonSutun.push(tablo);
    } else {
      sutunlar.push([tablo]);
    }
  });

  return sutunlar;
}
