'use strict';
const $=id=>document.getElementById(id), now=$('now'), next=$('next'), stage=$('stage');
const fields=[
  ['Flights','plane','#65bafd',v=>v+' round trip'+(v===1?'':'s'),'per year'],
  ['Driving','car','#ff9359',v=>Math.round(v*1000).toLocaleString('en-US')+' mi','gas car / year'],
  ['Diet','meat','#ff707c',v=>DIET[v],''],
  ['Kids','kids','#be97ff',v=>v+' at home',''],
  ['Cooling Credits','snow','#52dcb2',v=>v+' · $'+v,'per year']
];
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem('bc1:'+k))??def}catch{return def}};
const save=(k,v)=>{try{localStorage.setItem('bc1:'+k,JSON.stringify(v))}catch{}};
const randomCode=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const player=read('id',randomCode(8)); save('id',player);
const shared=JSON.parse($('dealt')?.textContent||'null'), from=shared?location.pathname.split('/')[2]:null;
const cards=read('cards',{}), motion=matchMedia('(prefers-reduced-motion: reduce)');
let mix=(shared?.mix||START).slice(),current,game=null,serial=0,rows=[],moved=false,sound=read('sound',true),audio;
let hold,toastTimer,inflight,flip,drag,settle;
const get=async (url,data,timeout=8000)=>{
 const r=await fetch(url,{...(data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true}:{}),signal:AbortSignal.timeout(timeout)});
 const value=await r.json();if(!r.ok)throw Error(value.error||'Service unavailable');return value;
};
function record(event,id,extra={}){return get('/api/event',{player,event,id,...extra}).catch(()=>null)}
function toast(text){$('toast').textContent=text;$('toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('on'),2400)}
function tick(pitch=330,delay=0,len=.076){
 if(!sound)return;
 try{audio??=new AudioContext();audio.resume();const s=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
 s.type='triangle';s.frequency.setValueAtTime(pitch,t);s.frequency.exponentialRampToValueAtTime(pitch*1.55,t+len);g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(g).connect(audio.destination);s.start(t);s.stop(t+len)}catch{}
}
function soundState(){$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').ariaLabel='Turn sound '+(sound?'off':'on')}
$('sound').onclick=()=>{sound=!sound;save('sound',sound);soundState();tick()};
function openDialog(title,markup){
 $('body').innerHTML='<h2>'+title+'</h2>'+markup;
 if(!$('pop').open)$('pop').showModal();$('pop').scrollTop=0;
}
$('exit').onclick=()=>$('pop').close();
$('pop').onclick=e=>{if(e.target===$('pop')&&!e.target.matches(':hover'))$('pop').close()};
const factor=i=>i===1?1000:1;
const normalMax=[20,30000,5,8,50],real=(i,x)=>Math.round(x*factor(i));
function editor(i,name){
 if(i===2)return '<select class="quantity" id="num2" aria-label="Choose diet">'+DIET.map((d,j)=>'<option value="'+j+'">'+d+'</option>').join('')+'</select>';
 return '<span class="entry"><input class="quantity" id="num'+i+'" aria-label="'+name+' amount" type="number" inputmode="numeric" min="0" max="'+real(i,LIMITS[i])+'" step="1"><span id="o'+i+'"></span></span>';
}
$('sliders').innerHTML=fields.map(([name,ic,color,fmt,unit],i)=>'<div class="channel" style="--fill:'+color+'"><i data-ico="'+ic+'"></i><div><div class="row"><label for="i'+i+'">'+name+' <small>'+unit+'</small></label>'+editor(i,name)+'</div><input id="i'+i+'" type="range" aria-label="'+name+'" min="0" max="'+normalMax[i]+'" step="1"></div></div>').join('');
$('format').innerHTML='<option value="-1">Surprise me</option><optgroup label="Original roasts">'+STYLE.map((s,i)=>(i===5?'</optgroup><optgroup label="Meme formats">':'')+'<option value="'+i+'">'+s[0].toUpperCase()+s.slice(1)+'</option>').join('')+'</optgroup>';
$('format').onchange=()=>{changed();tick(370);roll(-1,1,false,false,current?.art)};
document.querySelectorAll('[data-ico]').forEach(el=>el.innerHTML=icon(el.dataset.ico));soundState();
function update(){
 fields.forEach((f,i)=>{
  const slider=$('i'+i),num=$('num'+i),val=real(i,mix[i]);
  if(!slider.matches(':active')||val>+slider.max)slider.max=val>normalMax[i]?Math.min(real(i,LIMITS[i]),Math.ceil(val/normalMax[i])*normalMax[i]):normalMax[i];
  slider.value=val;slider.setAttribute('aria-valuetext',f[3](mix[i]));
  slider.style.setProperty('--q',100*val/Number(slider.max)+'%');
  if(num!==document.activeElement||i===2)num.value=val;
  if(i!==2){
   num.style.width=Math.max(3.3,String(val).length+2.5)+'ch';
   $('o'+i).textContent=[val===1?'round trip':'round trips','mi','', 'at home','$'+val][i];
  }
 });
 const {total}=footprint(mix);$('total').textContent=total.toFixed(1);
 $('meterbar').innerHTML=Array.from({length:23},(_,i)=>'<span style="background:'+(i<Math.round(total)?'hsl('+Math.max(3,145-i*8)+' 80% 50%)':'#dcd4af')+'"></span>').join('');
 $('math').ariaLabel='See the calculation for '+total.toFixed(1)+' metric tons CO2 equivalent per year';
}
function register(card){
 const first=!cards[card.art];cards[card.art]=card;save('cards',cards);
 const n=Object.keys(cards).length;$('count').textContent=n+'/'+ART.length;
 if(first&&n>1&&!game&&$('quest').hidden){toast(n===ART.length?'All 114 unlocked. You magnificent disaster.':'Unlocked '+ART[card.art]+' · '+n+'/'+ART.length);tick(550,.12)}
}
async function print(c){
 const {indices,palette}=await renderCard(null,location.origin,c),image=new ImageData(768,512);
 const colors=new Uint32Array(256),px=new Uint32Array(image.data.buffer);
 for(let i=0;i<256;i++)colors[i]=palette[i*3]|palette[i*3+1]<<8|palette[i*3+2]<<16|0xff000000;
 for(let y=0,k=0;y<512;y++){let x=y*1024+128;for(let j=0;j<768;j++)px[k++]=colors[indices[x++]]}
 return image;
}
function size(){stage.style.setProperty('--r',stage.clientWidth/2+'px')}
new ResizeObserver(size).observe(stage);size();
function turn(angle){$('drum').style.setProperty('--turn',angle+'deg')}
function resetFace(){flip?.cancel();flip=null;drag=null;turn(0);$('back').style.setProperty('--face','90deg')}
function enable(ok){for(const b of ['copy','download','twitter'])$(b).disabled=!ok}
async function show(c,token,dir=0,preview=false){
 const image=await print(c);if(token!==serial)return;
 const put=canvas=>canvas.getContext('2d').putImageData(image,0,0);
 if(dir&&!motion.matches&&current){
   const start=drag?.angle||0;put(next);$('back').style.setProperty('--face',90*dir+'deg');
   const pose=(a,d)=>'translateZ('+(-stage.clientWidth/2-d)+'px) rotateY('+a+'deg)';
   flip=$('drum').animate([{transform:pose(start,0)},{transform:pose(-dir*46,stage.clientWidth*.38),offset:.48},{transform:pose(-90*dir,0)}],{duration:390,easing:'cubic-bezier(.22,.7,.23,1)'});
   await flip.finished.catch(()=>{});if(token!==serial)return;
 }
 put(now);resetFace();current=c;
 const label=c.top+' / '+c.bottom;
 now.setAttribute('aria-label',ART[c.art]+'. '+label);$('explain').textContent=label;
 $('serial').textContent=ART[c.art]+(preview?' · Printing…':c.number?' · #'+String(c.number).padStart(4,'0')+(c.ai?' · AI':''):' · Local preview');
 if(!preview){register(c);enable(true);$('serial').title=STYLE[c.style]}
}
function changed(){
 if(!moved){moved=true;record('play');if(from){record('remix',from);$('shared').textContent='Your remix · Original footprint '+footprint(shared.mix).total.toFixed(1)+' t CO₂e';history.replaceState(null,'','/')}}
}
function roll(focus=-1,dir=0,invent=false,initial=false,requested=-1,flight=null){
 hideFlight();$('result').hidden=true;
 const token=++serial;clearTimeout(hold);enable(false);if(!dir||flip)resetFace();update();
 const seed=crypto.getRandomValues(new Uint32Array(1))[0];
 const config=draw(mix.slice(),focus,seed,rows,current?.art);
 const chosen=+$('format').value;
 if(chosen>=0)config.style=chosen;
 else if(initial){if(config.art<8)config.art+=8;if(seed%3)config.style=0}
 if(current&&config.art===current.art)config.art=(config.art+8<ART.length?config.art+8:config.art-8);
 if(requested>=0&&chances(mix)[BASE[requested]]){config.art=requested;if(chosen<0)config.style=0}
 if(flight){config.flight=flight;config.style=0}
 const lock=chosen>=0||!!flight;

 const quick=roast(config);
 const preview=show(quick,token,dir,true).catch(()=>{});
 const play=async()=>{
   if(token!==serial)return;
   const result=await get('/api/deal',{...config,invent:invent&&!lock,lock},invent?8000:4500).catch(()=>null);
   if(token!==serial)return;
   await preview;
   if(token!==serial)return;
   try{await show(result||quick,token);if(result&&token===serial)record('show',null,result&&{art:result.art,style:result.style})}
   catch{if(token===serial){$('serial').textContent='Artwork unavailable';toast('Could not load this print. Roll again.')}}
 };
 if(focus>=0){hold=setTimeout(play,340)}else inflight=play();
}
function reroll(dir=1){
 changed();tick(190);tick(410,.095);roll(-1,dir,true);
}
$('again').onclick=()=>reroll();
stage.onkeydown=e=>{if([' ','ArrowLeft','ArrowRight','Enter'].includes(e.key)){e.preventDefault();reroll(e.key==='ArrowLeft'?-1:1)}};
stage.onpointerdown=e=>{
 if(!current||flip||e.button!==0)return;
 stage.setPointerCapture(e.pointerId);drag={x:e.clientX,t:performance.now(),angle:0};
 next.getContext('2d').drawImage(now,0,0);
};
stage.onpointermove=e=>{
 if(!drag||flip)return;
 const a=drag.angle=Math.max(-65,Math.min(65,(e.clientX-drag.x)*98/stage.clientWidth));
 $('back').style.setProperty('--face',(a<0?90:-90)+'deg');turn(a);
};
stage.onpointercancel=()=>resetFace();
stage.onpointerup=e=>{if(!drag)return;const a=drag.angle;if(Math.abs(a)>12||performance.now()-drag.t<300)reroll(a>0?-1:1);else resetFace()};
fields.forEach((_,i)=>{
 const slider=$('i'+i),num=$('num'+i);
 let before=mix[i],valid=before;
 const write=n=>{changed();tick(210+Math.min(320,n*5));mix[i]=n/factor(i);roll(i)};
 slider.oninput=e=>write(+e.target.value);
 slider.onchange=()=>{if(game)scoreDare(i)};
 num.onfocus=()=>{before=valid=mix[i];if(i!==2)num.select()};
 num.oninput=()=>{
  if(num.value===''||!Number.isInteger(+num.value)||+num.value<0||+num.value>real(i,LIMITS[i]))return;
  valid=(+num.value)/factor(i);
  if(mix[i]!==valid)write(+num.value);
 };
 num.onkeydown=e=>{if(e.key==='Enter')num.blur();if(e.key==='Escape'){num.value=real(i,before);if(mix[i]!==before)write(+num.value);num.blur()}};
 num.onchange=()=>{if(i===2&&before!==mix[i]){if(game)scoreDare(i);before=mix[i]}};
 num.onblur=()=>{
  if(i===2)return;
  if(!num.validity.valid||num.value===''){
    const limit=real(i,LIMITS[i]);toast('Enter a whole number from 0 to '+limit.toLocaleString('en-US'));
    if(mix[i]!==before)write(real(i,before));
  }
  num.value=real(i,mix[i]);update();if(game&&mix[i]!==before)scoreDare(i);
 };
});

function setMix(m){changed();endDare();mix=m.slice();tick(270);roll(-1,1)}
$('shuffle').onclick=()=>setMix(normalMax.map((v,i)=>Math.floor(Math.random()*(v+1))/factor(i)));
$('reset').onclick=()=>setMix(START);
function replay(c){
 hideFlight();$('result').hidden=true;
 $('pop').close();changed();endDare();clearTimeout(hold);enable(false);resetFace();mix=c.mix.slice();$('format').value=c.style;update();show(c,++serial,1);
}
$('collection').onclick=()=>{
 const eligible=chances(mix),hints=['Play with fire','Eat meat','Drive more','Take a flight','Add kids','Try going vegan','Buy cooling','Credits above tons'];
 openDialog('Your collection','<p>Tap a scene to use it with your mix. Checkmarks replay collected prints. Change your mix to unlock the gray ones.</p><div class="deck">'+ART.map((name,i)=>'<button data-card="'+i+'" '+(cards[i]||eligible[BASE[i]]?'':'disabled')+'><img loading="lazy" width="240" height="160" src="/art/'+i+'.webp" alt="">'+(cards[i]?'✓ '+name:eligible[BASE[i]]?name:hints[BASE[i]])+'</button>').join('')+'</div>');
 document.querySelectorAll('[data-card]').forEach(el=>el.onclick=()=>{const i=+el.dataset.card;if(cards[i])return replay(cards[i]);$('pop').close();changed();roll(-1,1,false,false,i)});
};
const dares=[
 ['Have your steak',[5,11,5,1,0],'Keep the heavy meat. Get below 7 t in two moves.',m=>m[2]===5&&footprint(m).total<7],
 ['Spring break',[6,8,4,0,0],'Keep 6 flights. Get below 5 t in two moves.',m=>m[0]===6&&footprint(m).total<5],
 ['School run',[1,9,5,4,0],'Keep 4 kids. Get below 4 t in two moves.',m=>m[3]===4&&footprint(m).total<4],
 ['Rich asshole',[8,21,5,0,0],'Keep the car mileage. Get below 11 t in two moves.',m=>m[1]===21&&footprint(m).total<11],
 ['Budget Bond villain',[4,9,4,0,0],'Get below 6 t and try exactly 6 credits in two moves.',m=>m[4]===6&&footprint(m).total<6]
];
function endDare(){game=null;$('quest').hidden=true;$('quest').className='';$('dare').innerHTML=icon('bolt')+' Take a dare'}
function scoreDare(){
 const win=dares[game.i][3](mix);game.left--;
 if(win||!game.left){
  const result=win?'You did it. '+footprint(mix).total.toFixed(1)+' t. Still smug.':'Out of moves. '+footprint(mix).total.toFixed(1)+' t.';
  $('task').textContent=result;toast(result);$('quest').className=win?'won':'';$('bail').textContent='Done';
  if(win){tick(390);tick(730,.1);tick(1200,.2);save('won'+game.i,true)}
  game=null;$('dare').innerHTML=icon('bolt')+' Next dare';
 }else{$('dare').textContent='1 move left';toast('One move left. Make it count.')}
}
$('dare').onclick=()=>{
 openDialog('Two moves. No excuses.','<p>Each slider you change spends one move. Get under the limit without giving up the thing you love. Credits don’t erase emissions.</p>'+dares.map(([name,m,text],i)=>'<p><button data-quest="'+i+'" class="raised yellow">'+(read('won'+i,false)?'✓ ':'')+name+' ↗</button><br>'+text+'</p>').join(''));
 document.querySelectorAll('[data-quest]').forEach(el=>el.onclick=()=>{
   const i=Number(el.dataset.quest),[name,start,goal]=dares[i];$('pop').close();setMix(start);
   game={i,left:2};$('dare').textContent='2 moves left';$('bail').textContent='Quit dare';$('questname').textContent=name+'.';
   $('task').textContent=goal;$('quest').hidden=false;$('quest').scrollIntoView({block:'nearest'});
 });
};
$('bail').onclick=endDare;
$('math').onclick=()=>{
 const {parts,total}=footprint(mix);
 openDialog('Do the math','<p>Rough annual estimate in metric tons of CO₂ equivalent for these choices. Excludes housing, purchases, services and most indirect emissions.</p><table>'+['Flights','Gas car','Your diet','Your share of kids’ food'].map((name,i)=>'<tr><td>'+name+'</td><td>'+parts[i].toFixed(2)+'</td></tr>').join('')+'<tr><td>Total</td><td>'+total.toFixed(2)+'</td></tr></table><p><b>Flights</b> assume 4,000 km per economy round trip at roughly 151 g per passenger-kilometer, including altitude effects. <a href="https://ourworldindata.org/grapher/carbon-footprint-travel-mode" target="_blank" rel="noreferrer">Travel data</a></p><p><b>Driving</b> uses <a href="https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle" target="_blank" rel="noreferrer">400 g per gas car mile</a> at the tailpipe.</p><p><b>Diet</b> runs from 2.47 to 10.24 kg CO₂e per day in a <a href="https://ua.futurefood4climate.eu/wp-content/uploads/2023/09/s43016-023-00795-w.pdf#page=5" target="_blank" rel="noreferrer">UK study</a>. For each kid we assign 40% of your diet, assuming 80% portions and two adults splitting the bill. A game assumption for this year only.</p><p><b>'+mix[4]+' Cooling Credits</b> cost $'+mix[4]+' in this scenario. Make Sunsets estimates one gram of stratospheric SO₂ temporarily counteracts the warming from roughly one ton of CO₂ for one year. That estimate is uncertain and the CO₂ remains. Credits never reduce the total above.</p>');
};
$('about').onclick=()=>openDialog('Follow the money','<p>The creator co-founded <b>Make Sunsets</b>. Its $1 Cooling Credits fund stratospheric aerosol releases. Any cooling is temporary and uncertain, with potential environmental risks.</p><p><b>One Tree Planted</b> accepts donations to restore forests where they’re needed most. <b>Amtrak</b> sells train tickets. Compare routes and check current prices, fees and subscription terms on each site.</p><p>Adjusting a slider never makes a purchase.</p>');
$('help').onclick=()=>{
 openDialog('Be Cooler','<p>Press <b>Play 3D</b> and survive 30 seconds in a balloon. Tap a lane or use the arrow keys to catch ice and dodge your vices. Three hits and you’re toast. Your score becomes a meme. Press <b>Roast me</b> to skip the flight. Drag the sliders or type in your annual habits. Choose a meme format to keep it on every spin. The planet will take it personally. Swipe the 3D reel or hit <b>Roast again</b> for another punchline. Collect all 114 scenes or take a two-move dare.</p><p>Save the image, copy a replay link, or send the meme to X. A shared link reveals your slider choices. Opening a draft never posts for you.</p><p>We remix 114 original illustrations with new inks and effects. Fresh captions come from a joke generator and optional AI rerolls. Verified X posts and the visits and remixes they bring influence future picks. Newcomers still get airtime.</p><small>We save anonymous browser IDs, generated cards with their inputs, share events and submitted public post IDs. A link holder can view its card. No X credentials required.</small><button class="raised yellow" id="more">See the math</button><a href="/stats">Share stats ↗</a>');
 $('more').onclick=$('math').onclick;const last=read('last',null);if(last){const again=document.createElement('button');again.className='raised';again.textContent='Verify my last X post';again.onclick=()=>confirmShare(last);$('body').appendChild(again)}
};
function requireCard(){if(current?.code)return true;toast('This print is offline. Download it or roll again.');return false}
const replayURL=id=>location.origin+'/s/'+id+'/'+current.code;
$('copy').onclick=async()=>{
 if(!requireCard())return;
 const id=randomCode(6),url=replayURL(id);
 record('copy',id,{art:current.art,style:current.style});
 try{await navigator.clipboard.writeText(url);toast('Meme link copied · includes your sliders')}catch{openDialog('Copy this link','<input readonly id="rawLink">');$('rawLink').value=url;$('rawLink').select()}
};
$('download').onclick=()=>{
 const a=document.createElement('a');a.href=now.toDataURL('image/png');a.download='be-cooler-'+(current.number||'meme')+'.png';a.click();tick(460)
};
function confirmShare(id){
 openDialog('Did you post it?','<p>X decides whether to show the image preview. Your link always opens this meme and mix.</p><button id="said" class="raised yellow">Yes, I posted</button><button id="cancel" class="raised">Nope</button><p>Paste the public post link to verify the share and see how many people played it. Leave the tag in your post.</p><form id="claim"><input aria-label="X post link" type="url" required placeholder="https://x.com/you/status/…"><button class="raised dark">Verify post</button> <a href="/stats?id='+id+'">Track this link ↗</a></form><small id="feedback"></small>');
 $('cancel').onclick=()=>{save('last',null);$('pop').close()};
 $('said').onclick=async()=>{const ok=await record('said',id);$('said').textContent=ok?'Reported ✓':'Retry report';$('said').disabled=!!ok};
 $('claim').onsubmit=async e=>{e.preventDefault();const fb=$('feedback');fb.textContent='Checking X…';try{
 await get('/api/event',{player,event:'claim',id,post:e.currentTarget.querySelector('input').value.trim()});fb.textContent='Verified! Follow the visits and remixes above.';save('last',null);
 }catch(err){fb.textContent=err.message+' · You can still report it above.'}};
}
$('twitter').onclick=()=>{
 if(!requireCard())return;
 const id=randomCode(6),url=replayURL(id),body=current.top+'\n'+current.bottom+'\n\nRoast your footprint. #bc'+id;
 const intent=new URL('https://twitter.com/intent/tweet');intent.search=new URLSearchParams({text:body,url});
 const win=window.open('about:blank','_blank');if(!win){toast('Allow pop-ups to open the X composer.');return}
 win.opener=null;win.location.href=intent.href;save('last',id);
 record('draft',id,{art:current.art,style:current.style});confirmShare(id);
};
async function init(){
 update();soundState();$('count').textContent=Object.keys(cards).length+'/'+ART.length;
 const loadTaste=()=>get('/api/taste').then(v=>{rows=v.rows}).catch(()=>{});
 const loaded=loadTaste();setInterval(()=>{if(!document.hidden)loadTaste()},90000);
 if(shared){
   $('shared').hidden=false;$('shared').textContent='Challenge accepted? Beat '+footprint(mix).total.toFixed(1)+' t with one slider. Your turn.';
   enable(false);await show(shared,++serial);
   const seen=()=>{if(!document.hidden){record('visit',from);document.removeEventListener('visibilitychange',seen)}};
   setTimeout(()=>{document.addEventListener('visibilitychange',seen);seen()},1200);
 }else await loaded;
}
init();
