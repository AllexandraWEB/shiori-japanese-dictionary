export interface FuriganaSegment {
  text: string;
  reading?: string;
}

export interface WordSense {
  definitions: string[];
  partsOfSpeech: string[];
  tags: string[];
  restrictions: string[];
  notes: string[];
}

export interface KanjiSummary {
  character: string;
  meanings: string[];
  kunReadings: string[];
  onReadings: string[];
  strokeCount?: number;
  jlptLevel?: number;
  grade?: number;
  nameReadings?: string[];
  frequencyRank?: number;
}

export type AudioSource =
  | { provider: string; url: string; type: "recording" }
  | { provider: string; type: "tts" };

export interface PitchAccent {
  reading: string;
  downstep: number;
  source: string;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  reading: string;
  furigana: FuriganaSegment[];
  forms: { word: string; reading: string }[];
  alternativeSpellings: string[];
  alternativeReadings: string[];
  isCommon: boolean | null;
  jlptLevels: number[];
  frequencyRank: number | null;
  senses: WordSense[];
  kanji: KanjiSummary[];
  audioSources: AudioSource[];
  pitchAccents: PitchAccent[];
  category: "words" | "phrases";
  source: string;
  sourceUrl: string;
  datasets: string[];
}

export interface ExampleSentence {
  id: number;
  japanese: string;
  english: string;
  furigana?: FuriganaSegment[];
  source: string;
  furiganaEditor?: string;
  matches?: { start: number; end: number }[];
  japaneseCredit: SentenceCredit;
  englishCredit: SentenceCredit;
}

interface SentenceCredit {
  id: number;
  owner: string | null;
  license: string;
}
