import { lazy, Suspense, useState } from 'react';
import { Bars } from '../components/Charts.jsx';
import official from '../data/official.json';

// Leaflet is only downloaded when the States screen is opened.
const StateMap = lazy(() => import('../components/StateMap.jsx'));

const rm = (v) => `RM${v.toLocaleString('en-MY')}`;
const highest = [...official.states].sort((a, b) => b.u_rate - a.u_rate)[0];
const national = official.national.at(-1);
const jobless = official.inputs.at(-1).u_rate;

export default function States() {
  const [name, setName] = useState(official.states[0].state);
  const s = official.states.find((x) => x.state === name);
  const alert = s.state === highest.state;
  return (
    <div className="screen atlas">
      <section className="glass map-card">
        <h1>Pay across Malaysia</h1>
        <p className="micro">Tap a marker to see that state. Bigger marker, higher typical pay. Orange has the highest unemployment. Switch the map style at the top right.</p>
        <Suspense fallback={<div className="map" />}>
          <StateMap states={official.states} selected={name} alertState={highest.state} onSelect={setName} />
        </Suspense>
      </section>
      <div className="column">
        <section className="glass detail" aria-live="polite">
          <h2>{s.state}</h2>
          <div className="pair">
            <div>
              <p className="micro">Typical monthly pay, {official.wage_year}</p>
              <Bars max={official.states[0].median} items={[
                { label: 'This state', value: s.median, text: rm(s.median), strong: true },
                { label: 'Malaysia', value: national.median, text: rm(national.median) },
              ]} />
            </div>
            <div>
              <p className="micro">Unemployment (state {official.lfs_state_quarter}, Malaysia {national.year})</p>
              <Bars max={highest.u_rate} items={[
                { label: 'This state', value: s.u_rate, text: `${s.u_rate.toFixed(1)}%`, strong: true, alert },
                { label: 'Malaysia', value: jobless, text: `${jobless.toFixed(1)}%` },
              ]} />
            </div>
          </div>
          <p className="micro">Average pay {rm(s.mean)} · {s.growth >= 0 ? '+' : ''}{s.growth}% on {official.wage_year - 1} · {s.p_rate}% of adults working or looking{alert && ' · Highest unemployment in Malaysia'}</p>
        </section>
        <section className="glass ranking">
          <h2>States by typical pay</h2>
          <Bars
            picked={name} onPick={setName}
            items={official.states.map((x, i) => ({ key: x.state, label: `${i + 1}. ${x.state}`, value: x.median, text: rm(x.median), alert: x.state === highest.state }))}
          />
          <p className="micro">Sources: DOSM wages {official.wage_year} and Labour Force Survey {official.lfs_state_quarter}.</p>
        </section>
      </div>
    </div>
  );
}
