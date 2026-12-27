const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('site/common.js','utf8');
function setup(pref=true){
 const el={sound:{},exit:{},pop:{},twitter:{},copy:{},download:{}}, listeners={},stored={};
 let plays=0;
 el.music={paused:true,currentTime:0,play(){plays++;this.paused=false;this.onplay();return Promise.resolve()},pause(){this.paused=true;this.onpause()}};
 const document={hidden:false,getElementById:key=>el[key],addEventListener(k,fn){listeners[k]=fn}};
 const context={document,icon:s=>s,crypto:globalThis.crypto,matchMedia:()=>({matches:false}),
 localStorage:{getItem:k=>k==='bc1:sound'?JSON.stringify(pref):null,setItem(k,v){stored[k]=JSON.parse(v)}}};
 vm.runInNewContext(source+'\nsoundState()',context);
 function gesture(type,button=false){listeners[type]({target:{closest:selector=>button&&selector==='#sound'}})}
 function press(){gesture('click',true);el.sound.onclick()}
 function hide(value){document.hidden=value;listeners.visibilitychange()}
 return {el,press,hide,gesture,stored,plays:()=>plays};
}
test('both screens load the same local looping MP3',()=>{
 for(const f of ['index','play']){
  const html=fs.readFileSync('site/'+f+'.html','utf8');
  assert.match(html,/<audio id="music" src="cooler.mp3" loop preload="none" hidden>/);
 }
 const song=fs.readFileSync('site/cooler.mp3');assert.ok(song.length>100000);
 assert.equal(song[0],255);assert.equal(song[1]&224,224);
});
test('speaker starts music on first tap and remembers mute through ordinary input',()=>{
 const b=setup();assert.equal(b.plays(),0);b.press();assert.equal(b.plays(),1);
 assert.equal(b.el.music.paused,false);b.press();assert.equal(b.stored['bc1:sound'],false);
 b.gesture('click');b.gesture('input');b.hide(true);b.hide(false);assert.equal(b.plays(),1);
 const c=setup(false);c.gesture('keydown');assert.equal(c.plays(),0);c.press();assert.equal(c.plays(),1);
 assert.equal(c.stored['bc1:sound'],true);
});
test('gestures start only once and the playhead survives a background pause',()=>{
 for(const type of ['click','keydown','input']){
  const b=setup();b.hide(true);b.hide(false);assert.equal(b.plays(),0);
  b.gesture(type);b.gesture('click');assert.equal(b.plays(),1);
  b.el.music.currentTime=22;b.hide(true);assert.ok(b.el.music.paused);
  b.hide(false);assert.equal(b.plays(),2);assert.equal(b.el.music.currentTime,22);
 }
});
