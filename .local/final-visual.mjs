import fs from 'node:fs';
import { chromium, expect } from '@playwright/test';
const browser=await chromium.launch(), records=[];
const directory='docs/qa/phase-ii/viewports';
fs.mkdirSync(directory,{recursive:true});
try {
  for(const [name,role,route,width] of [
    ['home-phone',null,'/',390],['home-desktop',null,'/',1440],
    ['detail-phone',null,'/vendor/campus-canteen?item=30000000-0000-4000-8000-000000000001',390],
    ['pos-phone','manager','/partner/pos',390],['pos-desktop','manager','/partner/pos',1440],
    ['kitchen-phone','kitchen','/kitchen',390],['pickup-phone','pickup','/pickup-terminal',390],
    ['display-desktop','display','/display',1440],['control-phone','admin','/control',390],
    ['twin-phone','admin','/twin',390],['economics-phone','admin','/control/economics',390]
  ]) {
    const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    if(role){await page.goto('http://127.0.0.1:4173/login');await page.getByLabel('Demo email').fill(role+'@campus.test');await page.getByLabel('Password',{exact:true}).fill('CampusDemo!2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForURL('**/profile');}
    const response=await page.goto('http://127.0.0.1:4173'+route);
    await page.waitForTimeout(600);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
    expect(response.status(),name).toBe(200);expect(overflow,name).toBe(false);expect(errors,name).toEqual([]);
    await page.screenshot({path:directory+'/'+name+'.png'});
    records.push({name,role,route,width,status:response.status(),overflow,pageErrors:errors});
    await context.close();
  }
  fs.writeFileSync(directory+'/inspection.json',JSON.stringify({at:new Date().toISOString(),scope:'Read-only navigation and viewport capture; screenshots separately inspected by the agent.',records},null,2));
  console.log(JSON.stringify(records,null,2));
} finally {await browser.close();}
