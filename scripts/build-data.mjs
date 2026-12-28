// Generates src/data/generated/* and public/flags from pinned npm datasets.
import { mkdirSync, writeFileSync, copyFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoPath, geoMercator, geoNaturalEarth1, geoArea, geoCentroid, geoDistance } from "d3-geo";
import { feature } from "topojson-client";
import { CAPITALS_AR, OVERRIDES, NO_CAPITAL_QUIZ, NO_SHAPE_QUIZ, EASY, LANDMARKS } from "./curated.mjs";

const require = createRequire(import.meta.url);
const json = (p) => JSON.parse(readFileSync(require.resolve(p), "utf8"));
const all = json("world-countries/countries.json");
const fine = json("world-atlas/countries-10m.json");
const coarse = json("world-atlas/countries-50m.json");

const arRegion = new Intl.DisplayNames(["ar"], { type: "region" });
const arCur = new Intl.DisplayNames(["ar"], { type: "currency" });
const enCur = new Intl.DisplayNames(["en"], { type: "currency" });
const arLang = new Intl.DisplayNames(["ar"], { type: "language", fallback: "none" });

const capsAr = Object.fromEntries(CAPITALS_AR.split("|").map((s) => s.split(":")));

function continentOf(c) {
  if (c.region === "Antarctic") return "antarctica";
  if (c.region === "Americas") return c.subregion === "South America" ? "south-america" : "north-america";
  if (c.cca2 === "CY") return "asia";
  return c.region.toLowerCase();
}

const SUBREGION_AR = {
  "Northern Africa": "شمال أفريقيا", "Western Africa": "غرب أفريقيا", "Eastern Africa": "شرق أفريقيا", "Middle Africa": "وسط أفريقيا", "Southern Africa": "الجنوب الأفريقي",
  "Western Asia": "غرب آسيا", "Central Asia": "آسيا الوسطى", "Southern Asia": "جنوب آسيا", "Eastern Asia": "شرق آسيا", "South-Eastern Asia": "جنوب شرق آسيا",
  "Northern Europe": "شمال أوروبا", "Western Europe": "غرب أوروبا", "Southern Europe": "جنوب أوروبا", "Eastern Europe": "شرق أوروبا", "Central Europe": "وسط أوروبا", "Southeast Europe": "جنوب شرق أوروبا",
  "North America": "أمريكا الشمالية", "Central America": "أمريكا الوسطى", Caribbean: "الكاريبي", "South America": "أمريكا الجنوبية",
  "Australia and New Zealand": "أستراليا ونيوزيلندا", Melanesia: "ميلانيزيا", Micronesia: "ميكرونيزيا", Polynesia: "بولينيزيا",
};

const sovereign = all.filter((c) => c.unMember || c.cca2 === "PS" || c.cca2 === "VA");
const byCca3 = Object.fromEntries(all.map((c) => [c.cca3, c]));

const countries = sovereign.map((c) => {
  const o = OVERRIDES[c.cca2] ?? {};
  const capital = o.capital ?? c.capital[0];
  if (!capsAr[c.cca2]) throw new Error("No Arabic capital for " + c.cca2);
  const continent = continentOf(c);
  const nameEn = c.cca2 === "VA" ? "Vatican City" : c.name.common;
  const nameAr = c.cca2 === "PS" ? "فلسطين" : (c.translations.ara?.common ?? arRegion.of(c.cca2));
  const currencies = (o.currencies ?? Object.keys(c.currencies)).map((code) => ({ code, en: enCur.of(code), ar: arCur.of(code) }));
  const languages = Object.entries(c.languages).map(([code, en]) => ({ code, en, ar: arLang.of(code) ?? en }));
  const subregionAr = SUBREGION_AR[c.subregion];
  if (!subregionAr) throw new Error("No Arabic subregion " + c.subregion);
  const neighbours = c.borders.map((b) => byCca3[b]).filter((n) => n && sovereign.includes(n)).map((n) => n.cca2);
  return {
    id: c.cca2.toLowerCase(), iso2: c.cca2, iso3: c.cca3, num: c.ccn3,
    name: { en: nameEn, ar: nameAr },
    capital: { en: capital, ar: capsAr[c.cca2] },
    altCapitals: o.alt ?? [],
    note: o.note ? { en: o.note[0], ar: o.note[1] } : null,
    continent, region: { en: c.subregion, ar: subregionAr },
    currencies, languages,
    lat: c.latlng[0], lng: c.latlng[1], area: c.area, landlocked: c.landlocked, neighbours,
    landmarks: (LANDMARKS[c.cca2] ?? []).map(([en, ar]) => ({ en, ar })),
    difficulty: EASY.includes(c.cca2) ? "easy" : c.area < 30000 ? "hard" : "medium",
    capitalQuiz: !NO_CAPITAL_QUIZ.includes(c.cca2),
  };
}).sort((a, b) => a.name.en.localeCompare(b.name.en));

// ---------- geometry ----------
const fineFeatures = feature(fine, fine.objects.countries).features;
const thin = (d, min) => d.split(/(?=M)/).map((ring) => {
  let last = null;
  return ring.replace(/([ML])(-?[\d.]+),(-?[\d.]+)/g, (m, cmd, x, y) => {
    if (cmd === "L" && last && Math.hypot(x - last[0], y - last[1]) < min) return "";
    last = [+x, +y];
    return m;
  });
}).join("");

/** Keep the mainland and nearby sizeable parts, so overseas territories don't shrink the silhouette. */
function mainParts(f) {
  if (f.geometry.type !== "MultiPolygon") return f;
  const parts = f.geometry.coordinates.map((coordinates) => {
    const g = { type: "Polygon", coordinates };
    return { coordinates, area: geoArea(g), center: geoCentroid(g) };
  }).sort((a, b) => b.area - a.area);
  const main = parts[0];
  const archipelago = main.area / parts.reduce((s, p) => s + p.area, 0) < 0.6;
  const kept = parts.filter((p) => {
    const dist = geoDistance(p.center, main.center);
    return p === main || (archipelago ? dist < 0.45 : dist < 0.25 && p.area > main.area * 0.01);
  });
  return { ...f, geometry: { type: "MultiPolygon", coordinates: kept.map((p) => p.coordinates) } };
}

const shapes = {};
for (const c of countries) {
  if (NO_SHAPE_QUIZ.includes(c.iso2) || c.area < 1000) continue; // tiny states are unrecognisable as silhouettes
  const matches = fineFeatures.filter((f) => f.id === c.num);
  if (!matches.length) continue;
  const biggest = matches.sort((a, b) => geoArea(b) - geoArea(a))[0];
  const f = mainParts(biggest);
  const [lon, lat] = geoCentroid(f);
  const projection = geoMercator().rotate([-lon, 0]).center([0, lat]).fitExtent([[6, 6], [194, 194]], f);
  shapes[c.id] = thin(geoPath(projection).digits(1)(f), 0.7);
}

const projection = geoNaturalEarth1().fitSize([960, 500], { type: "Sphere" });
const path = geoPath(projection).digits(1);
const byNum = Object.fromEntries(all.map((c) => [c.ccn3, c]));
const map = feature(coarse, coarse.objects.countries).features.map((f) => {
  const meta = byNum[f.id];
  const own = countries.find((c) => c.num === f.id);
  const continent = f.id === "010" ? "antarctica" : meta ? continentOf(meta) : f.properties.name === "Kosovo" ? "europe" : f.properties.name === "Somaliland" ? "africa" : null;
  return { id: own?.id ?? null, continent, d: thin(path(f) ?? "", 0.8) };
}).filter((f) => f.d);

mkdirSync("src/data/generated", { recursive: true });
mkdirSync("public/flags", { recursive: true });
writeFileSync("src/data/generated/countries.json", JSON.stringify(countries));
writeFileSync("src/data/generated/shapes.json", JSON.stringify(shapes));
writeFileSync("src/data/generated/worldmap.json", JSON.stringify(map));
for (const c of countries) copyFileSync(require.resolve(`flag-icons/flags/4x3/${c.id}.svg`), `public/flags/${c.id}.svg`);

const counts = countries.reduce((a, c) => ((a[c.continent] = (a[c.continent] ?? 0) + 1), a), {});
console.log(countries.length, "countries", counts, Object.keys(shapes).length, "shapes");
console.log("Untranslated languages:", [...new Set(countries.flatMap((c) => c.languages).filter((l) => l.ar === l.en).map((l) => l.code + " " + l.en))].join(", "));
