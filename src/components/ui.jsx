import { useEffect, useState } from 'react';
import { P, rgba, card, mono, stateColor } from '../theme.js';

export function Gauge({ value, color, size = 150 }) {
  const r = (size - 28) / 2;
  const circ = 2 * Math.PI * r;
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const step = (now) => {
      const c = Math.min((now - start) / 1400, 1);
      setT((1 - Math.pow(1 - c, 3)) * (value / 100));
      if (c < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <svg width={size} height={size} style={{ position: 'absolute', top: 0, left: 0 }} role="img" aria-label={`Score ${value} out of 100`}>
        <circle cx={size / 2} cy={size / 2} r={r + 6} fill="none" stroke={rgba(color, 0.07)} strokeWidth={2} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={P.dim} strokeWidth={13} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={13}
          strokeDasharray={`${t * circ} ${circ - t * circ}`} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
      </svg>
      <div style={{ textAlign: 'center', zIndex: 1 }}>
        <div style={{ color, fontSize: size * 0.22, fontWeight: 800, fontFamily: mono, lineHeight: 1.1 }}>{value}</div>
        <div style={{ color: P.muted, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginTop: 2 }}>/100</div>
      </div>
    </div>
  );
}

export const ChartTip = ({ active, payload, label, prefix = '', suffix = '' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#04101E', border: `1px solid ${P.border}`, borderRadius: 10, padding: '12px 16px', fontSize: 12, boxShadow: '0 8px 32px rgba(0,0,0,.7)' }}>
      <div style={{ color: P.muted, marginBottom: 8, fontFamily: mono, fontSize: 11 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 20, marginBottom: 3 }}>
          <span style={{ color: P.muted }}>{p.name}</span>
          <strong style={{ color: p.color || P.text }}>
            {prefix}{typeof p.value === 'number' ? p.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : p.value}{suffix}
          </strong>
        </div>
      ))}
    </div>
  );
};

export function KpiCard({ label, value, unit, sub, color, trend }) {
  const [hover, setHover] = useState(false);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        background: P.card, border: `1px solid ${hover ? rgba(color, 0.45) : P.border}`, borderTop: `3px solid ${color}`,
        borderRadius: 14, padding: '20px 22px', flex: 1, minWidth: 148, transition: 'all .22s ease',
        boxShadow: hover ? `0 0 28px ${rgba(color, 0.18)},0 8px 28px rgba(0,0,0,.5)` : '0 2px 12px rgba(0,0,0,.35)',
        transform: hover ? 'translateY(-3px)' : 'none',
      }}>
      <div style={{ color: P.muted, fontSize: 9.5, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, fontWeight: 600 }}>{label}</div>
      <div style={{ color, fontSize: 28, fontWeight: 800, fontFamily: mono, lineHeight: 1, marginBottom: 8 }}>
        {value}<span style={{ fontSize: 12, color: P.muted, marginLeft: 4, fontWeight: 400 }}>{unit}</span>
      </div>
      <div style={{ color: P.muted, fontSize: 11, display: 'flex', alignItems: 'center', gap: 6 }}>
        {trend != null && (
          <span style={{ color: trend > 0 ? P.green : P.coral, background: rgba(trend > 0 ? P.green : P.coral, 0.12), padding: '2px 7px', borderRadius: 5, fontSize: 10, fontWeight: 700 }}>
            {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </span>
        )}
        <span>{sub}</span>
      </div>
    </div>
  );
}

export const Section = ({ title, sub, badge, color = P.teal }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
    <div style={{ width: 3, height: 20, background: `linear-gradient(180deg,${color},${rgba(color, 0.2)})`, borderRadius: 2 }} />
    <span style={{ color: P.text, fontWeight: 700, fontSize: 14.5 }}>{title}</span>
    {sub && <span style={{ color: P.muted, fontSize: 12 }}>{sub}</span>}
    {badge && (
      <span style={{ background: rgba(color, 0.12), color, fontSize: 9.5, padding: '3px 9px', borderRadius: 20, border: `1px solid ${rgba(color, 0.3)}`, letterSpacing: 0.8, fontWeight: 700 }}>{badge}</span>
    )}
  </div>
);

export const Panel = ({ children, style }) => <div style={card(style)}>{children}</div>;

export function TabButton({ label, active, onClick, badge }) {
  const [hover, setHover] = useState(false);
  return (
    <button type="button" onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        padding: '8px 18px', borderRadius: 10, cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: "'Space Grotesk',sans-serif", whiteSpace: 'nowrap',
        border: `1px solid ${active ? P.teal : hover ? rgba(P.teal, 0.3) : P.border}`,
        background: active ? `linear-gradient(135deg,${rgba(P.teal, 0.22)},${rgba(P.indigo, 0.16)})` : hover ? rgba(P.teal, 0.06) : 'transparent',
        color: active ? P.teal : hover ? rgba(P.teal, 0.85) : P.muted, transition: 'all .2s ease',
        boxShadow: active ? `0 0 18px ${rgba(P.teal, 0.28)}` : 'none', display: 'flex', alignItems: 'center', gap: 6, outline: 'none',
      }}>
      {label}
      {badge && <span style={{ background: active ? rgba(P.teal, 0.3) : rgba(P.amber, 0.2), color: active ? P.teal : P.amber, borderRadius: 8, fontSize: 8.5, padding: '1px 6px', fontWeight: 700 }}>{badge}</span>}
    </button>
  );
}

export function InfoCard({ icon, title, color, items }) {
  const [hover, setHover] = useState(false);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ background: P.card, border: `1px solid ${P.border}`, borderLeft: `4px solid ${color}`, borderRadius: 14, padding: '20px 22px', marginBottom: 10, transition: 'all .2s ease', boxShadow: hover ? `0 0 22px ${rgba(color, 0.12)}` : 'none', transform: hover ? 'translateX(3px)' : 'none' }}>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span aria-hidden="true">{icon}</span><span style={{ color }}>{title}</span>
      </div>
      {items.map((t, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
          <span style={{ color, marginTop: 1, flexShrink: 0 }}>▸</span>
          <span style={{ color: P.muted, fontSize: 12, lineHeight: 1.7 }}>{t}</span>
        </div>
      ))}
    </div>
  );
}

export function StateMap({ data }) {
  const [hover, setHover] = useState(null);
  const W = 560, H = 340;
  const pos = (lat, lon) => [((lon - 99.5) / 20) * W, H - ((lat - 0.8) / 6.6) * H];
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of state labour market scores"
      style={{ background: 'linear-gradient(135deg,#060C1A,#040910)', borderRadius: 10, border: `1px solid ${P.border}` }}>
      <text x={10} y={18} fill={P.muted} fontSize={8.5} fontFamily={mono} letterSpacing={1.5}>MY-LMI STATE MAP · 2024 · HOVER TO INSPECT</text>
      {data.map((o) => {
        const [x, y] = pos(o.lat, o.lon);
        const s = Math.sqrt(o.total_postings / 900) + 5;
        const c = stateColor(o.state_lmi_score);
        const on = hover === o.state;
        const bx = x > W * 0.68 ? x - 156 : x + s + 10;
        return (
          <g key={o.state} onMouseEnter={() => setHover(o.state)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
            {on && <circle cx={x} cy={y} r={s + 12} fill="none" stroke={c} strokeWidth={1} opacity={0.3} />}
            <circle cx={x} cy={y} r={s + 4} fill={rgba(c, 0.08)} />
            <circle cx={x} cy={y} r={on ? s + 2 : s} fill={rgba(c, on ? 0.92 : 0.65)} stroke={c} strokeWidth={on ? 2 : 1.5} style={{ transition: 'all .15s ease', filter: on ? `drop-shadow(0 0 10px ${c})` : 'none' }} />
            {on && (
              <g>
                <rect x={bx} y={y - 44} width={154} height={84} rx={8} fill="#04101E" stroke={rgba(c, 0.55)} strokeWidth={1.5} />
                <text x={bx + 10} y={y - 24} fill={P.text} fontSize={10.5} fontWeight="bold">{o.state}</text>
                <text x={bx + 10} y={y - 8} fill={c} fontSize={12} fontWeight="800">LMI: {o.state_lmi_score}</text>
                <text x={bx + 10} y={y + 8} fill={P.muted} fontSize={9}>Adv: RM{o.adv_median_salary.toLocaleString()}</text>
                <text x={bx + 10} y={y + 22} fill={P.muted} fontSize={9}>Unemp: {o.unemployment_rate}%</text>
                <text x={bx + 10} y={y + 35} fill={P.muted} fontSize={9}>{o.total_postings.toLocaleString()} postings</text>
              </g>
            )}
            {!on && o.state_lmi_score >= 72 && (
              <text x={x} y={y - s - 5} textAnchor="middle" fill={P.muted} fontSize={7.5} style={{ pointerEvents: 'none' }}>{o.state.replace('W.P. ', '').slice(0, 8)}</text>
            )}
          </g>
        );
      })}
      {[['≥80 Strong', P.green], ['>65 Good', P.teal], ['>50 Moderate', P.amber], ['<50 Weak', P.coral]].map(([l, c], i) => (
        <g key={l} transform={`translate(${W - 122},${H - 80 + i * 18})`}>
          <circle cx={6} cy={4} r={5} fill={rgba(c, 0.7)} stroke={c} strokeWidth={1} />
          <text x={16} y={8} fill={P.muted} fontSize={9}>{l}</text>
        </g>
      ))}
      <text x={W - 122} y={H - 88} fill={P.muted} fontSize={8.5}>● size = job postings</text>
    </svg>
  );
}
