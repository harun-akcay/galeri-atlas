// Tablo penceresi: tıklanan tablo durduğu yerden büyüyerek açılır.
// Pencerenin HTML'i index.html'in sonundaki <dialog> öğesinde.

const pencere = document.getElementById("pencere");
const pencereDuvari = document.getElementById("pencere-duvari");
const yakinlasmaDugmesi = document.getElementById("pencere-gorseli");
const pencereDugmeleri = document.getElementById("pencere-dugmeleri");

// Pencere kapanınca dönülecek yer: { gorsel, odak }
let acildigiYer = null;

/* ---------- İçerik ---------- */
// Tablonun yapıldığı dönem; pencere o dönemin duvar rengini ve çerçevesini alır
function tablonunDonemi(tablo) {
  const yil = tablo.baslangicYili;
  return DONEMLER.find((donem) => yil <= (donem.sonYil ?? Infinity)) || DONEMLER.at(-1);
}

function pencereyiDoldur(tablo) {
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

function pencereyiKapat() {
  const gorsel = acildigiYer?.gorsel;

  if (!gecisYapilirMi(gorsel)) {
    pencere.close();
    return;
  }

  // Yakınlaşmış tablo önce kendi boyuna döner
  yakinlasmayiAyarla(false);

  const gecis = document.startViewTransition(() => {
    pencere.close();
    gorsel.style.viewTransitionName = GECIS_ADI;
  });

  gecis.ready.catch(() => {});
  gecis.finished.finally(() => {
    gorsel.style.viewTransitionName = "";
  });
}

// Bağlantıya düz tıklanınca detay sayfası yerine pencere açılır.
// kutu: tablonun görselini de içeren kart ya da bağlantının kendisi
function pencereyeBagla(baglanti, tablo, kutu) {
  baglanti.addEventListener("click", (olay) => {
    // Ctrl, Shift ya da orta tuşla yeni sekmede açmak isteyene karışılmaz
    const yeniSekme = olay.ctrlKey || olay.metaKey || olay.shiftKey || olay.altKey;

    // defaultPrevented: duvarı çekip bırakmış, tıklama sayılmaz
    if (yeniSekme || olay.defaultPrevented) {
      return;
    }

    olay.preventDefault();
    pencereyiAc(tablo, baglanti, kutu.querySelector("img"));
  });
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

document.getElementById("pencere-kapat").addEventListener("click", pencereyiKapat);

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

pencere.addEventListener("close", () => {
  acildigiYer?.odak.focus({ preventScroll: true });
  // Pencerede eklenen tablonun karttaki düğmesi de değişsin
  butunDugmeleriGuncelle();
});
