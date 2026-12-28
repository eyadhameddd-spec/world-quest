export type Locale = "en" | "ar";
export type Text = { en: string; ar: string };

export const CONTINENTS = ["africa", "asia", "europe", "north-america", "south-america", "oceania", "antarctica"] as const;
export type ContinentId = (typeof CONTINENTS)[number];

export const MODES = ["flags", "capitals", "shapes", "trivia", "rush"] as const;
export type Mode = (typeof MODES)[number];

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface Country {
  id: string;
  iso2: string;
  iso3: string;
  num: string;
  name: Text;
  capital: Text;
  altCapitals: string[];
  note: Text | null;
  continent: ContinentId;
  region: Text;
  currencies: (Text & { code: string })[];
  languages: (Text & { code: string })[];
  lat: number;
  lng: number;
  area: number;
  landlocked: boolean;
  neighbours: string[];
  landmarks: Text[];
  difficulty: Difficulty;
  capitalQuiz: boolean;
}

export interface SessionConfig {
  mode: Mode;
  difficulty: Difficulty;
  continent: ContinentId | null;
}

export interface Question {
  id: string;
  kind: "flag" | "capital" | "shape" | "trivia";
  prompt: Text;
  countryId: string | null;
  options: { id: string; label: Text }[];
  answerId: string;
}

export interface Answer {
  questionId: string;
  choice: string | null;
  ms: number;
}
