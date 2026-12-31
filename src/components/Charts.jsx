import { useEffect, useRef, useState } from 'react';

// Small chart kit. Charts measure their box and draw in real pixels, so text
// stays readable at every screen size.

function Plot({ label, children }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="plot" ref={ref} role="img" aria-label={label}>
      {size && size.w > 0 && children(size.w, size.h)}
    </div>
  );
}

const summary = (label, labels, series, format) => `${label}. ${series.map((s) => `${s.name}: ${labels.map((l, i) => `${l} ${format(s.values[i])}`).join(', ')}`).join('. ')}`;

/** The table behind a chart, for anyone who wants the exact figures. */
export function Numbers({ labels, series, format = String, head = 'Period' }) {
  return (
    <details className="numbers">
      <summary>Show numbers</summary>
      <div className="scroll">
        <table>
          <thead><tr><th scope="col">{head}</th>{series.map((s) => <th key={s.name} scope="col">{s.name}</th>)}</tr></thead>
          <tbody>{labels.map((l, i) => <tr key={l}><td>{l}</td>{series.map((s) => <td key={s.name}>{(s.format ?? format)(s.values[i])}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}

/** Lines for change over time. A second series is dashed and named in the legend. */
export function LineChart({ labels, series, format = String, label, domain, zones = [], refLine, selected, onSelect }) {
  const [hover, setHover] = useState(null);
  const all = series.flatMap((s) => s.values);
  const spread = Math.max(...all) - Math.min(...all) || 1;
  const lo = domain ? domain[0] : Math.min(...all) - spread * 0.2;
  const hi = domain ? domain[1] : Math.max(...all) + spread * 0.25;
  const n = labels.length;
  const at = hover ?? (selected ?? null);
  return (
    <>
      {series.length > 1 && (
        <div className="legend micro">{series.map((s, i) => <span key={s.name}><i className={i ? 'dashed' : ''} />{s.name}</span>)}</div>
      )}
      <Plot label={summary(label, labels, series, format)}>
        {(w, h) => {
          const L = 8, R = 8, T = 24, B = 24;
          // zone names sit in a left gutter so they never cover a point
          const gutter = zones.length ? 40 : 0;
          const x = (i) => L + 24 + gutter + (i * (w - L - R - 48 - gutter)) / Math.max(1, n - 1);
          const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (h - T - B);
          const every = Math.ceil(n / Math.max(2, Math.floor(w / 56)));
          const move = (e) => {
            const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
            setHover(Math.max(0, Math.min(n - 1, Math.round(((px - x(0)) / (x(n - 1) - x(0) || 1)) * (n - 1)))));
          };
          return (
            <>
              <svg width={w} height={h} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)} onClick={() => hover !== null && onSelect?.(hover)}>
                {zones.map((z) => (
                  <g key={z.label}>
                    <rect className={`zone ${z.tone}`} x={L} width={w - L - R} y={y(z.to)} height={y(z.from) - y(z.to)} />
                    <text className="faint" x={L + 4} y={y(z.to) + 16}>{z.label}</text>
                  </g>
                ))}
                <line className="axis" x1={L} x2={w - R} y1={h - B} y2={h - B} />
                {refLine && (
                  <g>
                    <line className="ref" x1={L} x2={w - R} y1={y(refLine.value)} y2={y(refLine.value)} />
                    <text className="faint" x={w - R} y={y(refLine.value) + 16} textAnchor="end">{refLine.label}</text>
                  </g>
                )}
                {at !== null && <line className="cross" x1={x(at)} x2={x(at)} y1={T} y2={h - B} />}
                {series.map((s, k) => (
                  <g key={s.name}>
                    <polyline className={`series${k ? ' second' : ''}`} points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
                    {(n <= 12 || at !== null) && s.values.map((v, i) => (n <= 12 || i === at) && (
                      <circle className={`dot${k ? ' second' : ''}`} key={labels[i]} cx={x(i)} cy={y(v)} r={i === at ? 6 : 4} />
                    ))}
                  </g>
                ))}
                {series.length === 1 && n <= 12 && w / n > 48 && series[0].values.map((v, i) => (
                  <text className="value" key={labels[i]} x={x(i)} y={y(v) - 12} textAnchor="middle">{format(v)}</text>
                ))}
                {/* long series: name the high, the low and the latest point */}
                {series.length === 1 && n > 12 && [...new Set([series[0].values.indexOf(Math.max(...all)), series[0].values.indexOf(Math.min(...all)), n - 1])].filter((i) => i === n - 1 || Math.abs(x(n - 1) - x(i)) > 40).map((i) => (
                  <text className="value" key={i} x={x(i)} y={y(series[0].values[i]) + (series[0].values[i] === Math.min(...all) ? 16 : -8)} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>{format(series[0].values[i])}</text>
                ))}
                {labels.map((l, i) => (i % every === 0 || i === n - 1) && !(i !== n - 1 && n - 1 - i < every) && (
                  <text className="faint" key={l} x={x(i)} y={h - 8} textAnchor="middle">{l}</text>
                ))}
              </svg>
              {hover !== null && (
                <div className="tip micro" style={{ left: Math.max(0, Math.min(w - 152, x(hover) - 76)) }}>
                  <strong>{labels[hover]}</strong>
                  {series.map((s) => <span key={s.name}>{series.length > 1 ? `${s.name}: ` : ''}{format(s.values[hover])}</span>)}
                </div>
              )}
            </>
          );
        }}
      </Plot>
    </>
  );
}

/** Upright bars for counts and for values above or below zero. */
export function ColumnChart({ labels, values, format = String, label, showEvery }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  return (
    <Plot label={summary(label, labels, [{ name: label, values }], format)}>
      {(w, h) => {
        const T = 24, B = min < 0 ? 40 : 24;
        const slot = w / values.length;
        const bar = Math.max(2, Math.min(56, slot - (slot > 16 ? 8 : 2)));
        const y = (v) => T + ((max - v) / (max - min || 1)) * (h - T - B);
        const roomy = slot > 44;
        return (
          <>
            <svg width={w} height={h} onPointerLeave={() => setHover(null)}>
              {values.map((v, i) => {
                const cx = slot * i + slot / 2;
                return (
                  <g key={labels[i]} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)}>
                    <rect className="hit" x={slot * i} y="0" width={slot} height={h} />
                    <rect className={`bar${hover === i ? ' on' : ''}${v < 0 ? ' negative' : ''}`} x={cx - bar / 2} width={bar} y={Math.min(y(v), y(0))} height={Math.max(1, Math.abs(y(v) - y(0)))} rx={Math.min(4, bar / 2)} />
                    {roomy && <text className="value" x={cx} y={v < 0 ? y(v) + 16 : y(v) - 8} textAnchor="middle">{format(v)}</text>}
                    {(roomy || (showEvery && i % showEvery === 0)) && <text className="faint" x={roomy ? cx : slot * i} y={h - 8} textAnchor={roomy ? 'middle' : 'start'}>{roomy ? labels[i] : String(labels[i]).slice(-4)}</text>}
                  </g>
                );
              })}
              <line className="axis" x1="0" x2={w} y1={y(0)} y2={y(0)} />
            </svg>
            {hover !== null && !roomy && (
              <div className="tip micro" style={{ left: Math.max(0, Math.min(w - 152, slot * hover - 76)) }}><strong>{labels[hover]}</strong><span>{format(values[hover])}</span></div>
            )}
          </>
        );
      }}
    </Plot>
  );
}

/** Ranked horizontal bars with the value written beside each name. */
export function Bars({ items, max, onPick, picked }) {
  const top = max ?? Math.max(...items.map((i) => i.value));
  return (
    <ul className="bars">
      {items.map((i) => {
        const body = (
          <>
            <span className="line"><span>{i.label}</span><strong>{i.text}</strong></span>
            <span className="level"><i style={{ width: `${Math.max(1, Math.min(100, (i.value / top) * 100))}%` }} /></span>
            {i.note && <span className="micro note">{i.note}</span>}
          </>
        );
        const tone = `${i.alert ? 'attention ' : ''}${i.strong ? 'own' : ''}`;
        return (
          <li key={i.key ?? i.label} className={tone}>
            {onPick
              ? <button type="button" className="row-button" aria-pressed={picked === (i.key ?? i.label)} onClick={() => onPick(i.key ?? i.label)}>{body}</button>
              : body}
          </li>
        );
      })}
    </ul>
  );
}

/** Two dots per row joined by a line: the longer the line, the bigger the gap. */
export function Dumbbell({ rows, format, names }) {
  const max = Math.max(...rows.flatMap((r) => [r.a, r.b])) * 1.05;
  const pos = (v) => `${(v / max) * 100}%`;
  return (
    <>
      <div className="legend micro"><span><i className="solid-dot" />{names[0]}</span><span><i className="hollow-dot" />{names[1]}</span></div>
      <ul className="bars">
        {rows.map((r) => (
          <li key={r.label} title={`${r.label}: ${names[0]} ${format(r.a)}, ${names[1]} ${format(r.b)}`}>
            <span className="line"><span>{r.label}</span><strong>{r.text}</strong></span>
            <span className="dumbbell">
              <i className="link" style={{ left: pos(Math.min(r.a, r.b)), width: pos(Math.abs(r.a - r.b)) }} />
              <i className="solid-dot" style={{ left: pos(r.a) }} />
              <i className="hollow-dot" style={{ left: pos(r.b) }} />
            </span>
            <span className="micro note">{names[0]} {format(r.a)} · {names[1]} {format(r.b)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

const polar = (deg, r) => [120 + r * Math.cos((Math.PI * deg) / 180), 120 - r * Math.sin((Math.PI * deg) / 180)];
const arc = (from, to) => {
  const [x1, y1] = polar(180 - from * 1.8, 96);
  const [x2, y2] = polar(180 - to * 1.8, 96);
  return `M${x1} ${y1} A96 96 0 0 1 ${x2} ${y2}`;
};
const ZONES = [{ from: 0, to: 50, name: 'Rainy' }, { from: 50, to: 70, name: 'Cloudy' }, { from: 70, to: 100, name: 'Sunny' }];

/** A speedometer: three named zones and a needle. */
export function Dial({ score, shown = score }) {
  const here = score >= 70 ? 2 : score >= 50 ? 1 : 0;
  return (
    <svg className="dial" viewBox="-40 0 320 176" role="meter" aria-label="Job market score" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-valuetext={`${score} out of 100, ${ZONES[here].name}`}>
      {ZONES.map((z, i) => <path key={z.name} className={`arc a${i}${i === here ? ' on' : ''}`} d={arc(z.from + (i ? 0.8 : 0), z.to - (i < 2 ? 0.8 : 0))} />)}
      {ZONES.map((z, i) => {
        const [x, y] = polar(180 - ((z.from + z.to) / 2) * 1.8, 112);
        return <text key={z.name} className={i === here ? 'value' : 'faint'} x={x} y={Math.max(12, y)} textAnchor={['end', 'middle', 'start'][i]}>{z.name}</text>;
      })}
      <g className="needle" style={{ transform: `rotate(${score * 1.8}deg)` }}><path d="M36 120 L120 115 L120 125 Z" /></g>
      <circle className="hub" cx="120" cy="120" r="8" />
      <text className="dial-number" x="120" y="168" textAnchor="middle">{shown}</text>
      <text className="faint" x="24" y="142" textAnchor="middle">0</text>
      <text className="faint" x="216" y="142" textAnchor="middle">100</text>
    </svg>
  );
}
