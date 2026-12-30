import { lazy, Suspense, useState } from 'react';
import Tank, { Level } from '../components/Tank.jsx';
import official from '../data/official.json';

// Leaflet is only downloaded when the States screen is opened.
const StateMap = lazy(() => import('../components/StateMap.jsx'));

const rm = (v) => `RM${v.toLocaleString('en-MY')}`;
const highest = [...official.states].sort((a, b) => b.u_rate - a.u_rate)[0];
const max = official.states[0].median;

export default function States() {
  const [name, setName] = useState(official.states[0].state);
  const s = official.states.find((x) => x.state === name);
  const alert = s.state === highest.state;
  return (
    <div className="wrap page">
      <section className="glass map-card">
        <h1>Pay across Malaysia</h1>
        <p className="micro">Tap a marker to see that state. Bigger marker, higher typical pay. Orange has the highest unemployment. Switch the map style at the top right.</p>
        <Suspense fallback={<div className="map" />}>
          <StateMap states={official.states} selected={name} alertState={highest.state} onSelect={setName} />
        </Suspense>
      </section>
      <div className="split reverse">
      <section className="glass sticky" aria-live="polite" key={s.state}>
        <h2>{s.state}</h2>
        <div className="compare">
          <div>
            <p className="display">{rm(s.median)}</p>
            <p>Typical monthly pay, {official.wage_year}</p>
            <p>Average {rm(s.mean)}</p>
            <p>{s.growth >= 0 ? '+' : ''}{s.growth}% on {official.wage_year - 1}</p>
            <p>{s.p_rate}% of adults working or looking</p>
            <p className={alert ? 'warn' : ''}>{s.u_rate.toFixed(1)}% unemployed, {official.lfs_state_quarter}{alert && ' · highest in Malaysia'}</p>
          </div>
          <Tank level={(s.median / max) * 100} label={`Typical pay in ${s.state} against the highest state`} alert={alert} />
        </div>
      </section>
      <section className="glass">
        <h2>States by typical pay</h2>
        <ul className="list">
          {official.states.map((x, i) => (
            <li key={x.state}>
              <button type="button" className={`row-button${x.state === highest.state ? ' attention' : ''}`} aria-pressed={x.state === name} onClick={() => setName(x.state)}>
                <span className="line"><strong>{i + 1}. {x.state}</strong><span>{rm(x.median)}</span></span>
                <Level level={(x.median / max) * 100} alert={x.state === highest.state} />
              </button>
            </li>
          ))}
        </ul>
        <p className="micro">Orange marks the state with the highest unemployment. Sources: DOSM wages {official.wage_year} and Labour Force Survey {official.lfs_state_quarter}.</p>
      </section>
      </div>
    </div>
  );
}
