import Tank from '../components/Tank.jsx';
import { useCountUp } from '../hooks/useCountUp.js';
import { FACTORS, DEFAULT_WEIGHTS, verdict } from '../lib/score.js';
import quarterly from '../data/quarterly.json';

export default function How({ row, weights, setWeights }) {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  const shown = useCountUp(row.score, 300);
  return (
    <div className="wrap page split">
      <section className="glass sticky">
        <h1>Make your own score</h1>
        <p>Care more about pay than openings? Move the sliders. The whole app updates.</p>
        <div className="compare">
          <div aria-live="polite">
            <p className="display">{shown}</p>
            <h2>{verdict(row.score).word}, {row.year}</h2>
          </div>
          <Tank level={row.score} label="Score with your weights" />
        </div>
        {FACTORS.map((f) => (
          <label key={f.id}><span className="line">{f.name}<span>{total ? Math.round((weights[f.id] / total) * 100) : 0}%</span></span>
            <input type="range" min="0" max="50" step="5" value={weights[f.id]} onChange={(e) => setWeights({ ...weights, [f.id]: Number(e.target.value) })} />
          </label>
        ))}
        <button type="button" className="ghost" onClick={() => setWeights(DEFAULT_WEIGHTS)}>Reset to standard</button>
      </section>
      <section className="glass">
        <h2>How it is worked out</h2>
        <ul className="list">
          {FACTORS.map((f) => (
            <li key={f.id}><div className="line"><strong>{f.name}</strong><span>{f.weight}%</span></div><p>{f.rule}</p></li>
          ))}
        </ul>
        <p>The weights and the 0 and 100 points are choices made for this app. DOSM does not publish a job market score.</p>
        <h2>Data pipeline and next steps</h2>
        <ul className="list">
          <li><p><code>npm run data</code> fetches DOSM datasets from api.data.gov.my and writes official.json. Quarterly vacancies, jobs created and confidence are entered from DOSM releases.</p></li>
          <li><p>Next: a scheduled GitHub Action to refresh the data monthly, a real job-advert salary feed for the wage gap, map boundaries in place of markers, finer district figures, and a two-quarter forecast.</p></li>
        </ul>
        <h2>Sources</h2>
        <ul className="list">
          <li><p>Wages, prices (CPI) and unemployment: DOSM via api.data.gov.my.</p></li>
          <li><p>{quarterly.vacancies_k.source}</p></li>
          <li><p>{quarterly.business_confidence.source}</p></li>
          <li><p>{quarterly.jobs_created_k.source}</p></li>
        </ul>
      </section>
    </div>
  );
}
