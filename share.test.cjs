// node --test share.test.cjs. No real browser, network, clipboard, or downloads.
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
const uri = 'data:image/png;base64,'+png.toString('base64');
const card = {number:45, code:'0123456789abcdef0123', art:34, style:0,
  top:'I BOUGHT A PICKUP', bottom:'THAT TOFU WON’T HAUL ITSELF', mix:[0,12,0,2,7],
  life:{v:3,picks:['vegan','truck','twins','wedding','cult','saint','cool']}};
const source = ['game','life','common'].map(name=>readFileSync(join(__dirname,'site',name+'.js'),'utf8')).join('\n');
const script = new vm.Script(source+'\nconst now=$("now");current=fixture;');

function browser({native=false,cancel=false,denied=false,blocked=false}={}){
  const el={}, events=[], writes=[], downloads=[], shares=[], windows=[], storage=new Map();
  function node(attrs=''){
    return {hidden:/\bhidden\b/.test(attrs),disabled:/\bdisabled\b/.test(attrs),
      classList:{add(){},remove(){}}, showModal(){this.open=true},close(){this.open=false},
      set innerHTML(s){
        this.html=s;
        for(const [tag,id] of s.matchAll(/<[^>]*\bid=["']([^"']+)["'][^>]*>/g))el[id]=node(tag);
      },
      get innerHTML(){return this.html||''}};
  }
  for(const id of ['body','pop','exit','toast','sound','music','copy','download','twitter','now'])el[id]=node();
  el.now.toDataURL=type=>{assert.equal(type,'image/png');return uri};
  const document={addEventListener(){},getElementById:id=>el[id]||null,createElement(tag){
    assert.equal(tag,'a');
    return {click(){downloads.push({href:this.href,name:this.download})}};
  }};
  class ClipboardItem{
    constructor(data){this.data=data;this.types=Object.keys(data)}
    async getType(type){return this.data[type]}
    static supports(type){return type==='image/png'}
  }
  const navigator={clipboard:{async write(items){
    if(denied)throw new DOMException('No clipboard permission','NotAllowedError');
    writes.push(...items);
  }}};
  if(native){
    navigator.canShare=payload=>native==='text'?!payload.files:payload.files?.length===1&&payload.files[0].type==='image/png';
    navigator.share=async payload=>{
      shares.push(payload);
      if(cancel)throw new DOMException('Dismissed','AbortError');
    };
  }
  const open=href=>{
    if(blocked)return null;
    const w={location:{href},opener:{}};
    windows.push(w);
    return w;
  };
  const context={fixture:card,document,navigator,crypto:webcrypto,URL,URLSearchParams,AbortSignal,
    location:new URL('https://game.example/play'),Blob,File,atob,ClipboardItem,DOMException,open,
    isSecureContext:true,matchMedia:()=>({matches:false}),setTimeout(){},clearTimeout(){},
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},
    async fetch(path,options){
      assert.equal(path,'/api/event');
      events.push(JSON.parse(options.body));
      return {ok:true,json:async()=>({})};
    }};
  context.window=context;
  script.runInNewContext(context);
  async function click(id){
    assert.ok(el[id]&&!el[id].hidden&&!el[id].disabled,id+' must be visible and enabled');
    await el[id].onclick();
  }
  function idle(){
    assert.equal(windows.length,0);
    assert.deepEqual(events,[]);
    assert.equal(JSON.parse(storage.get('bc1:last')??'null'),null);
  }
  function checkDraft(text){
    assert.equal(events.length,1);
    const [{event,id,art,style}]=events;
    assert.equal(event,'draft');
    assert.equal(art,card.art);assert.equal(style,card.style);
    assert.match(id,/^[a-f0-9]{12}$/);
    assert.equal(JSON.parse(storage.get('bc1:last')),id);
    for(const part of [card.top,card.bottom,'#bc'+id,'https://game.example/s/'+id+'/'+card.code]){
      assert.ok(text.includes(part),'Missing '+part+' from '+text);
    }
  }
  async function openComposer(){
    await click('openX');
    assert.equal(windows.length,1);
    const intent=new URL(windows[0].location.href);
    assert.equal(intent.protocol,'https:');
    assert.match(intent.hostname,/^(?:www\.)?(?:twitter|x)\.com$/);
    assert.match(intent.pathname,/^\/intent\/(?:tweet|post)$/);
    checkDraft(['text','url'].map(k=>intent.searchParams.get(k)).join('\n'));
  }
  return {el,events,writes,downloads,shares,windows,click,idle,checkDraft,openComposer};
}

async function checkPng(blob){
  assert.equal(blob.type,'image/png');
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()),png);
}

test('opening Share on X and closing it hands off nothing',async()=>{
  const b=browser({native:true});
  await b.click('twitter');
  assert.ok(b.el.pop.open);
  assert.equal(b.el.memePreview.src,uri);
  await b.click('exit');
  assert.equal(b.el.pop.open,false);
  b.idle();
  assert.deepEqual([...b.shares,...b.downloads,...b.writes],[]);
});

test('native share sends the current render as a PNG file with the caption and replay URL in text',async()=>{
  const b=browser({native:true});
  await b.click('twitter');
  b.idle();
  await b.click('sendFile');
  assert.equal(b.shares.length,1);
  const [{files,text}]=b.shares;
  assert.equal(files.length,1);
  assert.ok(files[0] instanceof File);
  assert.match(files[0].name,/\.png$/);
  await checkPng(files[0]);
  b.checkDraft(text);
  assert.equal(b.windows.length,0);
});

test('dismissing native sharing never records a draft or starts another handoff',async()=>{
  const b=browser({native:true,cancel:true});
  await b.click('twitter');
  await b.click('sendFile');
  assert.equal(b.shares.length,1);
  b.idle();
  assert.deepEqual([...b.writes,...b.downloads],[]);
});

test('text-only native sharing offers the fallback instead of silently dropping the PNG',async()=>{
  const b=browser({native:'text'});
  await b.click('twitter');
  assert.ok(b.el.sendFile.hidden);
  assert.ok(!b.el.copyMeme.hidden&&!b.el.saveMeme.hidden);
  b.idle();
});

test('clipboard receives PNG bytes and the web composer waits for an explicit click',async()=>{
  const b=browser();
  await b.click('twitter');
  assert.ok(b.el.openX.hidden);
  await b.click('copyMeme');
  assert.equal(b.writes.length,1);
  await checkPng(await b.writes[0].getType('image/png'));
  b.idle();
  await b.openComposer();
});

test('if copying fails, saving the same PNG enables the web composer without opening it',async()=>{
  const b=browser({denied:true});
  await b.click('twitter');
  await b.click('copyMeme');
  assert.ok(b.el.openX.hidden);
  b.idle();
  await b.click('saveMeme');
  assert.equal(b.downloads.length,1);
  assert.equal(b.downloads[0].href,uri);
  assert.match(b.downloads[0].name,/\.png$/);
  b.idle();
  await b.openComposer();
});

test('a blocked web composer does not count as a handoff',async()=>{
  const b=browser({blocked:true});
  await b.click('twitter');
  await b.click('saveMeme');
  await b.click('openX');
  b.idle();
});
