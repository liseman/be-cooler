const fs=require('node:fs'),z=require('node:zlib');
const read=f=>fs.readFileSync(f,'utf8');
const files=['site/game.js','site/ink.js','png.js','site/life.js','site/zingers.js','backend.js','edge.js'];
fs.copyFileSync('png.js','site/png.js');
fs.writeFileSync('site/_worker.js',files.map(read).join('\n'));
// Use the actual island renderer for the game preview, including the two choice platforms.
const scene=new Function(read('site/toys.js')+'\n'+read('site/island.js')+'\nreturn lifeScene;')();
const width=1024,height=512;
const chunk=(label,bytes)=>{
 const p=Buffer.alloc(12+bytes.length);p.writeUInt32BE(bytes.length);p.write(label,4);bytes.copy(p,8);
 p.writeUInt32BE(z.crc32(p.subarray(4,-4)),p.length-4);return p;
};
const raster={
 createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
 putImageData(img){
   const rows=Buffer.alloc(height*(width*3+1));
   for(let y=0;y<height;y++)for(let x=0;x<width;x++)for(let c=0;c<3;c++){
     const i=((y*2)*width*2+x*2)*4+c,p=img.data,stride=8*width;
     rows[y*(width*3+1)+1+x*3+c]=(p[i]+p[i+4]+p[i+stride]+p[i+stride+4]+2)>>2;
   }
   const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(width);ihdr.writeUInt32BE(height,4);ihdr[8]=8;ihdr[9]=2;
   fs.writeFileSync('site/poster.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),chunk('IDAT',z.deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]));
 }
};
scene({width:width*2,height:height*2,getContext:mode=>mode==='2d'?raster:null}).render({
 time:0,heat:.47,angle:.18,items:['cow',null,'bike',null,'tv',null,'dog'],options:['yacht','disco']
});
