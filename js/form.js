// Ziyaret Planla sayfası: form gönderilmeden önce alanları kontrol eder,
// hatayı ilgili alanın hemen altına yazar. Yandaki bilet yazdıkça dolar.

const ziyaretFormu = document.getElementById("ziyaret-formu");
const formBolumu = document.getElementById("form-bolumu");
const adAlani = document.getElementById("ad-soyad");
const tarihAlani = document.getElementById("tarih");
const kisiAlani = document.getElementById("kisi-sayisi");
const donemAlani = document.getElementById("donem");
const biletDuvari = document.getElementById("bilet-duvari");
const biletGorseli = document.getElementById("bilet-gorseli");
const biletResimYazisi = document.getElementById("bilet-resim-yazisi");
const damga = document.getElementById("damga");
const tesekkurKutusu = document.getElementById("tesekkur");
const tesekkurMesaji = document.getElementById("tesekkur-mesaji");
const yeniTalepDugmesi = document.getElementById("yeni-talep");

// Bugünün tarihi, tarih alanının kullandığı biçimde: 2026-12-22
function bugununTarihi() {
  const bugun = new Date();
  const ay = String(bugun.getMonth() + 1).padStart(2, "0");
  const gun = String(bugun.getDate()).padStart(2, "0");

  return `${bugun.getFullYear()}-${ay}-${gun}`;
}

// Her alanın kontrolü, anahtarlar alanların id değerleridir.
// Fonksiyon hata varsa mesajı, yoksa boş metin döndürür.
const kontroller = {
  "ad-soyad"(alan) {
    // trim: yalnızca boşluk yazılırsa ad girilmemiş sayılır
    const ad = alan.value.trim();

    if (!ad) return "Adını ve soyadını yaz.";
    // Rakamlar ve işaretler harf sayılmaz: "123" ad olarak kabul edilmez
    if (ad.replace(/\P{L}/gu, "").length < 3) return "Ad soyad en az 3 harf olmalı.";
    return "";
  },

  "e-posta"(alan) {
    const eposta = alan.value.trim();

    if (!eposta) return "E-posta adresini yaz.";
    // Boşluksuz bir metin, @, sonra parçaları noktayla ayrılmış bir alan adı
    if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(eposta)) {
      return "Geçerli bir e-posta yaz. Örnek: ad@ornek.com";
    }
    return "";
  },

  "tarih"(alan) {
    if (!alan.value) return "Geçerli bir ziyaret tarihi seç.";
    // yıl-ay-gün biçimindeki tarihler metin olarak da doğru sıralanır
    if (alan.value < bugununTarihi()) return "Geçmiş bir tarih seçilemez.";
    return "";
  },

  "kisi-sayisi"(alan) {
    const sayi = Number(alan.value);

    if (!alan.value) return "Kişi sayısını yaz.";
    if (!Number.isInteger(sayi) || sayi < 1 || sayi > 10) {
      return "Kişi sayısı 1 ile 10 arasında tam sayı olmalı.";
    }
    return "";
  },

  "donem"(alan) {
    return alan.value ? "" : "Bir dönem seç.";
  },

  "mesaj"(alan) {
    return alan.value.length > 500 ? "Mesaj en fazla 500 karakter olabilir." : "";
  }
};

// Tek bir alanı kontrol edip hatasını gösterir ya da siler.
// Alan geçerliyse true döner.
function alaniKontrolEt(alan) {
  const hata = kontroller[alan.id](alan);

  document.getElementById(alan.id + "-hata").textContent = hata;

  if (hata) {
    alan.setAttribute("aria-invalid", "true");
  } else {
    alan.removeAttribute("aria-invalid");
  }

  return !hata;
}

// 2026-12-25 → 25 Aralık 2026
function tarihiYaz(deger) {
  const [yil, ay, gun] = deger.split("-").map(Number);

  return new Date(yil, ay - 1, gun).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

/* ---------- Bilet ---------- */
// Dönem listesi, ana sayfadaki duvarla aynı veriden (js/veri.js) dolar
function donemleriListele() {
  DONEMLER.forEach((donem) => {
    const secenek = document.createElement("option");
    secenek.value = donem.deger;
    secenek.textContent = donem.ad;
    donemAlani.append(secenek);
  });
}

// Biletin görseli dönemin ilk tablosudur, seçim yapılana kadar 19. yüzyılınki
// durur. Bilgisi js/yedek.js'te kayıtlı, müzenin API'sine istek atılmaz.
function biletGorseliniAyarla(donem) {
  const gosterilen = donem || DONEMLER.find((aday) => aday.deger === "19");
  const tablo = YEDEK_TABLOLAR.find((kayit) => kayit.id === gosterilen.tablolar[0]);

  // Aynı tablo zaten duruyorsa değişecek bir şey yok
  if (biletGorseli.dataset.id === String(tablo.id)) {
    return;
  }

  // Yeni görsel gelene kadar önceki dönemin tablosu görünmesin
  biletGorseli.hidden = true;
  biletGorseli.dataset.id = tablo.id;
  biletResimYazisi.textContent = "Tablo yükleniyor…";
  biletResimYazisi.hidden = false;
  biletGorseli.src = tablo.gorsel;
  biletGorseli.alt = `${tablo.ad}, ${tablo.sanatci}`;
}

biletGorseli.addEventListener("load", () => {
  biletGorseli.hidden = false;
  biletResimYazisi.hidden = true;
});

biletGorseli.addEventListener("error", () => {
  biletResimYazisi.textContent = "Tablonun görseli yüklenemedi.";
});

// Formdaki bilgileri bilete yazar. Eksik ya da hatalı bilgi bilete geçmez.
function biletiDoldur() {
  const gecerliMi = (alan) => kontroller[alan.id](alan) === "";
  const donem = DONEMLER.find((aday) => aday.deger === donemAlani.value);

  document.getElementById("bilet-adi").textContent = adAlani.value.trim() || "Adın burada";
  document.getElementById("bilet-tarihi").textContent =
    gecerliMi(tarihAlani) ? tarihiYaz(tarihAlani.value) : "Seçilmedi";
  document.getElementById("bilet-kisisi").textContent =
    gecerliMi(kisiAlani) ? kisiAlani.value : "Yazılmadı";
  document.getElementById("bilet-donemi").textContent = donem ? donem.ad : "Seçilmedi";

  // Dönem seçilmediyse CSS'teki yeşil duvar kalır
  biletDuvari.style.setProperty("--renk", donem ? donem.duvarRengi : "");
  biletDuvari.style.setProperty("--yazi", donem ? donem.yaziRengi : "");
  biletGorseliniAyarla(donem);
}

/* ---------- Gönderme ---------- */
// Formu gizler, bilete damga basar ve altında teşekkür mesajını gösterir
function tesekkurGoster() {
  const ad = adAlani.value.trim();
  const tarih = tarihiYaz(tarihAlani.value);

  // Adı kullanıcı yazdığı için textContent: HTML yazılsa bile düz metin kalır
  tesekkurMesaji.textContent = `Teşekkürler ${ad}, ${tarih} için tur talebin alındı.`;
  formBolumu.hidden = true;
  damga.hidden = false;
  tesekkurKutusu.hidden = false;

  // Ekran okuyucu mesajı okusun, telefonda da mesaj ekrana gelsin
  tesekkurMesaji.focus();
}

// Tarayıcının kendi uyarı balonları yerine bizim mesajlarımız çıksın.
// HTML'deki required, min gibi nitelikler JavaScript kapalıyken çalışır.
ziyaretFormu.noValidate = true;

// Takvimde geçmiş günler seçilemesin
tarihAlani.min = bugununTarihi();

ziyaretFormu.addEventListener("submit", (olay) => {
  // Sayfa yenilenmesin, form verisi hiçbir yere gönderilmiyor
  olay.preventDefault();

  const alanlar = Object.keys(kontroller).map((id) => document.getElementById(id));
  const hatalilar = alanlar.filter((alan) => !alaniKontrolEt(alan));

  // Kullanıcı düzeltmeye ilk hatalı alandan başlasın
  if (hatalilar.length > 0) {
    hatalilar[0].focus();
    return;
  }

  tesekkurGoster();
});

// Boş formu yeniden açar
yeniTalepDugmesi.addEventListener("click", () => {
  ziyaretFormu.reset();
  biletiDoldur();
  tesekkurKutusu.hidden = true;
  damga.hidden = true;
  formBolumu.hidden = false;
  adAlani.focus();
});

// Yazdıkça bilet dolar, hatalı alan düzeltilirken mesajı hemen güncellenir
ziyaretFormu.addEventListener("input", (olay) => {
  biletiDoldur();

  if (olay.target.getAttribute("aria-invalid") === "true") {
    alaniKontrolEt(olay.target);
  }
});

donemleriListele();
biletiDoldur();

// Geri tuşuyla dönünce tarayıcı formu eski haliyle doldurur, bilet de ona uysun
window.addEventListener("pageshow", biletiDoldur);
