"use client";
import { motion, animate } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CountryCard } from "@/components/countries/CountryCard";
import { RESULT_KEY } from "@/components/games/GameSession";
import { Empty, PageHeader, Stat } from "@/components/ui";
import { COUNTRY_BY_ID } from "@/data/countries";
import type { Rewards } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import { playCue } from "@/lib/utils/sound";
import { load } from "@/lib/utils/storage";
import type { SessionConfig } from "@/types";

interface Stored { config: SessionConfig; correct: number; total: number; accuracy: number; xp: number; speedBonuses: number; perfect: boolean; rewards: Rewards; countries: string[] }

function CountUp({ to }: { to: number }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const controls = animate(0, to, { duration: 0.8, onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [to]);
  return <span data-testid="xp">{value}</span>;
}

export default function Results() {
  const { t, sound } = useApp();
  const [r] = useState(() => load<Stored>(RESULT_KEY));

  useEffect(() => {
    if (!sound || !r) return;
    if (r.rewards.levelUp) playCue("levelUp");
    else if (r.rewards.achievements.length) playCue("achievement");
  }, [r, sound]);

  if (!r) return <Empty text={t("res.none")} href="/games" action={t("nav.games")} />;
  const { config } = r;
  const banners = [
    r.perfect && t("res.perfect"),
    r.rewards.levelUp && t("res.levelUp", { n: r.rewards.levelUp }),
    r.rewards.dailyCompleted && t("res.daily"),
    ...r.rewards.achievements.map((id) => t("res.unlocked", { name: t(`ach.${id}` as "ach.first-explorer") })),
  ].filter(Boolean) as string[];

  return (
    <>
      <PageHeader title={t("res.title")} sub={`${t(`mode.${config.mode}`)} · ${t(`diff.${config.difficulty}`)}`} />
      {banners.map((text, i) => (
        <motion.p key={text} role="status" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.15 }} className="card mb-2 border-emerald p-3 font-semibold text-emerald">{text}</motion.p>
      ))}
      <div className="my-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("res.correct")} value={<span dir="ltr">{r.correct}/{r.total}</span>} />
        <Stat label={t("stat.accuracy")} value={`${r.accuracy}%`} />
        <Stat label={t("res.xp")} value={<CountUp to={r.xp} />} />
        <Stat label={t("res.speed")} value={r.speedBonuses} />
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        <Link className="btn btn-primary" href={`/games/play?mode=${config.mode}&difficulty=${config.difficulty}${config.continent ? `&continent=${config.continent}` : ""}`}>{t("res.again")}</Link>
        <Link className="btn btn-ghost" href="/games">{t("nav.games")}</Link>
        <Link className="btn btn-ghost" href="/dashboard">{t("nav.dashboard")}</Link>
      </div>
      {r.countries.length > 0 && (
        <>
          <h2 className="mb-3 font-bold">{t("res.review")}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{[...new Set(r.countries)].map((id) => <CountryCard key={id} country={COUNTRY_BY_ID.get(id)!} />)}</div>
        </>
      )}
    </>
  );
}
