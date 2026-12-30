import { useEffect, useRef, useState } from 'react';

/** Animates from the previous value to the new one. */
export function useCountUp(target, ms = 800) {
  const [value, setValue] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(target); return undefined; }
    const start = performance.now();
    const origin = from.current;
    let raf;
    const step = (now) => {
      const p = Math.min((now - start) / ms, 1);
      from.current = origin + (target - origin) * (1 - (1 - p) ** 3);
      setValue(Math.round(from.current));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}
