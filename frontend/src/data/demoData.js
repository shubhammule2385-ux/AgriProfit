import heroFarmerImg from '../assets/images/hero-farmer.jpg';
import redOnionImg from '../assets/images/red-onion.jpg';
import soyabeanImg from '../assets/images/soyabean.jpg';
import pomegranateImg from '../assets/images/pomegranate.jpg';

export const ASSETS = {
  heroFarmer: heroFarmerImg,
  redOnion: redOnionImg,
  soyabean: soyabeanImg,
  pomegranate: pomegranateImg,
};

export const CROP_IMAGE_MAP = {
  'Red Onion': redOnionImg,
  Onion: redOnionImg,
  Soybean: soyabeanImg,
  Soyabean: soyabeanImg,
  Pomegranate: pomegranateImg,
  Cotton: soyabeanImg,
  'Tur / Pigeon Pea': soyabeanImg,
};

export function getCropImage(cropName) {
  if (!cropName) return redOnionImg;
  const key = Object.keys(CROP_IMAGE_MAP).find((k) =>
    cropName.toLowerCase().includes(k.toLowerCase())
  );
  return key ? CROP_IMAGE_MAP[key] : redOnionImg;
}

export function formatINR(amount) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`;
}

export const DEFAULT_FARMER = {
  fullName: 'Rajesh Patil',
  mobile: '+91 98230 45120',
  email: 'rajesh.patil@agrimail.in',
  state: 'Maharashtra',
  district: 'Nashik',
  village: 'Niphad',
  language: 'Marathi (मराठी)',
};

export const INITIAL_CROPS = [
  {
    id: 'crop-red-onion',
    cropKey: 'Red Onion',
    cropName: 'Red Onion',
    variety: 'Bhima Super',
    quantity: 30,
    unit: 'Quintal (100 kg)',
    grade: 'Grade A',
    location: 'Niphad, Nashik, Maharashtra',
    harvestDate: '2026-12-12',
    sellingDate: '2026-12-18',
    transportBudget: 4500,
    image: redOnionImg,
  },
  {
    id: 'crop-soyabean',
    cropKey: 'Soyabean',
    cropName: 'Soyabean',
    variety: 'JS-335',
    quantity: 25,
    unit: 'Quintal (100 kg)',
    grade: 'Grade A',
    location: 'Niphad, Nashik, Maharashtra',
    harvestDate: '2026-12-10',
    sellingDate: '2026-12-19',
    transportBudget: 4000,
    image: soyabeanImg,
  },
  {
    id: 'crop-pomegranate',
    cropKey: 'Pomegranate',
    cropName: 'Pomegranate',
    variety: 'Bhagwa',
    quantity: 12,
    unit: 'Quintal (100 kg)',
    grade: 'Export',
    location: 'Niphad, Nashik, Maharashtra',
    harvestDate: '2026-12-14',
    sellingDate: '2026-12-20',
    transportBudget: 5000,
    image: pomegranateImg,
  },
];

// Local demonstration rates only — not live APMC market feeds
export const DEMO_MANDI_RATES = {
  'Red Onion': [
    {
      marketName: 'Lasalgaon APMC',
      location: 'Nashik, Maharashtra',
      distanceKm: 42,
      minPrice: 2400,
      maxPrice: 3150,
      modalPrice: 2850,
      transportCost: 2100,
      otherExpenses: 1650,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Vashi APMC, Mumbai',
      location: 'Navi Mumbai, Maharashtra',
      distanceKm: 185,
      minPrice: 2650,
      maxPrice: 3350,
      modalPrice: 3020,
      transportCost: 9400,
      otherExpenses: 2450,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Pimpalgaon Baswant',
      location: 'Nashik, Maharashtra',
      distanceKm: 32,
      minPrice: 2350,
      maxPrice: 2980,
      modalPrice: 2720,
      transportCost: 1500,
      otherExpenses: 1550,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Pune Gultekdi APMC',
      location: 'Pune, Maharashtra',
      distanceKm: 210,
      minPrice: 2500,
      maxPrice: 3100,
      modalPrice: 2780,
      transportCost: 8800,
      otherExpenses: 2100,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Solapur APMC',
      location: 'Solapur, Maharashtra',
      distanceKm: 340,
      minPrice: 2200,
      maxPrice: 2850,
      modalPrice: 2540,
      transportCost: 14200,
      otherExpenses: 1900,
      reportingDate: '16 Dec 2026',
    },
  ],
  Soyabean: [
    {
      marketName: 'Latur APMC',
      location: 'Latur, Maharashtra',
      distanceKm: 320,
      minPrice: 4300,
      maxPrice: 4850,
      modalPrice: 4680,
      transportCost: 7800,
      otherExpenses: 1800,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Lasalgaon APMC',
      location: 'Nashik, Maharashtra',
      distanceKm: 42,
      minPrice: 4250,
      maxPrice: 4780,
      modalPrice: 4700,
      transportCost: 1900,
      otherExpenses: 1400,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Akola APMC',
      location: 'Akola, Maharashtra',
      distanceKm: 390,
      minPrice: 4200,
      maxPrice: 4750,
      modalPrice: 4580,
      transportCost: 9200,
      otherExpenses: 1750,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Pune Gultekdi APMC',
      location: 'Pune, Maharashtra',
      distanceKm: 210,
      minPrice: 4180,
      maxPrice: 4690,
      modalPrice: 4520,
      transportCost: 6800,
      otherExpenses: 1650,
      reportingDate: '16 Dec 2026',
    },
  ],
  Pomegranate: [
    {
      marketName: 'Vashi APMC, Mumbai',
      location: 'Navi Mumbai, Maharashtra',
      distanceKm: 185,
      minPrice: 7800,
      maxPrice: 10500,
      modalPrice: 9600,
      transportCost: 6200,
      otherExpenses: 2200,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Nashik APMC',
      location: 'Nashik, Maharashtra',
      distanceKm: 36,
      minPrice: 7400,
      maxPrice: 9800,
      modalPrice: 8950,
      transportCost: 1600,
      otherExpenses: 1500,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Solapur APMC',
      location: 'Solapur, Maharashtra',
      distanceKm: 340,
      minPrice: 7200,
      maxPrice: 9600,
      modalPrice: 8700,
      transportCost: 8400,
      otherExpenses: 1900,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Pune Gultekdi APMC',
      location: 'Pune, Maharashtra',
      distanceKm: 210,
      minPrice: 7500,
      maxPrice: 9700,
      modalPrice: 8850,
      transportCost: 5900,
      otherExpenses: 1850,
      reportingDate: '16 Dec 2026',
    },
  ],
  Cotton: [
    {
      marketName: 'Jalgaon APMC',
      location: 'Jalgaon, Maharashtra',
      distanceKm: 165,
      minPrice: 6800,
      maxPrice: 7650,
      modalPrice: 7320,
      transportCost: 4800,
      otherExpenses: 1600,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Akola APMC',
      location: 'Akola, Maharashtra',
      distanceKm: 390,
      minPrice: 6950,
      maxPrice: 7800,
      modalPrice: 7450,
      transportCost: 9200,
      otherExpenses: 1850,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Yavatmal APMC',
      location: 'Yavatmal, Maharashtra',
      distanceKm: 440,
      minPrice: 6700,
      maxPrice: 7500,
      modalPrice: 7200,
      transportCost: 10400,
      otherExpenses: 1750,
      reportingDate: '16 Dec 2026',
    },
  ],
  'Tur / Pigeon Pea': [
    {
      marketName: 'Latur APMC',
      location: 'Latur, Maharashtra',
      distanceKm: 320,
      minPrice: 8400,
      maxPrice: 9500,
      modalPrice: 9100,
      transportCost: 7800,
      otherExpenses: 1800,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Lasalgaon APMC',
      location: 'Nashik, Maharashtra',
      distanceKm: 42,
      minPrice: 8200,
      maxPrice: 9200,
      modalPrice: 8850,
      transportCost: 1900,
      otherExpenses: 1450,
      reportingDate: '16 Dec 2026',
    },
    {
      marketName: 'Akola APMC',
      location: 'Akola, Maharashtra',
      distanceKm: 390,
      minPrice: 8300,
      maxPrice: 9350,
      modalPrice: 8950,
      transportCost: 9100,
      otherExpenses: 1750,
      reportingDate: '16 Dec 2026',
    },
  ],
};

export function getUnitInQuintals(quantity, unit) {
  const qty = Number(quantity) || 0;
  if (!unit) return qty;
  const lower = unit.toLowerCase();
  if (lower.includes('kilogram')) return qty / 100;
  if (lower.includes('metric ton')) return qty * 10;
  if (lower.includes('crates')) return qty * 0.2;
  return qty;
}

export function calculateProfitComparison(crop) {
  const cropKey = crop?.cropKey || 'Red Onion';
  const markets = DEMO_MANDI_RATES[cropKey] || DEMO_MANDI_RATES['Red Onion'];
  const qtl = getUnitInQuintals(crop?.quantity || 30, crop?.unit || 'Quintal (100 kg)');

  const rows = markets.map((m) => {
    const grossRevenue = Math.round(m.modalPrice * qtl);
    const totalExpenses = m.transportCost + m.otherExpenses;
    const netProfit = grossRevenue - totalExpenses;
    return {
      ...m,
      grossRevenue,
      totalExpenses,
      netProfit,
    };
  });

  rows.sort((a, b) => b.netProfit - a.netProfit);
  return rows.map((row, idx) => ({
    ...row,
    isBest: idx === 0,
  }));
}

export const CROP_OPTIONS = [
  { value: 'Red Onion', label: 'Red Onion (लाल कांदा)' },
  { value: 'Soyabean', label: 'Soyabean (सोयाबीन)' },
  { value: 'Pomegranate', label: 'Pomegranate (डाळिंब)' },
  { value: 'Cotton', label: 'Cotton (कापूस)' },
  { value: 'Tur / Pigeon Pea', label: 'Tur / Pigeon Pea (तूर)' },
];

export const MAHARASHTRA_DISTRICTS = [
  'Nashik',
  'Pune',
  'Ahmednagar',
  'Latur',
  'Solapur',
  'Sangli',
];

export const INDIAN_STATES = [
  'Maharashtra',
  'Madhya Pradesh',
  'Karnataka',
  'Gujarat',
];

export const LANGUAGES = [
  'Marathi (मराठी)',
  'English',
  'Hindi (हिन्दी)',
];
