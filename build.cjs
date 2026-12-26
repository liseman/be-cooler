const fs=require('node:fs');
const files=['site/game.js','site/ink.js','png.js','backend.js','edge.js'];
fs.copyFileSync('png.js','site/png.js');
fs.writeFileSync('site/_worker.js',files.map(f=>fs.readFileSync(f,'utf8')).join('\n'));
const render=new Function(files.slice(0,3).map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\nreturn async env=>bcEncodePNG(await renderCard(env,"https://game.example",roast({art:0,style:0,mix:START,seed:4,number:1})))')();
render({ASSETS:{fetch:r=>new Response(fs.readFileSync('site'+new URL(r.url).pathname))}}).then(img=>fs.writeFileSync('site/poster.png',img));
