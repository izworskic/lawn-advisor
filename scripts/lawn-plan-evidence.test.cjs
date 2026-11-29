'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {fallbackPlan,validPlan,validGenerated,validGeneratedCache,inspectProvider,evidenceNotice}=require('../lib/lawn-plan-evidence.cjs');
const {lookupPostal,hasStateConflict,resolveReference}=require('../lib/postal-geography.cjs');
const city={city:'Bay City',state:'MI',zone:'6a',grassType:'Fine Fescue',soilType:'Clay loam',challenges:'Drainage',avgLastFrost:'May 3',avgFirstFrost:'Oct 12'};
const generated=(c=city)=>{const f=fallbackPlan(c);return {...f,tasks:[...f.tasks,...f.tasks.slice(0,2)],calendar:[{month:3,task:'mow',intensity:1}],tips:['Check conditions before acting.']};};
const search={type:'web_search_tool_result',content:[{type:'web_search_result',url:'https://extension.example.edu/turf'}]};
const packet=(p=generated())=>({stop_reason:'end_turn',content:[search,{type:'text',text:JSON.stringify(p)}]});
test('provider fallback is explicitly regional, no live claim, grade, share or invented schedule',()=>{
 const p=fallbackPlan(city,new Date(2026,10,27));
 assert.equal(p.location,'Bay City, MI');assert.equal(p.season,'fall');assert.ok(validPlan(p));assert.match(p.evidenceNotice,/Live advice unavailable/);assert.equal(p.soilTemp,'Not measured at this property');assert.equal(p.grade,null);assert.equal(p.shareUrl,undefined);assert.deepEqual(p.calendar,[]);assert.match(p.tasks[1].detail,/frozen or saturated/);assert.equal(fallbackPlan(null),null);
});
test('malformed generated data cannot reach the UI',()=>{assert.equal(validPlan(null),false);assert.equal(validPlan({tasks:'wrong'}),false);const p=fallbackPlan(city);assert.equal(validPlan({...p,tasks:[{category:'wrong'}]}),false);assert.equal(validPlan({...p,calendar:[{month:12,task:'mow'}]}),false)});
test('actual API handler returns a known ZIP fallback on provider errors and refuses unknown ZIP',async()=>{
 const source=fs.readFileSync(require.resolve('../pages/api/lawn-plan.js'),'utf8').replace(/^import .*;$/gm,'').replace('export default async function handler','async function handler')+'\nhandler';
 for(const mode of ['missing-key','http-error','malformed','network-error']){
  const handler=vm.runInNewContext(source,{MICHIGAN_CITIES:[{...city,name:city.city,zip:'48706'}],US_CITIES:[],buildZipMap:()=>({}),ToolState:class{async get(){throw Error('offline')}async set(){throw Error('offline')}},fallbackPlan,validPlan,validGenerated,validGeneratedCache,inspectProvider,evidenceNotice,lookupPostal,hasStateConflict,resolveReference,Date,AbortSignal,console:{warn(){}},process:{env:mode==='missing-key'?{}:{ANTHROPIC_API_KEY:'fixture'}},fetch:async()=>{if(mode==='network-error')throw Error('offline');return {ok:mode==='malformed',json:async()=>mode==='malformed'?{content:[{type:'text',text:'{"tasks":"bad"}'}]}:{error:{message:'private provider error'}}}}});
  const run=async(address)=>{const res={status(n){this.code=n;return this},json(body){this.body=body;return this}};await handler({method:'POST',body:{address}},res);return res};
  const known=await run('1 Test Street, Bay City, MI 48706');assert.equal(known.code,200);assert.equal(known.body.degraded,true);assert.equal(known.body.plan.location,'Bay City, MI 48706');assert.equal(known.body.plan.shareSlug,undefined);
  for(const suffix of [', USA',' United States','-1234, U.S.A.','-1234 United States of America',' US']){
   const result=await run('1 Test Street, Bay City, MI 48706'+suffix);assert.equal(result.code,200,suffix);assert.equal(result.body.plan.location,'Bay City, MI 48706');
  }
  assert.equal((await run('48706 Test Street, Bay City, MI')).code,400);
  const unknown=await run('1 Test Street, Unknown, MI 99999');assert.equal(unknown.code,503);assert.doesNotMatch(unknown.body.error,/private provider error/);
  assert.equal((await run('short')).code,400);
 }
});

test('active Sonnet migration retains bounded search and records only sanitized failure categories',async()=>{
 const source=fs.readFileSync(require.resolve('../pages/api/lawn-plan.js'),'utf8').replace(/^import .*;$/gm,'').replace('export default async function handler','async function handler')+'\nhandler';
 for(const [status,expected] of [[401,'authentication'],[402,'billing'],[403,'permission'],[404,'model-or-endpoint-unavailable'],[429,'rate-or-spend-limit'],[529,'provider-server-error']]){
  let sent,logs=[];
  const handler=vm.runInNewContext(source,{MICHIGAN_CITIES:[{...city,name:city.city,zip:'48706'}],US_CITIES:[],buildZipMap:()=>({}),ToolState:class{async get(){return null}},fallbackPlan,validPlan,validGenerated,validGeneratedCache,inspectProvider,evidenceNotice,lookupPostal,hasStateConflict,resolveReference,Date,AbortSignal,process:{env:{ANTHROPIC_API_KEY:'fixture-key'}},console:{warn:x=>logs.push(JSON.parse(x))},fetch:async(url,options)=>{sent=JSON.parse(options.body);return {ok:false,status,json:async()=>({error:{message:'sensitive provider text'}})}}});
  const res={status(n){this.code=n;return this},json(body){this.body=body;return this}};await handler({method:'POST',body:{address:'1 Test Street, Bay City, MI 48706'}},res);
  assert.equal(res.code,200);assert.equal(res.body.degraded,true);assert.equal(sent.model,'claude-sonnet-5-5');assert.equal(sent.output_config.effort,'low');assert.equal(sent.max_tokens,3000);assert.equal(sent.tools[0].max_uses,3);assert.equal(sent.tool_choice.type,'auto');assert.deepEqual(sent.tools[0].allowed_callers,['direct']);assert.match(sent.system,/actually use the web_search tool/);assert.equal(sent.thinking.type,'between_tools');assert.deepEqual(logs,[{event:'lawn-plan-provider-fallback',reason:expected,status}]);
 }
});

test('national postal snapshot, leading zeros, neighboring ZIP and conservative resolution',()=>{
 assert.equal(Array.from({length:10},(_,i)=>Object.keys(require('../data/postal-us/'+i+'.json')).length).reduce((a,b)=>a+b,0),42049);
 assert.deepEqual(lookupPostal('02108'),{zip:'02108',city:'Boston',state:'MA'});
 assert.deepEqual(lookupPostal('33602'),{zip:'33602',city:'Tampa',state:'FL'});
 assert.equal(lookupPostal('99999'),null);
 const tampa={city:'Tampa',state:'FL',zone:'9b'};
 assert.deepEqual(resolveReference(lookupPostal('33602'),{'33601':tampa}),{reference:tampa,scope:'city-reference'});
 assert.equal(resolveReference(lookupPostal('33602'),{'33602':{city:'Miami',state:'FL'}}).scope,'postal-only');
 assert.equal(resolveReference(lookupPostal('33602'),{'33601':tampa,'33603':{...tampa,zone:'10a'}}).scope,'postal-only');
 assert.equal(hasStateConflict('1 Test Street, Tampa, MI 33602',lookupPostal('33602')),true);
 assert.equal(hasStateConflict('33602',lookupPostal('33602')),false);
 const general=fallbackPlan(lookupPostal('02108'));
 assert.ok(validPlan(general));assert.match(general.zone,/not established/);assert.match(general.grassType,/not established/);assert.deepEqual(general.calendar,[]);
 assert.doesNotMatch(JSON.stringify(general),/undefined/);
});
test('actual handler resolves neighboring ZIP, refuses state conflict and avoids sending street address',async()=>{
 const source=fs.readFileSync(require.resolve('../pages/api/lawn-plan.js'),'utf8').replace(/^import .*;$/gm,'').replace('export default async function handler','async function handler')+'\nhandler';
 const tampa={...city,city:'Tampa',state:'FL',zone:'9b',grassType:'St. Augustine'};
 let calls=0,request;
 const handler=vm.runInNewContext(source,{MICHIGAN_CITIES:[],US_CITIES:[],buildZipMap:()=>({'33601':tampa}),ToolState:class{async get(){return null}async set(){}},fallbackPlan,validPlan,validGenerated,validGeneratedCache,inspectProvider,evidenceNotice,lookupPostal,hasStateConflict,resolveReference,Date,AbortSignal,console:{warn(){}},process:{env:{ANTHROPIC_API_KEY:'fixture'}},fetch:async(url,opts)=>{calls++;request=JSON.parse(opts.body);return {ok:true,json:async()=>({stop_reason:'end_turn',content:[search,{type:'text',text:JSON.stringify({...generated(tampa),address:'invented address',location:'wrong',currentCondition:'invented',propertyNotes:'invented'})}]})}}});
 const run=async(address)=>{const res={status(n){this.code=n;return this},json(body){this.body=body;return this}};await handler({method:'POST',body:{address}},res);return res};
 const good=await run('1 Private Test Street, Tampa, FL 33602');assert.equal(good.code,200);assert.equal(good.body.geography,'city-reference');assert.equal(good.body.plan.location,'Tampa, FL 33602');assert.equal(good.body.plan.address,undefined);assert.match(good.body.plan.currentCondition,/not measured/);assert.doesNotMatch(JSON.stringify(request),/Private Test Street/);
 assert.equal((await run('1 Test Street, Tampa, MI 33602')).code,400);
 const broad=await run('02108');assert.equal(broad.code,200);assert.equal(broad.body.geography,'postal-only');assert.equal(broad.body.degraded,true);assert.equal(broad.body.plan.calendar.length,0);assert.equal(calls,1);
 assert.equal((await run('99999')).code,503);
});

test('successful HTTP alone does not establish successful source search',()=>{
 assert.equal(inspectProvider({content:[]}).reason,'incomplete-model-response');
 assert.equal(inspectProvider({stop_reason:'end_turn',content:[]}).reason,'no-search-evidence');
 assert.equal(inspectProvider({stop_reason:'end_turn',content:[{...search,content:[]}]}).reason,'no-search-evidence');
 assert.equal(inspectProvider({stop_reason:'end_turn',content:[{...search,content:{type:'web_search_tool_result_error'}}]}).reason,'web-search-unavailable');
 assert.equal(inspectProvider({stop_reason:'pause_turn',content:[search]}).reason,'incomplete-model-response');
 assert.equal(inspectProvider({stop_reason:'end_turn',content:[{...search,content:[...search.content,...search.content]}]}).searchResults,1);
 assert.equal(inspectProvider(packet()).searchResults,1);
});
test('generated plan shape, cache age and provenance are bounded',()=>{
 const p=generated(),now=new Date('2026-11-29T12:00:00Z');
 assert.ok(validGenerated(p));assert.ok(!validGenerated(fallbackPlan(city)));
 for(const patch of [{tips:[{}]},{soilType:{}},{insight:[]},{tasks:[...p.tasks,{...p.tasks[0],month:99}]},{calendar:[{month:3,task:'mow',intensity:900}]}])assert.equal(validGenerated({...p,...patch}),false);
 const c={...p,mode:'generated-regional',generatedAt:now.toISOString(),searchResults:1};
 assert.ok(validGeneratedCache(c,now));
 for(const patch of [{generatedAt:'2026-11-20T00:00:00Z'},{generatedAt:'2026-11-30T00:00:00Z'},{searchResults:0},{address:'private'},{grade:'A'},{shareSlug:'x'}])assert.equal(validGeneratedCache({...c,...patch},now),false);
});
test('actual handler falls back, accepts recovery, and reuses only the bounded new cache',async()=>{
 const source=fs.readFileSync(require.resolve('../pages/api/lawn-plan.js'),'utf8').replace(/^import .*;$/gm,'').replace('export default async function handler','async function handler')+'\nhandler';
 let mode='no-search',stored=null,calls=0,logs=[];
 const handler=vm.runInNewContext(source,{MICHIGAN_CITIES:[{...city,name:city.city,zip:'48706'}],US_CITIES:[],buildZipMap:()=>({}),ToolState:class{async get(){return stored}async set(key,p,options){assert.match(key,/^lawn:zip:v5:48706:/);assert.equal(options.ex,604800);stored=p}},fallbackPlan,validPlan,validGenerated,validGeneratedCache,inspectProvider,evidenceNotice,lookupPostal,hasStateConflict,resolveReference,Date,AbortSignal,console:{warn:x=>logs.push(JSON.parse(x))},process:{env:{ANTHROPIC_API_KEY:'fixture'}},fetch:async(url,opts)=>{
  calls++;assert.doesNotMatch(JSON.stringify(JSON.parse(opts.body)),/Private Street/);
  if(mode==='http-error')return {ok:false,status:429};
  if(mode==='no-search')return {ok:true,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(generated())}]})};
  return {ok:true,json:async()=>packet({...generated(),address:'invented',shareSlug:'invented',tasks:generated().tasks.map(x=>({...x,product:'Unverified brand'}))})};
 }});
 const run=async()=>{const res={setHeader(k,v){assert.equal(v,'no-store')},status(n){this.code=n;return this},json(body){this.body=body;return this}};await handler({method:'POST',body:{address:'1 Private Street, Bay City MI 48706'}},res);assert.equal(res.code,200);return res.body};
 stored=generated();const fail=await run();assert.equal(fail.degraded,true);assert.equal(fail.plan.mode,'regional-fallback');assert.equal(logs.at(-1).reason,'no-search-evidence');assert.equal(logs.at(-1).diagnostics.searchCalls,0);assert.equal(logs.at(-1).diagnostics.resultBlocks,0);
 mode='http-error';assert.equal((await run()).degraded,true);assert.equal(logs.at(-1).reason,'rate-or-spend-limit');
 mode='ok';const good=await run();assert.equal(good.plan.mode,'generated-regional');assert.equal(good.plan.searchResults,1);assert.equal(good.plan.address,undefined);assert.equal(good.plan.shareSlug,undefined);assert.ok(good.plan.tasks.every(t=>t.product===null));assert.match(good.plan.evidenceNotice,/not independently verified/);
 assert.equal((await run()).cached,true);assert.equal(calls,3);
});

test('search diagnostics distinguish skipped tool, empty response, malformed result and provider error without private text',()=>{
 const base={stop_reason:'end_turn',usage:{server_tool_use:{web_search_requests:0}}};
 const call={type:'server_tool_use',name:'web_search',id:'private-id',input:{query:'private query'}};
 const skipped=inspectProvider({...base,content:[{type:'text',text:'private text'}]});
 assert.equal(skipped.reason,'no-search-evidence');
 assert.deepEqual(skipped.diagnostics,{stop:'end_turn',searchRequests:0,searchCalls:0,resultBlocks:0,resultEntries:0,acceptedUrls:0,emptyBlocks:0,malformedBlocks:0,errorCodes:[]});
 const searched={...base,usage:{server_tool_use:{web_search_requests:1}}};
 const empty=inspectProvider({...searched,content:[call,{...search,content:[]}]});
 assert.equal(empty.diagnostics.searchCalls,1);assert.equal(empty.diagnostics.searchRequests,1);assert.equal(empty.diagnostics.emptyBlocks,1);
 const rejected=inspectProvider({...searched,content:[call,{...search,content:[{type:'web_search_result',url:'http://private.example'}]}]});
 assert.equal(rejected.diagnostics.resultEntries,1);assert.equal(rejected.diagnostics.acceptedUrls,0);
 const malformed=inspectProvider({...searched,content:[call,{...search,content:{private:'private payload'}}]});
 assert.equal(malformed.diagnostics.malformedBlocks,1);
 const error=inspectProvider({...searched,content:[call,{...search,content:{type:'web_search_tool_result_error',error_code:'too_many_requests',message:'private error'}}]});
 assert.equal(error.reason,'web-search-unavailable');assert.deepEqual(error.diagnostics.errorCodes,['too_many_requests']);
 const unknown=inspectProvider({...searched,stop_reason:'private stop',content:[{...search,content:{type:'web_search_tool_result_error',error_code:'private code'}}]});
 assert.equal(unknown.diagnostics.stop,'unknown');assert.deepEqual(unknown.diagnostics.errorCodes,['unknown']);
 for(const x of [skipped,empty,rejected,malformed,error,unknown])assert.doesNotMatch(JSON.stringify(x),/private/);
 assert.equal(inspectProvider({...searched,stop_reason:'pause_turn',content:[call,search]}).reason,'incomplete-model-response');
 assert.deepEqual(inspectProvider({...searched,content:[call,search]}),{searchResults:1});
});
