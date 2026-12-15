export type StoreCategory =
  | "themes"
  | "backgrounds"
  | "icons"
  | "profile-decorations"
  | "cursor-effects"
  | "profile-backgrounds"
  | "card-styles"
  | "task-labels"
  | "xp-effects"
  | "special-badges";

export type StoreRarity = "common" | "rare" | "epic" | "legendary";
export type StoreCollectionId = "astral" | "crystal" | "enchanted-forest" | "dragon" | "alchemy";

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
  rarity?: StoreRarity;
  collectionId?: StoreCollectionId;
  visualKey?: string;
}

import { LEGACY_ITEM_COLLECTIONS, NEW_PROFILE_FRAMES, NEW_STORE_ITEMS } from "./storeCatalogExtensions";

const BASE_STORE_ITEMS: StoreItem[] = [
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
  ...([
    ["background-blush-abstract", "Blush Abstract", "Pudra pembesi, krem ve açık bej tonlarında organik formlar ve ince çizgiler", "Organic forms and fine linework in blush, cream, and beige"],
    ["background-lavender-haze", "Lavender Haze", "Lavanta tonlarında akışkan çizgiler ve zarif soyut detaylar", "Flowing lines and delicate abstract details in lavender"],
    ["background-soft-architecture", "Soft Architecture", "Kemer formları ve ince konturlarla sakin mimari çizimler", "Quiet architectural sketches with arches and fine contours"],
    ["background-sage-mood", "Sage Mood", "Adaçayı ve krem tonlarında botanik çizgiler ve yaprak formları", "Botanical linework and leaf forms in sage and cream"],
    ["background-mauve-sunset", "Mauve Sunset", "Soluk mürdüm ve sıcak bej üzerinde güneş ve dalgalı çizgiler", "A sun and flowing lines over mauve and warm beige"],
    ["background-pearl-essence", "Pearl Essence", "İnci ve şampanya tonlarında zarif soyut çizgiler ve doku", "Elegant abstract lines and texture in pearl and champagne"],
  ] as const).map(([id, en, trDescription, enDescription]) => ({
    id,
    name: { tr: en, en },
    description: { tr: trDescription, en: enDescription },
    category: "backgrounds" as const,
    price: 80,
    preview: "",
  })),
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

const legacyRarity = (item: StoreItem): StoreRarity =>
  item.price >= 150 ? "epic" : item.price >= 80 ? "rare" : "common";

export const STORE_ITEMS: StoreItem[] = [
  ...BASE_STORE_ITEMS.map((item) => ({ ...item, rarity: item.rarity ?? legacyRarity(item), collectionId: item.collectionId ?? LEGACY_ITEM_COLLECTIONS[item.id] })),
  ...NEW_PROFILE_FRAMES,
  ...NEW_STORE_ITEMS,
];
