// Duvarım sayfası: localStorage'daki tabloları gerçek boyutlarıyla duvara asar,
// altında kart olarak listeler.
// Bilgiler kayıtlı olduğu için API'ye yalnızca eksik kalan eski kayıtlarda istek atılır.

const koleksiyonBasligi = document.getElementById("koleksiyon-basligi");
const filtreKutusu = document.getElementById("koleksiyon-filtreleri");
const sanatciFiltresi = document.getElementById("sanatci-filtresi");
const durumMesaji = document.getElementById("durum-mesaji");
const bosKoleksiyon = document.getElementById("bos-koleksiyon");
const eserIzgarasi = document.getElementById("eser-izgarasi");
const oda = document.getElementById("oda");
const duvarYuzeyi = document.getElementById("duvar-yuzeyi");
const duvarKisisi = document.getElementById("duvar-kisisi");
const asiliTablolar = document.getElementById("asili-tablolar");

/* ---------- Duvar ---------- */
// Duvardaki bütün ölçüler metre. x soldan, y yerden tablonun ortasına kadar.
const GOZ_HIZASI = 1.55;
// Duvarın solunda kişinin durduğu yer
const KISI_PAYI = 1.4;
const TABLO_ARASI = 0.35;
const UST_USTE_ARA = 0.2;

// 1 metrenin ekrandaki karşılığı; kişinin boyu 1,7 metre
function metreyiOlc() {
  return duvarKisisi.offsetHeight / 1.7;
}

// Bir sütundaki tabloların yerden yüksekliği: tek tablonun ya da ikilinin ortası göz hizasında
function sutunuYerlestir([ust, alt], x) {
  if (!alt) {
    const boy = ust.boy / 100;
    // Çok uzun tablo yere değmesin
    return [{ tablo: ust, x, y: Math.max(GOZ_HIZASI, boy / 2 + 0.25) }];
  }

  return [
    { tablo: ust, x, y: GOZ_HIZASI + (UST_USTE_ARA + alt.boy / 100) / 2 },
    { tablo: alt, x, y: GOZ_HIZASI - (UST_USTE_ARA + ust.boy / 100) / 2 }
  ];
}

// Tabloları yan yana dizer: [{ tablo, x, y }]
function yanYanaDiz(tablolar, gorunenEn) {
  const sutunlar = sutunlaraAyir(tablolar);
  const enler = sutunlar.map((sutun) => Math.max(...sutun.map((tablo) => tablo.en)) / 100);
  const toplam = enler.reduce((en, sutunEni) => en + sutunEni + TABLO_ARASI, -TABLO_ARASI);

  // Tablolar ekrana sığıyorsa kişinin sağında kalan yerde ortalanır
  let sol = KISI_PAYI + Math.max(0, (gorunenEn - KISI_PAYI - 0.3 - toplam) / 2);

  return sutunlar.flatMap((sutun, sira) => {
    const yerler = sutunuYerlestir(sutun, sol + enler[sira] / 2);
    sol += enler[sira] + TABLO_ARASI;
    return yerler;
  });
}

function asiliTabloOlustur({ tablo, x, y }) {
  const baglanti = gorselBaglantisiOlustur(tablo, "tablo ahsap");
  baglanti.style.setProperty("--en", tablo.en / 100);
  baglanti.style.setProperty("--boy", tablo.boy / 100);
  baglanti.style.setProperty("--x", x);
  baglanti.style.setProperty("--y", y);
  pencereyeBagla(baglanti, tablo, baglanti);

  return baglanti;
}

function duvariCiz() {
  const koleksiyon = koleksiyonuOku();
  const olcululer = koleksiyon.filter((tablo) => tablo.en && tablo.boy);
  const gorunenEn = oda.clientWidth / metreyiOlc();
  const yerler = yanYanaDiz(olcululer, gorunenEn);

  // Duvar 3 metre yüksek ve en az ekran kadar geniş (CSS'te min-width),
  // tablolar sığmazsa büyür
  const sagKenarlar = yerler.map(({ tablo, x }) => x + tablo.en / 200 + 0.4);
  const ustKenarlar = yerler.map(({ tablo, y }) => y + tablo.boy / 200 + 0.2);
  duvarYuzeyi.style.setProperty("--duvar-eni", Math.max(1, ...sagKenarlar));
  duvarYuzeyi.style.setProperty("--duvar-boyu", Math.max(3, ...ustKenarlar));

  asiliTablolar.replaceChildren(...yerler.map(asiliTabloOlustur));

  const olcusuzler = koleksiyon.length - olcululer.length;
  document.getElementById("duvar-notu").textContent = olcusuzler > 0
    ? `Müzede ölçüsü yazmayan ${olcusuzler} tablo duvarda değil, yalnızca aşağıdaki listede.`
    : "";
}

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
window.addEventListener("resize", duvariCiz);

// Tablo pencereden indirildiyse açıldığı yer artık yok, odak başlığa geçer
document.getElementById("pencere").addEventListener("close", () => {
  if (!acildigiYer.odak.isConnected) {
    koleksiyonBasligi.focus({ preventScroll: true });
  }
});

koleksiyonuGoster();
eskiKayitlariYenile();
