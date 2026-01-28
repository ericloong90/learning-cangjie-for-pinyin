"use client";

import { useState, useEffect, useMemo } from "react";
import type { Character } from "@/types";

interface CharacterData {
  license: string;
  sources: string[];
  generatedAt: string;
  count: number;
  characters: Character[];
}

export function useCharacters() {
  const [data, setData] = useState<CharacterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetch("/data/characters.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load character data");
        return res.json();
      })
      .then((json: CharacterData) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        setError(err);
        setLoading(false);
      });
  }, []);

  return { data, loading, error };
}

export function useCharacterSearch(
  characters: Character[],
  query: string,
  searchType: "pinyin" | "char" | "all" = "all"
) {
  return useMemo(() => {
    if (!query.trim()) return characters;

    const normalizedQuery = query.toLowerCase().trim();

    return characters.filter((char) => {
      if (searchType === "char" || searchType === "all") {
        if (char.char === query) return true;
      }

      if (searchType === "pinyin" || searchType === "all") {
        // Match against all pinyin readings
        for (const reading of char.pinyin) {
          if (
            reading.numbered.toLowerCase().startsWith(normalizedQuery) ||
            reading.toneMarked.toLowerCase().startsWith(normalizedQuery) ||
            reading.base.toLowerCase().startsWith(normalizedQuery)
          ) {
            return true;
          }
        }
      }

      return false;
    });
  }, [characters, query, searchType]);
}

export function useCharacterByPinyinInitial(
  characters: Character[],
  initial: string | null
) {
  return useMemo(() => {
    if (!initial) return characters;

    const normalizedInitial = initial.toLowerCase();

    return characters.filter((char) =>
      char.pinyin.some((reading) =>
        reading.base.toLowerCase().startsWith(normalizedInitial)
      )
    );
  }, [characters, initial]);
}
