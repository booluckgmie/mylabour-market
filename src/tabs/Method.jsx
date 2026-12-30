import { P } from '../theme.js';
import { InfoCard } from '../components/ui.jsx';

export default function Method() {
  return (
    <>
      <InfoCard icon="🗄️" title="Data Sources" color={P.teal} items={[
        'Live: LFS Monthly (lfs_month), fetched in the browser from api.data.gov.my (last 36 months)',
        'Official wages 2020–2025: wages_sector, wages_industry, wages_occupation, wages_state; state unemployment: lfs_qtr_state (refresh with npm run data)',
        'Formal sector wages June 2026: DOSM release, entered by hand in src/data/formal.json',
        'Snapshot 2020–2024: composite index, vacancies, state scores',
        'BCI: DOSM Business Conditions Index, quarterly (50 = neutral)',
        'CCI: DOSM Consumer Confidence Index, quarterly (100 = neutral)',
        'Advertised salary by occupation × state is simulated; replace with a SEEK / JobStreet data feed',
      ]} />
      <InfoCard icon="⚙️" title="ETL Pipeline (prototype)" color={P.amber} items={[
        'Fetch OpenDOSM datasets: GET api.data.gov.my/data-catalogue?id=<id>&limit=2000',
        'Transform with DuckDB SQL, output Parquet and JSON, merged into one master file',
        'The bundled 2020–2024 snapshot in src/data/lmi.json is the output of that pipeline; official.json is written by scripts/fetch-data.mjs',
        'Planned: scheduled GitHub Action that refreshes lmi.json monthly and triggers a Vercel redeploy',
      ]} />
      <InfoCard icon="📐" title="Index Methodology" color={P.indigo} items={[
        'Salary Index: DOSM mean monthly wage / 2021 mean × 100',
        'The 2020–2024 composite still uses the earlier sector-weighted salary series',
        'Tightness: total_vacancies ÷ unemployed_persons (Beveridge-style)',
        'BCI Score: (BCI − 25) / 45 × 100 · CCI Score: (CCI − 55) / 75 × 100',
        'MY-LMI = 35% Salary + 25% Employment + 20% Tightness + 20% Sentiment',
        'State LMI = 40% Employment + 35% Relative Salary + 25% Participation',
        'Wage Gap: (advertised_median − actual_median) / actual_median × 100',
      ]} />
      <InfoCard icon="🗺️" title="GIS Extension" color={P.green} items={[
        'State centroids are hardcoded; production should use GeoJSON boundary polygons',
        'state_lmi_score maps directly to a choropleth fill scale',
        'Option: Leaflet or MapLibre with TopoJSON for Malaysian state boundaries',
        'Planned: MSIC code × mukim disaggregation (DOSM sub-state units)',
      ]} />
      <InfoCard icon="🚀" title="Production Roadmap" color={P.coral} items={[
        'Done: live monthly LFS panel from OpenDOSM',
        'Done: official wages updated to 2025',
        'Next: add vacancies and BCI/CCI for 2025–2026 so the composite index can be recalculated',
        'Replace the simulated advertised-salary feed with SEEK or JobStreet data',
        'Add a nowcasting model (Prophet / ARIMA) for the next two quarters',
        'Stack: React · Recharts · Vite · Vercel',
      ]} />
    </>
  );
}
