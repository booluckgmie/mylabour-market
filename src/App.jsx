import { useState, lazy, Suspense } from 'react';
import { P, rgba } from './theme.js';
import data from './data/lmi.json';
import { TabButton } from './components/ui.jsx';
import Overview from './tabs/Overview.jsx';

const Salary = lazy(() => import('./tabs/Salary.jsx'));
const Tightness = lazy(() => import('./tabs/Tightness.jsx'));
const Sentiment = lazy(() => import('./tabs/Sentiment.jsx'));
const Gis = lazy(() => import('./tabs/Gis.jsx'));
const Gap = lazy(() => import('./tabs/Gap.jsx'));
const Method = lazy(() => import('./tabs/Method.jsx'));

const TABS = [
  { id: 'overview', label: 'Overview', C: Overview },
  { id: 'salary', label: 'Salary Index', C: Salary },
  { id: 'tightness', label: 'Market Pulse', C: Tightness },
  { id: 'sentiment', label: 'BCI / CCI', C: Sentiment, badge: 'NEW' },
  { id: 'gis', label: 'GIS States', C: Gis, badge: 'NEW' },
  { id: 'gap', label: 'Wage Gap', C: Gap, badge: 'NEW' },
  { id: 'method', label: 'Methodology', C: Method },
];

export default function App() {
  const [tab, setTab] = useState('overview');
  const latest = data.t_lmi_composite[data.t_lmi_composite.length - 1];
  const Active = TABS.find((t) => t.id === tab).C;
  return (
    <div className="page" style={{
      background: `radial-gradient(ellipse at 12% 18%,${rgba(P.teal, 0.045)} 0%,transparent 50%),radial-gradient(ellipse at 88% 82%,${rgba(P.indigo, 0.045)} 0%,transparent 50%),${P.bg}`,
      minHeight: '100vh', color: P.text, fontFamily: "'Space Grotesk',sans-serif",
    }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div aria-hidden="true" style={{ fontSize: 26 }}>📊</div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800 }}>MY Labour Market Index</h1>
            <div style={{ color: P.muted, fontSize: 10, letterSpacing: 1.5, marginTop: 3 }}>OPENDOSM + ADVERTISED SALARY DATA · BASE 2021 = 100</div>
          </div>
        </div>
        <div style={{ color: P.teal, fontSize: 12, fontWeight: 700 }}>● {latest.market_signal} · {latest.year}</div>
      </header>
      <nav className="tabs" aria-label="Sections">
        {TABS.map((t) => <TabButton key={t.id} label={t.label} badge={t.badge} active={tab === t.id} onClick={() => setTab(t.id)} />)}
      </nav>
      <main key={tab} className="tabpane">
        <Suspense fallback={<div style={{ color: P.muted, fontSize: 12 }}>Loading…</div>}><Active /></Suspense>
      </main>
      <footer style={{ marginTop: 28, paddingTop: 16, borderTop: `1px solid ${P.border}`, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 10, color: P.muted }}>
        <span>MY-LMI v2.1 · Ahmad Najmi bin Ariffin · Feasibility prototype</span>
        <span>DOSM (live LFS, wages 2025, snapshot 2020–2024) · Advertised salary simulated</span>
      </footer>
    </div>
  );
}
