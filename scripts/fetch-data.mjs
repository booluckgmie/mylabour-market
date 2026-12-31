// Refreshes src/data/official.json from api.data.gov.my (DOSM).
// Usage: npm run data   (behind a proxy: NODE_USE_ENV_PROXY=1 npm run data)
import { readFile, writeFile } from 'node:fs/promises';

const get = async (id, query = '', tries = 4) => {
  const res = await fetch(`https://api.data.gov.my/data-catalogue?id=${id}&limit=10000${query}`);
  if (res.ok) return res.json();
  if (tries > 1) {
    await new Promise((r) => setTimeout(r, 20000));
    return get(id, query, tries - 1);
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
const cpiRows = (await get('cpi_annual')).filter((r) => r.division === 'overall');
const cpi = (y) => cpiRows.find((r) => year(r) === y).index;
const lfsYear = await get('lfs_year');
// One row of score inputs per year. 2019 is read only to work out 2020 wage growth.
const allSectors = await get('wages_sector');
const wageMean = (y) => allSectors.find((r) => r.sector === 'overall' && r.sex === 'both' && year(r) === y).wages_mean;
const inputs = national.map(({ year: y }) => {
  const l = lfsYear.find((r) => year(r) === y);
  return {
    year: y,
    wage_growth: +((wageMean(y) / wageMean(y - 1) - 1) * 100).toFixed(2),
    inflation: +((cpi(y) / cpi(y - 1) - 1) * 100).toFixed(2),
    u_rate: l.u_rate,
    unemployed_k: l.lf_unemployed,
    employed_k: l.lf_employed,
    p_rate: l.p_rate,
  };
});

const SECTORS = { mining: 'Mining & quarrying', services: 'Services', manufacturing: 'Manufacturing', construction: 'Construction', agriculture: 'Agriculture' };
const sectorSeries = Object.entries(SECTORS).map(([code, name]) => ({
  code, name,
  years: sectors.filter((r) => r.sector === code).sort((a, b) => year(a) - year(b)).map((r) => ({ year: year(r), ...pick(r) })),
}));

// Quarterly series up to the newest published quarter.
const avg = (a) => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2);
const cpiMonthly = await get('cpi_headline', '&filter=overall@division');
const cpiQuarter = (y, q) => {
  const m = cpiMonthly.filter((r) => year(r) === y && Math.ceil(+r.date.slice(5, 7) / 3) === q);
  return m.reduce((s, r) => s + r.index, 0) / m.length;
};
const quarters = (await get('lfs_qtr')).filter((r) => year(r) >= FROM).sort((a, b) => a.date.localeCompare(b.date)).map((r) => {
  const y = year(r);
  const q = Math.ceil(+r.date.slice(5, 7) / 3);
  return {
    year: y, q, u_rate: r.u_rate, unemployed_k: r.lf_unemployed, employed_k: r.lf_employed, p_rate: r.p_rate,
    inflation: +((cpiQuarter(y, q) / cpiQuarter(y - 1, q) - 1) * 100).toFixed(2),
  };
});

// The year after the last annual wage survey: averages of the quarters so far.
// Wage growth is an estimate from the formal sector median (formal.json).
const formal = JSON.parse(await readFile(new URL('../src/data/formal.json', import.meta.url)));
const current = quarters.filter((r) => r.year === latest + 1);
const ytd = current.length ? {
  year: latest + 1,
  provisional: true,
  through: `Q${current.at(-1).q}`,
  wage_period: formal.period,
  wage_growth: +((formal.median / formal.median_year_ago - 1) * 100).toFixed(2),
  inflation: avg(current.map((r) => r.inflation)),
  u_rate: avg(current.map((r) => r.u_rate)),
  unemployed_k: avg(current.map((r) => r.unemployed_k)),
  employed_k: avg(current.map((r) => r.employed_k)),
  p_rate: avg(current.map((r) => r.p_rate)),
} : null;

const out = {
  quarters,
  ytd,
  sectors: sectorSeries,
  inputs,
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
    growth: +((r.wages_median / state.find((p) => p.state === r.state && year(p) === year(r) - 1).wages_median - 1) * 100).toFixed(1),
    u_rate: lfs.find((l) => l.state === r.state && l.date === lfsDate)?.u_rate ?? null,
    p_rate: lfs.find((l) => l.state === r.state && l.date === lfsDate)?.p_rate ?? null,
  })).sort((a, b) => b.median - a.median),
  services_median: sectors.find((r) => r.sector === 'services' && year(r) === latest).wages_median,
};

await writeFile(new URL('../src/data/official.json', import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
console.log(`official.json: wages ${latest}, state LFS ${out.lfs_state_quarter}`);
