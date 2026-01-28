"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useCharacters, useCharacterByPinyinInitial } from "@/lib/hooks/useCharacters";
import { useProgress } from "@/lib/hooks/useProgress";
import CharacterCard, { CharacterCardCompact } from "@/components/CharacterCard";
import type { Character } from "@/types";

const PINYIN_INITIALS = [
  "a", "b", "c", "d", "e", "f", "g", "h", "j", "k", "l", "m",
  "n", "o", "p", "q", "r", "s", "t", "w", "x", "y", "z",
];

function InitialFilter({
  selected,
  onChange,
}: {
  selected: string | null;
  onChange: (initial: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 justify-center">
      <button
        onClick={() => onChange(null)}
        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
          selected === null
            ? "bg-blue-600"
            : "bg-slate-700 hover:bg-slate-600"
        }`}
      >
        All
      </button>
      {PINYIN_INITIALS.map((initial) => (
        <button
          key={initial}
          onClick={() => onChange(initial)}
          className={`w-8 h-8 rounded-lg text-sm font-medium uppercase transition-colors ${
            selected === initial
              ? "bg-blue-600"
              : "bg-slate-700 hover:bg-slate-600"
          }`}
        >
          {initial}
        </button>
      ))}
    </div>
  );
}

function CharacterDetailModal({
  character,
  onClose,
  onMarkLearned,
  isLearned,
}: {
  character: Character;
  onClose: () => void;
  onMarkLearned: () => void;
  isLearned: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-end mb-2">
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        <CharacterCard character={character} size="lg" />

        {/* All readings */}
        {character.pinyin.length > 1 && (
          <div className="mt-4 p-3 bg-slate-700 rounded-lg">
            <div className="text-sm text-slate-400 mb-2">All Readings:</div>
            <div className="flex flex-wrap gap-2">
              {character.pinyin.map((p, i) => (
                <span key={i} className="text-blue-400">
                  {p.toneMarked}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* All definitions */}
        {character.definitions.length > 1 && (
          <div className="mt-4 p-3 bg-slate-700 rounded-lg">
            <div className="text-sm text-slate-400 mb-2">Definitions:</div>
            <ul className="text-sm text-slate-300 space-y-1">
              {character.definitions.map((def, i) => (
                <li key={i}>• {def}</li>
              ))}
            </ul>
          </div>
        )}

        {/* All Cangjie codes */}
        {character.cangjie.length > 1 && (
          <div className="mt-4 p-3 bg-slate-700 rounded-lg">
            <div className="text-sm text-slate-400 mb-2">Alternative Codes:</div>
            <div className="flex flex-wrap gap-2">
              {character.cangjie.map((code, i) => (
                <span key={i} className="font-mono text-green-400 uppercase">
                  {code}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            onClick={onMarkLearned}
            disabled={isLearned}
            className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
              isLearned
                ? "bg-green-700 text-green-200"
                : "bg-blue-600 hover:bg-blue-500"
            }`}
          >
            {isLearned ? "✓ Learned" : "Mark as Learned"}
          </button>
          <Link
            href={`/practice?char=${character.char}`}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg transition-colors text-center"
          >
            Practice
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CharactersPage() {
  const { data, loading, error } = useCharacters();
  const { allProgress, markLearned } = useProgress();
  const [initialFilter, setInitialFilter] = useState<string | null>(null);
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [page, setPage] = useState(0);
  const pageSize = 50;

  const learnedChars = useMemo(
    () =>
      new Set(
        allProgress
          .filter((p) => p.type === "character" && p.learned)
          .map((p) => p.charOrKey)
      ),
    [allProgress]
  );

  const characters = data?.characters ?? [];
  const filtered = useCharacterByPinyinInitial(characters, initialFilter);

  const paginatedChars = useMemo(() => {
    const start = page * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const totalPages = Math.ceil(filtered.length / pageSize);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-slate-400">Loading characters...</div>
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
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-6">
          <Link
            href="/"
            className="text-slate-400 hover:text-white text-sm transition-colors"
          >
            ← Back to Home
          </Link>
          <h1 className="text-2xl font-bold mt-2">Character Explorer</h1>
          <p className="text-slate-400">
            Browse {characters.length} characters by pinyin
          </p>
        </header>

        {/* Stats */}
        <div className="bg-slate-800 rounded-lg p-4 mb-6 flex justify-between items-center">
          <span className="text-slate-400">Learned</span>
          <span className="text-xl font-bold">
            {learnedChars.size}
            <span className="text-slate-500 text-base">/{characters.length}</span>
          </span>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <InitialFilter selected={initialFilter} onChange={(i) => {
            setInitialFilter(i);
            setPage(0);
          }} />
        </div>

        {/* Results count */}
        <div className="text-sm text-slate-400 mb-4">
          Showing {paginatedChars.length} of {filtered.length} characters
          {initialFilter && ` starting with "${initialFilter}"`}
        </div>

        {/* Character Grid */}
        <div className="grid gap-2">
          {paginatedChars.map((char) => (
            <CharacterCardCompact
              key={char.char}
              character={char}
              onClick={() => setSelectedChar(char)}
            />
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-slate-400">
              Page {page + 1} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}

        {/* Character Detail Modal */}
        {selectedChar && (
          <CharacterDetailModal
            character={selectedChar}
            onClose={() => setSelectedChar(null)}
            onMarkLearned={() => markLearned(selectedChar.char, "character")}
            isLearned={learnedChars.has(selectedChar.char)}
          />
        )}
      </div>
    </div>
  );
}
