// Standalone arcade course. A score links back to the same deal and share system.
const el=id=>document.getElementById(id);
const view=el('play'),air=el('flight'),scene=flightScene(el('pilot')),start=el('start');
const tracks=[[26,2,1,0,3],[1,3,5,5,0],[0,42,2,1,6]];
const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
function read(key,init){try{return JSON.parse(localStorage.getItem('bc1:'+key))??init}catch{return init}}
function save(key,value){try{localStorage.setItem('bc1:'+key,JSON.stringify(value))}catch{}}
const player=read('id',random(8));save('id',player);
const post=async(path,params)=>{const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params),signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error('Offline');return r.json()};
const trackEvent=(event,extra={})=>post('event',{event,player,...extra}).catch(()=>{});
let track=0,mode='preview',run,last=0,frame,epoch=0,mute=!read('sound',true),audio,rows=[];
const demo={distance:0,time:0,x:0,y:0,lane:0,objects:[{kind:'jet',x:-2.7,y:.6,z:-3.7},{kind:'burger',x:2.55,y:.28,z:-2.75},{kind:'ice',x:0,y:.2,z:-8.2},{kind:'ice',x:-2.4,y:0,z:-15},{kind:'car',x:2.4,y:0,z:-15}]};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function sound(){el('sound').innerHTML=icon(mute?'mute':'sound');el('sound').ariaLabel=mute?'Enable sound':'Mute game'}
function tone(f,h=.1){
 if(mute)return;
 try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.65,t+h);v.gain.setValueAtTime(.16,t);v.gain.exponentialRampToValueAtTime(.0001,t+h);o.connect(v).connect(audio.destination);o.start();o.stop(t+h)}catch{}
}
el('sound').onclick=()=>{mute=!mute;save('sound',!mute);sound();tone(300)};
function title(){el('best').textContent='Best '+read('best',0)+' pts'}
function setMode(m){
 mode=m;view.dataset.view=m;air.hidden=m==='poster';el('finish').hidden=m!=='poster';
 start.textContent={preview:'▶ Start flight',run:'Pause',paused:'▶ Resume',poster:'↻ Fly again'}[m];
 if(m==='preview')el('timer').textContent='Survive 30 seconds. Three hits and you’re toast.';
 if(m==='run')el('timer').textContent='Chain blue crystals for bonus points.';
 if(m==='paused')el('timer').textContent='Press Space to resume.';
}
function loop(){cancelAnimationFrame(frame);last=performance.now()-50;frame=requestAnimationFrame(step)}
function step(t){
 if(mode!=='preview'&&mode!=='run')return;
 frame=requestAnimationFrame(step);
 if(t-last<(mode==='preview'?40:scene.gpu?12:32))return;
 const dt=Math.min(.05,(t-last)/1000);last=t;
 if(mode==='preview'){
   demo.time+=dt;demo.y=.095*Math.sin(demo.time*2);demo.distance+=dt*3;scene.render(demo,true);
   if(motion.matches)cancelAnimationFrame(frame);return;
 }
 run.update(dt);scene.render(run,false);
 el('hud').textContent='♥'.repeat(run.lives)+'   '+Math.ceil(30-run.time)+'s';
 el('points').textContent=run.score+' pts'+(run.combo>1?'  ×'+run.combo:'');
 for(const s of run.events){
   const hit=s==='crash',bonus=s==='collect';
   if(hit)tone(60,.3);else if(bonus)tone(540+Math.min(8,run.combo)*30);
   el('popScore').textContent=hit?'OUCH':bonus?'+'+(100+20*Math.min(5,run.combo-1)):'MISS';
   el('popScore').style.color=hit?'#ff623a':'white';
   if(!motion.matches)el('popScore').animate([{opacity:1},{opacity:0,transform:'translateY(-36px)'}],{duration:650});
 }
 if(run.done){cancelAnimationFrame(frame);finish(++epoch)}
}
function toggle(){
 if(mode==='poster'){epoch++;setMode('preview');loop();return}
 if(mode==='run'){setMode('paused');cancelAnimationFrame(frame);return}
 if(mode==='preview'){
   run=new FlightRun(tracks[track],crypto.getRandomValues(new Uint32Array(1))[0]);trackEvent('play');tone(320);
   fetch('/api/taste').then(r=>r.json()).then(v=>rows=v.rows).catch(()=>{});
 }
 setMode('run');air.focus({preventScroll:true});loop();
}
async function finish(token){
 setMode('poster');save('best',Math.max(run.score,read('best',0)));title();
 const flight={score:run.score,survived:run.lives>0};
 el('verdict').textContent=(flight.survived?'You survived. ':'You crashed. ')+run.score+' points';
 const mix=tracks[track],card=draw(mix,[0,2,1][track],crypto.getRandomValues(new Uint32Array(1))[0],rows);
 Object.assign(card,{flight,style:0,lock:true});
 const cv=el('print'),ctx=cv.getContext('2d');
 ctx.clearRect(0,0,768,512);el('replay').hidden=true;
 try{
   const print=await post('deal',card).catch(()=>roast(card));
   if(epoch!==token)return;
   const {indices,palette}=await renderCard(null,location.origin,print);
   if(epoch!==token)return;
   const pixels=ctx.createImageData(768,512);
   for(let y=0,i=0;y<512;y++)for(let x=128;x<896;x++){
     const p=indices[1024*y+x]*3;
     pixels.data[i++]=palette[p];pixels.data[i++]=palette[p+1];pixels.data[i++]=palette[p+2];pixels.data[i++]=255;
   }
   ctx.putImageData(pixels,0,0);cv.ariaLabel=print.top+' / '+print.bottom;
   if(print.code){
     trackEvent('show',{art:print.art,style:print.style});
     el('replay').href='/s/'+random(6)+'/'+print.code;el('replay').hidden=false;
   }
 }catch{if(epoch===token)el('verdict').textContent+=' · Print unavailable'}
}
document.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>{
 track=+b.dataset.track;tone(270+track*80);
 document.querySelectorAll('[data-track]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
 [demo.objects[0].kind,demo.objects[1].kind,demo.objects[4].kind]=[['jet','burger','car'],['burger','car','jet'],['car','jet','burger']][track];loop();
});
air.onpointerdown=e=>{
 if(mode!=='run')toggle();
 const r=air.getBoundingClientRect();
 run.lane=Math.min(1,Math.max(-1,Math.floor((e.clientX-r.left)*3/r.width)-1));
};
start.onclick=toggle;
document.addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.code==='Space'||(e.key==='Enter'&&!e.target.matches('button,a'))){e.preventDefault();toggle();return}
 if(e.key==='Escape'&&mode==='run'){toggle();return}
 const n={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1}[e.key];
 if(!n)return;
 e.preventDefault();if(mode==='preview')toggle();if(mode==='run')run.steer(n);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')toggle()});
sound();title();setMode('preview');loop();
