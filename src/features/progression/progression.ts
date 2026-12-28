import { ACHIEVEMENTS } from "@/data/achievements";
import { COUNTRIES, countriesIn } from "@/data/countries";
import { challengeFor, challengeGain, dayKey } from "@/features/challenges/challenges";
import { XP, type Result } from "@/features/game-engine/engine";
import { CONTINENTS, type ContinentId, type Mode, type SessionConfig } from "@/types";

export interface HistoryEntry {
  id: string;
  mode: Mode;
  continent: ContinentId | null;
  correct: number;
  total: number;
  xp: number;
  perfect: boolean;
  at: number;
}

export interface Progress {
  version: 1;
  username: string;
  avatar: string;
  xp: number;
  discovered: string[];
  learned: string[];
  flags: string[];
  capitals: string[];
  history: HistoryEntry[];
  processed: string[];
  rewards: string[];
  achievements: Record<string, number>;
  streak: number;
  lastDay: string | null;
  daily: { day: string; progress: number };
}

export const emptyProgress = (): Progress => ({
  version: 1, username: "Explorer", avatar: "🧭", xp: 0, discovered: [], learned: [], flags: [], capitals: [],
  history: [], processed: [], rewards: [], achievements: {}, streak: 0, lastDay: null, daily: { day: "", progress: 0 },
});

/** Level n starts at 250·n·(n−1) XP: 0, 500, 1500, 3000, 5000… */
export const xpForLevel = (level: number) => 250 * level * (level - 1);
export function levelInfo(xp: number) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const floor = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, into: xp - floor, needed: next - floor, ratio: (xp - floor) / (next - floor) };
}

export const HARD_UNLOCK_LEVEL = 3;

export const continentProgress = (p: Progress, continent: ContinentId) => {
  const list = countriesIn(continent);
  const done = list.filter((c) => p.discovered.includes(c.id)).length;
  return { done, total: list.length, percent: list.length ? Math.round((done / list.length) * 100) : 0 };
};

export const completion = (p: Progress) => Math.round((p.discovered.length / COUNTRIES.length) * 100);

/** A streak survives only if the last active day is today or yesterday. */
export function activeStreak(p: Progress, now: number) {
  return p.lastDay === dayKey(now) || p.lastDay === dayKey(now - 86_400_000) ? p.streak : 0;
}

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];

export interface Rewards {
  xp: number;
  achievements: string[];
  levelUp: number | null;
  dailyCompleted: boolean;
}

/** Applies a finished session exactly once: replaying the same id changes nothing. */
export function applySession(prev: Progress, sessionId: string, config: SessionConfig, result: Result, now: number): { progress: Progress; rewards: Rewards } {
  const none: Rewards = { xp: 0, achievements: [], levelUp: null, dailyCompleted: false };
  if (prev.processed.includes(sessionId) || result.total === 0) return { progress: prev, rewards: none };

  const day = dayKey(now);
  const correct = result.correctQuestions;
  const discovered = union(prev.discovered, correct.flatMap((q) => (q.countryId ? [q.countryId] : [])));
  const p: Progress = {
    ...prev,
    discovered,
    flags: union(prev.flags, correct.filter((q) => q.kind === "flag").map((q) => q.countryId!)),
    capitals: union(prev.capitals, correct.filter((q) => q.kind === "capital").map((q) => q.countryId!)),
    processed: [...prev.processed, sessionId].slice(-200),
    rewards: [...prev.rewards],
    achievements: { ...prev.achievements },
    history: [{ id: sessionId, mode: config.mode, continent: config.continent, correct: result.correct, total: result.total, xp: result.xp, perfect: result.perfect, at: now }, ...prev.history].slice(0, 100),
    streak: prev.lastDay === day ? prev.streak : activeStreak(prev, now) + 1,
    lastDay: day,
  };

  let xp = result.xp;
  const once = (key: string, amount: number) => {
    if (p.rewards.includes(key)) return false;
    p.rewards.push(key);
    xp += amount;
    return true;
  };

  // "Completed level": first time each mode+difficulty round is passed with at least 70%.
  if (config.mode !== "rush" && result.total >= 10 && result.accuracy >= 70) once(`level:${config.mode}:${config.difficulty}`, XP.level);
  for (const c of CONTINENTS) {
    const { done, total } = continentProgress(p, c);
    if (total && done === total) once(`continent:${c}`, XP.continent);
  }

  const challenge = challengeFor(day);
  const before = prev.daily.day === day ? prev.daily.progress : 0;
  const gain = challengeGain(challenge.id, config, result, discovered.length - prev.discovered.length);
  p.daily = { day, progress: Math.min(challenge.target, before + gain) };
  const dailyCompleted = p.daily.progress >= challenge.target && once(`daily:${day}`, XP.daily);

  const unlocked = ACHIEVEMENTS.filter((a) => !p.achievements[a.id] && a.value(p) >= a.target).map((a) => a.id);
  for (const id of unlocked) p.achievements[id] = now;

  p.xp = prev.xp + xp;
  const level = levelInfo(p.xp).level;
  return { progress: p, rewards: { xp, achievements: unlocked, dailyCompleted, levelUp: level > levelInfo(prev.xp).level ? level : null } };
}

/** Used when a guest signs in: nothing earned on either side is lost, and XP is never added twice. */
export function mergeProgress(local: Progress, cloud: Progress): Progress {
  const history = [...new Map([...local.history, ...cloud.history].map((h) => [h.id, h])).values()].sort((a, b) => b.at - a.at).slice(0, 100);
  const newer = (local.lastDay ?? "") > (cloud.lastDay ?? "") ? local : cloud;
  return {
    ...cloud,
    xp: Math.max(local.xp, cloud.xp),
    discovered: union(local.discovered, cloud.discovered),
    learned: union(local.learned, cloud.learned),
    flags: union(local.flags, cloud.flags),
    capitals: union(local.capitals, cloud.capitals),
    processed: union(local.processed, cloud.processed).slice(-200),
    rewards: union(local.rewards, cloud.rewards),
    achievements: { ...local.achievements, ...cloud.achievements },
    history, streak: newer.streak, lastDay: newer.lastDay, daily: newer.daily,
  };
}
