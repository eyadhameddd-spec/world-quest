"use client";
import Link from "next/link";
import { motion } from "motion/react";
import WorldMap from "@/components/maps/WorldMap";
import { useApp } from "@/hooks/useApp";
import { CONTINENTS, MODES } from "@/types";

const H = ({ children }: { children: string }) => <h2 className="mb-4 text-xl font-bold sm:text-2xl">{children}</h2>;

export default function Landing() {
  const { t } = useApp();
  return (
    <div className="space-y-16">
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[2fr_3fr]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-semibold text-emerald">{t("landing.tag")}</p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">{t("landing.headline")}</h1>
          <p className="mt-3 text-muted">{t("landing.sub")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/games">{t("landing.start")}</Link>
            <Link className="btn btn-ghost" href="/continents">{t("landing.continents")}</Link>
          </div>
        </motion.div>
        <WorldMap />
      </section>

      <section>
        <H>{t("landing.continents")}</H>
        <div className="flex flex-wrap gap-2">
          {CONTINENTS.map((c) => <Link key={c} href={`/continents/${c}`} className="card card-hover px-4 py-2.5 font-semibold">{t(`continent.${c}`)}</Link>)}
        </div>
      </section>

      <section>
        <H>{t("landing.modes")}</H>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {MODES.map((m) => (
            <Link key={m} href="/games" className="card card-hover p-4">
              <h3 className="font-bold">{t(`mode.${m}`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`mode.${m}.d`)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <H>{t("landing.features")}</H>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(["landing.f1", "landing.f2", "landing.f3"] as const).map((k) => <li key={k} className="card p-4">{t(k)}</li>)}
        </ul>
      </section>

      <section>
        <H>{t("landing.stats")}</H>
        <div className="grid grid-cols-3 gap-3 text-center">
          {([[195, "stat.countries"], [7, "stat.continents"], [MODES.length, "stat.modes"]] as const).map(([n, k]) => (
            <div key={k} className="card p-4"><div className="text-3xl font-extrabold text-blue">{n}</div><div className="text-sm text-muted">{t(k)}</div></div>
          ))}
        </div>
      </section>

      <section>
        <H>{t("landing.how")}</H>
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(["landing.h1", "landing.h2", "landing.h3"] as const).map((k, i) => (
            <li key={k} className="card flex items-center gap-3 p-4"><span className="grid grid-cols-1 size-8 shrink-0 place-items-center rounded-full bg-blue font-bold">{i + 1}</span>{t(k)}</li>
          ))}
        </ol>
      </section>

      <section className="card bg-gradient-to-br from-blue/20 to-emerald/10 p-8 text-center">
        <h2 className="text-2xl font-bold">{t("landing.cta")}</h2>
        <p className="mt-1 text-muted">{t("landing.ctaSub")}</p>
        <Link className="btn btn-primary mt-4" href="/games">{t("landing.start")}</Link>
      </section>

      <footer className="border-t border-line pt-4 text-sm text-muted">{t("landing.footer")}</footer>
    </div>
  );
}
