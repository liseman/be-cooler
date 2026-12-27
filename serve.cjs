const http=require('node:http'),fs=require('node:fs'),{DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(':memory:');
const DB={prepare(query){const stmt=db.prepare(query);return {args:[],bind(...args){this.args=args;return this},run(){return {meta:stmt.run(...this.args)}},first(){return stmt.get(...this.args)||null},execute(){return stmt.columns().length?{results:stmt.all(...this.args)}:this.run()}}},batch:arr=>arr.map(s=>s.execute())};
const ASSETS={fetch:r=>{
 let name=decodeURIComponent(new URL(r.url).pathname);
 if(name==='/')name='/index.html';if(name==='/play')name='/play.html';if(name==='/stats')name='/stats.html';
 if(!/^\/[a-zA-Z0-9_.\/-]+$/.test(name)||name.includes('..')||name==='/_worker.js'||!fs.existsSync('site'+name)||!fs.statSync('site'+name).isFile())return new Response('Missing',{status:404});
 const mime={mp3:'audio/mpeg',html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',bin:'application/octet-stream',svg:'image/svg+xml',png:'image/png',webp:'image/webp',ttf:'font/ttf',woff:'font/woff'};
 return new Response(fs.readFileSync('site'+name),{headers:{'content-type':mime[name.split('.').pop()]||'text/plain'}})
}};
http.createServer(async(req,res)=>{
 try{
 const chunks=[];for await(const c of req)chunks.push(c);
 const call=new Function(fs.readFileSync('site/_worker.js','utf8').split('export default')[0]+'\nreturn serve;')();
 const r=await call(new Request('http://'+req.headers.host+req.url,{headers:req.headers,method:req.method,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),{DB,ASSETS},{});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 }catch(e){console.error(e);res.writeHead(500);res.end('Failed')}
}).listen(8357,'127.0.0.1',()=>console.log('http://127.0.0.1:8357/'));
