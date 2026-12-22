// Sitenin kendi sabit verileri: filtre seçenekleri

// deger: API'nin beklediği tür adı, ad: ekranda görünen Türkçesi
const TURLER = [
  { deger: "Painting", ad: "Resim" },
  { deger: "Sculpture", ad: "Heykel" },
  { deger: "Print", ad: "Baskı" },
  { deger: "Drawing", ad: "Çizim" },
  { deger: "Photograph", ad: "Fotoğraf" },
  { deger: "Ceramic", ad: "Seramik" },
  { deger: "Textile", ad: "Tekstil" },
  { deger: "Metalwork", ad: "Metal işi" },
  { deger: "Jewelry", ad: "Takı" }
];

// Eserin yapılmaya başlandığı yıla göre; ilk ve son yıl döneme dahildir.
// Başı ya da sonu açık dönemlerde o alan yazılmaz.
const DONEMLER = [
  { deger: "antik", ad: "500 yılından önce", sonYil: 499 },
  { deger: "orta-cag", ad: "500–1399", ilkYil: 500, sonYil: 1399 },
  { deger: "15-16", ad: "15. ve 16. yüzyıl", ilkYil: 1400, sonYil: 1599 },
  { deger: "17-18", ad: "17. ve 18. yüzyıl", ilkYil: 1600, sonYil: 1799 },
  { deger: "19", ad: "19. yüzyıl", ilkYil: 1800, sonYil: 1899 },
  { deger: "1900-sonrasi", ad: "1900 ve sonrası", ilkYil: 1900 }
];
