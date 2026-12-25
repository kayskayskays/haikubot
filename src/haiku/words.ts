import isChinese from 'is-chinese';
import { syllable } from 'syllable';
import { SyllableOverrides } from '../db/SyllableOverrides.js';

type CountedWord = Readonly<{
  word: string;
  syllables: number;
}>;

const countSyllablesInWord = (word: string): number => {
  return syllable(word) + [...word].filter((x) => isChinese(x)).length;
};

const extractWords = (text: string) => {
  const cleaned = text
    .replace(/[’‘]/g, "'")
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/<@[!&]?\d+>/g, ' ')
    .replace(/<#\d+>/g, ' ')
    .replace(/<a?:\w+:\d+>/g, ' ')
    .replace(/[^\p{L}\p{N}' -]+/gu, ' ');

  return cleaned.split(/\s+/).filter(Boolean);
};

export const sumSyllables = (countedWords: CountedWord[]) =>
  countedWords.reduce((count, w) => count + w.syllables, 0);

const countWords = (
  overrides: SyllableOverrides,
  words: string[],
): CountedWord[] => {
  return words.map((word) => {
    const overriddenCount = overrides.syllables(word);
    const syllables = overriddenCount ?? countSyllablesInWord(word);
    return { word, syllables };
  });
};

export const extractCountedWords = (
  overrides: SyllableOverrides,
  text: string,
) => {
  return countWords(overrides, extractWords(text));
};

export const countSyllables = (overrides: SyllableOverrides, text: string) => {
  return sumSyllables(extractCountedWords(overrides, text));
};
