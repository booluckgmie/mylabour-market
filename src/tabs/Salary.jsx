import { useState } from 'react';
import { ResponsiveContainer, ComposedChart, Bar, Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import data from '../data/official.json';
import formal from '../data/formal.json';
import { P, rgba, gridProps, axisProps, mono } from '../theme.js';
import { Panel, Section, ChartTip, KpiCard } from '../components/ui.jsx';

const base = data.national.find((r) => r.year === 2021).mean;
const rows = data.national.map((r, i, all) => {
  const range = data.industry_range.find((x) => x.year === r.year);
  return {
    ...r,
    salary_index: +((r.mean / base) * 100).toFixed(1),
    growth: i ? +((r.mean / all[i - 1].mean - 1) * 100).toFixed(1) : null,
    ratio: +(range.high / range.low).toFixed(2),
  };
});
const last = rows[rows.length - 1];
const rm = (v) => `RM${v.toLocaleString()}`;

function BreakdownTable({ title, items }) {
  const td = { padding: '7px 8px', fontFamily: mono };
  return (
    <Panel style={{ marginBottom: 0 }}>
      <Section title={title} sub={`${data.wage_year}, RM/month`} color={P.teal} />
      <div className="tbl-wrap">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
          <thead><tr>{['Group', 'Median', 'Mean', 'Median YoY'].map((h) => <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: P.muted, borderBottom: `1px solid ${P.border}`, fontSize: 10 }}>{h}</th>)}</tr></thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.code} style={{ borderBottom: `1px solid ${P.dim}` }}>
                <td style={{ padding: '7px 8px' }}>{r.name}</td>
                <td style={{ ...td, color: P.amber, fontWeight: 700 }}>{rm(r.median)}</td>
                <td style={{ ...td, color: P.muted }}>{rm(r.mean)}</td>
                <td style={{ ...td, color: r.growth >= 0 ? P.green : P.coral }}>{r.growth > 0 ? '+' : ''}{r.growth}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export default function Salary() {
  const [hover, setHover] = useState(null);
  const th = { textAlign: 'left', padding: '6px 8px', color: P.muted, borderBottom: `1px solid ${P.border}`, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8 };
  return (
    <>
      <div className="row">
        <KpiCard label={`Median wage ${last.year}`} value={rm(last.median)} sub="Citizen employees" color={P.amber} />
        <KpiCard label={`Mean wage ${last.year}`} value={rm(last.mean)} sub="Citizen employees" color={P.teal} />
        <KpiCard label={`Formal median ${formal.period}`} value={rm(formal.median)} sub={`from ${rm(formal.median_year_ago)} a year earlier`} color={P.green} />
        <KpiCard label="Formal, below RM1,700" value={formal.below_1700_pct} unit="%" sub={`${formal.below_1700_pct_year_ago}% a year earlier`} color={P.coral} />
      </div>
      <Panel style={{ marginTop: 14 }}>
        <Section title="MY Salary Index" sub="Mean monthly wage, 2021 = 100" badge="DOSM official" color={P.amber} />
        <ResponsiveContainer width="100%" height={230}>
          <ComposedChart data={rows}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="year" {...axisProps} />
            <YAxis yAxisId="idx" domain={[88, 130]} stroke={P.amber} tick={{ fill: P.amber, fontSize: 11 }} />
            <YAxis yAxisId="wage" orientation="right" stroke={P.teal} tick={{ fill: P.teal, fontSize: 11 }} tickFormatter={(v) => `RM${(v / 1e3).toFixed(1)}k`} />
            <Tooltip content={<ChartTip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <ReferenceLine yAxisId="idx" y={100} stroke={rgba(P.muted, 0.5)} strokeDasharray="4 4" label={{ value: 'Base 2021', fill: P.muted, fontSize: 10 }} />
            <Bar yAxisId="wage" dataKey="mean" name="Mean Wage (RM)" fill={P.amber} fillOpacity={0.18} radius={[3, 3, 0, 0]} />
            <Line yAxisId="idx" type="monotone" dataKey="salary_index" name="Salary Index" stroke={P.amber} strokeWidth={3} dot={{ fill: P.amber, r: 6, stroke: P.card, strokeWidth: 2 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </Panel>
      <div className="grid2">
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Industry median, highest ÷ lowest" color={P.coral} />
          <ResponsiveContainer width="100%" height={165}>
            <LineChart data={rows}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="year" {...axisProps} />
              <YAxis domain={['auto', 'auto']} {...axisProps} tickFormatter={(v) => `${v}×`} />
              <Tooltip content={<ChartTip suffix="×" />} />
              <Line type="monotone" dataKey="ratio" name="High÷Low Ratio" stroke={P.coral} strokeWidth={3} dot={{ fill: P.coral, r: 5, stroke: P.card, strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 11, color: P.muted, marginTop: 10 }}>In {last.year} the highest-paying industry has a median <strong style={{ color: P.coral }}>{last.ratio}×</strong> the lowest.</div>
        </Panel>
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Annual Salary Index" color={P.amber} />
          <div className="tbl-wrap">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
              <thead><tr>{['Year', 'Index', 'Growth', 'Mean Wage', 'Signal'].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => {
                  const g = r.growth > 5 ? P.green : r.growth > 3 ? P.amber : P.coral;
                  return (
                    <tr key={r.year} onMouseEnter={() => setHover(r.year)} onMouseLeave={() => setHover(null)} style={{ borderBottom: `1px solid ${P.dim}`, background: hover === r.year ? rgba(P.amber, 0.05) : 'transparent' }}>
                      <td style={{ padding: '9px 8px', fontFamily: mono }}>{r.year}</td>
                      <td style={{ padding: '9px 8px', fontFamily: mono, color: P.amber, fontWeight: 700 }}>{r.salary_index}</td>
                      <td style={{ padding: '9px 8px', fontFamily: mono, color: g }}>{r.growth ? `+${r.growth}%` : '—'}</td>
                      <td style={{ padding: '9px 8px', fontFamily: mono, color: P.muted }}>RM{r.mean.toLocaleString()}</td>
                      <td style={{ padding: '9px 8px', color: P.muted }}>{r.salary_index > 110 ? 'Strong' : r.salary_index > 100 ? 'Growth' : r.salary_index === 100 ? 'Base' : 'Below base'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <div className="grid2" style={{ marginTop: 14 }}>
        <BreakdownTable title="By industry" items={data.industry} />
        <BreakdownTable title="By occupation" items={data.occupation} />
      </div>
      <div style={{ fontSize: 10.5, color: P.muted, marginTop: 10 }}>
        Sources: DOSM Salaries &amp; Wages Survey {data.wage_year} (citizens, household survey) via api.data.gov.my; <a href={formal.source} style={{ color: P.teal }}>DOSM formal sector wages, {formal.period}</a>. The two series have different coverage and are not comparable with each other.
      </div>
    </>
  );
}
