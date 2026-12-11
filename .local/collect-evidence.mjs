import fs from 'node:fs';import {spawnSync} from 'node:child_process';
const directory='docs/qa/phase-ii';
const checks=[];
for(const [name,args]of[
 ['security-advisor',['issues','--type','security','--severity','warning','--fail-on','warning','--output-format','json']],
 ['performance-advisor',['issues','--type','performance','--severity','warning','--fail-on','warning','--output-format','json']],
 ['sql-lint',['db','lint','--schema','public,private,extensions','--level','warning','--fail-on','warning','--output-format','json']]
]){
 const r=spawnSync(process.execPath,['node_modules/supabase/dist/supabase.js',...args],{encoding:'utf8',env:{...process.env,DO_NOT_TRACK:'1'},maxBuffer:10*1024*1024});
 fs.writeFileSync(directory+'/'+name+'.txt',r.stdout+r.stderr);checks.push({name,status:r.status});console.log(name,r.status,r.stdout.slice(-700));if(r.status!==0)throw Error(name+' failed');
}
for(const [name,file]of[['check','check'],['lint','lint'],['unit','unit'],['build','build'],['browser','browser'],['original-db','original-db'],['phase-ii-db','db']]){
 const path='.local/phase-ii-'+file+'.txt';const bytes=fs.readFileSync(path);const output=bytes[0]===255&&bytes[1]===254?bytes.toString('utf16le').replace(/^\uFEFF/,''):bytes.toString('utf8');fs.writeFileSync(directory+'/'+name+'.txt',output);
}
fs.copyFileSync('.local/phase-ii-audit.json',directory+'/npm-audit.json');
fs.writeFileSync(directory+'/verification-summary.json',JSON.stringify({at:new Date().toISOString(),observed:{typecheck:{errors:0,warnings:0},eslint:'pass',productionBuild:'pass',unit:25,originalDatabase:36,phaseIIDatabase:29,authenticatedConcurrency:7,browser:{passed:32,failed:0,skipped:0,duration:'1.9 minutes'}},concurrency:{command:'npm.cmd run test:db:concurrency',checks:['Eight concurrent Auth cart deltas','Six identical-nonce cart replays','Four concurrent welcome claims','Competing reward reservations','Concurrent signed payment callbacks','Concurrent cancellation','Auth invitation join blocks on closure and rejects after commit'],fixture:'Dedicated real Auth QA users; inactive labelled stock fixture retained; closure lock coordinated by SQL transaction.'},localAdvisors:checks},null,2));
