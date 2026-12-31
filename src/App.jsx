import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import Today from './views/Today.jsx';
import MyPay from './views/MyPay.jsx';
import States from './views/States.jsx';
import How from './views/How.jsx';
import Tutorial from './components/Tutorial.jsx';
import { useTheme } from './hooks/useTheme.js';
import { useLiveLfs } from './hooks/useLiveLfs.js';
import { allInputs, scoreYears, DEFAULT_WEIGHTS } from './lib/score.js';
import official from './data/official.json';
import quarterly from './data/quarterly.json';

const Trends = lazy(() => import('./views/Trends.jsx'));

const VIEWS = [['today', 'Today'], ['pay', 'My pay'], ['states', 'States'], ['trends', 'Trends'], ['how', 'Method']];
const fromHash = () => VIEWS.find(([id]) => `#${id}` === location.hash)?.[0] ?? 'today';
const firstVisit = () => { try { return !localStorage.getItem('toured'); } catch { return false; } };

export default function App() {
  const [view, setView] = useState(fromHash);
  const [theme, toggleTheme] = useTheme();
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const rows = useMemo(() => scoreYears(allInputs(official), quarterly, weights), [weights]);
  const [year, setYear] = useState(rows.at(-1).year);
  const [step, setStep] = useState(() => (firstVisit() ? 0 : null));
  const lfs = useLiveLfs();
  const last = lfs.rows.at(-1);
  const live = last && { u_rate: last.u_rate, month: new Date(last.date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) };

  const goTo = (id) => {
    if (id === view) return;
    const apply = () => flushSync(() => setView(id));
    if (document.startViewTransition) document.startViewTransition(apply); else apply();
    history.replaceState(null, '', `#${id}`);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const onHash = () => setView(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const endTour = (next) => {
    setStep(next);
    if (next === null) {
      try { localStorage.setItem('toured', '1'); } catch { /* private mode */ }
      goTo('today');
    }
  };

  return (
    <div className="app">
      <header className="bar">
        <a className="brand" href="#today">MY Labour</a>
        <nav className="nav" data-tour="nav" aria-label="Main">
          {VIEWS.map(([id, name]) => (
            <button type="button" key={id} aria-current={view === id ? 'page' : undefined} onClick={() => goTo(id)}>{name}</button>
          ))}
        </nav>
        <div className="tools">
          <button type="button" className="icon" onClick={() => setStep(0)} aria-label="Show the tutorial">?</button>
          <button type="button" className="icon" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} view`}>{theme === 'dark' ? '☀' : '☾'}</button>
        </div>
      </header>
      <main>
        {view === 'today' && <Today rows={rows} year={year} setYear={setYear} live={live} />}
        {view === 'pay' && <MyPay />}
        {view === 'states' && <States />}
        {view === 'trends' && (
          <Suspense fallback={<div className="screen" />}><Trends lfs={lfs} /></Suspense>
        )}
        {view === 'how' && <How row={rows.find((r) => r.year === year)} weights={weights} setWeights={setWeights} />}
      </main>
      {step !== null && <Tutorial step={step} setStep={endTour} goTo={goTo} />}
    </div>
  );
}
