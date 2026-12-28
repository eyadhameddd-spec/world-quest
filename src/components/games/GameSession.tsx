"use client";
/* eslint-disable react-hooks/set-state-in-effect -- session restore and timer expiry are driven by the browser clock and storage */
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Flag, ProgressBar, Skeleton } from "@/components/ui";
import { COUNTRY_BY_ID } from "@/data/countries";
import { submitSession } from "@/features/auth/cloud";
import { deadline, hasAnswered, nextQuestion, QUESTION_SECONDS, RUSH_MS, scoreSession, startSession, submitAnswer, type Session } from "@/features/game-engine/engine";
import { generateQuestions, SHAPES } from "@/features/game-engine/questions";
import { applySession } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import { playCue } from "@/lib/utils/sound";
import { load, save } from "@/lib/utils/storage";
import type { SessionConfig } from "@/types";

export const SESSION_KEY = "wq:session";
export const RESULT_KEY = "wq:lastResult";

const sameConfig = (a: SessionConfig, b: SessionConfig) => a.mode === b.mode && a.difficulty === b.difficulty && a.continent === b.continent;

export function GameSession({ config }: { config: SessionConfig }) {
  const { t, tx, sound, update } = useApp();
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const finished = useRef(false);
  const feedback = useRef<HTMLDivElement>(null);

  // Resume an interrupted round (timers keep running while away), else start a new one.
  useEffect(() => {
    const saved = load<Session>(SESSION_KEY);
    const resumable = saved && !saved.finished && sameConfig(saved.config, config);
    setSession(resumable ? saved : startSession(config, crypto.getRandomValues(new Uint32Array(1))[0], crypto.randomUUID(), Date.now()));
    setNow(Date.now());
  }, [config]);

  const questions = useMemo(() => (session ? generateQuestions(session.config, session.seed) : []), [session?.seed, session?.config]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = useCallback((choice: string | null) => {
    if (!session) return;
    const next = submitAnswer(session, questions, choice, Date.now());
    if (next === session) return;
    if (sound && next.answers.length > session.answers.length) playCue(choice === questions[session.index].answerId ? "correct" : "wrong");
    setSession(next);
  }, [session, questions, sound]);

  const advance = useCallback(() => {
    setSession((s) => (s ? nextQuestion(s, questions, Date.now()) : s));
    setNow(Date.now());
  }, [questions]);

  const answered = session ? hasAnswered(session) : false;
  const rush = config.mode === "rush";

  // On small screens the feedback and Next button would otherwise sit below the fold.
  useEffect(() => {
    if (answered) feedback.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [answered]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!session || session.finished || now < deadline(session)) return;
    if (rush) setSession({ ...session, finished: true });
    else if (!answered) answer(null);
  }, [now, session, answered, answer, rush]);

  useEffect(() => {
    if (!rush || !answered) return;
    const id = setTimeout(advance, 700);
    return () => clearTimeout(id);
  }, [rush, answered, advance, session?.index]);

  useEffect(() => {
    if (!session) return;
    if (!session.finished) return save(SESSION_KEY, session);
    if (finished.current) return;
    finished.current = true;
    save(SESSION_KEY, null);
    const result = scoreSession(session);
    void (async () => {
      // The server's clock wins for streaks when signed in; offline falls back to the device.
      const serverNow = result.total ? await submitSession(session).catch(() => null) : null;
      update((p) => {
        const applied = applySession(p, session.id, session.config, result, serverNow ?? Date.now());
        save(RESULT_KEY, {
          config: session.config, correct: result.correct, total: result.total, accuracy: result.accuracy, xp: applied.rewards.xp,
          speedBonuses: result.speedBonuses, perfect: result.perfect, rewards: applied.rewards,
          countries: result.correctQuestions.flatMap((q) => (q.countryId ? [q.countryId] : [])),
        });
        return applied.progress;
      });
      if (sound) playCue("complete");
      router.replace("/games/results");
    })();
  }, [session, update, router, sound]);

  if (!session || session.finished) return <Skeleton />;

  const q = questions[session.index];
  const given = session.answers[session.index];
  const right = q.options.find((o) => o.id === q.answerId)!;
  const limit = rush ? RUSH_MS : QUESTION_SECONDS[config.difficulty] * 1000;
  const remaining = Math.max(0, deadline(session) - (answered && !rush ? session.questionStartedAt + given.ms : now));
  const score = session.answers.filter((a) => a.choice !== null && questions.find((x) => x.id === a.questionId)?.answerId === a.choice).length;
  const country = q.countryId ? COUNTRY_BY_ID.get(q.countryId) : null;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between gap-2 text-sm text-muted">
        <span>{rush ? t("mode.rush") : t("play.question", { n: session.index + 1, total: questions.length })}</span>
        <span data-testid="score">{t("play.score", { n: score })}</span>
        <span className="tabular-nums" role="timer" aria-label={t("play.time")}>{Math.ceil(remaining / 1000)}</span>
      </div>
      <ProgressBar value={remaining / limit} label={t("play.time")} />

      <motion.div key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card mt-4 p-5 text-center">
        <h1 className="text-lg font-bold sm:text-xl">{tx(q.prompt)}</h1>
        {q.kind === "flag" && <Flag id={q.countryId!} alt={t("play.flagAlt")} className="mx-auto mt-4 w-56 max-w-full" />}
        {q.kind === "shape" && (
          <svg viewBox="0 0 200 200" role="img" aria-label={t("play.shapeAlt")} className="mx-auto mt-3 h-52 w-52 max-w-full">
            <path d={SHAPES[q.countryId!]} fill="#3b82f6" stroke="#93c5fd" strokeWidth={0.6} />
          </svg>
        )}
      </motion.div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {q.options.map((o) => {
          const state = !answered ? "" : o.id === q.answerId ? "!border-emerald !bg-emerald/15" : o.id === given.choice ? "!border-orange !bg-orange/15" : "opacity-50";
          return (
            <button key={`${q.id}:${o.id}`} data-testid="option" disabled={answered} onClick={() => answer(o.id)} className={`card card-hover min-h-14 px-4 py-3 font-semibold ${state}`}>
              {tx(o.label)}
            </button>
          );
        })}
      </div>

      <div ref={feedback} aria-live="polite" className="mt-4 min-h-24 scroll-mb-24 text-center">
        {answered && (
          <>
            <p className={`font-bold ${given.choice === q.answerId ? "text-emerald" : "text-orange"}`}>
              {given.choice === q.answerId ? t("play.correct") : t(given.choice === null ? "play.timeout" : "play.wrong", { answer: tx(right.label) })}
            </p>
            {!rush && country && <p className="mt-1 text-sm text-muted">{t("play.learnMore", { name: tx(country.name), capital: tx(country.capital), region: tx(country.region) })}</p>}
            {!rush && <button className="btn btn-primary mt-3" onClick={advance}>{t(session.index + 1 < questions.length ? "play.next" : "play.finish")}</button>}
          </>
        )}
      </div>

      <button className="mx-auto mt-2 block text-sm text-muted underline" onClick={() => { save(SESSION_KEY, null); router.push("/games"); }}>{t("play.quit")}</button>
    </div>
  );
}
