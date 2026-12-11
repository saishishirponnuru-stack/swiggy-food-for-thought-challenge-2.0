from pathlib import Path
def edit(path, old, new):
 p=Path(path);s=p.read_text(encoding='utf-8');assert old in s,(path,old);p.write_text(s.replace(old,new),encoding='utf-8')
edit('src/routes/demo/+page.svelte','as [label,at]}','as [label,at] (at)}')
edit('src/routes/demo/+page.svelte',"as minutes}","as minutes (minutes)}")
edit('src/routes/orders/+page.svelte','as current}','as current (current)}')
edit('src/routes/+layout.svelte',"  import { page }", "  import { refreshAll } from '$app/navigation';\n  import { page }")
edit('src/routes/+layout.svelte','  const ops =', '''  // Routes with live order streams also pick up clock revisions. Other signed-in
  // screens need only a small clock read, not an unconditional route reload.
  $effect(() => {
    const revision = data.clock?.revision;
    if (!revision) return;
    let checking = false, disposed = false;
    async function checkClock() {
      if (checking || disposed || document.hidden || !navigator.onLine) return;
      checking = true;
      try {
        const response = await fetch('/api/clock', {cache:'no-store',signal:AbortSignal.timeout(5000)});
        if (response.ok && (await response.json()).revision !== revision && !disposed) await refreshAll();
      } catch { /* Preserve the last snapshot while offline. */ }
      finally { checking = false; }
    }
    const timer = setInterval(checkClock, 5000);
    document.addEventListener('visibilitychange',checkClock);
    return () => {disposed=true;clearInterval(timer);document.removeEventListener('visibilitychange',checkClock);};
  });
  const ops =''')
edit('tests/e2e/phase-iii.spec.ts',"await p.reload();await expect(p.locator('.concept')).toContainText('8:26');","await expect(p.locator('.concept')).toContainText('8:26',{timeout:15000});")
edit('src/lib/cart.svelte.ts','if (queue.length) void pump();\n    else void sync();','if (queue.length) void pump(); // Otherwise the layout already supplied a versioned server snapshot.')
edit('scripts/configure-local.mjs',"const previous = fs.existsSync('.env') ? parse(fs.readFileSync('.env')) : {};", """const original = fs.existsSync('.env') ? fs.readFileSync('.env','utf8') : '';
const previous = parse(original);""")
edit('scripts/configure-local.mjs',"fs.writeFileSync(\n  '.env',","""const managed = new Set(['DEMO_MODE','SUPABASE_URL','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY','DEMO_PAYMENT_SECRET','ORIGIN']);
const retained = original.split(/\\r?\\n/).filter(line => !managed.has(line.match(/^\\s*(?:export\\s+)?([A-Za-z_]\\w*)\\s*=/)?.[1])).join('\\n').trimEnd();
fs.writeFileSync(
  '.env', (retained ? retained + '\\n' : '') +""")
