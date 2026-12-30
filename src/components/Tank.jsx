/** A glass tank filled to `level` percent. Exposed to screen readers as a meter. */
export default function Tank({ level, label, marks = [], alert = false }) {
  const h = Math.max(0, Math.min(100, level));
  return (
    <div className={`tank${alert ? ' alert' : ''}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(h)}>
      <div className="liquid" style={{ height: `${h}%` }}>
        <svg className="wave" viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 8 Q25 0 50 8 T100 8 T150 8 T200 8 V16 H0Z" />
        </svg>
        <span className="bubble b1" /><span className="bubble b2" /><span className="bubble b3" />
      </div>
      {marks.map((m) => (
        <div key={m.label} className="mark micro" style={{ bottom: `${Math.max(0, Math.min(100, m.at))}%` }}><span>{m.label}</span></div>
      ))}
    </div>
  );
}

/** Horizontal version used in lists. */
export const Level = ({ level, alert = false }) => (
  <span className={`level${alert ? ' alert' : ''}`} aria-hidden="true"><i style={{ width: `${Math.max(2, Math.min(100, level))}%` }} /></span>
);
