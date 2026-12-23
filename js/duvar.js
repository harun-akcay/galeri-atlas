// Beş yüzyıllık duvar: 45 tablo yapıldıkları sırayla ve gerçek boyutlarıyla asılır.
// Dönemler ve tabloların kimlikleri js/veri.js içindeki DONEMLER dizisinden gelir.

const serit = document.getElementById("serit");
const duvarDurumu = document.getElementById("duvar-durumu");

// Tabloların gelmesi en çok bu kadar beklenir (milisaniye)
const DUVAR_BEKLEMESI = 6000;

// Bundan kısa iki komşu tablo üst üste asılır (santimetre)
const KISA_TABLO = 78;

/* ---------- Tabloları getirme ---------- */
function bekle(sure) {
  return new Promise((tamam) => setTimeout(tamam, sure));
}

// Duvardaki her tablo için ayrı bir istek atar, istekler aynı anda gider.
// Süre dolunca o ana kadar gelenleri döndürür: kimlik → tablo
async function duvarTablolariniGetir() {
  const gelenler = new Map();
  const kimlikler = DONEMLER.flatMap((donem) => donem.tablolar);

  const istekler = kimlikler.map(async (kimlik) => {
    gelenler.set(kimlik, await eserGetir(kimlik));
  });

  // allSettled: bir istek hata verse de diğerleri beklenir
  await Promise.race([Promise.allSettled(istekler), bekle(DUVAR_BEKLEMESI)]);
  return gelenler;
}

// API'den gelmeyen tablonun yerine js/yedek.js'teki kayıtlı bilgisi kullanılır
function yedekTablo(kimlik) {
  const kayit = YEDEK_TABLOLAR.find((tablo) => tablo.id === kimlik);
  return kayit && { ...kayit, yil: yiliCevir(kayit.yil) };
}

/* ---------- Duvarı çizme ---------- */
function tabloOlustur(tablo, cerceve) {
  const baglanti = ogeOlustur("a", "tablo " + cerceve);
  baglanti.href = detayAdresiOlustur(tablo);
  // CSS bu ölçüleri 1 metrenin ekrandaki karşılığıyla çarpar
  baglanti.style.setProperty("--en", tablo.en / 100);
  baglanti.style.setProperty("--boy", tablo.boy / 100);

  const etiket = ogeOlustur("span", "tablo-etiketi");
  etiket.append(
    ogeOlustur("b", "", tablo.sanatci),
    ogeOlustur("cite", "", tablo.ad),
    ", ",
    ogeOlustur("span", "yil", tablo.yil)
  );

  baglanti.append(gorselOlustur(tablo), etiket);
  return baglanti;
}

// İki tablo üst üste asılabilir mi? İkisi de kısa ve enleri birbirine yakın olmalı.
function ustUsteOlurMu(ust, alt) {
  const kisalar = ust.boy < KISA_TABLO && alt.boy < KISA_TABLO;
  const enFarki = Math.max(ust.en, alt.en) / Math.min(ust.en, alt.en);

  return kisalar && enFarki < 1.9;
}

// Tabloları sütunlara ayırır: [[büyük], [küçük, küçük], …]
function sutunlaraAyir(tablolar) {
  const sutunlar = [];

  tablolar.forEach((tablo) => {
    const sonSutun = sutunlar.at(-1);

    if (sonSutun?.length === 1 && ustUsteOlurMu(sonSutun[0], tablo)) {
      sonSutun.push(tablo);
    } else {
      sutunlar.push([tablo]);
    }
  });

  return sutunlar;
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

function donemOlustur(donem, tablolar) {
  const bolum = ogeOlustur("section", "donem");
  bolum.setAttribute("aria-label", donem.ad);
  bolum.style.setProperty("--renk", donem.duvarRengi);
  bolum.style.setProperty("--yazi", donem.yaziRengi);

  const sutunlar = sutunlaraAyir(tablolar).map((grup) => {
    const sutun = ogeOlustur("div", "sutun");
    sutun.append(...grup.map((tablo) => tabloOlustur(tablo, donem.cerceve)));
    return sutun;
  });

  // İlk dönemin yazısı HTML'deki karşılama bölümünde duruyor
  if (donem !== DONEMLER[0]) {
    bolum.append(donemYazisiOlustur(donem));
  }

  bolum.append(...sutunlar);
  return bolum;
}

async function duvariKur() {
  duvarDurumu.textContent = "Duvar hazırlanıyor…";
  const gelenler = await duvarTablolariniGetir();

  const bolumler = DONEMLER.map((donem) => {
    const tablolar = donem.tablolar
      .map((kimlik) => gelenler.get(kimlik) || yedekTablo(kimlik))
      .filter(Boolean);

    return donemOlustur(donem, tablolar);
  });

  bolumler.at(-1).append(duvarSonuOlustur());
  serit.append(...bolumler);

  duvarDurumu.textContent = gelenler.size > 0
    ? ""
    : "Müzenin sunucusu şu an yanıt vermiyor, duvar kayıtlı bilgilerle asıldı.";
}

duvariKur();
