// Sitenin kendi sabit verileri: dönemler, duvara asılan tablolar ve konu filtresi

// Beş dönem üç yerde kullanılır: ana sayfadaki duvar, dönem filtresi ve ziyaret formu.
// Tablo bir döneme yapılmaya başlandığı yıla göre girer; ilk ve son yıl döneme dahildir.
// tablolar: duvara soldan sağa asılan tabloların müzedeki kimlikleri
const DONEMLER = [
  {
    deger: "15-16",
    ad: "15. ve 16. yüzyıl",
    kisa: "1480–1599",
    ilkYil: 1400,
    sonYil: 1599,
    duvarRengi: "#5A2327",
    yaziRengi: "#F4F4F1",
    cerceve: "pirinc",
    yazi: "İlk duvar 15. ve 16. yüzyıl: Bouts, del Sarto, Lotto, Cranach, El Greco.",
    tablolar: [
      122338, // Albert Bouts, The Annunciation
      148301, // Juan de Flandes, The Birth and Naming of John the Baptist
      117032, // Andrea del Sarto, The Sacrifice of Isaac
      127571, // Lorenzo Lotto, Portrait of a Man, Possibly Girolamo Rosati
      135428, // Lucas Cranach the Elder, Hunting near Hartenfels Castle
      109507, // Paolo Veronese, Portrait of Agostino Barbarigo
      108541 // El Greco, The Holy Family with Mary Magdalen
    ]
  },
  {
    deger: "17",
    ad: "17. yüzyıl",
    kisa: "1600’ler",
    ilkYil: 1600,
    sonYil: 1699,
    duvarRengi: "#23413B",
    yaziRengi: "#F4F4F1",
    cerceve: "pirinc",
    yazi: "Işıkla gölgenin yüzyılı. Caravaggio, Rembrandt, Velázquez, Hals.",
    tablolar: [
      148758, // Caravaggio, The Crucifixion of Saint Andrew
      136207, // Ambrosius Bosschaert, Flowers in a Glass
      125247, // Peter Paul Rubens, Portrait of Isabella Brant
      122348, // Rembrandt van Rijn, A Young Man with a Chain
      141549, // Diego Velázquez, Portrait of the Jester Calabazas
      160885, // Frans Hals, Portrait of Tieleman Roosterman
      128842, // Georges de La Tour, Saint Peter Repentant
      150389, // Nicolas Poussin, The Holy Family on the Steps
      128391, // Pieter de Hooch, Portrait of a Family Playing Music
      138359 // Willem Kalf, Wineglass and a Bowl of Fruit
    ]
  },
  {
    deger: "18",
    ad: "18. yüzyıl",
    kisa: "1700’ler",
    ilkYil: 1700,
    sonYil: 1799,
    duvarRengi: "#85592A",
    yaziRengi: "#F4F4F1",
    cerceve: "pirinc",
    yazi: "Saraylar, zanaatkârlar ve yeni kurulan bir ülke. Panini, Nattier, Copley, Lawrence.",
    tablolar: [
      147938, // Giovanni Paolo Panini, Interior of the Pantheon, Rome
      122347, // Jean-Marc Nattier, Portrait of a Woman as Diana
      94979, // John Singleton Copley, Nathaniel Hurd
      146148, // Anne Vallayer-Coster, Basket of Plums
      98268, // Charles Willson Peale, George Washington at Princeton
      136682 // Thomas Lawrence, Portrait of Catherine Grey, Lady Manners
    ]
  },
  {
    deger: "19",
    ad: "19. yüzyıl",
    kisa: "1800’ler",
    ilkYil: 1800,
    sonYil: 1899,
    duvarRengi: "#20304A",
    yaziRengi: "#F4F4F1",
    cerceve: "ahsap",
    yazi: "Doğa, ışık ve gündelik hayat. Turner, Monet, Manet, Van Gogh.",
    tablolar: [
      122351, // Joseph Mallord William Turner, The Burning of the Houses of Lords and Commons, 16 October 1834
      136911, // Thomas Cole, View of Florence
      141639, // Frederic Edwin Church, Twilight in the Wilderness
      130391, // Claude Monet, Spring Flowers
      121188, // Pierre-Auguste Renoir, Romaine Lacaux
      135336, // Édouard Manet, Berthe Morisot with a Muff
      151904, // Thomas Eakins, The Biglin Brothers Turning the Stake
      102578, // William Merritt Chase, Portrait of Dora Wheeler
      125249, // Vincent van Gogh, The Large Plane Trees (Road Menders at Saint-Rémy)
      135299, // Vincent van Gogh, Adeline Ravoux
      125104, // Edgar Degas, Frieze of Dancers
      160289, // John Singer Sargent, Portrait of Lisa Colt Curtis
      135185 // Paul Cezanne, Mount Sainte-Victoire
    ]
  },
  {
    deger: "20",
    ad: "20. yüzyıl",
    kisa: "1900’ler",
    ilkYil: 1900,
    duvarRengi: "#E4E1D8",
    yaziRengi: "#1A1C1B",
    cerceve: "ince",
    yazi: "Duvar beyazlar, biçim sadeleşir. Rousseau, Modigliani, O’Keeffe, Mondrian.",
    tablolar: [
      106088, // Winslow Homer, Early Morning After a Storm at Sea
      126769, // Henri Rousseau, Fight Between a Tiger and a Buffalo
      128074, // Édouard Vuillard, Café Wepler
      92937, // George Bellows, Stag at Sharkey's
      136510, // Claude Monet, Water Lilies (Agapanthus)
      128394, // Amedeo Modigliani, Portrait of a Woman
      149112, // Charles Sheeler, Church Street El
      135420, // Georgia O'Keeffe, Morning Glory with Black
      143278 // Piet Mondrian, Composition with Red, Yellow, and Blue
    ]
  }
];

// API'de konu alanı yok. Bir konunun tabloları adlarından bulunur:
// adında bu İngilizce kelimelerden en az biri geçenler listelenir.
const KONULAR = [
  {
    deger: "manzara",
    ad: "Manzara",
    kelimeler: [
      "landscape", "view", "forest", "woods", "trees", "poplars", "willow", "orchard", "garden", "autumn",
      "mount", "mountains", "hills", "hillside", "valley", "campagna", "wilderness", "cliffs", "ruins",
      "castle", "cottage", "windmill", "road", "bridge", "stream", "brook", "banks", "seine", "waterfall",
      "lake", "pond", "marshes", "coast", "beach", "bay", "dunes", "island", "harbor", "seascape", "tide",
      "storm", "clouds", "sunset"
    ]
  },
  {
    deger: "portre",
    ad: "Portre",
    kelimeler: [
      "portrait", "couple", "daughter", "mrs", "madame", "mme", "mlle", "dr", "countess", "duchess",
      "baron", "senator"
    ]
  },
  {
    deger: "naturmort",
    ad: "Natürmort",
    kelimeler: [
      "still", "flower", "flowers", "vase", "blossoms", "primrose", "chrysanthemum", "pansy", "fruit",
      "plums", "leeks", "hare", "table", "memento"
    ]
  },
  {
    deger: "inanc",
    ad: "Dinî konular",
    // "saint" yok, çünkü Saint-Rémy gibi yerlerin manzaralarını da getiriyor
    kelimeler: [
      "christ", "virgin", "madonna", "holy", "annunciation", "visitation", "nativity", "adoration",
      "baptist", "crucifixion", "calvary", "pieta", "lazarus", "emmaus", "assumption", "immaculate",
      "trinity", "angel", "martyrdom", "repentant", "magdalen", "jerome", "sebastian", "salome",
      "adam", "noah", "abraham", "isaac", "samson", "tobit", "prophets", "samaritan"
    ]
  }
];
