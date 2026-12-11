exec(open('.local/phase3-edit.py',encoding='utf8').read().split("edit('src/routes/demo")[0])
edit('src/routes/food/quickpick/+page.svelte',"    CAPACITY:", """    COLLECTION_CAPACITY:'The collection counter has no free handover in this break.',
    PREPARATION_CAPACITY:'The kitchen has no preparation capacity in this break.',
    CAPACITY:""")
edit('src/lib/components/FoodCard.svelte','class:nonveg={!item.vegetarian}','class:nonveg={!item.vegetarian || item.dietary==="egg"}')
edit('src/routes/demo/+page.svelte', "'One new batch will be added.'", "'The snack campaign is reused for this window.'")
edit('src/routes/demo/+page.svelte',"'/explore?q=Demo'","'/explore'")
edit('src/routes/demo/+page.svelte',"choose Demo dosa","choose plain dosa")
edit('src/lib/server/cart.ts',"""  const [{ data: cart }, { data: items }] = await Promise.all([
    locals.supabase.from('carts').select('lines,revision').maybeSingle(),
    locals.supabase.from('menu_items').select('*'),
  ]);
  const lines: Line[] = cart?.lines ?? [];""","""  const {data:cart,error}=await locals.supabase.from('carts').select('lines,revision').maybeSingle();
  if(error)throw error;
  const lines:Line[]=cart?.lines??[];
  const ids=[...new Set(lines.map(l=>l.item_id))];
  const {data:items,error:problem}=ids.length?await locals.supabase.from('menu_items').select('*').in('id',ids):{data:[],error:null};
  if(problem)throw problem;""")
edit('src/routes/food/budget/+page.svelte',"'Next verified opportunity: '+", "(Date.parse(slots[0])-Date.parse(data.clock?.now??'')<=data.breakMinutes*60000?'Available within your current break: ':'Next verified opportunity: ')+")
edit('src/routes/orders/+page.server.ts',".eq('user_id', user.id)",".eq('user_id', user.id)\n    .eq('internal_fixture',false)")
edit('src/routes/+page.server.ts',".eq('user_id', locals.user!.id)",".eq('user_id', locals.user!.id)\n          .eq('internal_fixture',false)")
edit('src/routes/demo/+page.svelte',"async function command(command:string)","async function command(command:string)")
