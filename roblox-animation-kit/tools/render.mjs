// Usage: node tools/render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [jpeg-quality]
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [,, outdir, spec, stepArg='1', qualityArg='0.94'] = process.argv;
if (!outdir || !spec) throw new Error('Usage: node tools/render.mjs <outdir> <frame-range> [step] [quality]');
const step=Number(stepArg), quality=Number(qualityArg);
if (!Number.isInteger(step)||step<1||!Number.isFinite(quality)||quality<=0||quality>1) throw new Error('Invalid step or JPEG quality');
const frames=[];
for(const part of spec.split(',')){
  if(/^\d+-\d+$/.test(part)){const [a,b]=part.split('-').map(Number);if(b<a)throw new Error(`Invalid frame range: ${part}`);for(let f=a;f<=b;f+=step)frames.push(f);}
  else if(/^\d+$/.test(part))frames.push(Number(part)); else throw new Error(`Invalid frame spec: ${part}`);
}
if(!frames.length)throw new Error('No frames requested');
const root=path.resolve(process.env.WEB||'web');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8'};
const server=http.createServer((req,res)=>{
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end('Bad request');return;}
  const target=path.resolve(root,'.'+pathname);
  if(target!==root&&!target.startsWith(root+path.sep)){res.writeHead(403).end('Forbidden');return;}
  fs.stat(target,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end('Not found');return;}res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Content-Length':st.size,'Cache-Control':'no-store'});fs.createReadStream(target).pipe(res);});
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
let browser;
try{
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  page.on('console',m=>{if(m.type()==='error')console.error('PAGE:',m.text());});
  page.on('pageerror',e=>console.error('PAGE ERROR:',e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.ready||window.err,null,{timeout:120000});
  const pageError=await page.evaluate(()=>window.err||null);if(pageError)throw new Error(`Renderer failed: ${pageError}`);
  fs.mkdirSync(outdir,{recursive:true});const start=Date.now();
  for(let i=0;i<frames.length;i++){
    const f=frames[i],file=path.join(outdir,`f${String(f).padStart(4,'0')}.jpg`);
    if(process.env.RESUME==='1'&&fs.existsSync(file))continue;
    const data=await page.evaluate(([frame,q])=>{window.renderFrame(frame);return document.getElementById('c').toDataURL('image/jpeg',q);},[f,quality]);
    fs.writeFileSync(file,Buffer.from(data.slice(data.indexOf(',')+1),'base64'));
    if((i+1)%60===0||i===frames.length-1)console.log(`Rendered ${i+1}/${frames.length} frames`);
  }
  console.log(`Finished ${frames.length} frames in ${((Date.now()-start)/1000).toFixed(1)}s`);
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
