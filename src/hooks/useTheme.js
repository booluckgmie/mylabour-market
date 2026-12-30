import { useState } from 'react';
import { flushSync } from 'react-dom';

export function useTheme() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'dark');
  const toggle = (event) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch { /* private mode */ }
      flushSync(() => setTheme(next));
    };
    // The new theme spreads out from the button where the browser supports it.
    const root = document.documentElement.style;
    root.setProperty('--x', `${event.clientX}px`);
    root.setProperty('--y', `${event.clientY}px`);
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  };
  return [theme, toggle];
}
