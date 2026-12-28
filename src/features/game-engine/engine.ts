import type { Answer, Difficulty, Question, SessionConfig } from "@/types";
import { generateQuestions } from "./questions";

export const XP = { correct: 100, speed: 25, level: 200, continent: 1000, daily: 300, perfect: 250 } as const;
export const QUESTION_SECONDS: Record<Difficulty, number> = { easy: 20, medium: 15, hard: 10 };
export const RUSH_MS = 60_000;
export const speedLimitMs = (config: SessionConfig) => (config.mode === "rush" ? 3000 : 5000);

export interface Session {
  id: string;
  config: SessionConfig;
  seed: number;
  startedAt: number;
  questionStartedAt: number;
  index: number;
  answers: Answer[];
  finished: boolean;
}

export function startSession(config: SessionConfig, seed: number, id: string, now: number): Session {
  return { id, config, seed, startedAt: now, questionStartedAt: now, index: 0, answers: [], finished: false };
}

export const deadline = (s: Session) =>
  s.config.mode === "rush" ? s.startedAt + RUSH_MS : s.questionStartedAt + QUESTION_SECONDS[s.config.difficulty] * 1000;

export const hasAnswered = (s: Session) => s.answers.length > s.index;

/** Records at most one answer per question. A late answer counts as no answer. */
export function submitAnswer(s: Session, questions: Question[], choice: string | null, now: number): Session {
  if (s.finished || hasAnswered(s)) return s;
  const late = now >= deadline(s);
  if (late && s.config.mode === "rush") return { ...s, finished: true };
  const answer: Answer = { questionId: questions[s.index].id, choice: late ? null : choice, ms: Math.max(0, now - s.questionStartedAt) };
  return { ...s, answers: [...s.answers, answer] };
}

export function nextQuestion(s: Session, questions: Question[], now: number): Session {
  if (s.finished || !hasAnswered(s)) return s;
  const rushOver = s.config.mode === "rush" && now >= deadline(s);
  if (rushOver || s.index + 1 >= questions.length) return { ...s, finished: true };
  return { ...s, index: s.index + 1, questionStartedAt: now };
}

export interface Result {
  correct: number;
  total: number;
  accuracy: number;
  speedBonuses: number;
  perfect: boolean;
  xp: number;
  correctQuestions: Question[];
}

/** The single source of truth for scoring, used by the UI and the server. */
export function scoreAnswers(config: SessionConfig, questions: Question[], answers: Answer[]): Result {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const counted = new Set<string>();
  const correctQuestions: Question[] = [];
  let speedBonuses = 0;
  let total = 0;
  for (const a of answers) {
    const q = byId.get(a.questionId);
    if (!q || counted.has(a.questionId)) continue;
    counted.add(a.questionId);
    total++;
    if (a.choice !== q.answerId) continue;
    correctQuestions.push(q);
    if (a.ms <= speedLimitMs(config)) speedBonuses++;
  }
  const correct = correctQuestions.length;
  const perfect = config.mode !== "rush" && total === questions.length && correct === total && total >= 4;
  return {
    correct, total, speedBonuses, perfect, correctQuestions,
    accuracy: total ? Math.round((correct / total) * 100) : 0,
    xp: correct * XP.correct + speedBonuses * XP.speed + (perfect ? XP.perfect : 0),
  };
}

export const scoreSession = (s: Session) => scoreAnswers(s.config, generateQuestions(s.config, s.seed), s.answers);
