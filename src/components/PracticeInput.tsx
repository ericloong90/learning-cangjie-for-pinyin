/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect, useCallback } from "react";
import type { Character } from "@/types";
import { cangjieCodeToChars } from "@/data/radicals";
import Keyboard from "./Keyboard";

interface PracticeInputProps {
  character: Character;
  onResult: (correct: boolean) => void;
  onSkip?: () => void;
  showHint?: boolean;
}

export default function PracticeInput({
  character,
  onResult,
  onSkip,
  showHint: initialShowHint = false,
}: PracticeInputProps) {
  const [input, setInput] = useState("");
  const [showHint, setShowHint] = useState(initialShowHint);
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [shake, setShake] = useState(false);

  const primaryCode = character.cangjie[0];
  const allCodes = character.cangjie;

  // Reset when character changes - intentional sync of state with prop
  useEffect(() => {
    setInput("");
    setResult(null);
    setShowHint(initialShowHint);
    setShake(false);
  }, [character, initialShowHint]);

  const handleKeyPress = useCallback(
    (key: string) => {
      if (result) return;

      if (key === "BACKSPACE") {
        setInput((prev) => prev.slice(0, -1));
        return;
      }

      if (key === "CLEAR") {
        setInput("");
        return;
      }

      if (key === "ENTER") {
        // Check if input matches any valid code
        const isCorrect = allCodes.some(
          (code) => code.toLowerCase() === input.toLowerCase()
        );

        setResult(isCorrect ? "correct" : "wrong");

        if (!isCorrect) {
          setShake(true);
          setTimeout(() => setShake(false), 500);
        }

        // Delay before calling onResult to show feedback
        setTimeout(() => {
          onResult(isCorrect);
        }, 1000);
        return;
      }

      // Add the key to input (max 5 characters for Cangjie)
      if (input.length < 5) {
        setInput((prev) => prev + key.toLowerCase());
      }
    },
    [input, result, allCodes, onResult]
  );

  // Handle physical keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (result) return;

      // Ignore if in an input field
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        handleKeyPress("BACKSPACE");
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleKeyPress("CLEAR");
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleKeyPress("ENTER");
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key.toUpperCase());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyPress, result]);

  // Get partial hint (first radical)
  const hintChar = showHint ? cangjieCodeToChars(primaryCode[0]) : "";

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Character to type */}
      <div className="text-center">
        <div className="text-7xl font-serif mb-2">{character.char}</div>
        <div className="text-xl text-blue-400">
          {character.pinyin[0]?.toneMarked}
        </div>
        <div className="text-sm text-slate-400 mt-1">
          {character.definitions[0]}
        </div>
      </div>

      {/* Input display */}
      <div
        className={`
          flex items-center justify-center gap-2 p-4 min-w-48 rounded-xl
          border-2 transition-all duration-200
          ${result === "correct" ? "bg-green-900/50 border-green-500" : ""}
          ${result === "wrong" ? "bg-red-900/50 border-red-500" : ""}
          ${!result ? "bg-slate-800 border-slate-600" : ""}
          ${shake ? "animate-shake" : ""}
        `}
      >
        {input ? (
          <>
            <span className="text-2xl font-mono uppercase text-green-400">
              {input}
            </span>
            <span className="text-2xl text-yellow-400">
              {cangjieCodeToChars(input)}
            </span>
          </>
        ) : (
          <span className="text-slate-500">Type Cangjie code...</span>
        )}
      </div>

      {/* Result message */}
      {result && (
        <div
          className={`text-lg font-medium ${
            result === "correct" ? "text-green-400" : "text-red-400"
          }`}
        >
          {result === "correct" ? (
            "Correct!"
          ) : (
            <>
              Wrong! The answer is{" "}
              <span className="font-mono uppercase">{primaryCode}</span> (
              {cangjieCodeToChars(primaryCode)})
            </>
          )}
        </div>
      )}

      {/* Hint */}
      {!result && (
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowHint(true)}
            disabled={showHint}
            className="text-sm text-blue-400 hover:text-blue-300 disabled:text-slate-500 transition-colors"
          >
            {showHint ? `Hint: starts with ${hintChar} (${primaryCode[0].toUpperCase()})` : "Show hint"}
          </button>
          {onSkip && (
            <button
              onClick={onSkip}
              className="text-sm text-slate-400 hover:text-slate-300 transition-colors"
            >
              Skip
            </button>
          )}
        </div>
      )}

      {/* Virtual keyboard */}
      <Keyboard
        onKeyPress={handleKeyPress}
        pressedKeys={input.toUpperCase().split("")}
        disabled={!!result}
      />
    </div>
  );
}
