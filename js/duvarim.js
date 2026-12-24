// Duvarım sayfasındaki duvar: tablolar gerçek boyutlarıyla asılır, fareyle,
// parmakla ya da ok tuşlarıyla taşınır. Duvar rengi ve çerçeve de burada seçilir.

const duvarimBolumu = document.getElementById("duvarim");
const oda = document.getElementById("oda");
const duvarYuzeyi = document.getElementById("duvar-yuzeyi");
const duvarKisisi = document.getElementById("duvar-kisisi");
const asiliTablolar = document.getElementById("asili-tablolar");
const secenekler = document.getElementById("duvar-secenekleri");

// Duvardaki bütün ölçüler metre. x soldan, y yerden tablonun ortasına kadar.
const GOZ_HIZASI = 1.55;
// Duvarın solunda kişinin durduğu yer
const KISI_PAYI = 1.4;
const TABLO_ARASI = 0.35;
const UST_USTE_ARA = 0.2;
// En sağdaki tablodan duvarın sonuna kadar
const SAG_PAY = 0.25;
// Çerçevenin duvarın kenarına değmemesi için
const KENAR_PAYI = 0.1;

/* ---------- Kayıt ---------- */
// localStorage'daki "duvarim": { renk, cerceve, yerler: { kimlik: { x, y } } }.
// Yerler metre olduğu için duvar telefonda da bilgisayarda da aynı kurulur.
function duvarimiOku() {
  const kayit = kayitOku("duvarim", {});

  return {
    renk: kayit?.renk || "yesil",
    cerceve: kayit?.cerceve || "ahsap",
    yerler: kayit?.yerler || {}
  };
}

function duvarimiYaz(degisenler) {
  kayitYaz("duvarim", { ...duvarimiOku(), ...degisenler });
}

/* ---------- Yerleştirme ---------- */
// Duvarda asılı tablolar: [{ tablo, x, y, oge }]
let asililar = [];

// 1 metrenin ekrandaki karşılığı; kişinin boyu 1,7 metre
function metreyiOlc() {
  return duvarKisisi.offsetHeight / 1.7;
}

// Tablonun ortası göz hizasında durur, çok uzun tablo yere değmesin diye yukarı kayar
function asilacakYukseklik(tablo) {
  return Math.max(GOZ_HIZASI, tablo.boy / 200 + 0.25);
}

// Tek tablo ya da üst üste iki tablo
function sutunuYerlestir([ust, alt], x) {
  if (!alt) {
    return [{ tablo: ust, x, y: asilacakYukseklik(ust) }];
  }

  return [
    { tablo: ust, x, y: GOZ_HIZASI + (UST_USTE_ARA + alt.boy / 100) / 2 },
    { tablo: alt, x, y: GOZ_HIZASI - (UST_USTE_ARA + ust.boy / 100) / 2 }
  ];
}

// Tabloları sol kenardan başlayarak yan yana dizer
function yanYanaDiz(tablolar, solKenar) {
  let sol = solKenar;

  return sutunlaraAyir(tablolar).flatMap((sutun) => {
    const en = Math.max(...sutun.map((tablo) => tablo.en)) / 100;
    const yerler = sutunuYerlestir(sutun, sol + en / 2);
    sol += en + TABLO_ARASI;
    return yerler;
  });
}

function sagKenar({ tablo, x }) {
  return x + tablo.en / 200;
}

// Hiç taşınmamış duvar: tablolar ekrana sığıyorsa kişinin sağında ortalanır
function ortalayarakDiz(tablolar) {
  const yerler = yanYanaDiz(tablolar, KISI_PAYI);
  const gorunenEn = oda.clientWidth / metreyiOlc();
  const bosluk = gorunenEn - SAG_PAY - Math.max(0, ...yerler.map(sagKenar));

  return yerler.map((yer) => ({ ...yer, x: yer.x + Math.max(0, bosluk / 2) }));
}

// Taşınmış duvar: tablolar bırakıldıkları yerde, yeni asılanlar en sağda
function kayittanDiz(tablolar, kayitliYerler) {
  const yerler = tablolar
    .filter((tablo) => kayitliYerler[tablo.id])
    .map((tablo) => ({ tablo, ...kayitliYerler[tablo.id] }));
  const yeniler = tablolar.filter((tablo) => !kayitliYerler[tablo.id]);
  const sonKenar = Math.max(KISI_PAYI, ...yerler.map((yer) => sagKenar(yer) + TABLO_ARASI));

  return [...yerler, ...yanYanaDiz(yeniler, sonKenar)];
}

function yerleriBul(tablolar) {
  const { yerler } = duvarimiOku();
  const tasinmis = tablolar.some((tablo) => yerler[tablo.id]);

  return tasinmis ? kayittanDiz(tablolar, yerler) : ortalayarakDiz(tablolar);
}

/* ---------- Çizme ---------- */
function yeriniAyarla({ oge, x, y }) {
  oge.style.setProperty("--x", x);
  oge.style.setProperty("--y", y);
}

function duvarBoyu() {
  const ustKenarlar = asililar.map(({ tablo }) => asilacakYukseklik(tablo) + tablo.boy / 200 + 0.2);
  return Math.max(3, ...ustKenarlar);
}

// Duvar 3 metre yüksek ve en az ekran kadar geniş (CSS'te min-width),
// tablolar sığmazsa büyür
function duvariBuyut() {
  const sagKenarlar = asililar.map((asili) => sagKenar(asili) + SAG_PAY);
  duvarYuzeyi.style.setProperty("--duvar-eni", Math.max(1, ...sagKenarlar));
  duvarYuzeyi.style.setProperty("--duvar-boyu", duvarBoyu());
}

function asiliTabloOlustur(tablo) {
  const baglanti = gorselBaglantisiOlustur(tablo, "tablo");
  baglanti.dataset.id = tablo.id;
  baglanti.draggable = false;
  baglanti.style.setProperty("--en", tablo.en / 100);
  baglanti.style.setProperty("--boy", tablo.boy / 100);
  baglanti.setAttribute("aria-describedby", "duvar-yardimi");
  pencereyeBagla(baglanti, tablo, baglanti);

  return baglanti;
}

// Seçilen rengi ve çerçeveyi uygular, düğmelerde de işaretler.
// Renkler ve çerçeveler CSS'te, burada yalnızca sınıfın adı değişir.
function gorunumuUygula() {
  const { renk, cerceve } = duvarimiOku();
  duvarimBolumu.className = `duvarim ${renk} ${cerceve}`;

  secenekler.querySelectorAll("input").forEach((secenek) => {
    secenek.checked = secenek.value === (secenek.name === "renk" ? renk : cerceve);
  });
}

function duvariCiz() {
  const koleksiyon = koleksiyonuOku();
  const olcululer = koleksiyon.filter((tablo) => tablo.en && tablo.boy);

  gorunumuUygula();
  asililar = yerleriBul(olcululer).map((yer) => ({ ...yer, oge: asiliTabloOlustur(yer.tablo) }));
  asililar.forEach(yeriniAyarla);
  asiliTablolar.replaceChildren(...asililar.map((asili) => asili.oge));
  duvariBuyut();

  secenekler.hidden = olcululer.length === 0;
  document.getElementById("duvar-yardimi").hidden = olcululer.length === 0;

  const olcusuzler = koleksiyon.length - olcululer.length;
  document.getElementById("duvar-notu").textContent = olcusuzler > 0
    ? `Müzede ölçüsü yazmayan ${olcusuzler} tablo duvarda değil, yalnızca aşağıdaki listede.`
    : "";
}

/* ---------- Taşıma ---------- */
// Tablo duvarın dışına çıkmasın
function tasi(asili, x, y) {
  const enPayi = asili.tablo.en / 200 + KENAR_PAYI;
  const boyPayi = asili.tablo.boy / 200 + KENAR_PAYI;
  const duvarEni = duvarYuzeyi.offsetWidth / metreyiOlc();
  const arada = (deger, enAz, enCok) => Math.max(enAz, Math.min(enCok, deger));

  asili.x = arada(x, enPayi, duvarEni - enPayi);
  asili.y = arada(y, boyPayi, duvarBoyu() - boyPayi);
  yeriniAyarla(asili);
}

// Bir tablo taşınınca hepsinin yeri saklanır, diğerleri kendiliğinden kaymasın
function yerleriSakla() {
  const yerler = {};
  asililar.forEach(({ tablo, x, y }) => {
    yerler[tablo.id] = { x, y };
  });

  duvarimiYaz({ yerler });
  duvariBuyut();
}

function asiliyiBul(oge) {
  const baglanti = oge.closest(".tablo");
  return asililar.find((asili) => asili.oge === baglanti);
}

/* ---------- Fare ve parmak ---------- */
// Bu kadar pikselden kısa hareket sürükleme değil, tıklamadır
const SURUKLEME_ESIGI = 6;

// Sürüklenen tablo: { asili, parmak, basX, basY, farkX, farkY, oynadi }
let surukleme = null;
let tiklamayiYut = false;
let enOndeki = 0;

// İmlecin duvardaki yeri: metre olarak soldan ve yerden
function duvardakiYer(olay) {
  const yuzey = duvarYuzeyi.getBoundingClientRect();
  const metre = metreyiOlc();

  return {
    x: (olay.clientX - yuzey.left) / metre,
    y: duvarBoyu() - (olay.clientY - yuzey.top) / metre
  };
}

function tabloyuTut(olay) {
  tiklamayiYut = false;
  const asili = asiliyiBul(olay.target);

  if (!asili || olay.button !== 0 || surukleme) {
    return;
  }

  const yer = duvardakiYer(olay);
  surukleme = {
    asili,
    parmak: olay.pointerId,
    basX: olay.clientX,
    basY: olay.clientY,
    // Tablo ortasından değil, tutulduğu yerden taşınır
    farkX: asili.x - yer.x,
    farkY: asili.y - yer.y,
    oynadi: false
  };
}

// Tablo duvarın görünen kenarına yaklaşınca duvar da o yöne kayar
function kenardaKaydir(olay) {
  const kutu = oda.getBoundingClientRect();
  const kenar = 40;

  if (olay.clientX > kutu.right - kenar) {
    oda.scrollLeft += 12;
  } else if (olay.clientX < kutu.left + kenar) {
    oda.scrollLeft -= 12;
  }
}

function tabloyuSurukle(olay) {
  if (!surukleme || olay.pointerId !== surukleme.parmak) {
    return;
  }

  const { asili, basX, basY, farkX, farkY } = surukleme;

  if (!surukleme.oynadi) {
    if (Math.hypot(olay.clientX - basX, olay.clientY - basY) < SURUKLEME_ESIGI) {
      return;
    }

    surukleme.oynadi = true;
    asili.oge.setPointerCapture(olay.pointerId);
    asili.oge.classList.add("tutuluyor");
    // En son tutulan tablo öne geçer
    enOndeki += 1;
    asili.oge.style.zIndex = enOndeki;
  }

  kenardaKaydir(olay);
  const yer = duvardakiYer(olay);
  tasi(asili, yer.x + farkX, yer.y + farkY);
}

function tabloyuBirak(olay) {
  if (!surukleme || olay.pointerId !== surukleme.parmak) {
    return;
  }

  const { asili, oynadi } = surukleme;
  surukleme = null;

  if (oynadi) {
    // Bırakınca gelen tıklama pencereyi açmasın
    tiklamayiYut = true;
    asili.oge.classList.remove("tutuluyor");
    yerleriSakla();
  }
}

/* ---------- Klavye ---------- */
// Her basış tabloyu 5 santimetre taşır
const OK_YONLERI = {
  ArrowLeft: [-0.05, 0],
  ArrowRight: [0.05, 0],
  ArrowUp: [0, 0.05],
  ArrowDown: [0, -0.05]
};

function tusaBasildi(olay) {
  tiklamayiYut = false;
  const asili = asiliyiBul(olay.target);

  if (!asili || olay.altKey || olay.ctrlKey || olay.metaKey) {
    return;
  }

  const yon = OK_YONLERI[olay.key];

  if (yon) {
    // Ok tuşu sayfayı ya da duvarı kaydırmasın
    olay.preventDefault();
    tasi(asili, asili.x + yon[0], asili.y + yon[1]);
    yerleriSakla();
    asili.oge.scrollIntoView({ block: "nearest", inline: "nearest" });
  } else if (olay.key === "Delete") {
    klavyeyleIndir(asili);
  }
}

// Tablo inince odak sıradaki tabloya, tablo kalmadıysa duvara geçer
function klavyeyleIndir(asili) {
  const sira = asililar.indexOf(asili);
  koleksiyonuDegistir(asili.tablo);

  const siradaki = asililar[Math.min(sira, asililar.length - 1)];
  (siradaki?.oge || oda).focus();
}

/* ---------- Olaylar ---------- */
asiliTablolar.addEventListener("pointerdown", tabloyuTut);
asiliTablolar.addEventListener("pointermove", tabloyuSurukle);
asiliTablolar.addEventListener("pointerup", tabloyuBirak);
asiliTablolar.addEventListener("pointercancel", tabloyuBirak);
asiliTablolar.addEventListener("keydown", tusaBasildi);

// Tarayıcının kendi resim sürüklemesi araya girmesin
asiliTablolar.addEventListener("dragstart", (olay) => olay.preventDefault());

// true: bu dinleyici tablonun kendi tıklama olayından önce çalışır
asiliTablolar.addEventListener("click", (olay) => {
  if (tiklamayiYut) {
    olay.preventDefault();
    tiklamayiYut = false;
  }
}, true);

secenekler.addEventListener("change", (olay) => {
  duvarimiYaz({ [olay.target.name]: olay.target.value });
  gorunumuUygula();
});

document.getElementById("yan-yana-diz").addEventListener("click", () => {
  duvarimiYaz({ yerler: {} });

  // Tablolar yeniden oluşturulmaz, eski yerlerinden kayarak dizilir
  const yeniYerler = ortalayarakDiz(koleksiyonuOku().filter((tablo) => tablo.en && tablo.boy));
  yeniYerler.forEach(({ tablo, x, y }) => {
    const asili = asililar.find((digeri) => digeri.tablo.id === tablo.id);
    Object.assign(asili, { x, y });
    yeriniAyarla(asili);
  });

  duvariBuyut();
  oda.scrollTo({ left: 0, behavior: "smooth" });
});

// Telefonda adres çubuğu gizlenince de "resize" çalışır, yalnızca en değişince çizilir
let odaEni = oda.clientWidth;

window.addEventListener("resize", () => {
  if (oda.clientWidth !== odaEni) {
    odaEni = oda.clientWidth;
    duvariCiz();
  }
});
