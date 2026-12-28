import { COUNTRIES, countriesIn } from "@/data/countries";
import type { ContinentId } from "@/types";
import type { Progress } from "@/features/progression/progression";

export interface Achievement {
  id: string;
  target: number;
  value: (p: Progress) => number;
}

const inContinent = (p: Progress, c: ContinentId) => countriesIn(c).filter((x) => p.discovered.includes(x.id)).length;
const INHABITED: ContinentId[] = ["africa", "asia", "europe", "north-america", "south-america", "oceania"];

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-explorer", target: 1, value: (p) => p.discovered.length },
  { id: "flag-collector", target: 50, value: (p) => p.flags.length },
  { id: "capital-genius", target: 30, value: (p) => p.capitals.length },
  { id: "africa-explorer", target: 20, value: (p) => inContinent(p, "africa") },
  { id: "asia-explorer", target: 20, value: (p) => inContinent(p, "asia") },
  { id: "europe-explorer", target: 20, value: (p) => inContinent(p, "europe") },
  { id: "world-traveler", target: 6, value: (p) => INHABITED.filter((c) => inContinent(p, c) > 0).length },
  { id: "perfect-score", target: 1, value: (p) => p.history.filter((h) => h.perfect).length },
  { id: "daily-explorer", target: 1, value: (p) => p.rewards.filter((r) => r.startsWith("daily:")).length },
  { id: "world-master", target: COUNTRIES.length, value: (p) => p.discovered.length },
];
