from pathlib import Path
def sub(file,a,b):
 p=Path(file);s=p.read_text(encoding='utf8');assert a in s,a;p.write_text(s.replace(a,b),encoding='utf8')
file='src/routes/food/drops/+page.svelte'
sub(file,"</p>{/if}<button\n          class=\"primary full\"","</p>{/if}{#if status(drop)==='Available now'}<button\n          class=\"primary full\"")
sub(file,"disabled={busy === drop.id || status(drop) !== 'Available now'}","disabled={busy === drop.id}")
sub(file,"{status(drop) === 'Available now' ? 'Reserve one portion' : status(drop)}","Reserve one portion")
sub(file,"</button>{#if !['Ended', 'Cancelled']", "</button>{/if}{#if !['Ended', 'Cancelled', 'Sold out']")
for state in ['Sold out','Cancelled']:
 sub('tests/e2e/phase-ii.spec.ts',f"await expect(card.getByRole('button', {{ name: '{state}', exact: true }})).toBeDisabled();", f"await expect(card.locator('.status-pill')).toHaveText('{state}');\n  await expect(card.getByRole('button', {{ name: 'Reserve one portion' }})).toHaveCount(0);")
sub('src/lib/domain/meals.ts',"unitPrice, defaultOptions","unitPrice, defaultOptions, optionGroups")
sub('src/lib/domain/meals.ts',"  const prices = new Map(items.map((i) => [i.id, unitPrice(i, defaultOptions(i))]));","""  const prices = new Map<string,number>();
  const units = new Map<string,number>();
  for(const item of items){
    const options=defaultOptions(item);
    prices.set(item.id,unitPrice(item,options));
    units.set(item.id,1+optionGroups(item).flatMap(g=>g.options).filter(o=>options.includes(o.id)).reduce((sum,o)=>sum+(o.units??0),0));
  }""")
sub('src/lib/domain/meals.ts',"item.stock > item.walk_in_stock","item.stock - item.walk_in_stock >= units.get(item.id)!")
sub('scripts/test-phase-iii-db.mjs',"  const menu = await query(", """  const cards = await rpc('walkthrough','drop_list');
  assert.ok(cards.some(c=>c.title==='Filter coffee break'));
  assert.ok(cards.every(c=>!c.internal_fixture && Date.parse(c.collection_end)>Date.parse(base)));
  const past = await rpc('walkthrough','drop_list',{view:'past'});
  assert.ok(past.length && past.every(c=>!c.internal_fixture && Date.parse(c.collection_end)<=Date.parse(base)));
  console.log('PASS Active and historical campaigns are separated before limiting; neither includes QA campaigns');
  const menu = await query(""")
sub('scripts/phase3-profile.mjs','page = await browser.newPage(),',"page = await browser.newPage({serviceWorkers:'block'}),")
sub('scripts/phase3-profile.mjs',"  await cdp.send('Performance.enable');","""  await cdp.send('Network.clearBrowserCache');
  const scripts = new Set(); let scriptBytes=0;
  cdp.on('Network.responseReceived',e=>{if(e.type==='Script')scripts.add(e.requestId);});
  cdp.on('Network.loadingFinished',e=>{if(scripts.has(e.requestId))scriptBytes+=e.encodedDataLength;});
  await cdp.send('Performance.enable');""")
sub('scripts/phase3-profile.mjs','  const readMetrics =',"""  result.load.scriptRequests=scripts.size;result.load.jsBytes=scriptBytes;
  const readMetrics =""")
