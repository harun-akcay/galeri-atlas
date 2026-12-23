// Giriş duvarı: günün eseri ve yanında dört küçük eser.
// Duvar yüklenemezse yalnızca burada mesaj görünür, alttaki galeri çalışmaya devam eder.

const DUVAR_ESER_SAYISI = 5;
// Telefonda duvara yalnızca ilk üç eser sığar (style.css'teki 600px kuralıyla aynı)
const TELEFON_ESER_SAYISI = 3;
// Eserler birlikte asılsın diye en çok bu kadar beklenir (milisaniye)
const ASMA_BEKLEMESI = 2500;

const duvar = document.getElementById("duvar");
const duvarDurumu = document.getElementById("duvar-durumu");

// Verilen günün eserlerini seçer; aynı gün hep aynı beşli gelir
function duvarinKimlikleri(tarih) {
  // 1 Ocak 1970'ten bu yana geçen gün sayısı (kullanıcının takvimine göre)
  const gun = Date.UTC(tarih.getFullYear(), tarih.getMonth(), tarih.getDate()) / 86400000;

  return Array.from({ length: DUVAR_ESER_SAYISI }, (_, sira) => {
    // % listenin sonuna gelince başa döndürür
    return DUVAR_ESERLERI[(gun + sira) % DUVAR_ESERLERI.length];
  });
}

// Görsel inince tamamlanan bir söz (Promise) döndürür, açılamazsa hata verir
function gorseliYukle(eser) {
  return new Promise((tamam, hata) => {
    const gorsel = document.createElement("img");
    gorsel.alt = eser.ad + ", " + eser.sanatci;
    gorsel.addEventListener("load", () => tamam(gorsel));
    gorsel.addEventListener("error", () => hata(new Error("Görsel açılamadı: " + eser.gorsel)));
    gorsel.src = eser.gorsel;
  });
}

// Çerçeve, eserin detay sayfasına giden bir bağlantıdır
function cerceveyiDoldur(cerceve, eser, gorsel) {
  cerceve.href = "eser.html?id=" + encodeURIComponent(eser.id);
  cerceve.append(gorsel);
}

// Günün eseri: büyük çerçeve ve altında kısa etiketi
function gununEseriniDoldur(yer, eser, gorsel) {
  const cerceve = ogeOlustur("a", "cerceve");
  cerceveyiDoldur(cerceve, eser, gorsel);

  const ad = ogeOlustur("a", "", eser.ad);
  ad.href = cerceve.href;

  const etiket = ogeOlustur("p");
  etiket.append(eser.sanatci + ", ", ad, eser.yil ? ", " + eser.yil : "");

  yer.append(cerceve, ogeOlustur("h2", "", "Günün eseri"), etiket);
}

// Eseri getirip yerine koyar ama henüz göstermez. Açılamayan eserin yeri silinir.
async function eseriHazirla(yer, kimlik, doldur) {
  try {
    const eser = await eserGetir(kimlik);
    const gorsel = await gorseliYukle(eser);

    doldur(yer, eser, gorsel);
    return true;
  } catch (hata) {
    console.error(hata);
    yer.remove();
    return false;
  }
}

function bekle(sure) {
  return new Promise((tamam) => setTimeout(tamam, sure));
}

async function duvariKur() {
  duvarDurumu.textContent = "Duvar hazırlanıyor…";

  // Yerler baştan sırayla konur; hangi eser önce inerse insin düzen değişmez
  const eserler = duvarinKimlikleri(new Date()).map((kimlik, sira) => {
    const gununEseri = sira === 0;
    const yer = gununEseri ? ogeOlustur("article", "gunun-eseri") : ogeOlustur("a", "cerceve");
    yer.hidden = true;
    duvar.append(yer);

    const hazir = eseriHazirla(yer, kimlik, gununEseri ? gununEseriniDoldur : cerceveyiDoldur);
    return { yer, hazir };
  });

  // Ekranda görünecek eserler inince ya da süre dolunca (hangisi önceyse) asmaya başlanır
  const genisEkran = window.matchMedia("(min-width: 600px)").matches;
  const gorunecekler = genisEkran ? eserler : eserler.slice(0, TELEFON_ESER_SAYISI);
  await Promise.race([Promise.all(gorunecekler.map((eser) => eser.hazir)), bekle(ASMA_BEKLEMESI)]);

  // hidden kalkınca CSS'teki asılma hareketi başlar. Geç inen eser hazır olunca asılır.
  const sonuclar = await Promise.all(eserler.map(async ({ yer, hazir }) => {
    const asilabilir = await hazir;

    if (asilabilir) {
      yer.hidden = false;
      duvarDurumu.textContent = "";
    }

    return asilabilir;
  }));

  if (!sonuclar.includes(true)) {
    duvarDurumu.textContent = "Duvardaki tablolar şu an yüklenemedi. Aşağıdaki galeriye göz atabilirsin.";
  }
}

duvariKur();
