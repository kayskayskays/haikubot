import isChinese from 'is-chinese';
import { syllable } from 'syllable';
import { EmbedBuilder, Message } from 'discord.js';
import { SyllableOverrides } from '../db/SyllableOverrides.js';

type Haiku = Readonly<{
  firstLine: string[];
  secondLine: string[];
  thirdLine: string[];
}>;

type WordWithSyllables = Readonly<{
  word: string;
  syllables: number;
}>;

export const countSyllables = (overrides: SyllableOverrides, text: string) => {
  return countWrappedWordsSyllables(cleanAndWrapWords(overrides, text));
};

export const countWrappedWordsSyllables = (
  wordsWithSyllables: WordWithSyllables[],
) => {
  return wordsWithSyllables.reduce((count, w) => count + w.syllables, 0);
};

export const cleanAndWrapWords = (
  overrides: SyllableOverrides,
  text: string,
) => {
  return wrapWordsWithSyllableCount(overrides, cleanText(text));
};

const cleanText = (text: string) => {
  const cleaned = text
    .replace(/[’‘]/g, "'")
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/<@!?\d+>/g, ' ')
    .replace(/<#\d+>/g, ' ')
    .replace(/<a?:\w+:\d+>/g, ' ')
    .replace(/[^\p{L}\p{N}' -]+/gu, ' ')
    .replace('-_', '');

  return cleaned
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);
};

const countSyllablesInWord = (word: string): number => {
  return syllable(word) + [...word].filter((x) => isChinese(x)).length;
};

const wrapWordsWithSyllableCount = (
  overrides: SyllableOverrides,
  words: string[],
): WordWithSyllables[] => {
  return words.map((word) => {
    const overriddenCount = overrides.syllables(word);
    const syllables = overriddenCount
      ? overriddenCount
      : countSyllablesInWord(word);
    return { word, syllables };
  });
};

type HaikuLine = keyof Haiku;

type Boundary = Readonly<{
  key: HaikuLine;
  left: number;
  right: number;
}>;

const HAIKU_BOUNDARIES: Boundary[] = [
  { key: 'firstLine', left: 0, right: 5 },
  { key: 'secondLine', left: 5, right: 12 },
  { key: 'thirdLine', left: 12, right: 17 },
];

export const parseHaiku = (overrides: SyllableOverrides, text: string) => {
  const wordsWithSyllables = cleanAndWrapWords(overrides, text);
  const count = countWrappedWordsSyllables(wordsWithSyllables);

  if (count !== 17) {
    return null;
  }

  type HaikuWithRunningCount = Readonly<{
    haiku: Haiku;
    count: number;
  }>;

  const result = wordsWithSyllables.reduce<HaikuWithRunningCount | null>(
    (h, w) => {
      if (h === null) {
        return null;
      }

      const currentCount = h.count;
      const currentHaiku = h.haiku;

      // If the syllable count for the word is unknown, just return null.
      if (w.syllables === 0) {
        return null;
      }

      const updatedCount = currentCount + w.syllables;

      const key = HAIKU_BOUNDARIES.find(
        ({ left, right }) => left <= currentCount && updatedCount <= right,
      )?.key;

      if (!key) {
        return null;
      }

      const updatedHaiku = {
        ...currentHaiku,
        [key]: [...currentHaiku[key], w.word],
      };

      return { haiku: updatedHaiku, count: updatedCount };
    },
    {
      haiku: { firstLine: [], secondLine: [], thirdLine: [] },
      count: 0,
    },
  );

  return result?.haiku ?? null;
};

export const formatHaiku = (msg: Message, emoji: string, haiku: Haiku) =>
  new EmbedBuilder()
    .setAuthor({
      name: msg.author.displayName,
      iconURL: msg.author.displayAvatarURL(),
    })
    .setTitle(`${emoji} Haiku Detected ${emoji}`)
    .setURL(msg.url)
    .setDescription(
      [
        haiku.firstLine.join(' '),
        haiku.secondLine.join(' '),
        haiku.thirdLine.join(' '),
      ].join('\n'),
    )
    .setTimestamp(msg.createdAt);
