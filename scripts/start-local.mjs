import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, ['node_modules/supabase/dist/supabase.js', 'telemetry', 'disable'], {
  stdio: 'ignore',
});
try {
  execFileSync('docker', ['network', 'inspect', 'campus_private_local'], { stdio: 'ignore' });
} catch {
  execFileSync(
    'docker',
    [
      'network',
      'create',
      '--opt',
      'com.docker.network.bridge.host_binding_ipv4=127.0.0.1',
      'campus_private_local',
    ],
    { stdio: 'ignore' },
  );
}
execFileSync(
  process.execPath,
  [
    'node_modules/supabase/dist/supabase.js',
    'start',
    '--network-id',
    'campus_private_local',
    '--exclude',
    'studio,postgres-meta,logflare,vector,supavisor,edge-runtime,imgproxy,storage-api,mailpit',
  ],
  { stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000 },
);
await import('./loopback.mjs');
execFileSync(
  'docker',
  [
    'restart',
    'supabase_auth_SwiggyCampus',
    'supabase_rest_SwiggyCampus',
    'supabase_realtime_SwiggyCampus',
  ],
  { stdio: 'ignore' },
);
for (let attempt = 0; attempt < 30; attempt++) {
  try {
    const r = await fetch('http://127.0.0.1:56321/auth/v1/health');
    if (r.ok) break;
  } catch {
    /* Wait for the local service to become healthy. */
  }
  await new Promise((r) => setTimeout(r, 1000));
}
await import('./configure-local.mjs');
console.log('Dedicated local Supabase started; credentials remain in ignored .env.');
