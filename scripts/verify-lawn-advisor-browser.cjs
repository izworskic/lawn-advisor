"use strict";
const assert=require("node:assert/strict"),{spawn}=require("node:child_process"),fs=require("node:fs"),{chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright-core");
const {fallbackPlan,evidenceNotice}=require("../lib/lawn-plan-evidence.cjs");
const origin="http://127.0.0.1:8771";
const city={city:"Bay City",state:"MI",zone:"6a",grassType:"Fine Fescue",soilType:"Clay loam",challenges:"Drainage",avgLastFrost:"May 3",avgFirstFrost:"Oct 12"};
const fallback={...fallbackPlan(city),location:"Bay City, MI 48706",mode:"regional-fallback"};
const generated={...fallback,mode:"generated-regional",evidenceNotice:evidenceNotice+" AI-generated regional planning draft; claims not independently verified.",generatedAt:new Date().toISOString(),searchResults:2,tasks:[...fallback.tasks,...fallback.tasks.slice(0,2)],calendar:[{month:3,task:"mow",intensity:1}]};
(async()=>{
 const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","8771","-H","127.0.0.1"],{stdio:"ignore"});let browser;
 try{
  let ready=false;for(let i=0;i<60;i++){try{if((await fetch(origin,{signal:AbortSignal.timeout(1500)})).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}assert.ok(ready,"Local production build did not start");
  browser=await chromium.launch({channel:"chrome",headless:true});fs.mkdirSync("artifacts/lawn-browser",{recursive:true});
  for(const width of [360,390,768,1440]){
   const ctx=await browser.newContext({viewport:{width,height:900},timezoneId:"America/Detroit",serviceWorkers:"block"});
   const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
   let mode="fallback",posts=0;
   await ctx.route("**/*",async r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.origin===origin&&u.pathname==="/api/lawn-plan"&&req.method()==="POST"){
     posts++;assert.equal(req.postDataJSON().address,"48706");
     const answer=mode==="fallback"?{plan:fallback,degraded:true,geography:"zip-reference"}:mode==="wrong"?{plan:{...generated,location:"Tampa, FL 33602"},geography:"zip-reference"}:mode==="bad"?{plan:{...generated,tasks:[{title:"Invalid"}]},geography:"zip-reference"}:{plan:generated,geography:"zip-reference"};
     await new Promise(resolve=>setTimeout(resolve,500));
     return r.fulfill({status:200,contentType:"application/json",body:JSON.stringify(answer)});
    }
    if(u.origin===origin&&req.method()==="GET")return r.continue();return r.abort();
   });
   await p.goto(origin,{waitUntil:"domcontentloaded"});const input=p.getByRole("textbox",{name:"US ZIP code or address ending in ZIP"});
   const submit=()=>p.getByRole("button",{name:/Build My Lawn Plan/}).click();
   await input.fill("48706");await submit();await input.isDisabled().then(v=>assert.ok(v));await p.keyboard.press("Enter");await p.keyboard.press("Enter");
   await p.getByText("Regional reference fallback",{exact:true}).waitFor();assert.equal(posts,1);assert.equal(await p.getByText("Indicative Annual Care Calendar",{exact:true}).count(),0);
   await p.getByRole("button",{name:/Check a Different ZIP/}).click();await input.fill("48706");
   mode="wrong";await submit();await p.getByText(/No verified regional plan for this ZIP/).waitFor();assert.equal(posts,2);
   mode="bad";await submit();await p.getByText(/No verified regional plan for this ZIP/).waitFor();assert.equal(posts,3);
   mode="generated";await submit();await p.getByText("AI-generated regional draft",{exact:true}).waitFor();assert.equal(posts,4);await p.getByText(/Search returned 2 distinct result URLs/).waitFor();await p.getByText("Indicative Annual Care Calendar",{exact:true}).waitFor();
   assert.equal(new URL(p.url()).pathname,"/");assert.deepEqual(errors,[]);const overflow=await p.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll("main *,footer *,nav *")].filter(n=>{const r=n.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+2||r.left< -2)&&getComputedStyle(n).position!=="absolute"}).slice(0,12).map(n=>({tag:n.tagName,className:String(n.className).slice(0,100),right:Math.round(n.getBoundingClientRect().right)}))}));
   assert.ok(overflow.scrollWidth<=width+2,JSON.stringify(overflow));
   assert.ok(await p.locator(".lawn-plan-result").evaluate(e=>e.scrollWidth<=e.clientWidth+2),"result content clipped");
   await p.screenshot({path:"artifacts/lawn-browser/lawn-"+width+".png"});await ctx.close();
  }
  console.log("Lawn browser: 360/390/768/1440 fallback, duplicate request prevention, foreign/malformed plan rejection and generated recovery");
 }finally{if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
