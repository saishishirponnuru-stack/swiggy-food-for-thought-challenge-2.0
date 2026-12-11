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
console.log('Verified campus counter through admin UI');}finally{await browser.close()}