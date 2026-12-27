// Run with node --test life.test.cjs from the repository root.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const source=['game','life','zingers','toys','island'].map(f=>fs.readFileSync('site/'+f+'.js','utf8')).join('\n');
const {lifePrompt,lifeState,validLife,lifeDraw,lifeRoast,lifeScene,validMix,footprint,LIFE_ITEMS,BASE,STYLE}=
 new Function(source+'\nreturn {lifePrompt,lifeState,validLife,lifeDraw,lifeRoast,lifeScene,validMix,footprint,LIFE_ITEMS,BASE,STYLE}')();
const groups=[
 ['vegan','burger','steak'], ['truck','bike','scooter'], ['wedding','zoom','train'],
 ['twins','dog','baby'], ['rave','yacht','cult'], ['tree','sky','fan'], ['mars','saint','bunker']
];
const story=picks=>({v:2,picks});
const ids=picks=>lifePrompt(picks).options.map(o=>o.id);
const flights=['wedding','cult','yacht'];
// Follow the actual decision tree. Enumerating a cartesian product would
// silently test stories the player could never reach and miss changes in order.
function* paths(picks=[]){
 if(picks.length===7){yield picks;return}
 for(const id of ids(picks))yield* paths([...picks,id]);
}

test('every reachable fork has legible, repeatable options and responds to the previous pick',t=>{
 const seen=new Set(),endings=new Set();
 assert.deepEqual(new Set(ids([])),new Set(groups[0]));
 assert.deepEqual(new Set(ids(['vegan'])),new Set(['wedding','truck','twins','bike']));
 assert.equal(new Set(groups[0].map(id=>ids([id]).sort().join())).size,3);
 function visit(picks){
  if(picks.length===7){
   assert.ok(validLife(story(picks)),picks.join());
   for(const group of groups)assert.equal(group.filter(id=>picks.includes(id)).length,1,picks.join());
   endings.add(picks.join());
   return;
  }
  const prompt=lifePrompt(Object.freeze(picks));
  const {question,hint,options}=prompt;
  assert.deepEqual(lifePrompt([...picks]),prompt,'Undo must present the same alternatives');
  assert.ok(options.length>=2&&options.length<=4);
  assert.equal(new Set(options.map(o=>o.id)).size,options.length);
  assert.equal(new Set(options.map(o=>o.label)).size,options.length);
  for(const text of [question,hint,...options.flatMap(o=>[o.label,o.sub])]){
   assert.equal(typeof text,'string');
   assert.doesNotMatch(text,/\b(undefined|NaN|null|fun points|best spot|place it on your island)\b/i);
  }
  assert.ok(question.trim()&&options.every(o=>o.label.trim()));
  // A callback about your household must reflect the branch you chose.
  for(const id of groups[3]){
   if(new RegExp('\\b(?:your|the) '+id+'\\b','i').test(question+' '+hint))assert.ok(picks.includes(id),picks+' invented '+id);
  }
  const next=new Set();
  for(const {id} of options){
   assert.ok(Object.hasOwn(LIFE_ITEMS,id)&&!picks.includes(id),id);
   seen.add(id);
   const branch=[...picks,id];
   if(branch.length<7)next.add(JSON.stringify(lifePrompt(branch)));
   visit(branch);
  }
  if(picks.length<6)assert.equal(next.size,options.length,'Two choices lead to identical follow-ups after '+picks.join());
 }
 visit([]);
 assert.deepEqual(seen,new Set(groups.flat()));
 t.diagnostic(endings.size+' complete paths through '+seen.size+' decisions');
});

test('all routes update the annual estimate, count dependent meals and honor flight cancellations',()=>{
 const checked=new Set();
 let canceled=false;
 for(const picks of paths()){
  for(let end=1;end<=7;end++){
   const prefix=picks.slice(0,end),key=prefix.join();
   if(checked.has(key))continue;
   checked.add(key);
   const {mix,tons}=lifeState(story(prefix));
   assert.ok(validMix(mix),key);
   assert.equal(tons,Math.round(footprint(mix).total*100)/100,key);
   const booked=prefix.reduce((n,id)=>n+({wedding:2,cult:3,yacht:5,mars:6}[id]||0),0);
   assert.equal(mix[0],prefix.includes('saint')?0:booked,key);
   assert.equal(mix[2],{vegan:0,burger:4,steak:5}[prefix[0]],key);
   assert.equal(mix[3],prefix.includes('twins')?2:prefix.includes('baby')?1:0,key);
   const credits=prefix.includes('yacht')?50:prefix.includes('cult')?12:8;
   assert.equal(mix[4],prefix.includes('sky')?credits:0,key);
   if(prefix.at(-1)==='bunker'){
    const before=lifeState(story(prefix.slice(0,-1)));
    assert.equal(mix[1]-before.mix[1],prefix.includes('truck')?6:3,key);
   }
   if(groups[5].includes(prefix.at(-1))){
    const before=lifeState(story(prefix.slice(0,-1)));
    assert.deepEqual(mix.slice(0,4),before.mix.slice(0,4),key);
    assert.equal(tons,before.tons,key);
   }
   if(prefix.at(-1)==='saint'){
    assert.equal(mix[0],0,key);
    canceled ||= lifeState(story(prefix.slice(0,-1))).mix[0]>0;
   }
  }
 }
 assert.ok(canceled);
});

test('only complete ordered routes validate, including rejection of plausible but never offered choices',()=>{
 const picks=paths().next().value;
 for(const bad of [null,{},story(null),story(picks.slice(0,6)),story([...picks,'mars']),
  story(['unknown',...picks.slice(1)]),story([picks[0],picks[0],...picks.slice(2)])]){
  assert.equal(validLife(bad),false);
 }
 const other=groups[1].find(id=>!ids(['vegan']).includes(id));
 const candidate=[...picks];
 const i=candidate.findIndex(id=>groups[1].includes(id));
 candidate[i]=candidate[1];
 candidate[1]=other;
 assert.equal(validLife(story(candidate)),false,'Forged path with all seven topics');
});

test('every route and meme format identifies two real choices that survived the ending',()=>{
 let seed=0;
 for(const picks of paths()){
  const life=story(picks),active=picks.filter(id=>!(picks.includes('saint')&&flights.includes(id)));
  const card=lifeDraw(life,seed++,[]);
  assert.deepEqual(card.mix,lifeState(life).mix);
  for(let style=0;style<STYLE.length;style++){
   const {top,bottom,art,pair}=lifeRoast({...card,style},style?seed%14:0);
   assert.equal(pair.length,2);
   assert.notEqual(pair[0],pair[1]);
   assert.ok(pair.every(id=>active.includes(id)),picks+' roasted for '+pair);
   if(!style)assert.ok(pair.some(id=>LIFE_ITEMS[id].group===BASE[art]),'Artwork must match a cited choice');
   for(const line of [top,bottom])assert.match(line,/^[ -~]{2,45}$/);
  }
 }
});

test('all 21 decisions visibly change the world on both phone and desktop',()=>{
 const samples=new Map();
 for(const picks of paths())picks.forEach((id,i)=>{
  if(!samples.has(id))samples.set(id,picks.slice(0,i+1));
 });
 assert.equal(samples.size,21);
 for(const [width,height] of [[360,240],[528,222]]){
  let raster;
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),putImageData:image=>raster=image};
  const scene=lifeScene({width,height,getContext:type=>type==='2d'?ctx:null});
  function frame(picks){
   const {mix}=lifeState(story(picks));
   // Freeze time, weather and camera to isolate the change to the geometry.
   scene.render({picks,mix,credits:mix[4],time:1.5,heat:.6,angle:0,reduced:true,progress:1});
   assert.equal(raster.data.length,width*height*4);
   return new Uint32Array(raster.data.buffer).slice();
  }
  const canceled=Array.from(paths()).find(p=>p.includes('saint')&&p.includes('wedding')&&p.includes('yacht'));
  assert.ok(canceled);
  assert.deepEqual(frame(canceled),frame(canceled.filter(id=>!flights.includes(id))),
   'Canceling both trips also removes the plane and yacht from the scene');
  for(const [id,picks] of samples){
   const before=frame(picks.slice(0,-1)),after=frame(picks);
   let pixels=0;
   for(let k=0;k<after.length;k++)if(after[k]!==before[k])pixels++;
   assert.ok(pixels>width*height*.005,id+' changed only '+pixels+' pixels at width '+width);
  }
 }
});

// v3 records the year first and asks what to do about it in the last decision.
const {yearPrompt,creditCount,creditURL}=new Function(source+'\nreturn {yearPrompt,creditCount,creditURL}')();
const year=picks=>({v:3,picks});
const endings=['freegan','nuclear','cool'];
function* years(picks=[]){
 if(picks.length===7){yield picks;return}
 for(const {id} of yearPrompt(picks).options)yield* years([...picks,id]);
}

test('credit quantities round up the full annual estimate, independent of existing credits',()=>{
 // Both round to 1.00 t for display. Only the second is above one ton.
 for(const [miles,expected] of [[246,1],[247,2]]){
  for(const credits of [0,42,999]){
   const mix=[0,miles/1000,0,0,credits];
   assert.equal(footprint(mix).total.toFixed(2),'1.00');
   assert.equal(creditCount(Object.freeze(mix)),expected);
  }
 }
});

test('the Cooling Credits cart uses seven units for this year even with simulated credits',()=>{
 const url='https://makesunsets.com/cart/45146081165632:7?storefront';
 for(const credits of [0,7,42])assert.equal(creditURL([0,12,0,2,credits]),url);
});

test('every v3 branch offers all three endings and keeps the completed year intact',t=>{
 const routes=new Set(),checked=new Set(),sixth=new Set();
 for(const picks of years()){
  const before=picks.slice(0,6),key=before.join(),ending=picks[6];
  assert.ok(validLife(year(picks)),picks.join());
  assert.equal(validLife(story(picks)),false);
  assert.ok(groups[6].includes(picks[5]));
  sixth.add(picks[5]);
  for(let i=0;i<7;i++){
   const prefix=picks.slice(0,i);
   if(checked.has(prefix.join()))continue;
   checked.add(prefix.join());
   const prompt=yearPrompt(Object.freeze(prefix));
   assert.deepEqual(prompt,yearPrompt([...prefix]));
   assert.ok(prompt.question.trim());
   assert.ok(prompt.options.every(o=>o.label.trim()));
   assert.doesNotMatch(JSON.stringify(prompt),/\b(?:NaN|undefined|null)\b/);
   const choices=prompt.options.map(o=>o.id);
   assert.equal(new Set(choices).size,choices.length);
   if(i<5)assert.deepEqual(choices,ids(prefix),'Unchanged early choices');
   else if(i===5)assert.ok(choices.length>=2&&choices.every(id=>groups[6].includes(id)));
   else {
    assert.deepEqual(new Set(choices),new Set(endings));
    const {mix,tons}=lifeState(year(prefix));
    const due=creditCount(mix),cool=prompt.options.find(o=>o.id==='cool');
    assert.ok(prompt.hint.includes(tons.toFixed(2)));
    assert.ok(cool.label.includes(due+' Cooling Credit'+(due===1?'':'s')));
    assert.ok(cool.sub.includes('$'+due));
   }
  }
  const lived=lifeState(year(before)),after=lifeState(year(picks));
  const gross=footprint(lived.mix).total;
  assert.equal(lived.tons,Math.round(gross*100)/100,key);
  assert.equal(lived.mix[4],0);
  assert.equal(creditCount(lived.mix),Math.ceil(gross));
  assert.equal(after.tons,lived.tons);
  assert.equal(footprint(after.mix).total,gross);
  assert.deepEqual(after.mix,[...lived.mix.slice(0,4),ending==='cool'?Math.ceil(gross):0]);
  assert.ok(validMix(after.mix));
  if(picks[5]==='saint')assert.equal(after.mix[0],0);
  routes.add(picks.join());
 }
 assert.deepEqual(sixth,new Set(groups[6]));
 t.diagnostic(routes.size+' complete v3 routes, '+routes.size/3+' histories at the last decision');
});

test('v3 validation rejects truncated, reordered, conflicting, and unknown-version histories',()=>{
 const picks=years().next().value;
 const route=year(picks),old=paths().next().value;
 for(const bad of [year(old),year(picks.slice(0,6)),year([...picks,'cool']),
  year([picks[1],picks[0],...picks.slice(2)]),year([...picks.slice(0,6),null]),
  {...route,v:4},{...route,v:'3'},{...route,slots:[0,1,2,3,4,5,6]},{...route,seed:123}]){
  assert.equal(validLife(bad),false);
 }
});

test('v3 captions pair the chosen ending with an active decision and match the artwork',()=>{
 let seed=0;
 for(const picks of years()){
  const life=year(picks),ending=picks[6];
  const active=picks.filter(id=>!(picks.includes('saint')&&flights.includes(id)));
  const card=lifeDraw(life,seed++,[]);
  assert.deepEqual(card.mix,lifeState(life).mix);
  for(let style=0;style<STYLE.length;style++){
   const {pair,art,top,bottom}=lifeRoast({...card,style},style?seed%14:0);
   assert.equal(pair.length,2);
   assert.notEqual(pair[0],pair[1]);
   assert.ok(pair.every(id=>active.includes(id)),picks+' roasted for '+pair);
   assert.ok(pair.includes(ending),picks+' omitted the ending');
   const earlier=pair.find(id=>id!==ending);
   if(style===0)assert.equal(LIFE_ITEMS[earlier].group,BASE[art],'Artwork must match the earlier decision');
   assert.doesNotMatch(top+' '+bottom,/%C|undefined|NaN/);
   for(const line of [top,bottom])assert.match(line,/^[ -~]{2,45}$/);
  }
 }
});

test('each v3 ending visibly changes the same neighborhood in a different way',()=>{
 const prefix=years().next().value.slice(0,6);
 for(const [width,height] of [[360,240],[528,222]]){
  let raster;
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),putImageData:image=>raster=image};
  const scene=lifeScene({width,height,getContext:type=>type==='2d'?ctx:null});
  const frames=[];
  for(const id of [null,...endings]){
   const picks=id?[...prefix,id]:prefix,{mix}=lifeState(year(picks));
   scene.render({picks,mix,credits:mix[4],time:1.5,heat:.6,angle:0,reduced:true,progress:1});
   const frame=new Uint32Array(raster.data.buffer).slice();
   for(const previous of frames){
    let pixels=0;
    for(let k=0;k<frame.length;k++)if(frame[k]!==previous[k])pixels++;
    assert.ok(pixels>width*height*.005,id+' changed only '+pixels+' pixels at width '+width);
   }
   frames.push(frame);
  }
 }
});
