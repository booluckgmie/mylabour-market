import { useState } from 'react';
import { Bars } from '../components/Charts.jsx';
import { useCountUp } from '../hooks/useCountUp.js';
import official from '../data/official.json';
import formal from '../data/formal.json';

const MINIMUM = 1700;
const rm = (v) => `RM${Math.round(v).toLocaleString('en-MY')}`;
const national = official.national.at(-1);

export default function MyPay() {
  const [pay, setPay] = useState('3000');
  const [industry, setIndustry] = useState('');
  const [state, setState] = useState('');
  const [list, setList] = useState('industry');

  const salary = Number(pay) || 0;
  const ind = official.industry.find((x) => x.code === industry);
  const st = official.states.find((x) => x.state === state);
  const diff = salary ? Math.round((salary / national.median - 1) * 100) : 0;
  const shown = useCountUp(Math.abs(diff), 500);
  const low = salary > 0 && salary < MINIMUM;
  const gap = (v) => (salary ? `${salary >= v ? 'You earn' : 'You are'} ${rm(Math.abs(salary - v))} ${salary >= v ? 'more' : 'short'}` : undefined);
  const compare = [
    { label: 'You', value: salary, text: rm(salary), strong: true, alert: low },
    { label: 'Typical Malaysian', value: national.median, text: rm(national.median), note: gap(national.median) },
    ind && { label: `Typical in ${ind.name}`, value: ind.median, text: rm(ind.median), note: gap(ind.median) },
    st && { label: `Typical in ${st.state}`, value: st.median, text: rm(st.median), note: gap(st.median) },
    { label: 'Minimum wage', value: MINIMUM, text: rm(MINIMUM) },
  ].filter(Boolean);

  return (
    <div className="screen halves">
      <section className="glass">
        <h1>How does your pay compare?</h1>
        <div className="fields three">
          <label>Monthly salary (RM)
            <input inputMode="numeric" value={pay} onChange={(e) => setPay(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="3000" />
          </label>
          <label>Industry
            <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
              <option value="">Any</option>
              {official.industry.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
            </select>
          </label>
          <label>State
            <select value={state} onChange={(e) => setState(e.target.value)}>
              <option value="">Any</option>
              {official.states.map((x) => <option key={x.state} value={x.state}>{x.state}</option>)}
            </select>
          </label>
        </div>
        <input type="range" min="1000" max="20000" step="100" value={Math.min(20000, Math.max(1000, salary))} onChange={(e) => setPay(e.target.value)} aria-label="Salary slider" />
        <div className="verdict" aria-live="polite">
          <p className={`big${low ? ' warn' : ''}`}>{salary ? `${shown}%` : '?'}</p>
          <h2>{!salary ? 'Type your salary' : diff === 0 ? 'Right at the middle' : `${diff > 0 ? 'above' : 'below'} the typical Malaysian`}</h2>
        </div>
        {low && <p className="warn">Below the {rm(MINIMUM)} minimum wage. Check your contract or contact the Labour Department.</p>}
        <Bars items={compare} />
        <p className="micro">"Typical" is the median: half earn more, half earn less. DOSM {official.wage_year}, Malaysian citizen employees. Nothing you type is sent anywhere.</p>
      </section>

      <section className="glass">
        <h2>Typical pay, {official.wage_year}</h2>
        <div className="segment" role="group" aria-label="Group by">
          <button type="button" aria-pressed={list === 'industry'} onClick={() => setList('industry')}>By industry</button>
          <button type="button" aria-pressed={list === 'occupation'} onClick={() => setList('occupation')}>By job type</button>
        </div>
        <Bars
          key={list}
          items={official[list].map((x) => ({
            key: x.code, label: x.name, value: x.median, text: rm(x.median), strong: x.code === industry,
            note: `${x.growth >= 0 ? '+' : ''}${x.growth}% on the year before`,
          }))}
        />
        <p className="micro">Formal sector, {formal.period}: median {rm(formal.median)}; one in ten earns {rm(formal.p90)} or more. <a href={formal.source} target="_blank" rel="noreferrer">DOSM release</a></p>
      </section>
    </div>
  );
}
