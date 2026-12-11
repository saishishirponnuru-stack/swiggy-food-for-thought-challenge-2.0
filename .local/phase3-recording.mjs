import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
const base='http://127.0.0.1:5173',browser=await chromium.launch(),page=await browser.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
try{
await page.goto(base+'/login?next=/control');await page.getByLabel('Demo email').fill('admin@campus.test');await page.getByLabel('Password',{exact:true}).fill('CampusDemo!2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForURL('**/control');
await page.locator('label').filter({hasText:/^\s*Outlet/}).locator('select').selectOption('10000000-0000-4000-8000-000000000001');
const counter=page.getByLabel('Pickup counter',{exact:true});
if(await counter.inputValue()==='QA collection counter'){await counter.fill('Counter A');await page.getByLabel('Reason for configuration change').fill('Owner-requested Phase III restoration of the campus pickup label');await page.getByRole('button',{name:'Save campus schedule'}).click();await page.getByRole('button',{name:'Confirm audited change'}).click();await expect(page.getByRole('status')).toContainText('Saved and recorded');}
await expect(counter).toHaveValue('Counter A');
await page.goto(base+'/login?next=/demo');await page.getByLabel('Demo email').fill('operator@campus.test');await page.getByLabel('Password',{exact:true}).fill('CampusDemo!2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForURL('**/demo');
await page.getByLabel('Scenario',{exact:true}).selectOption('drop');await page.getByRole('button',{name:'Review scenario preparation'}).click();await page.getByRole('button',{name:'Confirm fictional scenario setup'}).click();await expect(page.getByRole('status')).toContainText('Four labelled scenario dishes');
await page.getByRole('button',{name:'Freeze time'}).click();await expect(page.getByRole('button',{name:'Resume clock'})).toBeVisible();
await page.screenshot({path:'docs/qa/phase-iii/controller.png'});
const p=await browser.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.goto(base+'/demo/start');await p.getByRole('button',{name:'Start student demo'}).click();await p.waitForURL(base+'/');await p.goto(base+'/food/drops');await expect(p.getByRole('heading',{name:'Filter coffee break'})).toBeVisible();await expect(p.locator('article').filter({hasText:'Filter coffee break'}).getByRole('button',{name:'Reserve one portion'})).toBeEnabled();await expect(p.getByText('Live updates',{exact:true})).toBeVisible();await p.setViewportSize({width:1440,height:1000});await p.screenshot({path:'docs/qa/phase-iii/drops.png'});
await p.goto(base+'/food/quickpick?minutes=30&budget=80');await expect(p.locator('.food-card').first()).toBeVisible();await p.screenshot({path:'docs/qa/phase-iii/quickpick.png'});
fs.writeFileSync('docs/qa/phase-iii/handoff.json',JSON.stringify({date:new Date(),counter:'Counter A',clock:'Frozen at configured working day, approximately 10:00 IST',activeCampaign:'Filter coffee break',errors,health:await (await fetch(base+'/api/health')).json()},null,2));
}finally{await browser.close()}