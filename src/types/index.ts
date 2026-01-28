export interface PinyinReading {
  numbered: string; // "ming2"
  toneMarked: string; // "míng"
  base: string; // "ming" (for fuzzy search)
}

export interface Character {
  char: string; // The character (e.g., "明")
  cangjie: string[]; // All valid codes, first is primary (e.g., ["ab", "nab"])
  pinyin: PinyinReading[]; // All readings with normalized forms
  definitions: string[]; // All definitions
  frequency: number; // Frequency rank (lower = more common)
}

export type RadicalCategory = "natural" | "calligraphy" | "human" | "transform";

export interface Radical {
  key: string; // A-Y (excluding X for now)
  char: string; // The radical character
  name: string; // English name
  chineseName: string; // Chinese name
  category: RadicalCategory;
  auxiliaries?: string[]; // Related characters that use this radical
  mnemonic?: string; // Memory aid
}

export interface ProgressRecord {
  id?: number;
  charOrKey: string; // Character or radical key
  type: "character" | "radical";
  attempts: number;
  correct: number;
  lastPracticed: Date;
  learned: boolean;
}
