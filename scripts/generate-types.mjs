import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const output = execFileSync(
  process.execPath,
  ['node_modules/supabase/dist/supabase.js', 'gen', 'types', '--schema', 'public'],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024 },
);
fs.writeFileSync('src/lib/database.types.ts', output);
console.log('Public database types regenerated from the dedicated local stack.');
