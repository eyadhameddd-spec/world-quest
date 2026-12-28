"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import map from "@/data/generated/worldmap.json";
import { useApp } from "@/hooks/useApp";
import { CONTINENTS, type ContinentId } from "@/types";

const features = map as { id: string | null; continent: ContinentId | null; d: string }[];

/** Clickable continents; discovered countries are tinted emerald. */
export default function WorldMap() {
  const { t, progress } = useApp();
  const router = useRouter();
  const [hover, setHover] = useState<ContinentId | null>(null);
  const found = new Set(progress.discovered);

  return (
    <div className="card overflow-hidden p-2" dir="ltr">
      <svg viewBox="0 0 960 500" className="w-full" role="group" aria-label={t("explore.hint")}>
        {CONTINENTS.map((c) => (
          <g key={c} role="link" tabIndex={0} aria-label={t(`continent.${c}`)} data-continent={c}
            className="cursor-pointer outline-none"
            onClick={() => router.push(`/continents/${c}`)}
            onKeyDown={(e) => e.key === "Enter" && router.push(`/continents/${c}`)}
            onMouseEnter={() => setHover(c)} onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(c)} onBlur={() => setHover(null)}>
            {features.filter((f) => f.continent === c).map((f, i) => (
              <path key={i} d={f.d} stroke="#0a0f1e" strokeWidth={0.5}
                fill={f.id && found.has(f.id) ? (hover === c ? "#34d399" : "#10b981") : hover === c ? "#3b82f6" : "#2a3450"} />
            ))}
          </g>
        ))}
        {features.filter((f) => !f.continent).map((f, i) => <path key={i} d={f.d} fill="#1b2236" />)}
      </svg>
      <p className="h-6 text-center text-sm text-muted" aria-live="polite">{hover ? t(`continent.${hover}`) : t("explore.hint")}</p>
    </div>
  );
}
