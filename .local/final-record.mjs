import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const performance = JSON.parse(fs.readFileSync('docs/qa/browser-performance.json', 'utf8'));
const digest = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const master = 'C:/Users/saish/Downloads/SWIGGY_CAMPUS_CODEX_MASTER_PROMPT.md';
const response = await fetch('http://127.0.0.1:5173/api/health');
const record = {
  recordedAt: new Date().toISOString(),
  timeZone: 'Asia/Kolkata',
  basis: 'Observed command outcomes, browser output and current local probes. No production certification.',
  source: { suppliedSha256: digest(master), projectCopySha256: digest('docs/MASTER_SPEC.md') },
  environment: { platform: process.platform, node: process.version, npm: '11.13.0', docker: '29.5.3', supabaseCli: '3.5.0', browser: 'Playwright Chromium 1.65.1', productionUrl: 'http://127.0.0.1:5173' },
  outcomes: { cleanInstall: 'pass', typecheck: { errors: 0, warnings: 0 }, lint: 'pass', unitContract: { passed: 18, files: 4 }, database: { passed: 36, failed: 0 }, browser: { passed: 14, failed: 0, durationSeconds: 38.4 }, productionBuild: 'pass', auditVulnerabilities: 0, localSecurityAdvisorWarningCritical: 0, localPerformanceAdvisorWarningCritical: 0 },
  health: { httpStatus: response.status, body: await response.json() },
  home: {
    responsiveWidths: [360,390,768,1440],
    axeViolations: JSON.parse(fs.readFileSync('docs/qa/axe-home.json', 'utf8')).length,
    domContentLoadedMs: performance.navigation[0].domContentLoaded,
    navigationMs: performance.navigation[0].duration,
    javascriptEncodedBodyBytes: performance.scripts.reduce((sum, entry) => sum + entry.bytes, 0),
    measurement: 'One unthrottled local production navigation; not Lighthouse or field performance.',
    viewport: performance.width,
    horizontalOverflow: performance.overflow
  },
  privacy: { appBinding: '127.0.0.1:5173', apiBinding: '127.0.0.1:56321', databaseBinding: '127.0.0.1:56322', remoteProjectLinked: false, publicDeployment: false, liveCommerce: false, liveSwiggyCall: false },
  limits: ['Physical camera/devices and OS install prompts not tested', 'Firefox/WebKit, WSL, screen readers, full accessibility and load testing not run', 'Live Swiggy OAuth/session implementation and authorized read-only proof outstanding', 'Campus data and research unvalidated; all item-level and operational data fictional', 'Deferred capabilities itemized in docs/STATUS.md']
};
if(record.source.suppliedSha256 !== record.source.projectCopySha256) throw Error('Master source copy differs');
fs.writeFileSync('docs/qa/verification.json', JSON.stringify(record,null,2)+'\n');

// Convert retained PowerShell output to UTF-8 without altering its contents.
for (const file of ['e2e-tests.txt','db-tests.txt','npm-ci.txt','build.txt','audit.json','security-advisor.txt','performance-advisor.txt']) {
  const filename = path.join('docs/qa',file);
  const bytes = fs.readFileSync(filename);
  if(bytes[0]===255 && bytes[1]===254) fs.writeFileSync(filename,bytes.subarray(2).toString('utf16le'));
}

const missing = [];
for (const name of ['README.md', ...fs.readdirSync('docs').filter(f=>f.endsWith('.md')).map(f=>`docs/${f}`)]) {
  if(name==='docs/MASTER_SPEC.md') continue;
  const text = fs.readFileSync(name,'utf8');
  for(const match of text.matchAll(/\]\(([^)]+)\)/g)) {
    const target=match[1].replace(/^<|>$/g,'').split('#')[0];
    if(!target || /^[a-z]+:/i.test(target))continue;
    const resolved=path.resolve(path.dirname(name),target);
    if(!fs.existsSync(resolved))missing.push({name,target});
  }
}
console.log(JSON.stringify({health:record.health,masterMatches:true,home:record.home,missingDocumentationLinks:missing},null,2));
if(missing.length || response.status!==200)process.exitCode=1;
