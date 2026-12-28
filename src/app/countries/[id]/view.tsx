"use client";
import Link from "next/link";
import { Flag } from "@/components/ui";
import { COUNTRIES, COUNTRY_BY_ID } from "@/data/countries";
import { SHAPES } from "@/features/game-engine/questions";
import { useApp } from "@/hooks/useApp";

export function CountryView({ id }: { id: string }) {
  const { t, tx, locale, progress, update } = useApp();
  const c = COUNTRY_BY_ID.get(id)!;
  const learned = progress.learned.includes(id);
  const discovered = progress.discovered.includes(id);
  const num = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en");
  const rank = 1 + COUNTRIES.filter((x) => x.area > c.area).length;
  const list = (items: string[]) => items.join(locale === "ar" ? "، " : ", ");
  const rows: [string, string][] = [
    [t("country.capital"), tx(c.capital)],
    [t("country.currency"), list(c.currencies.map((x) => `${tx(x)} (${x.code})`))],
    [t("country.languages"), list(c.languages.map(tx))],
    [t("country.region"), `${tx(c.region)} · ${t(`continent.${c.continent}`)}`],
    [t("country.area"), `${num.format(c.area)} km²`],
    [t("country.location"), `${num.format(c.lat)}°, ${num.format(c.lng)}°`],
  ];

  return (
    <article className="space-y-5">
      <header className="flex flex-wrap items-center gap-4">
        <Flag id={c.id} alt={tx(c.name)} className="w-32" />
        <div className="me-auto">
          <h1 className="text-3xl font-bold">{tx(c.name)}</h1>
          <p className="text-muted" dir="ltr">{c.iso2} · {c.iso3}</p>
          <p className={discovered ? "text-emerald" : "text-sm text-muted"}>{t(discovered ? "country.discovered" : "country.notDiscovered")}</p>
        </div>
        <button className={`btn ${learned ? "btn-ghost" : "btn-primary"}`} aria-pressed={learned}
          onClick={() => update((p) => ({ ...p, learned: learned ? p.learned.filter((x) => x !== id) : [...p.learned, id] }))}>
          {learned ? `✓ ${t("country.learned")}` : t("country.learn")}
        </button>
      </header>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(([k, v]) => <div key={k} className="card p-4"><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      {c.note && <p className="card border-orange/50 p-4 text-sm">{tx(c.note)}</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="card p-4">
          <h2 className="mb-2 font-bold">{t("country.facts")}</h2>
          <ul className="space-y-1 text-muted">
            <li>{t("fact.desc", { name: tx(c.name), region: tx(c.region) })}</li>
            {c.landlocked && <li>{t("fact.landlocked")}</li>}
            <li>{c.neighbours.length ? t("fact.borders", { n: c.neighbours.length }) : t("fact.island")}</li>
            <li>{t("fact.rank", { n: rank })}</li>
          </ul>
          <h2 className="mb-2 mt-4 font-bold">{t("country.landmarks")}</h2>
          {c.landmarks.length ? <ul className="list-inside list-disc">{c.landmarks.map((l) => <li key={l.en}>{tx(l)}</li>)}</ul> : <p className="text-sm text-muted">{t("country.noLandmarks")}</p>}
        </section>
        <section className="card p-4">
          {SHAPES[c.id] && <svg viewBox="0 0 200 200" role="img" aria-label={t("country.shape")} className="mx-auto h-48 w-48"><path d={SHAPES[c.id]} fill="#3b82f6" /></svg>}
          <h2 className="mb-2 font-bold">{t("country.neighbours")}</h2>
          <div className="flex flex-wrap gap-2">
            {c.neighbours.map((n) => { const x = COUNTRY_BY_ID.get(n.toLowerCase())!; return <Link key={n} href={`/countries/${x.id}`} className="btn btn-ghost !min-h-9 text-sm">{tx(x.name)}</Link>; })}
            {!c.neighbours.length && <p className="text-muted">{t("country.noNeighbours")}</p>}
          </div>
          <a className="mt-4 inline-block text-blue underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/#map=5/${c.lat}/${c.lng}`}>{t("country.map")}</a>
        </section>
      </div>
    </article>
  );
}
