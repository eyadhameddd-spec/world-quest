import { describe, expect, it } from "vitest";
import { countriesIn } from "@/data/countries";
import { challengeFor, dayKey } from "@/features/challenges/challenges";
import { scoreAnswers } from "@/features/game-engine/engine";
import { generateQuestions } from "@/features/game-engine/questions";
import { activeStreak, applySession, emptyProgress, levelInfo, mergeProgress, type Progress } from "@/features/progression/progression";
import type { SessionConfig } from "@/types";

const config: SessionConfig = { mode: "flags", difficulty: "easy", continent: null };
const DAY = 86_400_000;
const now = Date.parse("2026-12-27T12:00:00Z");
const result = (seed = 7, ms = 9000) => {
  const q = generateQuestions(config, seed);
  return scoreAnswers(config, q, q.map((x) => ({ questionId: x.id, choice: x.answerId, ms })));
};

describe("levels", () => {
  it("has increasing thresholds", () => {
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(499).level).toBe(1);
    expect(levelInfo(500)).toMatchObject({ level: 2, into: 0, needed: 1000 });
    expect(levelInfo(3000).level).toBe(4);
  });
});

describe("applySession", () => {
  it("applies a session once", () => {
    const first = applySession(emptyProgress(), "s1", config, result(), now);
    expect(first.progress.discovered).toHaveLength(10);
    expect(first.rewards.achievements).toEqual(expect.arrayContaining(["first-explorer", "perfect-score"]));
    const again = applySession(first.progress, "s1", config, result(), now);
    expect(again.progress).toBe(first.progress);
    expect(again.rewards.xp).toBe(0);
  });
  it("pays the level and daily bonuses only once", () => {
    const first = applySession(emptyProgress(), "s1", config, result(), now);
    const second = applySession(first.progress, "s2", config, result(), now);
    expect(second.rewards.xp).toBe(result().xp);
    expect(second.rewards.dailyCompleted).toBe(false);
  });
  it("completes today's challenge from real results", () => {
    let p = emptyProgress();
    let completed = 0;
    // 2027-01-01 rotates to a known challenge; flag rounds satisfy "flags" and "discover".
    let day = now;
    while (challengeFor(dayKey(day)).id !== "flags") day += DAY;
    for (const id of ["a", "b"]) {
      const out = applySession(p, id, config, result(), day);
      p = out.progress;
      completed += Number(out.rewards.dailyCompleted);
    }
    expect(completed).toBe(1);
    expect(p.rewards.filter((r) => r.startsWith("daily:"))).toHaveLength(1);
    expect(p.achievements["daily-explorer"]).toBeTruthy();
  });
  it("pays the continent bonus when the last country is discovered", () => {
    const all = countriesIn("south-america").map((c) => c.id);
    const r = result();
    const target = r.correctQuestions[0];
    const sa = { ...r, correctQuestions: [{ ...target, countryId: all[0] }] };
    const out = applySession({ ...emptyProgress(), discovered: all.slice(1) }, "s", config, { ...sa, xp: 100 }, now);
    expect(out.progress.rewards).toContain("continent:south-america");
    expect(out.rewards.xp).toBeGreaterThanOrEqual(1100);
  });
  it("counts consecutive days", () => {
    let p: Progress = emptyProgress();
    for (const [i, day] of [0, 1, 1, 2].entries()) p = applySession(p, `s${i}`, config, result(), now + day * DAY).progress;
    expect(p.streak).toBe(3);
    expect(activeStreak(p, now + 3 * DAY)).toBe(3);
    expect(activeStreak(p, now + 4 * DAY)).toBe(0);
    expect(applySession(p, "late", config, result(), now + 9 * DAY).progress.streak).toBe(1);
  });
});

describe("guest migration", () => {
  it("keeps both sides without double counting", () => {
    const local = applySession(emptyProgress(), "a", config, result(1), now).progress;
    const cloud = applySession(emptyProgress(), "b", config, result(2), now).progress;
    const merged = mergeProgress(local, cloud);
    expect(merged.history).toHaveLength(2);
    expect(merged.xp).toBe(Math.max(local.xp, cloud.xp));
    expect(mergeProgress(merged, merged)).toEqual(merged);
  });
});
