// Beş yüzyıllık duvar: 45 tablo yapıldıkları sırayla ve gerçek boyutlarıyla asılır.
// Dönemler ve tabloların kimlikleri js/veri.js içindeki DONEMLER dizisinden gelir.

const serit = document.getElementById("serit");
const duvarDurumu = document.getElementById("duvar-durumu");
const zamanCizgisi = document.getElementById("zaman-cizgisi");
const yillar = document.getElementById("yillar");
const yuruDugmesi = document.getElementById("yuru");
const oynatDugmesi = document.getElementById("oynat");

// Bir tablo bu sürede gelmezse kayıtlı bilgisiyle asılır (milisaniye)
const TABLO_BEKLEMESI = 3000;

// Her dönemin sonunda duran ziyaretçiler, img klasöründeki siluetlerin adları
const ZIYARETCILER = [
  ["kadin"],
  ["adam", "cocuk"],
  ["kadin"],
  ["adam"],
  ["kadin", "cocuk"],
];

/* ---------- Duvarı çizme ---------- */
// CSS bu ölçüleri 1 metrenin ekrandaki karşılığıyla çarpar
function olcuyuAyarla(oge, tablo) {
  oge.style.setProperty("--en", tablo.en / 100);
  oge.style.setProperty("--boy", tablo.boy / 100);
}

function tabloEtiketiOlustur(tablo) {
  const etiket = ogeOlustur("span", "tablo-etiketi");
  etiket.append(
    ogeOlustur("b", "", tablo.sanatci),
    ogeOlustur("cite", "", tablo.ad),
    ", ",
    ogeOlustur("span", "yil", tablo.yil)
  );

  return etiket;
}

// Tablo gelene kadar yerinde duran boş çerçeve. Ölçüsü ve etiketi kayıtlı
// bilgiden gelir, tablo asılınca duvar kaymaz.
function bosCerceveOlustur(tablo, cerceve) {
  const kutu = ogeOlustur("div", "tablo " + cerceve);
  kutu.dataset.id = tablo.id;
  olcuyuAyarla(kutu, tablo);
  kutu.append(ogeOlustur("span", "tablo-yeri"), tabloEtiketiOlustur(tablo));

  return kutu;
}

function tabloOlustur(tablo, cerceve) {
  const baglanti = ogeOlustur("a", "tablo " + cerceve);
  baglanti.href = detayAdresiOlustur(tablo);
  olcuyuAyarla(baglanti, tablo);
  baglanti.append(gorselOlustur(tablo), tabloEtiketiOlustur(tablo));
  pencereyeBagla(baglanti, tablo, baglanti);
  return baglanti;
}

// Dönemin başında duran ad ve kısa açıklama
function donemYazisiOlustur(donem) {
  const kutu = ogeOlustur("div", "donem-yazisi");
  kutu.append(ogeOlustur("h2", "", donem.ad), ogeOlustur("p", "", donem.yazi));

  return kutu;
}

// Duvarın bittiği yerdeki çağrı
function duvarSonuOlustur() {
  const kutu = ogeOlustur("div", "duvar-sonu");
  const baglanti = ogeOlustur("a", "dugme", "Duvarımı kur");
  baglanti.href = "koleksiyon.html";
  kutu.append(ogeOlustur("h2", "", "Şimdi sıra senin duvarında"), baglanti);

  return kutu;
}

function ziyaretciOlustur(kim) {
  const siluet = ogeOlustur("img", "ziyaretci " + kim);
  // Süs olduğu için alt boş, ekran okuyucu atlar
  siluet.alt = "";
  siluet.src = "img/" + kim + ".svg";

  return siluet;
}

function donemOlustur(donem, sira) {
  const bolum = ogeOlustur("section", "donem");
  bolum.setAttribute("aria-label", donem.ad);
  bolum.style.setProperty("--renk", donem.duvarRengi);
  bolum.style.setProperty("--yazi", donem.yaziRengi);

  const tablolar = donem.tablolar.map(yedekTablo);
  const sutunlar = sutunlaraAyir(tablolar).map((grup) => {
    const sutun = ogeOlustur("div", "sutun");
    sutun.append(...grup.map((tablo) => bosCerceveOlustur(tablo, donem.cerceve)));
    return sutun;
  });

  // İlk dönemin yazısı HTML'deki karşılama bölümünde duruyor
  if (donem !== DONEMLER[0]) {
    bolum.append(donemYazisiOlustur(donem));
  }

  bolum.append(...sutunlar, ...ZIYARETCILER[sira].map(ziyaretciOlustur));
  return bolum;
}

/* ---------- Tabloları asma ---------- */
function bekle(sure) {
  return new Promise((tamam) => setTimeout(tamam, sure));
}

// Tabloyu müzeden ister; süre dolarsa ya da istek hata verirse null döner
async function muzedenGetir(kimlik) {
  try {
    return await Promise.race([eserGetir(kimlik), bekle(TABLO_BEKLEMESI)]) || null;
  } catch (hata) {
    console.warn("Tablo müzeden alınamadı:", kimlik);
    return null;
  }
}

// Boş çerçevenin yerine tabloyu asar. Müzeden geldiyse true döner.
async function tabloyuAs(kimlik, cerceve) {
  const gelen = await muzedenGetir(kimlik);
  const yer = serit.querySelector(`.tablo[data-id="${kimlik}"]`);
  yer.replaceWith(tabloOlustur(gelen || yedekTablo(kimlik), cerceve));

  return gelen !== null;
}

/* ---------- Zaman çizgisi ---------- */
function kaydir(konum) {
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  serit.scrollTo({ left: konum, behavior: azHareket ? "auto" : "smooth" });
}

// Ekran genişliğinin bir oranı kadar ileri (artı) ya da geri (eksi) yürür
function adimAt(oran) {
  yurumeyiDurdur();
  kaydir(serit.scrollLeft + serit.clientWidth * oran);
}

function donemDugmesiOlustur(donem, sira) {
  const dugme = ogeOlustur("button");
  dugme.type = "button";
  dugme.setAttribute("aria-label", donem.kisa + ", " + donem.ad + " duvarına git");
  dugme.style.setProperty("--renk", donem.duvarRengi);
  dugme.append(ogeOlustur("span", "", donem.kisa));

  dugme.addEventListener("click", () => {
    yurumeyiDurdur();
    // İlk dönem karşılama yazısıyla birlikte en baştan başlar
    kaydir(sira === 0 ? 0 : serit.querySelectorAll(".donem")[sira].offsetLeft);
  });

  return dugme;
}

// Kaydırdıkça ilerleme çizgisini uzatır, bulunulan dönemin düğmesini işaretler
function cizgiyiGuncelle() {
  const yol = serit.scrollWidth - serit.clientWidth;
  yillar.style.setProperty("--ilerleme", yol > 0 ? serit.scrollLeft / yol : 0);

  const bakilanYer = serit.scrollLeft + serit.clientWidth * 0.45;
  const gecilenler = [...serit.querySelectorAll(".donem")]
    .filter((bolum) => bolum.offsetLeft <= bakilanYer);
  const simdiki = Math.max(gecilenler.length - 1, 0);

  yillar.querySelectorAll("button").forEach((dugme, sira) => {
    if (sira === simdiki) {
      dugme.setAttribute("aria-current", "true");
    } else {
      dugme.removeAttribute("aria-current");
    }
  });
}

/* ---------- Ziyaretçiler ---------- */
// Öndeki ziyaretçiler duvardan biraz hızlı kayar, böylece derinlik hissedilir
function ziyaretcileriKaydir() {
  const ekranOrtasi = serit.scrollLeft + serit.clientWidth / 2;

  serit.querySelectorAll(".donem").forEach((bolum) => {
    const uzaklik = bolum.offsetLeft + bolum.offsetWidth - ekranOrtasi;

    // Ekrandan uzaktakileri kaydırmaya gerek yok
    if (Math.abs(uzaklik) < serit.clientWidth * 1.5) {
      bolum.style.setProperty("--kayma", uzaklik * 0.16 + "px");
    }
  });
}

/* ---------- Kendi kendine yürüme ---------- */
// requestAnimationFrame'in verdiği numara; 0 ise duruyor
let yurume = 0;

function yurumeDugmeleriniGuncelle() {
  yuruDugmesi.textContent = yurume ? "Dur" : "Yürümeye başla";
  oynatDugmesi.setAttribute("aria-pressed", String(yurume !== 0));
}

function yurumeyiDurdur() {
  cancelAnimationFrame(yurume);
  yurume = 0;
  yurumeDugmeleriniGuncelle();
}

function yurumeyiBaslat() {
  const son = serit.scrollWidth - serit.clientWidth;
  // Duvarın sonundayken basılırsa baştan başlar
  let konum = serit.scrollLeft >= son - 1 ? 0 : serit.scrollLeft;
  let oncekiAn = performance.now();

  function ilerle(an) {
    // Sekme arka planda kalıp dönünce duvar birden atlamasın diye en çok 50 ms sayılır
    const gecenSure = Math.min(Math.max(an - oncekiAn, 0), 50) / 1000;
    oncekiAn = an;

    // Hız duvarın yüksekliğine bağlı, her ekranda aynı tempo hissedilir
    konum += serit.clientHeight * 0.26 * gecenSure;
    serit.scrollLeft = konum;

    if (konum >= serit.scrollWidth - serit.clientWidth) {
      yurumeyiDurdur();
    } else {
      yurume = requestAnimationFrame(ilerle);
    }
  }

  yurume = requestAnimationFrame(ilerle);
  yurumeDugmeleriniGuncelle();
}

function yurumeyiDegistir() {
  if (yurume) {
    yurumeyiDurdur();
  } else {
    yurumeyiBaslat();
  }
}

/* ---------- Fareyle tutup çekme ---------- */
// Bu kadar pikselden az oynarsa çekme değil tıklama sayılır
const CEKME_ESIGI = 6;

// Bırakınca duvar en çok bu kadar piksel daha kayar
const EN_UZUN_KAYMA = 700;

// Fare basılıyken: { basX, basKonum, sonX, sonAn, hiz, cekildi }
let tutus = null;

function tut(olay) {
  // "Yürümeye başla" düğmesi de şeridin içinde, kendi tıklamasını kendisi yönetir
  if (olay.target.closest("button")) {
    return;
  }

  yurumeyiDurdur();

  // Dokunmatik ekranda tarayıcının kendi kaydırması çalışır
  if (olay.pointerType === "mouse" && olay.button === 0) {
    tutus = {
      basX: olay.clientX,
      basKonum: serit.scrollLeft,
      sonX: olay.clientX,
      sonAn: olay.timeStamp,
      hiz: 0,
      cekildi: false,
    };
  }
}

function cek(olay) {
  if (!tutus) {
    return;
  }

  // Fare pencerenin dışında bırakılmışsa tuş artık basılı değildir
  if (olay.buttons === 0) {
    birak(olay);
    return;
  }

  const fark = olay.clientX - tutus.basX;

  if (Math.abs(fark) > CEKME_ESIGI) {
    tutus.cekildi = true;
    serit.classList.add("cekiliyor");
  }

  if (tutus.cekildi) {
    serit.scrollLeft = tutus.basKonum - fark;
  }

  tutus.hiz = olay.clientX - tutus.sonX;
  tutus.sonX = olay.clientX;
  tutus.sonAn = olay.timeStamp;
}

function birak(olay) {
  if (!tutus) {
    return;
  }

  // Fare hareket ederken bırakılınca duvar biraz daha kayar
  const hareketliydi = olay.timeStamp - tutus.sonAn < 80;

  if (tutus.cekildi && hareketliydi && Math.abs(tutus.hiz) > 3) {
    const kayma = Math.min(Math.abs(tutus.hiz) * 14, EN_UZUN_KAYMA);
    kaydir(serit.scrollLeft - Math.sign(tutus.hiz) * kayma);
  }

  serit.classList.remove("cekiliyor");
  // click olayı bırakmadan hemen sonra gelir, cekildi bilgisi ona kadar kalmalı
  setTimeout(() => {
    tutus = null;
  });
}

// Çekip bırakmak tabloya tıklamak sayılmaz
function cekmeTiklamasiniEngelle(olay) {
  if (tutus?.cekildi) {
    olay.preventDefault();
  }
}

/* ---------- Klavye ---------- */
function okTusunaBas(olay) {
  const yonler = { ArrowRight: 1, ArrowLeft: -1 };
  const yon = yonler[olay.key];
  // Yazı yazarken ve tablo penceresi açıkken duvar yürümez
  const mesgul = olay.target.closest("input, select, textarea, dialog");
  // Alt + sol ok tarayıcıda "geri" demek, ona karışılmaz
  const kisayol = olay.altKey || olay.ctrlKey || olay.metaKey || olay.shiftKey;
  const duvarGorunuyor = serit.getBoundingClientRect().bottom > innerHeight * 0.4;

  if (yon && !mesgul && !kisayol && duvarGorunuyor) {
    olay.preventDefault();
    adimAt(yon * 0.45);
  }
}

/* ---------- Başlangıç ---------- */
function yurumeyiHazirla() {
  yillar.append(...DONEMLER.map(donemDugmesiOlustur));
  zamanCizgisi.hidden = false;
  yuruDugmesi.disabled = false;
  cizgiyiGuncelle();
  ziyaretcileriKaydir();

  yuruDugmesi.addEventListener("click", yurumeyiDegistir);
  oynatDugmesi.addEventListener("click", yurumeyiDegistir);
  document.getElementById("ileri").addEventListener("click", () => adimAt(0.7));
  document.getElementById("geri").addEventListener("click", () => adimAt(-0.7));

  serit.addEventListener("scroll", cizgiyiGuncelle, { passive: true });
  serit.addEventListener("scroll", ziyaretcileriKaydir, { passive: true });
  serit.addEventListener("wheel", yurumeyiDurdur, { passive: true });
  serit.addEventListener("pointerdown", tut);
  document.addEventListener("pointermove", cek);
  document.addEventListener("pointerup", birak);
  // true: tablonun kendi tıklama olayından önce çalışsın
  serit.addEventListener("click", cekmeTiklamasiniEngelle, true);
  // Tarayıcı bağlantıyı ya da resmi sürüklemeye başlamasın
  serit.addEventListener("dragstart", (olay) => olay.preventDefault());
  document.addEventListener("keydown", okTusunaBas);
  window.addEventListener("resize", cizgiyiGuncelle);
  window.addEventListener("resize", ziyaretcileriKaydir);
}

// Duvar boş çerçevelerle hemen kurulur, tablolar geldikçe yerlerine asılır
async function duvariKur() {
  const bolumler = DONEMLER.map(donemOlustur);
  bolumler.at(-1).append(duvarSonuOlustur());
  serit.append(...bolumler);
  yurumeyiHazirla();

  // Her tablo için ayrı bir istek gider, hepsi aynı anda
  const asilanlar = await Promise.all(DONEMLER.flatMap((donem) => {
    return donem.tablolar.map((kimlik) => tabloyuAs(kimlik, donem.cerceve));
  }));

  if (!asilanlar.includes(true)) {
    duvarDurumu.textContent = "Müzenin sunucusu şu an yanıt vermiyor, duvar kayıtlı bilgilerle asıldı.";
  }
}

duvariKur();
