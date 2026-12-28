"use client";
/* eslint-disable react-hooks/set-state-in-effect -- shows a loading state when the period changes */
import { useEffect, useState } from "react";
import { Empty, PageHeader, Skeleton } from "@/components/ui";
import { levelInfo } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import { supabase } from "@/lib/supabase/client";

type Period = "all" | "week" | "month";
interface Row { user_id: string; username: string; avatar: string; xp: number; countries: number }

/** UTC start of the week (Monday) or month, matching the SQL function. */
function periodStart(period: Period, now = new Date()) {
  if (period === "all") return 0;
  if (period === "month") return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - ((now.getUTCDay() + 6) % 7));
}

export default function Leaderboard() {
  const { t, progress, user } = useApp();
  const [period, setPeriod] = useState<Period>("all");
  const [remote, setRemote] = useState<Row[] | "loading" | "error">(supabase ? "loading" : []);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    let stale = false;
    setRemote("loading");
    supabase.rpc("leaderboard", { period }).then(({ data, error }) => !stale && setRemote(error ? "error" : (data as Row[])));
    return () => { stale = true; };
  }, [period, attempt]);

  const localXp = period === "all" ? progress.xp : progress.history.filter((h) => h.at >= periodStart(period)).reduce((s, h) => s + h.xp, 0);
  const rows: Row[] = supabase
    ? Array.isArray(remote) ? remote : []
    : localXp > 0 ? [{ user_id: "local", username: `${progress.username} · ${t("lb.you")}`, avatar: progress.avatar, xp: localXp, countries: progress.discovered.length }] : [];

  return (
    <>
      <PageHeader title={t("lb.title")} sub={t(supabase ? "lb.validated" : "lb.local")} />
      <div className="mb-4 flex flex-wrap gap-2">
        {([["all", "lb.global"], ["week", "lb.weekly"], ["month", "lb.monthly"]] as const).map(([p, k]) => (
          <button key={p} className={`btn ${period === p ? "btn-primary" : "btn-ghost"}`} aria-pressed={period === p} onClick={() => setPeriod(p)}>{t(k)}</button>
        ))}
      </div>
      {remote === "loading" ? <Skeleton /> : remote === "error" ? (
        <div role="alert" className="card p-6 text-center"><p>{t("err.title")}</p><button className="btn btn-primary mt-3" onClick={() => setAttempt((n) => n + 1)}>{t("err.retry")}</button></div>
      ) : rows.length === 0 ? <Empty text={t("lb.empty")} href="/games" action={t("nav.games")} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-muted"><tr>{["#", t("lb.player"), "XP", ...(period === "all" ? [t("stat.level")] : []), t("stat.countries")].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.user_id} className={`border-t border-line ${r.user_id === user?.id ? "bg-blue/10" : ""}`}>
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3">{r.avatar} {r.username}</td>
                  <td className="p-3 tabular-nums">{r.xp}</td>
                  {period === "all" && <td className="p-3">{levelInfo(Number(r.xp)).level}</td>}
                  <td className="p-3">{r.countries}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
