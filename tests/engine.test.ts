import { describe, expect, it } from "vitest";
import { COUNTRY_BY_ID } from "@/data/countries";
import { deadline, nextQuestion, scoreAnswers, scoreSession, startSession, submitAnswer } from "@/features/game-engine/engine";
import { generateQuestions, SHAPES } from "@/features/game-engine/questions";
import { verifySubmission } from "@/features/game-engine/validate";
import { CONTINENTS, DIFFICULTIES, MODES, type SessionConfig } from "@/types";

const flags: SessionConfig = { mode: "flags", difficulty: "easy", continent: null };
const playAll = (config: SessionConfig, ms = 2000) => {
  const questions = generateQuestions(config, 7);
  const answers = questions.map((q) => ({ questionId: q.id, choice: q.answerId, ms }));
  return { questions, answers };
};

describe("question generation", () => {
  it("is valid for every mode, difficulty and continent", () => {
    const scopes = [null, ...CONTINENTS.filter((c) => c !== "antarctica")];
    for (const mode of MODES) for (const difficulty of DIFFICULTIES) for (const continent of scopes) for (let seed = 1; seed <= 15; seed++) {
      const questions = generateQuestions({ mode, difficulty, continent }, seed);
      const label = `${mode} ${difficulty} ${continent} ${seed}`;
      // Only seven Oceanian states are large enough to draw as a recognisable outline.
      expect(questions.length, label).toBeGreaterThanOrEqual(mode === "shapes" && continent === "oceania" ? 7 : 10);
      expect(new Set(questions.map((q) => q.id)).size, label).toBe(questions.length);
      for (const q of questions) {
        expect(q.options, label + q.id).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size, label + q.id).toBe(4);
        expect(new Set(q.options.map((o) => o.label.en)).size, label + q.id).toBe(4);
        expect(q.options.filter((o) => o.id === q.answerId), label + q.id).toHaveLength(1);
        if (q.kind === "shape") expect(SHAPES[q.countryId!]).toBeTruthy();
        if (continent && q.countryId) expect(COUNTRY_BY_ID.get(q.countryId)!.continent, label + q.id).toBe(continent);
      }
    }
  });
  it("is deterministic per seed and shuffles answer positions", () => {
    expect(generateQuestions(flags, 5)).toEqual(generateQuestions(flags, 5));
    const positions = new Set(generateQuestions(flags, 5).map((q) => q.options.findIndex((o) => o.id === q.answerId)));
    expect(positions.size).toBeGreaterThan(1);
  });
  it("never asks a contested capital", () => {
    for (let seed = 0; seed < 100; seed++) for (const q of generateQuestions({ mode: "capitals", difficulty: "hard", continent: "asia" }, seed)) expect(["il", "ps"]).not.toContain(q.countryId);
  });
});

describe("session and timer", () => {
  it("records one answer per question", () => {
    const s = startSession(flags, 7, "a", 0);
    const q = generateQuestions(flags, 7);
    const once = submitAnswer(s, q, q[0].answerId, 1000);
    expect(submitAnswer(once, q, q[0].answerId, 1500)).toBe(once);
    expect(scoreSession(once).correct).toBe(1);
  });
  it("treats an answer after the deadline as no answer", () => {
    const s = startSession(flags, 7, "a", 0);
    const q = generateQuestions(flags, 7);
    expect(deadline(s)).toBe(20_000);
    expect(submitAnswer(s, q, q[0].answerId, 20_000).answers[0].choice).toBeNull();
  });
  it("does not advance before answering, and finishes after the last question", () => {
    let s = startSession(flags, 7, "a", 0);
    const q = generateQuestions(flags, 7);
    expect(nextQuestion(s, q, 10)).toBe(s);
    for (let i = 0; i < q.length; i++) s = nextQuestion(submitAnswer(s, q, q[i].answerId, i * 1000 + 100), q, (i + 1) * 1000);
    expect(s.finished).toBe(true);
    expect(submitAnswer(s, q, "eg", 0)).toBe(s);
  });
  it("closes World Rush at 60 seconds", () => {
    const config: SessionConfig = { ...flags, mode: "rush" };
    const s = startSession(config, 7, "a", 0);
    const late = submitAnswer(s, generateQuestions(config, 7), "eg", 60_000);
    expect(late.finished).toBe(true);
    expect(late.answers).toHaveLength(0);
  });
});

describe("scoring", () => {
  it("adds correct, speed and perfect XP", () => {
    const { questions, answers } = playAll(flags);
    expect(scoreAnswers(flags, questions, answers)).toMatchObject({ correct: 10, accuracy: 100, perfect: true, xp: 10 * 125 + 250 });
    expect(scoreAnswers(flags, questions, playAll(flags, 9000).answers).xp).toBe(1250);
  });
  it("ignores duplicate and unknown answers and gives nothing for wrong ones", () => {
    const { questions, answers } = playAll(flags);
    expect(scoreAnswers(flags, questions, [answers[0], answers[0], { questionId: "x", choice: "y", ms: 1 }]).xp).toBe(125);
    expect(scoreAnswers(flags, questions, [{ ...answers[0], choice: "zz" }])).toMatchObject({ correct: 0, xp: 0, accuracy: 0 });
  });
});

describe("server validation", () => {
  const base = { id: "3f2b8c1e-9a4d-4c6e-8b2a-1d5e7f9a0b3c", seed: 7, config: flags };
  it("re-scores a genuine submission", () => {
    expect(verifySubmission({ ...base, answers: playAll(flags).answers, xp: 999999 })!.result.xp).toBe(1500);
  });
  it("rejects impossible speed, foreign questions and bad input", () => {
    const { answers } = playAll(flags);
    expect(verifySubmission({ ...base, answers: playAll(flags, 1).answers })).toBeNull();
    expect(verifySubmission({ ...base, answers: [answers[0], answers[0]] })).toBeNull();
    expect(verifySubmission({ ...base, seed: 8, answers })).toBeNull();
    expect(verifySubmission(null)).toBeNull();
  });
});
