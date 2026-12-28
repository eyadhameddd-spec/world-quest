"use client";
import Link from "next/link";
import { useState } from "react";
import { SESSION_KEY } from "@/components/games/GameSession";
import { Empty, PageHeader, ProgressBar, Stat } from "@/components/ui";
import { challengeFor, dayKey } from "@/features/challenges/challenges";
import type { Session } from "@/features/game-engine/engine";
import { activeStreak, completion, continentProgress, levelInfo } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import { load } from "@/lib/utils/storage";
import { CONTINENTS } from "@/types";

export default function Dashboard() {
  const { t, progress: p, user } = useApp();
  const [now] = useState(() => Date.now());
  const [saved] = useState(() => load<Session>(SESSION_KEY));
  const level = levelInfo(p.xp);
  const day = dayKey(now);
  const challenge = challengeFor(day);
  const dailyProgress = p.daily.day === day ? p.daily.progress : 0;
  const resume = saved && !saved.finished ? saved.config : null;
  const last = p.history[0];
  const continueHref = resume
    ? `/games/play?mode=${resume.mode}&difficulty=${resume.difficulty}${resume.continent ? `&continent=${resume.continent}` : ""}`
    : last ? `/games/play?mode=${last.mode}&difficulty=easy` : "/games/play?mode=flags&difficulty=easy";
  const recentAch = Object.entries(p.achievements).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const played = new Set(p.history.map((h) => h.mode));
  const recommended = (["flags", "capitals", "shapes", "trivia", "rush"] as const).filter((m) => !played.has(m)).concat("rush", "flags").slice(0, 2);

  return (
    <div className="space-y-6">
      <PageHeader title={t("dash.hello", { name: p.username })} sub={user ? undefined : t("dash.guest")} />

      <section className="card p-4">
        <div className="mb-2 flex justify-between text-sm"><strong>{t("stat.level")} {level.level}</strong><span className="text-muted">{t("dash.toNext", { n: level.needed - level.into, level: level.level + 1 })}</span></div>
        <ProgressBar value={level.ratio} label={t("stat.level")} />
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("stat.xp")} value={p.xp} />
        <Stat label={t("stat.streak")} value={activeStreak(p, now)} />
        <Stat label={t("stat.discovered")} value={p.discovered.length} />
        <Stat label={t("stat.completion")} value={`${completion(p)}%`} />
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="card p-4">
          <h2 className="font-bold">{t("dash.continue")}</h2>
          <p className="my-2 text-muted">{t(`mode.${resume?.mode ?? last?.mode ?? "flags"}`)}</p>
          <Link href={continueHref} className="btn btn-primary">{t(resume ? "dash.resume" : "games.play")}</Link>
        </section>
        <section className="card p-4">
          <h2 className="font-bold">{t("dash.daily")}</h2>
          <p className="mt-2">{t(`daily.${challenge.id}`)}</p>
          <p className="mb-2 text-sm text-muted">{t(dailyProgress >= challenge.target ? "daily.done" : "daily.reward")} ({dailyProgress}/{challenge.target})</p>
          <ProgressBar value={dailyProgress / challenge.target} label={t("dash.daily")} />
          {dailyProgress < challenge.target && <Link className="btn btn-ghost mt-3" href={challenge.id === "continent" ? "/continents" : `/games/play?mode=${challenge.mode}&difficulty=easy`}>{t("daily.go")}</Link>}
        </section>

        <section className="card p-4">
          <h2 className="mb-3 font-bold">{t("dash.progress")}</h2>
          {CONTINENTS.filter((c) => c !== "antarctica").map((c) => {
            const cp = continentProgress(p, c);
            return (
              <Link key={c} href={`/continents/${c}`} className="mb-3 block">
                <span className="mb-1 flex justify-between text-sm"><span>{t(`continent.${c}`)}</span><span className="text-muted">{cp.done}/{cp.total}</span></span>
                <ProgressBar value={cp.done / cp.total} label={t(`continent.${c}`)} />
              </Link>
            );
          })}
        </section>

        <div className="space-y-4">
          <section>
            <h2 className="mb-2 font-bold">{t("dash.recommended")}</h2>
            <div className="grid grid-cols-2 gap-2">
              {[...new Set(recommended)].map((m) => <Link key={m} href={`/games/play?mode=${m}&difficulty=easy`} className="card card-hover p-3 font-semibold">{t(`mode.${m}`)}</Link>)}
            </div>
          </section>
          <section>
            <h2 className="mb-2 font-bold">{t("dash.activity")}</h2>
            {p.history.length === 0 ? <Empty text={t("dash.noActivity")} /> : (
              <ul className="card divide-y divide-line">
                {p.history.slice(0, 4).map((h) => <li key={h.id} className="flex justify-between gap-2 p-3 text-sm"><span>{t(`mode.${h.mode}`)}</span><span className="text-muted" dir="ltr">{h.correct}/{h.total} · {h.xp} XP</span></li>)}
              </ul>
            )}
          </section>
          <section>
            <h2 className="mb-2 font-bold">{t("dash.recentAch")}</h2>
            {recentAch.length === 0 ? <Empty text={t("dash.noAch")} /> : (
              <ul className="flex flex-wrap gap-2">{recentAch.map(([id]) => <li key={id} className="card px-3 py-2 text-sm">🏅 {t(`ach.${id}` as "ach.first-explorer")}</li>)}</ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
