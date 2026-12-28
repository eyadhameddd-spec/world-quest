# Data provenance

Scope: 193 UN member states plus Palestine and Vatican City (195).

| Data | Source |
| --- | --- |
| Names, ISO codes, capitals, currencies, languages, coordinates, area, borders | `world-countries` (mledoze/countries, ODbL) |
| Borders and silhouettes | `world-atlas` 10m and 50m (Natural Earth, public domain) |
| Flags | `flag-icons` (MIT) |
| Arabic currency and language names | CLDR, through the JavaScript `Intl` API |
| Arabic capital names, landmarks, trivia, region names | Written by hand for this project (in `scripts/curated.mjs` and `src/data/questions/trivia.ts`) |

**Review status:** the hand-written content and the upstream values have not been checked country by country against official sources. Have someone review capitals, Arabic spellings and trivia before a public release.

## Corrections applied on top of the dataset

- Equatorial Guinea: capital Ciudad de la Paz (moved January 2026).
- Bulgaria: euro (from 1 January 2026).
- Currency fixes for Cuba, Micronesia, Kiribati, Tuvalu, Sierra Leone, Zimbabwe and Palestine.
- Notes for countries with several or contested capitals.

## Choices you might change

- Transcontinental countries get one continent: Russia in Europe; Türkiye, Kazakhstan, Cyprus and the Caucasus in Asia; Egypt in Africa.
- Jerusalem's status is disputed, so Israel and Palestine are never asked in the capital quiz; their pages say so.
- Silhouettes are not used where outlines are disputed (Israel, Palestine, Morocco, Somalia, Cyprus, Serbia).
- Map outlines follow Natural Earth's de facto boundaries and imply no position. Territories outside the 195 are drawn but not counted.
- Oceania and other silhouettes show the mainland or main island group, without distant overseas territories.
