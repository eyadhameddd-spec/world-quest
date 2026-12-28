"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/ui";
import { emptyProgress } from "@/features/progression/progression";
import { useApp } from "@/hooks/useApp";
import { save } from "@/lib/utils/storage";

const Toggle = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
  <button className={`btn ${on ? "btn-primary" : "btn-ghost"}`} aria-pressed={on} onClick={onClick}>{label}</button>
);

export default function Settings() {
  const { t, locale, setLocale, sound, setSound, update, user } = useApp();
  const [done, setDone] = useState(false);
  return (
    <div className="max-w-xl space-y-4">
      <PageHeader title={t("set.title")} />
      <section className="card flex flex-wrap items-center justify-between gap-2 p-4">
        <h2>{t("set.language")}</h2>
        <div className="flex gap-2"><Toggle on={locale === "en"} label="English" onClick={() => setLocale("en")} /><Toggle on={locale === "ar"} label="العربية" onClick={() => setLocale("ar")} /></div>
      </section>
      <section className="card flex flex-wrap items-center justify-between gap-2 p-4">
        <h2>{t("set.sound")}</h2>
        <Toggle on={sound} label={t(sound ? "set.on" : "set.off")} onClick={() => setSound(!sound)} />
      </section>
      <section className="card flex flex-wrap items-center justify-between gap-2 p-4">
        <Link href="/auth" className="text-blue underline">{t("auth.title")}</Link>
        {!user && (
          <button className="btn btn-ghost text-orange" onClick={() => {
            if (!window.confirm(t("set.confirm"))) return;
            save("wq:session", null);
            save("wq:lastResult", null);
            update(() => emptyProgress());
            setDone(true);
          }}>{t("set.reset")}</button>
        )}
        {done && <p role="status" className="w-full text-emerald">{t("set.done")}</p>}
      </section>
    </div>
  );
}
