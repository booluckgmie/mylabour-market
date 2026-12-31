# MY Labour Market Index

Malaysia's job market as one score out of 100, built from Department of Statistics Malaysia (DOSM) data. React + Vite, no backend.

- **Today:** the score for 2020-2025, plus a 2026 estimate, over a city scene whose weather follows it.
- **My pay:** compare your salary with the median nationally, in your industry and in your state.
- **States:** a map and ranking of median pay and unemployment for 16 states and territories. Basemaps: Esri Streets (default), Esri Light Gray, OpenTopoMap and OSM Standard, none needing a key. OSM Standard needs the page to be served from a web server.
- **Trends:** summary, pay, jobs, business confidence, the wage gap (simulated adverts) and an archive of the earlier prototype's figures.
- **Method:** the formulas, the sources and sliders to change the weights.
- Light and dark view, first-visit tour, phone layout.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build    # output in dist/
```

## Put it on GitHub and Vercel

1. Merge this branch into `main` on GitHub.
2. In Vercel choose **Add New > Project** and import `booluckgmie/mylabour-market`.
3. Keep the detected settings (framework Vite, build `npm run build`, output `dist`) and select **Deploy**.

No environment variables are needed. Each later push to `main` redeploys.

## The score

| Factor | Weight | Measure | Scores 0 | Scores 100 |
|---|---|---|---|---|
| Pay | 35% | Mean wage growth after inflation | -5% | +5% |
| Jobs | 25% | Unemployment rate | 6% | 2% |
| Openings | 20% | Private sector vacancies per unemployed person | 0 | 0.5 |
| Business mood | 20% | DOSM business confidence, year average | -15 | +15 |

| Year | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026* |
|---|---|---|---|---|---|---|---|
| Score | 20 | 43 | 64 | 73 | 77 | 73 | 74 |

\*2026 is an estimate from January to September. DOSM has not published the 2026 annual wage survey, so the pay factor uses the formal sector median (June 2026, up 4.75% on a year earlier) against January to September inflation.

The weights and anchor points are choices made for this app, not a DOSM standard. Edit them in `src/lib/score.js`.

## Data

| File | Content | How to update |
|---|---|---|
| `src/data/official.json` | Wages, CPI, unemployment, state figures | `npm run data` |
| `src/data/quarterly.json` | Vacancies, jobs created and business confidence by quarter | By hand from DOSM releases |
| `src/data/formal.json` | Formal sector wages, June 2026 | By hand from the DOSM release |

The latest monthly unemployment rate is also fetched in the browser from `api.data.gov.my`.

Business confidence for 2023 and 2024 comes from DOSM and Bernama coverage found by web search, because those DOSM PDFs did not download. Check them against the DOSM releases before citing the 2023 or 2024 score.

## Folder tree

```
mylabour-market/
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
├── vite.config.js
├── docs/
│   └── DESIGN.md           layout, components, tokens
├── scripts/
│   └── fetch-data.mjs      refreshes official.json
├── test/
│   └── score.test.js
└── src/
    ├── main.jsx
    ├── App.jsx             views, navigation, theme, tour
    ├── styles.css          tokens, layout, motion
    ├── components/
    │   ├── Charts.jsx   lines, columns, bars, dumbbell and dial
    │   ├── Scene.jsx
    │   ├── StateMap.jsx    Leaflet map and layer switcher
    │   └── Tutorial.jsx
    ├── views/
    │   ├── Today.jsx
    │   ├── MyPay.jsx
    │   ├── States.jsx
    │   ├── Trends.jsx
    │   └── How.jsx
    ├── hooks/
    │   ├── useCountUp.js
    │   ├── useLiveLfs.js
    │   └── useTheme.js
    ├── lib/
    │   └── score.js
    └── data/
        ├── official.json
        ├── quarterly.json
        ├── state-coords.json
        ├── prototype.json   earlier figures, shown as an archive
        └── formal.json
```
