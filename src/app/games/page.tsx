"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/ui";
import { QUESTION_SECONDS } from "@/features/game-engine/engine";
import { HARD_UNLOCK_LEVEL, levelInfo } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import { CONTINENTS, DIFFICULTIES, MODES, type Difficulty } from "@/types";

export default function Games() {
  const { t, progress } = useApp();
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [continent, setContinent] = useState("");
  const locked = levelInfo(progress.xp).level < HARD_UNLOCK_LEVEL;

  return (
    <>
      <PageHeader title={t("games.title")} />
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <fieldset>
          <legend className="mb-1 text-sm text-muted">{t("games.difficulty")}</legend>
          <div className="flex gap-2">
            {DIFFICULTIES.map((d) => (
              <button key={d} aria-pressed={difficulty === d} disabled={d === "hard" && locked} onClick={() => setDifficulty(d)}
                className={`btn ${difficulty === d ? "btn-primary" : "btn-ghost"} disabled:cursor-not-allowed disabled:opacity-50`}>{t(`diff.${d}`)}</button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="mb-1 block text-sm text-muted">{t("games.where")}</span>
          <select className="input" value={continent} onChange={(e) => setContinent(e.target.value)}>
            <option value="">{t("games.world")}</option>
            {CONTINENTS.filter((c) => c !== "antarctica").map((c) => <option key={c} value={c}>{t(`continent.${c}`)}</option>)}
          </select>
        </label>
      </div>
      {locked && <p className="mb-4 text-sm text-muted">{t("cont.locked", { level: HARD_UNLOCK_LEVEL })}</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MODES.map((m) => (
          <section key={m} className="card flex flex-col p-5">
            <h2 className="text-lg font-bold">{t(`mode.${m}`)}</h2>
            <p className="mt-1 text-muted">{t(`mode.${m}.d`)}</p>
            <p className="mb-4 mt-2 text-sm text-emerald">{m === "rush" ? t("games.rushTime") : t("games.seconds", { n: QUESTION_SECONDS[difficulty] })}</p>
            <Link data-testid={`play-${m}`} className="btn btn-primary mt-auto" href={`/games/play?mode=${m}&difficulty=${difficulty}${continent ? `&continent=${continent}` : ""}`}>{t("games.play")}</Link>
          </section>
        ))}
      </div>
    </>
  );
}
