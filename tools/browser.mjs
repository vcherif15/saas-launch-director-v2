// Local server + headless Chrome sessions + sub-frame averaging. Used by every tool.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import{execSync}from'node:child_process';
import puppeteer from'puppeteer-core';import sharp from'sharp';
export const SKILL=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
sharp.concurrency(1);
export function chrome(){const c=[process.env.CHROME,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'];
  for(const base of[path.join(os.homedir(),'.cache/ms-playwright'),path.join(os.homedir(),'Library/Caches/ms-playwright')])if(fs.existsSync(base))for(const d of fs.readdirSync(base).sort().reverse())c.push(path.join(base,d,'chrome-linux/chrome'),path.join(base,d,'chrome-headless-shell-linux64/chrome-headless-shell'),path.join(base,d,'chrome-linux64/chrome'),path.join(base,d,'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'));
  const f=c.find(x=>x&&fs.existsSync(x));if(!f)throw Error('No Chrome found. Set CHROME=/path/to/chrome, or: npx @puppeteer/browsers install chrome-headless-shell@stable');return f}
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf','.wav':'audio/wav','.mp3':'audio/mpeg','.mp4':'video/mp4'};
export function clipsOf(dir){const o={},b=path.join(dir,'clips');if(fs.existsSync(b))for(const n of fs.readdirSync(b)){const f=path.join(b,n,'clip.json');if(fs.existsSync(f))o[n]=JSON.parse(fs.readFileSync(f))}return o}
export function serve(dir,port=0){dir=path.resolve(dir);const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);let f;
    if(u==='/clips.json'){r.setHeader('content-type','application/json');return r.end(JSON.stringify(clipsOf(dir)))}
    if(u==='/'||u==='/film.html')f=path.join(SKILL,'engine/film.html');else if(u.startsWith('/engine/'))f=path.join(SKILL,'engine',path.normalize(u.slice(8)));else if(u.startsWith('/p/'))f=path.join(dir,path.normalize(u.slice(3)));
    if(!f||(!f.startsWith(dir)&&!f.startsWith(SKILL))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}
    r.setHeader('content-type',MIME[path.extname(f).toLowerCase()]||'application/octet-stream');r.setHeader('cache-control','no-store');fs.createReadStream(f).pipe(r)});
  return new Promise(ok=>srv.listen(port,'127.0.0.1',()=>ok({srv,url:`http://127.0.0.1:${srv.address().port}/film.html`})))}
export async function session(url,{scale=1,film='film.js'}={}){const b=await puppeteer.launch({executablePath:chrome(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--force-color-profile=srgb','--disable-lcd-text','--font-render-hinting=none','--disable-background-timer-throttling','--mute-audio'],protocolTimeout:120000});
  const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.setViewport({width:1920,height:1080,deviceScaleFactor:scale});await p.goto(url+'?film='+film,{waitUntil:'load'});
  await p.waitForFunction('window.ready||window.failed',{timeout:90000,polling:50});const bad=await p.evaluate('window.failed');if(bad){await b.close();throw Error('film.js: '+bad)}
  const d=await p.evaluate(()=>({w:film.w,h:film.h,fps:film.fps,dur:film.dur,shutter:film.shutter??.5,grain:film.grain??1.2}));if(d.w!==1920||d.h!==1080)await p.setViewport({width:d.w,height:d.h,deviceScaleFactor:scale});
  const cdp=await p.createCDPSession();const raw=async()=>Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true})).data,'base64');
  return{b,p,d,errs,seek:t=>p.evaluate(t=>film.seek(t).then(()=>new Promise(r=>requestAnimationFrame(()=>r()))),t),shot:async t=>{if(t!=null)await p.evaluate(t=>film.seek(t),t);return raw()},speed:t=>p.evaluate((t,dt)=>film.speed(t,dt),t,d.shutter/d.fps),close:()=>b.close()}}
const LIN=new Float32Array(256);for(let i=0;i<256;i++)LIN[i]=Math.pow(i/255,2.2);
const OUT=new Uint8Array(65537),FR=new Float32Array(65537);for(let i=0;i<=65536;i++){const v=255*Math.pow(i/65536,1/2.2);OUT[i]=v;FR[i]=v-Math.floor(v)}
const NOISE=new Float32Array(1<<20);{let s=1;for(let i=0;i<NOISE.length;i++){s=(s*16807)%2147483647;const a=s/2147483647;s=(s*16807)%2147483647;NOISE[i]=a+s/2147483647-1}}
// one output frame: averages N sub-frames in linear light, N from the real screen speed
export async function frame(s,n,{maxSub=16,scale=1}={}){const{fps,shutter,grain,dur}=s.d,t=n/fps;const v=maxSub>1?await s.speed(t)*scale:0;const N=v<1.2?1:Math.min(maxSub,Math.max(3,Math.ceil(v/5)));
  let acc,info;for(let i=0;i<N;i++){const buf=await s.shot(Math.min(dur-1e-4,t+(N>1?i/N*shutter/fps:0)));const r=await sharp(buf).removeAlpha().raw().toBuffer({resolveWithObject:true});info=r.info;if(!acc)acc=new Float32Array(r.data.length);const d=r.data;for(let j=0;j<d.length;j++)acc[j]+=LIN[d[j]]}
  const out=Buffer.allocUnsafe(acc.length),k=65536/N,off=(n*7919*13)%NOISE.length,m=NOISE.length-1;const g=grain;
  for(let j=0,q=0;j<acc.length;j+=3,q++){const nz=NOISE[(q+off)&m]*g;for(let c=0;c<3;c++){const x=Math.min(65536,acc[j+c]*k)|0;const v=OUT[x]+FR[x]+nz;out[j+c]=v<0?0:v>255?255:v+.5}}
  return{data:out,info,N,v}}
export const jpg=(f,q=96)=>sharp(f.data,{raw:{width:f.info.width,height:f.info.height,channels:3}}).jpeg({quality:q,chromaSubsampling:'4:4:4'}).toBuffer();
export async function pool(n,url,opt,jobs,work,tick){const free=os.freemem()/1e9;n=Math.max(1,Math.min(n,jobs.length,Math.floor((free+1.5)/.7)));let i=0,done=0;const run=async()=>{const s=await session(url,opt);try{while(i<jobs.length){const j=i++;await work(s,jobs[j],j);tick?.(++done,jobs.length)}}finally{await s.close()}};await Promise.all(Array.from({length:n},run))}
export async function contact(cells,file,{cols=6,label=true,w=480}={}){if(!cells.length)return;const im=await Promise.all(cells.map(async c=>({l:c.label,b:await sharp(c.buf).resize({width:w}).toBuffer({resolveWithObject:true})})));const h=im[0].b.info.height,L=label?22:0,g=4,rows=Math.ceil(im.length/cols);
  const W=cols*(w+g)-g,H=rows*(h+L+g)-g;await sharp({create:{width:W,height:H,channels:3,background:'#222'}}).composite(im.flatMap((c,i)=>{const x=(i%cols)*(w+g),y=Math.floor(i/cols)*(h+L+g);return[{input:c.b.data,left:x,top:y+L},...(L?[{input:Buffer.from(`<svg width="${w}" height="${L}"><text x="4" y="16" font-family="sans-serif" font-size="14" fill="#ffd84a">${String(c.l).replace(/[<&]/g,'')}</text></svg>`),left:x,top:y}]:[])]})).jpeg({quality:86}).toFile(file)}
export const sh=(c,o={})=>execSync(c,{stdio:'pipe',maxBuffer:1<<28,...o}).toString();
