export interface SyllableOverrides {
  syllables(word: string): number | null;

  overrideSyllables(word: string, syllables: number): void;

  removeOverride(word: string): void;

  listOverrides(): { word: string; syllables: number }[];
}
