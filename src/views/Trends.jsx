import { useState } from 'react';
import { Bars, ColumnChart, Dumbbell, LineChart, Numbers } from '../components/Charts.jsx';
import { ZONES } from './Today.jsx';
import { allInputs, scoreYears, yearLabel } from '../lib/score.js';
import official from '../data/official.json';
import quarterly from '../data/quarterly.json';
import formal from '../data/formal.json';
import old from '../data/prototype.json';

const rm = (v) => `RM${Math.round(v).toLocaleString('en-MY')}`;
const signed = (v, d = 1) => `${v > 0 ? '+' : ''}${v.toFixed(d)}`;
const sum = (a) => a.reduce((x, y) => x + y, 0);

const scores = scoreYears(allInputs(official), quarterly);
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

const YEARS = years.map((y) => String(y.year));
const ytd = official.ytd;
const SCORE_YEARS = scores.map(yearLabel);
const mean = (a) => sum(a) / a.length;
const QUARTERS = official.quarters.map((r) => {
  const i = r.q - 1;
  return {
    ...r, label: `Q${r.q} ${r.year}`,
    vacancies: quarterly.vacancies_k[r.year]?.[i],
    created: quarterly.jobs_created_k[r.year]?.[i],
    confidence: quarterly.business_confidence[r.year]?.[i],
  };
}).filter((r) => r.vacancies !== undefined);
const latestQ = QUARTERS.at(-1);
const THROUGH = ['March', 'June', 'September', 'December'][latestQ.q - 1];
// Current year so far, in the same shape as the yearly rows. No annual wage yet.
const soFar = ytd && {
  ...ytd,
  vacancies: mean(quarterly.vacancies_k[ytd.year]),
  tightness: mean(quarterly.vacancies_k[ytd.year]) / ytd.unemployed_k,
  confidence: mean(quarterly.business_confidence[ytd.year]),
  score: scores.at(-1).score,
};
const withNow = soFar ? [...years, soFar] : years;
const pick = (key) => years.map((y) => y[key]);
const month = (d) => new Date(d).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });

/** A chart of one or more yearly series, with its numbers underneath. */
function Yearly({ title, note, series, format, kind = 'line', labels = YEARS, head = 'Year', ...rest }) {
  return (
    <Card title={title} note={note}>
      {kind === 'line'
        ? <LineChart label={title} labels={labels} series={series} format={format} {...rest} />
        : <ColumnChart label={title} labels={labels} values={series[0].values} format={format} {...rest} />}
      <Numbers head={head} labels={labels} series={series} format={format} />
    </Card>
  );
}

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

const Card = ({ title, note, wide, children }) => (
  <section className={`glass chart-card${wide ? ' wide' : ''}`}>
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
  if (soFar) notes.unshift(`January to ${THROUGH} ${ytd.year}: unemployment ${latestQ.u_rate}%, ${Math.round(soFar.tightness * 100)} openings per 100 jobless, business confidence ${signed(soFar.confidence)}. Estimated score ${soFar.score}.`);
  return (
    <>
      <Card title="What stands out">
        <ul className="list">{notes.map((n) => <li key={n}><p>{n}</p></li>)}</ul>
      </Card>
      <Yearly title="Job market score" note="Out of 100. * is an estimate." labels={SCORE_YEARS} series={[{ name: 'Score', values: scores.map((r) => r.score) }]} domain={[0, 100]} zones={ZONES} />
      <Card title="What moved the score" note="Points out of 100. A darker cell is stronger.">
        <div className="scroll">
          <table className="heat">
            <thead><tr><th scope="col">Factor</th>{SCORE_YEARS.map((y) => <th key={y} scope="col">{y}</th>)}</tr></thead>
            <tbody>
              {scores.at(-1).factors.map((f, n) => (
                <tr key={f.id}><td>{f.name}</td>{scores.map((y) => <td key={y.year} style={{ '--heat': y.factors[n].points / 100 }}>{Math.round(y.factors[n].points)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Every year side by side" wide>
        <Table
          head={['Year', 'Score', 'Salary index', 'Median pay', 'Mean pay', 'Inflation', 'Unemployed', 'Openings per 100 jobless', 'Confidence']}
          rows={[...withNow].reverse().map((y) => [yearLabel(y), y.score, y.index?.toFixed(1) ?? 'Not out', y.median ? rm(y.median) : 'Not out', y.mean ? rm(y.mean) : 'Not out', `${signed(y.inflation)}%`, `${y.u_rate}%`, Math.round(y.tightness * 100), signed(y.confidence)])}
        />
      </Card>
    </>
  );
}

function Pay() {
  return (
    <>
      <Yearly title="Salary index" note="Mean monthly wage, 2021 = 100. DOSM, citizen employees." series={[{ name: 'Salary index', values: pick('index') }]} format={(v) => v.toFixed(1)} refLine={{ value: 100, label: '2021 = 100' }} />
      <Yearly title="Is pay beating prices?" note={`When the solid line is above the dashed line, pay buys more than the year before.${ytd ? ` ${ytd.year} annual survey is not out; formal sector median pay rose ${signed(ytd.wage_growth)}% to ${ytd.wage_period}, prices ${signed(ytd.inflation)}%.` : ''}`} series={[{ name: 'Wage growth', values: pick('wage_growth') }, { name: 'Inflation', values: pick('inflation') }]} format={(v) => `${signed(v)}%`} refLine={{ value: 0, label: '0%' }} />
      <Yearly title="Gap between industries" note="Highest industry median divided by the lowest. Lower is more equal." series={[{ name: 'Times', values: pick('gapRatio') }]} format={(v) => `${v.toFixed(2)}×`} />
      <Card title={`Median pay by sector, ${last.year}`} note="Industry and job type detail is under My pay.">
        <Bars items={[...official.sectors].sort((a, b) => b.years.at(-1).median - a.years.at(-1).median).map((x) => ({ key: x.code, label: x.name, value: x.years.at(-1).median, text: rm(x.years.at(-1).median) }))} />
        <Numbers head="Year" labels={YEARS} series={official.sectors.map((x) => ({ name: x.name, values: x.years.map((y) => y.median) }))} format={rm} />
      </Card>
      <Card title={`Formal sector, ${formal.period}`} note="A different DOSM series from the survey figures, so do not compare the two.">
        <div className="stats">
          <p><strong>{rm(formal.median)}</strong>median ({rm(formal.median_year_ago)} a year earlier)</p>
          <p><strong>{formal.employees_m} million</strong>Malaysian formal employees</p>
          <p><strong>{formal.below_1700_pct}%</strong>below RM1,700 ({formal.below_1700_pct_year_ago}% a year earlier)</p>
          <p><strong>{rm(formal.p10)}</strong>bottom tenth earn this or less</p>
          <p><strong>{rm(formal.p90)}</strong>top tenth earn this or more</p>
        </div>
        <p className="micro"><a href={formal.source} target="_blank" rel="noreferrer">DOSM release</a></p>
      </Card>
      <Card title="Formal pay by state" note={`Three highest and three lowest medians, ${formal.period}.`}>
        <Bars items={[...formal.states_top, ...formal.states_bottom].map((x) => ({ label: x.state, value: x.median, text: rm(x.median) }))} />
      </Card>
    </>
  );
}

function Jobs({ lfs }) {
  const months = lfs.rows;
  const now = months.at(-1);
  const monthly = (title, key, note) => (
    <Card title={title} note={now ? note : undefined}>
      {!now && <p>{lfs.status === 'loading' ? 'Loading…' : 'The live feed at api.data.gov.my is not answering. Yearly figures are in the other charts.'}</p>}
      {now && (
        <>
          <LineChart label={title} labels={months.map((r) => month(r.date))} series={[{ name: title, values: months.map((r) => r[key]) }]} format={(v) => `${v.toFixed(1)}%`} />
          <Numbers head="Month" labels={months.map((r) => month(r.date))} series={[{ name: title, values: months.map((r) => r[key]) }]} format={(v) => `${v}%`} />
        </>
      )}
    </Card>
  );
  const labels = QUARTERS.map((r) => r.label);
  const quarter = (title, key, format, note, kind, values = QUARTERS.map((r) => r[key])) => (
    <Yearly
      title={title} kind={kind} head="Quarter" format={format} labels={labels} series={[{ name: title, values }]}
      note={`${note} ${labels[0]} to ${latestQ.label}.`} {...(kind === 'column' ? { showEvery: 4 } : {})}
    />
  );
  return (
    <>
      {monthly('Unemployment, monthly', 'u_rate', now && `Now ${now.u_rate}%: ${Math.round(now.lf_unemployed)}k people, ${month(now.date)}, fetched live.`)}
      {monthly('Participation, monthly', 'p_rate', now && `Now ${now.p_rate}% of adults working or looking; ${(now.lf_employed / 1000).toFixed(2)}M employed.`)}
      {quarter('Openings per unemployed person', 'tightness', (v) => v.toFixed(2), 'Higher means employers compete harder for workers.', 'line', QUARTERS.map((r) => r.vacancies / r.unemployed_k))}
      {quarter('Vacancies', 'vacancies', (v) => `${v.toFixed(0)}k`, 'Open private sector positions, thousands.', 'column')}
      {quarter('Jobs created', 'created', (v) => `${v.toFixed(1)}k`, 'New private sector positions each quarter, thousands.', 'column')}
      {quarter('Employed people', 'employed', (v) => `${v.toFixed(2)}M`, 'Millions, quarterly survey.', 'line', QUARTERS.map((r) => r.employed_k / 1000))}
    </>
  );
}

function Business() {
  const labels = QUARTERS.map((r) => r.label);
  const values = QUARTERS.map((r) => r.confidence);
  return (
    <>
      <Yearly kind="column" title="Business confidence by year" note={`Bars above the line: more firms optimistic than pessimistic. * is ${latestQ.year} to ${ytd?.through}.`} labels={withNow.map(yearLabel)} series={[{ name: 'Confidence', values: withNow.map((y) => y.confidence) }]} format={(v) => signed(v)} />
      <Card title="Quarter by quarter" note={`${labels[0]} to ${latestQ.label}. Outlook for ${quarterly.latest_confidence.period}: ${signed(quarterly.latest_confidence.value)}. Touch a bar for its value.`}>
        <ColumnChart label="Business confidence by quarter" labels={labels} values={values} format={(v) => signed(v)} showEvery={4} />
        <Numbers head="Quarter" labels={labels} series={[{ name: 'Confidence', values }]} format={(v) => signed(v)} />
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
  return (
    <Card title="Advertised pay against actual pay" wide>
      <p className="warn">The advertised salaries and posting counts are simulated. Use this to see how the comparison would work, not as evidence.</p>
      <Dumbbell
        format={rm} names={[`Actual (DOSM ${official.wage_year})`, 'Advertised (simulated)']}
        rows={rows.map((r) => ({ label: r.occupation, a: r.actual, b: r.advertised_median_myr, text: `${signed(r.pct)}% · ${r.pct > 15 ? 'Ads above actual' : r.pct < -10 ? 'Ads below actual' : 'Close'}` }))}
      />
      <p className="micro">Actual is the median of the job's industry, a rough stand-in for the job itself.</p>
    </Card>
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
    <div className="screen trends">
      <div className="segment tabs" role="group" aria-label="Trends section">
        {Object.keys(TABS).map((t) => <button type="button" key={t} aria-pressed={t === tab} onClick={() => { setTab(t); window.scrollTo(0, 0); document.querySelector('.cards')?.scrollTo(0, 0); }}>{t}</button>)}
      </div>
      <div className={`cards ${tab === 'Archive' || tab === 'Wage gap' ? 'one' : ''}`} key={tab}><Active lfs={lfs} /></div>
    </div>
  );
}
