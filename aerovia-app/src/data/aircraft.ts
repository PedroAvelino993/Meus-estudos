/**
 * Catálogo de aeronaves.
 *
 * Duas camadas, sempre separadas na interface:
 *  - `facts`: dados técnicos reais, com a fonte de cada um (Wikipédia, que cita fabricantes,
 *    fichas de certificação e imprensa especializada). Nunca são inventados: quando a fonte
 *    não traz um número, o campo fica `null` e a ficha mostra "não informado na fonte".
 *  - `game`: valores usados pela simulação (assentos da configuração do jogo, preço de mercado,
 *    leasing, custos por hora). São estimativas de balanceamento e aparecem marcadas assim.
 *
 * Para adicionar um modelo novo, basta acrescentar um objeto a `AIRCRAFT` com o mesmo formato.
 */

export type Category = "regional" | "medio" | "longo";
export type Family = "turboprop" | "regionaljet" | "narrowbody" | "widebody" | "superjumbo";

export interface Photo {
  /** URL da miniatura (960 px) servida pela Wikimedia. */
  src: string;
  /** Caminho alternativo da mesma miniatura (outro servidor da Wikimedia). */
  alt: string;
  page: string;
  author: string;
  license: string;
  licenseUrl: string;
  caption: string;
  /** Categoria do Commons que confirma o modelo exato. */
  verifiedBy: string;
}

export interface Sourced<T> {
  value: T;
  note?: string;
  source: string;
}

export interface AircraftFacts {
  firstFlightOrLaunch?: Sourced<string>;
  introduction: Sourced<string>;
  /** Preço de tabela ou custo unitário publicado (US$ milhões), com ano e origem. */
  listPrice: Sourced<number> | null;
  /** Valor de mercado publicado, quando existe (US$ milhões). */
  marketValue: Sourced<number> | null;
  seatsTypical: Sourced<string>;
  seatsMax: Sourced<number> | null;
  cargo: Sourced<string> | null;
  rangeKm: Sourced<number>;
  cruise: Sourced<string>;
  engines: Sourced<string>;
  /** Potência (turboélice, SHP por motor) OU empuxo (jato, kN por motor) — nunca os dois. */
  power: { kind: "shp"; perEngine: string; source: string } | { kind: "kN"; perEngine: string; source: string };
  engineCount: number;
  mtowT: Sourced<number>;
  fuelBurn: Sourced<string>;
  length: Sourced<string>;
  wingspan: Sourced<string>;
  status?: string;
}

export interface AircraftGame {
  /** Assentos da configuração usada no jogo. */
  seats: number;
  /** Carga útil comercial no porão (toneladas) usada para receita de carga — estimativa do jogo. */
  cargoT: number;
  /** Velocidade de cruzeiro usada no cálculo de tempo de voo (km/h). */
  cruiseKmh: number;
  /** Alcance usado no jogo (km) = alcance publicado com passageiros. */
  rangeKm: number;
  /** Consumo de referência (kg/km) tirado da fonte; o jogo soma o combustível de decolagem/subida. */
  burnKgKm: number;
  /** Combustível extra de pouso/decolagem/subida por voo (kg) — estimativa do jogo. */
  ltoKg: number;
  /** Preço de compra de aeronave nova no jogo (US$) — estimativa de mercado, não preço oficial. */
  priceNew: number | null;
  /** Leasing mensal de aeronave nova (US$) — estimativa do jogo. */
  leaseNew: number;
  /** Tripulação: custo por hora de bloco (US$) — estimativa do jogo. */
  crewHr: number;
  /** Manutenção: custo por hora de bloco (US$) — estimativa do jogo. */
  maintHr: number;
  /** Custo de uma revisão programada (US$) — estimativa do jogo. */
  checkCost: number;
  /** Tempo mínimo de solo entre voos (minutos) — regra do jogo. */
  turnMin: number;
  /** Porte mínimo do aeroporto (0 = qualquer, 1 = P, 2 = M, 3 = G, 4 = XG) — regra do jogo. */
  minAirport: number;
  /** Nível da companhia exigido para comprar. */
  level: number;
  /** Idade máxima de usados à venda (anos). 0 = sem mercado de usados. */
  usedMaxAge: number;
  /** Ano mais antigo possível para um usado (entrada em serviço). */
  firstYear: number;
}

export interface AircraftModel {
  id: string;
  name: string;
  manufacturer: string;
  family: Family;
  category: Category;
  icao: string;
  photo: Photo | null;
  /** Motivo de não haver foto (mostrado com a ilustração substituta). */
  noPhotoReason?: string;
  facts: AircraftFacts;
  game: AircraftGame;
}

const WP = (article: string) => `Wikipédia (en) — "${article}"`;
const FUEL = WP("Fuel economy in aircraft");

function thumb(path: string, file: string) {
  return {
    src: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/960px-${file}`,
    alt: `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/960px-${file}`,
  };
}

export const AIRCRAFT: AircraftModel[] = [
  {
    id: "atr42-600",
    name: "ATR 42-600",
    manufacturer: "ATR",
    family: "turboprop",
    category: "regional",
    icao: "AT46",
    photo: {
      ...thumb("d/d5", "Precision_Air_ATR_42-600_%285H-PWH%29_at_Toulouse-Blagnac_Airport_%28LFBO%29.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:Precision_Air_ATR_42-600_(5H-PWH)_at_Toulouse-Blagnac_Airport_(LFBO).jpg",
      author: "Laurent ERRERA",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      caption: "ATR 42-600 da Precision Air (5H-PWH) em Toulouse-Blagnac, 2012",
      verifiedBy: "Commons: Category:ATR 42-600 in 2012",
    },
    facts: {
      firstFlightOrLaunch: { value: "Lançado em 2007 · 1º voo em 4/3/2010", source: WP("ATR 42") },
      introduction: { value: "2012 (primeira entrega em novembro)", source: WP("ATR 42") },
      listPrice: { value: 20, note: "aprox., aeronave nova", source: 'Wikipédia (pt) — "ATR 42"' },
      marketValue: null,
      seatsTypical: { value: "48 (passo de 30 pol.)", source: WP("ATR 42") },
      seatsMax: null,
      cargo: { value: "Carga útil máx. 5.150 kg", source: WP("ATR 42") },
      rangeKm: { value: 1345, note: "726 nmi com 48 passageiros", source: WP("ATR 42") },
      cruise: { value: "535 km/h (289 nós)", source: WP("ATR 42") },
      engines: { value: "2 × Pratt & Whitney Canada PW127XT-M (turboélice)", source: WP("ATR 42") },
      power: { kind: "shp", perEngine: "2.400 SHP", source: WP("ATR 42") },
      engineCount: 2,
      mtowT: { value: 18.6, source: WP("ATR 42") },
      fuelBurn: { value: "≈ 1,31 kg/km (1.210 kg num trecho de 500 nmi, 50 assentos)", source: FUEL },
      length: { value: "22,67 m", source: WP("ATR 42") },
      wingspan: { value: "24,57 m", source: WP("ATR 42") },
    },
    game: {
      seats: 48, cargoT: 0.6, cruiseKmh: 535, rangeKm: 1345, burnKgKm: 1.31, ltoKg: 90,
      priceNew: 18_000_000, leaseNew: 140_000, crewHr: 590, maintHr: 420, checkCost: 90_000,
      turnMin: 30, minAirport: 0, level: 1, usedMaxAge: 12, firstYear: 2012,
    },
  },
  {
    id: "atr72-600",
    name: "ATR 72-600",
    manufacturer: "ATR",
    family: "turboprop",
    category: "regional",
    icao: "AT76",
    photo: {
      ...thumb("0/0f", "ATR_72-600_-_50505204912.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:ATR_72-600_-_50505204912.jpg",
      author: "ATR Aircraft",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      caption: "ATR 72-600 (F-WWEV) em voo, 2019",
      verifiedBy: "Commons: Category:ATR 72-600",
    },
    facts: {
      firstFlightOrLaunch: { value: "Lançado em out/2007 · protótipo voou em 24/7/2009", source: WP("ATR 72") },
      introduction: { value: "Primeiras entregas previstas para o 2º semestre de 2010", note: "a fonte não informa a data exata de entrada em serviço", source: WP("ATR 72") },
      listPrice: { value: 26, note: "custo unitário em 2017", source: WP("ATR 72") },
      marketValue: null,
      seatsTypical: { value: "72 (passo de 29 pol.)", source: WP("ATR 72") },
      seatsMax: null,
      cargo: { value: "Carga útil máx. 7.550 kg", source: WP("ATR 72") },
      rangeKm: { value: 1404, note: "758 nmi com lotação máxima", source: WP("ATR 72") },
      cruise: { value: "510 km/h (275 nós, cruzeiro rápido)", source: WP("ATR 72") },
      engines: { value: "2 × Pratt & Whitney Canada PW127M/N/XT (turboélice)", source: WP("ATR 72") },
      power: { kind: "shp", perEngine: "2.750 SHP", source: WP("ATR 72") },
      engineCount: 2,
      mtowT: { value: 23, source: WP("ATR 72") },
      fuelBurn: { value: "≈ 1,41 kg/km (1.310 kg num trecho de 500 nmi, 72 assentos)", source: FUEL },
      length: { value: "27,17 m", source: WP("ATR 72") },
      wingspan: { value: "27,05 m", source: WP("ATR 72") },
    },
    game: {
      seats: 72, cargoT: 0.9, cruiseKmh: 510, rangeKm: 1404, burnKgKm: 1.41, ltoKg: 110,
      priceNew: 24_000_000, leaseNew: 190_000, crewHr: 670, maintHr: 480, checkCost: 110_000,
      turnMin: 30, minAirport: 0, level: 1, usedMaxAge: 14, firstYear: 2011,
    },
  },
  {
    id: "e175-e2",
    name: "Embraer E175-E2",
    manufacturer: "Embraer",
    family: "regionaljet",
    category: "regional",
    icao: "E275",
    photo: null,
    noPhotoReason: "Não encontramos uma foto do E175-E2 com o modelo confirmado e licença verificável nas fontes consultadas.",
    facts: {
      firstFlightOrLaunch: { value: "Protótipo voou em 12/12/2019 (São José dos Campos)", source: WP("Embraer E-Jet E2 family") },
      introduction: { value: "Ainda não entrou em serviço", note: "desenvolvimento pausado em fev/2022; entregas adiadas para depois de 2027", source: WP("Embraer E-Jet E2 family") },
      listPrice: { value: 46.8, note: "custo previsto em 2013", source: WP("Embraer E-Jet E2 family") },
      marketValue: null,
      seatsTypical: { value: "80 em 3 classes", source: WP("Embraer E-Jet E2 family") },
      seatsMax: { value: 90, source: WP("Embraer E-Jet E2 family") },
      cargo: { value: "Carga útil máx. 10.600 kg", source: WP("Embraer E-Jet E2 family") },
      rangeKm: { value: 3704, note: "2.000 nmi com lotação completa", source: WP("Embraer E-Jet E2 family") },
      cruise: { value: "Mach 0,78 a 35.000 pés (≈ 830 km/h)", source: WP("Embraer E-Jet E2 family") },
      engines: { value: "2 × Pratt & Whitney PW1700G (turbofan)", source: WP("Embraer E-Jet E2 family") },
      power: { kind: "kN", perEngine: "66,7 kN (15.000 lbf)", source: WP("Embraer E-Jet E2 family") },
      engineCount: 2,
      mtowT: { value: 44.6, source: WP("Embraer E-Jet E2 family") },
      fuelBurn: { value: "≈ 2,44 kg/km (trecho de 600 nmi, 88 assentos)", source: FUEL },
      length: { value: "32,40 m", source: WP("Embraer E-Jet E2 family") },
      wingspan: { value: "31,39 m", source: WP("Embraer E-Jet E2 family") },
      status: "Modelo real em desenvolvimento: no jogo pode ser encomendado como aeronave nova.",
    },
    game: {
      seats: 88, cargoT: 1.4, cruiseKmh: 830, rangeKm: 3704, burnKgKm: 2.44, ltoKg: 260,
      priceNew: 30_000_000, leaseNew: 245_000, crewHr: 910, maintHr: 660, checkCost: 150_000,
      turnMin: 35, minAirport: 1, level: 2, usedMaxAge: 0, firstYear: 2026,
    },
  },
  {
    id: "e190-e2",
    name: "Embraer E190-E2",
    manufacturer: "Embraer",
    family: "regionaljet",
    category: "regional",
    icao: "E290",
    photo: {
      ...thumb("b/b3", "Wider%C3%B8e%2C_LN-WEA%2C_Embraer_E190-E2_%40_HEL.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:Wider%C3%B8e,_LN-WEA,_Embraer_E190-E2_@_HEL.jpg",
      author: "Valentin Hintikka",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      caption: "E190-E2 da Widerøe (LN-WEA) pousando em Helsinque, 2018",
      verifiedBy: "Descrição do arquivo no Commons: \"Widerøe Embraer E190-E2 LN-WEA\"",
    },
    facts: {
      firstFlightOrLaunch: { value: "1º voo da família E2 em 23/5/2016", source: WP("Embraer E-Jet E2 family") },
      introduction: { value: "24/4/2018, com a Widerøe", source: WP("Embraer E-Jet E2 family") },
      listPrice: { value: 53.6, note: "custo unitário em 2013", source: WP("Embraer E-Jet E2 family") },
      marketValue: null,
      seatsTypical: { value: "97 em 3 classes", source: WP("Embraer E-Jet E2 family") },
      seatsMax: { value: 114, source: WP("Embraer E-Jet E2 family") },
      cargo: { value: "Carga útil máx. 13.500 kg", source: WP("Embraer E-Jet E2 family") },
      rangeKm: { value: 5463, note: "2.950 nmi com lotação completa", source: WP("Embraer E-Jet E2 family") },
      cruise: { value: "Mach 0,78 a 35.000 pés (≈ 830 km/h)", source: WP("Embraer E-Jet E2 family") },
      engines: { value: "2 × Pratt & Whitney PW1900G (turbofan)", source: WP("Embraer E-Jet E2 family") },
      power: { kind: "kN", perEngine: "84,5–102 kN (19.000–23.000 lbf, conforme a versão do motor)", source: WP("Embraer E-Jet E2 family") },
      engineCount: 2,
      mtowT: { value: 56.4, source: WP("Embraer E-Jet E2 family") },
      fuelBurn: { value: "≈ 2,48 kg/km (2.300 kg num trecho de 500 nmi, 106 assentos)", source: FUEL },
      length: { value: "36,25 m", source: WP("Embraer E-Jet E2 family") },
      wingspan: { value: "33,72 m", source: WP("Embraer E-Jet E2 family") },
    },
    game: {
      seats: 106, cargoT: 1.8, cruiseKmh: 830, rangeKm: 5463, burnKgKm: 2.48, ltoKg: 300,
      priceNew: 34_000_000, leaseNew: 285_000, crewHr: 980, maintHr: 730, checkCost: 170_000,
      turnMin: 35, minAirport: 1, level: 3, usedMaxAge: 8, firstYear: 2018,
    },
  },
  {
    id: "a220-300",
    name: "Airbus A220-300",
    manufacturer: "Airbus",
    family: "narrowbody",
    category: "medio",
    icao: "BCS3",
    photo: {
      ...thumb("9/96", "Delta_Airbus_A220-300_N333DU_departing_Boston_June_2025.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:Delta_Airbus_A220-300_N333DU_departing_Boston_June_2025.jpg",
      author: "4300streetcar",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0",
      caption: "A220-300 da Delta (N333DU) decolando de Boston, 2025",
      verifiedBy: "Commons: Category:Airbus A220-300 take offs",
    },
    facts: {
      firstFlightOrLaunch: { value: "1º voo em 27/2/2015 (como Bombardier CS300)", source: WP("Airbus A220") },
      introduction: { value: "14/12/2016, com a airBaltic", source: WP("Airbus A220") },
      listPrice: { value: 91.5, note: "preço unitário estimado", source: WP("Airbus A220") },
      marketValue: { value: 36, note: "valor de mercado do CS300 citado na época do acordo Delta", source: WP("Airbus A220") },
      seatsTypical: { value: "120–150 em 2 classes", source: WP("Airbus A220") },
      seatsMax: { value: 160, source: WP("Airbus A220") },
      cargo: { value: "31,6 m³ de porão · carga útil máx. 18,7 t", source: WP("Airbus A220") },
      rangeKm: { value: 6297, note: "3.400 nmi", source: WP("Airbus A220") },
      cruise: { value: "Mach 0,78 típico (≈ 830 km/h)", source: WP("Airbus A220") },
      engines: { value: "2 × Pratt & Whitney PW1500G (turbofan)", source: WP("Airbus A220") },
      power: { kind: "kN", perEngine: "98–108,5 kN (PW1521G-3 a PW1525G-3)", source: WP("Airbus A220") },
      engineCount: 2,
      mtowT: { value: 70.9, source: WP("Airbus A220") },
      fuelBurn: { value: "≈ 2,42 kg/km (4.490 kg num trecho de 1.000 nmi, 150 assentos)", source: FUEL },
      length: { value: "38,71 m", source: WP("Airbus A220") },
      wingspan: { value: "35,1 m", source: WP("Airbus A220") },
    },
    game: {
      seats: 140, cargoT: 2.6, cruiseKmh: 830, rangeKm: 6297, burnKgKm: 2.42, ltoKg: 360,
      priceNew: 40_000_000, leaseNew: 320_000, crewHr: 1150, maintHr: 840, checkCost: 220_000,
      turnMin: 40, minAirport: 1, level: 4, usedMaxAge: 9, firstYear: 2016,
    },
  },
  {
    id: "a320neo",
    name: "Airbus A320neo",
    manufacturer: "Airbus",
    family: "narrowbody",
    category: "medio",
    icao: "A20N",
    photo: {
      ...thumb("4/43", "A320neo_LATAM_%2830934637733%29.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:A320neo_LATAM_(30934637733).jpg",
      author: "Rafael Luiz Canossa",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      caption: "A320neo da LATAM Brasil (PT-TMN) em Porto Alegre, 2016",
      verifiedBy: "Commons: Category:Airbus A320neo of LATAM Brasil at Salgado Filho International Airport",
    },
    facts: {
      firstFlightOrLaunch: { value: "1º voo em 2014", source: WP("Airbus A320neo family") },
      introduction: { value: "25/1/2016, com a Lufthansa", source: WP("Airbus A320neo family") },
      listPrice: { value: 110.6, note: "preço de tabela em 2018", source: WP("Airbus A320neo family") },
      marketValue: null,
      seatsTypical: { value: "165 em 2 classes", source: WP("Airbus A320neo family") },
      seatsMax: { value: 195, source: WP("Airbus A320neo family") },
      cargo: { value: "37 m³ de porão · carga útil máx. 20 t", source: WP("Airbus A320neo family") },
      rangeKm: { value: 6500, note: "3.500 nmi com 165 passageiros", source: WP("Airbus A320neo family") },
      cruise: { value: "Mach 0,78 (≈ 830 km/h)", source: WP("Airbus A320neo family") },
      engines: { value: "2 × CFM LEAP-1A ou Pratt & Whitney PW1100G (turbofan)", source: WP("Airbus A320neo family") },
      power: { kind: "kN", perEngine: "120,6 kN (27.120 lbf)", source: WP("Airbus A320neo family") },
      engineCount: 2,
      mtowT: { value: 79, source: WP("Airbus A320neo family") },
      fuelBurn: { value: "≈ 2,79 kg/km (5.170 kg num trecho de 1.000 nmi, 180 assentos)", source: FUEL },
      length: { value: "37,57 m", source: WP("Airbus A320neo family") },
      wingspan: { value: "35,80 m", source: WP("Airbus A320neo family") },
    },
    game: {
      seats: 165, cargoT: 3.2, cruiseKmh: 830, rangeKm: 6500, burnKgKm: 2.79, ltoKg: 420,
      priceNew: 50_000_000, leaseNew: 370_000, crewHr: 1330, maintHr: 950, checkCost: 250_000,
      turnMin: 40, minAirport: 1, level: 4, usedMaxAge: 10, firstYear: 2016,
    },
  },
  {
    id: "b737-max8",
    name: "Boeing 737 MAX 8",
    manufacturer: "Boeing",
    family: "narrowbody",
    category: "medio",
    icao: "B38M",
    photo: {
      ...thumb("1/1f", "9M-LRF_-_Boeing_737-8_MAX_-_Batik_Air_Malaysia_-_42994_-_VGHS.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:9M-LRF_-_Boeing_737-8_MAX_-_Batik_Air_Malaysia_-_42994_-_VGHS.jpg",
      author: "Md Shaifuzzaman Ayon",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      caption: "737 MAX 8 da Batik Air Malaysia (9M-LRF) em Daca, 2022",
      verifiedBy: "Commons: Category:Boeing 737-8 MAX in 2022",
    },
    facts: {
      introduction: { value: "22/5/2017, com a Malindo Air", source: WP("Boeing 737 MAX") },
      listPrice: { value: 121.6, note: "preço de tabela em 2019 (na prática com descontos de 50–55%)", source: WP("Boeing 737 MAX") },
      marketValue: null,
      seatsTypical: { value: "162 em 2 classes", source: WP("Boeing 737 MAX") },
      seatsMax: { value: 210, source: WP("Boeing 737 MAX") },
      cargo: { value: "43,6 m³ de porão", source: WP("Boeing 737 MAX") },
      rangeKm: { value: 6482, note: "3.500 nmi", source: WP("Boeing 737 MAX") },
      cruise: { value: "Mach 0,79 (≈ 840 km/h)", source: WP("Boeing 737 MAX") },
      engines: { value: "2 × CFM International LEAP-1B28 (turbofan)", source: WP("Boeing 737 MAX") },
      power: { kind: "kN", perEngine: "127,6 kN (28.690 lbf)", source: WP("Boeing 737 MAX") },
      engineCount: 2,
      mtowT: { value: 82.6, source: WP("Boeing 737 MAX") },
      fuelBurn: { value: "≈ 3,03 kg/km (1.222 gal num trecho de 660 nmi, 166 assentos)", source: FUEL },
      length: { value: "39,52 m", source: WP("Boeing 737 MAX") },
      wingspan: { value: "35,9 m", source: WP("Boeing 737 MAX") },
    },
    game: {
      seats: 162, cargoT: 3.4, cruiseKmh: 840, rangeKm: 6482, burnKgKm: 3.03, ltoKg: 430,
      priceNew: 52_000_000, leaseNew: 380_000, crewHr: 1330, maintHr: 970, checkCost: 250_000,
      turnMin: 40, minAirport: 1, level: 5, usedMaxAge: 9, firstYear: 2017,
    },
  },
  {
    id: "a321neo",
    name: "Airbus A321neo",
    manufacturer: "Airbus",
    family: "narrowbody",
    category: "medio",
    icao: "A21N",
    photo: {
      ...thumb("2/27", "N923VA_Virgin_America_Airbus_A321-253N_s-n_7861_%223-2-1_liftoff%22_%2839621889171%29.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:N923VA_Virgin_America_Airbus_A321-253N_s-n_7861_%223-2-1_liftoff%22_(39621889171).jpg",
      author: "Tomás Del Coro",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      caption: "A321neo (A321-253N) da Virgin America (N923VA) em Las Vegas, 2018",
      verifiedBy: "Commons: Category:Airbus A321neo of Virgin America at McCarran International Airport",
    },
    facts: {
      introduction: { value: "Maio de 2017, com a Virgin America", source: WP("Airbus A320neo family") },
      listPrice: { value: 129.5, note: "preço de tabela em 2018", source: WP("Airbus A321neo") },
      marketValue: null,
      seatsTypical: { value: "206 em 2 classes", source: WP("Airbus A320neo family") },
      seatsMax: { value: 244, source: WP("Airbus A320neo family") },
      cargo: { value: "51 m³ de porão · carga útil máx. 25,5 t", source: WP("Airbus A320neo family") },
      rangeKm: { value: 7400, note: "4.000 nmi com 206 passageiros", source: WP("Airbus A320neo family") },
      cruise: { value: "Mach 0,78 (≈ 830 km/h)", source: WP("Airbus A320neo family") },
      engines: { value: "2 × CFM LEAP-1A ou Pratt & Whitney PW1100G (turbofan)", source: WP("Airbus A320neo family") },
      power: { kind: "kN", perEngine: "147,3 kN (33.110 lbf)", source: WP("Airbus A320neo family") },
      engineCount: 2,
      mtowT: { value: 97, source: WP("Airbus A320neo family") },
      fuelBurn: { value: "≈ 3,48 kg/km (6.450 kg num trecho de 1.000 nmi, 220 assentos)", source: FUEL },
      length: { value: "44,51 m", source: WP("Airbus A320neo family") },
      wingspan: { value: "35,80 m", source: WP("Airbus A320neo family") },
    },
    game: {
      seats: 206, cargoT: 4.2, cruiseKmh: 830, rangeKm: 7400, burnKgKm: 3.48, ltoKg: 500,
      priceNew: 57_000_000, leaseNew: 430_000, crewHr: 1540, maintHr: 1090, checkCost: 290_000,
      turnMin: 45, minAirport: 2, level: 6, usedMaxAge: 9, firstYear: 2017,
    },
  },
  {
    id: "a330-900",
    name: "Airbus A330-900",
    manufacturer: "Airbus",
    family: "widebody",
    category: "longo",
    icao: "A339",
    photo: {
      ...thumb("7/70", "CS-TUR%40PEK_%2820200411084804%29.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:CS-TUR@PEK_(20200411084804).jpg",
      author: "N509FZ",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      caption: "A330-900 da TAP Air Portugal (CS-TUR) em Pequim, 2020",
      verifiedBy: "Commons: Category:Airbus A330-900neo in 2020",
    },
    facts: {
      firstFlightOrLaunch: { value: "1º voo em 19/10/2017", source: WP("Airbus A330neo") },
      introduction: { value: "15/12/2018, com a TAP Air Portugal", source: WP("Airbus A330neo") },
      listPrice: { value: 296.4, note: "custo unitário em 2018", source: WP("Airbus A330neo") },
      marketValue: { value: 115, note: "valor de mercado citado para 2018", source: WP("Airbus A330neo") },
      seatsTypical: { value: "287 passageiros", source: WP("Airbus A330neo") },
      seatsMax: { value: 440, source: WP("Airbus A330neo") },
      cargo: { value: "33 contêineres LD3 (ou 9 paletes + 5 LD3)", source: WP("Airbus A330neo") },
      rangeKm: { value: 13334, note: "7.200 nmi", source: WP("Airbus A330neo") },
      cruise: { value: "Velocidade máx. Mach 0,86", note: "a fonte não informa o cruzeiro; o jogo usa 870 km/h", source: WP("Airbus A330neo") },
      engines: { value: "2 × Rolls-Royce Trent 7000-72 (turbofan)", source: WP("Airbus A330neo") },
      power: { kind: "kN", perEngine: "324 kN (72.834 lbf)", source: WP("Airbus A330neo") },
      engineCount: 2,
      mtowT: { value: 251, source: WP("Airbus A330neo") },
      fuelBurn: { value: "≈ 5,94 kg/km (trecho de 4.650 nmi, 300 assentos)", source: FUEL },
      length: { value: "63,69 m", source: WP("Airbus A330neo") },
      wingspan: { value: "64 m", source: WP("Airbus A330neo") },
    },
    game: {
      seats: 287, cargoT: 14, cruiseKmh: 870, rangeKm: 13334, burnKgKm: 5.94, ltoKg: 1300,
      priceNew: 115_000_000, leaseNew: 820_000, crewHr: 3220, maintHr: 2100, checkCost: 550_000,
      turnMin: 70, minAirport: 3, level: 7, usedMaxAge: 7, firstYear: 2018,
    },
  },
  {
    id: "b787-9",
    name: "Boeing 787-9",
    manufacturer: "Boeing",
    family: "widebody",
    category: "longo",
    icao: "B789",
    photo: {
      ...thumb("e/e0", "American_787-9_%2831715090444%29.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:American_787-9_(31715090444).jpg",
      author: "Rafael Luiz Canossa",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      caption: "787-9 da American Airlines em São Paulo-Guarulhos, 2017",
      verifiedBy: "Commons: Category:Boeing 787-9 in 2017",
    },
    facts: {
      introduction: { value: "7/8/2014, com a All Nippon Airways", source: WP("Boeing 787 Dreamliner") },
      listPrice: { value: 292.5, note: "preço de tabela em 2019", source: WP("Boeing 787 Dreamliner") },
      marketValue: { value: 145, note: "valor de aeronave nova citado para 2018", source: WP("Airbus A330neo") },
      seatsTypical: { value: "296 passageiros", source: WP("Boeing 787 Dreamliner") },
      seatsMax: { value: 406, source: WP("Boeing 787 Dreamliner") },
      cargo: { value: "172,4 m³ de porão (36 contêineres LD3)", source: WP("Boeing 787 Dreamliner") },
      rangeKm: { value: 15370, note: "8.300 nmi (versão iMTOW com GEnx-1B)", source: WP("Boeing 787 Dreamliner") },
      cruise: { value: "Velocidade máx. Mach 0,90", note: "a fonte não informa o cruzeiro; o jogo usa 900 km/h", source: WP("Boeing 787 Dreamliner") },
      engines: { value: "2 × General Electric GEnx-1B (ou Rolls-Royce Trent 1000)", source: WP("Boeing 787 Dreamliner") },
      power: { kind: "kN", perEngine: "315,8 kN (71.000 lbf, GEnx-1B)", source: WP("Boeing 787 Dreamliner") },
      engineCount: 2,
      mtowT: { value: 254, source: WP("Boeing 787 Dreamliner") },
      fuelBurn: { value: "≈ 5,85 kg/km (trecho de 4.650 nmi, 294 assentos)", source: FUEL },
      length: { value: "62,81 m", source: WP("Boeing 787 Dreamliner") },
      wingspan: { value: "60,12 m", source: WP("Boeing 787 Dreamliner") },
    },
    game: {
      seats: 296, cargoT: 16, cruiseKmh: 900, rangeKm: 15370, burnKgKm: 5.85, ltoKg: 1300,
      priceNew: 145_000_000, leaseNew: 1_030_000, crewHr: 3360, maintHr: 2240, checkCost: 600_000,
      turnMin: 70, minAirport: 3, level: 8, usedMaxAge: 10, firstYear: 2014,
    },
  },
  {
    id: "a350-900",
    name: "Airbus A350-900",
    manufacturer: "Airbus",
    family: "widebody",
    category: "longo",
    icao: "A359",
    photo: {
      ...thumb("5/52", "EC-MXV_Airbus_A350-900_Iberia_LHR_30.3.21.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:EC-MXV_Airbus_A350-900_Iberia_LHR_30.3.21.jpg",
      author: "Colin Cooke Photo",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      caption: "A350-900 da Iberia (EC-MXV) em Londres-Heathrow, 2021",
      verifiedBy: "Commons: Category:Airbus A350-900 in 2021",
    },
    facts: {
      introduction: { value: "15/1/2015, com a Qatar Airways", source: WP("Airbus A350") },
      listPrice: { value: 317.4, note: "custo unitário em 2018", source: WP("Airbus A350") },
      marketValue: null,
      seatsTypical: { value: "300–350 passageiros (315 na ficha técnica)", source: WP("Airbus A350") },
      seatsMax: null,
      cargo: { value: "36 contêineres LD3 ou 11 paletes · carga útil máx. 53,3 t", source: WP("Airbus A350") },
      rangeKm: { value: 15750, note: "8.500 nmi", source: WP("Airbus A350") },
      cruise: { value: "903 km/h (488 nós)", source: WP("Airbus A350") },
      engines: { value: "2 × Rolls-Royce Trent XWB-84 (turbofan)", source: WP("Airbus A350") },
      power: { kind: "kN", perEngine: "374,5 kN (84.200 lbf)", source: WP("Airbus A350") },
      engineCount: 2,
      mtowT: { value: 283, source: WP("Airbus A350") },
      fuelBurn: { value: "≈ 6,03 kg/km (trecho de 4.972 nmi, 315 assentos)", source: FUEL },
      length: { value: "66,80 m", source: WP("Airbus A350") },
      wingspan: { value: "64,75 m", source: WP("Airbus A350") },
    },
    game: {
      seats: 315, cargoT: 18, cruiseKmh: 903, rangeKm: 15750, burnKgKm: 6.03, ltoKg: 1400,
      priceNew: 155_000_000, leaseNew: 1_120_000, crewHr: 3500, maintHr: 2310, checkCost: 650_000,
      turnMin: 75, minAirport: 3, level: 9, usedMaxAge: 10, firstYear: 2015,
    },
  },
  {
    id: "a380-800",
    name: "Airbus A380-800",
    manufacturer: "Airbus",
    family: "superjumbo",
    category: "longo",
    icao: "A388",
    photo: {
      ...thumb("4/4b", "Airbus_A380-861%2C_Emirates_AN1721793.jpg"),
      page: "https://commons.wikimedia.org/wiki/File:Airbus_A380-861,_Emirates_AN1721793.jpg",
      author: "Alex Beltyukov — RuSpotters Team",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      caption: "A380-861 da Emirates (A6-EDJ), 2010",
      verifiedBy: "Nome e descrição do arquivo no Commons: \"Airbus A380-861, Emirates\" (A380-861 é uma versão do A380-800)",
    },
    facts: {
      introduction: { value: "25/10/2007, com a Singapore Airlines", source: WP("Airbus A380") },
      listPrice: { value: 432.6, note: "preço de tabela em 2016", source: WP("Airbus A380") },
      marketValue: null,
      seatsTypical: { value: "525 passageiros", source: WP("Airbus A380") },
      seatsMax: { value: 853, note: "limite da ficha técnica", source: WP("Airbus A380") },
      cargo: null,
      rangeKm: { value: 14800, source: WP("Airbus A380") },
      cruise: { value: "Mach 0,85 típico (≈ 900 km/h)", source: WP("Airbus A380") },
      engines: { value: "4 × Rolls-Royce Trent 970/972 ou Engine Alliance GP7270 (turbofan)", source: WP("Airbus A380") },
      power: { kind: "kN", perEngine: "332–341 kN (74.735–76.752 lbf)", source: WP("Airbus A380") },
      engineCount: 4,
      mtowT: { value: 575, source: WP("Airbus A380") },
      fuelBurn: { value: "≈ 13,8 kg/km (183,8 t num trecho de 7.200 nmi, 525 assentos)", source: FUEL },
      length: { value: "72,72 m", source: WP("Airbus A380") },
      wingspan: { value: "79,75 m", source: WP("Airbus A380") },
      status: "Produção encerrada: a última unidade foi entregue em 16/12/2021. No jogo, só há A380 usados.",
    },
    game: {
      seats: 525, cargoT: 20, cruiseKmh: 900, rangeKm: 14800, burnKgKm: 13.8, ltoKg: 2600,
      priceNew: null, leaseNew: 1_050_000, crewHr: 5460, maintHr: 4200, checkCost: 1_000_000,
      turnMin: 90, minAirport: 4, level: 10, usedMaxAge: 16, firstYear: 2008,
    },
  },
];

export const AIRCRAFT_BY_ID: Record<string, AircraftModel> = Object.fromEntries(AIRCRAFT.map((a) => [a.id, a]));

export const CATEGORY_LABEL: Record<Category, string> = {
  regional: "Regional",
  medio: "Médio porte",
  longo: "Longo alcance",
};

export const FAMILY_LABEL: Record<Family, string> = {
  turboprop: "Turboélice regional",
  regionaljet: "Jato regional",
  narrowbody: "Jato de corredor único",
  widebody: "Widebody (dois corredores)",
  superjumbo: "Dois andares (superjumbo)",
};
