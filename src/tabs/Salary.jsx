import { useState } from 'react';
import { ResponsiveContainer, ComposedChart, Bar, Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import data from '../data/lmi.json';
import { P, rgba, gridProps, axisProps, mono } from '../theme.js';
import { Panel, Section, ChartTip } from '../components/ui.jsx';

export default function Salary() {
  const rows = data.t_salary_index;
  const [hover, setHover] = useState(null);
  const th = { textAlign: 'left', padding: '6px 8px', color: P.muted, borderBottom: `1px solid ${P.border}`, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8 };
  return (
    <>
      <Panel>
        <Section title="MY Advertised Salary Index (MY-ASI)" sub="Base 2021 = 100" badge="SEEK-aligned" color={P.amber} />
        <div style={{ color: P.muted, fontSize: 11, marginBottom: 14, lineHeight: 1.8 }}>
          Sector-weighted mean wages · Services 38% · Manufacturing 23% · Mining 13% · Finance 8% · ICT 7% · Construction 6% · Healthcare 3% · Education 2%
        </div>
        <ResponsiveContainer width="100%" height={230}>
          <ComposedChart data={rows}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="year" {...axisProps} />
            <YAxis yAxisId="idx" domain={[88, 122]} stroke={P.amber} tick={{ fill: P.amber, fontSize: 11 }} />
            <YAxis yAxisId="wage" orientation="right" stroke={P.teal} tick={{ fill: P.teal, fontSize: 11 }} tickFormatter={(v) => `RM${(v / 1e3).toFixed(1)}k`} />
            <Tooltip content={<ChartTip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <ReferenceLine yAxisId="idx" y={100} stroke={rgba(P.muted, 0.5)} strokeDasharray="4 4" label={{ value: 'Base 2021', fill: P.muted, fontSize: 10 }} />
            <Bar yAxisId="wage" dataKey="weighted_mean_wage_myr" name="Weighted Mean Wage (RM)" fill={P.amber} fillOpacity={0.18} radius={[3, 3, 0, 0]} />
            <Line yAxisId="idx" type="monotone" dataKey="salary_index" name="Salary Index" stroke={P.amber} strokeWidth={3} dot={{ fill: P.amber, r: 6, stroke: P.card, strokeWidth: 2 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </Panel>
      <div className="grid2">
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Wage Inequality (High÷Low)" color={P.coral} />
          <ResponsiveContainer width="100%" height={165}>
            <LineChart data={rows}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="year" {...axisProps} />
              <YAxis domain={[3, 4.1]} {...axisProps} tickFormatter={(v) => `${v}×`} />
              <Tooltip content={<ChartTip suffix="×" />} />
              <Line type="monotone" dataKey="wage_ratio_high_low" name="High÷Low Ratio" stroke={P.coral} strokeWidth={3} dot={{ fill: P.coral, r: 5, stroke: P.card, strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 11, color: P.muted, marginTop: 10 }}>Highest sector earns <strong style={{ color: P.coral }}>{rows[4].wage_ratio_high_low}×</strong> the lowest in 2024.</div>
        </Panel>
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Annual Salary Index" color={P.amber} />
          <div className="tbl-wrap">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
              <thead><tr>{['Year', 'Index', 'Growth', 'Mean Wage', 'Signal'].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => {
                  const g = r.index_growth_pct > 5 ? P.green : r.index_growth_pct > 3 ? P.amber : P.coral;
                  return (
                    <tr key={r.year} onMouseEnter={() => setHover(r.year)} onMouseLeave={() => setHover(null)} style={{ borderBottom: `1px solid ${P.dim}`, background: hover === r.year ? rgba(P.amber, 0.05) : 'transparent' }}>
                      <td style={{ padding: '9px 8px', fontFamily: mono }}>{r.year}</td>
                      <td style={{ padding: '9px 8px', fontFamily: mono, color: P.amber, fontWeight: 700 }}>{r.salary_index}</td>
                      <td style={{ padding: '9px 8px', fontFamily: mono, color: g }}>{r.index_growth_pct ? `+${r.index_growth_pct}%` : '—'}</td>
                      <td style={{ padding: '9px 8px', fontFamily: mono, color: P.muted }}>RM{r.weighted_mean_wage_myr.toLocaleString()}</td>
                      <td style={{ padding: '9px 8px', color: P.muted }}>{r.salary_index > 110 ? 'Strong' : r.salary_index > 100 ? 'Growth' : 'Below base'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}
