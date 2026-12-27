'use strict';
const now=$('now'),sea=$('sea'),world=$('world'),scene=lifeScene(sea),dice=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const freshLife=seed=>({seed,picks:[],slots:[]});
let life=shared?.life||freshLife(dice()),state,options=[],pending=-1,hover=-1,highlight=-1,angle=0,goal=0;
let source=0,drop=-1,then=0,pointer,timeout,edition=0,moved=false,finished=false,last=0,replay=!!shared;
const say=s=>$('notice').textContent=s;
const delta=(n,p=0)=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(p);
const pickId=()=>options[pending];
const grounded=()=>!life.picks.some(id=>LIFE_ITEMS[id][6].f);
const itemName=id=>id==='saint'&&grounded()?'Swear off flying':LIFE_ITEMS[id][1];
const detail=id=>id==='saint'?(grounded()?'Zero flights. Become insufferable about it.':'Refund every trip. Lose the fun it earned.'):LIFE_ITEMS[id][2];
const tint=id=>LIFE_ITEMS[id][4]?'Virtue':'Vice';
const space=()=>state.board.map((x,i)=>x?-1:i).filter(i=>i!==-1);
const bonus=i=>lifeLinks(state.board,i,pickId());
const bestSpot=()=>space().sort((a,b)=>bonus(b)-bonus(a))[0];
function notePlay(){
 if(!moved){moved=true;record('play');if(from){record('remix',from);history.replaceState(null,'','/play')}}
}
function playSound(low,high){
 tick(low,0,.095);tick(high,.075,.08);
}
function showMeters(){
 const {fun,tons}=state;
 $('joy').textContent=fun;$('cost').textContent=tons.toFixed(2);
 for(const [id,v,cap] of [['funMeter',fun,LIFE_FUN],['carbonMeter',tons,LIFE_CAP]]){
   $(id).querySelector('.track i').style.width=Math.max(0,Math.min(100,v/cap*100))+'%';
 }
 $('carbonMeter').classList.toggle('high',state.over);
 $('funMeter').classList.toggle('good',!state.short);
}
function placeLabel(id,slot){
 const n=lifeLinks(state.board,slot,id);
 return n?'+'+n:'0';
}
function pinButtons(){
 $('pickers').replaceChildren();
 if(pending<0)return;
 for(const i of space()){
   const b=document.createElement('button');
   b.dataset.slot=i;b.textContent=placeLabel(pickId(),i);b.className=bonus(i)?'combo':'';
   b.ariaLabel='Plot '+(i+1)+', '+bonus(i)+' bonus fun';
   b.onclick=()=>commit(i);b.onpointerenter=b.onfocus=()=>{highlight=i};
   b.onpointerleave=b.onblur=()=>{if(highlight===i)highlight=-1};
   $('pickers').appendChild(b);
 }
}
function positionPins(){
 for(const b of $('pickers').children){
   const p=scene.plots[+b.dataset.slot];if(!p)continue;
   b.style.left=100*p[0]/sea.width+'%';b.style.top=100*p[1]/sea.height+'%';
 }
}
let visibleItems=[];
function paint(time){
 const placing=pending!==-1;
 const remaining=goal-angle;
 angle=motion.matches||Math.abs(remaining)<.001?goal:angle+remaining*.22;
 scene.render({time:time/1000,angle,items:visibleItems,options:placing||finished?[]:options.map(id=>LIFE_ITEMS[id][0]),
   hover,placing,highlight,ghost:placing?LIFE_ITEMS[pickId()][0]:null,newest:life.slots.at(-1)??-1,from:source,
   progress:drop===-1?1:Math.min(1,(time-drop)/460),heat:state.tons/LIFE_CAP,credits:state.mix[4],reduced:motion.matches});
 if(placing)positionPins();
}
function fit(){
 const {clientWidth:w,clientHeight:h}=sea;if(!w||!h)return;
 const ratio=Math.min(devicePixelRatio||1,2,1400/w);
 sea.width=Math.round(w*ratio);sea.height=Math.round(h*ratio);paint(performance.now());
}
function cycle(t){
 requestAnimationFrame(cycle);
 if(document.hidden||$('pop').open||t-last<(scene.gpu?28:64))return;
 last=t;paint(t);
}
function blip(message){
 clearTimeout(timeout);$('floating').textContent=message;$('floating').hidden=false;
 timeout=setTimeout(()=>$('floating').hidden=true,1400);
}
function order(piece,i){
 const target=space()[0],label=itemName(piece),sub=detail(piece);
 const next=lifeState({...life,picks:[...life.picks,piece],slots:[...life.slots,target]});
 const points=next.fun-state.fun-(space().length===1?0:lifeLinks(state.board,target,piece));
 const b=document.createElement('button');b.className='deal';b.dataset.side=i;
 b.innerHTML='<kbd>'+(i?'B':'A')+'</kbd><span><b>'+label+'</b><small><strong>'+tint(piece)+'</strong> · '+sub+'</small></span><span class="delta"><span>'+delta(points)+' fun</span><span>'+delta(next.tons-state.tons,2)+' t</span></span>';
 b.onclick=()=>select(i);b.onpointerenter=b.onfocus=()=>setHover(i);b.onpointerleave=b.onblur=()=>setHover(-1);
 return b;
}
function setHover(i){
 if(pending>=0||finished)return;
 hover=i;for(const b of $('deals').children)b.classList.toggle('hot',+b.dataset.side===i);
}
function select(i){
 if(finished||pending!==-1||!options[i])return;
 notePlay();hover=-1;source=i;pending=i;highlight=-1;drop=-1;
 $('floating').hidden=true;
 if(!life.picks.length||space().length===1){commit(space()[0]);return}
 playSound(320,450);
 $('deals').hidden=true;$('place').hidden=false;
 $('question').textContent='Place it on your island';
 $('hint').textContent='Tap a plot. Each '+(tint(pickId())==='Vice'?'virtue':'vice')+' next door adds 1 fun.';
 $('spotHelp').textContent=itemName(pickId())+' · '+tint(pickId());
 $('islandHint').textContent='Bonus fun';
 pinButtons();paint(performance.now());
 say($('spotHelp').textContent+'. '+(bonus(bestSpot())?'Pick a plot for up to '+bonus(bestSpot())+' bonus fun.':'No bonus yet. Leave space for the next pick.'));
}
function commit(i){
 if(pending<0||finished||state.board[i]!==null)return;
 const id=pickId(),extra=bonus(i),before=state.fun;
 life={...life,picks:[...life.picks,id],slots:[...life.slots,i]};pending=-1;drop=performance.now();
 const aim=-i*Math.PI*2/7;
 goal=angle+Math.atan2(Math.sin(aim-angle),Math.cos(aim-angle));
 playSound(230+extra*74,470+extra*150);
 if(life.picks.length===7){finishRun();return}
 turn();
 blip(itemName(id)+' · '+delta(state.fun-before)+' fun'+(extra?' ('+extra+' bonus)':''));
}
function turn(){
 finished=false;pending=hover=highlight=-1;replay=false;edition++;
 const i=life.picks.length;
 state=lifeState(life);visibleItems=state.board.map(id=>id?LIFE_ITEMS[id][0]:null);
 options=lifeOffers(life.seed,i);$('turn').hidden=false;$('ending').hidden=true;
 if(world.parentNode!==$('turn'))$('turn').insertBefore(world,$('deals'));
 $('floating').hidden=true;
 $('roundName').textContent=LIFE_ROUNDS[i][0].toUpperCase();
 $('step').textContent=(i+1)+' / 7';
 $('question').textContent=LIFE_ROUNDS[i][1];
 $('hint').textContent=['Pick a life. Get 32 fun without going over 8 t of CO₂e.',
 'Your first pick moved in. Put a vice beside a virtue for extra fun.',
 'Your carbon budget includes the trip back. Even if you regret going.',
 'Kids share your diet. It’s about to matter what you ordered.',
 'Your therapist said to get out more. She meant the house.',
 'Nothing here erases CO₂. One option puts you in charge of the sky.',
 (state.short?(LIFE_FUN-state.fun)+' fun short':'Fun target met')+' · '+Math.abs(LIFE_CAP-state.tons).toFixed(2)+(state.over?' t over budget.':' t left.')+' Final bonuses included.'][i];
 $('islandHint').textContent='↔ Drag to rotate';
 $('undo').disabled=!i;$('receipt').textContent=i?'Your choices ('+i+')':'How to win';
 $('deals').hidden=false;$('place').hidden=true;$('deals').replaceChildren(...options.map(order));
 pinButtons();showMeters();fit();say($('question').textContent+'. '+state.fun+' fun, '+state.tons+' tons.');
}
function undo(){
 if(pending>=0){turn();return}
 if(!life.picks.length||replay)return;
 life={...life,picks:life.picks.slice(0,-1),slots:life.slots.slice(0,-1)};
 drop=-1;tick(155);turn();
}
function restart(seed){
 notePlay();life=freshLife(seed);drop=-1;angle=goal=0;
 $('format').value='-1';$('pop').close();tick(270);turn();
}
function coords(e){
 const r=sea.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
}
function hit(list,e,r){
 const [x,y]=coords(e);let best=-1,d=r;
 list.forEach(([u,v],i)=>{const z=Math.hypot(x-u/sea.width,(y-v/sea.height)*sea.height/sea.width);if(z<d){best=i;d=z}});
 return best;
}
sea.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;pointer={x:e.clientX,y:e.clientY,angle};sea.setPointerCapture(e.pointerId)};
sea.onpointermove=e=>{
 if(pointer){
   if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>6)pointer.moved=true;
   if(pointer.moved){angle=goal=pointer.angle+(e.clientX-pointer.x)*6/sea.clientWidth;hover=highlight=-1}
 }else if(pending===-1&&!finished){
   const i=hit(scene.offers,e,.156);setHover(i);sea.style.cursor=i<0?'grab':'pointer';
 }else if(pending>=0){
   const i=hit(scene.plots,e,.083);highlight=state.board[i]===null?i:-1;
 }
};
sea.onpointerleave=()=>{if(!pointer){setHover(-1);highlight=-1}};
sea.onpointercancel=()=>pointer=null;
sea.onpointerup=e=>{
 const p=pointer;pointer=null;if(!p||p.moved||finished)return;
 if(pending===-1){const i=hit(scene.offers,e,.16);if(i>=0)select(i)}
 else{const i=hit(scene.plots,e,.092);if(i>=0)commit(i)}
};
$('spinL').onclick=()=>goal-=Math.PI*2/7;$('spinR').onclick=()=>goal+=Math.PI*2/7;
$('back').onclick=()=>turn();$('bestSpot').onclick=()=>commit(bestSpot());
$('undo').onclick=$('rewind').onclick=undo;
$('new').onclick=()=>{
 if(!life.picks.length){restart(dice());return}
 openDialog('Abandon this life?','<p>You can undo one choice at a time or start a fresh set of dilemmas.</p><button class="raised yellow" id="confirmNew">Start over</button><button class="raised" id="keep">Keep playing</button>');
 $('confirmNew').onclick=()=>restart(dice());$('keep').onclick=()=>$('pop').close();
};
document.addEventListener('keydown',e=>{
 if(e.repeat||$('pop').open||finished||e.target.matches('select,input,textarea'))return;
 if(e.key==='Escape'){if(pending>=0)turn();return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();goal+=(e.key==='ArrowLeft'?-1:1)*Math.PI*2/7;return}
 if(pending>=0){if(e.key==='Enter'&&!e.target.matches('button,a')){e.preventDefault();commit(bestSpot())}return}
 if(['a','b','1','2'].includes(e.key.toLowerCase())){e.preventDefault();select(['b','2'].includes(e.key.toLowerCase())?1:0)}
});
function how(){
 openDialog('Have it all. Somehow.',
 '<p>Seven decisions. Get <b>32 fun or more</b> and stay at or below <b>8 metric tons of CO₂e</b> for the year. Go too far either way and you’ll die bored or cook the island.</p>'+
 '<p>Pick one of the two objects or press A or B. The first and last pieces land automatically. For the others, tap a numbered plot. Each neighboring vice and virtue pair earns <b>+1 fun</b>. The labels show the bonus before you commit. Drag the island to turn it.</p>'+
 '<p>Undo any move. The last deal can cancel all your flights, along with the fun they earned. After seven moves you’ll get a meme about what you picked, win or lose.</p>'+
 '<p>Share a link to challenge a friend with the same deals. Anyone with the link can see the seven choices. The game stores anonymous activity, picks and editions. Verified posts on X, visits and remixes influence future artwork and formats.</p>'+
 '<button class="raised yellow" id="seeMath">See the math</button> <a href="/stats">Share stats ↗</a>');
 $('seeMath').onclick=math;
 const last=read('last',null);
 if(last){const b=document.createElement('button');b.className='raised';b.textContent='Verify my last X post';b.onclick=()=>confirmShare(last);$('body').appendChild(b)}
}
function math(){
 const [f,m,d,k,c]=state.mix,{parts}=footprint(state.mix);
 openDialog('Your carbon bill','<p>The 8 t budget is a game target. These are rough annual estimates. The island is a visual metaphor for your budget.</p><table>'+
 [f+' round trips',Math.round(m*1000).toLocaleString('en-US')+' gas miles',DIET[d]+' diet',k+' kids’ meals'].map((v,i)=>'<tr><td>'+v+'</td><td>'+parts[i].toFixed(2)+' t</td></tr>').join('')+
 '<tr><td>Total</td><td>'+state.tons.toFixed(2)+' t</td></tr></table><p>You start with a plant-based diet. We count standard 4,000 km economy round trips, gas mileage and food. Each child adds 40% of your diet. Routes and distances are game assumptions. Buildings, pets, boats, purchases and most indirect emissions are outside the estimate.</p>'+
 '<p>Fun, the vice and virtue labels, and the bonus points are satire. Neither trees nor Cooling Credits subtract CO₂. Cooling is uncertain and temporary.</p>'+
 '<a href="/mix?mix='+state.mix.join(',')+'">Inspect the numbers and sources ↗</a>');
}
function receipt(){
 const cancelled=life.picks.includes('saint');
 openDialog('Your receipts','<ol>'+life.picks.map(id=>'<li><b>'+itemName(id)+'</b>'+(cancelled&&LIFE_ITEMS[id][6].f?' — canceled':'')+' · '+tint(id)+'<br>'+detail(id)+'</li>').join('')+'</ol>'+
 '<p>'+state.fun+' fun including '+state.links+' neighbor bonuses · '+state.tons.toFixed(2)+' t CO₂e · '+state.mix[4]+' Cooling Credits</p>'+
 '<button class="raised yellow" id="calc">See the math</button><a href="/mix?mix='+state.mix.join(',')+'">Change quantities ↗</a>'+
 '<p>Nothing here buys anything. The creator co-founded Make Sunsets.</p><a href="https://makesunsets.com/products/join-the-next-balloon-launch-and-cool-the-planet" target="_blank" rel="noreferrer">Buy Cooling Credits ↗</a> <a href="https://onetreeplanted.org/products/plant-trees" target="_blank" rel="noreferrer">Plant trees ↗</a>');
 $('calc').onclick=math;
}
$('receipt').onclick=()=>life.picks.length?receipt():how();
$('details').onclick=receipt;$('help').onclick=$('funMeter').onclick=how;$('carbonMeter').onclick=math;
$('retry').onclick=()=>restart(replay?life.seed:dice());
$('repeat').onclick=()=>restart(replay?dice():life.seed);
function shareable(enabled){for(const id of ['copy','download','twitter'])$(id).disabled=!enabled}
function styleDraw(seed){
 const roll=rng(seed+231),weights=taste(rows).slice(ART.length);
 const odds=weights.map((n,i)=>(i===0?4:i===3?.3:1)*(roll()<.22?1:n));
 let r=roll()*odds.reduce((a,b)=>a+b,0);
 return Math.max(0,odds.findIndex(n=>(r-=n)<0));
}
async function makePrint(saved=null,first=false){
 const ticket=++edition;
 shareable(false);
 const seed=dice(),forced=+$('format').value;
 const style=forced>=0?forced:first?0:styleDraw(seed);
 const config=lifeDraw(life,seed,rows,current?.art,style);
 $('printID').textContent='Printing…';
 const saveRequest=saved?Promise.resolve(saved):get('/api/deal',{...config,lock:true},5200).catch(()=>null);
 const preview=saved||roast(config);
 const render=async c=>{
   const image=await print(c);if(ticket!==edition)return;
   now.getContext('2d').putImageData(image,0,0);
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
 finished=true;pending=highlight=hover=-1;state=lifeState(life);visibleItems=state.board.map(id=>LIFE_ITEMS[id][0]);pinButtons();showMeters();
 $('floating').hidden=true;$('turn').hidden=true;$('ending').hidden=false;$('islandEnd').append(world);
 $('step').textContent='7 / 7';$('roundName').textContent=state.won?'YOU WON':'VERDICT';
 $('outcome').textContent=state.won?'Smug and thriving.':state.over?state.short?'Hot and miserable.':'You cooked the island.':'A very sustainable coma.';
 $('why').textContent=state.won?'You made the budget with '+state.links+' neighbor bonuses. Somehow the island survived.':
  [state.over?(state.tons-LIFE_CAP).toFixed(2)+' t over budget':'',state.short?(LIFE_FUN-state.fun)+' fun short':''].filter(Boolean).join(' and ')+'. '+(state.over?'Enjoy the beachfront property.':'The planet thanks you. Your friends have stopped calling.');
 $('act').textContent=state.mix[4]?'Buy Cooling Credits ↗':'Fund reforestation ↗';
 $('act').href=state.mix[4]?'https://makesunsets.com/products/join-the-next-balloon-launch-and-cool-the-planet':'https://onetreeplanted.org/products/plant-trees';
 $('disclosure').textContent=state.mix[4]?'The creator co-founded Make Sunsets. Cooling is temporary and uncertain.':'One Tree Planted · Trees don’t erase your score.';
 $('tweak').href='/mix?mix='+state.mix.join(',');
 $('retry').textContent=replay?'Beat this life':'Play again';
 $('repeat').textContent=replay?'New dilemmas ↗':'Same dilemmas ↗';
 $('rewind').hidden=replay;
 if(!card){
   if(state.won){playSound(420,650);tick(890,.17,.15)}else{playSound(145,97)}
   $('format').value='-1';
 }else $('format').value=card.style;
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
