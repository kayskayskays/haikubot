import { SyllableOverrides } from '../db/SyllableOverrides.js';
import { extractCountedWords, sumSyllables } from './words.js';

export type Haiku = Readonly<{
  firstLine: readonly string[];
  secondLine: readonly string[];
  thirdLine: readonly string[];
}>;

type HaikuLine = keyof Haiku;

type Boundary = Readonly<{
  key: HaikuLine;
  start: number;
  end: number;
}>;

const HAIKU_BOUNDARIES: Boundary[] = [
  { key: 'firstLine', start: 0, end: 5 },
  { key: 'secondLine', start: 5, end: 12 },
  { key: 'thirdLine', start: 12, end: 17 },
];

export const parseHaiku = (overrides: SyllableOverrides, text: string) => {
  const countedWords = extractCountedWords(overrides, text);
  const totalSyllables = sumSyllables(countedWords);

  if (totalSyllables !== 17) {
    return null;
  }

  type HaikuAccumulator = Readonly<{
    haiku: Haiku;
    syllables: number;
  }>;

  const result = countedWords.reduce<HaikuAccumulator | null>(
    (acc, countedWord) => {
      if (acc === null) {
        return null;
      }

      const currentCount = acc.syllables;
      const currentHaiku = acc.haiku;

      // If the syllable count for the word is unknown, don't try to create a haiku.
      if (countedWord.syllables === 0) {
        return null;
      }

      const updatedCount = currentCount + countedWord.syllables;

      const key = HAIKU_BOUNDARIES.find(
        ({ start, end }) => start <= currentCount && updatedCount <= end,
      )?.key;

      if (!key) {
        return null;
      }

      const updatedHaiku = {
        ...currentHaiku,
        [key]: [...currentHaiku[key], countedWord.word],
      };

      return { haiku: updatedHaiku, syllables: updatedCount };
    },
    {
      haiku: { firstLine: [], secondLine: [], thirdLine: [] },
      syllables: 0,
    },
  );

  return result?.haiku ?? null;
};
