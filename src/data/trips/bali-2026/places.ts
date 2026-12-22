export interface VerifiedPlace {
  name: string;
  mapQuery: string;
  mapUrl?: string;
}

/**
 * Single source of truth for verified Bali Google Maps places.
 * Every entry uses either an official verified Google Maps CID / Place short URL
 * or a structured "Official Name, Street Address, District, Bali" query.
 */
export const BALI_PLACES = {
  // Stays
  casaCherish: {
    name: 'Casa Cherish Canggu 2BR Villa',
    mapQuery: 'Casa Cherish, Jl. Tanah Barak No.13a, Canggu, Bali',
  },
  titikDua: {
    name: 'Titik Dua Ubud',
    mapQuery: 'Titik Dua, Jl. Cok Rai Pudak No.48, Ubud, Bali',
    mapUrl: 'https://maps.app.goo.gl/9SxePh2SWuq8orbx5',
  },
  antanaHotel: {
    name: 'Antana Hotel（備用預訂）',
    mapQuery: 'Antana Hotel, Gg. Indra, Canggu, Bali',
  },

  // Canggu Food & Cafes
  warungVaruna: {
    name: 'Warung Varuna Canggu',
    mapQuery: 'Warung Varuna, Jl. Pantai Batu Bolong No.89x, Canggu, Bali',
  },
  pennyLane: {
    name: 'Penny Lane',
    mapQuery: 'Penny Lane, Jl. Munduk Catu No.9, Canggu, Bali',
    mapUrl: 'https://maps.google.com/?cid=4059465861318954344',
  },
  crateCafe: {
    name: 'Crate Cafe',
    mapQuery: 'Crate Cafe, Jl. Canggu Padang Linjong No.49F, Canggu, Bali',
  },
  copenhagenCanggu: {
    name: 'Copenhagen Canggu',
    mapQuery: 'Copenhagen Canggu, Jl. Canggu Padang Linjong No.71a, Canggu, Bali',
  },
  bakedCanggu: {
    name: 'BAKED. Canggu',
    mapQuery: 'BAKED., Jl. Pantai Batu Bolong No.97, Canggu, Bali',
  },
  miluByNook: {
    name: 'Milu By Nook',
    mapQuery: 'Milu by Nook, Jl. Pantai Berawa No.90 XO, Canggu, Bali',
  },
  sensoriumBali: {
    name: 'Sensorium Bali',
    mapQuery: 'Sensorium Bali, Jl. Pantai Batu Mejan, Canggu, Bali',
  },
  masonBali: {
    name: 'Mason Bali',
    mapQuery: 'Mason, Jl. Pantai Batu Bolong No.39a, Canggu, Bali',
  },
  santanera: {
    name: 'Santanera',
    mapQuery: 'Santanera, Jl. Tanah Barak No.55-57, Canggu, Bali',
  },

  // Canggu Beaches, Clubs, Shopping, Spa & Sights
  batuBolongStreet: {
    name: 'Jl. Pantai Batu Bolong 逛街主街',
    mapQuery: 'Jl. Pantai Batu Bolong, Canggu, Bali',
  },
  batuBolongBeach: {
    name: 'Batu Bolong Beach',
    mapQuery: 'Pantai Batu Bolong, Canggu, Bali',
  },
  echoBeach: {
    name: 'Echo Beach',
    mapQuery: 'Echo Beach, Jl. Pantai Batu Mejan, Canggu, Bali',
  },
  laBrisa: {
    name: 'La Brisa Bali',
    mapQuery: 'La Brisa Bali, Jl. Pantai Batu Mejan, Canggu, Bali',
  },
  finnsBeachClub: {
    name: 'FINNS Beach Club',
    mapQuery: 'FINNS Beach Club, Jl. Pantai Berawa No.99, Canggu, Bali',
  },
  atlasBeachClub: {
    name: 'Atlas Beach Club',
    mapQuery: 'Atlas Beach Club, Jl. Pantai Berawa No.88, Canggu, Bali',
  },
  loveAnchor: {
    name: 'Love Anchor 週末市集',
    mapQuery: 'Love Anchor, Jl. Pantai Batu Bolong No.56, Canggu, Bali',
  },
  tanahLot: {
    name: '海神廟 Tanah Lot',
    mapQuery: 'Tanah Lot, Beraban, Tabanan, Bali',
  },
  springSpaCanggu: {
    name: 'Spring Spa Canggu',
    mapQuery: 'Spring Spa Canggu, Jl. Pantai Batu Bolong No.83C, Canggu, Bali',
  },
  goldustSpa: {
    name: 'Goldust Beauty Lounge',
    mapQuery: 'Goldust Beauty Lounge, Jl. Pantai Batu Bolong, Canggu, Bali',
  },

  // Ubud Food, Sights, Activities & Spa
  ubudPalace: {
    name: '烏布皇宮 Ubud Palace',
    mapQuery: 'Ubud Palace, Jl. Raya Ubud No.8, Ubud, Bali',
  },
  ubudArtMarket: {
    name: '烏布藝術市場 Ubud Art Market',
    mapQuery: 'Ubud Art Market, Jl. Raya Ubud No.35, Ubud, Bali',
  },
  monkeyForestRoad: {
    name: '猴林路 Monkey Forest Road',
    mapQuery: 'Jl. Monkey Forest, Ubud, Gianyar, Bali',
  },
  pisonUbud: {
    name: 'Pison Ubud',
    mapQuery: 'Pison, Jl. Hanoman No.10X, Ubud, Bali',
  },
  bebekBengil: {
    name: 'Bebek Bengil 髒鴨飯',
    mapQuery: 'Bebek Bengil, Jl. Hanoman, Ubud, Bali',
  },
  clearCafe: {
    name: 'Clear Cafe Ubud',
    mapQuery: 'Clear Cafe, Jl. Hanoman No.8, Ubud, Bali',
  },
  mountBatur: {
    name: '巴杜爾火山 Mount Batur',
    mapQuery: 'Mount Batur, Kintamani, Bangli, Bali',
  },
  tukadCepung: {
    name: 'Tukad Cepung 瀑布',
    mapQuery: 'Tukad Cepung Waterfall, Tembuku, Bangli, Bali',
  },
  penglipuranVillage: {
    name: 'Penglipuran 傳統村落',
    mapQuery: 'Penglipuran Village, Kubu, Bangli, Bali',
  },
  tisCafe: {
    name: 'Tis Cafe Bali',
    mapQuery: 'Tis Cafe, Jl. Raya Tegallalang, Tegallalang, Bali',
  },
  cretyaUbud: {
    name: 'Cretya Ubud',
    mapQuery: 'Cretya Ubud, Jl. Raya Tegallalang, Tegallalang, Bali',
  },
  akashaRestaurant: {
    name: 'Akasha Restaurant',
    mapQuery: 'Akasha Restaurant, Jl. Sinta, Keliki, Tegallalang, Bali',
  },
  karsaSpa: {
    name: 'Karsa Spa',
    mapQuery: 'Karsa Spa, Jl. Bangkiang Sidem, Ubud, Bali',
  },
  jaensSpa: {
    name: 'Jaens Spa Ubud',
    mapQuery: 'Jaens Spa Ubud, Jl. Raya Pengosekan, Ubud, Bali',
  },
  merlinsUbud: {
    name: "Merlin's Magic Ubud",
    mapQuery: "Merlin's, Jl. Raya Pengosekan Ubud No.108, Ubud, Bali",
  },
  naughtyNuris: {
    name: "Naughty Nuri's Ubud",
    mapQuery: "Naughty Nuri's Ubud, Jl. Raya Sanggingan No.88X, Ubud, Bali",
  },
  ayungRafting: {
    name: '阿勇河泛舟 Ayung River',
    mapQuery: 'Ayung River Rafting, Kedewatan, Ubud, Bali',
  },

  // Airport
  dpsAirport: {
    name: '峇里島伍拉·賴國際機場 (DPS)',
    mapQuery: 'I Gusti Ngurah Rai International Airport, Tuban, Badung, Bali',
  },
} as const satisfies Record<string, VerifiedPlace>;
