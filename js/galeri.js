// Ana sayfa: API'den gelen tabloları sıra sıra dizer, kaydırdıkça yenilerini ister ve
// yükleniyor, hata, boş sonuç durumlarını gösterir

const aramaFormu = document.getElementById("arama-formu");
const aramaKutusu = document.getElementById("arama");
const konuFiltresi = document.getElementById("konu-filtresi");
const donemFiltresi = document.getElementById("donem-filtresi");
const siralamaSecimi = document.getElementById("siralama");
const eserIzgarasi = document.getElementById("eser-izgarasi");
const durumKutusu = document.getElementById("durum");
const durumMesaji = document.getElementById("durum-mesaji");
const tekrarDeneDugmesi = document.getElementById("tekrar-dene");
const dahaFazlaDugmesi = document.getElementById("daha-fazla");
const sergiSonu = document.getElementById("sergi-sonu");
const rastgeleDugmesi = document.getElementById("rastgele");

// Yüklenirken görünen boş kartların oranları (en / boy)
const ISKELET_ORANLARI = [0.8, 1.3, 1.5, 0.75, 1.2, 0.8, 1, 1.4];

// Bu kadar tablodan sonra yenileri kendiliğinden gelmez, düğmeye basılır.
// Yoksa sayfanın altına hiç ulaşılamazdı.
const OTOMATIK_SINIR = 100;

// Ekranda hangi aramanın sonucu var; boşsa bütün koleksiyon
let aramaMetni = "";

// Yüklenen eserler API'nin verdiği sırada durur; "Varsayılan" bu sıradır
let yuklenenEserler = [];
let toplamEser = 0;

// API'den kaçıncı tabloya kadar istendi, listenin tamamı geldi mi?
let istenenEser = 0;
let listeBitti = false;

// Müze yanıt vermediği için sitede kayıtlı tablolar mı listeleniyor?
let kayitlilarGoruntuleniyor = false;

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
// yılı bilinmeyen tablolar iki durumda da sona gider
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
    // Tablo adları İngilizce; tırnak ve parantez sıralamayı etkilemesin
    karsilastir: (a, b) => a.ad.localeCompare(b.ad, "en", { ignorePunctuation: true }),
    aciklama: "ada göre"
  }
};

// Tablo listesinin üstündeki yazıyı değiştirir.
// kutulu: yazı çerçeveli kutuda dursun mu, tekrarDene: düğme görünsün mü
function durumGoster(mesaj, { kutulu = false, tekrarDene = false } = {}) {
  durumMesaji.textContent = mesaj;
  durumKutusu.classList.toggle("durum-kutusu", kutulu);
  tekrarDeneDugmesi.hidden = !tekrarDene;
}

function yukleniyorGoster() {
  durumGoster("Tablolar yükleniyor…");
  dahaFazlaDugmesi.hidden = true;
  rastgeleDugmesi.disabled = true;
  eserIzgarasi.replaceChildren(...ISKELET_ORANLARI.map((oran) => iskeletOlustur(oran)));
}

// Kaç tablonun göründüğünü ve nasıl sıralandığını anlatan yazı
function sonucYazisi() {
  const arama = aramaMetni ? `“${aramaMetni}” için ` : "";
  const cumleler = [`${arama}${yuklenenEserler.length} / ${toplamEser} tablo gösteriliyor.`];
  const siralama = SIRALAMALAR[siralamaSecimi.value];

  if (siralama && yuklenenEserler.length > 1) {
    cumleler.push(`Yüklenen ${yuklenenEserler.length} tablo ${siralama.aciklama} sıralandı.`);
  }

  return cumleler.join(" ");
}

// Sıradaki tablolar kendiliğinden gelsin mi? Sıralama seçiliyken gelmez,
// çünkü yeni tablolar araya girer ve bakılan tablo yerinden kayardı.
function otomatikMi() {
  return yuklenenEserler.length < OTOMATIK_SINIR && !siralamaSecimi.value;
}

// Tablolardan sonra gelen düğmeyi ve üstteki yazıyı günceller
function listeninSonunuGuncelle() {
  dahaFazlaDugmesi.textContent = "Daha fazla göster";
  dahaFazlaDugmesi.hidden = listeBitti || otomatikMi();
  rastgeleDugmesi.disabled = toplamEser === 0;

  if (kayitlilarGoruntuleniyor) {
    hataYazisiGoster();
  } else if (yuklenenEserler.length === 0) {
    durumGoster("Bu aramaya uygun tablo bulunamadı.", { kutulu: true });
  } else {
    durumGoster(sonucYazisi());
  }

  // Gözlemci yalnızca değişiklik olunca haber verir. Yeniden başlatınca
  // sayfanın sonu hâlâ ekrandaysa bir sonraki sayfa da istenir.
  sonGozlemcisi.unobserve(sergiSonu);
  sonGozlemcisi.observe(sergiSonu);
}

// Yüklenen tabloların hepsini seçili sırayla dizer
function eserleriGoster() {
  const siralama = SIRALAMALAR[siralamaSecimi.value];
  // sort diziyi değiştirir; kopyasını sıralıyoruz ki ilk sıra kaybolmasın
  const eserler = siralama
    ? [...yuklenenEserler].sort(siralama.karsilastir)
    : yuklenenEserler;

  eserIzgarasi.replaceChildren(...eserler.map((eser) => pencereliKartOlustur(eser)));
  listeninSonunuGuncelle();
}

function hataYazisiGoster() {
  const kayitli = yuklenenEserler.length > 0
    ? ` Şimdilik sitede kayıtlı ${yuklenenEserler.length} tablo gösteriliyor.`
    : "";

  durumGoster("Tablolar alınamadı. İnternet bağlantını kontrol edip tekrar dene." + kayitli, {
    kutulu: true,
    tekrarDene: true
  });
}

/* ---------- Müze yanıt vermezse ---------- */
// "Édouard" ile "edouard" aynı sayılsın diye harflerin işaretlerini kaldırır
function sadeYazi(yazi) {
  return yazi.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// Tablonun adında konunun kelimelerinden biri geçiyor mu? Konu seçilmediyse her tablo uyar.
function konuyaUyarMi(tablo, konu) {
  const adKelimeleri = sadeYazi(tablo.ad).split(/[^a-z]+/);

  return !konu || konu.kelimeler.some((kelime) => adKelimeleri.includes(kelime));
}

// Kayıtlı 45 tablodan aramaya, konuya ve döneme uyanlar
function kayitlilardanSec() {
  const kelimeler = sadeYazi(aramaMetni).split(/\s+/);
  const { ilkYil = -Infinity, sonYil = Infinity } = seciliDonem() || {};

  return yedekleriGetir().filter((tablo) => {
    const yazi = sadeYazi(tablo.ad + " " + tablo.sanatci);
    const yil = tablo.baslangicYili;

    return kelimeler.every((kelime) => yazi.includes(kelime))
      && konuyaUyarMi(tablo, seciliKonu())
      && yil >= ilkYil && yil <= sonYil;
  });
}

// Hata yazısı ve "Tekrar dene" düğmesi kalır, altında kayıtlı tablolar listelenir
function hataGoster() {
  kayitlilarGoruntuleniyor = true;
  yuklenenEserler = kayitlilardanSec();
  toplamEser = yuklenenEserler.length;
  listeBitti = true;
  eserleriGoster();
}

function seciliKonu() {
  return KONULAR.find((konu) => konu.deger === konuFiltresi.value);
}

function seciliDonem() {
  return DONEMLER.find((donem) => donem.deger === donemFiltresi.value);
}

// Arama kutusuyla filtrelerin şu anki haline uyan tabloları ister
function eserleriIste(atla, adet) {
  return eserleriGetir({
    arama: aramaMetni,
    konu: seciliKonu(),
    donem: seciliDonem(),
    atla: atla,
    adet: adet
  });
}

/* ---------- Son aramayı hatırlama ---------- */
function aramayiKaydet() {
  kayitYaz("sonArama", {
    arama: aramaMetni,
    konu: konuFiltresi.value,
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
  listeyiAyarla(konuFiltresi, kayit.konu);
  listeyiAyarla(donemFiltresi, kayit.donem);
  listeyiAyarla(siralamaSecimi, kayit.siralama);
}

/* ---------- Tabloları yükleme ---------- */
// API tabloları her istekte biraz farklı sırayla verebiliyor. Bu yüzden bir tablo iki
// sayfada birden gelebilir; ekranda olanları ayıklayıp yalnızca yenileri döndürür.
function yenileriEkle(sonuc) {
  const yeniler = sonuc.eserler.filter((eser) => {
    return !yuklenenEserler.some((yuklenen) => yuklenen.id === eser.id);
  });

  yuklenenEserler = yuklenenEserler.concat(yeniler);
  toplamEser = sonuc.toplam;
  listeBitti = yuklenenEserler.length >= toplamEser;

  return yeniler;
}

// Sıradaki sayfayı ister. Sayfalar bittiği halde eksik tablo kaldıysa
// (yerine tekrar eden tablo geldiyse) liste bir kez de tek parça halinde istenir.
async function siradakileriIste() {
  if (istenenEser < toplamEser) {
    const sonuc = await eserleriIste(istenenEser);
    return { sonuc: sonuc, sonIstekMi: false };
  }

  return { sonuc: await eserleriIste(0, toplamEser), sonIstekMi: true };
}

// Yeni arama: listeyi baştan yükler
async function galeriyiYukle() {
  sonIstek++;
  const istekNo = sonIstek;
  aramaMetni = aramaKutusu.value.trim();
  yuklenenEserler = [];
  istenenEser = SAYFA_BOYUTU;
  dahaFazlaBekliyor = false;
  kayitlilarGoruntuleniyor = false;
  aramayiKaydet();
  yukleniyorGoster();

  try {
    const sonuc = await eserleriIste(0);

    // Bu arada yeni bir arama yapıldıysa eski sonuç gösterilmez
    if (istekNo === sonIstek) {
      yenileriEkle(sonuc);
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

// Sıradaki 20 tabloyu listenin sonuna ekler
async function dahaFazlaYukle() {
  if (dahaFazlaBekliyor) {
    return;
  }

  const istekNo = sonIstek;
  dahaFazlaBekliyor = true;
  dahaFazlaDugmesi.textContent = "Yükleniyor…";
  dahaFazlaDugmesi.hidden = false;

  try {
    const { sonuc, sonIstekMi } = await siradakileriIste();

    // Beklerken yeni arama yapıldıysa bu eserler artık listeye ait değil
    if (istekNo !== sonIstek) {
      return;
    }

    const yeniler = yenileriEkle(sonuc);
    istenenEser += SAYFA_BOYUTU;
    listeBitti = listeBitti || sonIstekMi;
    dahaFazlaBekliyor = false;

    if (siralamaSecimi.value) {
      eserleriGoster();
    } else {
      // Ekrandaki tablolar yerinde kalır, yalnızca yeniler eklenir
      eserIzgarasi.append(...yeniler.map((eser) => pencereliKartOlustur(eser)));
      listeninSonunuGuncelle();
    }
  } catch (hata) {
    if (istekNo !== sonIstek) {
      return;
    }

    // Gelmiş eserler ekranda kalır, düğme yeniden denemek için kullanılır
    console.error(hata);
    dahaFazlaBekliyor = false;
    dahaFazlaDugmesi.textContent = "Yüklenemedi, tekrar dene";
  }
}

// Sayfanın sonuna 600 piksel kala çalışır, böylece tablolar beklemeden görünür
const sonGozlemcisi = new IntersectionObserver((girisler) => {
  const kalanVar = yuklenenEserler.length > 0 && !listeBitti;

  if (girisler[0].isIntersecting && kalanVar && otomatikMi()) {
    dahaFazlaYukle();
  }
}, { rootMargin: "600px" });

/* ---------- Rastgele tablo ---------- */
// Seçili arama ve filtrelere uyan tablolardan birini seçer
async function rastgeleSec() {
  const sira = Math.floor(Math.random() * toplamEser);

  if (kayitlilarGoruntuleniyor) {
    return yuklenenEserler[sira];
  }

  const sonuc = await eserleriIste(sira, 1);
  return sonuc.eserler[0];
}

async function rastgeleTabloAc() {
  rastgeleDugmesi.disabled = true;
  rastgeleDugmesi.textContent = "Seçiliyor…";

  try {
    const tablo = await rastgeleSec();
    rastgeleDugmesi.textContent = "Bana bir tablo seç";
    // Kapalı düğme odak alamaz, pencere kapanınca odak buraya dönecek
    rastgeleDugmesi.disabled = false;
    pencereyiAc(tablo, rastgeleDugmesi);
  } catch (hata) {
    console.error(hata);
    rastgeleDugmesi.textContent = "Seçilemedi, tekrar dene";
  }

  rastgeleDugmesi.disabled = false;
}

rastgeleDugmesi.addEventListener("click", rastgeleTabloAc);

dahaFazlaDugmesi.addEventListener("click", dahaFazlaYukle);

aramaFormu.addEventListener("submit", (olay) => {
  // Form sayfayı yenilemesin, aramayı biz yapıyoruz
  olay.preventDefault();
  galeriyiYukle();
});

// Konu ve dönem değişince liste API'den yeniden istenir
konuFiltresi.addEventListener("change", galeriyiYukle);
donemFiltresi.addEventListener("change", galeriyiYukle);

// API sıralama yapamadığı için eldeki eserler burada sıralanır, yeni istek gerekmez
siralamaSecimi.addEventListener("change", () => {
  aramayiKaydet();

  if (yuklenenEserler.length > 0) {
    eserleriGoster();
  }
});

tekrarDeneDugmesi.addEventListener("click", galeriyiYukle);

secenekleriEkle(konuFiltresi, KONULAR);
secenekleriEkle(donemFiltresi, DONEMLER);
sonAramayiGetir();

galeriyiYukle();
