/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCharacters } from "@/lib/hooks/useCharacters";
import { useProgress } from "@/lib/hooks/useProgress";
import PracticeInput from "@/components/PracticeInput";
import type { Character } from "@/types";

type PracticeMode = "random" | "sequential" | "review";

function PracticeContent() {
  const searchParams = useSearchParams();
  const specificChar = searchParams.get("char");

  const { data, loading, error } = useCharacters();
  const { recordAttempt, allProgress } = useProgress();

  const [mode, setMode] = useState<PracticeMode>("random");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });
  const [practiceChars, setPracticeChars] = useState<Character[]>([]);

  const characters = useMemo(() => data?.characters ?? [], [data]);

  // Initialize practice characters based on mode - intentional sync with props
  useEffect(() => {
    if (characters.length === 0) return;

    if (specificChar) {
      const found = characters.find((c) => c.char === specificChar);
      if (found) {
        setPracticeChars([found]);
        setCurrentIndex(0);
        return;
      }
    }

    let chars: Character[];
    switch (mode) {
      case "random":
        chars = [...characters].sort(() => Math.random() - 0.5).slice(0, 20);
        break;
      case "sequential":
        chars = characters.slice(0, 50);
        break;
      case "review": {
        const needsReview = new Set(
          allProgress
            .filter(
              (p) =>
                p.type === "character" &&
                p.attempts > 0 &&
                p.correct / p.attempts < 0.8
            )
            .map((p) => p.charOrKey)
        );
        chars = characters.filter((c) => needsReview.has(c.char)).slice(0, 20);
        if (chars.length === 0) {
          chars = [...characters].sort(() => Math.random() - 0.5).slice(0, 20);
        }
        break;
      }
      default:
        chars = characters.slice(0, 20);
    }

    setPracticeChars(chars);
    setCurrentIndex(0);
    setSessionStats({ correct: 0, total: 0 });
  }, [characters, mode, specificChar, allProgress]);

  const currentChar = practiceChars[currentIndex];

  const handleResult = useCallback(
    async (correct: boolean) => {
      if (!currentChar) return;

      await recordAttempt(currentChar.char, "character", correct);
      setSessionStats((s) => ({
        correct: s.correct + (correct ? 1 : 0),
        total: s.total + 1,
      }));

      // Move to next after delay
      setTimeout(() => {
        if (currentIndex < practiceChars.length - 1) {
          setCurrentIndex((i) => i + 1);
        }
      }, 500);
    },
    [currentChar, recordAttempt, currentIndex, practiceChars.length]
  );

  const handleSkip = useCallback(() => {
    if (currentIndex < practiceChars.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, practiceChars.length]);

  const resetSession = () => {
    setCurrentIndex(0);
    setSessionStats({ correct: 0, total: 0 });
    // Re-shuffle for random mode
    if (mode === "random") {
      setPracticeChars([...characters].sort(() => Math.random() - 0.5).slice(0, 20));
    }
  };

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

  const isComplete = currentIndex >= practiceChars.length - 1 && sessionStats.total > 0;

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
          <h1 className="text-2xl font-bold mt-2">Typing Practice</h1>
        </header>

        {/* Mode Selection (if not practicing a specific character) */}
        {!specificChar && (
          <div className="flex gap-2 mb-6 justify-center">
            {(["random", "sequential", "review"] as PracticeMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                  mode === m ? "bg-blue-600" : "bg-slate-700 hover:bg-slate-600"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        )}

        {/* Progress */}
        <div className="bg-slate-800 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400">Progress</span>
            <span>
              {currentIndex + 1} / {practiceChars.length}
            </span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{
                width: `${((currentIndex + 1) / practiceChars.length) * 100}%`,
              }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm text-slate-400">
            <span>
              Accuracy:{" "}
              {sessionStats.total > 0
                ? Math.round((sessionStats.correct / sessionStats.total) * 100)
                : 0}
              %
            </span>
            <span>
              {sessionStats.correct}/{sessionStats.total} correct
            </span>
          </div>
        </div>

        {/* Practice Area */}
        {currentChar && !isComplete ? (
          <PracticeInput
            key={currentChar.char}
            character={currentChar}
            onResult={handleResult}
            onSkip={handleSkip}
          />
        ) : isComplete ? (
          <div className="text-center py-12 bg-slate-800 rounded-xl">
            <div className="text-6xl mb-4">
              {sessionStats.correct / sessionStats.total >= 0.8
                ? "🎉"
                : sessionStats.correct / sessionStats.total >= 0.5
                  ? "👍"
                  : "💪"}
            </div>
            <h2 className="text-2xl font-bold mb-2">Session Complete!</h2>
            <p className="text-xl mb-6">
              Score: {sessionStats.correct}/{sessionStats.total} (
              {Math.round((sessionStats.correct / sessionStats.total) * 100)}%)
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={resetSession}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
              >
                Practice Again
              </button>
              <Link
                href="/"
                className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400">
            No characters to practice
          </div>
        )}
      </div>
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-xl text-slate-400">Loading...</div>
        </div>
      }
    >
      <PracticeContent />
    </Suspense>
  );
}
