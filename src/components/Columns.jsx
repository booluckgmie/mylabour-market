/**
 * Upright fill gauges side by side. Values may be negative: the fill then hangs
 * below a dashed zero line.
 */
export default function Columns({ items, dense = false, label, floor = 0 }) {
  const max = Math.max(0, ...items.map((i) => i.value));
  const min = Math.min(floor, ...items.map((i) => i.value));
  const span = max - min || 1;
  const zero = floor ? 0 : (-min / span) * 100;
  const base = floor || 0;
  return (
    <div className={`columns${dense ? ' dense' : ''}`} role="img" aria-label={`${label}. ${items.map((i) => `${i.label}: ${i.text}`).join('; ')}`}>
      {items.map((i) => (
        <div key={i.label} className={i.alert ? 'alert' : ''} title={`${i.label}: ${i.text}`} aria-hidden="true">
          {!dense && <span className="micro">{i.text}</span>}
          <div className="track">
            <i style={{ bottom: `${i.value < base ? zero - ((base - i.value) / span) * 100 : zero}%`, height: `${(Math.abs(i.value - base) / span) * 100}%` }} />
            {!floor && min < 0 && <b style={{ bottom: `${zero}%` }} />}
          </div>
          {!dense && <span className="micro">{i.label}</span>}
        </div>
      ))}
    </div>
  );
}
