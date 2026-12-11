import fs from 'node:fs';
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
for(const path of walk('src').filter(p=>p.endsWith('.svelte'))){let text=fs.readFileSync(path,'utf8');text=text.replace(/\{#each ((?:(?!\{\/each\})[\s\S])+?) as (\w+)(\s*,\s*\w+)?\}/g,(whole,expression,name,index)=>{const keys={c:'c',item:path.includes('orders/')||path.includes('Tickets')?'item.name':'item.id',name:'name',order:'order.id',job:'job.id',s:'s',id:'id',line:'line.item_id',slot:'slot',link:'link.href',combo:"combo.ids.join(':')",drop:'drop.id',batch:'batch.id',restaurant:'restaurant.id??restaurant.name',i:'i.name',candidate:'candidate.item.id',notification:'notification.id',token:'token.token',metric:path.includes('economics')?'metric.name':'metric.key',field:'field.key',node:'node.stage',r:'r.scenario',o:'o.id',f:'f.id',station:'station.id',m:'m'};if(!keys[name])throw Error(`Missing key for ${path}: ${name}`);return`{#each ${expression} as ${name}${index??''} (${keys[name]})}`;});
 if(path.includes('Catalogue'))text=text.replace('Search,Clock3,SlidersHorizontal,Plus,Minus,Leaf','Search,Plus,Leaf');
 if(path.includes('POS.svelte'))text=text.replace("import {goto}from '$app/navigation';",'');
 if(path.includes('partner/'))text=text.replace('money,type Item','money');
 if(path.includes('twin/'))text=text.replace('const state=new Map<number,string>();','const state:Record<number,string>={};').replace('state.set(e.id,e.stage)','state[e.id]=e.stage').replace('[...state.values()]','Object.values(state)');
 text=text.replace('catch{}});','catch{/* Discard malformed or expired saved references. */}});');
 if(path.endsWith('Live.svelte'))text=text.replaceAll('void refresh();','void safeRefresh();');
 fs.writeFileSync(path,text);
}
const replacements=[['src/routes/profile/+page.server.ts',"import {rpc}from '#lib/server/api.ts';",''],['tests/unit/domain.test.ts','simulate,compare','compare'],['scripts/start-local.mjs','catch{}await','catch{/* Wait for the local service to become healthy. */}await']];for(const[path,a,b]of replacements)fs.writeFileSync(path,fs.readFileSync(path,'utf8').replace(a,b));
