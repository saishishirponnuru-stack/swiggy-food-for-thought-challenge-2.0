import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { parse } from 'dotenv';
const state = JSON.parse(
  execFileSync(
    process.execPath,
    ['node_modules/supabase/dist/supabase.js', 'status', '-o', 'json'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  ),
);
if (!/^http:\/\/(127\.0\.0\.1|localhost):56321$/.test(state.API_URL))
  throw Error('Dedicated local API guard rejected status.');
const original = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '';
const previous = parse(original);
const paymentSecret = previous.DEMO_PAYMENT_SECRET ?? randomBytes(32).toString('hex');
const managed = new Set([
  'DEMO_MODE',
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'DEMO_PAYMENT_SECRET',
  'ORIGIN',
]);
const retained = original
  .split(/\r?\n/)
  .filter((line) => !managed.has(line.match(/^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=/)?.[1]))
  .join('\n')
  .trimEnd();
fs.writeFileSync(
  '.env',
  (retained ? retained + '\n' : '') +
    `DEMO_MODE=true\nSUPABASE_URL=${state.API_URL}\nSUPABASE_ANON_KEY=${state.ANON_KEY}\nSUPABASE_SERVICE_ROLE_KEY=${state.SERVICE_ROLE_KEY}\nDEMO_PAYMENT_SECRET=${paymentSecret}\nORIGIN=http://127.0.0.1:5173\n`,
);
console.log('Configured dedicated local .env (keys redacted).');
