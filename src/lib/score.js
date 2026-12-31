// The job market score. Each factor is turned into 0-100 between two fixed
// anchors, then weighted. The anchors and weights are design choices, not a
// DOSM standard. Change them here.
export const clamp = (v) => Math.max(0, Math.min(100, v));
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const signed = (v, d = 1) => `${v > 0 ? '+' : ''}${v.toFixed(d)}`;

export const FACTORS = [
  {
    id: 'pay', name: 'Pay', weight: 35,
    question: 'Is pay rising faster than prices?',
    value: (i) => ((1 + i.wage_growth / 100) / (1 + i.inflation / 100) - 1) * 100,
    score: (v) => clamp(50 + v * 10),
    show: (v) => `${signed(v)}% after inflation`,
    rule: 'Average wage growth minus price growth. -5% scores 0, 0% scores 50, +5% scores 100. For 2026 the formal sector median stands in for the average wage until DOSM publishes the annual survey.',
  },
  {
    id: 'jobs', name: 'Jobs', weight: 25,
    question: 'How few people are out of work?',
    value: (i) => i.u_rate,
    score: (v) => clamp(((6 - v) / 4) * 100),
    show: (v) => `${v.toFixed(1)}% unemployed`,
    rule: 'Unemployment rate. 6% scores 0, 2% scores 100.',
  },
  {
    id: 'demand', name: 'Openings', weight: 20,
    question: 'Are employers looking for people?',
    value: (i, q) => avg(q.vacancies_k[i.year]) / i.unemployed_k,
    score: (v) => clamp((v / 0.5) * 100),
    show: (v) => `${Math.round(v * 100)} openings per 100 jobless`,
    rule: 'Private sector vacancies divided by unemployed people. 0 scores 0, 50 openings per 100 jobless scores 100.',
  },
  {
    id: 'mood', name: 'Business mood', weight: 20,
    question: 'Do businesses feel optimistic?',
    value: (i, q) => avg(q.business_confidence[i.year]),
    score: (v) => clamp(50 + v * (50 / 15)),
    show: (v) => `${signed(v)} confidence`,
    rule: 'DOSM business confidence, average of the year\'s quarters. -15 scores 0, 0 scores 50, +15 scores 100.',
  },
];

export const DEFAULT_WEIGHTS = Object.fromEntries(FACTORS.map((f) => [f.id, f.weight]));

/** Annual inputs, plus the current year so far if there is one. */
export const allInputs = (official) => (official.ytd ? [...official.inputs, official.ytd] : official.inputs);

/** "2026*" marks an estimate. */
export const yearLabel = (r) => `${r.year}${r.provisional ? '*' : ''}`;

export function scoreYears(inputs, quarterly, weights = DEFAULT_WEIGHTS) {
  const total = FACTORS.reduce((s, f) => s + weights[f.id], 0) || 1;
  return inputs.map((i) => {
    const factors = FACTORS.map((f) => {
      const value = f.value(i, quarterly);
      return { ...f, value, points: f.score(value), label: f.show(value) };
    });
    const score = factors.reduce((s, f) => s + f.points * weights[f.id], 0) / total;
    return { year: i.year, provisional: Boolean(i.provisional), score: Math.round(score), factors, weakest: [...factors].sort((a, b) => a.points - b.points)[0].id };
  });
}

export const verdict = (s) => (s >= 70
  ? { word: 'Sunny', text: 'A good time to look for work or ask for a raise.', weather: 'sun' }
  : s >= 50
    ? { word: 'Partly cloudy', text: 'Jobs are there, but some things are holding the market back.', weather: 'cloud' }
    : { word: 'Rainy', text: 'A tough market. Prepare well before you move.', weather: 'rain' });
