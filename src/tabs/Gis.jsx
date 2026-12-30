import { useState } from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import data from '../data/lmi.json';
import official from '../data/official.json';
import { P, rgba, gridProps, stateColor, mono } from '../theme.js';
import { Panel, Section, StateMap } from '../components/ui.jsx';

export default function Gis() {
  const [hover, setHover] = useState(null);
  const states = [...data.t_state_lmi_2024].sort((a, b) => b.state_lmi_score - a.state_lmi_score);
  const top = states.slice(0, 8);
  return (
    <>
      <Panel>
        <Section title="State-Level Labour Market Index — 2024" badge="GIS-ready" color={P.green} />
        <div style={{ color: P.muted, fontSize: 11, marginBottom: 14, lineHeight: 1.8 }}>State LMI = Employment 40% + Advertised Salary vs National 35% + Participation Rate 25%. Hover states to inspect.</div>
        <StateMap data={states} />
      </Panel>
      <Panel>
        <Section title="State Rankings — 2024" color={P.green} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 8 }}>
          {states.map((s, i) => {
            const c = stateColor(s.state_lmi_score);
            const on = hover === s.state;
            return (
              <div key={s.state} onMouseEnter={() => setHover(s.state)} onMouseLeave={() => setHover(null)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 11px', background: on ? rgba(c, 0.07) : 'transparent', borderRadius: 8, border: `1px solid ${on ? rgba(c, 0.3) : P.border}`, transition: 'all .15s' }}>
                <span style={{ fontFamily: mono, color: P.muted, fontSize: 10, width: 20, fontWeight: 600 }}>{i + 1}.</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 600 }}>{s.state.replace('W.P. ', '')}</div>
                  <div style={{ fontSize: 9.5, color: P.muted }}>RM{s.adv_median_salary.toLocaleString()} · {s.unemployment_rate}% unemp</div>
                </div>
                <div style={{ fontFamily: mono, fontSize: 14, fontWeight: 800, color: c }}>{s.state_lmi_score}</div>
              </div>
            );
          })}
        </div>
      </Panel>
      <Panel>
        <Section title={`Official wages ${official.wage_year} and unemployment ${official.lfs_state_quarter}`} badge="DOSM official" color={P.amber} />
        <div className="tbl-wrap">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
            <thead><tr>{['State', 'Median wage', 'Mean wage', 'Unemployment'].map((h) => <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: P.muted, borderBottom: `1px solid ${P.border}`, fontSize: 10 }}>{h}</th>)}</tr></thead>
            <tbody>
              {official.states.map((s) => (
                <tr key={s.state} style={{ borderBottom: `1px solid ${P.dim}` }}>
                  <td style={{ padding: '7px 8px' }}>{s.state}</td>
                  <td style={{ padding: '7px 8px', fontFamily: mono, color: P.amber, fontWeight: 700 }}>RM{s.median.toLocaleString()}</td>
                  <td style={{ padding: '7px 8px', fontFamily: mono, color: P.muted }}>RM{s.mean.toLocaleString()}</td>
                  <td style={{ padding: '7px 8px', fontFamily: mono }}>{s.u_rate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel>
        <Section title="Top 8 States — Postings vs LMI Score" color={P.teal} />
        <ResponsiveContainer width="100%" height={220}>
          <ScatterChart>
            <CartesianGrid {...gridProps} />
            <XAxis type="number" dataKey="total_postings" name="Job Postings" stroke={P.muted} tick={{ fill: P.muted, fontSize: 10 }} tickFormatter={(v) => `${(v / 1e3).toFixed(0)}k`} label={{ value: 'Job Postings', position: 'insideBottom', fill: P.muted, fontSize: 10, offset: -2 }} />
            <YAxis type="number" dataKey="state_lmi_score" name="LMI Score" stroke={P.muted} tick={{ fill: P.muted, fontSize: 10 }} domain={[35, 95]} />
            <ZAxis range={[40, 200]} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const g = payload[0].payload;
              return (
                <div style={{ background: '#04101E', border: `1px solid ${P.border}`, borderRadius: 8, padding: '10px 14px', fontSize: 11 }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>{g.state}</div>
                  <div style={{ color: P.teal }}>LMI: {g.state_lmi_score}</div>
                  <div style={{ color: P.muted }}>Postings: {g.total_postings.toLocaleString()}</div>
                  <div style={{ color: P.muted }}>Apps/Post: {g.apps_per_posting}</div>
                </div>
              );
            }} />
            <Scatter data={top} fillOpacity={0.85}>{top.map((s) => <Cell key={s.state} fill={stateColor(s.state_lmi_score)} />)}</Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </Panel>
    </>
  );
}
