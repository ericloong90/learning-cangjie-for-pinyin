import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

interface PinyinReading {
  numbered: string;
  toneMarked: string;
  base: string;
}

interface Character {
  char: string;
  cangjie: string[];
  pinyin: PinyinReading[];
  definitions: string[];
  frequency: number;
}

// Tone marks mapping for pinyin conversion
const TONE_MARKS: Record<string, string[]> = {
  a: ["ā", "á", "ǎ", "à", "a"],
  e: ["ē", "é", "ě", "è", "e"],
  i: ["ī", "í", "ǐ", "ì", "i"],
  o: ["ō", "ó", "ǒ", "ò", "o"],
  u: ["ū", "ú", "ǔ", "ù", "u"],
  ü: ["ǖ", "ǘ", "ǚ", "ǜ", "ü"],
  v: ["ǖ", "ǘ", "ǚ", "ǜ", "ü"], // v is often used for ü
};

// Rules for which vowel gets the tone mark
function addToneMark(pinyin: string, toneNum: number): string {
  if (toneNum < 1 || toneNum > 5) return pinyin;

  const lower = pinyin.toLowerCase();

  // Rule: a and e always get the tone mark
  for (const vowel of ["a", "e"]) {
    if (lower.includes(vowel)) {
      return pinyin.replace(new RegExp(vowel, "i"), (match) => {
        const marks = TONE_MARKS[vowel];
        return match === vowel.toUpperCase()
          ? marks[toneNum - 1].toUpperCase()
          : marks[toneNum - 1];
      });
    }
  }

  // Rule: ou -> the o gets the mark
  if (lower.includes("ou")) {
    return pinyin.replace(/o/i, (match) => {
      const marks = TONE_MARKS["o"];
      return match === "O" ? marks[toneNum - 1].toUpperCase() : marks[toneNum - 1];
    });
  }

  // Rule: otherwise, the last vowel gets the mark
  const vowels = "iouüv";
  for (let i = lower.length - 1; i >= 0; i--) {
    const char = lower[i];
    if (vowels.includes(char)) {
      const vowelKey = char === "v" ? "v" : char;
      const marks = TONE_MARKS[vowelKey];
      if (marks) {
        return (
          pinyin.slice(0, i) +
          (pinyin[i] === pinyin[i].toUpperCase()
            ? marks[toneNum - 1].toUpperCase()
            : marks[toneNum - 1]) +
          pinyin.slice(i + 1)
        );
      }
    }
  }

  return pinyin;
}

function parsePinyinNumbered(numbered: string): PinyinReading {
  // Extract tone number (last digit) and base
  const match = numbered.match(/^([a-zA-ZüÜ]+)([1-5])?$/);
  if (!match) {
    return { numbered, toneMarked: numbered, base: numbered.toLowerCase() };
  }

  const [, base, toneStr] = match;
  const tone = toneStr ? parseInt(toneStr) : 5;

  return {
    numbered: `${base}${tone}`,
    toneMarked: addToneMark(base, tone),
    base: base.toLowerCase().replace(/v/g, "ü"),
  };
}

// Parse RIME Cangjie dictionary
function parseCangjie(filePath: string): Map<string, string[]> {
  const content = readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const charMap = new Map<string, string[]>();

  let inData = false;
  for (const line of lines) {
    if (line === "...") {
      inData = true;
      continue;
    }
    if (!inData) continue;

    // Skip comments and empty lines
    if (line.startsWith("#") || !line.trim()) continue;

    // Parse: character<tab>code<tab>optional_stem
    const parts = line.split("\t");
    if (parts.length < 2) continue;

    const [char, code] = parts;
    // Only process single characters
    if ([...char].length !== 1) continue;

    // Skip codes starting with x or z (special codes)
    if (code.startsWith("x") || code.startsWith("z")) continue;

    const existing = charMap.get(char) || [];
    if (!existing.includes(code)) {
      existing.push(code);
      charMap.set(char, existing);
    }
  }

  return charMap;
}

// Parse CC-CEDICT
function parseCedict(
  filePath: string
): Map<string, { pinyin: PinyinReading[]; definitions: string[] }> {
  const content = readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const charMap = new Map<string, { pinyin: PinyinReading[]; definitions: string[] }>();

  for (const line of lines) {
    // Skip comments and empty lines
    if (line.startsWith("#") || line.startsWith("%") || !line.trim()) continue;

    // Format: Traditional Simplified [pinyin] /definition1/definition2/.../
    // Example: 明 明 [ming2] /bright/.../
    const match = line.match(/^(.+?)\s+\S+\s+\[([^\]]+)\]\s+\/(.+)\/\s*$/);
    if (!match) continue;

    const [, traditional, pinyinStr, definitionStr] = match;

    // Only process single characters (first field is traditional)
    const trimmedTrad = traditional.trim();
    if ([...trimmedTrad].length !== 1) continue;

    // Parse pinyin (may have multiple syllables for single char, take first)
    const pinyinParts = pinyinStr.split(" ");
    const pinyin = pinyinParts.map((p) => parsePinyinNumbered(p));

    // Parse definitions
    const definitions = definitionStr.split("/").filter((d) => d.trim());

    const existing = charMap.get(trimmedTrad);
    if (existing) {
      // Merge pinyin readings (avoid duplicates by numbered form)
      for (const p of pinyin) {
        if (!existing.pinyin.some((ep) => ep.numbered === p.numbered)) {
          existing.pinyin.push(p);
        }
      }
      // Merge definitions
      for (const d of definitions) {
        if (!existing.definitions.includes(d)) {
          existing.definitions.push(d);
        }
      }
    } else {
      charMap.set(trimmedTrad, { pinyin, definitions });
    }
  }

  return charMap;
}

// Character frequency list (top ~1000 most common Traditional Chinese characters)
// Based on common frequency lists - simplified version for MVP
function getFrequencyRank(char: string): number {
  // This is a simplified approach - for full implementation,
  // you'd want to parse a proper frequency list
  const topChars = `的一是不了在人有我他這個們中來上大為和國說到時要就出會可也你對生能而子那得於著下自之年過發後作裡如進著好小部其些主然還新想國高因當沒主民想學因當多問題所見第平高開民化更應家到經情己外兩點意正面年從但信此原事兩長意情面無許通它看出定好心前頭行間又分表實總力量體經關太應見進意相然處頭最她場美報己加全總內些用麼正使應很面位經間便表月向間使法成因加理過新`;

  const idx = topChars.indexOf(char);
  return idx === -1 ? 9999 : idx + 1;
}

async function main() {
  console.log("Parsing Cangjie dictionary...");
  const cangjieMap = parseCangjie(join(__dirname, "raw-data/cangjie5.dict.yaml"));
  console.log(`Found ${cangjieMap.size} characters with Cangjie codes`);

  console.log("Parsing CC-CEDICT...");
  const cedictMap = parseCedict(join(__dirname, "raw-data/cedict.txt"));
  console.log(`Found ${cedictMap.size} single-character entries in CC-CEDICT`);

  // Merge data - only include characters that have Cangjie codes
  const characters: Character[] = [];

  for (const [char, codes] of cangjieMap) {
    const cedict = cedictMap.get(char);

    // Skip if no CEDICT data (we need pinyin)
    if (!cedict) continue;

    characters.push({
      char,
      cangjie: codes,
      pinyin: cedict.pinyin,
      definitions: cedict.definitions.slice(0, 5), // Limit definitions
      frequency: getFrequencyRank(char),
    });
  }

  // Sort by frequency
  characters.sort((a, b) => a.frequency - b.frequency);

  // Take top 1000 characters for MVP
  const topCharacters = characters.slice(0, 1000);

  console.log(`Merged ${topCharacters.length} characters`);

  // Write output
  const outputPath = join(__dirname, "../public/data/characters.json");
  writeFileSync(
    outputPath,
    JSON.stringify(
      {
        license: "CC BY-SA 4.0",
        sources: [
          "CC-CEDICT (https://cc-cedict.org)",
          "RIME Cangjie (https://github.com/rime/rime-cangjie)",
        ],
        generatedAt: new Date().toISOString(),
        count: topCharacters.length,
        characters: topCharacters,
      },
      null,
      2
    )
  );

  console.log(`Wrote ${topCharacters.length} characters to ${outputPath}`);

  // Print some examples
  console.log("\nExample entries:");
  for (const char of topCharacters.slice(0, 5)) {
    console.log(
      `  ${char.char}: cangjie=${char.cangjie[0]}, pinyin=${char.pinyin[0]?.toneMarked}, freq=${char.frequency}`
    );
  }
}

main().catch(console.error);
