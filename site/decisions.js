'use strict';
const now=$('now'),world=$('world'),sea=$('sea'),scene=lifeScene(sea);
const dice=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const freshLife=()=>({v:2,picks:[]});
let life=shared?.life||freshLife(),state,options=[],edition=0,moved=false,finished=false;
let last=0,start=-1,angle=0,goal=0,pointer,timer;
const say=s=>$('notice').textContent=s;
const itemName=id=>LIFE_ITEMS[id].name;
const delta=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(2);
const tiles={vegan:'salad',steak:'cow',baby:'resident',twins:'stroller',wedding:'jet',zoom:'tv',rave:'disco',cult:'tent',sky:'sun',saint:'windmill',mars:'rocket',bunker:'palace'};
// Use a single software scene to pre-render transparent thumbnails of real props.
// Ordinary 2D canvases do not consume a WebGL context per choice.
const sprite=document.createElement('canvas');sprite.width=sprite.height=148;
const icons3d=lifeScene({width:148,height:148,getContext:k=>k==='2d'?sprite.getContext(k):null});
const thumbs=new Map();
function thumbnail(id){
 if(!thumbs.has(id)){
   const image=document.createElement('canvas');image.width=image.height=148;
   image.setAttribute('aria-hidden','true');
   icons3d.thumbnail(tiles[id]||id);
   image.getContext('2d').drawImage(sprite,0,0);
   thumbs.set(id,image);
 }
 return thumbs.get(id);
}
function notePlay(){
 if(!moved){moved=true;record('play');if(from){record('remix',from);history.replaceState(null,'','/play')}}
}
function paint(time){
 angle=motion.matches?goal:angle+(goal-angle)*.18;
 scene.render({time:time/1000,picks:life.picks,mix:state.mix,angle,
   progress:start<0?1:Math.max(0,Math.min(1,(time-start)/900)),heat:state.tons/8,credits:state.mix[4],reduced:motion.matches});
}
function fit(){
 const {clientWidth:w,clientHeight:h}=sea;if(!w||!h)return;
 const ratio=Math.min(devicePixelRatio||1,2,(scene.gpu?1500:940)/w);
 sea.width=Math.round(w*ratio);sea.height=Math.round(h*ratio);paint(performance.now());
}
function cycle(t){
 requestAnimationFrame(cycle);
 if(document.hidden||$('pop').open||t-last<(scene.gpu?28:70))return;
 if(motion.matches&&angle===goal)return;
 last=t;paint(t);
}
sea.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 pointer={x:e.clientX,angle};sea.setPointerCapture(e.pointerId);
};
sea.onpointermove=e=>{
 if(pointer)goal=Math.max(-.36,Math.min(.36,pointer.angle+(e.clientX-pointer.x)*2/sea.clientWidth));
};
sea.onpointerup=sea.onpointercancel=()=>{pointer=null;goal=0};
function describe(){
 const active=life.picks.filter(id=>!(life.picks.includes('saint')&&LIFE_ITEMS[id].change.f));
 $('mixLink').href=life.picks.length?'/mix?mix='+state.mix.join(','):'/mix';
 sea.ariaLabel='A 3D seaside neighborhood. '+active.map(itemName).join(', ');
}
function turn(){
 finished=false;edition++;
 $('turn').hidden=false;$('ending').hidden=true;
 if(world.parentNode!==$('turn'))$('turn').insertBefore(world,$('ask'));
 $('reaction').hidden=true;
 state=lifeState(life);describe();
 const i=life.picks.length,prompt=lifePrompt(life.picks);
 $('step').textContent='Choice '+(i+1)+' of 7';
 $('steps').innerHTML=Array.from({length:7},(_,j)=>'<i class="'+(j===i?'active':j<i?'taken':'')+'"></i>').join('');
 $('cost').textContent=state.tons.toFixed(2);
 $('question').textContent=prompt.question;$('hint').textContent=prompt.hint;
 $('undo').disabled=$('new').disabled=!i;
 $('receipt').textContent=i?'My choices ('+i+')':'How to play';
 options=prompt.options;
 const deals=$('deals');deals.style.setProperty('--n',options.length);deals.classList.toggle('four',options.length===4);
 deals.replaceChildren(...options.map(({id,label,sub},j)=>{
  const b=document.createElement('button');b.className='deal';b.type='button';
  b.setAttribute('aria-keyshortcuts',(j+1)+' '+String.fromCharCode(65+j));
  // All labels are authored by lifePrompt using validated categorical inputs.
  b.innerHTML='<span><b>'+label+'</b><small>'+sub+'</small></span>';
  b.prepend(thumbnail(id));b.onclick=()=>select(j);
  return b;
 }));
 fit();say('Choice '+(i+1)+' of 7. '+prompt.question+' '+prompt.hint);
}
function select(index){
 if(finished||!options[index])return;
 const {id}=options[index],old=state.tons,keyboard=$('deals').contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
 notePlay();start=performance.now();life={v:2,picks:[...life.picks,id]};
 state=lifeState(life);
 const diff=state.tons-old;
 tick(diff>0?245:340);tick(diff>0?175:525,.085);
 if(life.picks.length===7){finishRun();if(keyboard)$('outcome').focus({preventScroll:true})}
 else{
   turn();clearTimeout(timer);
   const reaction=$('reaction');
   reaction.textContent=itemName(id)+(diff?' · '+delta(diff)+' t':' · CO₂e unchanged');
   reaction.hidden=false;timer=setTimeout(()=>reaction.hidden=true,1750);
   if(keyboard)$('question').focus({preventScroll:true});
 }
 if(window.scrollY>10)window.scrollTo(0,0);
}
function undo(){
 if(!life.picks.length||life.v!==2)return;
 notePlay();life={v:2,picks:life.picks.slice(0,-1)};start=-1;tick(155);turn();
 if(window.scrollY>10)window.scrollTo(0,0);
}
function restart(){
 notePlay();life=freshLife();start=-1;goal=angle=0;current=null;
 $('pop').close();tick(270);turn();window.scrollTo(0,0);
}
$('undo').onclick=$('repeat').onclick=undo;
$('retry').onclick=restart;
$('new').onclick=()=>{
 openDialog('Start a new life?','<p>You’ll lose these choices. You can also undo one at a time.</p><button class="raised yellow" id="confirmNew">Start over</button><button class="raised" id="keep">Keep playing</button>');
 $('confirmNew').onclick=restart;$('keep').onclick=()=>$('pop').close();
};
document.addEventListener('keydown',e=>{
 if(e.repeat||$('pop').open||finished||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('select,input,textarea'))return;
 const i='1234abcd'.indexOf(e.key.toLowerCase());
 if(i>=0&&i%4<options.length){e.preventDefault();select(i%4)}
});
function how(){
 openDialog('Pick your poison.',
 '<p>Choose the thing you’d actually do. Or the thing you’d deny under oath. Watch the neighborhood change and deal with what happens next.</p>'+
 '<p>Tap an answer or press 1–4 or A–D. After seven choices, you get a meme about two things you did. <b>Undo</b> rewinds one decision so you can see where the other answer leads.</p>'+
 '<p>Your annual footprint is an estimate. The sky and scenery are a joke. The game saves anonymous activity, picks and memes. Anyone with your link can see the seven choices.</p>'+
 '<button class="raised yellow" id="seeMath">See the math</button> <a href="/stats">Share stats ↗</a>');
 $('seeMath').onclick=math;
 const link=read('last',null);
 if(link){const b=document.createElement('button');b.className='raised';b.textContent='Verify my last X post';b.onclick=()=>confirmShare(link);$('body').appendChild(b)}
}
function math(){
 const [f,m,d,k,c]=state.mix,{parts}=footprint(state.mix);
 openDialog('Your annual footprint','<p>You start with a regular meat diet. Each decision changes the bits of your year we can estimate.</p><table>'+
 [f+' round trips',Math.round(m*1000).toLocaleString('en-US')+' gas miles',DIET[d]+' diet',k+' kids’ meals'].map((v,i)=>'<tr><td>'+v+'</td><td>'+parts[i].toFixed(2)+' t</td></tr>').join('')+
 '<tr><td>Total</td><td>'+state.tons.toFixed(2)+' t CO₂e</td></tr></table><p>We use 4,000 km economy round trips, gas mileage and food. Each child adds 40% of your diet. Routes and distances are game assumptions. Pets, boats, buildings, trains, rockets and most purchases are outside this estimate.</p>'+
 '<p>Neither tree planting nor Cooling Credits subtract emissions. Any cooling is temporary and uncertain.</p>'+
 '<a href="/mix?mix='+state.mix.join(',')+'">Inspect the numbers and sources ↗</a>');
}
function receipt(){
 const cancelled=life.picks.includes('saint');
 openDialog('Your choices','<ol>'+life.picks.map((id,i)=>{
   const before=lifeState({...life,picks:life.picks.slice(0,i)}),after=lifeState({...life,picks:life.picks.slice(0,i+1)});
   const voided=cancelled&&LIFE_ITEMS[id].change.f;
   return '<li'+(voided?' class="void"':'')+'><span>'+delta(after.tons-before.tons)+' t</span>'+itemName(id)+(voided?' (canceled)':'')+'</li>';
 }).join('')+'</ol><p>From a regular meat diet at 2.57 t to <b>'+state.tons.toFixed(2)+' t CO₂e per year</b>. '+(state.mix[4]?state.mix[4]+' simulated Cooling Credits.':'')+'</p>'+
 '<button class="raised yellow" id="calc">See the math</button><a href="/mix?mix='+state.mix.join(',')+'">Change quantities ↗</a>'+
 '<p>Purchases are optional. The creator co-founded Make Sunsets.</p><a href="https://makesunsets.com/products/join-the-next-balloon-launch-and-cool-the-planet" target="_blank" rel="noreferrer">Buy Cooling Credits ↗</a> <a href="https://onetreeplanted.org/products/plant-trees" target="_blank" rel="noreferrer">Plant trees ↗</a>');
 $('calc').onclick=math;
}
$('receipt').onclick=()=>life.picks.length?receipt():how();
$('details').onclick=receipt;$('help').onclick=how;$('carbonMeter').onclick=math;
function shareable(enabled){for(const id of ['copy','download','twitter'])$(id).disabled=!enabled}
function styleDraw(seed){
 const roll=rng(seed+231),weights=taste(rows).slice(ART.length);
 const odds=weights.map((n,i)=>(i===0?4:i===3?.3:1)*(roll()<.22?1:n));
 let r=roll()*odds.reduce((a,b)=>a+b,0);
 return Math.max(0,odds.findIndex(n=>(r-=n)<0));
}
async function makePrint(saved=null,first=false){
 const ticket=++edition;
 shareable(false);$('evidence').hidden=true;
 const seed=dice(),forced=+$('format').value;
 const style=forced>=0?forced:first?0:styleDraw(seed);
 const config=lifeDraw(life,seed,rows,current?.art,style);
 $('printID').textContent='Printing…';
 const saveRequest=saved?Promise.resolve(saved):get('/api/deal',{...config,lock:true},5200).catch(()=>null);
 const preview=saved||roast(config);
 const render=async c=>{
   const image=await print(c);if(ticket!==edition)return;
   now.getContext('2d').putImageData(image,0,0);
   const evidence=$('evidence');
   if(c.pair?.length===2&&c.pair.every(id=>life.picks.includes(id))){
     evidence.innerHTML='Roasted for <b>'+itemName(c.pair[0])+'</b> + <b>'+itemName(c.pair[1])+'</b>';
     evidence.hidden=false;
   }
   now.ariaLabel=ART[c.art]+'. '+c.top+' / '+c.bottom;say(c.top+' / '+c.bottom);
 };
 try{
   await render(preview);
   const deal=await saveRequest;if(ticket!==edition)return;
   if(deal&&!saved)await render(deal);
   if(ticket!==edition)return;
   current=deal||preview;
   const {art,style,number}=current;
   $('printID').textContent=ART[art]+(number?' · #'+number:' · Offline');
   shareable(!!deal);$('download').disabled=false;
   if(deal&&!saved)record('show',null,{art,style});
   if(deal){cards[art]=current;save('cards',cards)}
 }catch(e){if(ticket===edition)$('printID').textContent='Print failed. Try Roast again.'}
}
function finishRun(card=null){
 finished=true;options=[];state=lifeState(life);describe();
 $('reaction').hidden=true;$('turn').hidden=true;$('ending').hidden=false;$('worldEnd').append(world);
 const diet=life.picks.includes('vegan')?'Tofu':life.picks.includes('steak')?'Ribeye':'Drive-thru';
 const ending=life.picks.at(-1);
 const verdict=ending==='mars'?diet+' astronaut':ending==='bunker'?diet+' doomsday prepper':diet+' flight abolitionist';
 $('outcome').textContent=verdict;
 $('why').textContent=state.tons.toFixed(2)+' t CO₂e per year. '+(ending==='mars'?'Earth has declined your request for a reference.':ending==='bunker'?'Civilization ended. Room service didn’t.':'The planes are grounded. Your ego is at cruising altitude.');
 $('act').textContent=state.mix[4]?'Buy Cooling Credits ↗':'Fund reforestation ↗';
 $('act').href=state.mix[4]?'https://makesunsets.com/products/join-the-next-balloon-launch-and-cool-the-planet':'https://onetreeplanted.org/products/plant-trees';
 $('disclosure').textContent=state.mix[4]?'The creator co-founded Make Sunsets. Cooling is temporary and uncertain.':'One Tree Planted · Your emissions stay in the total.';
 $('tweak').href='/mix?mix='+state.mix.join(',');
 $('retry').textContent=card?'Play your own life':'Play again';
 $('details').textContent=card?'See choices':'My choices';
 $('repeat').hidden=life.v!==2;
 $('format').value=card?card.style:'-1';
 if(!card){tick(205);tick(305,.13);tick(458,.24)}
 fit();makePrint(card,true);
}
function remix(){notePlay();playSound(190,430);makePrint()}
$('again').onclick=remix;$('format').onchange=remix;
$('format').innerHTML='<option value="-1">Surprise me</option>'+STYLE.map((s,i)=>'<option value="'+i+'">'+(i?s[0].toUpperCase()+s.slice(1):'Choice roast')+'</option>').join('');
document.querySelectorAll('[data-ico]').forEach(el=>el.innerHTML=icon(el.dataset.ico));soundState();
const learn=()=>get('/api/taste').then(x=>{rows=x.rows}).catch(()=>{});
learn();setInterval(()=>{if(!document.hidden)learn()},90000);
if(shared&&validLife(shared.life)){
 finishRun(shared);
 const seen=()=>{if(!document.hidden){record('visit',from);document.removeEventListener('visibilitychange',seen)}};
 setTimeout(()=>{document.addEventListener('visibilitychange',seen);seen()},1200);
}else turn();
new ResizeObserver(fit).observe(sea);requestAnimationFrame(cycle);
