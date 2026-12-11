import fs from 'node:fs';
const file = process.argv[2];
if (!file) throw Error('Usage: node scripts/analyze-observations.mjs <anonymous observations.csv>');
// Header and timestamp-only CSV. Reject quoted fields rather than incorrectly interpreting free text.
const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);
if (lines.some((l) => l.includes('"')))
  throw Error('Use an RFC4180 CSV parser for quoted input; no results computed.');
const headers = lines.shift().split(',');
const rows = lines
  .filter(Boolean)
  .map((l) => Object.fromEntries(l.split(',').map((v, i) => [headers[i], v])));
const waits = rows
  .filter((r) => r.observed_or_recalled === 'observed' && r.arrival_utc && r.handover_utc)
  .map((r) => (Date.parse(r.handover_utc) - Date.parse(r.arrival_utc)) / 60000)
  .filter((v) => Number.isFinite(v) && v >= 0)
  .sort((a, b) => a - b);
const quantile = (p) => (waits.length ? waits[Math.max(0, Math.ceil(p * waits.length) - 1)] : null);
console.log(
  JSON.stringify(
    {
      rows: rows.length,
      completeObservedWaits: waits.length,
      missingOrUnobserved: rows.length - waits.length,
      inPersonP50Minutes: quantile(0.5),
      inPersonP90Minutes: quantile(0.9),
      warning: 'Descriptive only; no causal effect or waste reduction inferred.',
    },
    null,
    2,
  ),
);
