import fs from 'node:fs';import {chromium}from '@playwright/test';
const browser=await chromium.launch({headless:true});const page=await browser.newPage();const svg=fs.readFileSync('static/icon.svg','utf8');
for(const size of [192,512]){const result=await page.evaluate(async({svg,size})=>{const img=new Image();img.src='data:image/svg+xml;base64,'+btoa(svg);await img.decode();const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;canvas.getContext('2d').drawImage(img,0,0,size,size);return canvas.toDataURL('image/png').split(',')[1];},{svg,size});fs.writeFileSync(`static/icon-${size}.png`,Buffer.from(result,'base64'));}
await browser.close();console.log('Original vector icon rendered to 192/512 PNG.');
