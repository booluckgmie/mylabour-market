import { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from 'recharts';
import data from '../data/lmi.json';
import official from '../data/official.json';
import { P, rgba, gridProps, gapColor, mono } from '../theme.js';
import { Panel, Section, ChartTip } from '../components/ui.jsx';

// DOSM industry (MSIC section) used as the "actual" median for each occupation.
const SECTION = {
  'Software Engineer': 'J', 'Data Analyst / Scientist': 'J', 'Financial Analyst': 'K',
  'Civil / Structural Engineer': 'F', 'Nurse / Medical Officer': 'Q', 'Sales Executive': 'G',
  'Machine Operator': 'C', 'General Worker': 'C',
};

const rows = data.t_wage_gap_2024.map((r) => {
  const actual = official.industry.find((i) => i.code === SECTION[r.occupation])?.median ?? official.services_median;
  const gap = r.advertised_median_myr - actual;
  const pct = +((gap / actual) * 100).toFixed(1);
  return {
    ...r, actual_median_myr: actual, gap_adv_minus_actual: gap, gap_pct: pct,
    gap_signal: pct > 15 ? 'Overpriced ads' : pct < -10 ? 'Underpriced ads' : 'Aligned',
  };
});

export default function Gap() {
  const [hover, setHover] = useState(null);
  const byGap = [...rows].sort((a, b) => b.gap_pct - a.gap_pct);
  const byAbs = [...rows].sort((a, b) => Math.abs(b.gap_pct) - Math.abs(a.gap_pct));
  const maxPos = byGap[0], maxNeg = byGap[byGap.length - 1];
  const aligned = [...rows].sort((a, b) => Math.abs(a.gap_pct) - Math.abs(b.gap_pct))[0];
  const hottest = [...rows].sort((a, b) => b.job_postings - a.job_postings)[0];
  const insights = [
    { label: 'Biggest gap (+)', val: maxPos.occupation, detail: `+${maxPos.gap_pct}% overpriced`, color: P.amber },
    { label: 'Biggest gap (−)', val: maxNeg.occupation, detail: `${maxNeg.gap_pct}% underpriced`, color: P.coral },
    { label: 'Best aligned', val: aligned.occupation, detail: `${aligned.gap_pct > 0 ? '+' : ''}${aligned.gap_pct}% (within range)`, color: P.green },
    { label: 'Hottest market', val: hottest.occupation, detail: `${hottest.job_postings.toLocaleString()} postings`, color: P.teal },
  ];
  const th = { textAlign: 'left', padding: '6px 8px', color: P.muted, borderBottom: `1px solid ${P.border}`, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8 };
  return (
    <>
      <Panel>
        <Section title="Advertised vs Actual Wage Gap" badge="Simulated advertised data" color={P.amber} />
        <div style={{ color: P.muted, fontSize: 11, marginBottom: 14, lineHeight: 1.8 }}>
          Compares advertised median salary (2024, simulated) against the DOSM {official.wage_year} median of the matching industry.
          <strong style={{ color: P.amber }}> Overpriced</strong> = advertised &gt;15% above actual.
          <strong style={{ color: P.coral }}> Underpriced</strong> = advertised &gt;10% below actual.
        </div>
        <ResponsiveContainer width="100%" height={290}>
          <BarChart data={byGap} layout="vertical" margin={{ left: 0, right: 24 }}>
            <CartesianGrid {...gridProps} />
            <XAxis type="number" stroke={P.muted} tick={{ fill: P.muted, fontSize: 10 }} tickFormatter={(v) => `RM${(v / 1e3).toFixed(1)}k`} />
            <YAxis type="category" dataKey="occupation" stroke={P.muted} tick={{ fill: P.muted, fontSize: 9 }} width={148} />
            <Tooltip content={<ChartTip prefix="RM" />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="advertised_median_myr" name="Advertised Median" radius={[0, 4, 4, 0]}>
              {byGap.map((r) => <Cell key={r.occupation} fill={gapColor(r.gap_signal)} fillOpacity={0.85} />)}
            </Bar>
            <Bar dataKey="actual_median_myr" name="Actual Median" fill={P.muted} fillOpacity={0.35} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
      <Panel>
        <Section title="Gap Analysis Table" color={P.amber} />
        <div className="tbl-wrap">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
            <thead><tr>{['Occupation', 'Advertised', 'Actual', 'Gap (RM)', 'Gap %', 'Signal', 'Postings'].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {byAbs.map((r) => {
                const c = gapColor(r.gap_signal);
                return (
                  <tr key={r.occupation} onMouseEnter={() => setHover(r.occupation)} onMouseLeave={() => setHover(null)} style={{ borderBottom: `1px solid ${P.dim}`, background: hover === r.occupation ? rgba(c, 0.05) : 'transparent' }}>
                    <td style={{ padding: '9px 8px', fontWeight: 600 }}>{r.occupation}</td>
                    <td style={{ padding: '9px 8px', fontFamily: mono, color: P.teal }}>RM{r.advertised_median_myr.toLocaleString()}</td>
                    <td style={{ padding: '9px 8px', fontFamily: mono, color: P.muted }}>RM{r.actual_median_myr.toLocaleString()}</td>
                    <td style={{ padding: '9px 8px', fontFamily: mono, color: r.gap_adv_minus_actual > 0 ? P.amber : P.coral, fontWeight: 600 }}>{r.gap_adv_minus_actual > 0 ? '+' : ''}RM{r.gap_adv_minus_actual.toLocaleString()}</td>
                    <td style={{ padding: '9px 8px', fontFamily: mono, color: r.gap_pct > 15 ? P.amber : r.gap_pct < -10 ? P.coral : P.green, fontWeight: 700 }}>{r.gap_pct > 0 ? '+' : ''}{r.gap_pct}%</td>
                    <td style={{ padding: '9px 8px' }}><span style={{ background: rgba(c, 0.12), color: c, fontSize: 10, padding: '2px 8px', borderRadius: 10, border: `1px solid ${rgba(c, 0.35)}`, fontWeight: 600, whiteSpace: 'nowrap' }}>{r.gap_signal}</span></td>
                    <td style={{ padding: '9px 8px', color: P.muted, fontFamily: mono }}>{r.job_postings.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel>
        <Section title="Key Insights" color={P.green} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {insights.map((i) => (
            <div key={i.label} style={{ flex: 1, minWidth: 160, background: P.bg, border: `1px solid ${rgba(i.color, 0.25)}`, borderRadius: 10, padding: '13px 15px', borderLeft: `3px solid ${i.color}` }}>
              <div style={{ fontSize: 10, color: P.muted, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.8 }}>{i.label}</div>
              <div style={{ fontWeight: 700, color: i.color, fontSize: 13 }}>{i.val}</div>
              <div style={{ fontSize: 11, color: P.muted, marginTop: 3 }}>{i.detail}</div>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
