// Dört sayfada da çalışan ortak kod

/* ---------- localStorage ---------- */
// Kaydedilmiş değeri okur; kayıt yoksa ya da bozuksa varsayilan döner
function kayitOku(anahtar, varsayilan) {
  try {
    const metin = localStorage.getItem(anahtar);
    return metin === null ? varsayilan : JSON.parse(metin);
  } catch (hata) {
    return varsayilan;
  }
}

// Değeri JSON metnine çevirip kaydeder. Tarayıcı kayda izin vermiyorsa
// site yine çalışır, yalnızca tercih hatırlanmaz.
function kayitYaz(anahtar, deger) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch (hata) {
    console.warn("Kaydedilemedi:", anahtar);
  }
}

/* ---------- Siteyi dosyadan açınca ---------- */
// Site bilgisayardaki dosyadan açılınca Firefox her sayfanın localStorage kaydını
// ayrı tutar. Bu yüzden kayıtlar, basılan bağlantının adresinde (?kayit=...)
// öteki sayfaya taşınır. İnternetteki adreste bu bölüm çalışmaz.
const TASINAN_KAYITLAR = ["koleksiyon", "duvarim", "tema"];

function baglantiylaTasi(olay) {
  const baglanti = olay.target.closest("a[href]");

  // Sayfa içi bağlantı başka sayfaya gitmez, pencere açan tablo da gitmez
  if (!baglanti || olay.defaultPrevented || baglanti.getAttribute("href").startsWith("#")) {
    return;
  }

  const adres = new URL(baglanti.href);
  if (adres.protocol !== "file:") {
    return;
  }

  adres.searchParams.set("kayit", JSON.stringify({
    koleksiyon: koleksiyonuOku(),
    duvarim: kayitOku("duvarim", {}),
    tema: kayitOku("tema", cihazTemasi)
  }));
  baglanti.href = adres.href;
}

// Önceki sayfadan gelen kayıtları saklar, sonra adresi eski hâline getirir
function gelenKayitlariSakla() {
  const adres = new URL(location.href);
  const metin = adres.searchParams.get("kayit");

  if (metin === null) {
    return;
  }

  try {
    const gelenler = JSON.parse(metin);
    TASINAN_KAYITLAR.forEach((anahtar) => kayitYaz(anahtar, gelenler[anahtar]));
  } catch (hata) {
    console.warn("Önceki sayfanın kayıtları okunamadı");
  }

  adres.searchParams.delete("kayit");
  history.replaceState(null, "", adres);
}

if (location.protocol === "file:") {
  gelenKayitlariSakla();
  document.addEventListener("click", baglantiylaTasi);
}

/* ---------- Koleksiyon ---------- */
// Koleksiyon, kullanıcının duvarına astığı tablolardır; eser nesnelerinden oluşan bir dizi olarak saklanır. Eserin yalnızca
// kimliği değil tamamı kaydedilir, Duvarım sayfası API'ye sormadan çizebilsin.
function koleksiyonuOku() {
  const kayit = kayitOku("koleksiyon", []);
  // Sitede artık yalnızca tablolar var; eskiden eklenmiş heykel, baskı gibi eserler atlanır
  return Array.isArray(kayit) ? kayit.filter((eser) => eser?.id && eser.tur === "Painting") : [];
}

function koleksiyondaMi(id) {
  return koleksiyonuOku().some((eser) => eser.id === id);
}

// Eser koleksiyonda yoksa ekler, varsa çıkarır
function koleksiyonuDegistir(eser) {
  const koleksiyon = koleksiyonuOku();
  const yeniKoleksiyon = koleksiyondaMi(eser.id)
    ? koleksiyon.filter((kayitli) => kayitli.id !== eser.id)
    : [...koleksiyon, eser];

  kayitYaz("koleksiyon", yeniKoleksiyon);
  koleksiyonDegisti();
}

// Koleksiyonu gösteren her yer (menüdeki sayı, düğmeler, duvar) bu olayı dinler
function koleksiyonDegisti() {
  document.dispatchEvent(new Event("koleksiyon-degisti"));
}

// Koleksiyon başka sekmede değişti
window.addEventListener("storage", koleksiyonDegisti);

// Sayfa geri tuşuyla, tarayıcının belleğinden açıldı; bu arada değişmiş olabilir
window.addEventListener("pageshow", (olay) => {
  if (olay.persisted) {
    koleksiyonDegisti();
  }
});

// Menüde "Duvarım" yazısının yanında asılı tablo sayısı durur
function duvarSayisiniGuncelle() {
  const sayi = koleksiyonuOku().length;
  const kutu = document.getElementById("duvar-sayisi");

  kutu.textContent = sayi;
  kutu.hidden = sayi === 0;
}

document.addEventListener("koleksiyon-degisti", duvarSayisiniGuncelle);
duvarSayisiniGuncelle();

/* ---------- Koyu tema ---------- */
const temaDugmesi = document.getElementById("tema-dugmesi");

// Renkler CSS'te body.koyu altında; burada yalnızca sınıf eklenip çıkarılır
function temayiUygula(tema) {
  const koyu = tema === "koyu";
  document.body.classList.toggle("koyu", koyu);
  temaDugmesi.setAttribute("aria-pressed", String(koyu));
}

// Daha önce seçim yapılmadıysa cihazın açık/koyu tercihi kullanılır
const cihazTemasi = window.matchMedia("(prefers-color-scheme: dark)").matches ? "koyu" : "acik";
temayiUygula(kayitOku("tema", cihazTemasi));

temaDugmesi.addEventListener("click", () => {
  const yeniTema = document.body.classList.contains("koyu") ? "acik" : "koyu";
  temayiUygula(yeniTema);
  kayitYaz("tema", yeniTema);
});

/* ---------- Odak halkası ---------- */
// Pencere kapanınca odak tıklanan tabloya döner. iPhone bu sırada halkayı
// dokunarak gezende de gösterir; halka yalnızca klavye kullanılınca görünsün.
document.addEventListener("pointerdown", () => document.body.classList.add("dokunarak"));
document.addEventListener("keydown", () => document.body.classList.remove("dokunarak"));

/* ---------- Mobil menü ---------- */
const menuDugmesi = document.getElementById("menu-dugmesi");

// CSS menüyü düğmenin aria-expanded değerine bakarak gösterir ya da gizler;
// ekran okuyucu da menünün açık olup olmadığını aynı değerden öğrenir
function menuyuAyarla(acik) {
  menuDugmesi.setAttribute("aria-expanded", String(acik));
  menuDugmesi.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
}

function menuAcikMi() {
  return menuDugmesi.getAttribute("aria-expanded") === "true";
}

menuDugmesi.addEventListener("click", () => {
  menuyuAyarla(!menuAcikMi());
});

// Açık menü Escape tuşuyla da kapanır, odak düğmeye döner
document.addEventListener("keydown", (olay) => {
  if (olay.key === "Escape" && menuAcikMi()) {
    menuyuAyarla(false);
    menuDugmesi.focus();
  }
});
