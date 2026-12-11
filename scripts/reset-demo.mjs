import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
if (process.argv.length !== 3 || process.argv[2] !== '--confirm-dedicated-local-demo')
  throw Error(
    'Destructive reset not confirmed. Read README. The only accepted flag is --confirm-dedicated-local-demo.',
  );
const config = fs.readFileSync('supabase/config.jsonc', 'utf8');
if (!config.includes('"project_id": "SwiggyCampus"') || fs.existsSync('supabase/.temp/project-ref'))
  throw Error('Refusing reset: dedicated unlinked local project guard failed.');
const state = JSON.parse(
  execFileSync(
    process.execPath,
    ['node_modules/supabase/dist/supabase.js', 'status', '-o', 'json'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  ),
);
if (
  state.API_URL !== 'http://127.0.0.1:56321' ||
  state.DB_URL !== 'postgresql://postgres:postgres@127.0.0.1:56322/postgres'
)
  throw Error('Refusing reset: target is not the exact dedicated local database.');
execFileSync(process.execPath, ['node_modules/supabase/dist/supabase.js', 'db', 'reset'], {
  stdio: ['ignore', 'pipe', 'pipe'],
});
console.log(
  'Dedicated fictional local database reset. Re-run npm run db:seed. No remote database was targeted.',
);
