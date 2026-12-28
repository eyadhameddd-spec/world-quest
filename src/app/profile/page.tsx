"use client";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { Empty, PageHeader, Stat } from "@/components/ui";
import { activeStreak, levelInfo } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";

const AVATARS = ["🧭", "🌍", "🗺️", "🐪", "🦅", "🐬", "🏔️", "🚀"];
const nameSchema = z.string().trim().min(2).max(20);

export default function Profile() {
  const { t, locale, progress: p, update, user } = useApp();
  const [name, setName] = useState(p.username);
  const [status, setStatus] = useState<"" | "saved" | "invalid">("");
  const [now] = useState(() => Date.now());
  const answered = p.history.reduce((s, h) => s + h.total, 0);
  const correct = p.history.reduce((s, h) => s + h.correct, 0);

  return (
    <div className="space-y-5">
      <PageHeader title={t("profile.title")} />
      <form className="card space-y-3 p-4" onSubmit={(e) => {
        e.preventDefault();
        const parsed = nameSchema.safeParse(name);
        if (parsed.success) update((x) => ({ ...x, username: parsed.data }));
        setStatus(parsed.success ? "saved" : "invalid");
      }}>
        <label className="block">{t("profile.username")}<input className="input mt-1" value={name} maxLength={20} onChange={(e) => { setName(e.target.value); setStatus(""); }} /></label>
        <fieldset>
          <legend>{t("profile.avatar")}</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {AVATARS.map((a) => <button type="button" key={a} aria-pressed={p.avatar === a} onClick={() => update((x) => ({ ...x, avatar: a }))} className={`btn btn-ghost text-xl ${p.avatar === a ? "!border-blue bg-blue/20" : ""}`}>{a}</button>)}
          </div>
        </fieldset>
        <button className="btn btn-primary">{t("profile.save")}</button>
        <p role="status" className={status === "invalid" ? "text-orange" : "text-emerald"}>{status && t(status === "saved" ? "profile.saved" : "profile.invalid")}</p>
        {!user && <Link href="/auth" className="text-blue underline">{t("auth.title")}</Link>}
      </form>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label={t("stat.xp")} value={p.xp} />
        <Stat label={t("stat.level")} value={levelInfo(p.xp).level} />
        <Stat label={t("stat.streak")} value={activeStreak(p, now)} />
        <Stat label={t("stat.discovered")} value={p.discovered.length} />
        <Stat label={t("ach.title")} value={Object.keys(p.achievements).length} />
        <Stat label={t("stat.accuracy")} value={answered ? `${Math.round((correct / answered) * 100)}%` : "—"} />
      </div>

      <section>
        <h2 className="mb-2 font-bold">{t("profile.history")}</h2>
        {p.history.length === 0 ? <Empty text={t("dash.noActivity")} href="/games" action={t("nav.games")} /> : (
          <ul className="card divide-y divide-line">
            {p.history.slice(0, 30).map((h) => (
              <li key={h.id} className="flex flex-wrap justify-between gap-2 p-3 text-sm">
                <span>{t(`mode.${h.mode}`)}</span>
                <span className="text-muted">{new Date(h.at).toLocaleDateString(locale)} · <span dir="ltr">{h.correct}/{h.total} · {h.xp} XP</span></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
