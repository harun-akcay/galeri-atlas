// Sitenin kendi sabit verileri: filtre seçenekleri ve giriş duvarının eserleri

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

// Giriş duvarına sırayla asılan eserlerin müzedeki kimlikleri.
// Her gün bir sonraki eser "günün eseri" olur, peşinden gelen dördü yanına asılır.
const DUVAR_ESERLERI = [
  135299, // Vincent van Gogh, Adeline Ravoux
  122351, // J. M. W. Turner, The Burning of the Houses of Lords and Commons
  135336, // Édouard Manet, Berthe Morisot with a Muff
  95272,  // Claude Monet, Gardener's House at Antibes
  121188, // Pierre-Auguste Renoir, Romaine Lacaux
  126769, // Henri Rousseau, Fight Between a Tiger and a Buffalo
  102578, // William Merritt Chase, Portrait of Dora Wheeler
  115405, // Paul Cezanne, The Pigeon Tower at Bellevue
  135382, // Claude Monet, The Red Kerchief
  128391, // Pieter de Hooch, Portrait of a Family Playing Music
  136207, // Ambrosius Bosschaert, Flowers in a Glass
  92937,  // George Bellows, Stag at Sharkey's
  135310, // Vincent van Gogh, Two Poplars in the Alpilles
  172815, // Albert Bierstadt, Mount Starr King, Yosemite
  124089  // Rembrandt van Rijn, Portrait of a Woman
];
