export const P = {
  bg: '#050B18', card: '#080F20', border: 'rgba(255,255,255,0.07)',
  teal: '#00D9B8', amber: '#F5A623', coral: '#FF5757', indigo: '#818CF8',
  green: '#10B981', purple: '#C084FC', text: '#F1F5F9', muted: '#64748B', dim: '#0F1B2D',
};

export const rgba = (hex, a) => {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
};

export const scoreColor = (v) => (v >= 70 ? P.green : v >= 55 ? P.teal : v >= 40 ? P.amber : P.coral);
export const stateColor = (v) => (v >= 80 ? P.green : v >= 65 ? P.teal : v >= 50 ? P.amber : P.coral);
export const gapColor = (s) => (s === 'Overpriced ads' ? P.amber : s === 'Underpriced ads' ? P.coral : P.green);

export const card = (extra = {}) => ({
  background: P.card, border: `1px solid ${P.border}`, borderRadius: 14,
  padding: '20px 22px', marginBottom: 14, ...extra,
});
export const gridProps = { strokeDasharray: '3 3', stroke: rgba(P.muted, 0.14) };
export const axisProps = { stroke: P.muted, tick: { fill: P.muted, fontSize: 11 } };
export const mono = "'DM Mono', monospace";
