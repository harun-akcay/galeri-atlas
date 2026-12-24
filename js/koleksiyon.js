// Duvarım sayfası: localStorage'daki tabloları kart olarak listeler.
// Üstteki duvarı js/duvarim.js çizer.
// Bilgiler kayıtlı olduğu için API'ye yalnızca eksik kalan eski kayıtlarda istek atılır.

const koleksiyonBolumu = document.getElementById("koleksiyon");
const koleksiyonBasligi = document.getElementById("koleksiyon-basligi");
const filtreKutusu = document.getElementById("koleksiyon-filtreleri");
const sanatciFiltresi = document.getElementById("sanatci-filtresi");
const durumMesaji = document.getElementById("durum-mesaji");
const bosDuvar = document.getElementById("bos-duvar");
const ornekDugmesi = document.getElementById("ornek-duvar");
const eserIzgarasi = document.getElementById("eser-izgarasi");

// "Örnek duvarı as" bunları asar: Van Gogh, Church, Manet, Mondrian.
// Bilgileri js/yedek.js'ten gelir, müzeye istek atılmaz.
const ORNEK_TABLOLAR = [125249, 141639, 135336, 143278];

/* ---------- Kart listesi ---------- */
// Ressamı bilinmeyen tablolarda "sanatci" alanında köken yazar;
// filtrede bunlar tek seçenekte toplanır
function sanatciAdi(eser) {
  return eser.sanatciBelli ? eser.sanatci : "Bilinmeyen ressam";
}

// Koleksiyondaki ressamları listeye yazar, seçili olan duruyorsa korur
function sanatcilariListele(eserler) {
  const secili = sanatciFiltresi.value;
  // Set aynı adı bir kez tutar
  const sanatcilar = [...new Set(eserler.map(sanatciAdi))].sort((a, b) => a.localeCompare(b, "tr"));

  const secenekler = sanatcilar.map((sanatci) => {
    const secenek = ogeOlustur("option", "", sanatci);
    secenek.value = sanatci;
    return secenek;
  });

  // İlk seçenek ("Tüm ressamlar") HTML'den gelir ve yerinde kalır
  sanatciFiltresi.replaceChildren(sanatciFiltresi.options[0], ...secenekler);
  sanatciFiltresi.value = sanatcilar.includes(secili) ? secili : "";
}

function indirmeDugmesiOlustur(eser) {
  const dugme = kartDugmesiOlustur(EKSI_SIMGESI, "Duvarımdan indir");
  dugme.addEventListener("click", () => eseriIndir(eser));

  return dugme;
}

function listeKartiOlustur(eser) {
  const kart = kartOlustur(eser, indirmeDugmesiOlustur);
  kart.querySelectorAll("a").forEach((baglanti) => pencereyeBagla(baglanti, eser, kart));

  return kart;
}

function listeyiGoster() {
  const koleksiyon = koleksiyonuOku();
  sanatcilariListele(koleksiyon);

  const secili = sanatciFiltresi.value;
  const eserler = secili
    ? koleksiyon.filter((eser) => sanatciAdi(eser) === secili)
    : koleksiyon;

  bosDuvar.hidden = koleksiyon.length > 0;
  koleksiyonBolumu.hidden = koleksiyon.length === 0;
  durumMesaji.textContent = `${eserler.length} tablo`;
  eserIzgarasi.replaceChildren(...eserler.map(listeKartiOlustur));
}

function koleksiyonuGoster() {
  duvariCiz();
  listeyiGoster();
}

function ornekDuvariAs() {
  kayitYaz("koleksiyon", ORNEK_TABLOLAR.map(yedekTablo));
  // Bu olay duvarı ve listeyi yeniden çizer
  koleksiyonDegisti();

  // Tarayıcı kayda izin vermediyse duvar boş kalır; kullanıcı bunu bilsin
  if (koleksiyonuOku().length === 0) {
    ornekDugmesi.textContent = "Kaydedilemedi";
    return;
  }

  // Basılan düğme gizlendi, odak duvara geçer
  document.getElementById("oda").focus({ preventScroll: true });
}

// Odaktaki kart ya da tablo silinince klavye kullanan yerini kaybetmesin:
// odak başlığa, duvar boşaldıysa duvarın içindeki düğmeye geçer
function odagiTasi() {
  (bosDuvar.hidden ? koleksiyonBasligi : ornekDugmesi).focus({ preventScroll: true });
}

function eseriIndir(eser) {
  const dugmeler = [...eserIzgarasi.querySelectorAll("button")];
  const sira = dugmeler.indexOf(document.activeElement);

  // Bu değişiklik "koleksiyon-degisti" olayıyla duvarı ve listeyi yeniden çizer
  koleksiyonuDegistir(eser);

  if (koleksiyondaMi(eser.id)) {
    durumMesaji.textContent = "Tablo indirilemedi, tarayıcı kayda izin vermiyor.";
    return;
  }

  durumMesaji.textContent = `“${eser.ad}” duvarından indirildi. ${durumMesaji.textContent}`;

  // Basılan düğme silindi, odak aynı sıradaki karta geçer
  const kalanlar = eserIzgarasi.querySelectorAll("button");
  const siradaki = kalanlar[Math.min(Math.max(sira, 0), kalanlar.length - 1)];

  if (siradaki) {
    siradaki.focus({ preventScroll: true });
  } else {
    odagiTasi();
  }
}

// Tablo ölçüleri siteye sonradan eklendi. Ölçüsü olmayan eski kayıtlar bir kez
// API'den yenilenir; yenilenemeyen kayıt olduğu gibi kalır.
async function eskiKayitlariYenile() {
  const eskiler = koleksiyonuOku().filter((eser) => eser.oran === undefined || eser.en === undefined);

  if (eskiler.length === 0) {
    return;
  }

  const sonuclar = await Promise.allSettled(eskiler.map((eser) => eserGetir(eser.id)));
  const yeniler = sonuclar
    .filter((sonuc) => sonuc.status === "fulfilled")
    .map((sonuc) => sonuc.value);

  // Koleksiyon yeniden okunur, çünkü beklerken bir tablo indirilmiş olabilir
  kayitYaz("koleksiyon", koleksiyonuOku().map((eser) => {
    return yeniler.find((yeni) => yeni.id === eser.id) || eser;
  }));
  koleksiyonuGoster();
}

/* ---------- Olaylar ---------- */
sanatciFiltresi.addEventListener("change", listeyiGoster);
ornekDugmesi.addEventListener("click", ornekDuvariAs);
document.addEventListener("koleksiyon-degisti", koleksiyonuGoster);

// Tablo pencereden indirildiyse açıldığı yer artık yok
document.getElementById("pencere").addEventListener("close", () => {
  if (!acildigiYer.odak.isConnected) {
    odagiTasi();
  }
});

koleksiyonuGoster();
eskiKayitlariYenile();
