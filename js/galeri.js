// Ana sayfa: API'den gelen eserleri ızgaraya yerleştirir ve
// yükleniyor, hata, boş sonuç durumlarını gösterir

const aramaFormu = document.getElementById("arama-formu");
const aramaKutusu = document.getElementById("arama");
const eserIzgarasi = document.getElementById("eser-izgarasi");
const durumKutusu = document.getElementById("durum");
const durumMesaji = document.getElementById("durum-mesaji");
const tekrarDeneDugmesi = document.getElementById("tekrar-dene");
const dahaFazlaDugmesi = document.getElementById("daha-fazla");

const ISKELET_SAYISI = 8;

// Ekranda hangi aramanın sonucu var; boşsa bütün koleksiyon
let aramaMetni = "";

// Her isteğe sıra numarası verilir, yalnızca en son isteğin yanıtı gösterilir
let sonIstek = 0;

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

// Izgarayı boşaltıp verilen eserlerin kartlarını ekler.
// toplam: aramaya uyan bütün eserlerin sayısı
function eserleriGoster(eserler, toplam) {
  eserIzgarasi.replaceChildren(...eserler.map(kartOlustur));
  dahaFazlaDugmesi.hidden = eserler.length === 0;

  if (eserler.length === 0) {
    durumGoster("Bu aramaya uygun eser bulunamadı.", { kutulu: true });
  } else if (aramaMetni) {
    durumGoster(`“${aramaMetni}” için ${toplam.toLocaleString("tr-TR")} eser bulundu.`);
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
  sonIstek++;
  const istekNo = sonIstek;
  yukleniyorGoster();

  try {
    const sonuc = await eserleriGetir(aramaMetni);

    // Bu arada yeni bir arama yapıldıysa eski sonuç gösterilmez
    if (istekNo === sonIstek) {
      eserleriGoster(sonuc.eserler, sonuc.toplam);
    }
  } catch (hata) {
    if (istekNo !== sonIstek) {
      return;
    }

    // Geliştirici için asıl hata konsola, kullanıcı için anlaşılır yazı ekrana
    console.error(hata);
    hataGoster();
  }
}

aramaFormu.addEventListener("submit", (olay) => {
  // Form sayfayı yenilemesin, aramayı biz yapıyoruz
  olay.preventDefault();
  aramaMetni = aramaKutusu.value.trim();
  galeriyiYukle();
});

tekrarDeneDugmesi.addEventListener("click", galeriyiYukle);

galeriyiYukle();
