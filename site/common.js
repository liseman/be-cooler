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
// Start the soundtrack on a gesture, including the very first speaker tap.
// Keep the playhead across muting, OS interruptions and background tabs.
const music=$('music');
let started=false;
music.volume=.49;
function soundState(){
 const on=sound&&!music.paused;
 const label=on?'Mute music and effects':sound?'Start music':'Turn on music and effects';
 $('sound').innerHTML=sound&&!on?'<span aria-hidden="true">♫</span>':icon(on?'sound':'mute');
 $('sound').ariaLabel=label;$('sound').title=label;
}
function playMusic(){
 if(!sound||document.hidden||!music.paused)return;
 started=true;
 if(music.error)music.load();
 music.play().catch(err=>{
  if(err.name!=='AbortError'&&!document.hidden&&sound){
   soundState();
   toast('Music paused. Tap ♫ to retry.');
  }
 });
}
music.onplay=music.onpause=soundState;
function gesture(event){
 if(!event.repeat&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&
    !event.target.closest?.('#sound')&&!event.target.closest?.('a'))playMusic();
}
document.addEventListener('click',gesture,true);
document.addEventListener('keydown',gesture,true);
document.addEventListener('input',gesture,true);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)music.pause();else if(started)playMusic();
});
$('sound').onclick=()=>{
 sound=!sound||music.paused;
 save('sound',sound);
 if(sound){playMusic();tick()}else music.pause();
 soundState();
};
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
function savePNG(data,name){
 const link=document.createElement('a');
 link.href=data;link.download=name;link.click();tick(460);
}
function fileName(card){return 'be-cooler-'+(card.number||'meme')+'.png'}
$('download').onclick=()=>savePNG(now.toDataURL('image/png'),fileName(current));
function confirmShare(id,caption){
 openDialog('Did you post it?',(caption?'<p>If X dropped the caption, copy it below. Keep the tag so we can track your post.</p><button id="captionAgain" class="raised">Copy caption and link</button>':'<p>Keep the tag in your post so we can track it.</p>')+'<div><button id="said" class="raised yellow">Yes, I posted</button><button id="cancel" class="raised">Nope</button></div><p>Paste the public post link to verify it and see how many people played.</p><form id="claim"><input aria-label="X post link" type="url" required placeholder="https://x.com/you/status/…"><button class="raised dark">Verify post</button> <a href="/stats?id='+id+'">Track this link ↗</a></form><small id="feedback"></small>');
 if(caption)$('captionAgain').onclick=async()=>{
  try{await navigator.clipboard.writeText(caption);$('captionAgain').textContent='Copied ✓'}
  catch{const field=document.createElement('textarea');field.readOnly=true;field.value=caption;$('captionAgain').replaceWith(field);field.select()}
 };
 $('cancel').onclick=()=>{save('last',null);$('pop').close()};
 $('said').onclick=async()=>{const ok=await record('said',id);$('said').textContent=ok?'Reported ✓':'Retry report';$('said').disabled=!!ok};
 $('claim').onsubmit=async e=>{e.preventDefault();const fb=$('feedback');fb.textContent='Checking X…';try{
 await get('/api/event',{player,event:'claim',id,post:e.currentTarget.querySelector('input').value.trim()});fb.textContent='Verified! Follow the visits and remixes above.';save('last',null);
 }catch(err){fb.textContent=err.message+' · You can still report it above.'}};
}
// Freeze the rendered pixels and the tracking link together, even across rerolls.
function memeDraft(card){
 const id=randomCode(6),url=replayURL(id),data=now.toDataURL('image/png'),name=fileName(card);
 const binary=atob(data.split(',')[1]),bytes=new Uint8Array(binary.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
 const image=new Blob([bytes],{type:'image/png'});
 const outro=card.life?.v===3?'A dumpster, a reactor or '+creditLabel(creditCount(card.mix))+'?':
   card.life?'My year in '+lifeState(card.life).tons.toFixed(2)+' tons. What’s yours?':'Roast your footprint.';
 const body=card.top+'\n'+card.bottom+'\n\n'+outro+' #bc'+id;
 const text=body+'\n'+url;
 const intent=new URL('https://x.com/intent/post');
 intent.search=new URLSearchParams({text:body,url});
 let payload;
 try{
  const files=[new File([image],name,{type:image.type})];
  if(navigator.share&&navigator.canShare?.({files,text}))payload={files,text};
 }catch{}
 return {id,card,data,image,name,text,payload,intent};
}
$('twitter').onclick=()=>{
 if(!requireCard())return;
 const {id,card,data,image,name,text,payload,intent}=memeDraft(current);
 const copy=!!(navigator.clipboard?.write&&typeof ClipboardItem!=='undefined');
 const apple=/Mac|iPhone|iPad|iPod/i.test(navigator.platform||'');
 const touch=matchMedia('(pointer: coarse)').matches;
 const paste=touch?'Touch and hold in the post, then tap Paste.':'Press '+(apple?'⌘V':'Ctrl+V')+' in the post to attach the meme.';
 openDialog('Post the evidence',
   '<div id="sharePanel"><img id="memePreview" width="768" height="512" alt="">'+
   '<p id="shareStep" role="status"></p>'+
   '<button id="sendFile" class="raised dark" hidden>Share image and caption</button>'+
   '<button id="openX" class="raised dark" hidden>Open X draft ↗</button>'+
   '<button id="copyMeme" class="raised yellow" hidden>Copy meme image</button>'+
   '<button id="saveMeme" class="raised">Download PNG</button>'+
   '<small>You choose when to post. The link shares your choices.</small></div>');
 $('memePreview').src=data;$('memePreview').alt=card.top+' / '+card.bottom;
 const step=$('shareStep'),send=$('sendFile'),openX=$('openX'),copyBtn=$('copyMeme'),download=$('saveMeme');
 const stillOpen=()=>$('pop').open&&$('shareStep')===step;
 const useMenu=payload&&(touch||!copy);
 const help=useMenu?'Choose X in the share menu. Check the image and caption before posting.':
  copy?'Copy the image, then paste it into the X draft. Your caption and link will be filled in.':
       'Download the meme, then attach it with the photo button in X.';
 step.textContent=help;send.hidden=!payload;copyBtn.hidden=!copy;
 if(useMenu)copyBtn.className='raised';
 else if(payload){
  send.className='raised';send.textContent='Use device share menu';
  copyBtn.after?.(send);
 }
 function handedOff(native){
  save('last',id);record('draft',id,{art:card.art,style:card.style});
  if(stillOpen())confirmShare(id,native?text:null);
 }
 function ready(message){
  step.textContent=message;openX.hidden=false;send.hidden=true;
  copyBtn.className='raised';openX.focus?.();
 }
 send.onclick=async()=>{
  send.disabled=true;
  try{await navigator.share(payload);handedOff(true)}
  catch(e){
   if(e.name==='AbortError')step.textContent=help;
   else step.textContent=copy?'Sharing unavailable. Copy the image and paste it in X.':'Download the PNG and attach it in X.';
  }finally{send.disabled=false}
 };
 copyBtn.onclick=async()=>{
  copyBtn.disabled=true;
  try{
   await navigator.clipboard.write([new ClipboardItem({'image/png':image})]);
   if(stillOpen()){copyBtn.textContent='Copy image again';ready('Image copied. '+paste)}
  }catch{step.textContent='Couldn’t copy the image. Download the PNG and attach it in X.'}
  finally{copyBtn.disabled=false}
 };
 download.onclick=()=>{savePNG(data,name);ready('In X, use the photo button to attach '+name+'.')};
 openX.onclick=()=>{
  const win=window.open('about:blank','_blank');
  if(!win){step.textContent='Allow pop-ups for this game, then open the draft again.';return}
  win.opener=null;win.location.href=intent.href;handedOff(false);
 };
};
