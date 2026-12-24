// Tablo penceresi: tıklanan tablo durduğu yerden büyüyerek açılır.
// Pencerenin HTML'i index.html'in ve koleksiyon.html'in sonundaki <dialog> öğesinde.

const pencere = document.getElementById("pencere");
const pencereDuvari = document.getElementById("pencere-duvari");
const yakinlasmaDugmesi = document.getElementById("pencere-gorseli");
const pencereDugmeleri = document.getElementById("pencere-dugmeleri");
const kapatDugmesi = document.getElementById("pencere-kapat");
const ayniYillar = document.getElementById("ayni-yillar");
const ayniYillarDurumu = document.getElementById("ayni-yillar-durumu");
const ayniYillarListesi = document.getElementById("ayni-yillar-listesi");

// Pencere kapanınca dönülecek yer: { gorsel, odak }
let acildigiYer = null;

// Pencerede gösterilen tablonun kimliği
let acikTablo = null;

/* ---------- İçerik ---------- */
// Tablonun yapıldığı dönem; pencere o dönemin duvar rengini ve çerçevesini alır
function tablonunDonemi(tablo) {
  const yil = tablo.baslangicYili;
  return DONEMLER.find((donem) => yil <= (donem.sonYil ?? Infinity)) || DONEMLER.at(-1);
}

function pencereyiDoldur(tablo) {
  acikTablo = tablo.id;
  const donem = tablonunDonemi(tablo);
  pencere.style.setProperty("--renk", donem.duvarRengi);
  pencere.style.setProperty("--yazi", donem.yaziRengi);

  const gorsel = gorselOlustur(tablo);
  gorsel.loading = "eager";
  yakinlasmaDugmesi.className = "pencere-gorseli " + donem.cerceve;
  yakinlasmaDugmesi.replaceChildren(gorsel);
  yakinlasmayiAyarla(false);

  document.getElementById("pencere-adi").textContent = tablo.ad;
  document.getElementById("pencere-ressami").textContent = tablo.uyruk
    ? `${tablo.sanatci} (${tablo.uyruk})`
    : tablo.sanatci;
  document.getElementById("pencere-yili").textContent = [tablo.yil, donem.ad].filter(Boolean).join(", ");
  document.getElementById("pencere-kunyesi").href = detayAdresiOlustur(tablo);

  // Düğme her tablo için yeniden oluşturulur, eskisinin olayı kalmasın
  const eklemeDugmesi = ogeOlustur("button", "dolu");
  eklemeDugmesi.type = "button";
  koleksiyonDugmesiniBagla(eklemeDugmesi, tablo);
  pencereDugmeleri.querySelector("button")?.remove();
  pencereDugmeleri.prepend(eklemeDugmesi);

  gercekBoyuGoster(tablo);
  ayniYillariGoster(tablo);
}

/* ---------- Gerçek boy ---------- */
// Tablo, 170 cm'lik bir kişinin yanında aynı ölçekte görünür.
// Buradaki sayılar santimetre; CSS bunları sahneye sığacak ölçekle çarpar.
function gercekBoyuGoster(tablo) {
  const kutu = document.getElementById("gercek-boy");
  const { en, boy } = tablo;
  kutu.hidden = !(en && boy);

  if (kutu.hidden) {
    return;
  }

  // Tablonun ortası göz hizasında (155 cm), altı yerden en az 25 cm yukarıda
  const yerdenYukseklik = Math.max(25, 155 - boy / 2);

  kutu.style.setProperty("--en", en);
  kutu.style.setProperty("--boy", boy);
  kutu.style.setProperty("--yukseklik", yerdenYukseklik);
  // Sahne en az kişinin boyu kadar yüksek; yanda kişiye ve boşluklara 120 cm kalır
  kutu.style.setProperty("--sahne-boyu", Math.max(185, yerdenYukseklik + boy + 10));
  kutu.style.setProperty("--sahne-eni", en + 120);

  document.getElementById("boy-tablosu").replaceChildren(gorselOlustur(tablo));
  const yaz = (sayi) => sayi.toLocaleString("tr");
  document.getElementById("boy-yazisi").textContent =
    `Eni ${yaz(en)} cm, boyu ${yaz(boy)} cm. Yanındaki kişi 170 cm.`;
}

/* ---------- Aynı yıllarda ---------- */
function komsuOlustur(tablo) {
  const baglanti = gorselBaglantisiOlustur(tablo, "komsu");
  baglanti.title = `${tablo.ad}, ${tablo.sanatci}, ${tablo.yil}`;
  baglanti.addEventListener("click", (olay) => {
    if (!yeniSekmeMi(olay)) {
      olay.preventDefault();
      komsuyaGec(tablo);
    }
  });

  return baglanti;
}

async function ayniYillariGoster(tablo) {
  ayniYillar.hidden = false;
  ayniYillarDurumu.textContent = "Tablolar yükleniyor…";
  ayniYillarListesi.replaceChildren();

  let komsular = [];

  try {
    komsular = await ayniYillariGetir(tablo);
  } catch (hata) {
    console.error(hata);
    // Müzenin sunucusu yanıt vermediyse kayıtlı 45 tablodan seçilir
    komsular = ayniYillariSec(yedekleriGetir(), tablo);
  }

  // Yanıt beklenirken başka tabloya geçildiyse bu liste artık eski
  if (acikTablo !== tablo.id) {
    return;
  }

  ayniYillarDurumu.textContent = "";
  ayniYillarListesi.replaceChildren(...komsular.map(komsuOlustur));
  // Liste gelmediyse bölüm boş durmasın
  ayniYillar.hidden = komsular.length === 0;
}

// Pencere kapanmadan içindeki tablo değişir
function komsuyaGec(tablo) {
  // Bu tablo tıklanan yerde asılı değil, kapanırken oraya küçülmesin
  acildigiYer.gorsel = null;
  pencereyiDoldur(tablo);
  pencere.scrollTop = 0;
  document.getElementById("pencere-bilgisi").scrollTop = 0;
  // Tıklanan bağlantı silindi, odak pencerenin içinde kalsın
  kapatDugmesi.focus();
}

/* ---------- Açma ve kapatma ---------- */
// Büyüme, tarayıcının View Transitions özelliğiyle yapılır: aynı adı taşıyan iki
// öğeden biri diğerine dönüşür. Duvardaki tabloya bu ad yalnızca geçiş sürerken verilir.
const GECIS_ADI = "tablo";

function gecisYapilirMi(gorsel) {
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gorselHazir = gorsel?.isConnected && gorsel.complete && gorsel.naturalWidth > 0;

  return Boolean(document.startViewTransition) && !azHareket && Boolean(gorselHazir);
}

// acan: tıklanan bağlantı ya da düğme, kapanınca odak ona döner
function pencereyiAc(tablo, acan, gorsel) {
  // Önceki kapanış daha sürüyorsa iki tablo aynı adı taşımasın
  acildigiYer?.gorsel?.style.removeProperty("view-transition-name");
  acildigiYer = { gorsel, odak: acan };
  pencereyiDoldur(tablo);
  // Geçmişe bir adım eklenir, geri tuşu siteden çıkmak yerine pencereyi kapatır
  history.pushState({ pencere: true }, "");

  if (!gecisYapilirMi(gorsel)) {
    pencere.showModal();
    return;
  }

  gorsel.style.viewTransitionName = GECIS_ADI;

  const gecis = document.startViewTransition(async () => {
    gorsel.style.viewTransitionName = "";
    pencere.showModal();
    // Görsel çizilmeye hazır olmadan büyüme başlamasın
    await yakinlasmaDugmesi.querySelector("img")?.decode().catch(() => {});
  });

  // Geçiş yarıda kesilirse pencere yine açılmış olur, hata sayılmaz
  gecis.ready.catch(() => {});
}

// Pencereyi kapatır, odağı tıklanan tabloya geri verir
function pencereyiBitir() {
  pencere.close();
  acildigiYer.odak.focus({ preventScroll: true });
}

function pencereyiKapat() {
  if (!pencere.open) {
    return;
  }

  const gorsel = acildigiYer?.gorsel;

  if (!gecisYapilirMi(gorsel)) {
    pencereyiBitir();
    return;
  }

  // Yakınlaşmış tablo önce kendi boyuna döner
  yakinlasmayiAyarla(false);

  const gecis = document.startViewTransition(() => {
    pencereyiBitir();
    gorsel.style.viewTransitionName = GECIS_ADI;
  });

  gecis.ready.catch(() => {});
  gecis.finished.finally(() => {
    gorsel.style.viewTransitionName = "";
  });
}

// Ctrl, Shift ya da orta tuşla yeni sekmede açmak isteyene karışılmaz
function yeniSekmeMi(olay) {
  return olay.ctrlKey || olay.metaKey || olay.shiftKey || olay.altKey;
}

// Bağlantıya düz tıklanınca detay sayfası yerine pencere açılır.
// kutu: tablonun görselini de içeren kart ya da bağlantının kendisi
function pencereyeBagla(baglanti, tablo, kutu) {
  baglanti.addEventListener("click", (olay) => {
    // defaultPrevented: duvarı çekip bırakmış, tıklama sayılmaz
    if (yeniSekmeMi(olay) || olay.defaultPrevented) {
      return;
    }

    olay.preventDefault();
    pencereyiAc(tablo, baglanti, kutu.querySelector("img"));
  });
}

// Görseline ya da adına tıklanınca pencereyi açan tablo kartı
function pencereliKartOlustur(tablo, dugmeOlustur) {
  const kart = sergiKartiOlustur(tablo, dugmeOlustur);
  kart.querySelectorAll("a").forEach((baglanti) => pencereyeBagla(baglanti, tablo, kart));

  return kart;
}

/* ---------- Yakınlaşma ---------- */
function yakinlasmayiAyarla(yakin) {
  yakinlasmaDugmesi.setAttribute("aria-pressed", String(yakin));
}

// Yakınlaşınca imlecin (ya da parmağın) gösterdiği yer görünür
function bakilanYeriAyarla(olay) {
  const kutu = yakinlasmaDugmesi.getBoundingClientRect();
  const yuzde = (deger) => Math.min(Math.max(deger, 0), 1) * 100 + "%";

  yakinlasmaDugmesi.style.setProperty("--x", yuzde((olay.clientX - kutu.left) / kutu.width));
  yakinlasmaDugmesi.style.setProperty("--y", yuzde((olay.clientY - kutu.top) / kutu.height));
}

/* ---------- Olaylar ---------- */
yakinlasmaDugmesi.addEventListener("click", () => {
  yakinlasmayiAyarla(yakinlasmaDugmesi.getAttribute("aria-pressed") !== "true");
});
yakinlasmaDugmesi.addEventListener("pointerdown", bakilanYeriAyarla);
yakinlasmaDugmesi.addEventListener("pointermove", bakilanYeriAyarla);

kapatDugmesi.addEventListener("click", pencereyiKapat);

// Tablonun çevresindeki boş duvara tıklamak da kapatır
pencereDuvari.addEventListener("click", (olay) => {
  if (olay.target === pencereDuvari) {
    pencereyiKapat();
  }
});

// Esc tuşu: tarayıcı pencereyi birden kapatmasın, tablo yerine küçülerek dönsün
pencere.addEventListener("cancel", (olay) => {
  olay.preventDefault();
  pencereyiKapat();
});

// Geri tuşuna basıldı ya da telefonda parmakla geri kaydırıldı
window.addEventListener("popstate", (olay) => {
  if (olay.hasUAVisualTransition && pencere.open) {
    // Geçişi tarayıcı kendisi gösterdi, küçülme bir daha oynatılmaz
    pencereyiBitir();
  } else {
    pencereyiKapat();
  }
});

// Pencere düğmeyle ya da Esc ile kapandıysa geçmişe eklenen adım geri alınır
pencere.addEventListener("close", () => {
  if (history.state?.pencere) {
    history.back();
  }
});
