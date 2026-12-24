// Eser detayı sayfası: adresteki kimliğe göre eseri getirir ve gösterir.
// Örnek adres: eser.html?id=135299

const eserKutusu = document.getElementById("eser");
const eserGorseli = document.getElementById("eser-gorseli");
const eserAdi = document.getElementById("eser-adi");
const durumMesaji = document.getElementById("durum-mesaji");
const kunye = document.getElementById("kunye");
const koleksiyonDugmesi = document.getElementById("koleksiyon-dugmesi");
const tekrarDeneDugmesi = document.getElementById("tekrar-dene");
const galeriyeDon = document.getElementById("galeriye-don");
const ayniYillarBolumu = document.getElementById("ayni-yillar");
const ayniYillarListesi = document.getElementById("ayni-yillar-listesi");

const eserKimligi = new URLSearchParams(location.search).get("id");

// Eser yokken görünen hal: başlık, mesaj ve istenen düğmeler
function durumGoster(baslik, mesaj, { tekrarDene = false, galeriBaglantisi = false } = {}) {
  eserKutusu.classList.add("eser-yok");
  eserAdi.textContent = baslik;
  durumMesaji.textContent = mesaj;
  tekrarDeneDugmesi.hidden = !tekrarDene;
  galeriyeDon.hidden = !galeriBaglantisi;
}

// Künyedeki bir satırı doldurur; bilgisi olmayan satır gizlenir
function kunyeSatiriYaz(id, yazi) {
  const deger = document.getElementById(id);
  deger.textContent = yazi;
  deger.parentElement.hidden = !yazi;
}

// "50,5 × 50,2 cm"; en ya da boy bilinmiyorsa müzenin kendi yazısı kalır
function olcuYazisi(eser) {
  if (!eser.en || !eser.boy) {
    return eser.olcu;
  }

  return `${eser.en.toLocaleString("tr")} × ${eser.boy.toLocaleString("tr")} cm`;
}

function kunyeyiDoldur(eser) {
  const sanatci = eser.uyruk ? `${eser.sanatci} (${eser.uyruk})` : eser.sanatci;

  kunyeSatiriYaz("eser-sanatci", sanatci);
  kunyeSatiriYaz("eser-yil", eser.yil);
  kunyeSatiriYaz("eser-teknik", eser.teknik);
  kunyeSatiriYaz("eser-bolum", eser.bolum);
  kunyeSatiriYaz("eser-olcu", olcuYazisi(eser));
}

// Görsel inene kadar çerçevenin içinde yazı durur, böylece boş kare görünmez
function gorseliGoster(eser) {
  if (!eser.gorsel) {
    eserGorseli.replaceChildren(ogeOlustur("figcaption", "", "Bu tablonun görseli yok."));
    return;
  }

  const yazi = ogeOlustur("figcaption", "", "Görsel yükleniyor…");
  eserGorseli.replaceChildren(yazi);

  const gorsel = document.createElement("img");
  gorsel.alt = eser.ad + ", " + eser.sanatci;
  gorsel.addEventListener("load", () => eserGorseli.replaceChildren(gorsel));
  gorsel.addEventListener("error", () => {
    yazi.textContent = "Görsel açılamadı.";
  });
  gorsel.src = eser.gorsel;
}

function eseriGoster(eser) {
  document.title = eser.ad + " | Galeri Atlas";
  eserKutusu.classList.remove("eser-yok");
  eserAdi.textContent = eser.ad;
  durumMesaji.textContent = "";
  tekrarDeneDugmesi.hidden = true;
  galeriyeDon.hidden = true;

  kunyeyiDoldur(eser);
  gorseliGoster(eser);
  koleksiyonDugmesiniBagla(koleksiyonDugmesi, eser);
  eserGorseli.hidden = false;
  kunye.hidden = false;
  koleksiyonDugmesi.hidden = false;
}

// Sayfanın altındaki "Aynı yıllarda" bölümü. Ek bir bilgi olduğu için
// tablolar gelmezse hata yazılmaz, bölüm gizli kalır.
async function ayniYillariGoster(eser) {
  try {
    const eserler = await ayniYillariGetir(eser);
    ayniYillarListesi.replaceChildren(...eserler.map((benzer) => sergiKartiOlustur(benzer)));
    ayniYillarBolumu.hidden = eserler.length === 0;
  } catch (hata) {
    console.error(hata);
  }
}

function bulunamadiGoster() {
  durumGoster("Tablo bulunamadı", "Bu adreste bir tablo yok. Galeriden başka bir tablo seçebilirsin.", { galeriBaglantisi: true });
}

async function eseriYukle() {
  durumGoster("Tablo yükleniyor…", "");

  try {
    const eser = await eserGetir(eserKimligi);

    // Adres elle yazılırsa müzenin heykel, baskı gibi başka eserleri de gelebilir
    if (eser.tur === "Painting") {
      eseriGoster(eser);
      ayniYillariGoster(eser);
    } else {
      bulunamadiGoster();
    }
  } catch (hata) {
    console.error(hata);

    // Müzenin sunucusu kapalıysa kayıtlı 45 tablodan biri yine açılabilir
    const kayitli = yedekTablo(Number(eserKimligi));

    if (hata.durumKodu === 404) {
      bulunamadiGoster();
    } else if (kayitli) {
      eseriGoster(kayitli);
    } else {
      durumGoster("Tablo açılamadı", "İnternet bağlantını kontrol edip tekrar dene.", { tekrarDene: true, galeriBaglantisi: true });
    }
  }
}

tekrarDeneDugmesi.addEventListener("click", eseriYukle);

// Kimlik yoksa HTML'deki "Henüz tablo seçilmedi" yazısı olduğu gibi kalır.
// Müzenin kimlikleri yalnızca rakamdır; başka bir şey için istek atılmaz.
if (eserKimligi) {
  if (/^\d+$/.test(eserKimligi)) {
    eseriYukle();
  } else {
    bulunamadiGoster();
  }
}
