// Cleveland Sanat Müzesi'nin açık API'sinden eser verisi çeken fonksiyonlar.
// Belge: https://openaccess-api.clevelandart.org/ (anahtar gerekmez)

const API_ADRESI = "https://openaccess-api.clevelandart.org/api/artworks/";
const SAYFA_BOYUTU = 20;
// Müzenin sunucusu yanıt vermezse sayfa sonsuza kadar beklemesin (milisaniye)
const SURE_SINIRI = 15000;

// Yalnızca kullandığımız alanları istiyoruz, böylece yanıt küçük kalıyor
const LISTE_ALANLARI = "id,title,creators,creation_date,creation_date_earliest,technique,type,culture,images";
const DETAY_ALANLARI = LISTE_ALANLARI + ",department,measurements";

// Verilen adrese istek atar ve gelen JSON'u döndürür.
// İnternet yoksa ya da süre dolarsa fetch, sunucu hata verirse aşağıdaki throw hata fırlatır;
// hatayı bu fonksiyonu çağıran sayfa try/catch ile yakalar.
async function veriGetir(adres) {
  const yanit = await fetch(adres, { signal: AbortSignal.timeout(SURE_SINIRI) });

  if (!yanit.ok) {
    const hata = new Error("API hatası: " + yanit.status);
    // Detay sayfası "eser yok" (404) ile bağlantı sorununu buradan ayırır
    hata.durumKodu = yanit.status;
    throw hata;
  }

  return yanit.json();
}

// API'nin uzun kaydını sayfalarda kullanacağımız sade nesneye çevirir
function eseriSadelestir(kayit) {
  const koken = (kayit.culture || []).join(", ");

  // Örnek: "Claude Monet (French, 1840–1926)" → ad ve parantez içi ayrılır
  const tamAd = kayit.creators?.[0]?.description || "";
  const parantez = tamAd.lastIndexOf(" (");
  let sanatci = tamAd;
  let uyruk = "";

  if (parantez > 0) {
    sanatci = tamAd.slice(0, parantez);
    uyruk = tamAd.slice(parantez + 2).replace(/\)$/, "");
  }

  return {
    id: kayit.id,
    ad: kayit.title || "Adsız eser",
    // Bazı eserlerin sanatçısı bilinmiyor; onun yerine kökeni yazıyoruz
    sanatci: sanatci || koken || "Bilinmeyen sanatçı",
    // Yukarıdaki yazı gerçek bir sanatçı adı mı, yoksa yerine yazılan köken mi?
    sanatciBelli: sanatci !== "",
    uyruk: uyruk,
    yil: kayit.creation_date || "",
    baslangicYili: kayit.creation_date_earliest,
    teknik: kayit.technique || "",
    tur: kayit.type || "",
    koken: koken,
    bolum: kayit.department || "",
    olcu: kayit.measurements || "",
    gorsel: kayit.images?.web?.url || ""
  };
}

// Eser listesini getirir. Verilmeyen seçenek listeyi daraltmaz.
// arama: aranan metin, tur: API'deki tür adı, donem: DONEMLER dizisinin bir öğesi
// atla: baştan kaç eserin atlanacağı ("Daha fazla göster" için)
async function eserleriGetir({ arama = "", tur = "", donem = {}, atla = 0 } = {}) {
  // URLSearchParams boşluk ve Türkçe harfleri adrese uygun hale getirir
  const parametreler = new URLSearchParams({
    cc0: 1,
    has_image: 1,
    limit: SAYFA_BOYUTU,
    skip: atla,
    fields: LISTE_ALANLARI
  });

  if (arama) {
    parametreler.set("q", arama);
  }

  if (tur) {
    parametreler.set("type", tur);
  }

  if (donem.ilkYil !== undefined) {
    parametreler.set("created_after", donem.ilkYil);
  }

  if (donem.sonYil !== undefined) {
    parametreler.set("created_before", donem.sonYil);
  }

  const sonuc = await veriGetir(API_ADRESI + "?" + parametreler);

  return {
    toplam: sonuc.info.total,
    eserler: sonuc.data.map(eseriSadelestir)
  };
}

// Tek bir eserin ayrıntılarını kimliğiyle getirir
async function eserGetir(id) {
  const sonuc = await veriGetir(API_ADRESI + encodeURIComponent(id) + "?fields=" + DETAY_ALANLARI);

  return eseriSadelestir(sonuc.data);
}
