import { useEffect, useRef, useState } from 'react';

const STEPS = [
  { view: 'today', target: 'score', title: 'One number to start', text: 'This score out of 100 says how good the job market is. Higher is better. The sky matches it: sun, clouds or rain.' },
  { view: 'today', target: 'years', title: 'Travel through time', text: 'Tap a year and watch the weather, the city lights and the tank change.' },
  { view: 'today', target: 'factors', title: 'What is behind it', text: 'Four things make up the score. The orange one is holding it back the most.' },
  { view: 'pay', target: 'nav', title: 'Your pay and the full picture', text: 'Compare your salary under "My pay". All the trends and analysis are under "Trends".' },
];

export default function Tutorial({ step, setStep, goTo }) {
  const [box, setBox] = useState(null);
  const next = useRef(null);
  const current = STEPS[step];

  useEffect(() => {
    goTo(current.view);
    const measure = () => {
      const el = document.querySelector(`[data-tour="${current.target}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      setBox({ top: r.top - 8, left: r.left - 8, width: r.width + 16, height: r.height + 16 });
    };
    const timer = setTimeout(() => {
      document.querySelector(`[data-tour="${current.target}"]`)?.scrollIntoView({ block: 'center', behavior: 'instant' });
      measure();
      next.current?.focus({ preventScroll: true });
    }, 450);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    return () => { clearTimeout(timer); window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure); };
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = (e) => e.key === 'Escape' && setStep(null);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [setStep]);

  const low = box && box.top + box.height / 2 > window.innerHeight / 2;
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {box && <div className="spot" style={box} />}
      <div className={`tour-card glass ${low ? 'at-top' : 'at-bottom'}`}>
        <p className="micro">Step {step + 1} of {STEPS.length}</p>
        <h2 id="tour-title">{current.title}</h2>
        <p>{current.text}</p>
        <div className="tour-actions">
          <button type="button" className="ghost" onClick={() => setStep(null)}>Skip</button>
          <button type="button" className="solid" ref={next} onClick={() => setStep(step + 1 < STEPS.length ? step + 1 : null)}>
            {step + 1 < STEPS.length ? 'Next' : 'Start exploring'}
          </button>
        </div>
      </div>
    </div>
  );
}
