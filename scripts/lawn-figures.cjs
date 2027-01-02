// Offline artwork export. The site serves the checked-in PNGs and manifest.
// Run with sharp available to the local authoring environment, from the project root.
const sharp=require('sharp'), fs=require('node:fs');
const origin='https://lawn.chrisizworski.com';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const letter=(x,y,s,n,props='')=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" '+props+'>'+esc(s)+'</text>';
const rad=a=>a*Math.PI/180;
function distance(a,b){
 const x=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lng-a.lng)/2)**2;
 return 7917.6*Math.asin(Math.sqrt(x));
}
const cards={};
async function draw(route,title,unit,pairs,caption,kind='Worked example'){
 const p='/guide-figures/'+route.split('/').pop()+'.png';
 const values=pairs.map(x=>x[1]),max=Math.max(...values);
 if(values.some(n=>!Number.isFinite(n)||n<0)||max<=0||cards[origin+route])throw Error(route);
 const rows=pairs.map(([text,n],i)=>{
  const y=310+i*258;
  const w=1260*n/max;
  return letter(88,y,text,49)+letter(1350,y,n+' '+unit,54,'text-anchor="end" font-weight="bold"')+
  '<rect x="90" y="'+(y+47)+'" width="1260" height="96" rx="12" fill="#dfe7d9"/>'+
  '<rect x="90" y="'+(y+47)+'" width="'+w+'" height="96" rx="12" fill="'+(i?'#975126':'#1f654e')+'"/>';
 }).join('');
 const svg='<svg width="1440" height="810" xmlns="http://www.w3.org/2000/svg"><rect width="1440" height="810" fill="#f8f8ef"/><g font-family="DejaVu Sans,Arial,sans-serif" fill="#173e35">'+
 letter(84,88,kind,38,'letter-spacing="2"')+letter(84,184,title,63,'font-weight="bold"')+rows+'</g></svg>';
 await sharp(Buffer.from(svg)).png({palette:true,colours:192,compressionLevel:9}).toFile('public'+p);
 cards[origin+route]={url:origin+p,width:1440,height:810,caption,alt:kind+'. '+title+'. '+pairs.map(([t,n])=>t+', '+n+' '+unit).join('. ')+'.'};
}
async function main(){
 const {MICHIGAN_CITIES:cities}=await import('../data/michigan-cities.js');
 fs.mkdirSync('public/guide-figures',{recursive:true});
 for(const c of cities){
  const closest=cities.filter(p=>p!==c).map(p=>({p,d:distance(c,p)})).sort((a,b)=>a.d-b.d).slice(0,2);
  await draw('/lawn-guide/michigan/'+c.slug,'From '+c.name,'mi',closest.map(({p,d})=>[p.name+' · '+p.zone,Math.round(d*10)/10]),'Compare the two nearest city guides with '+c.name+' (zone '+c.zone+'). Distances use city points. Check your own soil and grass before following another city’s calendar.','Straight-line miles · guide zones');
 }
 const counts=z=>cities.filter(c=>c.zone.startsWith(z)).length;
 await draw('/lawn-guide/michigan','Michigan guides by zone','cities',[['5a and 5b',counts('5')],['6a and 6b',counts('6')]],'Each city counts once. These bars show where the guide has entries, regardless of the land area in each zone.','Guide coverage');
 await draw('/lawn-guide','Same hours, different sites','hours',[['Sun from 8 am to 2 pm',6],['Sun from noon to 6 pm',6]],'A total can hide a difference. Record when the sun reaches your grass as well as how long it stays.');
 await draw('/articles','How much is grass?','sq ft',[['Yard · 40 × 60 ft',2400],['After a 20 × 20 ft patio',2000]],'Subtract the patio before using a coverage chart. Take out permanent beds the same way.');
 await draw('/articles/best-time-to-overseed-lawn','Time for new grass','days',[['Sow Aug 25 · frost Oct 6',42],['Sow Sep 8 · frost Oct 6',28]],'These example dates show how a two-week delay changes the time before frost. Check your own dates and seed instructions.');
 await draw('/articles/lawn-care-schedule-by-zone','Reading the calendar','days',[['Apr 15 to May 1',16],['May 1 to May 15',14]],'Even two half-month intervals can differ. Count elapsed days from the last task and check field conditions.');
 await draw('/articles/pre-emergent-crabgrass-timing','Same date, two readings','°F',[['Soil in a sunny strip',56],['Soil beside a shaded fence',49]],'At the same hour and depth, two parts of one yard can disagree. Keep the spots separate in your notes.');
 await draw('/articles/when-to-fertilize-lawn','Track the soil temperature','°F',[['Monday morning',47],['Thursday morning',53]],'Measure at the same depth, location and hour before comparing readings. This example is for keeping records.');
 await draw('/shop','Compare coverage costs','USD',[['$30 for 5,000 sq ft',6],['$50 for 10,000 sq ft',5]],'Compare cost per 1,000 square feet for equivalent products at the labeled coverage rate. The prices here are examples.','Worked example · per 1,000 sq ft');
 fs.writeFileSync('data/lawn-figures.json',JSON.stringify(cards,null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1});
