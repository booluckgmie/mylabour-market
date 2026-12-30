# MY Labour Market Index (MY-LMI)

Dashboard for Malaysia's labour market: salary index, tightness, business/consumer sentiment, state-level scores and the advertised-vs-actual wage gap.

- **Live data:** monthly Labour Force Survey from OpenDOSM (`api.data.gov.my`, dataset `lfs_month`), fetched in the browser.
- **Official wages:** `src/data/official.json`, DOSM wages 2020–2025 by industry, occupation and state, plus quarterly state unemployment. Refresh with `npm run data`.
- **Formal sector wages (June 2026):** `src/data/formal.json`, copied by hand from the DOSM release.
- **Snapshot data (2020–2024):** `src/data/lmi.json` (composite index, vacancies, BCI/CCI, state scores). Its salary series does not match the DOSM wages above.
- **Simulated:** advertised salary by occupation and state. Replace with a SEEK / JobStreet feed before relying on the wage-gap numbers.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Deploy

Vercel: import this repo. The framework preset is Vite, build command `npm run build`, output `dist` (already set in `vercel.json`).

## Structure

```
src/
  App.jsx            shell and tabs
  tabs/              Overview, Salary, Tightness, Sentiment, Gis, Gap, Method
  components/ui.jsx  gauge, KPI card, map, tooltips
  hooks/useLiveLfs.js  OpenDOSM fetch
  data/lmi.json      2020–2024 snapshot
  data/official.json DOSM wages (generated)
  data/formal.json   DOSM formal sector, June 2026
```

MY-LMI = 35% Salary + 25% Employment + 20% Tightness + 20% Sentiment.
