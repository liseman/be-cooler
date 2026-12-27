const bcCardsReady=new WeakSet();
const bcJSON=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
async function ensureDeck(db){
  if(bcCardsReady.has(db))return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS memes (number INTEGER PRIMARY KEY AUTOINCREMENT,code TEXT UNIQUE,caption TEXT UNIQUE NOT NULL,card TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS inference (day TEXT PRIMARY KEY,n INTEGER NOT NULL)')
  ]);
  bcCardsReady.add(db);
}
async function invent(env,config){
  if(!env.AI)return;
  const {mix:[f,m,d,k,c],art,style}=config;
  // The model only sees enumerated choices. No form text or identifiers.
  const ticket=await env.DB.prepare("INSERT INTO inference VALUES(date('now'),1) ON CONFLICT(day) DO UPDATE SET n=n+1 WHERE n<450 RETURNING n").first();
  if(!ticket)return;
  const prompt="Write one two-line meme in English. Roast my own climate hypocrisy. Setup in line 1, an unexpected specific punchline in line 2. No labels or explanation. Return only SETUP|PUNCHLINE, max 32 characters per line. No invented figures, slurs, hashtags or links. Be blunt and funny, not preachy. Style: "+STYLE[style]+". Image: "+ART[art]+". Use one fact from my year: "+f+" round trip flights, "+Math.round(m*1000)+" gas miles, "+DIET[d]+" diet, "+k+" kids, $"+c+" on cooling balloons.";
  const out=await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast',{messages:[{role:'user',content:prompt}],max_tokens:64,temperature:.74});
  let r=out.response||out.choices?.[0]?.message?.content||'';
  if(typeof r!=='string')return;
  r=r.replace(/^(?:TOP|BOTTOM)(?: TEXT| LINE)?:\s*/gim,'').replace(/[.]{3}|…/g,'..').replace(/[:;]/g,',').trim();
  let lines=String(r).toUpperCase().replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/[“”"*]/g,'').trim().split(/\s*\|\s*|\n+/).map(s=>s.trim());
  if(lines.length!==2||lines.some(s=>!/^[A-Z0-9 ',.!?$%&+()-]{4,39}$/.test(s))||lines[0]===lines[1])return;
  if((lines.join(' ').match(/\$[\d,.]+/g)||[]).some(value=>Number(value.slice(1).replaceAll(',',''))!==c))return;
  if(/\b(THOUSANDS|MILLIONS|PUNCHLINE|SETUP|AS AN AI)\b/.test(lines.join(' ')))return;
  return {...config,top:lines[0],bottom:lines[1],ai:true};
}
async function deal(req,env){
  if(req.method!=='POST'||!/^application\/json\b/i.test(req.headers.get('Content-Type')||'')||(req.headers.get('Origin')&&req.headers.get('Origin')!==new URL(req.url).origin))return bcJSON({error:'Invalid request'},400);
  if(+req.headers.get('Content-Length')>1000)return bcJSON({},413);
  const raw=await req.text();if(raw.length>1000)return bcJSON({},413);let v;try{v=JSON.parse(raw)}catch{return bcJSON({},400)}
  if(!v||!validMix(v.mix)||!Number.isInteger(v.art)||!ART[v.art]||!Number.isInteger(v.style)||!STYLE[v.style]||!Number.isInteger(v.seed)||v.seed<0||v.seed>4294967295)return bcJSON({error:'Invalid roll'},400);
  const {mix,seed,style,art}=v, config={mix,seed,style,art};
  if(v.life!==undefined){
    if(!validLife(v.life))return bcJSON({error:'Invalid story'},400);
    const {seed,picks,slots}=v.life;
    const canonical=v.life.v===2||v.life.v===3?{v:v.life.v,picks}:{seed,picks,slots}, state=lifeState(canonical);
    if(state.mix.some((n,i)=>n!==mix[i]))return bcJSON({error:'Choices and footprint disagree'},400);
    config.life=canonical;
  }
  const db=env.DB;
  await ensureDeck(db);
  let ai=null, timer;
  if(v.invent===true&&!config.life&&!v.lock&&style<5){
    try{ai=await Promise.race([invent(env,config),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),5500)})])}
    catch{ai=null}finally{clearTimeout(timer)}
  }
  const code=crypto.randomUUID().replaceAll('-','').slice(0,20);
  const skip=new Set();
  for(let i=0;i<14;i++){
    const r=(i===0&&ai)||roast({...config,style:v.lock||config.life||style>=5||i<3?style:(style+i)%5},i);
    if(i===13)r.bottom=r.bottom.slice(0,34).trim()+' #'+code.slice(0,9).toUpperCase();
    const key=(r.top+'|'+r.bottom).replace(/[^A-Z0-9|]/g,'');
    if(skip.has(key))continue;
    skip.add(key);
    const saved=await db.prepare("INSERT OR IGNORE INTO memes (code,caption,card) VALUES(?,?,?) RETURNING number").bind(code,key,JSON.stringify(r)).first();
    if(saved)return bcJSON({...r,number:saved.number,code});
  }
  return bcJSON({error:'Please roll again'},409);
}
async function lookup(env,code){
  if(!env.DB)return null;
  await ensureDeck(env.DB);
  const row=await env.DB.prepare('SELECT number,card FROM memes WHERE code=?').bind(code).first();
  return row?{...JSON.parse(row.card),number:row.number,code}:null;
}
function escapeMeta(s){return s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
async function serve(request,env,ctx){
  const url=new URL(request.url),path=url.pathname;
  if(path==='/api/deal')return deal(request,env);
  if(path.startsWith('/api/'))return metrics(request,env,ctx);
  const shot=path.match(/^\/card\/([0-9a-f]{20})\.png$/);
  const share=path.match(/^\/s\/([0-9a-f]{12})\/([0-9a-f]{20})\/?$/);
  if(!shot&&!share&&path!=='/'&&path!=='/mix'&&path!=='/play')return env.ASSETS.fetch(request);
  const card=shot||share?await lookup(env,shot?shot[1]:share[2]):null;
  if((shot||share)&&!card)return new Response('This roast is missing. <a href="/">Make another</a>',{status:404,headers:{'Content-Type':'text/html;charset=utf-8'}});
  if(shot)return socialPNG(env,url.origin,card);
  const story=card?!!card.life:path!=='/mix';
  const page=await env.ASSETS.fetch(new Request(url.origin+(story?'/play':'/')));
  const title=escapeMeta(card?card.top+' / '+card.bottom:(story?'Be Cooler — Seven choices. One roast.':'Be Cooler — Your carbon footprint, roasted'));
  const pic=url.origin+(card?'/card/'+card.code+'.png':'/poster.png');
  const meta='<base href="/"><meta property="og:title" content="'+title+'"><meta property="og:image" content="'+pic+'"><meta property="og:image:width" content="1024"><meta property="og:image:height" content="512"><meta name="twitter:image" content="'+pic+'"><meta name="twitter:title" content="'+title+'"><meta name="twitter:image:alt" content="'+title+'"><meta property="og:url" content="'+escapeMeta(url.origin+path)+'">';
  const html=(await page.text()).replace('<!--SOCIAL-->',()=>meta).replace('<!--DEAL-->',()=>'<script id="dealt" type="application/json">'+JSON.stringify(card).replace(/</g,'\\u003c')+'</script>');
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
}
export default {async fetch(req,env,ctx){try{return await serve(req,env,ctx)}catch{return bcJSON({error:'Service unavailable'},503)}}};
