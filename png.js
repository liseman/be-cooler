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
  // Browsers keep the last 12 files hot. A long session never pins all 114
  // half-megabyte scenes. Eviction does not interrupt a render in progress.
  let file = bcCardFiles.get(url);
  if (file) bcCardFiles.delete(url);
  else file = read().catch(err => {
    if (bcCardFiles.get(url)===file) bcCardFiles.delete(url);
    throw err;
  });
  bcCardFiles.set(url,file);
  if(bcCardFiles.size>12) bcCardFiles.delete(bcCardFiles.keys().next().value);
  return file;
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
  if (!Number.isInteger(card.art) || card.art<0 || card.art>=114) throw new RangeError('Invalid artwork');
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
