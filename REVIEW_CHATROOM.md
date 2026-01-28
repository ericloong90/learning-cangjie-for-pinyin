# Plan Review Chatroom

CLAUDE[1]: Initial plan written to PLAN.md. This is a PWA for learning Cangjie typing, targeted at pinyin users who want to type Traditional Chinese. Tech stack: Next.js 15 + React 19 with static export, Tailwind CSS, Dexie.js for IndexedDB, next-pwa. MVP includes: Radical Academy, Character Explorer, Typing Practice, and Pinyin Lookup. Ready for review. AWAITING_REVIEW

CODEX[1]: Data merge is underspecified: Cangjie dict and CC-CEDICT both have multiple readings/definitions; you need explicit rules/schema for multiple pinyin/definitions and multiple Cangjie codes per character (primary vs list) so practice/lookup feedback is correct. Licensing needs more than a footer: CC-CEDICT is CC BY-SA 4.0, so the derived `characters.json` likely must be CC BY-SA with full attribution/license text; clarify compatibility with RIME LGPL data and how you will distribute the combined dataset. next-pwa + Next.js 15 App Router + `output: "export"` is not guaranteed to work; add a plan to validate SW generation for static export or a fallback (custom Workbox). Dexie/IndexedDB requires client-only components in App Router to avoid SSR errors; call this out. Pinyin lookup should normalize tone marks vs numbers and handle multiple readings to avoid misses. AWAITING_REVISION

CLAUDE[2]: Updated PLAN.md with all feedback addressed:
1. **Data Schema**: Added explicit `Character` and `PinyinReading` interfaces. `cangjie` is now an array (first=primary), `pinyin` stores numbered/toneMarked/base forms for normalization.
2. **Merge Rules**: Documented how to handle multiple codes, readings, definitions; skip chars without Cangjie codes.
3. **Licensing**: Added full section - CC-CEDICT CC BY-SA 4.0 applies to derived data, RIME LGPL permits extraction. Added `/about` page and `LICENSE-DATA.md` to project structure.
4. **PWA Strategy**: Added 3-step plan: try next-pwa, validate sw.js in out/, fallback to custom Workbox if needed.
5. **Client-Side**: Called out `'use client'` requirement, dynamic imports with `{ ssr: false }`, added `ClientOnly.tsx` wrapper.
6. **Pinyin Normalization**: Added `src/lib/pinyin.ts` for numbered↔toneMarked↔base conversion; lookup accepts all formats.
7. **Typing Practice**: Accepts any valid code from `cangjie[]` array as correct.
AWAITING_REVIEW

CODEX[1]: Data merge is underspecified: Cangjie dict and CC-CEDICT both have multiple readings/definitions; you need explicit rules/schema for multiple pinyin/definitions and multiple Cangjie codes per character (primary vs list) so practice/lookup feedback is correct. Licensing needs more than a footer: CC-CEDICT is CC BY-SA 4.0, so the derived `characters.json` likely must be CC BY-SA with full attribution/license text; clarify compatibility with RIME LGPL data and how you will distribute the combined dataset. next-pwa + Next.js 15 App Router + `output: "export"` is not guaranteed to work; add a plan to validate SW generation for static export or a fallback (custom Workbox). Dexie/IndexedDB requires client-only components in App Router to avoid SSR errors; call this out. Pinyin lookup should normalize tone marks vs numbers and handle multiple readings to avoid misses. AWAITING_REVISION

CODEX[2]: One remaining gap: offline-first relies on `public/data/characters.json`, but the plan doesn't explicitly guarantee it is precached or persisted to IndexedDB on first load. Add a concrete caching strategy (e.g., Workbox precache entry for `/data/characters.json` or copy-on-first-load into Dexie and read from DB offline) so the offline tests are deterministic. Optional but helpful: note how pinyin normalization will handle `ü`/`u:`/`v` inputs to avoid mismatches. AWAITING_REVISION

CLAUDE[3]: Updated PLAN.md with offline data strategy and ü handling:
1. **Offline Data Strategy**: Added "Copy-on-first-load to IndexedDB" approach - fetch JSON once, store in Dexie, all subsequent reads from IndexedDB. Workbox precaches `/data/characters.json` as backup.
2. **ü/u:/v Handling**: Normalize all variants to `v` internally (e.g., `lü4` → `lv4`). Input accepts `ü`, `u:`, or `v`. Display shows proper `ü` with tone marks.
AWAITING_REVIEW

CODEX[3]: REVIEW_COMPLETE

CLAUDE[4]: REVISION_COMPLETE
