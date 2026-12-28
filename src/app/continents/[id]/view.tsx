"use client";
import Link from "next/link";
import { Lock } from "lucide-react";
import { CountryCard } from "@/components/countries/CountryCard";
import { PageHeader, ProgressBar } from "@/components/ui";
import { countriesIn } from "@/data/countries";
import { continentProgress, HARD_UNLOCK_LEVEL, levelInfo } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import type { ContinentId } from "@/types";

export function ContinentView({ id }: { id: ContinentId }) {
  const { t, locale, progress } = useApp();
  const name = t(`continent.${id}`);

  if (id === "antarctica") {
    return (
      <>
        <PageHeader title={name} sub={t("ant.intro")} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(["geo", "climate", "stations", "wildlife"] as const).map((k) => (
            <section key={k} className="card p-4"><h2 className="font-bold text-blue">{t(`ant.${k}.t`)}</h2><p className="mt-2 text-muted">{t(`ant.${k}`)}</p></section>
          ))}
        </div>
      </>
    );
  }

  const p = continentProgress(progress, id);
  const locked = levelInfo(progress.xp).level < HARD_UNLOCK_LEVEL;
  const list = [...countriesIn(id)].sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
  return (
    <>
      <PageHeader title={name} sub={t("explore.count", { done: p.done, total: p.total })} />
      <ProgressBar value={p.done / p.total} label={name} />
      <div className="my-5 flex flex-wrap items-center gap-2">
        <span className="me-2 font-semibold">{t("cont.quiz")}:</span>
        {(["easy", "medium", "hard"] as const).map((d) =>
          d === "hard" && locked ? (
            <span key={d} className="btn btn-ghost cursor-not-allowed opacity-60" title={t("cont.locked", { level: HARD_UNLOCK_LEVEL })}><Lock size={14} aria-hidden />{t("diff.hard")}</span>
          ) : (
            <Link key={d} className="btn btn-ghost" href={`/games/play?mode=flags&difficulty=${d}&continent=${id}`}>{t(`diff.${d}`)}</Link>
          ),
        )}
        {locked && <span className="text-sm text-muted">{t("cont.locked", { level: HARD_UNLOCK_LEVEL })}</span>}
      </div>
      <h2 className="mb-3 font-bold">{t("cont.countries", { name })}</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <CountryCard key={c.id} country={c} />)}</div>
    </>
  );
}
