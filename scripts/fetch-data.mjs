// Refreshes src/data/official.json from api.data.gov.my (DOSM).
// Usage: npm run data   (behind a proxy: NODE_USE_ENV_PROXY=1 npm run data)
import { writeFile } from 'node:fs/promises';

const get = async (id, tries = 4) => {
  const res = await fetch(`https://api.data.gov.my/data-catalogue?id=${id}&limit=10000`);
  if (res.ok) return res.json();
  if (tries > 1) {
    await new Promise((r) => setTimeout(r, 20000));
    return get(id, tries - 1);
  }
  throw new Error(`${id}: HTTP ${res.status}`);
};

const SECTIONS = {
  A: 'Agriculture', B: 'Mining & quarrying', C: 'Manufacturing', D: 'Electricity & gas', E: 'Water & waste',
  F: 'Construction', G: 'Wholesale & retail', H: 'Transport & storage', I: 'Accommodation & F&B',
  J: 'Information & comms', K: 'Finance & insurance', L: 'Real estate', M: 'Professional & technical',
  N: 'Admin & support', O: 'Public admin & defence', P: 'Education', Q: 'Health & social work',
  R: 'Arts & recreation', S: 'Other services',
};
const OCCUPATIONS = {
  managers: 'Managers', professionals: 'Professionals', technicians: 'Technicians & associates',
  clerical: 'Clerical support', service_sales: 'Service & sales', agriculture: 'Skilled agriculture',
  craft: 'Craft & trades', operators: 'Plant & machine operators', elementary: 'Elementary',
};

const FROM = 2020;
const both = (rows) => rows.filter((r) => r.sex === 'both' && +r.date.slice(0, 4) >= FROM);
const year = (r) => +r.date.slice(0, 4);
const pick = (r) => ({ median: r.wages_median, mean: r.wages_mean });

const sectors = both(await get('wages_sector'));
const industry = both(await get('wages_industry'));
const occupation = both(await get('wages_occupation'));
const state = both(await get('wages_state'));
const lfs = await get('lfs_qtr_state');

const latest = Math.max(...sectors.map(year));
const national = sectors.filter((r) => r.sector === 'overall').sort((a, b) => year(a) - year(b))
  .map((r) => ({ year: year(r), ...pick(r) }));
const byGroup = (rows, key, names) => Object.entries(names).map(([code, name]) => {
  const own = rows.filter((r) => r[key] === code);
  const now = own.find((r) => year(r) === latest);
  const prev = own.find((r) => year(r) === latest - 1);
  return { code, name, ...pick(now), growth: +((now.wages_median / prev.wages_median - 1) * 100).toFixed(1) };
}).sort((a, b) => b.median - a.median);

const lfsDate = lfs.map((r) => r.date).sort().at(-1);
const out = {
  wage_year: latest,
  lfs_state_quarter: `${lfsDate.slice(0, 4)} Q${Math.floor(+lfsDate.slice(5, 7) / 3) + 1}`,
  national,
  industry_range: national.map(({ year: y }) => {
    const m = industry.filter((r) => year(r) === y && r.section in SECTIONS).map((r) => r.wages_median);
    return { year: y, high: Math.max(...m), low: Math.min(...m) };
  }),
  industry: byGroup(industry, 'section', SECTIONS),
  occupation: byGroup(occupation, 'occupation', OCCUPATIONS),
  states: state.filter((r) => year(r) === latest && r.state !== 'Malaysia').map((r) => ({
    state: r.state, ...pick(r),
    u_rate: lfs.find((l) => l.state === r.state && l.date === lfsDate)?.u_rate ?? null,
  })).sort((a, b) => b.median - a.median),
  services_median: sectors.find((r) => r.sector === 'services' && year(r) === latest).wages_median,
};

await writeFile(new URL('../src/data/official.json', import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
console.log(`official.json: wages ${latest}, state LFS ${out.lfs_state_quarter}`);
