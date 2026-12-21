// Ana sayfa: API'den gelen eserleri ızgaraya yerleştirir ve
// yükleniyor, hata, boş sonuç durumlarını gösterir

const eserIzgarasi = document.getElementById("eser-izgarasi");
const durumKutusu = document.getElementById("durum");
const durumMesaji = document.getElementById("durum-mesaji");
const tekrarDeneDugmesi = document.getElementById("tekrar-dene");
const dahaFazlaDugmesi = document.getElementById("daha-fazla");

const ISKELET_SAYISI = 8;

// Eser listesinin üstündeki yazıyı değiştirir.
// kutulu: yazı çerçeveli kutuda dursun mu, tekrarDene: düğme görünsün mü
function durumGoster(mesaj, { kutulu = false, tekrarDene = false } = {}) {
  durumMesaji.textContent = mesaj;
  durumKutusu.classList.toggle("durum-kutusu", kutulu);
  tekrarDeneDugmesi.hidden = !tekrarDene;
}

function yukleniyorGoster() {
  durumGoster("Eserler yükleniyor…");
  dahaFazlaDugmesi.hidden = true;
  eserIzgarasi.replaceChildren(...Array.from({ length: ISKELET_SAYISI }, iskeletOlustur));
}

// Izgarayı boşaltıp verilen eserlerin kartlarını ekler
function eserleriGoster(eserler) {
  eserIzgarasi.replaceChildren(...eserler.map(kartOlustur));
  dahaFazlaDugmesi.hidden = eserler.length === 0;

  if (eserler.length === 0) {
    durumGoster("Bu aramaya uygun eser bulunamadı.", { kutulu: true });
  } else {
    durumGoster("");
  }
}

function hataGoster() {
  eserIzgarasi.replaceChildren();
  durumGoster("Eserler alınamadı. İnternet bağlantını kontrol edip tekrar dene.", {
    kutulu: true,
    tekrarDene: true
  });
}

async function galeriyiYukle() {
  yukleniyorGoster();

  try {
    const sonuc = await eserleriGetir();
    eserleriGoster(sonuc.eserler);
  } catch (hata) {
    // Geliştirici için asıl hata konsola, kullanıcı için anlaşılır yazı ekrana
    console.error(hata);
    hataGoster();
  }
}

tekrarDeneDugmesi.addEventListener("click", galeriyiYukle);

galeriyiYukle();
