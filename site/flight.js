// The same mix powers the 3D course and the printable result.
let scene,run,frame,lastFrame,mode='poster';
const air=$('flight'),stageGame=$('play'),pilot=$('pilot'),best=()=>read('best',0);
function modeSet(m){
  mode=m;stageGame.dataset.view=m;air.hidden=m==='poster';
  $('stage').hidden=m!=='poster';
  $('flightLabel').textContent=m==='run'?'Flying':m==='paused'?'Paused':'30 s · Best '+best();
  $('newFlight').textContent=m==='run'?'Pause':m==='paused'?'Resume':'Play 3D';
  $('newFlight').setAttribute('aria-label',$('newFlight').textContent);
}
function hideFlight(){
 if(mode==='poster')return;
 cancelAnimationFrame(frame);modeSet('poster');size();
}
const demo={
  distance:0,time:0,x:0,y:0,lane:0,objects:[
    {kind:'jet',x:-2.7,y:.6,z:-3.7},
    {kind:'burger',x:2.55,y:.28,z:-2.75},
    {kind:'ice',x:0,y:.2,z:-8.2},
    {kind:'ice',x:-2.4,y:0,z:-15},
    {kind:'car',x:2.4,y:0,z:-15},
    {kind:'ice',x:0,y:0,z:-24}
  ]
};
function refreshHUD(){
 $('hud').textContent='♥'.repeat(run.lives)+'   '+Math.ceil(30-run.time)+'s';
 $('points').textContent=run.score+' pts'+(run.combo>1?'  ×'+run.combo:'');
}
function animateFlight(ts){
 if(mode==='poster'||mode==='paused')return;
 frame=requestAnimationFrame(animateFlight);
 if(ts-lastFrame<(mode==='preview'?40:scene.gpu?10:32))return;
 const dt=Math.min(.05,(ts-lastFrame)/1000);lastFrame=ts;
 if(mode==='preview'){
   demo.time+=dt;demo.distance+=dt*3;demo.y=.11*Math.sin(demo.time*2);scene.render(demo,true);
   if(motion.matches)cancelAnimationFrame(frame);
   return;
 }
 run.update(dt);scene.render(run,false);
 for(const signal of run.events){
   const crash=signal==='crash',good=signal==='collect';
   if(good){tick(480+25*Math.min(run.combo,9));tick(820,.065)}
   if(crash){tick(84,0,.22);tick(72,.08,.17)}
   $('popScore').textContent=crash?'OUCH':good?'+'+(100+20*Math.min(5,run.combo-1)):'MISS';
   $('popScore').style.color=crash?'#ff6949':'#fff';
   if(!motion.matches){
     $('popScore').animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-36px)'}],{duration:650});
     if(crash)pilot.animate([{filter:'sepia(1) saturate(5)',transform:'translateX(7px)'},{transform:'translateX(-6px)'},{transform:'none'}],{duration:300});
   }
 }
 refreshHUD();
 if(run.done){
   save('best',Math.max(run.score,best()));
   const result={score:run.score,survived:run.lives>0};
   hideFlight();$('format').value=-1;roll(-1,0,false,false,-1,result);
   $('result').hidden=false;
   $('result').textContent=(result.survived?'You survived. ':'You crashed. ')+run.score+' points · Best '+best();
   $('fly').focus({preventScroll:true});
 }
}
function loopFlight(){
 cancelAnimationFrame(frame);lastFrame=performance.now()-44;frame=requestAnimationFrame(animateFlight);
}
function lobby(){
 if(!scene)scene=flightScene(pilot);
 current&&resetFace();modeSet('preview');$('result').hidden=true;loopFlight();
}
function pauseFlight(){
 if(mode==='run'){cancelAnimationFrame(frame);modeSet('paused')}
 else if(mode==='paused'){modeSet('run');loopFlight();air.focus({preventScroll:true})}
}
function launch(){
 if(mode==='paused'||mode==='run'){pauseFlight();return}
 changed();endDare();tick(240);tick(450,.11);
 if(!scene)scene=flightScene(pilot);
 run=new FlightRun(mix,crypto.getRandomValues(new Uint32Array(1))[0]);
 modeSet('run');refreshHUD();loopFlight();
 air.focus({preventScroll:true});air.scrollIntoView({block:'nearest'});
}
$('fly').onclick=()=>{lobby();launch()};
$('newFlight').onclick=launch;
$('instant').onclick=()=>{changed();roll(-1,0,false,true)};
air.onpointerdown=e=>{
 if(mode==='paused'){launch();return}
 if(mode==='preview')launch();
 const rect=air.getBoundingClientRect();
 run.lane=Math.min(1,Math.max(-1,Math.floor((e.clientX-rect.left)*3/rect.width)-1));
 air.focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{
 if(mode==='poster'||$('pop').open||e.target.matches('select,input,button,a'))return;
 if((e.code==='Space'||e.key==='Enter'||e.key==='Escape')&&!e.repeat){e.preventDefault();if(e.key==='Escape'&&mode!=='run')$('instant').click();else launch();return}
 const d={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1}[e.key];
 if(!d)return;
 e.preventDefault();if(e.repeat)return;
 if(mode==='preview')launch();
 if(mode==='run')run.steer(d);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')pauseFlight()});
new MutationObserver(()=>{if($('pop').open&&mode==='run')pauseFlight()}).observe($('pop'),{attributes:true,attributeFilter:['open']});
if(!shared&&!serial)lobby();else modeSet('poster');
