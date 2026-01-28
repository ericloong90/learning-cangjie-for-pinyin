import type { Radical, RadicalCategory } from "@/types";

export const RADICAL_CATEGORIES: Record<RadicalCategory, { name: string; color: string }> = {
  natural: { name: "Natural World", color: "blue" },
  calligraphy: { name: "Calligraphy", color: "green" },
  human: { name: "Human", color: "red" },
  transform: { name: "Transformational", color: "purple" },
};

export const RADICALS: Radical[] = [
  // Natural World (A-G) - Blue
  {
    key: "A",
    char: "日",
    name: "Sun",
    chineseName: "日",
    category: "natural",
    mnemonic: "The sun rises in the east, bringing light",
    auxiliaries: ["曰", "白"],
  },
  {
    key: "B",
    char: "月",
    name: "Moon",
    chineseName: "月",
    category: "natural",
    mnemonic: "The moon governs the night sky",
    auxiliaries: ["冂", "⺼"],
  },
  {
    key: "C",
    char: "金",
    name: "Metal",
    chineseName: "金",
    category: "natural",
    mnemonic: "Precious metal gleaming in light",
    auxiliaries: ["釒", "钅"],
  },
  {
    key: "D",
    char: "木",
    name: "Wood",
    chineseName: "木",
    category: "natural",
    mnemonic: "Trees grow from the earth",
    auxiliaries: ["朩", "林"],
  },
  {
    key: "E",
    char: "水",
    name: "Water",
    chineseName: "水",
    category: "natural",
    mnemonic: "Water flows like life itself",
    auxiliaries: ["氵", "氺"],
  },
  {
    key: "F",
    char: "火",
    name: "Fire",
    chineseName: "火",
    category: "natural",
    mnemonic: "Fire brings warmth and transforms",
    auxiliaries: ["灬", "炎"],
  },
  {
    key: "G",
    char: "土",
    name: "Earth",
    chineseName: "土",
    category: "natural",
    mnemonic: "The earth grounds all things",
    auxiliaries: ["士", "壬"],
  },

  // Calligraphy (H-N) - Green
  {
    key: "H",
    char: "竹",
    name: "Bamboo",
    chineseName: "竹",
    category: "calligraphy",
    mnemonic: "Bamboo brushes write characters",
    auxiliaries: ["⺮", "个"],
  },
  {
    key: "I",
    char: "戈",
    name: "Halberd",
    chineseName: "戈",
    category: "calligraphy",
    mnemonic: "The halberd is a weapon stroke",
    auxiliaries: ["戊", "戌"],
  },
  {
    key: "J",
    char: "十",
    name: "Cross",
    chineseName: "十",
    category: "calligraphy",
    mnemonic: "Ten is a cross of strokes",
    auxiliaries: ["⺁", "卄"],
  },
  {
    key: "K",
    char: "大",
    name: "Big",
    chineseName: "大",
    category: "calligraphy",
    mnemonic: "A person with arms spread wide",
    auxiliaries: ["夭", "犬"],
  },
  {
    key: "L",
    char: "中",
    name: "Middle",
    chineseName: "中",
    category: "calligraphy",
    mnemonic: "Centered and balanced",
    auxiliaries: ["口", "丨"],
  },
  {
    key: "M",
    char: "一",
    name: "One",
    chineseName: "一",
    category: "calligraphy",
    mnemonic: "A single horizontal stroke",
    auxiliaries: ["工", "丁"],
  },
  {
    key: "N",
    char: "弓",
    name: "Bow",
    chineseName: "弓",
    category: "calligraphy",
    mnemonic: "The curved shape of a bow",
    auxiliaries: ["乙", "己"],
  },

  // Human (O-R) - Red
  {
    key: "O",
    char: "人",
    name: "Person",
    chineseName: "人",
    category: "human",
    mnemonic: "A person standing with legs apart",
    auxiliaries: ["亻", "入"],
  },
  {
    key: "P",
    char: "心",
    name: "Heart",
    chineseName: "心",
    category: "human",
    mnemonic: "The heart holds emotions",
    auxiliaries: ["忄", "㣺"],
  },
  {
    key: "Q",
    char: "手",
    name: "Hand",
    chineseName: "手",
    category: "human",
    mnemonic: "Hands create and build",
    auxiliaries: ["扌", "龵"],
  },
  {
    key: "R",
    char: "口",
    name: "Mouth",
    chineseName: "口",
    category: "human",
    mnemonic: "The mouth speaks and eats",
    auxiliaries: ["囗", "品"],
  },

  // Transformational (S-Y) - Purple
  {
    key: "S",
    char: "尸",
    name: "Corpse",
    chineseName: "尸",
    category: "transform",
    mnemonic: "A body lying down",
    auxiliaries: ["戶", "户"],
  },
  {
    key: "T",
    char: "廿",
    name: "Twenty",
    chineseName: "廿",
    category: "transform",
    mnemonic: "Two tens combined",
    auxiliaries: ["卄", "艹"],
  },
  {
    key: "U",
    char: "山",
    name: "Mountain",
    chineseName: "山",
    category: "transform",
    mnemonic: "Peaks rising to the sky",
    auxiliaries: ["屮", "凵"],
  },
  {
    key: "V",
    char: "女",
    name: "Woman",
    chineseName: "女",
    category: "transform",
    mnemonic: "A woman kneeling gracefully",
    auxiliaries: ["母", "毋"],
  },
  {
    key: "W",
    char: "田",
    name: "Field",
    chineseName: "田",
    category: "transform",
    mnemonic: "Farmland divided into plots",
    auxiliaries: ["囚", "由"],
  },
  {
    key: "Y",
    char: "卜",
    name: "Divination",
    chineseName: "卜",
    category: "transform",
    mnemonic: "Oracle bones for fortune telling",
    auxiliaries: ["丶", "亠"],
  },
];

// X is special and rarely used
export const SPECIAL_RADICAL: Radical = {
  key: "X",
  char: "難",
  name: "Difficult",
  chineseName: "難",
  category: "transform",
  mnemonic: "Reserved for complex cases",
};

export const RADICALS_BY_KEY = new Map<string, Radical>(
  RADICALS.map((r) => [r.key, r])
);

export function getRadicalByKey(key: string): Radical | undefined {
  return RADICALS_BY_KEY.get(key.toUpperCase());
}

export function cangjieCodeToRadicals(code: string): Radical[] {
  return code
    .toUpperCase()
    .split("")
    .map((key) => RADICALS_BY_KEY.get(key))
    .filter((r): r is Radical => r !== undefined);
}

export function cangjieCodeToChars(code: string): string {
  return cangjieCodeToRadicals(code)
    .map((r) => r.char)
    .join("");
}

// Keyboard layout positions (QWERTY)
export const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

// Map QWERTY keys to Cangjie radicals
export const KEY_TO_RADICAL: Record<string, Radical | undefined> = Object.fromEntries(
  RADICALS.map((r) => [r.key, r])
);
