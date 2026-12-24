// Cleveland Sanat Müzesi'nin açık API'sinden tablo bilgisi çeken fonksiyonlar.
// Belge: https://openaccess-api.clevelandart.org/ (anahtar gerekmez)

const API_ADRESI = "https://openaccess-api.clevelandart.org/api/artworks/";
const SAYFA_BOYUTU = 20;
// Müzenin sunucusu yanıt vermezse sayfa sonsuza kadar beklemesin (milisaniye)
const SURE_SINIRI = 15000;

// Yalnızca kullandığımız alanları istiyoruz, böylece yanıt küçük kalıyor
const LISTE_ALANLARI = "id,title,creators,creation_date,creation_date_earliest,technique,type,culture,dimensions,images";
const DETAY_ALANLARI = LISTE_ALANLARI + ",department,measurements";

// Verilen adrese istek atar ve gelen JSON'u döndürür.
// İnternet yoksa ya da süre dolarsa fetch, sunucu hata verirse aşağıdaki throw hata fırlatır;
// hatayı bu fonksiyonu çağıran sayfa try/catch ile yakalar.
async function veriGetir(adres, sureSiniri = SURE_SINIRI) {
  const yanit = await fetch(adres, { signal: AbortSignal.timeout(sureSiniri) });

  if (!yanit.ok) {
    const hata = new Error("API hatası: " + yanit.status);
    // Detay sayfası "tablo yok" (404) ile bağlantı sorununu buradan ayırır
    hata.durumKodu = yanit.status;
    throw hata;
  }

  return yanit.json();
}

// API "c. 1480" yazar; baştaki c. (circa) "yaklaşık" demektir
function yiliCevir(yil) {
  return (yil || "").replace(/^c\.\s*/, "yaklaşık ");
}

// API ölçüyü metre verir: 0.505 → 50.5 cm. Ölçüsü bilinmeyen tabloda null döner.
function santimetreyeCevir(metre) {
  return metre ? Math.round(metre * 1000) / 10 : null;
}

// Görselin eni / boyu; 1'den büyükse tablo yataydır. API bu sayıları yazı olarak verir.
function oranHesapla(gorsel) {
  const oran = Number(gorsel?.width) / Number(gorsel?.height);
  return Number.isFinite(oran) && oran > 0 ? oran : null;
}

// API'nin uzun kaydını sayfalarda kullanacağımız sade nesneye çevirir
function eseriSadelestir(kayit) {
  const koken = (kayit.culture || []).join(", ");
  // unframed: tablonun çerçevesiz ölçüsü
  const cercevesiz = kayit.dimensions?.unframed;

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
    ad: kayit.title || "Adsız tablo",
    // Bazı tabloların ressamı bilinmiyor; onun yerine kökeni yazıyoruz
    sanatci: sanatci || koken || "Bilinmeyen ressam",
    // Yukarıdaki yazı gerçek bir ressam adı mı, yoksa yerine yazılan köken mi?
    sanatciBelli: sanatci !== "",
    uyruk: uyruk,
    yil: yiliCevir(kayit.creation_date),
    baslangicYili: kayit.creation_date_earliest,
    teknik: kayit.technique || "",
    tur: kayit.type || "",
    koken: koken,
    bolum: kayit.department || "",
    olcu: kayit.measurements || "",
    // Santimetre olarak en ve boy
    en: santimetreyeCevir(cercevesiz?.width),
    boy: santimetreyeCevir(cercevesiz?.height),
    oran: oranHesapla(kayit.images?.web),
    gorsel: kayit.images?.web?.url || ""
  };
}

// Yağlı boya tabloların listesini getirir. Verilmeyen seçenek listeyi daraltmaz.
// arama: aranan metin, konu: KONULAR'daki İngilizce kelime, donem: DONEMLER dizisinin bir öğesi
// atla: baştan kaç tablonun atlanacağı, adet: en çok kaç tablo geleceği
async function eserleriGetir({ arama = "", konu = "", donem = {}, atla = 0, adet = SAYFA_BOYUTU, sureSiniri } = {}) {
  // URLSearchParams boşluk ve Türkçe harfleri adrese uygun hale getirir
  const parametreler = new URLSearchParams({
    cc0: 1,
    has_image: 1,
    // Yalnızca type=Painting suluboya ve mürekkep resimleri de getiriyor
    type: "Painting",
    medium: "oil",
    limit: adet,
    skip: atla,
    fields: LISTE_ALANLARI
  });

  // API'de konu alanı yok; konu kelimesi aranan metnin yanına eklenir ("monet landscape")
  const kelimeler = [arama, konu].filter(Boolean).join(" ");

  if (kelimeler) {
    parametreler.set("q", kelimeler);
  }

  if (donem.ilkYil !== undefined) {
    parametreler.set("created_after", donem.ilkYil);
  }

  if (donem.sonYil !== undefined) {
    parametreler.set("created_before", donem.sonYil);
  }

  const sonuc = await veriGetir(API_ADRESI + "?" + parametreler, sureSiniri);

  return {
    toplam: sonuc.info.total,
    eserler: sonuc.data.map(eseriSadelestir)
  };
}

// Bir listeden verilen tabloyla aynı yıllarda (en çok beş yıl önce ya da sonra)
// yapılmış dört tabloyu seçer. Yılı en yakın olanlar başta gelir, kendisi çıkarılır.
function ayniYillariSec(tablolar, tablo) {
  const uzaklik = (digeri) => Math.abs(digeri.baslangicYili - tablo.baslangicYili);

  return tablolar
    .filter((digeri) => digeri.id !== tablo.id && uzaklik(digeri) <= 5)
    .sort((a, b) => uzaklik(a) - uzaklik(b))
    .slice(0, 4);
}

async function ayniYillariGetir(tablo) {
  const yil = tablo.baslangicYili;

  if (!yil) {
    return [];
  }

  const sonuc = await eserleriGetir({
    donem: { ilkYil: yil - 5, sonYil: yil + 5 },
    // Ek bir bilgi olduğu için listeler kadar uzun beklenmez
    sureSiniri: 8000
  });

  return ayniYillariSec(sonuc.eserler, tablo);
}

// Tek bir tablonun ayrıntılarını kimliğiyle getirir
async function eserGetir(id) {
  const sonuc = await veriGetir(API_ADRESI + encodeURIComponent(id) + "?fields=" + DETAY_ALANLARI);

  return eseriSadelestir(sonuc.data);
}

/* ---------- Kayıtlı tablolar ---------- */
// Müzenin sunucusu yanıt vermezse js/yedek.js'teki 45 tablo kullanılır
function yedekleriGetir() {
  return YEDEK_TABLOLAR.map((kayit) => ({ ...kayit, yil: yiliCevir(kayit.yil) }));
}

function yedekTablo(kimlik) {
  return yedekleriGetir().find((tablo) => tablo.id === kimlik);
}
