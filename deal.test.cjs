// node --test deal.test.cjs (Node 22.13+). All assets, SQLite and AI are local.
const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { inflateSync } = require('node:zlib');
const crypto = require('node:crypto');

const origin = 'https://game.example';
const link = '123abc456def';
const base = { mix: [4,8,4,2,3], art: 3, style: 0, seed: 420 };
const read = file => readFileSync(path.join(__dirname,file));
const plain = value => JSON.parse(JSON.stringify(value));
const source = ['site/game.js','site/ink.js','png.js','edge.js']
  .map(file => read(file).toString()).join('\n').replace(/export default\s+/, 'const worker = ');
const script = new vm.Script(source+'\n;({worker,deal,lookup,validMix,footprint,draw,taste,roast,renderCard,ART,STYLE,LIMITS})');
function load() {
  return script.runInNewContext({Request,Response,Headers,URL,URLSearchParams,crypto,AbortSignal,
    TextEncoder,TextDecoder,clearTimeout,setTimeout,console});
}

function setup(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(()=>sqlite.close());
  const DB = {
    prepare(query) {
      const stmt = sqlite.prepare(query);
      return {
        params: [],
        bind(...params) { this.params=params; return this; },
        run() { return {meta:stmt.run(...this.params)}; },
        first() { return stmt.get(...this.params)||null; },
        execute() { return stmt.columns().length ? {results:stmt.all(...this.params)} : this.run(); }
      };
    },
    batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const rows=statements.map(stmt=>stmt.execute());
        sqlite.exec('COMMIT');
        return rows;
      } catch(err) { sqlite.exec('ROLLBACK'); throw err; }
    }
  };
  const env = {DB, ASSETS: {fetch(req) {
    const url = new URL(req.url);
    assert.equal(url.origin,origin);
    if(url.pathname==='/') return new Response('<html><head><!--SOCIAL--></head><body><!--DEAL--></body></html>');
    if(/^\/og\/(?:anton|[0-7])\.bin$/.test(url.pathname)) return new Response(read('site'+url.pathname));
    return new Response('',{status:404});
  }}};
  let game=load();
  const request = (path,init={}) => game.worker.fetch(new Request(origin+path,init),env,{});
  const post = async (v=base,expected=200,headers={}) => {
    const res=await request('/api/deal',{method:'POST',
      headers:{'Content-Type':'application/json',Origin:origin,...headers},
      body:typeof v==='string' ? v : JSON.stringify(v)});
    const json=await res.json();
    assert.equal(res.status,expected,JSON.stringify(json));
    assert.equal(res.headers.get('Cache-Control'),'no-store');
    return json;
  };
  const lookup = async code=>plain(await game.lookup(env,code));
  return {env,sqlite,request,post,lookup,reload(){game=load();}};
}

function close(a,b) { assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b); }
test('valid mixes include both endpoints and reject non-integers, wrong lengths and out-of-range values',()=>{
  const {validMix,LIMITS}=load();
  const zero=[0,0,0,0,0];
  assert.ok(validMix(zero) && validMix(base.mix) && validMix(LIMITS));
  for(const mix of [null,undefined,false,{},'0,0,0,0,0',[],zero.slice(1),[...zero,0]]) assert.equal(validMix(mix),false);
  for(let i=0;i<5;i++) for(const bad of [-1,LIMITS[i]+1,1.5,Infinity,NaN,'0',null,true]){
    const mix=zero.slice(); mix[i]=bad;
    assert.equal(validMix(mix),false);
  }
});

test('food, flight, driving and allocated child meals are annual estimates; credits never erase emissions',()=>{
  const {footprint}=load();
  for(const [d,kg] of [2.47,4.16,4.74,5.37,7.04,10.24].entries()) {
    const meal=kg*365/1000;
    close(footprint([0,0,d,0,0]).total,meal);
    for(const c of [0,1,50]) {
      const estimate=footprint([4,8,d,2,c]);
      const expected=[4*.604,8000*.0004,meal,.8*meal];
      expected.forEach((v,i)=>close(estimate.parts[i],v));
      close(estimate.total,expected.reduce((a,b)=>a+b,0));
    }
  }
});

test('draw respects eligibility, bias toward the adjusted slider, novelty and feedback with ongoing exploration',()=>{
  const {draw,taste}=load();
  const mix=[1,1,3,1,50]; // all eight pictures eligible
  const good={art:3,style:1,shows:300,drafts:300,verified:300,reported:300,visits:30,remixes:3};
  const quiet={...good,verified:0,reported:0,visits:0,remixes:0};
  assert.ok(taste([]).every(w=>w===1));
  assert.ok(taste([good])[3]>taste([{...quiet,reported:300}])[3]);
  assert.ok(taste([{...quiet,visits:30,remixes:3}])[3]>taste([quiet])[3]);
  assert.equal(taste([{...quiet,drafts:0,visits:10000}])[3],taste([quiet])[3]);
  function counts(rows=[],focus=-1,prior=-1) {
    const art=Array(8).fill(0),style=Array(5).fill(0);
    for(let seed=0;seed<2000;seed++) {
      const card=draw(mix,focus,seed,rows,prior);
      art[card.art]++; style[card.style]++;
    }
    assert.ok([...art,...style].every(n=>n>0));
    return {art,style};
  }
  const neutral=counts(), learned=counts([good]);
  assert.ok(learned.art[3]>neutral.art[3]*1.5 && learned.style[1]>neutral.style[1]*1.5);
  assert.ok(counts([],0).art[3]>neutral.art[3]*2);
  assert.ok(counts([],-1,7).art[7]<neutral.art[7]/2);
  for(let seed=0;seed<200;seed++) {
    const bare=draw([0,0,0,0,0],-1,seed,[]);
    assert.ok([0,5].includes(bare.art));
    assert.deepEqual(draw(mix,4,seed,[good]),draw(mix,4,seed,[good]));
  }
});

test('all 40 roast combinations produce two printable, fully expanded captions, including fallback attempts',()=>{
  const {ART,STYLE,roast}=load();
  assert.equal(ART.length*STYLE.length,40);
  const pairs=new Set();
  for(const mix of [[0,0,0,0,0],[1,1,1,1,1],[2,1,2,3,8],[20,30,5,8,50]]) {
    for(let art=0;art<ART.length;art++) for(let style=0;style<STYLE.length;style++) {
      const lines=new Set();
      for(let seed=0;seed<30;seed++) for(let i=0;i<14;i++) {
        const {top,bottom}=roast({mix,seed,art,style},i);
        for(const line of [top,bottom]){
          assert.equal(typeof line,'string');
          assert.match(line,/^[ -~]{2,45}$/);
          assert.equal(line.trim(),line);
          assert.doesNotMatch(line,/[{}|]|\b(?:undefined|NaN|null)\b/i);
        }
        assert.notEqual(top,bottom);
        pairs.add(top+'|'+bottom);
        lines.add(top+'|'+bottom);
      }
      assert.ok(lines.size>1,'Every combination has fallback alternatives');
    }
  }
  assert.ok(pairs.size>1000);
});

test('invalid deals fail before AI or storage and missing storage returns a service error',async t=>{
  const {env,post,request}=setup(t);
  let calls=0;
  env.AI={run(){calls++;}};
  assert.equal((await request('/api/deal')).status,400);
  await post(base,400,{'Content-Type':'text/plain'});
  await post(base,400,{Origin:'https://other.example'});
  await post(base,413,{'Content-Length':'1001'});
  for(const v of ['{',null,{},[],{...base,mix:[1,0,-1,1,1]},{...base,mix:[0,0,0,0,51]}]) await post(v,400);
  for(const [key,limit] of [['art',7],['style',4],['seed',4294967295]]) {
    for(const v of [-1,limit+1,'2',false,null,0.5]) await post({...base,invent:true,[key]:v},400);
  }
  assert.equal(calls,0);
  await post({...base,seed:0});
  await post({...base,seed:4294967295});
  env.DB=undefined;
  await post(base,503);
});

test('repeated identical concurrent deals retain distinct captions, codes, numbers and persistent lookups',async t=>{
  const {post,lookup,reload,sqlite}=setup(t);
  assert.equal(await lookup('0'.repeat(20)),null);
  const cards=await Promise.all(Array.from({length:32},()=>post({...base,top:'IGNORE',bottom:'IGNORE',number:1,code:'FORGED'})));
  const n=cards.length;
  for(const key of ['number','code']) assert.equal(new Set(cards.map(c=>c[key])).size,n);
  const canonical=cards.map(c=>(c.top+'|'+c.bottom).replace(/[^A-Z0-9|]/g,''));
  assert.equal(new Set(canonical).size,n);
  assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM memes').get().n,n);
  reload();
  for(const c of cards) {
    assert.match(c.code,/^[0-9a-f]{20}$/);
    assert.notEqual(c.top,'IGNORE');
    assert.notEqual(c.bottom,'IGNORE');
    assert.deepEqual(await lookup(c.code),c);
  }
});

test('mocked AI accepts both output forms, strips extra form data and falls back on bad results, duplicates, outage or quota',async t=>{
  const {env,post,sqlite}=setup(t);
  const v={...base,invent:true,comment:'PRIVATE TEST MARKER'};
  assert.ok(!(await post(v)).ai);
  const calls=[];
  let output={response:'I’m going green | My private jet is painted lime'};
  env.AI={async run(model,params) {
    calls.push({model,params});
    if(output instanceof Error) throw output;
    return output;
  }};
  const result=await post(v);
  assert.equal(result.ai,true);
  assert.equal(result.top,"I'M GOING GREEN");
  assert.equal(result.bottom,'MY PRIVATE JET IS PAINTED LIME');
  assert.doesNotMatch(JSON.stringify([calls,result]),/PRIVATE TEST MARKER/);
  assert.match(JSON.stringify(calls[0]),/8000 gas miles/);
  assert.ok(!(await post(v)).ai,'Do not store duplicate generated text');
  output={choices:[{message:{content:'I recycled the map\nThen flew around it'}}]};
  assert.equal((await post(v)).bottom,'THEN FLEW AROUND IT');
  for(output of [new Error('offline'),{}, {response:'ONLY ONE LINE'}, {response:'ONE|TWO|THREE'},
      {response:'REPEAT|REPEAT'},{response:'<b>TEST</b>|OTHER LINE'},{response:'LONG LINE|'+ 'A'.repeat(80)}]) {
    const fallback=await post(v);
    assert.ok(!fallback.ai && fallback.top && fallback.bottom);
  }
  sqlite.exec('UPDATE inference SET n=450');
  const count=calls.length;
  assert.ok(!(await post(v)).ai);
  assert.equal(calls.length,count);
});

test('shared HTML has a replayable card, escaped metadata, the permanent PNG link, and a usable missing-card path',async t=>{
  const {env,post,request}=setup(t);
  env.AI={async run(){return {response:'PLANES & TRAINS|I SPENT $4 ON MY ALIBI'};}};
  const card=await post({...base,invent:true});
  const path='/s/'+link+'/'+card.code;
  const page=await request(path+'?unrelated=value');
  assert.equal(page.status,200);
  assert.match(page.headers.get('Content-Type'),/^text\/html/);
  const html=await page.text();
  assert.ok(html.includes('PLANES &amp; TRAINS / I SPENT $4 ON MY ALIBI'));
  assert.ok(html.includes('property="og:url" content="'+origin+path+'"'));
  for(const label of ['og:image','twitter:image']) assert.ok(html.includes(label+'" content="'+origin+'/card/'+card.code+'.png"'));
  assert.doesNotMatch(html,/<!--SOCIAL-->|<!--DEAL-->/);
  const data=html.match(/<script id="dealt" type="application\/json">(.+?)<\/script>/);
  assert.deepEqual(JSON.parse(data[1]),card);
  assert.equal((await request(path+'/')).status,200);
  const home=await (await request('/')).text();
  assert.ok(home.includes('/poster.png') && home.includes('>null</script>'));
  for(const missing of ['/s/'+link+'/'+'0'.repeat(20),'/card/'+'a'.repeat(20)+'.png']) {
    assert.equal((await request(missing)).status,404);
  }
});

test('a card PNG is repeatable across restarts and its illustration varies even when two players make identical choices',async t=>{
  const {post,request,reload}=setup(t);
  const [first,second]=await Promise.all([post(),post()]);
  const png=async card=>{
    const res=await request('/card/'+card.code+'.png');
    assert.equal(res.status,200);
    assert.equal(res.headers.get('Content-Type'),'image/png');
    const bytes=Buffer.from(await res.arrayBuffer());
    assert.equal(bytes.readBigUInt64BE(),0x89504e470d0a1a0an);
    assert.equal(bytes.readUInt32BE(16),1024);
    assert.equal(bytes.readUInt32BE(20),512);
    return bytes;
  };
  const picture=await png(first);
  reload();
  assert.deepEqual(await png(first),picture);
  const inside=bytes=>{
    const blocks=[];
    for(let i=8;i<bytes.length;){
      const len=bytes.readUInt32BE(i);
      if(bytes.toString('ascii',i+4,i+8)==='IDAT') blocks.push(bytes.subarray(i+8,i+8+len));
      i+=12+len;
    }
    const rows=inflateSync(Buffer.concat(blocks));
    assert.equal(rows.length,1025*512);
    return rows.subarray(88*1025,424*1025);
  };
  assert.equal(inside(picture).equals(inside(await png(second))),false);
});
