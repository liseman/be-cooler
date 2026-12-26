// Run with Node >=22.2 and sharp installed. No network or browser required.
const fs = require('node:fs');
const path = require('node:path');
const z = require('node:zlib');
const assert = require('node:assert/strict');
const sharp = require('sharp');

const origin='https://game.example';
const assets = new Map();
let reads=0;
async function fakeFetch(req){
  const url=new URL(req.url);
  assert.equal(url.origin,origin);
  assert.match(url.pathname,/^\/og\/(?:anton|[0-9]|[1-9][0-9]|10[0-9]|11[0-3])\.bin$/);
  const key=path.join(__dirname,'site',url.pathname);
  if(!assets.has(key)) assets.set(key,fs.readFileSync(key));
  reads++;
  return new Response(assets.get(key));
}
const env={ASSETS:{fetch:fakeFetch}};
const code=fs.readFileSync(path.join(__dirname,'png.js'),'utf8');
const {socialPNG,renderCard}=Function('fetch','paintEdition',code+'\nreturn {socialPNG,renderCard};')(
  fakeFetch,(indices,palette,w,h,card)=>{
    assert.equal(w,1024);
    assert.equal(h,512);
    assert.ok(indices.every(i=>i<232));
    if(card.tint) {
      palette.set([19,211,120],232*3);
      indices[w*256+512]=232;
    }
  });

async function verify(card,scenes){
  const result=await socialPNG(env,origin,card);
  assert.equal(result.status,200);
  assert.equal(result.headers.get('Content-Type'),'image/png');
  const png=Buffer.from(await result.arrayBuffer());
  assert.equal(png.readBigUInt64BE(),0x89504e470d0a1a0an);
  const chunks={};
  for(let offset=8;offset<png.length;){
    const size=png.readUInt32BE(offset), type=png.toString('ascii',offset+4,offset+8);
    chunks[type]=png.subarray(offset+8,offset+8+size);
    assert.equal(z.crc32(png.subarray(offset+4,offset+8+size)),png.readUInt32BE(offset+8+size));
    offset+=12+size;
  }
  assert.deepEqual(Object.keys(chunks),['IHDR','PLTE','IDAT','IEND']);
  const raw=z.inflateSync(chunks.IDAT);
  assert.equal(raw.length,1025*512);
  const {indices,palette}=await renderCard(null,origin,card);
  assert.deepEqual(chunks.PLTE,Buffer.from(palette));
  for(let y=0;y<512;y++){
    assert.equal(raw[1025*y],0);
    assert.equal(raw.compare(indices,1024*y,1024*y+1024,1025*y+1,1025*y+1025),0);
  }
  for(const start of [0,424]) {
    let white=0, black=0, xMin=1024, xMax=0;
    for(let y=start;y<start+88;y++) for(let x=0;x<1024;x++) {
      const i=indices[y*1024+x];
      if(i===255) {
        white++;
        xMin=Math.min(xMin,x); xMax=Math.max(xMax,x);
      } else if(i===240) black++;
    }
    assert.ok(white>300 && black>300,'Both captions need visible ink');
    assert.ok(xMax-xMin<=728 && Math.abs(xMin+xMax-1023)<8,'Centered within safe zone');
  }
  const {data,info}=await sharp(png).raw().toBuffer({resolveWithObject:true});
  assert.equal(info.width,1024);
  assert.equal(info.height,512);
  assert.equal(info.channels,3);
  if(scenes) scenes.add(z.crc32(data));
  const p=3*(256*1024+512);
  if(card.tint) assert.deepEqual(Array.from(data.subarray(p,p+3)),[19,211,120]);
  return png;
}

(async()=>{
  const card={art:0,top:"I SAID I'D FLY LESS",bottom:'I MEANT LESS LEGROOM.'};
  const first=await verify(card);
  const tinted=await verify({...card,tint:true});
  assert.notDeepEqual(first,tinted);
  assert.notDeepEqual(first,await verify({...card,bottom:'I WAS LYING.'}));
  assert.deepEqual(first,await verify(card));
  const before=reads;
  await renderCard(null,origin,card);
  assert.equal(reads,before,'In-browser cache did not reuse the assets');
  const scenes=new Set();
  for(let art=0;art<114;art++) {
    // Identical captions and overlay make duplicate scenes visible to the test.
    await verify({art,top:'ME DRIVING 106 MILES TO MEET MY FAMILY',
      bottom:'A $400 MEAL? STILL CHEAPER THAN FLYING!',tint:true},scenes);
  }
  assert.equal(scenes.size,114,'Each artwork ID must map to a distinct scene');
  const after=reads;
  await renderCard(null,origin,card);
  assert.equal(reads,after+1,'Oldest artwork was evicted but the frequently used font should remain');
  for(const art of [-1,114,3.2,'../private',null]) {
    await assert.rejects(socialPNG(env,origin,{...card,art}),RangeError);
  }
  await assert.rejects(socialPNG({ASSETS:{fetch:()=>new Response(null,{status:404})}},origin,card),/Missing card asset/);
  console.log('Verified 114 distinct scenes, both captions, PNG checksums, browser/Worker parity, overlays, caching, and rejected invalid inputs.');
})().catch(err=>{console.error(err);process.exitCode=1;});
