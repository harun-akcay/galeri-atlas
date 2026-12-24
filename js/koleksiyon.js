// Duvarım sayfası: localStorage'daki tabloları kart olarak listeler.
// Üstteki duvarı js/duvarim.js çizer.
// Bilgiler kayıtlı olduğu için API'ye yalnızca eksik kalan eski kayıtlarda istek atılır.

const koleksiyonBasligi = document.getElementById("koleksiyon-basligi");
const filtreKutusu = document.getElementById("koleksiyon-filtreleri");
const sanatciFiltresi = document.getElementById("sanatci-filtresi");
const durumMesaji = document.getElementById("durum-mesaji");
const bosKoleksiyon = document.getElementById("bos-koleksiyon");
const eserIzgarasi = document.getElementById("eser-izgarasi");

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

  bosKoleksiyon.hidden = koleksiyon.length > 0;
  filtreKutusu.hidden = koleksiyon.length === 0;
  durumMesaji.textContent = koleksiyon.length > 0 ? `${eserler.length} tablo` : "";
  eserIzgarasi.replaceChildren(...eserler.map(listeKartiOlustur));
}

function koleksiyonuGoster() {
  duvariCiz();
  listeyiGoster();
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

  // Basılan düğme silindi; klavye kullanan yerini kaybetmesin diye
  // odak aynı sıradaki karta, kart kalmadıysa başlığa geçer
  const kalanlar = eserIzgarasi.querySelectorAll("button");
  const siradaki = kalanlar[Math.min(Math.max(sira, 0), kalanlar.length - 1)];
  (siradaki || koleksiyonBasligi).focus({ preventScroll: true });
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
document.addEventListener("koleksiyon-degisti", koleksiyonuGoster);

// Tablo pencereden indirildiyse açıldığı yer artık yok, odak başlığa geçer
document.getElementById("pencere").addEventListener("close", () => {
  if (!acildigiYer.odak.isConnected) {
    koleksiyonBasligi.focus({ preventScroll: true });
  }
});

koleksiyonuGoster();
eskiKayitlariYenile();
