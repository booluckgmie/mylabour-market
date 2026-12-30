import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scoreYears } from '../src/lib/score.js';

const load = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)));
const rows = scoreYears(load('official.json').inputs, load('quarterly.json'));

test('one score per year, 2020 to 2025, all within 0-100', () => {
  assert.deepEqual(rows.map((r) => r.year), [2020, 2021, 2022, 2023, 2024, 2025]);
  for (const r of rows) {
    assert.ok(r.score >= 0 && r.score <= 100, `${r.year}: ${r.score}`);
    for (const f of r.factors) assert.ok(Number.isFinite(f.points), `${r.year} ${f.id}`);
  }
});

test('2025 scores above 2020', () => assert.ok(rows.at(-1).score > rows[0].score));
