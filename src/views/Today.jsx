import Scene from '../components/Scene.jsx';
import Tank, { Level } from '../components/Tank.jsx';
import { useCountUp } from '../hooks/useCountUp.js';
import { verdict } from '../lib/score.js';

export default function Today({ rows, year, setYear, live }) {
  const i = rows.findIndex((r) => r.year === year);
  const row = rows[i];
  const prev = rows[i - 1];
  const v = verdict(row.score);
  const shown = useCountUp(row.score);
  const change = prev ? row.score - prev.score : null;
  return (
    <>
      <section className="hero">
        <Scene weather={v.weather} score={row.score} />
        <div className="hero-content wrap">
          <div className="readout" data-tour="score">
            <p className="micro">Malaysia job market score, {row.year}</p>
            <p className="display" aria-label={`${row.score} out of 100`}>{shown}<small>/100</small></p>
            <h2>{v.word}</h2>
            <p>{v.text}</p>
            <p className="micro">
              {change === null ? 'First year on record' : `${change > 0 ? 'Up' : change < 0 ? 'Down' : 'No change'}${change ? ` ${Math.abs(change)} points` : ''} from ${prev.year}`}
              {live && ` · Latest unemployment ${live.u_rate.toFixed(1)}% (${live.month}, live)`}
            </p>
          </div>
          <Tank level={row.score} label={`Job market score for ${row.year}`} marks={[{ at: 70, label: 'Sunny 70' }, { at: 50, label: 'Cloudy 50' }]} />
        </div>
        <div className="years wrap" data-tour="years" role="group" aria-label="Choose a year">
          {rows.map((r) => (
            <button type="button" key={r.year} aria-pressed={r.year === year} onClick={() => setYear(r.year)}>{r.year}</button>
          ))}
        </div>
      </section>

      <div className="wrap split">
        <section className="glass" data-tour="factors">
          <h2>Behind the {row.year} score</h2>
          <ul className="list">
            {row.factors.map((f) => (
              <li key={f.id} className={f.id === row.weakest ? 'attention' : ''}>
                <div className="line"><strong>{f.name}</strong><span>{f.label}</span></div>
                <Level level={f.points} alert={f.id === row.weakest} />
                <p className="micro">{f.question} {Math.round(f.points)}/100{f.id === row.weakest && ' · Needs attention'}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="glass">
          <h2>Past years</h2>
          <ul className="list">
            {[...rows].reverse().map((r) => (
              <li key={r.year}>
                <button type="button" className="row-button" aria-pressed={r.year === year} onClick={() => { setYear(r.year); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                  <span className="line"><strong>{r.year}</strong><span>{r.score} · {verdict(r.score).word}</span></span>
                  <Level level={r.score} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
