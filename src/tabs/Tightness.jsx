import { ResponsiveContainer, ComposedChart, BarChart, AreaChart, Area, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import data from '../data/lmi.json';
import { P, gridProps, axisProps } from '../theme.js';
import { Panel, Section, ChartTip } from '../components/ui.jsx';

const k = (v) => `${(v / 1e3).toFixed(0)}k`;

export default function Tightness() {
  const rows = data.t_tightness;
  return (
    <>
      <Panel>
        <Section title="Labour Market Tightness Ratio" sub="Vacancies ÷ Unemployed" badge="Key indicator" color={P.indigo} />
        <div style={{ color: P.muted, fontSize: 11, marginBottom: 14, lineHeight: 1.8 }}>Ratio above 1.0 means a tight market (employers compete for workers). Malaysia first crossed 1.0 in 2022.</div>
        <ResponsiveContainer width="100%" height={230}>
          <ComposedChart data={rows}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="year" {...axisProps} />
            <YAxis yAxisId="left" {...axisProps} />
            <YAxis yAxisId="right" orientation="right" stroke={P.teal} tick={{ fill: P.teal, fontSize: 11 }} tickFormatter={k} />
            <Tooltip content={<ChartTip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <ReferenceLine yAxisId="left" y={1} stroke={P.green} strokeDasharray="4 4" label={{ value: 'Equilibrium (1.0)', fill: P.green, fontSize: 10, position: 'insideTopRight' }} />
            <Bar yAxisId="right" dataKey="total_vacancies" name="Total Vacancies" fill={P.indigo} fillOpacity={0.25} radius={[3, 3, 0, 0]} />
            <Line yAxisId="left" type="monotone" dataKey="tightness_ratio" name="Tightness Ratio" stroke={P.indigo} strokeWidth={3} dot={{ fill: P.indigo, r: 6, stroke: P.card, strokeWidth: 2 }} />
            <Line yAxisId="left" type="monotone" dataKey="unemployment_rate" name="Unemp Rate %" stroke={P.coral} strokeWidth={2} strokeDasharray="5 4" dot={{ fill: P.coral, r: 4 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </Panel>
      <div className="grid2">
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Hard-to-Fill Vacancies" color={P.coral} />
          <ResponsiveContainer width="100%" height={165}>
            <BarChart data={rows}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="year" {...axisProps} />
              <YAxis {...axisProps} tickFormatter={k} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="hard_to_fill" name="Hard-to-Fill" fill={P.coral} fillOpacity={0.75} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Employment Growth (M)" color={P.green} />
          <ResponsiveContainer width="100%" height={165}>
            <AreaChart data={rows}>
              <defs>
                <linearGradient id="empG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={P.green} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={P.green} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="year" {...axisProps} />
              <YAxis domain={[15.5, 17]} {...axisProps} tickFormatter={(v) => `${v}M`} />
              <Tooltip content={<ChartTip suffix="M" />} />
              <Area type="monotone" dataKey="employed_millions" name="Employed (M)" stroke={P.green} fill="url(#empG)" strokeWidth={2.5} dot={{ fill: P.green, r: 4, stroke: P.card, strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </>
  );
}
