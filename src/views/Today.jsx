import Scene from '../components/Scene.jsx';
import { Bars, Dial, LineChart } from '../components/Charts.jsx';
import { useCountUp } from '../hooks/useCountUp.js';
import official from '../data/official.json';
import { verdict, yearLabel } from '../lib/score.js';

export const ZONES = [{ from: 0, to: 50, label: 'Rainy', tone: 'z0' }, { from: 50, to: 70, label: 'Cloudy', tone: 'z1' }, { from: 70, to: 100, label: 'Sunny', tone: 'z2' }];

export default function Today({ rows, year, setYear, live }) {
  const i = rows.findIndex((r) => r.year === year);
  const row = rows[i];
  const prev = rows[i - 1];
  const v = verdict(row.score);
  const shown = useCountUp(row.score);
  const change = prev ? row.score - prev.score : null;
  return (
    <div className="screen today">
      <Scene weather={v.weather} score={row.score} />
      <div className="column">
        <section className="glass readout" data-tour="score">
          <p className="micro">Malaysia job market score, {row.provisional ? `${row.year}, January to ${['March', 'June', 'September', 'December'][Number(official.ytd.through[1]) - 1]} (estimate)` : row.year}</p>
          <Dial score={row.score} shown={shown} />
          <h1>{v.word}</h1>
          <p>{v.text}</p>
          <p className="micro">
            Out of 100. {change === null ? 'First year on record' : `${change > 0 ? 'Up' : change < 0 ? 'Down' : 'No change'}${change ? ` ${Math.abs(change)} point${Math.abs(change) === 1 ? '' : 's'}` : ''} from ${prev.year}`}
            {row.provisional && ` · *Pay uses the formal sector median to ${official.ytd.wage_period}`}
            {live && ` · Latest unemployment ${live.u_rate.toFixed(1)}% (${live.month}, live)`}
          </p>
        </section>
        <div className="years" data-tour="years" role="group" aria-label="Choose a year">
          {rows.map((r) => <button type="button" key={r.year} aria-pressed={r.year === year} onClick={() => setYear(r.year)}>{yearLabel(r)}</button>)}
        </div>
      </div>
      <div className="column">
        <section className="glass" data-tour="factors">
          <h2>Behind the {yearLabel(row)} score</h2>
          <Bars
            max={100}
            items={row.factors.map((f) => ({
              key: f.id, label: f.name, text: f.label, value: f.points, alert: f.id === row.weakest,
              note: `${f.question} ${Math.round(f.points)}/100${f.id === row.weakest ? ' · Needs attention' : ''}`,
            }))}
          />
        </section>
        <section className="glass chart-card">
          <h2>Score over the years</h2>
          <LineChart
            label="Job market score by year" domain={[0, 100]} zones={ZONES}
            labels={rows.map(yearLabel)} series={[{ name: 'Score', values: rows.map((r) => r.score) }]}
            selected={i} onSelect={(n) => setYear(rows[n].year)}
          />
        </section>
      </div>
    </div>
  );
}
