// Ana sayfa: API'den gelen eserleri ızgaraya yerleştirir

const eserIzgarasi = document.getElementById("eser-izgarasi");

// Izgarayı boşaltıp verilen eserlerin kartlarını ekler
function eserleriGoster(eserler) {
  eserIzgarasi.replaceChildren(...eserler.map(kartOlustur));
}

async function galeriyiYukle() {
  const sonuc = await eserleriGetir();
  eserleriGoster(sonuc.eserler);
}

galeriyiYukle();
