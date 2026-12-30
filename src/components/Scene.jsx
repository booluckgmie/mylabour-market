import { useMemo } from 'react';

// Full-bleed city scene. The weather follows the score and the number of lit
// windows grows with it. Original artwork drawn in SVG.
const rand = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };

const BUILDINGS = Array.from({ length: 30 }, (_, i) => ({
  x: i * 48 + rand(i) * 8, w: 32 + rand(i + 40) * 12, h: 48 + rand(i + 80) * 144,
}));

export default function Scene({ weather, score }) {
  const windows = useMemo(() => BUILDINGS.flatMap((b, i) => {
    const list = [];
    for (let y = 320 - b.h + 12; y < 308; y += 16) {
      for (let x = b.x + 6; x < b.x + b.w - 8; x += 12) list.push({ x, y, order: rand(i * 1000 + x + y) * 100 });
    }
    return list;
  }), []);
  return (
    <div className={`scene scene-${weather}`} aria-hidden="true">
      <div className="sun" />
      <div className="clouds"><i /><i /><i /></div>
      <div className="rain" />
      <svg className="city" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice">
        <path className="hill" d="M0 250 C 240 170 380 270 640 215 S 1100 150 1440 235 V320 H0Z" />
        <g className="buildings">
          {BUILDINGS.map((b) => <rect key={b.x} x={b.x} y={320 - b.h} width={b.w} height={b.h} rx="4" />)}
          {[1000, 1064].map((x) => (
            <path key={x} d={`M${x} 320 V120 h8 V88 h8 V56 h6 V16 h2 V56 h6 V88 h8 V120 h8 V320Z`} />
          ))}
          <rect x="1038" y="176" width="26" height="8" />
        </g>
        <g className="windows">
          {windows.map((w) => <rect key={`${w.x}-${w.y}`} x={w.x} y={w.y} width="4" height="6" className={w.order < score ? 'lit' : ''} />)}
        </g>
        <rect className="track" x="0" y="310" width="1440" height="2" />
        <g className="train">
          {[0, 44, 88].map((x) => (
            <g key={x} transform={`translate(${x} 296)`}>
              <rect width="40" height="14" rx="4" />
              <rect className="pane" x="6" y="3" width="10" height="5" /><rect className="pane" x="22" y="3" width="10" height="5" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
