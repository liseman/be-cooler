/* Offline social card builder. Run with Node >=22.2 and sharp installed.
 * Each .bin stores indexed artwork and a palette to customize in the Worker.
 * The Worker needs neither sharp nor a font renderer. Example for extending a
 * deployment without rebuilding originals: ONLY_FROM=8 ONLY_TO=113 node gen-og.cjs
 */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const z = require('node:zlib');
const assert = require('node:assert/strict');

const first = Number(process.env.ONLY_FROM ?? 0), last = Number(process.env.ONLY_TO ?? 113);
assert.ok(Number.isInteger(first) && Number.isInteger(last) && first>=0 && first<=last && last<114,
  'ONLY_FROM and ONLY_TO must describe an inclusive range within 0..113');
const site = path.join(__dirname, 'site'), dir = path.join(site, 'og');
fs.mkdirSync(dir, {recursive: true});
// Force the same bundled face on macOS and Linux, independent of installed fonts.
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'be-cooler-font-'));
process.env.PANGOCAIRO_BACKEND = 'fc';
process.env.FONTCONFIG_FILE = path.join(temp, 'fonts.conf');
fs.writeFileSync(process.env.FONTCONFIG_FILE, '<fontconfig><cachedir>' + temp + '</cachedir></fontconfig>');
const sharp = require('sharp');
const stripHeight = 88, stride = 1025;

async function alphabet() {
  // Rasterize at 3x, including the cap height guides to retain the correct
  // baseline of punctuation. Measuring H X H against H   H recovers advance widths.
  const render = text => sharp({text: {
    text, font: 'Anton 205', fontfile: path.join(site, 'anton.ttf'), rgba: true
  }}).extractChannel('alpha').raw().toBuffer({resolveWithObject:true});
  const h = (await render('H')).info;
  assert.ok(h.height >= 174 && h.height <= 179 && h.width < 94, 'Anton was not loaded');
  const anchors = (await render('H  H')).info.width;
  const pad = 6, height = 3 * stripHeight;
  const output = [];
  for (let code=32; code<=126; code++) {
    if (code>=97 && code<=122) continue; // Captions are uppercased.
    const escaped = String.fromCharCode(code).replace('&','&amp;').replace('<','&lt;').replace('>','&gt;');
    const {data, info} = await render('H ' + escaped + ' H');
    const advance = info.width - anchors, width = Math.round(advance/3) + 2*pad, pitch = width*3;
    const left = Math.round((info.width - pitch)/2);
    let top = 0;
    while(top < info.height && !data[top*info.width + 4]) top++;
    assert.ok(top < info.height);
    const fill = Buffer.alloc(height*pitch);
    for(let y=0;y<height;y++){
      const src = (y + top - 42)*info.width + left;
      if(src>=0 && src+pitch <= data.length) data.copy(fill, y*pitch, src, src+pitch);
    }
    // Paint a 4 px round outline and a two-pixel shadow before downsampling.
    const ink = Buffer.alloc(fill.length);
    for(let y=0; y<height; y++) for(let x=0; x<pitch; x++) {
      const k = y*pitch+x;
      if(fill[k] < 128) continue;
      for(let dy=-12; dy<=12; dy++) {
        if(y+dy<0 || y+dy>=height) continue;
        const dx = Math.floor(Math.sqrt(144-dy*dy));
        const row = (y+dy)*pitch;
        ink.fill(128, row + Math.max(0,x-dx), row + Math.min(pitch,x+dx+1));
      }
    }
    for(let i=ink.length-1; i>=0; i--){
      if (ink[i]) ink[i] += fill[i]>>1;
      else if (ink[i-6*pitch]) ink[i] = 64;
    }
    const glyph = await sharp(ink,{raw:{width:pitch,height,channels:1}})
      .resize(width,stripHeight,{fit:'fill'}).greyscale().raw().toBuffer();
    output.push(Buffer.from([advance,width]), glyph);
  }
  fs.writeFileSync(path.join(dir,'anton.bin'),Buffer.concat(output));
}

async function background(id) {
  const art = await sharp(path.join(site,'art',id+'.webp')).resize(768,512,{fit:'cover'}).removeAlpha().raw()
    .toBuffer({resolveWithObject:true});
  assert.equal(art.info.width,768);
  assert.equal(art.info.height,512);
  // Mirror and soften the side extensions. The original scene stays centered and uncropped.
  const wide = await sharp(art.data,{raw:art.info}).extend({
    left:128,right:128,top:0,bottom:0,extendWith:'mirror'
  }).raw().toBuffer({resolveWithObject:true});
  const blur = await sharp(wide.data,{raw:wide.info}).blur(14).raw().toBuffer();
  for(let x=0;x<128;x++) {
    const fade = Math.min(1,(128-x)/24);
    for(let y=0;y<512;y++) for(let side of [x,1023-x]) {
      const p=(y*1024+side)*3;
      for(let i=p;i<p+3;i++) wide.data[i]=Math.round(wide.data[i]*(1-fade)+blur[i]*fade);
    }
  }
  const png = await sharp(wide.data,{raw:wide.info}).png({palette:true, colours:232,
    dither:0.65, effort:7, adaptiveFiltering:false}).toBuffer();
  let palette;
  const compressed=[];
  for(let at=8;at<png.length;) {
    const len=png.readUInt32BE(at), key=png.toString('ascii',at+4,at+8);
    const value=png.subarray(at+8,at+8+len);
    if (key==='PLTE') palette=value;
    if (key==='IDAT') compressed.push(value);
    at+=12+len;
  }
  assert.equal(png[24],8);
  assert.equal(png[25],3);
  // Some libvips builds round the color count to 256. Merge the closest
  // pairs, reserving the final twenty-four indices for overlays and caption antialiasing.
  const remap = Buffer.from(Array.from({length:256},(_,i)=>i));
  let count = palette.length/3;
  while(count>232){
    let min=Infinity, from=0, into=0;
    for(let c=1;c<count;c++) for(let d=0;d<c;d++) {
      let diff=0;
      for(let i=0;i<3;i++) diff+=(palette[3*c+i]-palette[3*d+i])**2;
      if(diff<min) {min=diff; from=c; into=d;}
    }
    count--;
    palette.copy(palette,3*from,3*count,3*count+3);
    for(let i=0;i<256;i++) {
      if(remap[i]===from) remap[i]=into;
      else if(remap[i]===count) remap[i]=from;
    }
  }
  const colors=Buffer.alloc(768);
  palette.copy(colors,0,0,count*3);
  for(let i=0;i<16;i++) colors.fill(17*i,720+3*i,723+3*i);
  const shadow=Buffer.alloc(256);
  for(let c=0;c<256;c++){
    let min = Infinity;
    for(let other=0;other<256;other++){
      if(other>=232 && other<240) continue; // Edition-specific overlay colors
      let diff=0;
      for(let i=0;i<3;i++) diff += (colors[3*c+i]*0.45 - colors[3*other+i])**2;
      if(diff<min) {min=diff;shadow[c]=other;}
    }
  }
  const rows=z.inflateSync(Buffer.concat(compressed));
  assert.equal(rows.length,512*stride);
  for(let y=0;y<512;y++) assert.equal(rows[y*stride],0,'Expected unfiltered scanlines');
  const pixels=Buffer.alloc(1024*512);
  for(let y=0;y<512;y++) for(let x=0;x<1024;x++) pixels[y*1024+x]=remap[rows[y*stride+1+x]];
  const file=Buffer.concat([colors,shadow,pixels]);
  fs.writeFileSync(path.join(dir,id+'.bin'),file);
  console.log('og/'+id+'.bin',file.length,'bytes');
}

(async()=>{
  if(first===0) await alphabet();
  for(let id=first;id<=last;id++) await background(id);
})().finally(()=>fs.rmSync(temp,{recursive:true,force:true}));
