// Fictional catalogue for the Loam & Linen prototype.
export const products = [
  { id: "p1", name: "Dune Stoneware Vase", price: 68, cat: "Ceramics", art: "vase", material: "Hand-thrown stoneware", origin: "Asheville, North Carolina", cert: "Lead-free glaze", rating: 4.8, reviews: 126, badge: "Bestseller",
    colors: [{ name: "Sand", hex: "#d9c2a3", stock: 12 }, { name: "Moss", hex: "#7d8b6a", stock: 4 }, { name: "Clay", hex: "#b4694a", stock: 0 }],
    desc: "A wide-shouldered vase thrown by hand in small batches. Each piece varies slightly in glaze and form, so yours will be one of a kind.", care: "Hand wash. Waterproof glaze inside." },
  { id: "p2", name: "Washed Linen Throw", price: 124, cat: "Textiles", art: "throw", material: "100% European flax linen", origin: "Kaunas, Lithuania", cert: "OEKO-TEX Standard 100", rating: 4.9, reviews: 88, badge: "New",
    colors: [{ name: "Oat", hex: "#d8ccb6", stock: 9 }, { name: "Olive", hex: "#6f7451", stock: 6 }, { name: "Rust", hex: "#a5532e", stock: 3 }],
    desc: "Stone-washed for softness from day one. Breathable in summer, layered in winter, and softer with every wash.", care: "Machine wash cold. Tumble dry low." },
  { id: "p3", name: "Hearth Mug Set of 2", price: 42, cat: "Ceramics", art: "mug", material: "Speckled stoneware", origin: "Asheville, North Carolina", cert: "Lead-free glaze", rating: 4.7, reviews: 214,
    colors: [{ name: "Speckle", hex: "#e8dfd0", stock: 30 }, { name: "Charcoal", hex: "#4a4440", stock: 15 }],
    desc: "A generous 12 oz mug with a thumb-rest handle, made for slow mornings.", care: "Dishwasher and microwave safe." },
  { id: "p4", name: "Terracotta Planter", price: 36, cat: "Garden", art: "planter", material: "Unglazed terracotta", origin: "Puebla, Mexico", cert: "Fair-trade workshop", rating: 4.6, reviews: 57,
    colors: [{ name: "Terracotta", hex: "#c06a43", stock: 20 }],
    desc: "Breathable clay keeps roots healthy. Comes with a matching saucer and drainage hole.", care: "Bring indoors below freezing." },
  { id: "p5", name: "Oak Serving Board", price: 58, cat: "Kitchen", art: "board", material: "FSC-certified white oak", origin: "Vermont, USA", cert: "FSC certified", rating: 4.9, reviews: 73,
    colors: [{ name: "Natural oak", hex: "#c9a26b", stock: 8 }],
    desc: "Cut from a single board and finished with food-safe oil. Generous enough for a full cheese spread.", care: "Hand wash. Re-oil monthly." },
  { id: "p6", name: "Beeswax Candle Trio", price: 32, cat: "Home", art: "candle", material: "Pure beeswax, cotton wick", origin: "Oregon, USA", cert: "Paraffin-free", rating: 4.5, reviews: 140, badge: "Low stock",
    colors: [{ name: "Honey", hex: "#e2b55c", stock: 2 }],
    desc: "Clean-burning pillars with a faint natural honey scent and roughly 40 hours of burn time each.", care: "Trim wick to 1/4 in before lighting." },
  { id: "p7", name: "Linen Cushion Cover", price: 46, cat: "Textiles", art: "cushion", material: "Heavyweight linen", origin: "Kaunas, Lithuania", cert: "OEKO-TEX Standard 100", rating: 4.7, reviews: 95,
    colors: [{ name: "Oat", hex: "#d8ccb6", stock: 14 }, { name: "Indigo", hex: "#3d4a6b", stock: 7 }, { name: "Olive", hex: "#6f7451", stock: 0 }],
    desc: "A 20 × 20 in cover with a hidden wooden-button closure. Insert sold separately.", care: "Machine wash cold." },
  { id: "p8", name: "Woven Seagrass Basket", price: 54, cat: "Home", art: "basket", material: "Hand-woven seagrass", origin: "Hội An, Vietnam", cert: "Fair-trade cooperative", rating: 4.8, reviews: 61,
    colors: [{ name: "Natural", hex: "#c8ad7f", stock: 11 }],
    desc: "Sturdy enough for blankets, soft enough for a nursery. Woven by a women-led cooperative.", care: "Spot clean. Keep dry." },
  { id: "p9", name: "Ash Wood Table Lamp", price: 148, cat: "Lighting", art: "lamp", material: "Solid ash, linen shade", origin: "Vermont, USA", cert: "FSC certified", rating: 4.6, reviews: 39,
    colors: [{ name: "Natural ash", hex: "#d6bf95", stock: 5 }, { name: "Smoked ash", hex: "#6a5644", stock: 2 }],
    desc: "A turned-wood base with a pleated linen shade that diffuses warm, even light.", care: "Dust with a dry cloth. E26 bulb, max 60 W." },
];

export const categories = ["Ceramics", "Textiles", "Kitchen", "Home", "Garden", "Lighting"];
export const FREE_SHIPPING = 150;
