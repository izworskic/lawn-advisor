'use strict';
const evidenceNotice='Regional planning guidance, not a property inspection. Grass type, soil, soil temperature and current lawn condition are not measured at your address. Confirm local conditions and follow Extension guidance before applying products.';
const categories=new Set(['fertilize','mow','water','overseed','aerate','weed','winterize']);
const seasons=['winter','winter','spring','spring','spring','summer','summer','summer','fall','fall','fall','winter'];
const text=(v,max=1200)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
function validPlan(p) {
 return Boolean(p&&typeof p==='object'&&!Array.isArray(p)&&text(p.location,200)&&text(p.zone,120)&&text(p.grassType,300)&&seasons.includes(p.season)&&Array.isArray(p.tasks)&&p.tasks.length>0&&p.tasks.length<=8&&p.tasks.every(t=>t&&categories.has(t.category)&&text(t.title,180)&&text(t.detail,1800)&&text(t.timing,100)&&Number.isInteger(t.month)&&t.month>=0&&t.month<12&&(t.product==null||text(t.product,180)))&&Array.isArray(p.calendar)&&p.calendar.length<=84&&p.calendar.every(t=>t&&Number.isInteger(t.month)&&t.month>=0&&t.month<12&&categories.has(t.task)&&(!Object.hasOwn(t,'intensity')||Number.isInteger(t.intensity)&&t.intensity>=1&&t.intensity<=3))&&Array.isArray(p.tips)&&p.tips.length<=8&&p.tips.every(t=>text(t,1000))&&['soilType','soilTemp','currentCondition','propertyNotes','insight','urgentTask','climate','evidenceNotice'].every(k=>p[k]==null||text(p[k],1800)));
}
// Provider success is not evidence of successful search. Only actual server-tool
// result blocks establish that a lookup returned results, not claim accuracy.
function inspectProvider(data){
 if(!data||data.error||!Array.isArray(data.content))return {reason:'invalid-provider-response'};
 const blocks=data.content.filter(b=>b&&b.type==='web_search_tool_result');
 const calls=data.content.filter(b=>b?.type==='server_tool_use'&&b.name==='web_search');
 const usage=data.usage?.server_tool_use?.web_search_requests;
 const errors=blocks.flatMap(b=>Array.isArray(b.content)?b.content:[b.content]).filter(x=>x?.type==='web_search_tool_result_error');
 const knownErrors=new Set(['too_many_requests','invalid_tool_input','max_uses_exceeded','query_too_long','request_too_large','unavailable']);
 const knownStops=new Set(['end_turn','max_tokens','stop_sequence','tool_use','pause_turn','refusal']);
 const urls=new Set();
 let resultEntries=0;
 for(const b of blocks)if(Array.isArray(b.content))for(const x of b.content){
  if(x?.type!=='web_search_result')continue;
  resultEntries++;
  if(typeof x.url!=='string'||x.url.length>2000)continue;
  try{const u=new URL(x.url);if(u.protocol==='https:'&&!u.username&&!u.password)urls.add(u.href);}catch{}
 }
 // Only fixed categories and bounded counts: no queries, URLs, texts, IDs or credentials.
 const cap=n=>Math.min(n,1000);
 const diagnostics={stop:knownStops.has(data.stop_reason)?data.stop_reason:'unknown',
  searchRequests:Number.isInteger(usage)&&usage>=0?cap(usage):null,
  searchCalls:cap(calls.length),resultBlocks:cap(blocks.length),resultEntries:cap(resultEntries),
  acceptedUrls:cap(urls.size),emptyBlocks:cap(blocks.filter(b=>Array.isArray(b.content)&&!b.content.length).length),
  malformedBlocks:cap(blocks.filter(b=>!Array.isArray(b.content)&&b.content?.type!=='web_search_tool_result_error').length),
  errorCodes:[...new Set(errors.map(e=>knownErrors.has(e.error_code)?e.error_code:'unknown'))]};
 if(data.stop_reason!=='end_turn')return {reason:'incomplete-model-response',diagnostics};
 if(errors.length)return {reason:'web-search-unavailable',diagnostics};
 if(!urls.size)return {reason:'no-search-evidence',diagnostics};
 return {searchResults:urls.size};
}
function validGenerated(p){
 return validPlan(p)&&p.tasks.length>=5&&p.calendar.length>0&&p.tips.length>=1&&text(p.insight,1800)&&text(p.urgentTask,1800);
}
function validGeneratedCache(p,now=new Date()){
 if(!validGenerated(p)||p.mode!=='generated-regional'||!Number.isInteger(p.searchResults)||p.searchResults<1||!text(p.generatedAt,40))return false;
 const ts=Date.parse(p.generatedAt),age=+now-ts;
 return Number.isFinite(ts)&&age>=0&&age<=7*86400000&&p.grade===null&&p.address===undefined&&p.shareSlug===undefined&&p.shareUrl===undefined;
}
function fallbackPlan(city,now=new Date()){
 if(!city||!city.city||!city.state)return null;
 const month=now.getMonth(),season=seasons[month], location=city.city+', '+city.state;
 const task=(category,title,detail)=>({category,title,detail,timing:'Before acting',product:null,month});
 return {location,zone:city.zone?'Zone '+city.zone:'Hardiness zone not established',grassType:city.grassType||'Grass type not established',soilType:city.soilType||'Soil type not established',soilTemp:'Not measured at this property',season,
  evidenceNotice:'Live advice unavailable. Showing regional reference guidance only. '+evidenceNotice,
  currentCondition:'Current weather and lawn condition were not verified.',
  propertyNotes:'Postal locality or city reference only; actual lawn and soil may differ.',
  insight:city.challenges&&city.avgLastFrost&&city.avgFirstFrost?'Regional considerations: '+city.challenges+'. Average frost dates are '+city.avgLastFrost+' in spring and '+city.avgFirstFrost+' in fall, not a forecast.':'Local agronomic reference unavailable. Identify the grass and obtain local Extension guidance before choosing a treatment schedule.',
  urgentTask:'Check actual grass growth and soil condition before doing any treatment.',
  tasks:[task('mow','Check growth and ground condition','Mow only if actively growing and the surface is firm. Follow local grass-specific mowing guidance.'),task('fertilize','Plan a soil test','Do not apply fertilizer to dormant turf, frozen or saturated ground. Use soil-test results and local Extension advice before selecting a rate.'),task('water','Inspect soil moisture','Check actual moisture, drainage and local restrictions before irrigating. No irrigation schedule is inferred.')],
  calendar:[],tips:['Identify the grass actually growing in the lawn.','Use a soil test rather than assuming a regional soil description fits the property.','Consult your local Cooperative Extension office for species-specific seasonal timing.'],grade:null};
}
module.exports={fallbackPlan,validPlan,validGenerated,validGeneratedCache,inspectProvider,evidenceNotice};
