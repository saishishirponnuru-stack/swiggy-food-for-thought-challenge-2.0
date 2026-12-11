from pathlib import Path
def change(path,mapping):
 p=Path(path);s=p.read_text(encoding='utf8')
 for a,b in mapping:
  assert a in s,a;s=s.replace(a,b,1)
 p.write_text(s,encoding='utf8')
change('src/hooks.server.ts',[('  const c = config();','  const started = performance.now();\n  let calls=0,upstream=0;\n  const c = config();'),('    cookies: {',"""    global:{fetch:async (input,init)=>{
      const start=performance.now(); calls++;
      try{return await fetch(input,init);}finally{upstream+=performance.now()-start;}
    }},
    cookies: {"""),("  response.headers.set('Cache-Control',","""  response.headers.set('Server-Timing', `app;dur=${(performance.now()-started).toFixed(1)}, upstream;dur=${upstream.toFixed(1)};desc="${calls} local service calls"`);
  response.headers.set('Cache-Control',""")])
change('src/routes/+layout.svelte',[('    cart.resume();',"    performance.mark('campus-interactive');\n    cart.resume();")])
p=Path('src/routes/food/budget/+page.svelte');s=p.read_text(encoding='utf8')
a=s.index("            {#if data.role === 'student'}<button");b=s.index('{/if}',a)+5
control=s[a:b].strip().replace("checked[meal.ids.join(':')]","checked[keyFor(ids)]").replace('check(meal.ids)','check(ids)').replace("?? ''","?? 'Within budget · collection not checked'")
s=s[:a]+'            {@render pickup(meal.ids)}'+s[b:]
s=s.replace('<section class="page">','{#snippet pickup(ids:string[])}'+control+'{/snippet}\n<section class="page">',1)
s=s.replace("  async function check(ids: string[]) {\n    const key = ids.join(':');","  function keyFor(ids:string[]) {return [data.user?.id,data.clock?.revision,...ids].join(':');}\n  async function check(ids: string[]) {\n    const key = keyFor(ids);")
s=s.replace('as meal (meal.ids[0])}<FoodCard','as meal (meal.ids[0])}<div><FoodCard').replace('/>{/each}\n    </div>{/if}','/>{@render pickup(meal.ids)}</div>{/each}\n    </div>{/if}',1)
p.write_text(s,encoding='utf8')
