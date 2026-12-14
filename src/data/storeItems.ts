export type StoreCategory =
  | "themes"
  | "backgrounds"
  | "icons"
  | "profile-decorations";

export interface StoreLocalizedText {
  tr: string;
  en: string;
}

export interface StoreItem {
  id: string;
  name: StoreLocalizedText;
  description: StoreLocalizedText;
  category: StoreCategory;
  price: number;
  preview: string;
  isDefault?: boolean;
}

export const STORE_ITEMS: StoreItem[] = [
  {
    id: "theme-midnight",
    name: { tr: "Gece", en: "Midnight" },
    description: {
      tr: "Gece tonlarında sakin bir tema",
      en: "A calm theme in night tones",
    },
    category: "themes",
    price: 100,
    preview: "🌙",
  },
  {
    id: "theme-violet",
    name: { tr: "Menekşe", en: "Violet" },
    description: { tr: "Mor tonlarında bir tema", en: "A theme in violet tones" },
    category: "themes",
    price: 120,
    preview: "💜",
  },
  {
    id: "theme-abyssal",
    name: { tr: "Abyssal", en: "Abyssal" },
    description: {
      tr: "Biyolüminesans turkuazla aydınlanan derin okyanus tonları",
      en: "Deep ocean tones lit by bioluminescent turquoise",
    },
    category: "themes",
    price: 150,
    preview: "🪼",
  },
  {
    id: "theme-steampunk",
    name: { tr: "Steampunk", en: "Steampunk" },
    description: {
      tr: "Bronz, bakır ve koyu ahşap tonlarında mekanik bir atmosfer",
      en: "A mechanical atmosphere of bronze, copper, and dark wood",
    },
    category: "themes",
    price: 150,
    preview: "⚙️",
  },
  {
    id: "theme-atlantis",
    name: { tr: "Atlantis", en: "Atlantis" },
    description: {
      tr: "Okyanus mavisi, turkuaz ve antik altın",
      en: "Ocean blue, turquoise, and antique gold",
    },
    category: "themes",
    price: 150,
    preview: "🐚",
  },
  {
    id: "theme-alchemist",
    name: { tr: "Simyacı", en: "Alchemist" },
    description: {
      tr: "Zümrüt yeşili, mistik mor ve iksir tonları",
      en: "Emerald green, mystic violet, and potion tones",
    },
    category: "themes",
    price: 150,
    preview: "⚗️",
  },
  {
    id: "theme-eldergrove",
    name: { tr: "Kadim Koruluk", en: "Eldergrove" },
    description: {
      tr: "Orman yeşili, yosun ve doğal toprak tonları",
      en: "Forest green, moss, and natural earth tones",
    },
    category: "themes",
    price: 150,
    preview: "🌿",
  },
  {
    id: "theme-crystal-cave",
    name: { tr: "Kristal Mağarası", en: "Crystal Cave" },
    description: {
      tr: "Ametist ve kristal mavisiyle ışıldayan bir mağara",
      en: "A cave illuminated by amethyst and crystal blue",
    },
    category: "themes",
    price: 150,
    preview: "💎",
  },
  {
    id: "theme-dragon-realm",
    name: { tr: "Ejderha Diyarı", en: "Dragon Realm" },
    description: {
      tr: "Obsidyen karanlığı, lav kırmızısı ve ejderha altını",
      en: "Obsidian darkness, lava red, and dragon gold",
    },
    category: "themes",
    price: 150,
    preview: "🐉",
  },
  {
    id: "theme-enchanted-library",
    name: { tr: "Büyülü Kütüphane", en: "Enchanted Library" },
    description: {
      tr: "Koyu bordo, eski kitap kahvesi ve mum altını",
      en: "Dark burgundy, old-book brown, and candle gold",
    },
    category: "themes",
    price: 150,
    preview: "📚",
  },
  {
    id: "theme-moon-palace",
    name: { tr: "Ay Sarayı", en: "Moon Palace" },
    description: {
      tr: "Gece mavisi, gümüş ve lavanta tonlarında",
      en: "Night blue, silver, and lavender tones",
    },
    category: "themes",
    price: 150,
    preview: "🌙",
  },
  {
    id: "theme-astral-observatory",
    name: { tr: "Astral Gözlemevi", en: "Astral Observatory" },
    description: {
      tr: "Kozmik lacivert, yıldız altını ve mor",
      en: "Cosmic navy, star gold, and violet",
    },
    category: "themes",
    price: 150,
    preview: "🔭",
  },
  {
    id: "background-aurora",
    name: { tr: "Kuzey Işıkları", en: "Aurora" },
    description: { tr: "Gökyüzünden ilham alan arka plan", en: "A sky-inspired background" },
    category: "backgrounds",
    price: 80,
    preview: "🌌",
  },
  {
    id: "background-forest",
    name: { tr: "Orman", en: "Forest" },
    description: { tr: "Doğadan ilham alan arka plan", en: "A nature-inspired background" },
    category: "backgrounds",
    price: 80,
    preview: "🌲",
  },
  {
    id: "icon-celestial",
    name: { tr: "Göksel", en: "Celestial" },
    description: { tr: "Yıldız ve ay simgeleri", en: "Star and moon icons" },
    category: "icons",
    price: 40,
    preview: "✨",
  },
  {
    id: "icon-nature",
    name: { tr: "Doğa", en: "Nature" },
    description: { tr: "Bitki ve doğa simgeleri", en: "Plant and nature icons" },
    category: "icons",
    price: 40,
    preview: "🍃",
  },
  {
    id: "decoration-golden-frame",
    name: { tr: "Altın Çerçeve", en: "Golden Frame" },
    description: { tr: "Profil için örnek bir süsleme", en: "A sample profile decoration" },
    category: "profile-decorations",
    price: 100,
    preview: "🏅",
  },
  {
    id: "decoration-sparkle",
    name: { tr: "Parıltı", en: "Sparkle" },
    description: { tr: "Profil için yıldızlı bir süsleme", en: "A starry profile decoration" },
    category: "profile-decorations",
    price: 60,
    preview: "🌟",
  },
];
