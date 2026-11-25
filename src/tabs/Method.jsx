import { P } from '../theme.js';
import { InfoCard } from '../components/ui.jsx';

export default function Method() {
  return (
    <>
      <InfoCard icon="🗄️" title="Data Sources" color={P.teal} items={[
        'Live: LFS Monthly (lfs_month), fetched in the browser from api.data.gov.my (last 36 months)',
        'Snapshot 2020–2024: LFS by State (lfs_state), Wages by Sector (wages_sector), Job Vacancy Survey (job_vacancy_occ)',
        'BCI: DOSM Business Conditions Index, quarterly (50 = neutral)',
        'CCI: DOSM Consumer Confidence Index, quarterly (100 = neutral)',
        'Advertised salary by occupation × state is simulated; replace with a SEEK / JobStreet data feed',
      ]} />
      <InfoCard icon="⚙️" title="ETL Pipeline (prototype)" color={P.amber} items={[
        'Fetch OpenDOSM datasets: GET api.data.gov.my/data-catalogue?id=<id>&limit=2000',
        'Transform with DuckDB SQL, output Parquet and JSON, merged into one master file',
        'The bundled 2020–2024 snapshot in src/data/lmi.json is the output of that pipeline',
        'Planned: scheduled GitHub Action that refreshes lmi.json monthly and triggers a Vercel redeploy',
      ]} />
      <InfoCard icon="📐" title="Index Methodology" color={P.indigo} items={[
        'MY-ASI: Σ(sector_wage × weight) / base_2021_wage × 100',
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
        'Next: extend live fetch to wages, vacancies and BCI/CCI so the composite index updates to 2025–2026',
        'Replace the simulated advertised-salary feed with SEEK or JobStreet data',
        'Add a nowcasting model (Prophet / ARIMA) for the next two quarters',
        'Stack: React · Recharts · Vite · Vercel',
      ]} />
    </>
  );
}
