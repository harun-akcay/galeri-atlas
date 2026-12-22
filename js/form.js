// Ziyaret Planla sayfası: form gönderilmeden önce alanları kontrol eder,
// hatayı ilgili alanın hemen altına yazar

const ziyaretFormu = document.getElementById("ziyaret-formu");
const tarihAlani = document.getElementById("tarih");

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
    if (ad.length < 3) return "Ad soyad en az 3 harf olmalı.";
    return "";
  },

  "e-posta"(alan) {
    const eposta = alan.value.trim();

    if (!eposta) return "E-posta adresini yaz.";
    // Boşluksuz bir metin, @, sonra içinde nokta olan bir alan adı
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) {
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

  "ilgi-alani"(alan) {
    return alan.value ? "" : "Bir ilgi alanı seç.";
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
  }
});

// Hatalı alan düzeltilirken mesaj hemen güncellenir
ziyaretFormu.addEventListener("input", (olay) => {
  if (olay.target.getAttribute("aria-invalid") === "true") {
    alaniKontrolEt(olay.target);
  }
});
