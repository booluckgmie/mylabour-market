import { useState } from 'react';
import Tank, { Level } from '../components/Tank.jsx';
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
  const top = Math.max(salary, national.median * 2, ind?.median ?? 0, st?.median ?? 0) * 1.1;
  const marks = [
    { at: (national.median / top) * 100, label: 'Malaysia' },
    ind && { at: (ind.median / top) * 100, label: 'Industry' },
    st && { at: (st.median / top) * 100, label: 'State' },
  ].filter(Boolean);
  const items = official[list];
  const max = items[0].median;

  return (
    <div className="wrap page split">
      <section className="glass">
        <h1>How does your pay compare?</h1>
        <label>Your monthly salary (RM)
          <input inputMode="numeric" value={pay} onChange={(e) => setPay(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="3000" />
        </label>
        <input type="range" min="1000" max="20000" step="100" value={Math.min(20000, Math.max(1000, salary))} onChange={(e) => setPay(e.target.value)} aria-label="Salary slider" />
        <div className="fields">
          <label>Your industry
            <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
              <option value="">Any</option>
              {official.industry.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
            </select>
          </label>
          <label>Your state
            <select value={state} onChange={(e) => setState(e.target.value)}>
              <option value="">Any</option>
              {official.states.map((x) => <option key={x.state} value={x.state}>{x.state}</option>)}
            </select>
          </label>
        </div>

        <div className="compare">
          <div aria-live="polite">
            <p className={`display${low ? ' warn' : ''}`}>{salary ? `${shown}%` : '?'}</p>
            <h2>{!salary ? 'Type your salary' : diff === 0 ? 'Right at the middle' : `${diff > 0 ? 'Above' : 'Below'} the typical Malaysian`}</h2>
            {low && <p className="warn">Below the {rm(MINIMUM)} minimum wage. Check your contract or contact the Labour Department.</p>}
            {ind && salary > 0 && <p>{rm(Math.abs(salary - ind.median))} {salary >= ind.median ? 'above' : 'below'} the middle pay in {ind.name}.</p>}
            {st && salary > 0 && <p>{rm(Math.abs(salary - st.median))} {salary >= st.median ? 'above' : 'below'} the middle pay in {st.state}.</p>}
          </div>
          <Tank level={(salary / top) * 100} label="Your salary against typical pay" marks={marks} alert={low} />
        </div>
        <p className="micro">Dashed lines: Malaysia {rm(national.median)}{ind && `, your industry ${rm(ind.median)}`}{st && `, your state ${rm(st.median)}`}.</p>
        <p className="micro">"Typical" is the median: half earn more, half earn less. DOSM {official.wage_year}, Malaysian citizen employees. Nothing you type is sent anywhere.</p>
      </section>

      <section className="glass">
        <h2>Typical pay, {official.wage_year}</h2>
        <div className="segment" role="group" aria-label="Group by">
          <button type="button" aria-pressed={list === 'industry'} onClick={() => setList('industry')}>By industry</button>
          <button type="button" aria-pressed={list === 'occupation'} onClick={() => setList('occupation')}>By job type</button>
        </div>
        <ul className="list" key={list}>
          {items.map((x) => (
            <li key={x.code}>
              <div className="line"><strong>{x.name}</strong><span>{rm(x.median)}</span></div>
              <Level level={(x.median / max) * 100} />
              <p className="micro">{x.growth >= 0 ? '+' : ''}{x.growth}% on the year before</p>
            </li>
          ))}
        </ul>
        <p className="micro">Formal sector, {formal.period}: median {rm(formal.median)}; one in ten earns {rm(formal.p90)} or more. <a href={formal.source} target="_blank" rel="noreferrer">DOSM release</a></p>
      </section>
    </div>
  );
}
