// Koleksiyonum sayfası: localStorage'daki eserleri duvara asar.
// Eserlerin bütün bilgisi kayıtlı olduğu için API'ye istek atılmaz.

const koleksiyonBasligi = document.getElementById("koleksiyon-basligi");
const filtreKutusu = document.getElementById("koleksiyon-filtreleri");
const sanatciFiltresi = document.getElementById("sanatci-filtresi");
const durumMesaji = document.getElementById("durum-mesaji");
const bosKoleksiyon = document.getElementById("bos-koleksiyon");
const eserIzgarasi = document.getElementById("eser-izgarasi");

// Sanatçısı bilinmeyen eserlerde "sanatci" alanında köken yazar;
// filtrede bunlar tek seçenekte toplanır
function sanatciAdi(eser) {
  return eser.sanatciBelli ? eser.sanatci : "Bilinmeyen sanatçı";
}

// Koleksiyondaki sanatçıları listeye yazar, seçili olan duruyorsa korur
function sanatcilariListele(eserler) {
  const secili = sanatciFiltresi.value;
  // Set aynı adı bir kez tutar
  const sanatcilar = [...new Set(eserler.map(sanatciAdi))].sort((a, b) => a.localeCompare(b, "tr"));

  const secenekler = sanatcilar.map((sanatci) => {
    const secenek = ogeOlustur("option", "", sanatci);
    secenek.value = sanatci;
    return secenek;
  });

  // İlk seçenek ("Tüm sanatçılar") HTML'den gelir ve yerinde kalır
  sanatciFiltresi.replaceChildren(sanatciFiltresi.options[0], ...secenekler);
  sanatciFiltresi.value = sanatcilar.includes(secili) ? secili : "";
}

function cikarmaDugmesiOlustur(eser) {
  const dugme = kartDugmesiOlustur(EKSI_SIMGESI, "Koleksiyondan çıkar");
  dugme.addEventListener("click", () => eseriCikar(eser));

  return dugme;
}

function koleksiyonuGoster() {
  const koleksiyon = koleksiyonuOku();
  sanatcilariListele(koleksiyon);

  const secili = sanatciFiltresi.value;
  const eserler = secili
    ? koleksiyon.filter((eser) => sanatciAdi(eser) === secili)
    : koleksiyon;

  bosKoleksiyon.hidden = koleksiyon.length > 0;
  filtreKutusu.hidden = koleksiyon.length === 0;
  durumMesaji.textContent = koleksiyon.length > 0 ? `${eserler.length} eser` : "";
  eserIzgarasi.replaceChildren(...eserler.map((eser) => kartOlustur(eser, cikarmaDugmesiOlustur)));
}

function eseriCikar(eser) {
  const dugmeler = [...eserIzgarasi.querySelectorAll("button")];
  const sira = dugmeler.indexOf(document.activeElement);

  koleksiyonuDegistir(eser);
  koleksiyonuGoster();

  if (koleksiyondaMi(eser.id)) {
    durumMesaji.textContent = "Eser çıkarılamadı, tarayıcı kayda izin vermiyor.";
    return;
  }

  durumMesaji.textContent = `“${eser.ad}” koleksiyondan çıkarıldı. ${durumMesaji.textContent}`;

  // Basılan düğme silindi; klavye kullanan yerini kaybetmesin diye
  // odak aynı sıradaki karta, kart kalmadıysa başlığa geçer
  const kalanlar = eserIzgarasi.querySelectorAll("button");
  const siradaki = kalanlar[Math.min(Math.max(sira, 0), kalanlar.length - 1)];
  (siradaki || koleksiyonBasligi).focus({ preventScroll: true });
}

sanatciFiltresi.addEventListener("change", koleksiyonuGoster);

// Koleksiyon başka sekmede ya da detay sayfasında değiştiyse liste yenilenir
window.addEventListener("storage", koleksiyonuGoster);
window.addEventListener("pageshow", (olay) => {
  // persisted: sayfa geri tuşuyla, tarayıcının belleğinden açıldı
  if (olay.persisted) {
    koleksiyonuGoster();
  }
});

koleksiyonuGoster();
