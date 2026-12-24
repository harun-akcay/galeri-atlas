// Müzenin İngilizce bilgilerini Türkçeye çevirir. Tablo adları özgün haliyle kalır.
// Listede olmayan bir yazı gelirse değiştirilmeden gösterilir.

const BILINMEYEN_RESSAM = "Bilinmeyen ressam";

const UYRUKLAR = {
  "French": "Fransız",
  "American": "Amerikalı",
  "Italian": "İtalyan",
  "Dutch": "Hollandalı",
  "British": "İngiliz",
  "German": "Alman",
  "Flemish": "Flaman",
  "Netherlandish": "Felemenk",
  "Spanish": "İspanyol",
  "Austrian": "Avusturyalı",
  "Scottish": "İskoç",
  "Swiss": "İsviçreli",
  "Swiss French": "İsviçreli Fransız",
  "Belgian": "Belçikalı",
  "Danish": "Danimarkalı",
  "Swedish": "İsveçli",
  "Norwegian": "Norveçli",
  "Castilian": "Kastilyalı",
  "Algerian": "Cezayirli",
  "Hungarian": "Macar",
  "Russian": "Rus"
};

const TEKNIKLER = {
  "oil on canvas": "Tuval üzerine yağlı boya",
  "oil on fabric": "Kumaş üzerine yağlı boya",
  "oil on linen": "Keten üzerine yağlı boya",
  "oil on wood": "Ahşap üzerine yağlı boya",
  "oil on wood panel": "Ahşap panel üzerine yağlı boya",
  "oil on panel": "Ahşap panel üzerine yağlı boya",
  "oil on oak panel": "Meşe panel üzerine yağlı boya",
  "oil on softwood panels": "Ahşap paneller üzerine yağlı boya",
  "oil on board": "Mukavva üzerine yağlı boya",
  "oil on copper": "Bakır levha üzerine yağlı boya",
  "oil and gold on wood": "Ahşap üzerine yağlı boya ve altın",
  "tempera and oil on wood": "Ahşap üzerine tempera ve yağlı boya",
  "oil on paper, mounted on canvas": "Tuvale yapıştırılmış kâğıt üzerine yağlı boya",
  "oil on paper mounted on canvas": "Tuvale yapıştırılmış kâğıt üzerine yağlı boya"
};

const BOLUMLER = {
  "Modern European Painting and Sculpture": "Modern Avrupa Resim ve Heykeli",
  "European Painting and Sculpture": "Avrupa Resim ve Heykeli",
  "American Painting and Sculpture": "Amerikan Resim ve Heykeli",
  "Medieval Art": "Orta Çağ Sanatı",
  "Art of the Americas": "Amerika Kıtası Sanatı"
};

// "French, 1840–1926" → "Fransız, 1840–1926"
// "American, born Italy, 1856–1925" → "Amerikalı, 1856–1925": doğduğu ya da
// çalıştığı ülke yazılmaz
function uyruguCevir(uyruk) {
  const [ulke, ...kalan] = uyruk.replace(/, (born|active) [^,\d]+(?=,)/, "").split(/,\s*/);
  const yillar = kalan.map((yazi) => yiliCevir(yazi).replace(/^active (.+)/, "$1 arasında çalıştı"));

  return [UYRUKLAR[ulke] || ulke, ...yillar].join(", ");
}

function teknigiCevir(teknik) {
  return TEKNIKLER[teknik.trim().toLowerCase()] || teknik;
}

function bolumuCevir(bolum) {
  return BOLUMLER[bolum] || bolum;
}

// 1870 → "1870’ler", 1890 → "1890’lar". Ek, onlar basamağının okunuşuna uyar.
function onYiliYaz(yil) {
  return yil + (/[13469]0$/.test(yil) ? "’lar" : "’ler");
}

// Yıl yazısındaki İngilizce kalıplar ve karşılıkları, sırayla uygulanır
const YIL_KALIPLARI = [
  [/^(not dated|undated)$/i, "tarihi bilinmiyor"],
  [/\bc\.\s*/g, "yaklaşık "],
  [/\bprobably /g, "muhtemelen "],
  [/\bafter (yaklaşık )?(\d+)/g, "$1$2 sonrası"],
  [/\bbefore (\d+)/g, "$1 öncesi"],
  [/\bearly (\d+)s/g, (_, yil) => onYiliYaz(yil) + "ın başı"],
  [/\blate (\d+)s/g, (_, yil) => onYiliYaz(yil) + "ın sonu"],
  [/\bmid-(\d+)s/g, (_, yil) => onYiliYaz(yil) + "ın ortası"],
  [/(\d+)s\b/g, (_, yil) => onYiliYaz(yil)],
  [/’lerın/g, "’lerin"],
  [/\bmid (\d+)th century/gi, "$1. yüzyıl ortası"],
  [/(\d+)th century/g, "$1. yüzyıl"],
  [/\bor later\b/g, "ya da sonrası"],
  [/\bor earlier\b/g, "ya da öncesi"],
  [/\bor\b/g, "ya da"],
  [/\breworked in (\d+)/g, "$1 yılında yeniden işlendi"]
];

// "c. 1480" → "yaklaşık 1480", "after 1571" → "1571 sonrası"
function yiliCevir(yil) {
  return YIL_KALIPLARI.reduce((yazi, [kalip, karsilik]) => yazi.replace(kalip, karsilik), yil || "").trim();
}

// Sitede kayıtlı bir tablonun İngilizce bilgilerini çevirir.
// Zaten Türkçe olan bilgi değişmeden kalır.
function bilgileriCevir(tablo) {
  return {
    ...tablo,
    sanatci: tablo.sanatciBelli ? tablo.sanatci : BILINMEYEN_RESSAM,
    uyruk: uyruguCevir(tablo.uyruk),
    yil: yiliCevir(tablo.yil),
    teknik: teknigiCevir(tablo.teknik),
    bolum: bolumuCevir(tablo.bolum)
  };
}
