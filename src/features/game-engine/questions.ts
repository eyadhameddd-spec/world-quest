import { COUNTRIES, COUNTRY_BY_ID } from "@/data/countries";
import { CURATED } from "@/data/questions/trivia";
import shapes from "@/data/generated/shapes.json";
import type { Country, Difficulty, Question, SessionConfig, Text } from "@/types";
import { createRng, shuffle, type Rng } from "./rng";

export const SHAPES = shapes as Record<string, string>;
export const ROUND_LENGTH = 10;

/** Flags that look (nearly) identical are never offered together. */
const LOOKALIKES = [["td", "ro"], ["id", "mc"]];
const TRANSCONTINENTAL = ["ru", "tr", "kz", "eg", "az", "ge", "cy", "id", "am", "tl"];

const TIERS: Record<Difficulty, Difficulty[]> = { easy: ["easy"], medium: ["easy", "medium"], hard: ["medium", "hard"] };

/** Three distractors, preferring the same region, then the same continent. */
function distractors<T>(rng: Rng, target: Country, value: (c: Country) => T, key: (v: T) => string, allowed: (c: Country) => boolean = () => true): T[] {
  const near = [
    COUNTRIES.filter((c) => c.region.en === target.region.en),
    COUNTRIES.filter((c) => c.continent === target.continent),
    COUNTRIES,
  ];
  const seen = new Set([key(value(target))]);
  const out: T[] = [];
  for (const pool of near) {
    for (const c of shuffle(rng, pool)) {
      if (out.length === 3) return out;
      if (c.id === target.id || !allowed(c)) continue;
      const v = value(c);
      if (seen.has(key(v))) continue;
      seen.add(key(v));
      out.push(v);
    }
  }
  return out;
}

const option = (id: string, label: Text) => ({ id, label });

function countryQuestion(rng: Rng, kind: "flag" | "capital" | "shape", c: Country): Question {
  if (kind === "capital") {
    const own = new Set([c.capital.en, ...c.altCapitals]);
    const others = distractors(rng, c, (x) => x, (x) => x.capital.en, (x) => x.capitalQuiz && !own.has(x.capital.en));
    return {
      id: `capital:${c.id}`, kind, countryId: c.id, answerId: c.id,
      prompt: { en: `What is the capital of ${c.name.en}?`, ar: `ما عاصمة ${c.name.ar}؟` },
      options: shuffle(rng, [c, ...others]).map((x) => option(x.id, x.capital)),
    };
  }
  const twins = LOOKALIKES.find((p) => p.includes(c.id)) ?? [];
  const others = distractors(rng, c, (x) => x, (x) => x.id, (x) => kind !== "flag" || !twins.includes(x.id));
  return {
    id: `${kind}:${c.id}`, kind, countryId: c.id, answerId: c.id,
    prompt: kind === "flag"
      ? { en: "Which country does this flag belong to?", ar: "لأي دولة ينتمي هذا العلم؟" }
      : { en: "Which country has this shape?", ar: "ما الدولة التي لها هذا الشكل؟" },
    options: shuffle(rng, [c, ...others]).map((x) => option(x.id, x.name)),
  };
}

function currencyQuestion(rng: Rng, c: Country): Question {
  const cur = c.currencies[0];
  const others = distractors(rng, c, (x) => x.currencies[0], (v) => v.en, (x) => !x.currencies.some((y) => c.currencies.some((z) => z.code === y.code)));
  return {
    id: `currency:${c.id}`, kind: "trivia", countryId: c.id, answerId: cur.code,
    prompt: { en: `What is the currency of ${c.name.en}?`, ar: `ما عملة ${c.name.ar}؟` },
    options: shuffle(rng, [cur, ...others]).map((x) => option(x.code, x)),
  };
}

function borderQuestion(rng: Rng, c: Country): Question {
  const answer = COUNTRY_BY_ID.get(shuffle(rng, c.neighbours)[0].toLowerCase())!;
  const excluded = new Set([c.iso2, ...c.neighbours]);
  const others = distractors(rng, answer, (x) => x, (x) => x.id, (x) => !excluded.has(x.iso2));
  return {
    id: `border:${c.id}`, kind: "trivia", countryId: c.id, answerId: answer.id,
    prompt: { en: `Which of these shares a land border with ${c.name.en}?`, ar: `أي من هذه الدول لها حدود برية مع ${c.name.ar}؟` },
    options: shuffle(rng, [answer, ...others]).map((x) => option(x.id, x.name)),
  };
}

function triviaPool(rng: Rng, config: SessionConfig, pool: Country[]): Question[] {
  const curated: Question[] = config.continent ? [] : CURATED.filter((q) => q.difficulty === config.difficulty).map((q) => ({
    id: q.id, kind: "trivia", countryId: null, prompt: q.question, answerId: "0",
    options: shuffle(rng, q.options.map((label, i) => option(String(i), label))),
  }));
  const generated = shuffle(rng, pool).map((c, i) => {
    if (i % 3 === 1 && c.neighbours.length && !["il", "ps", "ma"].includes(c.id)) return borderQuestion(rng, c);
    if (i % 3 === 2 && !TRANSCONTINENTAL.includes(c.id) && !config.continent) return continentQuestion(rng, c);
    return currencyQuestion(rng, c);
  });
  const half = Math.ceil(ROUND_LENGTH / 2);
  return shuffle(rng, [...shuffle(rng, curated).slice(0, half), ...generated.slice(0, ROUND_LENGTH)]);
}

const CONTINENT_NAMES: Record<string, Text> = {
  africa: { en: "Africa", ar: "أفريقيا" }, asia: { en: "Asia", ar: "آسيا" }, europe: { en: "Europe", ar: "أوروبا" },
  "north-america": { en: "North America", ar: "أمريكا الشمالية" }, "south-america": { en: "South America", ar: "أمريكا الجنوبية" }, oceania: { en: "Oceania", ar: "أوقيانوسيا" },
};

function continentQuestion(rng: Rng, c: Country): Question {
  const others = shuffle(rng, Object.keys(CONTINENT_NAMES).filter((k) => k !== c.continent)).slice(0, 3);
  return {
    id: `continent:${c.id}`, kind: "trivia", countryId: c.id, answerId: c.continent,
    prompt: { en: `Which continent is ${c.name.en} in?`, ar: `في أي قارة تقع ${c.name.ar}؟` },
    options: shuffle(rng, [c.continent as string, ...others]).map((k) => option(k, CONTINENT_NAMES[k])),
  };
}

/** Deterministic for a given (config, seed), so a session can be resumed or re-checked on the server. */
export function generateQuestions(config: SessionConfig, seed: number): Question[] {
  const rng = createRng(seed);
  const inScope = COUNTRIES.filter((c) => !config.continent || c.continent === config.continent);
  const tiered = inScope.filter((c) => TIERS[config.difficulty].includes(c.difficulty));
  // Small continent/tier combinations fall back to the whole continent.
  const pool = tiered.length >= ROUND_LENGTH ? tiered : inScope;
  const take = (kind: "flag" | "capital" | "shape", list: Country[], n: number) =>
    shuffle(rng, list).slice(0, n).map((c) => countryQuestion(rng, kind, c));

  switch (config.mode) {
    case "flags":
      return take("flag", pool, ROUND_LENGTH);
    case "capitals":
      return take("capital", pool.filter((c) => c.capitalQuiz), ROUND_LENGTH);
    case "shapes": {
      const drawable = pool.filter((c) => SHAPES[c.id]);
      return take("shape", drawable.length >= ROUND_LENGTH ? drawable : inScope.filter((c) => SHAPES[c.id]), ROUND_LENGTH);
    }
    case "trivia":
      return triviaPool(rng, config, pool).slice(0, ROUND_LENGTH);
    case "rush":
      return shuffle(rng, [...take("flag", pool, 60), ...take("capital", pool.filter((c) => c.capitalQuiz), 60)]);
  }
}
