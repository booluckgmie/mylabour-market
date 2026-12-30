import { ResponsiveContainer, ComposedChart, BarChart, Bar, Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';
import data from '../data/lmi.json';
import official from '../data/official.json';
import { P, rgba, scoreColor, gridProps, axisProps, mono } from '../theme.js';
import { Gauge, KpiCard, Panel, Section, ChartTip } from '../components/ui.jsx';
import { useLiveLfs } from '../hooks/useLiveLfs.js';

const monthLabel = (d) => new Date(d).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });

function LivePanel() {
  const { status, rows } = useLiveLfs();
  if (status === 'loading') return <Panel><Section title="Live Labour Force Survey" badge="OpenDOSM" color={P.green} /><div style={{ color: P.muted, fontSize: 12 }}>Loading latest data…</div></Panel>;
  if (status === 'error') return <Panel><Section title="Live Labour Force Survey" badge="OFFLINE" color={P.coral} /><div style={{ color: P.muted, fontSize: 12 }}>Could not reach api.data.gov.my. Showing the 2020–2024 snapshot only.</div></Panel>;
  const last = rows[rows.length - 1];
  const prev = rows[rows.length - 2];
  const series = rows.map((r) => ({ month: monthLabel(r.date), unemployment: r.u_rate, participation: r.p_rate }));
  const delta = (a, b) => +(a - b).toFixed(1);
  return (
    <Panel>
      <Section title="Live Labour Force Survey" sub={`latest: ${monthLabel(last.date)}`} badge="OpenDOSM · LIVE" color={P.green} />
      <div className="row">
        <KpiCard label="Unemployment rate" value={last.u_rate} unit="%" sub="vs prior month" color={P.coral} trend={delta(last.u_rate, prev.u_rate) || undefined} />
        <KpiCard label="Participation rate" value={last.p_rate} unit="%" sub="Labour force / pop." color={P.teal} />
        <KpiCard label="Employed" value={(last.lf_employed / 1000).toFixed(2)} unit="M" sub="Persons" color={P.green} />
        <KpiCard label="Unemployed" value={Math.round(last.lf_unemployed)} unit="k" sub="Persons" color={P.amber} />
      </div>
      <ResponsiveContainer width="100%" height={190}>
        <LineChart data={series}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="month" {...axisProps} interval={Math.ceil(series.length / 8)} />
          <YAxis yAxisId="u" domain={['auto', 'auto']} stroke={P.coral} tick={{ fill: P.coral, fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
          <YAxis yAxisId="p" orientation="right" domain={['auto', 'auto']} stroke={P.teal} tick={{ fill: P.teal, fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
          <Tooltip content={<ChartTip suffix="%" />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line yAxisId="u" type="monotone" dataKey="unemployment" name="Unemployment" stroke={P.coral} strokeWidth={2.5} dot={false} />
          <Line yAxisId="p" type="monotone" dataKey="participation" name="Participation" stroke={P.teal} strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <div style={{ fontSize: 10.5, color: P.muted, marginTop: 8 }}>Source: DOSM Labour Force Survey (lfs_month) via api.data.gov.my, last 36 months.</div>
    </Panel>
  );
}

export default function Overview() {
  const lmi = data.t_lmi_composite;
  const u = lmi[lmi.length - 1];
  const first = lmi[0];
  const mean = (y) => official.national.find((r) => r.year === y).mean;
  const wy = official.wage_year;
  const salaryIndex = +((mean(wy) / mean(2021)) * 100).toFixed(1);
  const salaryGrowth = +((mean(wy) / mean(wy - 1) - 1) * 100).toFixed(1);
  const radar = ['salary', 'employment', 'tightness', 'sentiment'].map((k) => ({ dim: k[0].toUpperCase() + k.slice(1), 2020: first[`${k}_component`], 2024: u[`${k}_component`] }));
  return (
    <>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 14 }}>
        <Panel style={{ textAlign: 'center', minWidth: 210, marginBottom: 0 }}>
          <div style={{ color: P.muted, fontSize: 9.5, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>MY-LMI Composite</div>
          <Gauge value={u.lmi_composite} color={scoreColor(u.lmi_composite)} size={155} />
          <div style={{ marginTop: 12, fontWeight: 700, color: scoreColor(u.lmi_composite) }}>{u.market_signal}</div>
          <div style={{ color: P.muted, fontSize: 11 }}>{u.year} · Malaysia</div>
        </Panel>
        <div style={{ flex: 1, minWidth: 280 }}>
          <div className="row">
            <KpiCard label="Salary Index" value={salaryIndex} sub={`${wy} · 2021=100`} color={P.amber} trend={salaryGrowth} />
            <KpiCard label="Unemployment" value={u.unemployment_rate} unit="%" sub={`${u.year} snapshot`} color={P.coral} />
            <KpiCard label="Tightness Ratio" value={u.tightness_ratio} sub={u.market_condition} color={P.indigo} />
          </div>
          <div className="row">
            <KpiCard label="BCI" value={u.bci} sub="Business · 50=neutral" color={P.purple} />
            <KpiCard label="CCI" value={u.cci} sub="Consumer · 100=neutral" color={P.teal} />
            <KpiCard label="Vacancies" value={`${(data.t_tightness[4].total_vacancies / 1e3).toFixed(0)}k`} sub="Open roles 2024" color={P.green} />
          </div>
        </div>
      </div>

      <LivePanel />

      <Panel>
        <Section title="MY-LMI Composite — Component Breakdown" badge="2020 – 2024" />
        <ResponsiveContainer width="100%" height={230}>
          <ComposedChart data={lmi}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="year" {...axisProps} />
            <YAxis domain={[0, 110]} {...axisProps} />
            <Tooltip content={<ChartTip />} />
            <Legend wrapperStyle={{ fontSize: 11, color: P.muted }} />
            <ReferenceLine y={70} stroke={P.green} strokeDasharray="4 4" label={{ value: 'Strong', fill: P.green, fontSize: 10, position: 'insideTopRight' }} />
            <ReferenceLine y={50} stroke={P.amber} strokeDasharray="4 4" label={{ value: 'Moderate', fill: P.amber, fontSize: 10, position: 'insideTopRight' }} />
            <Bar dataKey="sentiment_component" name="Sentiment (20%)" stackId="a" fill={P.purple} fillOpacity={0.55} />
            <Bar dataKey="tightness_component" name="Tightness (20%)" stackId="a" fill={P.indigo} fillOpacity={0.55} />
            <Bar dataKey="employment_component" name="Employment (25%)" stackId="a" fill={P.teal} fillOpacity={0.3} />
            <Bar dataKey="salary_component" name="Salary (35%)" stackId="a" fill={P.amber} fillOpacity={0.55} radius={[3, 3, 0, 0]} />
            <Line type="monotone" dataKey="lmi_composite" name="LMI Composite" stroke={P.teal} strokeWidth={3} dot={{ fill: P.teal, r: 5, stroke: P.card, strokeWidth: 2 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </Panel>

      <div className="grid2">
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Year-on-Year Signal" />
          {lmi.map((r) => (
            <div key={r.year} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ fontFamily: mono, color: P.muted, fontSize: 12, width: 38 }}>{r.year}</span>
              <div style={{ flex: 1, height: 8, background: P.dim, borderRadius: 4 }}>
                <div style={{ width: `${r.lmi_composite}%`, height: '100%', background: scoreColor(r.lmi_composite), borderRadius: 4 }} />
              </div>
              <span style={{ fontFamily: mono, fontWeight: 700, color: scoreColor(r.lmi_composite), width: 42, textAlign: 'right' }}>{r.lmi_composite}</span>
              <span style={{ fontSize: 10, color: P.muted, width: 62 }}>{r.market_signal}</span>
            </div>
          ))}
        </Panel>
        <Panel style={{ marginBottom: 0 }}>
          <Section title={`Median wage by industry ${official.wage_year}`} sub="(top 10, RM/month)" color={P.amber} />
          <ResponsiveContainer width="100%" height={185}>
            <BarChart data={official.industry.slice(0, 10)} layout="vertical" margin={{ left: 0, right: 16 }}>
              <XAxis type="number" {...axisProps} tickFormatter={(v) => `RM${(v / 1e3).toFixed(1)}k`} />
              <YAxis type="category" dataKey="name" stroke={P.muted} tick={{ fill: P.muted, fontSize: 9 }} width={130} />
              <Tooltip content={<ChartTip prefix="RM" />} />
              <Bar dataKey="median" name="Median Wage" radius={[0, 4, 4, 0]} maxBarSize={15}>
                {official.industry.slice(0, 10).map((_, i) => <Cell key={i} fill={i < 3 ? P.teal : i < 6 ? P.amber : P.coral} fillOpacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel style={{ marginTop: 14 }}>
        <Section title="Component Shift: 2020 → 2024" badge="All 4 dimensions" color={P.purple} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 280px', minWidth: 260 }}>
            <ResponsiveContainer width="100%" height={210}>
              <RadarChart data={radar}>
                <PolarGrid stroke={rgba(P.muted, 0.18)} />
                <PolarAngleAxis dataKey="dim" tick={{ fill: P.muted, fontSize: 11 }} />
                <Radar name="2020" dataKey="2020" stroke={P.coral} fill={P.coral} fillOpacity={0.12} strokeWidth={2} />
                <Radar name="2024" dataKey="2024" stroke={P.teal} fill={P.teal} fillOpacity={0.18} strokeWidth={2} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Tooltip content={<ChartTip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            {radar.map((r) => (
              <div key={r.dim} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: P.muted }}>{r.dim}</span>
                  <span style={{ fontFamily: mono, color: r[2024] - r[2020] >= 0 ? P.green : P.coral, fontWeight: 700 }}>{r[2024] - r[2020] >= 0 ? '+' : ''}{(r[2024] - r[2020]).toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Panel>
    </>
  );
}
