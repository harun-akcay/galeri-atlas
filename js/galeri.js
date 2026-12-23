// Ana sayfa: API'den gelen eserleri ızgaraya yerleştirir ve
// yükleniyor, hata, boş sonuç durumlarını gösterir

const aramaFormu = document.getElementById("arama-formu");
const aramaKutusu = document.getElementById("arama");
const turFiltresi = document.getElementById("tur-filtresi");
const donemFiltresi = document.getElementById("donem-filtresi");
const siralamaSecimi = document.getElementById("siralama");
const eserIzgarasi = document.getElementById("eser-izgarasi");
const durumKutusu = document.getElementById("durum");
const durumMesaji = document.getElementById("durum-mesaji");
const tekrarDeneDugmesi = document.getElementById("tekrar-dene");
const dahaFazlaDugmesi = document.getElementById("daha-fazla");

const ISKELET_SAYISI = 8;

// Ekranda hangi aramanın sonucu var; boşsa bütün koleksiyon
let aramaMetni = "";

// Yüklenen eserler API'nin verdiği sırada durur; "Varsayılan" bu sıradır
let yuklenenEserler = [];
let toplamEser = 0;

// Yeni eserler gelirken düğmeye tekrar basılırsa ikinci istek atılmaz
let dahaFazlaBekliyor = false;

// Her isteğe sıra numarası verilir, yalnızca en son isteğin yanıtı gösterilir
let sonIstek = 0;

// Dizideki her öğe için açılır listeye bir seçenek ekler
function secenekleriEkle(liste, secenekler) {
  secenekler.forEach((secenek) => {
    const oge = ogeOlustur("option", "", secenek.ad);
    oge.value = secenek.deger;
    liste.append(oge);
  });
}

// Yıla göre karşılaştırır. yon 1 ise en eski, -1 ise en yeni başta;
// yılı bilinmeyen eserler iki durumda da sona gider
function yilaGore(yon) {
  return (a, b) => {
    const aVar = Number.isFinite(a.baslangicYili);
    const bVar = Number.isFinite(b.baslangicYili);

    if (aVar && bVar) return (a.baslangicYili - b.baslangicYili) * yon;
    return Number(bVar) - Number(aVar);
  };
}

// Sıralama seçenekleri: anahtarlar HTML'deki option değerleri
const SIRALAMALAR = {
  "en-eski": { karsilastir: yilaGore(1), aciklama: "yıla göre" },
  "en-yeni": { karsilastir: yilaGore(-1), aciklama: "yıla göre" },
  "ada-gore": {
    // Eser adları İngilizce; tırnak ve parantez sıralamayı etkilemesin
    karsilastir: (a, b) => a.ad.localeCompare(b.ad, "en", { ignorePunctuation: true }),
    aciklama: "ada göre"
  }
};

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

// Kaç eser bulunduğunu ve nasıl sıralandığını anlatan yazı
function sonucYazisi() {
  const cumleler = [];
  const sayi = toplamEser.toLocaleString("tr-TR");
  const siralama = SIRALAMALAR[siralamaSecimi.value];

  if (aramaMetni) {
    cumleler.push(`“${aramaMetni}” için ${sayi} eser bulundu.`);
  } else if (turFiltresi.value || donemFiltresi.value) {
    cumleler.push(`${sayi} eser bulundu.`);
  }

  if (siralama && yuklenenEserler.length > 1) {
    cumleler.push(`Yüklenen ${yuklenenEserler.length} eser ${siralama.aciklama} sıralandı.`);
  }

  return cumleler.join(" ");
}

// Yüklenen eserleri seçili sırayla ızgaraya yerleştirir
function eserleriGoster() {
  const siralama = SIRALAMALAR[siralamaSecimi.value];
  // sort diziyi değiştirir; kopyasını sıralıyoruz ki ilk sıra kaybolmasın
  const eserler = siralama
    ? [...yuklenenEserler].sort(siralama.karsilastir)
    : yuklenenEserler;

  eserIzgarasi.replaceChildren(...eserler.map((eser) => kartOlustur(eser)));
  dahaFazlaDugmesi.textContent = "Daha fazla göster";
  // Bütün sonuçlar geldiyse düğmeye gerek kalmaz
  dahaFazlaDugmesi.hidden = yuklenenEserler.length >= toplamEser;

  if (eserler.length === 0) {
    durumGoster("Bu aramaya uygun eser bulunamadı.", { kutulu: true });
  } else {
    durumGoster(sonucYazisi());
  }
}

function hataGoster() {
  eserIzgarasi.replaceChildren();
  durumGoster("Eserler alınamadı. İnternet bağlantını kontrol edip tekrar dene.", {
    kutulu: true,
    tekrarDene: true
  });
}

// Arama kutusuyla filtrelerin şu anki haline uyan eserleri ister
function eserleriIste(atla) {
  return eserleriGetir({
    arama: aramaMetni,
    tur: turFiltresi.value,
    donem: DONEMLER.find((donem) => donem.deger === donemFiltresi.value),
    atla: atla
  });
}

/* ---------- Son aramayı hatırlama ---------- */
function aramayiKaydet() {
  kayitYaz("sonArama", {
    arama: aramaMetni,
    tur: turFiltresi.value,
    donem: donemFiltresi.value,
    siralama: siralamaSecimi.value
  });
}

// Kaydedilen değer listede yoksa "tümü" seçili kalır
function listeyiAyarla(liste, deger) {
  const varMi = Array.from(liste.options).some((secenek) => secenek.value === deger);
  liste.value = varMi ? deger : "";
}

function sonAramayiGetir() {
  const kayit = kayitOku("sonArama", null) || {};

  aramaKutusu.value = typeof kayit.arama === "string" ? kayit.arama : "";
  listeyiAyarla(turFiltresi, kayit.tur);
  listeyiAyarla(donemFiltresi, kayit.donem);
  listeyiAyarla(siralamaSecimi, kayit.siralama);
}

/* ---------- Eserleri yükleme ---------- */
// Yeni arama: listeyi baştan yükler
async function galeriyiYukle() {
  sonIstek++;
  const istekNo = sonIstek;
  aramaMetni = aramaKutusu.value.trim();
  yuklenenEserler = [];
  dahaFazlaBekliyor = false;
  aramayiKaydet();
  yukleniyorGoster();

  try {
    const sonuc = await eserleriIste(0);

    // Bu arada yeni bir arama yapıldıysa eski sonuç gösterilmez
    if (istekNo === sonIstek) {
      yuklenenEserler = sonuc.eserler;
      toplamEser = sonuc.toplam;
      eserleriGoster();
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

// Sıradaki 20 eseri listenin sonuna ekler
async function dahaFazlaYukle() {
  if (dahaFazlaBekliyor) {
    return;
  }

  const istekNo = sonIstek;
  dahaFazlaBekliyor = true;
  dahaFazlaDugmesi.textContent = "Yükleniyor…";

  try {
    const sonuc = await eserleriIste(yuklenenEserler.length);

    // Beklerken yeni arama yapıldıysa bu eserler artık listeye ait değil
    if (istekNo !== sonIstek) {
      return;
    }

    yuklenenEserler = yuklenenEserler.concat(sonuc.eserler);
    toplamEser = sonuc.toplam;
    eserleriGoster();
  } catch (hata) {
    if (istekNo !== sonIstek) {
      return;
    }

    // Gelmiş eserler ekranda kalır, düğme yeniden denemek için kullanılır
    console.error(hata);
    dahaFazlaDugmesi.textContent = "Yüklenemedi, tekrar dene";
  }

  dahaFazlaBekliyor = false;
}

dahaFazlaDugmesi.addEventListener("click", dahaFazlaYukle);

aramaFormu.addEventListener("submit", (olay) => {
  // Form sayfayı yenilemesin, aramayı biz yapıyoruz
  olay.preventDefault();
  galeriyiYukle();
});

// Tür ve dönem değişince liste API'den yeniden istenir
turFiltresi.addEventListener("change", galeriyiYukle);
donemFiltresi.addEventListener("change", galeriyiYukle);

// API sıralama yapamadığı için eldeki eserler burada sıralanır, yeni istek gerekmez
siralamaSecimi.addEventListener("change", () => {
  aramayiKaydet();

  if (yuklenenEserler.length > 0) {
    eserleriGoster();
  }
});

tekrarDeneDugmesi.addEventListener("click", galeriyiYukle);

secenekleriEkle(turFiltresi, TURLER);
secenekleriEkle(donemFiltresi, DONEMLER);
sonAramayiGetir();

galeriyiYukle();
