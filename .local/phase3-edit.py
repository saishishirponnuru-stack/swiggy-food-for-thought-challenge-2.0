from pathlib import Path
def edit(p,a,b):
 p=Path(p);s=p.read_text(encoding='utf8');assert a in s,(p,a);p.write_text(s.replace(a,b),encoding='utf8')
edit('src/routes/demo/+page.svelte',"import { act }","import {untrack} from 'svelte';\n  import { act }")
edit('src/routes/demo/+page.svelte',"base = $state('2026-12-02T10:00')","base = $state(untrack(()=> (data.preset??'')+'T10:00'))")
edit('src/routes/demo/+page.svelte',"'2026-12-07T' +","(data.preset??'')+'T' +")
edit('src/routes/demo/+page.svelte','  async function setClock',"""  async function command(command:string){busy=true;try{await act('demo_clock',{command});await refreshAll();message='Campus clock updated.';}catch(e){message=(e as Error).message;}finally{busy=false;}}
  async function setClock""")
edit('src/routes/demo/+page.svelte',"'Simulated clock, advances in real time'","data.clock.frozen?'Frozen for demonstration':'Simulated clock, advances in real time'")
edit('src/routes/demo/+page.svelte','<h2>Business time</h2>',"""<h2>Business time</h2><p>{data.status.open?'Open for service':'Closed for service'}</p>
    <div class="actions">{#each [['Breakfast','09:15'],['Morning break','10:30'],['Lunch rush','12:30'],['Afternoon snacks','15:00'],['After hours','20:11']] as [label,at]}<button class="secondary" disabled={!data.preset} onclick={()=>{base=data.preset+'T'+at;void setClock();}}>{label}</button>{/each}</div>
    <div class="actions"><button class="secondary" disabled={busy} onclick={()=>command(data.clock.frozen?'resume':'freeze')}>{data.clock.frozen?'Resume clock':'Freeze time'}</button>{#each ['5','15','30'] as minutes}<button class="secondary" disabled={busy} onclick={()=>command(minutes)}>+{minutes} min</button>{/each}</div>""")
edit('src/routes/+layout.server.ts',"import { rpc }","import {operating} from '#lib/domain/operating.ts';\nimport { rpc }")
edit('src/routes/+layout.server.ts','counter_name,open_minute,close_minute','counter_name,open_minute,close_minute,holidays,working_days,paused')
edit('src/routes/+layout.server.ts','    pickupCounter:', '    operating: clock && campusOutlet ? operating(clock.now,campusOutlet):null,\n    pickupCounter:')
edit('src/routes/food/quickpick/+page.svelte','<p class="muted">Canteen hours: 9:00 am–5:30 pm on configured working days.</p>',"""<p class="muted">Canteen hours: {data.outletHours} IST. {#if !data.operating?.open && data.operating?.next}Next operating window: {data.operating.next}.{/if}</p><a class="secondary" href="/food/budget">Plan a meal for later</a>""")
edit('src/routes/together/+page.svelte','Return during canteen hours.','{#if data.operating?.next}Next operating window: {data.operating.next}.{/if} Invitations last one hour. <a href="/food/budget">Plan a meal for later</a>.')
edit('src/routes/checkout/+page.svelte','<div class="bill-row"><span>Food subtotal</span><span>{money(subtotal)}</span></div>','')
edit('src/routes/checkout/+page.svelte','{#if rewardCap > 0}<label class="notice">','{#if rewardCap > 0}<label class="reward-choice">')
edit('src/routes/checkout/+page.svelte','{#if useRewards && rewardCap > 0}', '<div class="bill-row"><span>Food subtotal</span><span>{money(subtotal)}</span></div>\n      {#if useRewards && rewardCap > 0}')
with Path('src/routes/checkout/+page.svelte').open('a',encoding='utf8') as f:f.write('\n<style>.reward-choice{display:flex;align-items:center;gap:.75rem;margin:1rem 0;padding:1rem;background:#fff5e9;border-radius:.75rem}.reward-choice input{width:1.2rem;height:1.2rem;min-height:0;flex:none;margin:0}</style>')
edit('src/lib/components/CampusControls.svelte','overview.vendors[0]',"overview.vendors.find(v=>v.id==='10000000-0000-4000-8000-000000000001')??overview.vendors[0]")
edit('src/lib/domain/meals.ts','  const eligible =','  const prices=new Map(items.map(i=>[i.id,unitPrice(i,defaultOptions(i))]));\n  const eligible =')
edit('src/lib/domain/meals.ts','unitPrice(item, defaultOptions(item))','prices.get(item.id)!')
edit('src/routes/food/drops/+page.server.ts','load({ locals })','load({ locals, url })')
edit('src/routes/food/drops/+page.server.ts','  const drops =',"""  const preview=url.searchParams.get('campaign');
  const seen=new Set<string>();
  const visible=(batches as Drop[]).filter(b=>{
    if(preview) return b.title===preview;
    if(/^(QA fictional batch|Browser QA · afternoon batch|Phase II single-portion batch)( |$)/.test(b.title))return false;
    if(Date.parse(b.collection_end)<=Date.parse(clock.now))return false;
    if(b.item.internal_fixture){const key=[b.item.id,b.title,b.collection_start,b.collection_end].join('|');if(seen.has(key))return false;seen.add(key);}
    return true;
  });
  const drops =""")
edit('src/routes/food/drops/+page.server.ts','(batches as Drop[]).map','visible.map')
edit('src/routes/food/drops/+page.svelte','{drop.title}',"{drop.title==='Demo · fresh snack batch'?'Fresh afternoon snack batch':drop.title}")
edit('src/routes/food/drops/+page.svelte','{drop.item.name}</p>',"{drop.item.name.replace(/^Demo · /,'')}</p>")
edit('src/routes/food/drops/+page.svelte','Collect {time(drop.collection_start)}',"Collect {new Date(drop.collection_start).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'})} · {time(drop.collection_start)}")
edit('tests/e2e/extended.spec.ts',"await b.goto('/food/drops');","await b.goto('/food/drops?campaign='+encodeURIComponent(title));")
edit('tests/e2e/phase-ii.spec.ts',"await student.goto('/food/drops');","await student.goto('/food/drops?campaign='+encodeURIComponent(title));")
edit('tests/e2e/phase-ii.spec.ts',"hasText: 'Demo · fresh snack batch'","hasText: 'Fresh afternoon snack batch'")
