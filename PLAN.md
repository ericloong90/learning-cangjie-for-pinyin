# Cangjie Learning PWA for Pinyin Users

## Overview
A Progressive Web App to help pinyin users learn Cangjie typing for Traditional Chinese. Bridges phonetic knowledge (pinyin) with graphical decomposition (Cangjie).

## Tech Stack
- **Framework**: Next.js 15 + React 19 + TypeScript
- **Rendering**: Static Site Generation (SSG) via `output: 'export'`
- **PWA**: Custom Workbox setup (fallback if next-pwa incompatible with static export)
- **Styling**: Tailwind CSS
- **Storage**: IndexedDB via Dexie.js (client-only components with `'use client'`)
- **Spaced Repetition**: ts-fsrs (for future review mode)

### PWA Strategy
1. First attempt: next-pwa with `output: 'export'`
2. Validation: Run `npm run build` and verify `sw.js` exists in `out/`
3. Fallback: If next-pwa fails, use custom Workbox setup with `generateSW` in a postbuild script

### Offline Data Strategy
**Approach: Copy-on-first-load to IndexedDB**
1. On first app load, fetch `/data/characters.json` from network/cache
2. Store complete dataset in Dexie `characters` table
3. All subsequent reads use IndexedDB (never re-fetch JSON)
4. Service worker precaches `/data/characters.json` as backup

**Implementation in `useCharacters.ts`:**
```typescript
// On mount: check if IndexedDB has data
// If empty: fetch from /data/characters.json, populate Dexie
// Always read from Dexie for queries
```

**Workbox precache entry (in SW config):**
```javascript
globPatterns: ['**/*.{js,css,html,json,woff2}']
// Ensures /data/characters.json is precached
```

### Client-Side Considerations
- All Dexie/IndexedDB code wrapped in `'use client'` components
- Use dynamic imports with `{ ssr: false }` for browser-only features
- Hydration-safe patterns for localStorage access

## Data Sources
1. **Cangjie codes**: [RIME rime-cangjie](https://github.com/rime/rime-cangjie) - `cangjie5.dict.yaml` (LGPL-3.0)
2. **Pinyin + definitions**: [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cedict) (CC BY-SA 4.0)
3. **Character frequency**: Jun Da's frequency list or similar

## Data Schema & Merge Rules

### Character Schema
```typescript
interface Character {
  char: string;              // The character (e.g., "明")
  cangjie: string[];         // All valid codes, first is primary (e.g., ["ab", "nab"])
  pinyin: PinyinReading[];   // All readings with normalized forms
  definitions: string[];     // All definitions
  frequency: number;         // Frequency rank (lower = more common)
}

interface PinyinReading {
  numbered: string;          // "ming2"
  toneMarked: string;        // "míng"
  base: string;              // "ming" (for fuzzy search)
}
```

### Merge Rules
1. **Cangjie codes**: Collect all codes from RIME for same char; first occurrence = primary
2. **Pinyin**: Parse CC-CEDICT `[pin1 yin1]` format; store numbered, generate tone marks, extract base
3. **Definitions**: Concatenate all definitions from CC-CEDICT entries
4. **Conflicts**: If char exists in CC-CEDICT but not RIME, skip (no Cangjie code)

### Pinyin Normalization (for lookup)
- Accept both `ming2` and `míng` as input
- Strip tone numbers/marks for base matching
- Search matches any reading in the `pinyin[]` array

**ü/u:/v Handling:**
- Normalize all variants: `ü` → `v`, `u:` → `v`, `ǖǘǚǜ` → `v` + tone
- Store canonical form with `v` in database (e.g., `lv4` for 綠)
- Input normalization: `lü4`, `lu:4`, `lv4` all match the same character
- Display uses proper `ü` with tone marks (e.g., `lǜ`)

## Licensing & Attribution

### License Compatibility
- **RIME data (LGPL-3.0)**: Data extraction is permitted; no copyleft on output
- **CC-CEDICT (CC BY-SA 4.0)**: Derived `characters.json` inherits CC BY-SA 4.0

### Required Attribution
Include in app (e.g., `/about` page and `LICENSE-DATA.md`):
```
Character data derived from:
- CC-CEDICT (https://cc-cedict.org) - CC BY-SA 4.0
- RIME Cangjie (https://github.com/rime/rime-cangjie) - LGPL-3.0

This character database is licensed under CC BY-SA 4.0.
```

### Distribution
- `public/data/characters.json` must include license header or companion `LICENSE-DATA.md`
- App footer links to attribution page

## Project Structure
```
learning-cangjie-for-pinyin/
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Dashboard
│   │   ├── learn/
│   │   │   ├── radicals/page.tsx      # Learn 24 radicals
│   │   │   └── characters/page.tsx    # Learn characters
│   │   ├── practice/page.tsx          # Typing practice
│   │   ├── lookup/page.tsx            # Pinyin lookup
│   │   └── about/page.tsx             # Attribution & licenses
│   ├── components/
│   │   ├── Keyboard.tsx               # Interactive Cangjie keyboard
│   │   ├── CharacterCard.tsx          # Character + pinyin + meaning + code
│   │   ├── RadicalVisual.tsx          # Animated decomposition
│   │   ├── PracticeInput.tsx          # Typing practice input
│   │   └── ClientOnly.tsx             # Wrapper for browser-only components
│   ├── data/
│   │   ├── radicals.ts                # 24 Cangjie radicals + auxiliaries
│   │   └── characters.json            # Merged character database
│   ├── lib/
│   │   ├── db.ts                      # IndexedDB setup (Dexie) - client only
│   │   ├── pinyin.ts                  # Pinyin normalization utilities
│   │   └── hooks/
│   │       ├── useProgress.ts         # Progress tracking hook
│   │       └── useCharacters.ts       # Character data hook
│   └── types/
│       └── index.ts                   # TypeScript interfaces
├── scripts/
│   ├── build-data.ts                  # Merge RIME + CC-CEDICT
│   └── generate-sw.ts                 # Fallback SW generation (if needed)
├── public/
│   ├── manifest.json                  # PWA manifest
│   ├── icons/                         # PWA icons
│   ├── data/characters.json           # Character data (loaded at runtime)
│   └── LICENSE-DATA.md                # Data attribution
├── next.config.ts
└── package.json
```

## Core Features (MVP)

### 1. Interactive Cangjie Keyboard
- Visual QWERTY with Cangjie radical overlays
- Color-coded by category:
  - **A-G (Blue)**: Natural world - 日月金木水火土 (Sun, Moon, Metal, Wood, Water, Fire, Earth)
  - **H-N (Green)**: Calligraphy - 竹戈十大中一弓 (Bamboo, Halberd, Cross, Big, Middle, One, Bow)
  - **O-R (Red)**: Human - 人心手口 (Person, Heart, Hand, Mouth)
  - **S-Y (Purple)**: Transformational - 尸廿山女田卜 (Corpse, Twenty, Mountain, Woman, Field, Divination)
- Touch/click support for mobile
- Highlight keys during decomposition demos

### 2. Character Card Display
- Large character (center, ~80-100px)
- Pinyin with tone marks (e.g., "míng")
- English definition (brief)
- Cangjie code shown as:
  - Letters: `AB`
  - Radicals: `日月`
  - Mnemonic: "Sun + Moon = Bright (明)"
- Animated decomposition showing left→right, top→bottom breakdown

### 3. MVP Learning Modes

#### Radical Academy (`/learn/radicals`)
- Interactive tutorial for 24 basic radicals
- Grouped by philosophical category
- Keyboard position drills
- Quiz mode to test recall

#### Character Explorer (`/learn/characters`)
- Browse top 500 most frequent characters
- Filter by pinyin initial
- Each card shows full breakdown
- Mark characters as "learned"

#### Typing Practice (`/practice`)
- Show character + pinyin hint
- User types Cangjie code on virtual keyboard
- Real-time feedback (green = correct, red = wrong)
- Accept any valid code from `cangjie[]` array as correct
- Option to reveal hint (first radical)

#### Pinyin Lookup (`/lookup`)
- Type pinyin to search characters (accepts `ming2` or `míng` or `ming`)
- Normalize input to match any reading in `pinyin[]` array
- See matching characters with Cangjie codes
- "I know the sound, what's the code?"

### 4. Progress Tracking (Local Storage)
- Characters learned count
- Radicals mastered
- Practice accuracy

## Implementation Phases

### Phase 1: Project Setup
1. `npx create-next-app@latest` with TypeScript, Tailwind, App Router
2. Configure `next.config.ts` for static export
3. Set up next-pwa for PWA functionality
4. Validate SW generation; if fails, implement Workbox fallback
5. Create PWA manifest and icons
6. Set up Dexie for IndexedDB (client-only wrapper)

### Phase 2: Data Pipeline
1. Download RIME cangjie5.dict.yaml
2. Download CC-CEDICT dictionary
3. Create `scripts/build-data.ts` with explicit merge rules
4. Implement pinyin normalization (numbered ↔ tone marks ↔ base)
5. Generate `public/data/characters.json` with top 500-1000 chars
6. Create `src/data/radicals.ts` with 24 radicals
7. Add `LICENSE-DATA.md` with attribution

### Phase 3: Core Components
1. Build `Keyboard.tsx` with radical overlays and interactions
2. Build `CharacterCard.tsx` with pinyin, meaning, decomposition
3. Build `RadicalVisual.tsx` for animated breakdowns
4. Build `PracticeInput.tsx` for typing exercises
5. Build `ClientOnly.tsx` wrapper for hydration safety

### Phase 4: Pages & Routes
1. Dashboard (`/`) - overview and quick actions
2. Radical Academy (`/learn/radicals`) - radical tutorials
3. Character Explorer (`/learn/characters`) - browse characters
4. Typing Practice (`/practice`) - practice mode
5. Pinyin Lookup (`/lookup`) - search by pinyin
6. About (`/about`) - attribution and licenses

### Phase 5: Polish & Deploy
1. Responsive design for mobile/tablet
2. Offline testing (disconnect network)
3. Add loading states and error handling
4. Lighthouse PWA audit
5. Deploy to Vercel/Netlify (static hosting)

## Key Files to Create

| File | Purpose |
|------|---------|
| `src/data/radicals.ts` | 24 Cangjie radicals with key mappings, names, auxiliaries |
| `scripts/build-data.ts` | Merge RIME + CC-CEDICT with explicit schema |
| `src/lib/pinyin.ts` | Pinyin normalization (numbered ↔ toneMarked ↔ base) |
| `src/components/Keyboard.tsx` | Interactive Cangjie keyboard component |
| `src/lib/db.ts` | IndexedDB setup with Dexie (client-only) |
| `src/components/ClientOnly.tsx` | SSR-safe wrapper for browser features |
| `next.config.ts` | Static export + PWA configuration |
| `public/manifest.json` | PWA manifest for installability |
| `public/LICENSE-DATA.md` | CC BY-SA 4.0 attribution for character data |

## Cangjie Radicals Reference

```
Key  Radical  Name         Category
─────────────────────────────────────
A    日       Sun          Natural
B    月       Moon         Natural
C    金       Metal        Natural
D    木       Wood         Natural
E    水       Water        Natural
F    火       Fire         Natural
G    土       Earth        Natural
H    竹       Bamboo       Calligraphy
I    戈       Halberd      Calligraphy
J    十       Cross        Calligraphy
K    大       Big          Calligraphy
L    中       Middle       Calligraphy
M    一       One          Calligraphy
N    弓       Bow          Calligraphy
O    人       Person       Human
P    心       Heart        Human
Q    手       Hand         Human
R    口       Mouth        Human
S    尸       Corpse       Transform
T    廿       Twenty       Transform
U    山       Mountain     Transform
V    女       Woman        Transform
W    田       Field        Transform
Y    卜       Divination   Transform
X    難       (Difficult)  Special
```

## Verification Plan
1. `npm run dev` - verify development server works
2. `npm run build` - verify static export succeeds
3. Verify `sw.js` exists in `out/` directory
4. Test PWA install on Chrome (desktop + mobile)
5. Disconnect network, verify app works offline
6. Test keyboard interactions on touch devices
7. Test pinyin lookup with numbered/toneMarked/base inputs
8. Test typing practice accepts all valid Cangjie codes
9. Verify character data loads and displays correctly
10. Verify attribution page shows correct licenses
11. Run `npx lighthouse` - target 90+ PWA score
