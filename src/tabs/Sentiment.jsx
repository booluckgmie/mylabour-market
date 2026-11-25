import { ResponsiveContainer, ComposedChart, LineChart, AreaChart, Area, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import data from '../data/lmi.json';
import { P, rgba, gridProps, axisProps } from '../theme.js';
import { Panel, Section, ChartTip } from '../components/ui.jsx';

export default function Sentiment() {
  const s = data.t_sentiment;
  const dot = (c, r = 4) => ({ fill: c, r, stroke: P.card, strokeWidth: 2 });
  return (
    <>
      <Panel>
        <Section title="BCI & CCI Sentiment Indices" sub="Business + Consumer Confidence" badge="DOSM Feed" color={P.purple} />
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 14, fontSize: 11 }}>
          {[['BCI', P.purple, '50 = neutral. Above 50 expansion, below 50 contraction.'], ['CCI', P.teal, '100 = neutral. Above 100 optimistic, below 100 pessimistic.']].map(([n, c, t]) => (
            <div key={n} style={{ display: 'flex', gap: 6 }}><span style={{ color: c, fontWeight: 700 }}>{n}</span><span style={{ color: P.muted }}>{t}</span></div>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={230}>
          <ComposedChart data={s}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="year" {...axisProps} />
            <YAxis yAxisId="bci" domain={[35, 70]} stroke={P.purple} tick={{ fill: P.purple, fontSize: 11 }} />
            <YAxis yAxisId="cci" domain={[75, 130]} orientation="right" stroke={P.teal} tick={{ fill: P.teal, fontSize: 11 }} />
            <Tooltip content={<ChartTip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <ReferenceLine yAxisId="bci" y={50} stroke={P.purple} strokeDasharray="3 3" />
            <ReferenceLine yAxisId="cci" y={100} stroke={P.teal} strokeDasharray="3 3" />
            <Bar yAxisId="bci" dataKey="bci_score" name="BCI Normalised Score" fill={P.purple} fillOpacity={0.25} radius={[2, 2, 0, 0]} />
            <Line yAxisId="bci" type="monotone" dataKey="bci" name="BCI" stroke={P.purple} strokeWidth={2.5} dot={dot(P.purple)} />
            <Line yAxisId="bci" type="monotone" dataKey="bci_outlook" name="BCI Outlook" stroke={P.purple} strokeWidth={1.5} strokeDasharray="5 3" dot={false} />
            <Line yAxisId="cci" type="monotone" dataKey="cci" name="CCI" stroke={P.teal} strokeWidth={2.5} dot={dot(P.teal)} />
            <Line yAxisId="cci" type="monotone" dataKey="cci_future" name="CCI Future" stroke={P.teal} strokeWidth={1.5} strokeDasharray="5 3" dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </Panel>
      <div className="grid2">
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Sentiment Composite (0–100)" color={P.purple} />
          <ResponsiveContainer width="100%" height={165}>
            <AreaChart data={s}>
              <defs>
                <linearGradient id="sentG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={P.purple} stopOpacity={0.32} />
                  <stop offset="95%" stopColor={P.purple} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="year" {...axisProps} />
              <YAxis domain={[30, 75]} {...axisProps} />
              <Tooltip content={<ChartTip />} />
              <ReferenceLine y={50} stroke={rgba(P.muted, 0.4)} strokeDasharray="3 3" />
              <Area type="monotone" dataKey="sentiment_composite" name="Sentiment Composite" stroke={P.purple} fill="url(#sentG)" strokeWidth={2.5} dot={dot(P.purple)} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
        <Panel style={{ marginBottom: 0 }}>
          <Section title="Sentiment vs LMI Composite" color={P.teal} />
          <ResponsiveContainer width="100%" height={165}>
            <LineChart data={data.t_lmi_composite}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="year" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<ChartTip />} />
              <Line type="monotone" dataKey="lmi_composite" name="LMI Composite" stroke={P.teal} strokeWidth={2.5} dot={dot(P.teal)} />
              <Line type="monotone" dataKey="sentiment_component" name="Sentiment Score" stroke={P.purple} strokeWidth={2} strokeDasharray="5 3" dot={{ fill: P.purple, r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 11, color: P.muted, marginTop: 10, padding: '9px 12px', background: rgba(P.purple, 0.06), borderRadius: 8, border: `1px solid ${rgba(P.purple, 0.18)}` }}>
            COVID shock depressed both indices to record lows in 2020. Full recovery by 2024.
          </div>
        </Panel>
      </div>
    </>
  );
}
