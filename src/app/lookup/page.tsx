"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useCharacters, useCharacterSearch } from "@/lib/hooks/useCharacters";
import CharacterCard, { CharacterCardCompact } from "@/components/CharacterCard";
import type { Character } from "@/types";

export default function LookupPage() {
  const { data, loading, error } = useCharacters();
  const [query, setQuery] = useState("");
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);

  const characters = useMemo(() => data?.characters ?? [], [data]);
  const results = useCharacterSearch(characters, query, "all");

  // Limit results for performance
  const displayResults = useMemo(() => results.slice(0, 50), [results]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-slate-400">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-400">Failed to load characters</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-6">
          <Link
            href="/"
            className="text-slate-400 hover:text-white text-sm transition-colors"
          >
            ← Back to Home
          </Link>
          <h1 className="text-2xl font-bold mt-2">Pinyin Lookup</h1>
          <p className="text-slate-400">
            Find Cangjie codes by pinyin or character
          </p>
        </header>

        {/* Search Input */}
        <div className="mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type pinyin (e.g., ming) or character (e.g., 明)"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-lg focus:border-blue-500 focus:outline-none transition-colors"
            autoFocus
          />
          <p className="text-sm text-slate-500 mt-2">
            Supports: numbered tones (ming2), tone marks (míng), or base pinyin
            (ming)
          </p>
        </div>

        {/* Results */}
        {query ? (
          <div>
            <div className="text-sm text-slate-400 mb-4">
              {displayResults.length === 0
                ? "No results found"
                : `Found ${results.length} character${results.length !== 1 ? "s" : ""}${results.length > 50 ? " (showing first 50)" : ""}`}
            </div>

            <div className="grid gap-2">
              {displayResults.map((char) => (
                <CharacterCardCompact
                  key={char.char}
                  character={char}
                  onClick={() => setSelectedChar(char)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-800 rounded-xl">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-slate-400">
              Start typing to search for characters
            </p>
            <div className="mt-6 text-sm text-slate-500">
              <p className="mb-2">Examples:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {["ming", "zhong", "guo", "ren", "wo"].map((example) => (
                  <button
                    key={example}
                    onClick={() => setQuery(example)}
                    className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded-full transition-colors"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Character Detail Modal */}
        {selectedChar && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full">
              <div className="flex justify-end mb-2">
                <button
                  onClick={() => setSelectedChar(null)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <CharacterCard character={selectedChar} size="lg" />

              <div className="mt-6 flex gap-3">
                <Link
                  href={`/practice?char=${selectedChar.char}`}
                  className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-center transition-colors"
                >
                  Practice This Character
                </Link>
                <button
                  onClick={() => setSelectedChar(null)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
