"use client";
import Link from "next/link";
import { ProgressBar } from "@/components/ui";
import { continentProgress } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import { CONTINENTS } from "@/types";

export function ContinentGrid() {
  const { t, progress } = useApp();
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CONTINENTS.map((c) => {
        const p = continentProgress(progress, c);
        return (
          <Link key={c} href={`/continents/${c}`} className="card card-hover p-4">
            <h2 className="text-lg font-bold">{t(`continent.${c}`)}</h2>
            <p className="mb-2 text-sm text-muted">{p.total ? t("explore.count", { done: p.done, total: p.total }) : t("explore.science")}</p>
            {p.total > 0 && <ProgressBar value={p.done / p.total} label={t(`continent.${c}`)} />}
          </Link>
        );
      })}
    </div>
  );
}
