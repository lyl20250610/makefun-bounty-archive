// Lantern Tide data: fishing spots, the twelve fish of the harbour, and shop gear.
// Every name, colour and price here is original to this game.

export const SPOTS = [
  {
    id: "shallows",
    name: "Reed Shallows",
    key: "1",
    blurb: "Warm, calm, forgiving. Small fish, quick bites.",
    tab: "calm · small fish · quick bites",
    depth: 0.55, // how deep the bait sinks, 0..1 of the water column
    biteSpeed: 1.25,
    rarityBoost: 0,
    unlock: 0,
  },
  {
    id: "pier",
    name: "Lantern Pier",
    key: "2",
    blurb: "Lantern light draws curious fish of every size.",
    tab: "lantern light · every size",
    depth: 0.72,
    biteSpeed: 1.0,
    rarityBoost: 0.6,
    unlock: 0,
  },
  {
    id: "deep",
    name: "Deep Channel",
    key: "3",
    blurb: "Cold black water. Slow bites, heavy fish, real money.",
    tab: "cold · heavy fish · real money",
    depth: 0.92,
    biteSpeed: 0.72,
    rarityBoost: 1.5,
    unlock: 200, // coins to rent the deep-water mooring, once
  },
];

// pattern: stripes | spots | patches | plain | bands
// shape:   slim | deep | long | round
// time:    dusk | night | any   (the harbour clock runs 17:00 -> 23:00)
export const SPECIES = [
  { id: "minnow", name: "Pebble Minnow", rarity: 1, spots: ["shallows", "pier"], time: "any",
    shape: "slim", pattern: "plain", body: "#b8c7c9", belly: "#eef3ec", accent: "#7d979c",
    kg: [0.05, 0.3], cm: [6, 14], value: 6, fight: 0.25, blurb: "Pocket change with fins." },
  { id: "perch", name: "Reed Perch", rarity: 1, spots: ["shallows", "pier"], time: "dusk",
    shape: "deep", pattern: "stripes", body: "#7fae5a", belly: "#e8e3b0", accent: "#3f6b34",
    kg: [0.2, 0.9], cm: [14, 28], value: 14, fight: 0.4, blurb: "Stripes like reed shadows." },
  { id: "dace", name: "Moon Dace", rarity: 2, spots: ["shallows", "pier"], time: "night",
    shape: "slim", pattern: "spots", body: "#cfd8e6", belly: "#ffffff", accent: "#8fa8c8",
    kg: [0.15, 0.7], cm: [12, 26], value: 22, fight: 0.45, blurb: "It only rises when the moon does." },
  { id: "tetra", name: "Paper Lantern Tetra", rarity: 2, spots: ["pier"], time: "night",
    shape: "round", pattern: "bands", body: "#ffb84d", belly: "#ffe9b8", accent: "#e05a2b",
    kg: [0.1, 0.5], cm: [8, 18], value: 30, fight: 0.5, blurb: "Glows faintly, like the pier lamps." },
  { id: "trout", name: "Blossom Trout", rarity: 2, spots: ["shallows", "deep"], time: "dusk",
    shape: "slim", pattern: "spots", body: "#e8a7b8", belly: "#fff0f2", accent: "#b84a6e",
    kg: [0.4, 1.6], cm: [22, 42], value: 38, fight: 0.65, blurb: "Pink as petals on the current." },
  { id: "carp", name: "Jade Carp", rarity: 3, spots: ["pier", "deep"], time: "any",
    shape: "deep", pattern: "patches", body: "#3f9e7a", belly: "#d9f0d2", accent: "#1f6b4a",
    kg: [0.8, 3.2], cm: [30, 58], value: 55, fight: 0.8, blurb: "Old, patient, and strong as a rope." },
  { id: "catfish", name: "Ink Catfish", rarity: 3, spots: ["pier", "deep"], time: "night",
    shape: "long", pattern: "plain", body: "#3a4258", belly: "#8b93a8", accent: "#20263a",
    kg: [1.0, 4.5], cm: [38, 74], value: 68, fight: 0.95, blurb: "Whiskers first, questions later." },
  { id: "eel", name: "Glass Eel", rarity: 3, spots: ["deep"], time: "night",
    shape: "long", pattern: "bands", body: "#a8d8d0", belly: "#eafffa", accent: "#4a9e94",
    kg: [0.3, 1.2], cm: [40, 90], value: 80, fight: 0.85, blurb: "You can almost see through it." },
  { id: "pike", name: "Storm Pike", rarity: 4, spots: ["deep", "pier"], time: "dusk",
    shape: "long", pattern: "stripes", body: "#5a7a8c", belly: "#dfe9e4", accent: "#2e4a5a",
    kg: [1.5, 6.0], cm: [48, 96], value: 110, fight: 1.2, blurb: "It hits like weather." },
  { id: "koi", name: "Ember Koi", rarity: 4, spots: ["pier", "shallows"], time: "any",
    shape: "deep", pattern: "patches", body: "#f6ead2", belly: "#fffaf0", accent: "#e0521f",
    kg: [1.2, 5.0], cm: [40, 78], value: 140, fight: 1.1, blurb: "A coal that learned to swim." },
  { id: "loach", name: "Golden Loach", rarity: 5, spots: ["deep"], time: "any",
    shape: "slim", pattern: "bands", body: "#f2c94c", belly: "#fff3c4", accent: "#b8860b",
    kg: [0.5, 2.0], cm: [24, 48], value: 220, fight: 1.0, blurb: "The night market pays in real coin." },
  { id: "elder", name: "Lantern Elder", rarity: 5, spots: ["deep"], time: "night",
    shape: "round", pattern: "spots", body: "#2c3550", belly: "#6b7aa8", accent: "#93a7d4",
    kg: [2.5, 9.0], cm: [55, 110], value: 320, fight: 1.5, blurb: "It carries its own lantern. Nobody knows why." },
];

export const RARITY_NAMES = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary"];
export const RARITY_COLORS = ["", "#c9d4d8", "#8fd694", "#6ec3ff", "#c792ff", "#ffd166"];

// Shop gear: three levels each. `effect` text is shown in the shop panel.
export const GEAR = [
  { id: "rod", name: "Bamboo Rod", icon: "rod", prices: [0, 90, 220],
    levels: ["Harbour bamboo", "Split-cane rod", "Moonwood rod"],
    effect: "Steadier cast, wider perfect zone" },
  { id: "reel", name: "Brass Reel", icon: "reel", prices: [0, 80, 200],
    levels: ["Hand spool", "Brass reel", "Clockwork reel"],
    effect: "Faster reeling, gentler tension" },
  { id: "line", name: "Silk Line", icon: "line", prices: [0, 70, 180],
    levels: ["Hemp line", "Braided silk", "Spider-silk line"],
    effect: "Line survives longer in the red" },
  { id: "lantern", name: "Boat Lantern", icon: "lantern", prices: [0, 100, 240],
    levels: ["Candle stub", "Paper lantern", "Festival lantern"],
    effect: "Longer bite window, rarer night fish" },
  { id: "bait", name: "Night-Market Bait", icon: "bait", prices: [0, 60, 160],
    levels: ["Bread crust", "Shrimp paste", "Firefly lure"],
    effect: "Quicker bites, better species" },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}
