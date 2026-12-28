import { z } from "zod";
import { CONTINENTS, DIFFICULTIES, MODES } from "@/types";
import { RUSH_MS, scoreAnswers } from "./engine";
import { generateQuestions } from "./questions";

export const submissionSchema = z.object({
  id: z.uuid(),
  seed: z.number().int().min(0).max(0xffffffff),
  config: z.object({ mode: z.enum(MODES), difficulty: z.enum(DIFFICULTIES), continent: z.enum(CONTINENTS).exclude(["antarctica"]).nullable() }),
  answers: z.array(z.object({ questionId: z.string().max(40), choice: z.string().max(10).nullable(), ms: z.number().min(0).max(120_000) })).min(1).max(120),
});

/** Server-side check: rebuild the questions from the seed and re-score. */
export function verifySubmission(input: unknown) {
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) return null;
  const { config, seed, answers, id } = parsed.data;
  const questions = generateQuestions(config, seed);
  const inOrder = answers.length <= questions.length && answers.every((a, i) => a.questionId === questions[i].id);
  if (!inOrder) return null;
  const totalMs = answers.reduce((sum, a) => sum + a.ms, 0);
  if (totalMs < answers.length * 250) return null; // faster than a human can read and tap
  if (config.mode === "rush" && totalMs > RUSH_MS + 2000) return null;
  return { id, seed, config, result: scoreAnswers(config, questions, answers) };
}
