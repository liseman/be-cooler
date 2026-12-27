// Node 24. Exhaustive game and browser-independent renderer checks.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const js=f=>fs.readFileSync('site/'+f+'.js','utf8');
const {lifeOffers,lifeState,validLife,lifeDraw,lifeRoast,LIFE_BITS,LIFE_ITEMS,LIFE_ROUNDS,BASE,lifeScene,validMix}=new Function(['game','life','zingers','toys','island'].map(js).join('\n')+';return {lifeOffers,lifeState,validLife,lifeDraw,lifeRoast,LIFE_BITS,LIFE_ITEMS,LIFE_ROUNDS,BASE,lifeScene,validMix}')();
const slots=[0,1,2,3,4,5,6];
test('every possible hand has a winning path, a boring path and an excessive path',()=>{
 for(let k=0;k<128;k++){
   const hand=LIFE_ROUNDS.map(([,,a,b,c],i)=>i===5?[k>>i&1?a:c,b]:[a,k>>i&1?b:c]);
   let won=0,over=0,short=0;
   for(let path=0;path<128;path++){
     const picks=hand.map((o,i)=>o[path>>i&1]),s=lifeState({picks,slots});
     won+=s.won;over+=s.over;short+=s.short;
     assert.ok(validMix(s.mix));
   }
   assert.ok(won&&over&&short);
 }
});
test('moving models on the island changes adjacency points and can change who wins',()=>{
 const picks=['bike','steak','zoom','twins','rave','sky','saint'];
 const a=lifeState({picks,slots}),b=lifeState({picks,slots:[0,4,1,5,2,6,3]});
 assert.equal(a.links,6);assert.equal(b.links,2);assert.equal(a.fun-b.fun,4);assert.equal(a.tons,b.tons);
 let swing=false;
 for(let i=0;i<128;i++){
  const picks=LIFE_ROUNDS.map((r,j)=>r[2+(i>>j&1)]);
  if(lifeState({picks,slots}).won!==lifeState({picks,slots:[0,4,1,5,2,6,3]}).won)swing=true;
 }
 assert.ok(swing);
});
test('the final deal unwinds all trips and their fun, credits never reduce the total',()=>{
 const picks=['bike','vegan','wedding','dog','yacht','sky','saint'];
 const a=lifeState({picks,slots}),b=lifeState({picks:picks.slice(0,6),slots}),c=lifeState({picks:[...picks.slice(0,5),'fan','saint'],slots});
 assert.deepEqual(a.mix,[0,0,0,0,8]);assert.equal(b.mix[0],7);assert.equal(a.fun-a.links,b.fun-b.links-5-8+3);
 assert.equal(a.tons,c.tons);assert.equal(c.mix[4],0);
});
test('all 2187 lives get a joke about a real pair of active decisions and related artwork',()=>{
 for(let i=0;i<2187;i++){
   const picks=LIFE_ROUNDS.map((r,j)=>r[2+Math.floor(i/(3**j))%3]);
   const active=picks.filter(id=>!picks.includes('saint')||!LIFE_ITEMS[id][6].f);
   const card=lifeDraw({picks,slots,seed:i},i,[]),z=lifeRoast(card);
   const match=LIFE_BITS.find(([a,b,x,y])=>active.includes(a)&&active.includes(b)&&x===z.top&&y===z.bottom);
   assert.ok(match);assert.ok(match.slice(0,2).some(id=>LIFE_ITEMS[id][5]===BASE[z.art]));
   for(let j=0;j<17;j++){
     const {top,bottom}=lifeRoast({...card,style:j},i%14);
     for(const text of [top,bottom])assert.match(text,/^[ -~]{2,45}$/);
   }
 }
});
test('the seed reproduces offers and arbitrary ids, duplicate plots and injected choices fail validation',()=>{
 const seed=23,picks=slots.map(i=>lifeOffers(seed,i)[0]);
 assert.ok(validLife({seed,picks,slots}));
 assert.ok(!validLife({seed,picks,slots:slots.map(()=>0)}));
 assert.ok(!validLife({seed,picks:['bad',...picks.slice(1)],slots}));
 assert.ok(!validLife({seed,picks:picks.slice(0,6),slots}));
});
test('software renderer can project and place all game models on mobile and desktop',()=>{
 for(let [width,height] of [[360,229],[540,239]]){
   let raster;
   const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),putImageData:d=>raster=d};
   const scene=lifeScene({width,height,getContext:k=>k==='2d'?ctx:null});
   const models=Object.values(LIFE_ITEMS).map(v=>v[0]);
   for(let i=0;i<models.length;i++){
     const options=[models[i],models[(i+1)%models.length]];
     scene.render({options,items:models.slice(1,8),heat:.7});
     assert.ok(scene.offers[0][0]<width*.32&&scene.offers[1][0]>width*.68);
     scene.render({placing:true,items:[null,models[i]],angle:i*.4,highlight:0,ghost:options[1]});
     assert.equal(scene.plots.length,7);
     assert.ok(scene.plots.every(([x,y])=>x>0&&x<width&&y>0&&y<height));
     assert.equal(raster.data.length,width*height*4);
   }
 }
});
