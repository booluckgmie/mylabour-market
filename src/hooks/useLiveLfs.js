import { useEffect, useState } from 'react';

const URL = 'https://api.data.gov.my/data-catalogue?id=lfs_month&limit=36&sort=-date';

/**
 * Live monthly Labour Force Survey from OpenDOSM (data.gov.my).
 * Returns rows oldest-first. Falls back silently to status "error" so the
 * static 2020-2024 snapshot keeps the dashboard usable offline.
 */
export function useLiveLfs() {
  const [state, setState] = useState({ status: 'loading', rows: [] });
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(URL, { signal: ctrl.signal })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((rows) => setState({ status: 'ok', rows: [...rows].reverse() }))
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', rows: [] }); });
    return () => ctrl.abort();
  }, []);
  return state;
}
