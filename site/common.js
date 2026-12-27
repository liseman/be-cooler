'use strict';
const $=id=>document.getElementById(id);
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem('bc1:'+k))??def}catch{return def}};
const save=(k,v)=>{try{localStorage.setItem('bc1:'+k,JSON.stringify(v))}catch{}};
const randomCode=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const player=read('id',randomCode(8)); save('id',player);
const shared=JSON.parse($('dealt')?.textContent||'null'), from=shared?location.pathname.split('/')[2]:null;
const cards=read('cards',{}), motion=matchMedia('(prefers-reduced-motion: reduce)');

let current,toastTimer,sound=read('sound',true),audio,rows=[];
const get=async (url,data,timeout=8000)=>{
 if(location.protocol==='file:')throw Error('Local preview');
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

async function print(c){
 const {indices,palette}=await renderCard(null,location.origin,c),image=new ImageData(768,512);
 const colors=new Uint32Array(256),px=new Uint32Array(image.data.buffer);
 for(let i=0;i<256;i++)colors[i]=palette[i*3]|palette[i*3+1]<<8|palette[i*3+2]<<16|0xff000000;
 for(let y=0,k=0;y<512;y++){let x=y*1024+128;for(let j=0;j<768;j++)px[k++]=colors[indices[x++]]}
 return image;
}

function requireCard(){if(current?.code)return true;toast('This print is offline. Download it or roll again.');return false}
const replayURL=id=>location.origin+'/s/'+id+'/'+current.code;
$('copy').onclick=async()=>{
 if(!requireCard())return;
 const id=randomCode(6),url=replayURL(id);
 record('copy',id,{art:current.art,style:current.style});
 try{await navigator.clipboard.writeText(url);toast('Link copied · includes your choices')}catch{openDialog('Copy this link','<input readonly id="rawLink">');$('rawLink').value=url;$('rawLink').select()}
};
$('download').onclick=()=>{
 const a=document.createElement('a');a.href=now.toDataURL('image/png');a.download='be-cooler-'+(current.number||'meme')+'.png';a.click();tick(460)
};
function confirmShare(id){
 openDialog('Did you post it?','<p>X decides whether to show the image preview. Your link opens the meme and your choices.</p><button id="said" class="raised yellow">Yes, I posted</button><button id="cancel" class="raised">Nope</button><p>Paste the public post link to verify the share and see how many people played it. Leave the tag in your post.</p><form id="claim"><input aria-label="X post link" type="url" required placeholder="https://x.com/you/status/…"><button class="raised dark">Verify post</button> <a href="/stats?id='+id+'">Track this link ↗</a></form><small id="feedback"></small>');
 $('cancel').onclick=()=>{save('last',null);$('pop').close()};
 $('said').onclick=async()=>{const ok=await record('said',id);$('said').textContent=ok?'Reported ✓':'Retry report';$('said').disabled=!!ok};
 $('claim').onsubmit=async e=>{e.preventDefault();const fb=$('feedback');fb.textContent='Checking X…';try{
 await get('/api/event',{player,event:'claim',id,post:e.currentTarget.querySelector('input').value.trim()});fb.textContent='Verified! Follow the visits and remixes above.';save('last',null);
 }catch(err){fb.textContent=err.message+' · You can still report it above.'}};
}
$('twitter').onclick=()=>{
 if(!requireCard())return;
 const outro=current.life?.v===3?
   'A dumpster, a reactor or '+creditLabel(creditCount(current.mix))+'?':
   current.life?'My year in '+lifeState(current.life).tons.toFixed(2)+' tons. What’s yours?':'Roast your footprint.';
 const id=randomCode(6),url=replayURL(id),body=current.top+'\n'+current.bottom+'\n\n'+outro+' #bc'+id;
 const intent=new URL('https://twitter.com/intent/tweet');intent.search=new URLSearchParams({text:body,url});
 const win=window.open('about:blank','_blank');if(!win){toast('Allow pop-ups to open the X composer.');return}
 win.opener=null;win.location.href=intent.href;save('last',id);
 record('draft',id,{art:current.art,style:current.style});confirmShare(id);
};
