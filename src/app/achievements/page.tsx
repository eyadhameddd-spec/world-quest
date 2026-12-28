"use client";
import { PageHeader, ProgressBar } from "@/components/ui";
import { ACHIEVEMENTS } from "@/data/achievements";
import { useApp } from "@/hooks/useApp";

export default function Achievements() {
  const { t, progress } = useApp();
  return (
    <>
      <PageHeader title={t("ach.title")} sub={`${Object.keys(progress.achievements).length}/${ACHIEVEMENTS.length}`} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const done = Boolean(progress.achievements[a.id]);
          const value = done ? a.target : Math.min(a.target, a.value(progress));
          const key = `ach.${a.id}` as "ach.first-explorer";
          return (
            <section key={a.id} className={`card p-4 ${done ? "border-emerald" : ""}`}>
              <h2 className="font-bold">{done ? "🏅" : "🔒"} {t(key)}</h2>
              <p className="mb-3 text-sm text-muted">{t(`${key}.d`)}</p>
              <ProgressBar value={value / a.target} label={t(key)} />
              <p className="mt-1 text-sm text-muted">{done ? t("ach.unlocked") : <span dir="ltr">{value}/{a.target}</span>}</p>
            </section>
          );
        })}
      </div>
    </>
  );
}
