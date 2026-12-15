import type { StoreCategory, StoreCollectionId, StoreItem, StoreRarity } from "./storeItems";

type ProductCopy = {
  slug: string;
  nameTr: string;
  nameEn: string;
  descriptionTr: string;
  descriptionEn: string;
  visualKey: string;
};

type ProductSet = { category: StoreCategory; products: ProductCopy[] };

const collections: Array<{
  id: StoreCollectionId;
  name: { tr: string; en: string };
  description: { tr: string; en: string };
  badgeId: number;
  badgeIcon: string;
}> = [
  { id: "astral", name: { tr: "Astral Koleksiyonu", en: "Astral Collection" }, description: { tr: "Ay ışığı, yıldız haritaları ve göksel ayrıntılar.", en: "Moonlight, star charts, and celestial details." }, badgeId: 1001, badgeIcon: "✦" },
  { id: "crystal", name: { tr: "Kristal Koleksiyonu", en: "Crystal Collection" }, description: { tr: "Kristal kesitler, prizmatik ışık ve berrak çizgiler.", en: "Crystal facets, prismatic light, and clean lines." }, badgeId: 1002, badgeIcon: "◇" },
  { id: "enchanted-forest", name: { tr: "Büyülü Orman", en: "Enchanted Forest" }, description: { tr: "Yapraklar, yosun tonları ve sakin orman dokuları.", en: "Leaves, moss tones, and quiet forest textures." }, badgeId: 1003, badgeIcon: "❧" },
  { id: "dragon", name: { tr: "Ejderha Koleksiyonu", en: "Dragon Collection" }, description: { tr: "Obsidyen, kor ve efsanevi yaratık motifleri.", en: "Obsidian, ember, and legendary creature motifs." }, badgeId: 1004, badgeIcon: "⌁" },
  { id: "alchemy", name: { tr: "Simya Koleksiyonu", en: "Alchemy Collection" }, description: { tr: "Dönüşüm, iksirler ve ince simya işaretleri.", en: "Transformation, elixirs, and fine alchemical marks." }, badgeId: 1005, badgeIcon: "⚗" },
];

const sets: ProductSet[] = [
  {
    category: "cursor-effects",
    products: [
      { slug: "soft-dust", nameTr: "Yumuşak Toz", nameEn: "Soft Dust", descriptionTr: "İmlecin ardından kalan küçük ışık noktaları.", descriptionEn: "Small points of light that follow the pointer.", visualKey: "dust" },
      { slug: "star-trail", nameTr: "Yıldız İzi", nameEn: "Star Trail", descriptionTr: "İmleç hareketinde beliren zarif yıldızlar.", descriptionEn: "Fine stars appearing as the pointer moves.", visualKey: "stars" },
      { slug: "sparkle-trail", nameTr: "Parıltı İzi", nameEn: "Sparkle Trail", descriptionTr: "Kısa ömürlü, yumuşak parıltı parçacıkları.", descriptionEn: "Soft, short-lived sparkle particles.", visualKey: "sparkle" },
      { slug: "arcane-particles", nameTr: "Büyülü Parçacıklar", nameEn: "Arcane Particles", descriptionTr: "İnce yaylar üzerinde süzülen parçacıklar.", descriptionEn: "Particles drifting along delicate arcs.", visualKey: "arcane" },
      { slug: "prism-comet", nameTr: "Prizma Kuyruklu Yıldız", nameEn: "Prism Comet", descriptionTr: "Renk kırınımlı, akışkan bir ışık izi.", descriptionEn: "A flowing trail with prismatic light.", visualKey: "prism" },
    ],
  },
  {
    category: "profile-backgrounds",
    products: [
      { slug: "galaxy", nameTr: "Galaksi", nameEn: "Galaxy", descriptionTr: "Derin lacivert ve ince yıldız kümeleri.", descriptionEn: "Deep indigo with fine star clusters.", visualKey: "galaxy" },
      { slug: "crystal-cavern", nameTr: "Kristal Mağara", nameEn: "Crystal Cavern", descriptionTr: "Ametist ve buz mavisi kristal dokusu.", descriptionEn: "Amethyst and ice-blue crystal textures.", visualKey: "cavern" },
      { slug: "enchanted-grove", nameTr: "Büyülü Koruluk", nameEn: "Enchanted Grove", descriptionTr: "Zümrüt yapraklar ve yumuşak orman ışığı.", descriptionEn: "Emerald foliage in gentle forest light.", visualKey: "grove" },
      { slug: "dragon-realm", nameTr: "Ejderha Diyarı", nameEn: "Dragon Realm", descriptionTr: "Obsidyen zemin üzerinde kor parıltısı.", descriptionEn: "Ember glow over an obsidian ground.", visualKey: "dragon" },
      { slug: "moonlight", nameTr: "Ay Işığı", nameEn: "Moonlight", descriptionTr: "Gümüş ay ve gece sisi.", descriptionEn: "A silver moon softened by night mist.", visualKey: "moon" },
    ],
  },
  {
    category: "card-styles",
    products: [
      { slug: "quiet-glass", nameTr: "Sakin Cam", nameEn: "Quiet Glass", descriptionTr: "Yumuşak buzlu cam yüzey ve ince kenar.", descriptionEn: "Soft frosted glass with a fine edge.", visualKey: "glass" },
      { slug: "pastel-paper", nameTr: "Pastel Kâğıt", nameEn: "Pastel Paper", descriptionTr: "Hafif kâğıt dokusu ve soluk renk blokları.", descriptionEn: "A light paper grain with muted color blocks.", visualKey: "paper" },
      { slug: "neon-outline", nameTr: "Neon Kontur", nameEn: "Neon Outline", descriptionTr: "Dengeli ışık çizgileriyle modern bir kart.", descriptionEn: "A modern card with restrained luminous lines.", visualKey: "neon" },
      { slug: "enchanted-parchment", nameTr: "Büyülü Parşömen", nameEn: "Enchanted Parchment", descriptionTr: "Eski kâğıt tonu ve ince mürekkep ayrıntısı.", descriptionEn: "An aged paper tone with fine ink details.", visualKey: "parchment" },
      { slug: "faceted-crystal", nameTr: "Kristal Kesit", nameEn: "Faceted Crystal", descriptionTr: "Geometrik kristal ışıkları ve derinlik.", descriptionEn: "Geometric crystal light and depth.", visualKey: "facets" },
    ],
  },
  {
    category: "task-labels",
    products: [
      { slug: "linen-labels", nameTr: "Keten Etiketler", nameEn: "Linen Labels", descriptionTr: "Sıcak nötr tonlarda yumuşak etiketler.", descriptionEn: "Soft labels in warm neutral tones.", visualKey: "linen" },
      { slug: "botanical-labels", nameTr: "Botanik Etiketler", nameEn: "Botanical Labels", descriptionTr: "Adaçayı tonları ve ince yaprak konturları.", descriptionEn: "Sage tones with fine leaf contours.", visualKey: "botanical" },
      { slug: "celestial-labels", nameTr: "Göksel Etiketler", nameEn: "Celestial Labels", descriptionTr: "Gece mavisi, yıldız işaretleri ve gümüş çizgiler.", descriptionEn: "Night blue, star marks, and silver lines.", visualKey: "celestial" },
      { slug: "arcane-labels", nameTr: "Simya Etiketleri", nameEn: "Arcane Labels", descriptionTr: "İnce rünlerle işlenmiş mücevher tonları.", descriptionEn: "Jewel tones with delicate rune marks.", visualKey: "arcane" },
      { slug: "dragon-seals", nameTr: "Ejderha Mühürleri", nameEn: "Dragon Seals", descriptionTr: "Koyu kızıl mühürler ve altın kenar çizgisi.", descriptionEn: "Deep red seals with a gold edge.", visualKey: "seals" },
    ],
  },
  {
    category: "xp-effects",
    products: [
      { slug: "starfall", nameTr: "Yıldız Yağmuru", nameEn: "Starfall", descriptionTr: "XP kazanımında kısa yıldız parlamaları.", descriptionEn: "Brief star glints when XP is earned.", visualKey: "starfall" },
      { slug: "crystal-fragments", nameTr: "Kristal Kıvılcımlar", nameEn: "Crystal Fragments", descriptionTr: "Küçük kristal parçalarıyla sakin bir animasyon.", descriptionEn: "A restrained animation of tiny crystal shards.", visualKey: "shards" },
      { slug: "soft-burst", nameTr: "Işık Patlaması", nameEn: "Soft Burst", descriptionTr: "Yumuşak ve kısa bir ışık halkası.", descriptionEn: "A soft, brief ring of light.", visualKey: "burst" },
      { slug: "level-ascension", nameTr: "Seviye Yükselişi", nameEn: "Level Ascension", descriptionTr: "Seviye geçişlerinde ışıklı bir yükseliş.", descriptionEn: "A luminous rise when a level is reached.", visualKey: "ascension" },
      { slug: "astral-resonance", nameTr: "Astral Rezonans", nameEn: "Astral Resonance", descriptionTr: "Efsanevi XP kazanımlarında çok katmanlı parıltı.", descriptionEn: "A layered shimmer for legendary XP gains.", visualKey: "resonance" },
    ],
  },
  {
    category: "special-badges",
    products: [
      { slug: "collector-mark", nameTr: "Koleksiyon İşareti", nameEn: "Collector Mark", descriptionTr: "Profil rozetlerinde özel bir koleksiyon mührü.", descriptionEn: "A collector seal for profile badges.", visualKey: "collector" },
      { slug: "focus-crest", nameTr: "Odak Arması", nameEn: "Focus Crest", descriptionTr: "Odak ve seri rozetleri için zarif bir arma.", descriptionEn: "A refined crest for focus and streak badges.", visualKey: "focus" },
      { slug: "achievement-sigil", nameTr: "Başarı Mührü", nameEn: "Achievement Sigil", descriptionTr: "Önemli başarı rozetlerinde ışıklı kenar.", descriptionEn: "A luminous edge for major achievements.", visualKey: "sigil" },
      { slug: "arcane-medallion", nameTr: "Simya Madalyonu", nameEn: "Arcane Medallion", descriptionTr: "Mücevher tonlu, katmanlı rozet süslemesi.", descriptionEn: "A layered jewel-toned badge ornament.", visualKey: "medallion" },
      { slug: "radiant-laureate", nameTr: "Işıklı Defne", nameEn: "Radiant Laureate", descriptionTr: "Efsanevi rozetlerde altın defne ve yumuşak parıltı.", descriptionEn: "Gold laurel and a soft glow for legendary badges.", visualKey: "laureate" },
    ],
  },
];

const collectionByIndex: StoreCollectionId[] = ["astral", "crystal", "enchanted-forest", "dragon", "alchemy"];
const rarityByIndex: StoreRarity[] = ["common", "rare", "rare", "epic", "legendary"];
const priceByRarity: Record<StoreRarity, number> = { common: 60, rare: 110, epic: 190, legendary: 300 };

export const LEGACY_ITEM_COLLECTIONS: Record<string, StoreCollectionId> = {
  "theme-midnight": "astral", "theme-violet": "astral", "theme-moon-palace": "astral", "theme-astral-observatory": "astral", "background-aurora": "astral", "icon-celestial": "astral", "decoration-sparkle": "astral",
  "theme-crystal-cave": "crystal", "theme-abyssal": "crystal",
  "theme-eldergrove": "enchanted-forest", "theme-atlantis": "enchanted-forest", "background-forest": "enchanted-forest", "icon-nature": "enchanted-forest",
  "theme-dragon-realm": "dragon",
  "theme-alchemist": "alchemy", "theme-steampunk": "alchemy", "theme-enchanted-library": "alchemy", "decoration-golden-frame": "alchemy",
};

const extendedCosmetics: StoreItem[] = sets.flatMap(({ category, products }) =>
  products.map((product, index) => ({
    id: `${category}-${product.slug}`,
    name: { tr: product.nameTr, en: product.nameEn },
    description: { tr: product.descriptionTr, en: product.descriptionEn },
    category,
    price: priceByRarity[rarityByIndex[index]],
    preview: "✦",
    rarity: rarityByIndex[index],
    collectionId: collectionByIndex[index],
    visualKey: product.visualKey,
  }))
);

export const NEW_ICON_ITEMS: StoreItem[] = [
  { id: "icon-astral-moon", name: { tr: "Hilal Mührü", en: "Crescent Seal" }, description: { tr: "İnci ışığıyla çevrelenmiş zarif bir hilal.", en: "An elegant crescent framed by pearly light." }, category: "icons", price: 60, preview: "", rarity: "common", collectionId: "astral", visualKey: "icon-moon" },
  { id: "icon-astral-star-chart", name: { tr: "Yıldız Haritası", en: "Star Chart" }, description: { tr: "Sekiz köşeli yıldız ve yaldızlı göksel işaretler.", en: "An eight-point star with gilded celestial marks." }, category: "icons", price: 110, preview: "", rarity: "rare", collectionId: "astral", visualKey: "icon-star" },
  { id: "icon-astral-sun-sigil", name: { tr: "Güneş Mührü", en: "Sun Sigil" }, description: { tr: "Işınları ince işlenmiş, sıcak altın bir güneş.", en: "A warm golden sun with finely worked rays." }, category: "icons", price: 190, preview: "", rarity: "epic", collectionId: "astral", visualKey: "icon-sun" },
  { id: "icon-astral-constellation", name: { tr: "Takımyıldız Atlası", en: "Constellation Atlas" }, description: { tr: "Mavi taşlarla çizilmiş eski bir takımyıldız.", en: "An ancient constellation mapped in blue stones." }, category: "icons", price: 300, preview: "", rarity: "legendary", collectionId: "astral", visualKey: "icon-constellation" },
  { id: "icon-crystal-prismatic-geode", name: { tr: "Prizmatik Jeot", en: "Prismatic Geode" }, description: { tr: "Ametist, safir ve zümrüt kristallerinden oluşan renkli bir jeot.", en: "A colorful geode of amethyst, sapphire, and emerald crystals." }, category: "icons", price: 190, preview: "", rarity: "epic", collectionId: "crystal", visualKey: "icon-geode" },
  { id: "icon-forest-leaf", name: { tr: "Gümüş Yaprak", en: "Silverleaf" }, description: { tr: "İnce damarlı, ay ışığında parlayan orman yaprağı.", en: "A finely veined woodland leaf touched by moonlight." }, category: "icons", price: 60, preview: "", rarity: "common", collectionId: "enchanted-forest", visualKey: "icon-leaf" },
  { id: "icon-forest-mushroom", name: { tr: "Orman Mantar Mührü", en: "Grovecap Sigil" }, description: { tr: "Bakır renkli şapkası ve ince benekleriyle büyülü mantar.", en: "An enchanted mushroom with a copper cap and delicate spots." }, category: "icons", price: 110, preview: "", rarity: "rare", collectionId: "enchanted-forest", visualKey: "icon-mushroom" },
  { id: "icon-forest-spirit-tree", name: { tr: "Ruh Ağacı", en: "Spiritwood" }, description: { tr: "Kökleri eski büyülerle ışıldayan kadim bir ağaç.", en: "An ancient tree whose roots glow with old magic." }, category: "icons", price: 190, preview: "", rarity: "epic", collectionId: "enchanted-forest", visualKey: "icon-tree" },
  { id: "icon-dragon-head", name: { tr: "Ejderha Nöbetçisi", en: "Dragon Warden" }, description: { tr: "Kor gözlü, oyma obsidyen ejderha başı.", en: "A carved obsidian dragon head with ember eyes." }, category: "icons", price: 190, preview: "", rarity: "epic", collectionId: "dragon", visualKey: "icon-dragon-head" },
  { id: "icon-dragon-wing", name: { tr: "Ejderha Kanadı", en: "Dragonwing Crest" }, description: { tr: "Kızıl ve mürdüm tonlarında zırhlı bir kanat arması.", en: "An armored wing crest in ember and plum tones." }, category: "icons", price: 110, preview: "", rarity: "rare", collectionId: "dragon", visualKey: "icon-dragon-wing" },
  { id: "icon-dragon-claw", name: { tr: "Ejder Pençesi", en: "Wyrmclaw" }, description: { tr: "Üç kıvrımlı pençeyle işlenmiş ejderha nişanı.", en: "A dragon sigil shaped around three curling talons." }, category: "icons", price: 300, preview: "", rarity: "legendary", collectionId: "dragon", visualKey: "icon-dragon-claw" },
  { id: "icon-alchemy-potion", name: { tr: "Ay İksiri", en: "Moonwell Elixir" }, description: { tr: "Cam şişede ışıldayan turkuaz bir simya iksiri.", en: "A luminous turquoise alchemical draught in glass." }, category: "icons", price: 60, preview: "", rarity: "common", collectionId: "alchemy", visualKey: "icon-potion" },
  { id: "icon-alchemy-wand", name: { tr: "Yıldız Asa", en: "Astral Wand" }, description: { tr: "Ametist gövdeli, yıldız tozu saçan bir asa.", en: "An amethyst wand shedding a trail of stardust." }, category: "icons", price: 110, preview: "", rarity: "rare", collectionId: "alchemy", visualKey: "icon-wand" },
  { id: "icon-alchemy-spellbook", name: { tr: "Büyülü Grimoire", en: "Enchanted Grimoire" }, description: { tr: "Yaldızlı sayfalarında saklı büyülü bir kitap.", en: "An enchanted tome with gilded pages and a hidden sigil." }, category: "icons", price: 190, preview: "", rarity: "epic", collectionId: "alchemy", visualKey: "icon-spellbook" },
  { id: "icon-alchemy-clockwork", name: { tr: "Saatçi Mührü", en: "Clockmaker's Seal" }, description: { tr: "İnce dişlilerle çevrili, çalışan bir saat mekanizması.", en: "A working clock mechanism enclosed by fine gearwork." }, category: "icons", price: 300, preview: "", rarity: "legendary", collectionId: "alchemy", visualKey: "icon-clockwork" },
];

export const NEW_STORE_ITEMS: StoreItem[] = [...extendedCosmetics, ...NEW_ICON_ITEMS];

const frames: StoreItem[] = [
  { id: "decoration-crystal-frame", name: { tr: "Kristal Çerçeve", en: "Crystal Frame" }, description: { tr: "Mor ve mavi kristal kesitleri, hafif bir parlama.", en: "Violet and blue crystal facets with a subtle glow." }, category: "profile-decorations", price: 190, preview: "◇", rarity: "epic", collectionId: "crystal", visualKey: "crystal-frame" },
  { id: "decoration-forest-frame", name: { tr: "Orman Çerçevesi", en: "Forest Frame" }, description: { tr: "Avatarı çevreleyen yaprak ve zümrüt sarmaşıklar.", en: "Leaves and emerald vines around the avatar." }, category: "profile-decorations", price: 110, preview: "❧", rarity: "rare", collectionId: "enchanted-forest", visualKey: "forest-frame" },
  { id: "decoration-celestial-frame", name: { tr: "Göksel Çerçeve", en: "Celestial Frame" }, description: { tr: "Altın yıldızlar, hilal ve ince göksel çizgiler.", en: "Gold stars, a crescent, and fine celestial lines." }, category: "profile-decorations", price: 190, preview: "✦", rarity: "epic", collectionId: "astral", visualKey: "celestial-frame" },
  { id: "decoration-dragon-frame", name: { tr: "Ejderha Çerçevesi", en: "Dragon Frame" }, description: { tr: "Ejderha pullarından esinlenen kor ve obsidyen çizgileri.", en: "Ember and obsidian lines inspired by dragon scales." }, category: "profile-decorations", price: 300, preview: "⌁", rarity: "legendary", collectionId: "dragon", visualKey: "dragon-frame" },
];

export const NEW_PROFILE_FRAMES = frames;

export const STORE_COLLECTIONS = collections.map((collection, index) => {
  const itemIds = [
    ...sets.map(({ category, products }) => `${category}-${products[index].slug}`),
    ...NEW_ICON_ITEMS.filter((item) => item.collectionId === collection.id).map((item) => item.id),
  ];
  const legacyIds = Object.entries(LEGACY_ITEM_COLLECTIONS).filter(([, collectionId]) => collectionId === collection.id).map(([itemId]) => itemId);
  const frameByCollection: Partial<Record<StoreCollectionId, string>> = {
    astral: "decoration-celestial-frame",
    crystal: "decoration-crystal-frame",
    "enchanted-forest": "decoration-forest-frame",
    dragon: "decoration-dragon-frame",
  };
  const frame = frameByCollection[collection.id];
  return { ...collection, itemIds: [...itemIds, ...legacyIds, ...(frame ? [frame] : [])] };
});

export const STORE_CATEGORY_LABELS: Record<StoreCategory, { tr: string; en: string }> = {
  themes: { tr: "Temalar", en: "Themes" },
  backgrounds: { tr: "Arka Planlar", en: "Backgrounds" },
  icons: { tr: "İkonlar", en: "Icons" },
  "profile-decorations": { tr: "Profil Süslemeleri", en: "Profile Decorations" },
  "cursor-effects": { tr: "İmleç Efektleri", en: "Cursor Effects" },
  "profile-backgrounds": { tr: "Profil Arka Planları", en: "Profile Backgrounds" },
  "card-styles": { tr: "Kart Stilleri", en: "Card Styles" },
  "task-labels": { tr: "Görev Etiketleri", en: "Task Labels" },
  "xp-effects": { tr: "XP Efektleri", en: "XP Effects" },
  "special-badges": { tr: "Özel Rozetler", en: "Special Badges" },
};

export { collections as STORE_COLLECTION_BADGES };
