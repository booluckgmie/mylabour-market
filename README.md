# MY Labour Market Index (MY-LMI)

Dashboard for Malaysia's labour market: salary index, tightness, business/consumer sentiment, state-level scores and the advertised-vs-actual wage gap.

- **Live data:** monthly Labour Force Survey from OpenDOSM (`api.data.gov.my`, dataset `lfs_month`), fetched in the browser.
- **Snapshot data (2020–2024):** `src/data/lmi.json` (wages, vacancies, BCI/CCI, state scores).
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
```

MY-LMI = 35% Salary + 25% Employment + 20% Tightness + 20% Sentiment.
