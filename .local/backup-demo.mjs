import fs from 'node:fs';
import {execFileSync}from 'node:child_process';
const buffer=execFileSync('docker',['exec','supabase_db_SwiggyCampus','pg_dump','-U','postgres','-d','postgres','-Fc'],{maxBuffer:64*1024*1024,stdio:['ignore','pipe','pipe']});
fs.writeFileSync('.local/demo-before-reset.dump',buffer);
console.log('Dedicated fictional database backed up locally; contents not printed.');
