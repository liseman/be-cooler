// Shared rules used by the browser, the edge renderer and the tests.
const LIMITS = [20,30,5,8,50], START = [4,8,4,2,3];
const DIET = ['Vegan','Vegetarian','Fish, no meat','Light meat','Regular meat','Heavy meat'];
const ART = ['Poolside apocalypse','Grill sergeant','Gas guzzler','Private jet','Planet daycare','Eco messiah','Weather control','Ice age'];
const STYLE = ['blatant hypocrisy','fake environmental virtue','corporate PR spin','dark deadpan','obnoxious brag'];
function validMix(m){return Array.isArray(m)&&m.length===5&&m.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=LIMITS[i])}
function footprint([f,m,d,k]){
  const food=.365*[2.47,4.16,4.74,5.37,7.04,10.24][d];
  const parts=[f*.604,m*.4,food,k*.4*food];
  return {parts,total:parts.reduce((x,y)=>x+y,0)};
}
function rng(seed){return ()=>{seed=(seed+0x6D2B79F5)|0;let n=Math.imul(seed^seed>>>15,1|seed);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296}}
// Smooth small samples, reward public posts and subsequent play separately.
// Each style learns across illustrations; each illustration learns across styles.
function taste(rows){
  const classes=Array.from({length:13},()=>({n:0,w:0}));
  for(const r of rows||[]){
    const votes=4*r.verified+.25*Math.max(0,r.reported-r.verified)+Math.min(3*r.drafts,.45*r.visits+.8*r.remixes);
    for(const idx of [r.art,8+r.style]){classes[idx].n+=r.shows;classes[idx].w+=votes}
  }
  return classes.map(({n,w})=>Math.min(4,Math.max(.32,(3+w)/(20+Math.max(n,w/7))/.15)));
}
function draw(mix,focus,seed,rows,prior=-1){
  const [f,m,d,k,c]=mix, t=footprint(mix).total,rand=rng(seed),weights=taste(rows);
  const chance=[1+f*.2,d>=3?(d-2)*1.3:0,m?1+m/6:0,f?1+f/4:0,k?1+k/2:0,(d<=2||t<6)?3:0,c?1+Math.min(c,15)/4:0,c>=t?5:0];
  const boost=[[3,0],[2],[1,5],[4],[6,7]][focus]||[];
  function choose(base,offset){
    const explore=rand()<.22;
    const p=base.map((w,i)=>w*(explore?1:weights[offset+i]));
    let v=rand()*p.reduce((a,b)=>a+b,0);return Math.max(0,p.findIndex(w=>(v-=w)<0));
  }
  const art=choose(chance.map((w,i)=>w*(boost.includes(i)?11:1)*(i===prior?.06:1)),0);
  return {mix,art,style:choose([1,1,1,1,1],8),seed};
}
// Each row is set-up | punchline. Curly alternatives provide a second layer of variation.
function roast(card,attempt=0){
  const {seed,art,style,mix}=card,[f,m,d,k,c]=mix;
  const random=rng(seed+Math.imul(attempt,90149)),pick=a=>a[Math.floor(random()*a.length)];
  const flights=f+' ROUND TRIP'+(f===1?'':'S'),kids=k+(k===1?' KID':' KIDS'),mi=m+',000 MILES',cred=c+' COOLING CREDIT'+(c===1?'':'S');
  const tons=footprint(mix).total.toFixed(1);
  const rows=[
    [f?"{I GAVE UP STRAWS|I QUIT PLASTIC STRAWS|I SWITCHED TO PAPER STRAWS|I BANNED PLASTIC FORKS|I BOUGHT A METAL STRAW|I BROUGHT MY OWN STRAW|I RECYCLED ONE BOTTLE}|AND FLEW TO {BALI|FIJI|MAUI|CANCUN|TAHITI|HAWAII|PHUKET|CABO|IBIZA|ARUBA|TULUM|GOA|KEY WEST|BARBADOS} TO THANK THE TURTLES":"I QUIT FLYING|THE OCEAN'S COMING TO ME",
     "I'M SAVING THE {REEFS|RAINFOREST|WHALES|POLAR BEARS}|AS MY {LOCK SCREEN|DESKTOP WALLPAPER|ZOOM BACKGROUND}",
     "THE PLANET'S ON FIRE|{GREAT LIGHTING THOUGH|WE CALL IT A SOFT LAUNCH|BUT LOOK AT THAT ENGAGEMENT}",
     "MY RETIREMENT PLAN|{INLAND BEACHFRONT|OCEAN VIEWS IN NEVADA|SCUBA DIVING IN MIAMI}",
     "I GOT A "+tons+" TON FOOTPRINT|{AND A PAPER STRAW|BUT MY TOTE IS ORGANIC|AND A REUSABLE ALIBI}"],
    ["I DON'T EAT {BEEF|MEAT} ON MONDAYS|{I DOUBLE UP ON TUESDAYS|I MEAL PREP AT 11:59}",
     "I EAT LOCAL|{THE COW LIVED RIGHT THERE|THE DRIVE-THRU IS NEXT DOOR|MY BUTCHER LIVES UPSTAIRS}",
     "OUR COWS ARE CARBON NEUTRAL|{WE FIRED THE ACCOUNTANT|WE STOPPED COUNTING|WE ROUNDED DOWN}",
     "THIS BURGER IS PLANT BASED|{THE COW WAS VEGAN|THE COW ATE GRASS|JUST GIVE IT A GENERATION}",
     "MY PROTEIN GOAL|{IS MEASURED IN ACRES|HAS A METHANE PLUME|HAS ITS OWN ZIP CODE}"],
    [mi+" A YEAR|{I WALK TO THE GAS PUMP|BUT I TAKE THE STAIRS|I BIKE ON EARTH DAY}",
     "I CARPOOL|{WITH MY EMOTIONAL BAGGAGE|WITH MY GYM BAG|WITH MY REUSABLE BAGS}",
     "I CUT MY COMMUTE IN HALF|{I DRIVE TWICE AS FAST|I STOPPED GOING HOME}",
     "THE WALK TO MY CAR|{IS MY DAILY CLIMATE ACTION|COUNTS AS ACTIVE TRANSIT|WAS BRUTAL}",
     "I DRIVE "+mi+" A YEAR|{TO FIND FREE PARKING|TO MY SPIN CLASS|TO BUY LOCAL}"],
    [d<2?"I DON'T EAT MEAT|{I RUN ON JET FUEL|I PREFER KEROSENE|I EAT FREQUENT FLYER MILES}":flights+" A YEAR|{BUT I RECYCLE THE BOARDING PASS|I BRING MY OWN FORK|I SKIP THE LITTLE NAPKINS}",
     "I ALWAYS FLY ECONOMY|{FOR THE PLANET, OBVIOUSLY|MY BANK INSISTS|MY CARD GOT DECLINED}",
     "I FLEW TO A CLIMATE SUMMIT|{THE WIFI AT HOME WAS FINE|TO DISCUSS REMOTE WORK|TO PRESENT ON ZOOM}",
     "I'M IN A LONG DISTANCE THING|{WITH THE DUTY FREE SHOP|WITH THE OZONE LAYER|WITH A HOTEL BUFFET}",
     flights+" THIS YEAR|{GLOBAL WARMING, GLOBAL ENTRY|MY LUGGAGE HAS STATUS|THE PILOT CALLS ME DAD}"],
    ["I WANT A BETTER WORLD|{SO I MADE MORE LANDLORDS|SO I HIRED "+kids+" TO FIX IT|I DELEGATED IT TO "+kids+"}",
     "I MADE "+kids+"|{TO TAKE OUT THE RECYCLING|TO REUSE ONE STROLLER|TO INHERIT MY TOTE BAGS}",
     "I HAVE "+kids+"|{THAT'S ORGANIC GROWTH|MY STARTUP MAKES TAXPAYERS|UNPAID CLIMATE INTERNS}",
     "I LEFT MY KIDS {A BEACH HOUSE|WATERFRONT PROPERTY}|{IT USED TO BE INLAND|THEY'LL NEED A SNORKEL}",
     "I'M RAISING "+kids+"|{AND THE SEA LEVEL|AND THE COST OF LIVING|AND A SHITLOAD OF CHICKEN NUGGETS}"],
    [f?"I'M A CLIMATE ROLE MODEL|{PLEASE IGNORE MY FLIGHTS|AT SEA LEVEL ONLY|UNTIL BOARDING GROUP ONE}":"NO FLIGHTS THIS YEAR|{MY PASSPORT EXPIRED|I WASN'T INVITED|MY PAROLE OFFICER INSISTED}",
     d<2?"I QUIT MEAT|{I STILL ROAST PEOPLE|I LIVE OFF MORAL SUPERIORITY|NOW I GRILL MY FRIENDS}":"MY FOOTPRINT IS TINY|{MY EGO IS DOING THE HEAVY LIFTING|MY ACCEPTANCE SPEECH ISN'T}",
     "MY CARBON FOOTPRINT IS "+tons+" T|{I EXPECT A STATUE|MY EGO NEEDS ITS OWN AUDIT|THE PRESS RELEASE IS 80 PAGES}",
     "I DID EVERYTHING RIGHT|{STILL SHARE A PLANET WITH YOU|THEN I MET YOUR DAD'S TRUCK|NOBODY CLAPPED}",
     "I SAVE THE PLANET|{FOR THE SUPERIORITY COMPLEX|FOR THE DATING PROFILE|MOSTLY TO BE INSUFFERABLE}"],
    [f?"I FLY BOTH WAYS|{ONE PLANE, ONE BALLOON|AIRLINES AND WEATHER BALLOONS|COACH AND STRATOSPHERE}":"I DON'T FLY|{MY SULFUR DOES|MY BALLOONS DO}",
     "I GOT "+cred+"|{I'M IN MY VILLAIN ERA|SOMEBODY TELL THE SUN|HOLD MY BEER, NOAA}",
     "I PAID $"+c+" TO {DIM THE SUN|MESS WITH THE SKY}|{MY HOA WAS NOT CONSULTED|MY LANDLORD CAN'T STOP ME|THE SUN HAS NO LOBBYISTS}",
     "THEY SAID TOUCH GRASS|{I TOUCHED THE STRATOSPHERE|I TOUCHED THE THERMOSTAT|I BOUGHT A BALLOON}",
     "MY GEOENGINEERING BUDGET|{IS $"+c+" AND A GOD COMPLEX|IS $"+c+". YOUR MOVE, UN|COSTS LESS THAN THERAPY}"],
    ["I BOUGHT "+cred+"|{THE CO2 IS STILL THERE|MY EGO STILL RUNS HOT|NOW WHAT ABOUT MY EXHAUST}",
     "I PUT THE SUN ON NOTICE|{IT HAS 30 DAYS TO RESPOND|FOR $"+c+"|IT LEFT ME ON READ}",
     "WE'RE PILOTING AN ICE AGE|{STRICTLY A SOFT LAUNCH|IN A VERY SMALL BETA|PLEASE WEAR LAYERS}",
     "THEY SAID HELL WOULD FREEZE OVER|{I ASKED FOR A QUOTE|I SET UP AUTOPAY|I ASKED FOR A BULK DISCOUNT}",
     "I SPENT $"+c+" ON COOLING|{NOW I AM THE WEATHER|I WANT A PENGUIN|I DEMAND A SKI RESORT}"]
  ];
  let line=rows[art][style];
  // A fresh comedian, job and venue once the concise first picks have circulated.
  if(attempt>=3){
    const subject=[
      [flights,tons+' TONS A YEAR',cred],
      ['I EAT MEAT','I BUY BEEF',DIET[d].toUpperCase()],
      ['I DRIVE '+mi,mi+' A YEAR',mi+' ON GAS'],
      [flights,flights+' A YEAR',f+' RETURN FLIGHTS'],
      [kids,'I HAVE '+kids,'I FEED '+kids],
      [DIET[d].toUpperCase()+' DIET',tons+' TONS A YEAR',flights],
      [cred,'$'+c+' TO DIM THE SUN','$'+c+' ON BALLOONS'],
      [cred,'$'+c+' ON COOLING',tons+' TONS A YEAR']
    ];
    const target=pick(subject[art]);
    const bits=[
      [target,pick(['I BLAME MY ','AT LEAST I RECYCLE MY ','I OFFSET IT WITH MY ','BUT I SHARE MY '])+pick(['YOGA MAT','COFFEE CUP','TESLA','ECO ANXIETY','TOTE BAG','CARBON GUILT','EX','DIVIDENDS','GREY WATER','EMOTIONAL BAGGAGE'])],
      [target,pick(['MY TOTE BAG IS SWEATING','MY PR TEAM JUST QUIT','BUT I COMPOST MY RECEIPTS','I ROUND DOWN TO ZERO','SOUNDS BETTER IN METRIC','THE TURTLES SENT A LAWYER','I BLAME THE PREVIOUS TENANT','THE JURY IS STILL OUT','BEATS GOING TO THERAPY'])],
      [target,pick(['NET ZERO BY ','I BLAME ','SPONSORED BY ','BANNED IN ','CANCELLED BY ','CERTIFIED BY ','OFFSET WITH '])+pick(['BIG KALE','MY EX','THE JET LOBBY','BIG OAT MILK','GOOD VIBES','CORPORATE YOGA','MY LIFE COACH','THE DOG','A PAPER STRAW','THE GROUP CHAT','PRIVATE EQUITY','TAX CREDITS','MY DAD'])],
      [target,pick(['MY ','EVEN MY ','NOW MY '])+pick(['YACHT','PR TEAM','SUV','INFLUENCER','BARISTA','PILOT','BURGER','COMPOST BIN','TOTE BAG','PENSION FUND','GURU','THERAPIST','DOG','CARBON OFFSET'])+pick([' IS IN THERAPY',' HAS A LAWYER',' HAS A PODCAST',' WANTS A RAISE',' LIED UNDER OATH',' IS A CLIMATE REFUGEE',' NEEDS AN OFFSET',' HAS A PUBLICIST',' BOUGHT A BUNKER'])],
      [target,pick(['I DESERVE A ','SOMEONE GET ME A ','ALL I GOT WAS A ','WHERE IS MY ','MY OTHER RIDE IS A '])+pick(['YACHT','PRIVATE JET','GOLDEN TOTE BAG','VEGAN MEDAL','SPEEDBOAT','TAX BREAK','HOTTER PLANET','BRONZE STATUE','NOBEL PRIZE','BULK DISCOUNT','REALITY SHOW','FLAME THROWER'])]
    ];line=bits[style].join('|');
  }
  const [top,bottom]=line.replace(/\{([^}]+)\}/g,(_,choices)=>pick(choices.split('|'))).split('|');
  return {...card,top,bottom};
}

// The same deterministic screen print on canvas and on the public X card.
// Only the illustration is fixed. Inks, particles, highlights, heat rays and
// the microperforation pattern at the right come from this particular deal.
function paintEdition(img,p,w,h,card){
  const rand=rng((card.seed|0)^Math.imul(card.number||0,1597334677)), m=card.mix;
  const hot=footprint(m).total/20, cool=m[4]/35;
  const tint=[rand()*30-16+Math.min(15,hot*14),rand()*25-14,rand()*43-20+Math.min(25,cool*25)];
  const sat=.88+rand()*.38;
  const clamp=n=>Math.max(0,Math.min(255,n));
  for(let j=0;j<232*3;j+=3){
    const l=(p[j]*.24+p[j+1]*.59+p[j+2]*.17);
    for(let a=0;a<3;a++)p[j+a]=clamp(l+(p[j+a]-l)*sat+tint[a]*(1-Math.abs(l-128)/150));
  }
  p.set([255,237,67, 255,133,10, 255,63,51, 120,238,255, 241,247,214, 255,119,203, 77,255,171, 34,23,38],232*3);
  const color=[232,233,234,235,236,237,238][Math.floor(rand()*7)];
  function polygon(points,c){
    const ys=points.map(a=>a[1]),lo=Math.max(0,Math.round(Math.min(...ys))),hi=Math.min(h,Math.ceil(Math.max(...ys)));
    for(let y=lo;y<hi;y++){
      let xs=[];
      for(let i=0;i<points.length;i++){
        let [a,b]=points[i],[e,f]=points[(i+1)%points.length];
        if((b>y)!=(f>y))xs.push(Math.round(a+(y-b)*(e-a)/(f-b)));
      }
      xs.sort((a,b)=>a-b);
      for(let i=1;i<xs.length;i+=2)img.fill(c,y*w+Math.max(0,Math.min(w,xs[i-1])),y*w+Math.max(0,Math.min(w,xs[i])));
    }
  }
  // Tapered speed lines are cut at different angles for every card.
  for(const side of [-1,1]){
    for(let i=0;i<27;i++){
      const y=rand()*h,x=w/2+side*548,len=190+rand()*rand()*128;
      polygon([[x,y],[x,y+rand()*14+2],[x-side*len,y+(260-y)*len/575]],rand()>.48?239:rand()>.4?color:255);
    }
  }
  const symbol=rand()>.58?6:4;
  for(let i=0;i<13+Math.min(10,m[4]);i++){
    const x=512+(rand()>.5?-1:1)*(188+rand()*197),y=80+rand()*358;
    const size=4+rand()**3*25,angle=rand()*.52-.26;
    for(let j=1;j>=0;j--) {
      const pts=[];
      for(let k=0;k<symbol*2;k++){
        const a=angle+Math.PI*k/symbol,r=(k%2?size*.22:size)+j*2.3;
        pts.push([x+Math.sin(a)*r,y+Math.cos(a)*r*1.2]);
      }
      polygon(pts,j?239:i%3===1?255:color);
    }
  }
  // A unique 40-bit, two-ink registration mark along the inner edge.
  const n=card.number||card.seed;
  for(let i=0;i<40;i++){
    const v=Math.floor(n/2**i)%2, pos=(156+i*5)*w+883;
    for(let d=0;d<4;d++)img.fill(d===3?239:v?232:255,pos+d*w,pos+d*w+(v?8:4));
  }
}

// Shared, dependency-free browser and Worker renderer.
// gen-og.cjs prepares the original 232-color scene, 8 overlay colors,
// 16 caption grays and a 256-entry shadow map. Every request gets a fresh copy.
const bcCardFiles = new Map();
async function bcCardFile(env, origin, basename) {
  const url = origin + '/og/' + basename + '.bin';
  const read = async () => {
    const req = new Request(url);
    const res = env ? await env.ASSETS.fetch(req) : await fetch(req);
    if (!res.ok) throw new Error('Missing card asset ' + basename);
    return new Uint8Array(await res.arrayBuffer());
  };
  if (env) return read();
  if (!bcCardFiles.has(url)) {
    bcCardFiles.set(url, read().catch(err => { bcCardFiles.delete(url); throw err; }));
  }
  return bcCardFiles.get(url);
}

function bcCaption(indices, shadow, font, text, row) {
  const glyphs = [];
  for (let code=32, pos=0; code<=126; code++) {
    if (code>=97 && code<=122) continue;
    const advance = font[pos++]/3, width = font[pos++];
    glyphs[code] = {advance, width, pos};
    pos += width*88;
    if (pos > font.length) throw new Error('Invalid card font');
  }
  const line = text.toUpperCase().replace(/[’‘]/g,"'").replace(/[“”]/g,'"')
    .replace(/[—–−]/g,'-').replace(/…/g,'...').replace(/₂/g,'2').replace(/×/g,'X')
    .replace(/[^ -~]/g,'?').slice(0,80);
  const chars = Array.from(line, ch => glyphs[ch.charCodeAt(0)]);
  const span = chars.reduce((n,g)=>n+g.advance,0);
  const scale = Math.min(1,728/span);
  const mask = new Uint8Array(744*88);
  let start = (744-span*scale)/2;
  // Resample horizontally so long lines fit while retaining the cap height.
  for (const glyph of chars) {
    const left = start - 6*scale;
    const end = left + (glyph.width-1)*scale;
    for (let x=Math.ceil(left); x<end; x++) {
      const u=(x-left)/scale, col=Math.floor(u), f=u-col;
      for(let y=0, p=glyph.pos+col, k=x; y<88; y++,p+=glyph.width,k+=744) {
        const v = font[p] + (font[p+1]-font[p])*f;
        if(v>mask[k]) mask[k]=v;
      }
    }
    start += glyph.advance*scale;
  }
  for(let y=0, k=0; y<88; y++) {
    for(let x=0, p=(row+y)*1024+140; x<744; x++,p++,k++) {
      const v=mask[k];
      if (v>=124) indices[p]=240+Math.max(0,Math.round((v-128)*15/127));
      else if (v>24) indices[p]=shadow[indices[p]];
    }
  }
}

async function renderCard(env, origin, card) {
  if (!Number.isInteger(card.art) || card.art<0 || card.art>7) throw new RangeError('Invalid artwork');
  const [raw,font] = await Promise.all([
    bcCardFile(env,origin,card.art), bcCardFile(env,origin,'anton')
  ]);
  if (raw.length!==525312) throw new Error('Invalid card data');
  const palette = raw.slice(0,768), shadow=raw.subarray(768,1024), indices=raw.slice(1024);
  if (typeof paintEdition==='function') paintEdition(indices,palette,1024,512,card);
  bcCaption(indices,shadow,font,card.top,0);
  bcCaption(indices,shadow,font,card.bottom,424);
  return {indices,palette,width:1024,height:512};
}

const bcPngCRC = Uint32Array.from({length:256},(_,i)=>{
  for (let j=0;j<8;j++) i=(i>>>1)^((i&1)?0xedb88320:0);
  return i;
});

// Use DEFLATE stored blocks for predictable edge CPU even on noisy artwork.
// 512 rows × 1025 bytes, split into 16 blocks of 32 rows. Under 515 KiB total.
function bcEncodePNG({indices,palette}) {
  const size=1025*512+16*5+6;
  const bytes=new Uint8Array(8+4*12+13+768+size);
  const view = new DataView(bytes.buffer);
  bytes.set([137,80,78,71,13,10,26,10]);
  let pos=8, start;
  function begin(type,len) {
    view.setUint32(pos,len);
    start=pos+4;
    for(let i=0;i<4;i++) bytes[pos+4+i]=type.charCodeAt(i);
    pos+=8;
  }
  function finish() {
    let crc=-1;
    for(let i=start;i<pos;i++) crc=(crc>>>8)^bcPngCRC[(crc^bytes[i])&255];
    view.setUint32(pos,~crc);
    pos+=4;
  }
  begin('IHDR',13);
  bytes.set([0,0,4,0,0,0,2,0,8,3,0,0,0],pos);
  pos+=13;
  finish();
  begin('PLTE',768);
  bytes.set(palette,pos);
  pos+=768;
  finish();
  begin('IDAT',size);
  bytes.set([120,1],pos);
  pos+=2;
  let a=1,b=0;
  for(let y=0;y<512;y++) {
    if(y%32===0) {
      bytes[pos++]=y===480?1:0;
      view.setUint16(pos,1025*32,true);
      view.setUint16(pos+2,~(1025*32),true);
      pos+=4;
    }
    pos++; // Filter none (zero).
    b+=a;
    for(let i=y*1024,end=i+1024;i<end;i++) {
      const value=indices[i];
      bytes[pos++]=value;
      a+=value;
      b+=a;
    }
    a%=65521;
    b%=65521;
  }
  view.setUint16(pos,b);
  view.setUint16(pos+2,a);
  pos+=4;
  finish();
  begin('IEND',0);
  finish();
  return bytes;
}

async function socialPNG(env, origin, card) {
  const pixels = await renderCard(env,origin,card);
  return new Response(bcEncodePNG(pixels), {headers:{
    'Content-Type':'image/png', 'Cache-Control':'public, max-age=86400',
    'X-Content-Type-Options':'nosniff'
  }});
}

// Prepended to the Pages worker. All identities are random browser/link IDs.
const bcReady = new WeakSet();
async function metrics(request, env, ctx) {
  const url = new URL(request.url), db = env.DB;
  const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  const fail = (status, error) => json({ ok: false, error }, status);
  const stats = url.pathname === "/api/stats", taste = url.pathname === "/api/taste";
  const register = url.pathname === "/api/register";
  if (!stats && !taste && !register && url.pathname !== "/api/event") return fail(404, "Unknown endpoint");
  if (request.method !== (stats || taste ? "GET" : "POST")) return fail(405, "Method not allowed");
  if (!db) return fail(503, "Metrics storage unavailable");
  const validID = id => typeof id === "string" && /^[a-f0-9]{12}$/.test(id);
  let id = url.searchParams.get("id"), event, player, post, art, style;
  if (stats && id !== null && !validID(id)) return fail(400, "Invalid link");
  if (!stats && !taste) {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail(403, "Invalid origin");
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") || "")) return fail(415, "Send JSON");
    if (+request.headers.get("Content-Length") > 2048) return fail(413, "Event too large");
    try {
      const text = await request.text();
      if (text.length > 2048) return fail(413, "Event too large");
      ({ event, player, id, post, art, style } = JSON.parse(text));
    } catch { return fail(400, "Malformed event"); }
    if (register) event = "play";
    if (!["play","show","draft","copy","visit","remix","said","claim"].includes(event) ||
        typeof player !== "string" || !/^[a-f0-9]{16}$/.test(player)) return fail(400, "Invalid event or player");
    if (event !== "play" && event !== "show" && !validID(id)) return fail(400, "Invalid link");
    if (event === "show" || (["draft","copy"].includes(event) && (art !== undefined || style !== undefined))) {
      if (!Number.isInteger(art) || art < 0 || art > 7 || !Number.isInteger(style) || style < 0 || style > 4)
        return fail(400, "Invalid art or style");
    }
  }
  const sql = (query, ...args) => args.length ? db.prepare(query).bind(...args) : db.prepare(query);
  try {
    if (!bcReady.has(db)) {
      const schema = await db.batch([
        sql("CREATE TABLE IF NOT EXISTS bc_players (edition INTEGER PRIMARY KEY, player TEXT UNIQUE NOT NULL)"),
        sql("CREATE TABLE IF NOT EXISTS bc_shares (id TEXT PRIMARY KEY, owner TEXT NOT NULL, draft INTEGER DEFAULT 0, copy INTEGER DEFAULT 0, reported INTEGER DEFAULT 0, post_id TEXT UNIQUE, art INTEGER, style INTEGER)"),
        sql("CREATE TABLE IF NOT EXISTS bc_visits (id TEXT NOT NULL, visitor TEXT NOT NULL, remix INTEGER NOT NULL, PRIMARY KEY (id, visitor))"),
        sql("CREATE TABLE IF NOT EXISTS bc_shown (art INTEGER, style INTEGER, shows INTEGER NOT NULL, PRIMARY KEY (art, style))"),
        sql("PRAGMA table_info(bc_shares)")
      ]);
      // A previous worker may have collected shares before variant tracking.
      const missing = ["art","style"].filter(name => !schema[4].results.some(column => column.name === name));
      if (missing.length) await db.batch(missing.map(name => sql("ALTER TABLE bc_shares ADD COLUMN " + name + " INTEGER")));
      bcReady.add(db);
    }
    if (taste) {
      // Aggregate links separately from visits so popular links still count as one draft.
      const groups = await db.batch([
        sql("SELECT art, style, shows FROM bc_shown"),
        sql("SELECT art, style, sum(draft) AS drafts, count(post_id) AS verified, sum(reported) AS reported " +
          "FROM bc_shares WHERE art IS NOT NULL GROUP BY art, style"),
        sql("SELECT art, style, count(*) AS visits, sum(remix) AS remixes " +
          "FROM bc_visits JOIN bc_shares USING (id) WHERE art IS NOT NULL GROUP BY art, style")
      ]);
      const rows = Array.from({ length: 40 }, (_, i) => ({ art: Math.floor(i/5), style: i%5,
        shows: 0, drafts: 0, verified: 0, reported: 0, visits: 0, remixes: 0 }));
      for (const group of groups) for (const row of group.results) Object.assign(rows[row.art*5 + row.style], row);
      return json({ ok: true, rows });
    }
    if (stats) {
      // Keep global denominators when inspecting one link. Never return visitor or post IDs.
      const list = "SELECT s.id, art, style, draft, copy, reported, post_id IS NOT NULL AS verified, " +
        "(SELECT count(*) FROM bc_visits WHERE id=s.id) AS visitors, " +
        "(SELECT count(*) FROM bc_visits WHERE id=s.id AND remix=1) AS remixes FROM bc_shares s ";
      const [posts, attention, details] = await db.batch([
        sql("SELECT (SELECT count(*) FROM bc_players) AS players, " +
          "count(DISTINCT owner) FILTER (WHERE draft=1) AS draftPlayers, count(*) FILTER (WHERE draft=1) AS draftLinks, " +
          "count(*) FILTER (WHERE copy=1) AS copyLinks, count(DISTINCT owner) FILTER (WHERE reported=1) AS reportedPlayers, " +
          "count(*) FILTER (WHERE reported=1) AS reportedLinks, count(DISTINCT owner) FILTER (WHERE post_id IS NOT NULL) AS verifiedPlayers, " +
          "count(post_id) AS verifiedPosts FROM bc_shares"),
        sql("SELECT count(DISTINCT visitor) AS visitors, count(*) AS visits, count(*) FILTER (WHERE remix=1) AS remixes, " +
          "count(post_id) AS verifiedVisits, count(post_id) FILTER (WHERE remix=1) AS verifiedRemixes " +
          "FROM bc_visits JOIN bc_shares USING (id)"),
        id ? sql(list + "WHERE s.id=?", id) : sql(list + "ORDER BY s.rowid DESC LIMIT 100")
      ]);
      const sums = posts.results[0];
      const shares = details.results.map(row => ({ ...row, draft: !!row.draft, copy: !!row.copy,
        reported: !!row.reported, verified: !!row.verified }));
      return json({ ok: true, ...sums, ...attention.results[0],
        verifiedShareRate: sums.players ? sums.verifiedPlayers / sums.players : 0, shares });
    }

    const play = () => sql("INSERT OR IGNORE INTO bc_players (player) VALUES (?)", player);
    if (register) {
      // rowid aliases the integer primary key, and also works with the original player-only table.
      const [,result] = await db.batch([play(), sql("SELECT rowid AS edition FROM bc_players WHERE player=?", player)]);
      return json({ ok: true, edition: result.results[0].edition });
    } else if (event === "play") {
      await play().run();
    } else if (event === "show") {
      await sql("INSERT INTO bc_shown (art,style,shows) VALUES (?,?,1) ON CONFLICT(art,style) DO UPDATE SET shows=shows+1", art, style).run();
    } else if (event === "draft" || event === "copy") {
      const [write] = await db.batch([
        sql("INSERT INTO bc_shares (id,owner,art,style," + event + ") VALUES (?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET " +
          event + "=1, art=coalesce(art,excluded.art), style=coalesce(style,excluded.style) WHERE owner=excluded.owner",
          id, player, art ?? null, style ?? null),
        sql("INSERT OR IGNORE INTO bc_players (player) SELECT owner FROM bc_shares WHERE id=? AND owner=?", id, player)
      ]);
      if (!write.meta.changes) return fail(409, "Link in use");
    } else if (event === "visit" || event === "remix") {
      // A remix implies a visit, even when those events arrive out of order.
      const writes = [sql("INSERT INTO bc_visits (id,visitor,remix) SELECT id,?,? FROM bc_shares WHERE id=? AND owner<>? " +
        "ON CONFLICT(id,visitor) DO UPDATE SET remix=1 WHERE excluded.remix=1 AND remix=0", player, +(event === "remix"), id, player)];
      if (event === "remix") writes.push(play());
      await db.batch(writes);
    } else if (event === "said") {
      const write = await sql("UPDATE bc_shares SET reported=1 WHERE id=? AND owner=? AND draft=1", id, player).run();
      if (!write.meta.changes) return fail(403, "Draft not found");
    } else {
      const match = typeof post === "string" && /^https:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15})\/status\/([1-9]\d{0,19})\/?(?:[?#]\S*)?$/i.exec(post.trim());
      if (!match) return fail(400, "Paste a public X post link");
      const [,user,number] = match;
      const share = await sql("SELECT post_id FROM bc_shares WHERE id=? AND owner=? AND draft=1", id, player).first();
      if (!share) return fail(403, "Draft not found");
      if (share.post_id === number) return json({ ok: true, verified: true });
      if (share.post_id) return fail(409, "Draft already verified");
      // Only query X. Never load a submitted URL, execute markup or store a handle.
      const endpoint = new URL("https://publish.x.com/oembed");
      endpoint.search = new URLSearchParams({ url: "https://x.com/" + user + "/status/" + number,
        hide_thread: "true", omit_script: "true", dnt: "true" });
      let html;
      try {
        const response = await fetch(endpoint, { redirect: "error", signal: AbortSignal.timeout(6000) });
        if (response.status === 404) return fail(422, "Post is not publicly accessible");
        if (!response.ok) return fail(503, "X verification unavailable");
        html = (await response.json()).html;
      } catch { return fail(503, "X verification unavailable"); }
      const body = typeof html === "string" && html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1];
      const text = body && body.replace(/<[^>]*>/g, "").replace(/&#(?:35|x23);/gi, "#");
      if (!text || !new RegExp("(?:^|[^a-z0-9_])#bc" + id + "(?![a-z0-9_])|/s/" + id + "/[a-z0-9_-]+", "i").test(text))
        return fail(422, "Could not find this meme’s tag in the public post");
      const write = await sql("UPDATE OR IGNORE bc_shares SET post_id=? WHERE id=? AND owner=? AND (post_id IS NULL OR post_id=?)",
        number, id, player, number).run();
      if (!write.meta.changes) return fail(409, "Post or draft already claimed");
      return json({ ok: true, verified: true });
    }
    return json({ ok: true });
  } catch {
    return fail(503, "Metrics storage unavailable");
  }
}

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
  const prompt="Write ONE viciously funny first-person meme roasting my own climate hypocrisy. Two short lines ONLY separated by a pipe |, each 32 characters max. Dry, surprising punchline. No hashtags, labels, moralizing, punching down, hate, sex, URLs, or newlines. Example: GAVE UP PLASTIC STRAWS|FLEW TO BALI TO THANK A TURTLE. Use a different joke. Use "+STYLE[style]+". Picture: "+ART[art]+". Use one or two of these annual facts: "+f+" round trip flights, "+m*1000+" gas miles, "+DIET[d]+" diet, "+k+" kids, $"+c+" on cooling balloons (not removal).";
  const out=await env.AI.run('@cf/mistralai/mistral-small-3.1-24b-instruct',{messages:[{role:'user',content:prompt}],max_tokens:70,temperature:.94});
  let r=out.response||out.choices?.[0]?.message?.content||'';
  if(typeof r!=='string')return;
  r=r.replace(/^(?:TOP|BOTTOM)(?: TEXT| LINE)?:\s*/gim,'').replace(/[.]{3}|…/g,'..').replace(/[:;]/g,',').trim();
  let lines=String(r).toUpperCase().replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/[“”"*]/g,'').trim().split(/\s*\|\s*|\n+/).map(s=>s.trim());
  if(lines.length!==2||lines.some(s=>!/^[A-Z0-9 ',.!?$%&+()-]{4,39}$/.test(s))||lines[0]===lines[1])return;
  return {...config,top:lines[0],bottom:lines[1],ai:true};
}
async function deal(req,env){
  if(req.method!=='POST'||!/^application\/json\b/i.test(req.headers.get('Content-Type')||'')||(req.headers.get('Origin')&&req.headers.get('Origin')!==new URL(req.url).origin))return bcJSON({error:'Invalid request'},400);
  if(+req.headers.get('Content-Length')>1000)return bcJSON({},413);
  const raw=await req.text();if(raw.length>1000)return bcJSON({},413);let v;try{v=JSON.parse(raw)}catch{return bcJSON({},400)}
  if(!v||!validMix(v.mix)||!Number.isInteger(v.art)||!ART[v.art]||!Number.isInteger(v.style)||!STYLE[v.style]||!Number.isInteger(v.seed)||v.seed<0||v.seed>4294967295)return bcJSON({error:'Invalid roll'},400);
  const {mix,seed,style,art}=v, config={mix,seed,style,art};
  const db=env.DB;
  await ensureDeck(db);
  let ai=null, timer;
  if(v.invent===true){
    try{ai=await Promise.race([invent(env,config),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),5500)})])}
    catch{ai=null}finally{clearTimeout(timer)}
  }
  const code=crypto.randomUUID().replaceAll('-','').slice(0,20);
  const skip=new Set();
  for(let i=0;i<14;i++){
    const r=(i===0&&ai)||roast({...config,style:i<3?style:(style+i)%5},i);
    if(i===13)r.bottom='EXHIBIT '+code.slice(0,10).toUpperCase()+' IN MY DEFENSE';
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
  if(!shot&&!share&&path!=='/')return env.ASSETS.fetch(request);
  const card=shot||share?await lookup(env,shot?shot[1]:share[2]):null;
  if((shot||share)&&!card)return new Response('This roast is missing. <a href="/">Make another</a>',{status:404,headers:{'Content-Type':'text/html;charset=utf-8'}});
  if(shot)return socialPNG(env,url.origin,card);
  const page=await env.ASSETS.fetch(new Request(url.origin+'/'));
  const title=escapeMeta(card?card.top+' / '+card.bottom:'Be Cooler — Your carbon footprint, roasted');
  const pic=url.origin+(card?'/card/'+card.code+'.png':'/poster.png');
  const meta='<meta property="og:title" content="'+title+'"><meta property="og:image" content="'+pic+'"><meta property="og:image:width" content="1024"><meta property="og:image:height" content="512"><meta name="twitter:image" content="'+pic+'"><meta name="twitter:title" content="'+title+'"><meta name="twitter:image:alt" content="'+title+'"><meta property="og:url" content="'+escapeMeta(url.origin+path)+'">';
  const html=(await page.text()).replace('<!--SOCIAL-->',()=>meta).replace('<!--DEAL-->',()=>'<script id="dealt" type="application/json">'+JSON.stringify(card).replace(/</g,'\\u003c')+'</script>');
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
}
export default {async fetch(req,env,ctx){try{return await serve(req,env,ctx)}catch{return bcJSON({error:'Service unavailable'},503)}}};
