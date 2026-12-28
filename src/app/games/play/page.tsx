"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { GameSession } from "@/components/games/GameSession";
import { Empty, Skeleton } from "@/components/ui";
import { HARD_UNLOCK_LEVEL, levelInfo } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import { CONTINENTS, DIFFICULTIES, MODES, type ContinentId, type Difficulty, type Mode } from "@/types";

function Play() {
  const params = useSearchParams();
  const { t, progress } = useApp();
  const mode = params.get("mode") as Mode;
  const difficulty = (params.get("difficulty") ?? "easy") as Difficulty;
  const continent = params.get("continent") as ContinentId | null;
  const config = useMemo(() => ({ mode, difficulty, continent }), [mode, difficulty, continent]);

  if (!MODES.includes(mode) || !DIFFICULTIES.includes(difficulty) || (continent && (!CONTINENTS.includes(continent) || continent === "antarctica")))
    return <Empty text={t("err.notFound")} href="/games" action={t("nav.games")} />;
  if (difficulty === "hard" && levelInfo(progress.xp).level < HARD_UNLOCK_LEVEL)
    return <Empty text={t("cont.locked", { level: HARD_UNLOCK_LEVEL })} href="/games" action={t("nav.games")} />;
  return <GameSession key={`${mode}-${difficulty}-${continent}`} config={config} />;
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Play />
    </Suspense>
  );
}
