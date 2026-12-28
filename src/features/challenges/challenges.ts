import type { Result } from "@/features/game-engine/engine";
import type { SessionConfig } from "@/types";

export const CHALLENGES = [
  { id: "flags", target: 10, mode: "flags" },
  { id: "capitals", target: 5, mode: "capitals" },
  { id: "discover", target: 3, mode: "flags" },
  { id: "continent", target: 1, mode: "flags" },
  { id: "accuracy", target: 1, mode: "trivia" },
] as const;

/** All day boundaries are UTC, on both client and server. */
export const dayKey = (now: number) => new Date(now).toISOString().slice(0, 10);

export const challengeFor = (day: string) => CHALLENGES[Math.floor(Date.parse(day) / 86_400_000) % CHALLENGES.length];

export function challengeGain(id: string, config: SessionConfig, result: Result, newDiscoveries: number): number {
  switch (id) {
    case "flags":
      return result.correctQuestions.filter((q) => q.kind === "flag").length;
    case "capitals":
      return result.correctQuestions.filter((q) => q.kind === "capital").length;
    case "discover":
      return newDiscoveries;
    case "continent":
      return config.continent && config.mode !== "rush" && result.total >= 10 ? 1 : 0;
    case "accuracy":
      return result.total >= 10 && result.accuracy >= 90 ? 1 : 0;
    default:
      return 0;
  }
}
