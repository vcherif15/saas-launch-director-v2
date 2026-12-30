#!/usr/bin/env node
// ld: the one command. node tools/ld.mjs <cmd> <project> [--flags]
import fs from'node:fs';import path from'node:path';import os from'node:os';import{execFileSync}from'node:child_process';
const[,,cmd,dirA,...rest]=process.argv;const has=k=>rest.includes('--'+k),opt=(k,d)=>{const i=rest.indexOf('--'+k);return i<0?d:rest[i+1]};
const HELP=`ld <cmd> <project>
  doctor                      check node, chrome, ffmpeg, python
  new <project> []   start a blank project
  play <project>              scrub it in a browser
  look <project> 1.2,3.4      full-size frames, motion blur on, into out/look.jpg
  sheet <project> [--every .5]    whole film at a glance: out/sheet.jpg
  strip <project> [--cut 3]   the frames BETWEEN shots, around every cut: out/strips.jpg
  gate <project>              anti-slop checks, measured. exit 1 on FAIL
  sound <project>             score + effects + voice -> out/mix.wav
  teaser <project>            first 5 s with sound -> out/teaser.mp4
  render <project> [--from s --to s] [--draft]  -> out/film.mp4`;
if(!cmd||cmd==='help'){console.log(HELP);process.exit(0)}
const SK=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');const py=process.env.PYTHON||'python3';
if(cmd==='doctor'){const r=[];const t=(n,f)=>{try{r.push(['ok  ',n,f()])}catch(e){r.push(['FAIL',n,e.message.split('\n')[0]])}};
  t('node',()=>{if(+process.versions.node.split('.')[0]<18)throw Error('need 18+');return process.versions.node});t('npm packages',()=>{if(!fs.existsSync(path.join(SK,'node_modules/sharp')))throw Error('run: npm install (in the skill folder)');return'sharp, puppeteer-core'});
  try{const m=await import('./browser.mjs');t('chrome',m.chrome)}catch(e){r.push(['FAIL','chrome',e.message.split('\n')[0]])}
  t('ffmpeg',()=>execFileSync('ffmpeg',['-version']).toString().split('\n')[0].slice(0,40));t('python numpy scipy',()=>execFileSync(py,['-c','import numpy,scipy;print(numpy.__version__,scipy.__version__)']).toString().trim());
  t('voice (optional)',()=>{try{execFileSync(py,['-c','import kokoro_onnx'],{stdio:'pipe'});return'kokoro'}catch{return'not installed: pip install kokoro-onnx soundfile, only if the film has a voice'}});
  r.forEach(x=>console.log(...x));const ok=!r.some(x=>x[0]==='FAIL');console.log(ok?'DOCTOR OK':'DOCTOR FAILED');process.exit(ok?0:1)}
if(!dirA){console.log(HELP);process.exit(1)}const dir=path.resolve(dirA),out=path.join(dir,'out');
if(cmd==='new'){if(fs.existsSync(path.join(dir,'film.js'))){console.error('already has film.js: '+dir);process.exit(1)}fs.mkdirSync(out,{recursive:true});const n=opt('template','');const T=path.join(SK,'templates');const f=n?fs.readdirSync(T).find(x=>x.startsWith(n)&&x.endsWith('.js')):'00-blank.js';if(!f){console.error('no template '+n);process.exit(1)}
  fs.copyFileSync(path.join(T,f),path.join(dir,'film.js'));for(const d of['assets','clips'])if(fs.existsSync(path.join(T,d)))fs.cpSync(path.join(T,d),path.join(dir,d),{recursive:true,filter:s=>true});fs.copyFileSync(path.join(SK,'references/treatment.md'),path.join(dir,'treatment.md'));console.log('created '+dir+' from '+f+'\nnext: fill treatment.md BEFORE touching film.js');process.exit(0)}
const B=await import('./browser.mjs');fs.mkdirSync(out,{recursive:true});const{srv,url}=await B.serve(dir,cmd==='play'?+opt('port',4173):0);const N=+opt('workers',Math.max(1,Math.min(7,os.cpus().length-1)));const film=opt('film','film.js');
const info=async()=>{const s=await B.session(url,{scale:.25,film});const d=await s.p.evaluate(()=>film.dump());await s.close();fs.writeFileSync(path.join(out,'film.json'),JSON.stringify(d));return d};
const bye=c=>{srv.close();process.exit(c||0)};const range=(a,b,st)=>{const r=[];for(let t=a;t<b-1e-6;t+=st)r.push(+t.toFixed(4));return r};
try{
if(cmd==='play'){console.log(url+'?play=1   (ctrl-c to stop)');await new Promise(()=>{})}
else if(cmd==='info'){await info();bye()}
else if(cmd==='look'){const ts=rest[0].split(',').map(Number),c=[];await B.pool(Math.min(N,ts.length),url,{film},ts,async(s,t,i)=>{const f=await B.frame(s,Math.round(t*s.d.fps),{maxSub:16});c[i]={label:`t=${t}  sub-frames ${f.N}`,buf:await B.jpg(f)}});await B.contact(c,path.join(out,'look.jpg'),{cols:ts.length>1?2:1,w:ts.length>1?+opt('w',960):1600});console.log('out/look.jpg')}
else if(cmd==='sheet'){const d=await info(),st=+opt('every',d.dur>40?1:.5),ts=range(+opt('from',0),+opt('to',d.dur),st),c=[];await B.pool(N,url,{scale:.25,film},ts,async(s,t,i)=>{c[i]={label:t.toFixed(2)+'s',buf:await s.shot(t)}});await B.contact(c,path.join(out,'sheet.jpg'),{cols:+opt('cols',6),w:+opt('w',360)});console.log('out/sheet.jpg  '+c.length+' frames')}
else if(cmd==='strip'){const d=await info();let cs=d.cuts;if(has('cut'))cs=[cs[+opt('cut')-1]];const jobs=[],c=[];const st=+opt('step',3)/d.fps;cs.forEach((k,i)=>{for(let j=-3;j<=4;j++)jobs.push({t:Math.max(0,Math.min(d.dur-.04,k.t+j*st)),l:j===-3?`${k.kind} ${k.t.toFixed(2)}s`:(j*st).toFixed(2),i:jobs.length})});
  await B.pool(N,url,{scale:.25,film},jobs,async(s,j)=>{const f=await B.frame(s,Math.round(j.t*d.fps),{maxSub:8,scale:.25});c[j.i]={label:j.l,buf:await B.jpg(f)}});await B.contact(c,path.join(out,'strips.jpg'),{cols:8,w:+opt('w',300)});console.log('out/strips.jpg  '+cs.length+' cuts, step '+(st*1000|0)+' ms')}
else if(cmd==='gate'){const{gate}=await import('./gate.mjs');const ok=await gate({B,url,dir,out,info,N,film,json:has('json')});bye(ok?0:1)}
else if(cmd==='sound'){await info();console.log(execFileSync(py,[path.join(SK,'tools/sound.py'),'mix',dir],{stdio:['ignore','pipe','inherit']}).toString().trim())}
else if(cmd==='render'||cmd==='teaser'){const d=await info(),draft=has('draft'),sc=draft?.5:1,a=+opt('from',0),b=Math.min(d.dur,+opt('to',cmd==='teaser'?5:d.dur)),fr=path.join(out,draft?'.draft':'.frames');if(!has('keep')&&!has('from'))fs.rmSync(fr,{recursive:true,force:true});fs.mkdirSync(fr,{recursive:true});
  const T0=Date.now(),jobs=[];for(let n=Math.round(a*d.fps);n<Math.round(b*d.fps);n++)jobs.push(n);let sub=0,last=0;
  await B.pool(N,url,{scale:sc,film},jobs,async(s,n)=>{const f=await B.frame(s,n,{maxSub:draft?6:+opt('sub',20),scale:sc});sub+=f.N;fs.writeFileSync(path.join(fr,String(n).padStart(5,'0')+'.jpg'),await B.jpg(f))},(k,m)=>{if(k/m-last>.2){last=k/m;console.log(`${k}/${m} frames ${((Date.now()-T0)/1000).toFixed(0)}s`)}});
  if(!has('mute'))execFileSync(py,[path.join(SK,'tools/sound.py'),'mix',dir],{stdio:['ignore','ignore','inherit']});const wav=path.join(out,'mix.wav'),mp4=path.join(out,cmd==='teaser'?'teaser.mp4':draft?'draft.mp4':'film.mp4');const full=cmd==='render';const from=full&&fs.existsSync(path.join(fr,'00000.jpg'))?0:a;const end=full&&from===0?fs.readdirSync(fr).length/d.fps:b;
  execFileSync('ffmpeg',['-y','-v','error','-framerate',String(d.fps),'-start_number',String(Math.round(from*d.fps)),'-i',path.join(fr,'%05d.jpg'),...(has('mute')?[]:['-ss',String(from),'-i',wav]),'-t',String(end-from),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf',draft?'23':'16','-preset',draft?'veryfast':'medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',...(has('mute')?[]:['-c:a','aac','-b:a','256k',...(end<d.dur-.01?['-af',`afade=t=out:st=${end-from-.35}:d=0.35`]:[])]),'-movflags','+faststart',mp4]);
  console.log(`${path.relative(dir,mp4)}  ${jobs.length} frames, ${(sub/jobs.length).toFixed(1)} sub-frames each, ${((Date.now()-T0)/1000).toFixed(0)}s`)}
else{console.log(HELP);bye(1)}
}catch(e){console.error('ERROR '+e.message);bye(1)}
bye();
