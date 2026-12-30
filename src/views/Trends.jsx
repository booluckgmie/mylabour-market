import { useState } from 'react';
import Columns from '../components/Columns.jsx';
import { Level } from '../components/Tank.jsx';
import { scoreYears } from '../lib/score.js';
import official from '../data/official.json';
import quarterly from '../data/quarterly.json';
import formal from '../data/formal.json';
import old from '../data/prototype.json';

const rm = (v) => `RM${Math.round(v).toLocaleString('en-MY')}`;
const signed = (v, d = 1) => `${v > 0 ? '+' : ''}${v.toFixed(d)}`;
const sum = (a) => a.reduce((x, y) => x + y, 0);

const scores = scoreYears(official.inputs, quarterly);
const base = official.national.find((r) => r.year === 2021).mean;
const years = official.inputs.map((i, n) => {
  const wage = official.national.find((r) => r.year === i.year);
  const range = official.industry_range.find((r) => r.year === i.year);
  const vacancies = sum(quarterly.vacancies_k[i.year]) / 4;
  return {
    ...i, ...wage,
    index: (wage.mean / base) * 100,
    real: ((1 + i.wage_growth / 100) / (1 + i.inflation / 100) - 1) * 100,
    gapRatio: range.high / range.low,
    vacancies,
    tightness: vacancies / i.unemployed_k,
    created: sum(quarterly.jobs_created_k[i.year]),
    confidence: sum(quarterly.business_confidence[i.year]) / 4,
    score: scores[n].score,
    factors: scores[n].factors,
  };
});
const first = years[0];
const last = years.at(-1);

const cols = (key, show) => years.map((y) => ({ label: String(y.year), value: y[key], text: show(y[key]) }));

function Table({ head, rows }) {
  return (
    <div className="scroll">
      <table>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, n) => <td key={head[n]}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const Card = ({ title, note, children }) => (
  <section className="glass">
    <h2>{title}</h2>
    {note && <p className="micro">{note}</p>}
    {children}
  </section>
);

function Summary() {
  const lowest = [...last.factors].sort((a, b) => a.points - b.points)[0];
  const best = [...official.industry].sort((a, b) => b.growth - a.growth)[0];
  const notes = [
    `The score went from ${first.score} in ${first.year} to ${last.score} in ${last.year}, after peaking at ${Math.max(...years.map((y) => y.score))}.`,
    `The mean wage rose ${signed((last.mean / first.mean - 1) * 100)}% between ${first.year} and ${last.year}, to ${rm(last.mean)}. In ${last.year} it grew ${signed(last.real)}% after inflation.`,
    `Unemployment fell from ${first.u_rate}% to ${last.u_rate}%, and employment rose by ${((last.employed_k - first.employed_k) / 1000).toFixed(2)} million people.`,
    `There were ${Math.round(last.tightness * 100)} private sector openings per 100 jobless people, against ${Math.round(first.tightness * 100)} in ${first.year}.`,
    `${best.name} had the fastest median pay growth of any industry in ${last.year}, ${signed(best.growth)}%.`,
    `The weakest part of the ${last.year} score is ${lowest.name.toLowerCase()} (${Math.round(lowest.points)}/100).`,
  ];
  return (
    <>
      <Card title="What stands out">
        <ul className="list">{notes.map((n) => <li key={n}><p>{n}</p></li>)}</ul>
      </Card>
      <Card title="Every year side by side">
        <Table
          head={['Year', 'Score', 'Salary index', 'Median pay', 'Mean pay', 'Inflation', 'Unemployed', 'Openings per 100 jobless', 'Confidence']}
          rows={[...years].reverse().map((y) => [y.year, y.score, y.index.toFixed(1), rm(y.median), rm(y.mean), `${signed(y.inflation)}%`, `${y.u_rate}%`, Math.round(y.tightness * 100), signed(y.confidence)])}
        />
      </Card>
      <Card title="What moved the score" note="Points out of 100 for each factor.">
        <Table
          head={['Factor', ...years.map((y) => String(y.year)), 'Change']}
          rows={last.factors.map((f, n) => [f.name, ...years.map((y) => Math.round(y.factors[n].points)), signed(f.points - first.factors[n].points, 0)])}
        />
      </Card>
    </>
  );
}

function Pay() {
  return (
    <>
      <Card title="Salary index" note="Mean monthly wage, 2021 = 100. DOSM, citizen employees.">
        <Columns label="Salary index by year" items={cols('index', (v) => v.toFixed(1))} />
      </Card>
      <Card title="Pay growth after inflation">
        <Columns label="Real wage growth by year" items={cols('real', (v) => `${signed(v)}%`)} />
        <Table head={['Year', 'Wage growth', 'Inflation']} rows={years.map((y) => [y.year, `${signed(y.wage_growth)}%`, `${signed(y.inflation)}%`])} />
      </Card>
      <Card title="Wage inequality between industries" note="Highest industry median divided by the lowest.">
        <Columns label="Industry pay ratio by year" items={cols('gapRatio', (v) => `${v.toFixed(2)}×`)} />
      </Card>
      <Card title="Median pay by broad sector" note="Industry and job type detail for the latest year is under My pay.">
        <Table
          head={['Sector', ...years.map((y) => String(y.year))]}
          rows={official.sectors.map((s) => [s.name, ...s.years.map((y) => rm(y.median))])}
        />
      </Card>
      <Card title={`Formal sector, ${formal.period}`} note="A different DOSM series from the survey above, so do not compare the two.">
        <div className="stats">
          <p><strong>{rm(formal.median)}</strong>median ({rm(formal.median_year_ago)} a year earlier)</p>
          <p><strong>{formal.employees_m} million</strong>Malaysian formal employees</p>
          <p><strong>{formal.below_1700_pct}%</strong>below RM1,700 ({formal.below_1700_pct_year_ago}% a year earlier)</p>
          <p><strong>{rm(formal.p10)}</strong>bottom tenth earn this or less</p>
          <p><strong>{rm(formal.p90)}</strong>top tenth earn this or more</p>
        </div>
        <Table head={['State', 'Formal median']} rows={[...formal.states_top, ...formal.states_bottom].map((s) => [s.state, rm(s.median)])} />
        <p className="micro">Three highest and three lowest states. <a href={formal.source} target="_blank" rel="noreferrer">DOSM release</a></p>
      </Card>
    </>
  );
}

function Jobs({ lfs }) {
  const last36 = lfs.rows;
  const now = last36.at(-1);
  const month = (d) => new Date(d).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
  return (
    <>
      <Card title="Latest monthly survey" note={now ? `Labour Force Survey, ${month(now.date)}, fetched live.` : undefined}>
        {!now && <p>{lfs.status === 'loading' ? 'Loading…' : 'The live feed at api.data.gov.my is not answering. Yearly figures are below.'}</p>}
        {now && (
          <>
            <div className="stats">
              <p><strong>{now.u_rate}%</strong>unemployment</p>
              <p><strong>{now.p_rate}%</strong>participation</p>
              <p><strong>{(now.lf_employed / 1000).toFixed(2)}M</strong>employed</p>
              <p><strong>{Math.round(now.lf_unemployed)}k</strong>unemployed</p>
            </div>
            <p className="micro">Unemployment rate, {month(last36[0].date)} to {month(now.date)}. Bars start at 2.5%.</p>
            <Columns dense floor={2.5} label="Monthly unemployment rate" items={last36.map((r) => ({ label: month(r.date), value: r.u_rate, text: `${r.u_rate}%` }))} />
            <p className="micro">Participation rate, same months. Bars start at 69%.</p>
            <Columns dense floor={69} label="Monthly participation rate" items={last36.map((r) => ({ label: month(r.date), value: r.p_rate, text: `${r.p_rate}%` }))} />
          </>
        )}
      </Card>
      <Card title="Market tightness" note="Private sector vacancies per unemployed person. Higher means employers compete harder for workers.">
        <Columns label="Tightness ratio by year" items={cols('tightness', (v) => v.toFixed(2))} />
      </Card>
      <Card title="Vacancies" note="Average open positions, thousands.">
        <Columns label="Vacancies by year" items={cols('vacancies', (v) => `${v.toFixed(0)}k`)} />
      </Card>
      <Card title="Jobs created" note="New private sector positions in the year, thousands.">
        <Columns label="Jobs created by year" items={cols('created', (v) => `${v.toFixed(0)}k`)} />
      </Card>
      <Card title="Employment">
        <Columns label="Employed people by year, millions" items={years.map((y) => ({ label: String(y.year), value: y.employed_k / 1000, text: `${(y.employed_k / 1000).toFixed(2)}M` }))} />
        <Table head={['Year', 'Unemployment', 'Participation', 'Unemployed']} rows={years.map((y) => [y.year, `${y.u_rate}%`, `${y.p_rate}%`, `${Math.round(y.unemployed_k)}k`])} />
      </Card>
    </>
  );
}

function Business() {
  const quarters = years.flatMap((y) => quarterly.business_confidence[y.year].map((v, q) => ({ label: `Q${q + 1} ${y.year}`, value: v, text: signed(v) })));
  return (
    <>
      <Card title="Business confidence by year" note="DOSM confidence indicator. Above 0 means more firms are optimistic than pessimistic.">
        <Columns label="Business confidence by year" items={cols('confidence', (v) => signed(v))} />
      </Card>
      <Card title="Quarter by quarter" note={`${quarters[0].label} to ${quarters.at(-1).label}. Latest release, ${quarterly.latest_confidence.period}: ${signed(quarterly.latest_confidence.value)}.`}>
        <Columns dense label="Business confidence by quarter" items={quarters} />
        <Table head={['Year', 'Q1', 'Q2', 'Q3', 'Q4']} rows={years.map((y) => [y.year, ...quarterly.business_confidence[y.year].map((v) => signed(v))])} />
      </Card>
      <Card title="Consumer confidence">
        <p>DOSM does not appear to publish a consumer index. The earlier prototype's figures are in the Archive tab.</p>
      </Card>
    </>
  );
}

// DOSM industry used as the "actual" pay for each occupation in the wage gap.
const SECTION = { 'Software Engineer': 'J', 'Data Analyst / Scientist': 'J', 'Financial Analyst': 'K', 'Civil / Structural Engineer': 'F', 'Nurse / Medical Officer': 'Q', 'Sales Executive': 'G', 'Machine Operator': 'C', 'General Worker': 'C' };

function Gap() {
  const rows = old.t_wage_gap_2024.map((r) => {
    const actual = official.industry.find((i) => i.code === SECTION[r.occupation])?.median ?? official.services_median;
    return { ...r, actual, pct: (r.advertised_median_myr / actual - 1) * 100 };
  }).sort((a, b) => b.pct - a.pct);
  const max = Math.max(...rows.map((r) => r.advertised_median_myr));
  return (
    <>
      <Card title="Advertised pay against actual pay">
        <p className="warn">The advertised salaries and posting counts are simulated. Use this to see how the comparison would work, not as evidence.</p>
        <ul className="list">
          {rows.map((r) => (
            <li key={r.occupation}>
              <div className="line"><strong>{r.occupation}</strong><span>{signed(r.pct)}% · {r.pct > 15 ? 'Ads above actual' : r.pct < -10 ? 'Ads below actual' : 'Close'}</span></div>
              <Level level={(r.advertised_median_myr / max) * 100} />
              <Level level={(r.actual / max) * 100} />
              <p className="micro">Advertised {rm(r.advertised_median_myr)} (simulated) · industry median {rm(r.actual)} (DOSM {official.wage_year}) · {r.job_postings.toLocaleString()} postings (simulated)</p>
            </li>
          ))}
        </ul>
        <p className="micro">Each job is matched to its industry's median, which is a rough stand-in for the job itself.</p>
      </Card>
    </>
  );
}

function Archive() {
  return (
    <>
      <Card title="Figures from the earlier prototype">
        <p className="warn">Kept for reference. These have no traceable source or do not match DOSM, so do not cite them.</p>
      </Card>
      <Card title="Old composite index" note="Replaced by the score on Today.">
        <Table head={['Year', 'Composite', 'Signal', 'Salary', 'Employment', 'Tightness', 'Sentiment']} rows={old.t_lmi_composite.map((r) => [r.year, r.lmi_composite, r.market_signal, r.salary_component, r.employment_component, r.tightness_component, r.sentiment_component])} />
      </Card>
      <Card title="Old salary and vacancy series">
        <Table head={['Year', 'Salary index', 'Weighted wage', 'High÷low', 'Vacancies', 'Hires', 'Hard to fill', 'Tightness']} rows={old.t_salary_index.map((s, n) => { const t = old.t_tightness[n]; return [s.year, s.salary_index, rm(s.weighted_mean_wage_myr), `${s.wage_ratio_high_low}×`, t.total_vacancies.toLocaleString(), t.total_hires.toLocaleString(), t.hard_to_fill.toLocaleString(), t.tightness_ratio]; })} />
      </Card>
      <Card title="Old business and consumer sentiment">
        <Table head={['Year', 'BCI', 'BCI outlook', 'CCI', 'CCI future', 'Composite']} rows={old.t_sentiment.map((r) => [r.year, r.bci, r.bci_outlook, r.cci, r.cci_future, r.sentiment_composite])} />
      </Card>
      <Card title="Old state index, 2024" note="Salary, postings and applications were advertised-job estimates.">
        <Table head={['State', 'Score', 'Advertised median', 'Unemployed', 'Postings', 'Applications per posting']} rows={old.t_state_lmi_2024.map((r) => [r.state, r.state_lmi_score, rm(r.adv_median_salary), `${r.unemployment_rate}%`, r.total_postings.toLocaleString(), r.apps_per_posting])} />
      </Card>
      <Card title="Old sector wages, 2024">
        <Table head={['Sector', 'Mean wage', 'Growth']} rows={old.sector_wages_2024.map((r) => [r.sector, rm(r.wage), `${r.growth}%`])} />
      </Card>
    </>
  );
}

const TABS = { Summary, Pay, Jobs, Business, 'Wage gap': Gap, Archive };

export default function Trends({ lfs }) {
  const [tab, setTab] = useState('Summary');
  const Active = TABS[tab];
  return (
    <div className="wrap page stack">
      <div className="segment tabs" role="group" aria-label="Trends section">
        {Object.keys(TABS).map((t) => <button type="button" key={t} aria-pressed={t === tab} onClick={() => { setTab(t); window.scrollTo(0, 0); }}>{t}</button>)}
      </div>
      <div className="stack" key={tab}><Active lfs={lfs} /></div>
    </div>
  );
}
