"use client";

import { useState } from "react";
import Link from "next/link";
import { RADICALS, RADICAL_CATEGORIES } from "@/data/radicals";
import { RadicalDisplay } from "@/components/RadicalVisual";
import Keyboard from "@/components/Keyboard";
import { useProgress } from "@/lib/hooks/useProgress";
import type { Radical, RadicalCategory } from "@/types";

type ViewMode = "grid" | "keyboard" | "quiz";

function CategoryFilter({
  selected,
  onChange,
}: {
  selected: RadicalCategory | null;
  onChange: (category: RadicalCategory | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      <button
        onClick={() => onChange(null)}
        className={`px-3 py-1 rounded-full text-sm transition-colors ${
          selected === null
            ? "bg-white text-slate-900"
            : "bg-slate-700 hover:bg-slate-600"
        }`}
      >
        All
      </button>
      {(Object.entries(RADICAL_CATEGORIES) as [RadicalCategory, { name: string; color: string }][]).map(
        ([key, { name, color }]) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              selected === key
                ? `${
                    color === "blue"
                      ? "bg-blue-500"
                      : color === "green"
                        ? "bg-green-500"
                        : color === "red"
                          ? "bg-red-500"
                          : "bg-purple-500"
                  } text-white`
                : "bg-slate-700 hover:bg-slate-600"
            }`}
          >
            {name}
          </button>
        )
      )}
    </div>
  );
}

function RadicalGrid({
  radicals,
  onSelect,
  learnedKeys,
}: {
  radicals: Radical[];
  onSelect: (radical: Radical) => void;
  learnedKeys: Set<string>;
}) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
      {radicals.map((radical) => {
        const isLearned = learnedKeys.has(radical.key);
        const categoryColor =
          radical.category === "natural"
            ? "bg-blue-600 hover:bg-blue-500"
            : radical.category === "calligraphy"
              ? "bg-green-600 hover:bg-green-500"
              : radical.category === "human"
                ? "bg-red-600 hover:bg-red-500"
                : "bg-purple-600 hover:bg-purple-500";

        return (
          <button
            key={radical.key}
            onClick={() => onSelect(radical)}
            className={`
              flex flex-col items-center p-3 rounded-xl transition-all
              ${categoryColor}
              ${isLearned ? "ring-2 ring-yellow-400" : ""}
            `}
          >
            <span className="text-2xl">{radical.char}</span>
            <span className="text-xs mt-1 opacity-70">{radical.key}</span>
            {isLearned && <span className="text-xs mt-1">✓</span>}
          </button>
        );
      })}
    </div>
  );
}

function RadicalDetail({
  radical,
  onClose,
  onMarkLearned,
  isLearned,
}: {
  radical: Radical;
  onClose: () => void;
  onMarkLearned: () => void;
  isLearned: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold">{radical.name}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="flex justify-center mb-6">
          <RadicalDisplay radical={radical} size="lg" />
        </div>

        <div className="space-y-3 text-slate-300">
          <div>
            <span className="text-slate-500">Chinese Name:</span>{" "}
            {radical.chineseName}
          </div>
          <div>
            <span className="text-slate-500">Keyboard Key:</span>{" "}
            <span className="font-mono bg-slate-700 px-2 py-1 rounded">
              {radical.key}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Category:</span>{" "}
            {RADICAL_CATEGORIES[radical.category].name}
          </div>
          {radical.mnemonic && (
            <div>
              <span className="text-slate-500">Mnemonic:</span>{" "}
              {radical.mnemonic}
            </div>
          )}
          {radical.auxiliaries && radical.auxiliaries.length > 0 && (
            <div>
              <span className="text-slate-500">Related Forms:</span>{" "}
              {radical.auxiliaries.join(" ")}
            </div>
          )}
        </div>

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
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function QuizMode({
  radicals,
  onComplete,
}: {
  radicals: Radical[];
  onComplete: (correct: number, total: number) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [lastResult, setLastResult] = useState<"correct" | "wrong" | null>(null);

  const shuffled = useState(() =>
    [...radicals].sort(() => Math.random() - 0.5).slice(0, 10)
  )[0];

  const current = shuffled[currentIndex];

  const handleKeyPress = (key: string) => {
    if (lastResult) return;

    const isCorrect = key === current.key;
    setLastResult(isCorrect ? "correct" : "wrong");

    if (isCorrect) {
      setScore((s) => s + 1);
    }

    setTimeout(() => {
      if (currentIndex < shuffled.length - 1) {
        setCurrentIndex((i) => i + 1);
        setLastResult(null);
      } else {
        setShowResult(true);
        onComplete(score + (isCorrect ? 1 : 0), shuffled.length);
      }
    }, 1000);
  };

  if (showResult) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">
          {score >= shuffled.length * 0.8 ? "🎉" : score >= shuffled.length * 0.5 ? "👍" : "💪"}
        </div>
        <h3 className="text-2xl font-bold mb-2">Quiz Complete!</h3>
        <p className="text-xl">
          Score: {score}/{shuffled.length}
        </p>
        <button
          onClick={() => {
            setCurrentIndex(0);
            setScore(0);
            setShowResult(false);
            setLastResult(null);
          }}
          className="mt-6 px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-sm text-slate-400">
        Question {currentIndex + 1} of {shuffled.length}
      </div>

      <div className="text-center">
        <div className="text-8xl mb-4">{current.char}</div>
        <div className="text-xl text-slate-400">{current.name}</div>
      </div>

      {lastResult && (
        <div
          className={`text-lg font-medium ${
            lastResult === "correct" ? "text-green-400" : "text-red-400"
          }`}
        >
          {lastResult === "correct"
            ? "Correct!"
            : `Wrong! It's ${current.key}`}
        </div>
      )}

      <Keyboard
        onKeyPress={handleKeyPress}
        highlightedKeys={lastResult === "wrong" ? [current.key] : []}
        disabled={!!lastResult}
        showRadicals={false}
      />
    </div>
  );
}

export default function RadicalsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [categoryFilter, setCategoryFilter] = useState<RadicalCategory | null>(null);
  const [selectedRadical, setSelectedRadical] = useState<Radical | null>(null);
  const { allProgress, markLearned } = useProgress();

  const learnedKeys = new Set(
    allProgress
      .filter((p) => p.type === "radical" && p.learned)
      .map((p) => p.charOrKey)
  );

  const filteredRadicals = categoryFilter
    ? RADICALS.filter((r) => r.category === categoryFilter)
    : RADICALS;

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
          <h1 className="text-2xl font-bold mt-2">Radical Academy</h1>
          <p className="text-slate-400">
            Learn the 24 building blocks of Cangjie
          </p>
        </header>

        {/* View Mode Toggle */}
        <div className="flex gap-2 mb-6 justify-center">
          {(["grid", "keyboard", "quiz"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                viewMode === mode
                  ? "bg-blue-600"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Category Filter (for grid view) */}
        {viewMode === "grid" && (
          <div className="mb-6">
            <CategoryFilter
              selected={categoryFilter}
              onChange={setCategoryFilter}
            />
          </div>
        )}

        {/* Content */}
        {viewMode === "grid" && (
          <RadicalGrid
            radicals={filteredRadicals}
            onSelect={setSelectedRadical}
            learnedKeys={learnedKeys}
          />
        )}

        {viewMode === "keyboard" && (
          <div className="flex flex-col items-center">
            <p className="text-slate-400 mb-4">
              Click any key to see its radical
            </p>
            <Keyboard
              onKeyPress={(key) => {
                const radical = RADICALS.find((r) => r.key === key);
                if (radical) setSelectedRadical(radical);
              }}
            />
          </div>
        )}

        {viewMode === "quiz" && (
          <QuizMode
            radicals={RADICALS}
            onComplete={(correct, total) => {
              console.log(`Quiz completed: ${correct}/${total}`);
            }}
          />
        )}

        {/* Radical Detail Modal */}
        {selectedRadical && (
          <RadicalDetail
            radical={selectedRadical}
            onClose={() => setSelectedRadical(null)}
            onMarkLearned={() => markLearned(selectedRadical.key, "radical")}
            isLearned={learnedKeys.has(selectedRadical.key)}
          />
        )}
      </div>
    </div>
  );
}
