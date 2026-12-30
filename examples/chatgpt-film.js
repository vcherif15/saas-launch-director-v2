// ChatGPT 6.3 Alpha, 30 s concept film. Placeholder claims.
// Thread: the box you ask in. It becomes every place in the film and is the last thing left.
const INK='#0d0d0d',PAPER='#ffffff',FOG='#f4f4f4',BLUE='#0a84ff';
const send=`<div style="width:76px;height:76px;border-radius:50%;background:${INK};display:grid;place-items:center"><i style="width:15px;height:15px;border:solid #fff;border-width:4.500px 0 0 4.500px;transform:translateY(5px) rotate(45deg);position:absolute"></i><i style="position:absolute;width:4.500px;height:26px;background:#fff;border-radius:2px;transform:translateY(2px)"></i></div>`;
export default {title:'ChatGPT 6.3 Alpha',w:1920,h:1080,fps:30,dur:30,lit:.55,
brand:{ink:INK,ground:'#fbfbfa',accent:BLUE,display:'Figtree',text:'Figtree',weight:500,track:-.045,shade:'#14161a'},
build(f,{rnd}){
  f.score({mood:'pulse',bpm:120,key:'D',turn:7,end:27.5});
  // 1 ASK 0-2.7: a sentence so close it is only letters, then the small box it was typed in
  const a=f.shot('ask',0,2.8),cam=f.cam;
  const box=a.box({id:'composer',w:860,h:124,r:62,bg:PAPER,lift:.8,html:`<div style="position:absolute;right:24px;top:24px" class="send">${send}</div>`});
  const line=a.type('Plan our summer launch',{id:'ask',size:46,weight:450,track:-.02,by:'glyph',x:-372,ax:0,z:2,sharp:1,bleed:1}).enter(.06,'type',{step:.05,caret:BLUE});
  cam.base.z=1452;cam.base.x=-262;cam.to(.1,1.25,{x:-18},'soft').to(.95,1.3,{z:0,x:0},'carry');
  for(let i=0;i<22;i++)if('Plan our summer launch'[i]!==' ')f.sfx(.08+i*.056,'key',{gain:.8,pan:(rnd(i)-.5)*.3});
  f.sfx(1.25,'breath',{gain:.7});
  const ptr=a.pointer({id:'you',hand:1,x:620,y:420,scale:1}).live(1.3,2.9);ptr.go(1.55,372,18,.7);ptr.press(2.36,box.q('.send')[0]);
  // 2 PILE 2.6-7: every answer comes back as another job for you
  const p=f.shot('pile',2.55,7.12),bub=(id,t,x,y,z,txt,o={})=>{const w=txt.length*25+96,b=p.box({id,w,h:104,r:52,bg:o.bg||'#ececec',ink:o.ink||INK,x,y,z,rz:o.rz||0,ui:1,bleed:z>200,html:`<div style="height:100%;display:grid;place-items:center;font-size:46px;letter-spacing:-.02em;font-weight:450;white-space:nowrap">${txt}</div>`,lift:z>100?1.4:.35,cls:'bub'});
      b.live(t,7.12).from(t,.55,{y:y+420,rz:(o.rz||0)+(o.kick||9)},'land').from(t,.1,{o:0},'creep');f.sfx(t+.1,'pop',{gain:.75+rnd(t)*.3,pan:x/1400});return b};
  const first=bub('b0',2.58,0,392,0,'Plan our summer launch');box.until(2.6);first.c.innerHTML='';line.live(0,7.12).to(2.58,.6,{y:392,x:-line.W/2},'carry');f.cues.pop();f.sfx(2.6,'air',{gain:.6});
  first.tr={};Object.assign(first.base,{x:0,y:392,rz:0,o:1,w:860,h:124,r:62,bg:[255,255,255,1]});Object.assign(first.base,{y:0});first.to(2.58,.6,{y:392,w:646,h:104,r:52,bg:'#ececec'},'carry');f.cut(2.6,'become',[box,first],'sending turns the box into a message');
  const L=[first,line,bub('b1',3.25,-430,286,0,'now make it shorter',{rz:-2}),bub('b2',3.75,330,276,20,'add the numbers',{rz:2,kick:-10}),bub('b3',4.25,-120,168,40,'no, the other numbers',{rz:-1.5,bg:INK,ink:'#fff'}),
    bub('b4',4.62,560,150,10,'put it in slides',{rz:3}),bub('b5',4.9,-640,140,-20,'wrong logo',{rz:-5}),bub('b6',5.12,240,44,60,'now an email version',{rz:4,kick:-14}),bub('b7',5.32,-420,30,30,'shorter again',{rz:-3,bg:INK,ink:'#fff'}),
    bub('b8',5.5,-60,-80,80,'and send it to Maya',{rz:2})];
  const far=[bub('f1',4.0,-900,-60,-1500,'which file',{rz:4}),bub('f2',4.8,1050,-120,-1700,'any update',{rz:-5}),bub('f3',5.3,-1250,-420,-1900,'and French',{rz:3})];const near=[bub('n1',4.4,-560,330,760,'can you also',{rz:-8}),bub('n2',5.2,560,250,700,'one more thing',{rz:7,bg:'#ffffff'})];near.forEach((b,i)=>b.creep(4.3,2.7,{x:b.get('x',7)+(i?50:-60)}));
  cam.to(2.6,.9,{y:230,z:330},'carry').to(3.6,2.2,{y:88,z:-100},'soft').to(5.2,.9,{y:-60,z:-380},'strike');cam.to(3.9,.8,{ap:.55},'soft');
  const more=p.type('Every answer was more work',{id:'more',size:104,y:-400,z:0,sharp:1}).enter(5.2,'cool',{step:.05});
  // turn 6.5-7: one beat of air, all of it goes into one point
  const dot=f.box({id:'dot',w:120,h:120,r:60,bg:INK,x:0,y:-60,clip:true}).live(6.95,7.6);
  more.leave(6.52,'blur',{step:.012});f.gather([...L,...near,...far],dot,6.42,{d:.44,step:.012,early:-.1,why:'all the follow-ups were one job'});f.sfx(6.96,'suck');
  // 3 NAME 7-10.5: the point opens; the number is the one thing that is far too big
  const n=f.shot('name',7,10.6);cam.set(6.98,{x:0,y:0,z:0,ap:0});dot.base.y=0;
  const night=n.box({id:'night',w:1960,h:1110,bg:INK,z:-10,r:0,html:'',clip:false}).live(7,14.8);
  Object.assign(night.base,{w:120,h:120,r:60});night.to(7,.42,{w:1990,h:1130,r:0},'strike');f.sfx(7,'slam');f.cut(7.02,'flood',[dot,night],'the point opens into the room');dot.until(7.03);
  const six=n.type('6.3',{id:'six',size:1180,weight:600,track:-.075,by:'char',lh:.9,grad:['#ffffff','#d9dde6','#ffffff','#f1ece6'],drift:.09,bleed:1,y:-10}).enter(7.05,'slot',{d:.7,step:.09});
  six.creep(7.1,1.6,{s:1.05});
  const dotU=six.units[1].el,DX=66,DY=338;
  const mk=n.img('/p/assets/blossom-w.svg',{id:'mark',over:'six',w:200,h:200,fit:'contain',clip:false,z:40,x:DX,y:DY,sharp:1}).live(7.92,14.9);
  mk.from(7.92,.5,{s:.86,rz:-220},'strike');six.on(t=>{dotU.style.visibility=t>7.92&&t<8.98?'hidden':'visible'});f.sfx(7.95,'snap',{gain:.7});
  const gpt=n.type('ChatGPT',{id:'gpt',size:150,weight:500,color:'#fff',z:1}),alpha=n.type('Alpha',{id:'alpha',size:150,weight:500,color:'#8e8e93',z:1});
  const k=150/1180,wS=six.W*k,gap=44,mw=132,tot=mw+gap+gpt.W+gap+wS+gap+alpha.W,x0=-tot/2;const X={m:x0+mw/2,g:x0+mw+gap+gpt.W/2,s:x0+mw+gap*2+gpt.W+wS/2,a:x0+mw+gap*3+gpt.W+wS+alpha.W/2};
  six.to(8.62,.72,{x:X.s,y:0,s:k},'pull');mk.to(8.5,.84,{x:X.m,s:mw/200,rz:-540},'pull').to(8.5,.84,{y:0},'glide');Object.assign(gpt.base,{x:X.g});Object.assign(alpha.base,{x:X.a});
  gpt.live(8.95,10.6).enter(9.14,'track',{d:.55});alpha.live(9,10.6).enter(9.3,'rise',{});f.sfx(8.95,'thud',{gain:.7});f.sfx(9.2,'glass',{gain:.8});
  f.cut(8.8,'scale',[six,mk],'the giant number becomes a word in its own name');
  cam.creep(9.3,1.2,{z:60});
  // 4 WALK AWAY 10.4-14.5: the black room was a panel on a desk; you leave, it stays
  const w=f.shot('walk',10.4,14.8);f.ground(10.3,'#e9e8e4');cam.set(10.35,{z:0});
  const PX=250,PY=40;night.to(10.4,.85,{w:900,h:620,r:36,x:PX,y:PY,lift:1.6},'pull');f.cut(10.6,'reveal',[night,mk],'the room was only its working panel');f.sfx(10.55,'breath');f.sfx(11.05,'card',{gain:.6});
  [six,gpt,alpha].forEach(t=>t.to(10.4,.5,{s:t.get('s',10.3)*.5,x:PX-60+t.get('x',10.3)*.5,y:PY},'pull').to(10.45,.3,{o:0},'soft').until(10.85));
  mk.to(10.4,.85,{x:PX-370,y:PY-230,s:.31,rz:-900},'pull');
  const rowsH=['Read 14 interviews','Wrote the page','Cut the film','Booked the send'].map(t=>`<div class="row" style="display:flex;align-items:center;gap:26px;height:92px;border-top:1.500px solid #2a2a2a;font-size:38px;letter-spacing:-.02em;color:#f3f3f3"><span class="tk" style="width:38px;height:38px;border-radius:50%;background:#fff;display:grid;place-items:center"><i style="width:15px;height:8px;border:solid #0d0d0d;border-width:0 0 4px 4px;transform:rotate(-45deg) translate(1px,-2px)"></i></span>${t}</div>`).join('');
  const log=w.box({id:'log',w:780,h:380,x:PX,y:PY+70,z:8,ui:1,clip:false,html:rowsH});log.live(10.95,14.8);
  log.q('.row').forEach((r,i)=>{const t=[11.0,11.5,12.5,13.25][i];r.from(t,.55,{y:44},'strike').from(t,.25,{o:0},'soft')});log.q('.tk').forEach((r,i)=>{const t=[11.3,12.0,13.0,13.75][i];r.from(t,.4,{s:0},'land');f.sfx(t+.05,'switch',{gain:.6,pan:.25})});
  const hrs=w.type('2 h 14 min',{id:'clock',size:38,weight:450,track:-.01,color:'#9b9ba0',x:PX+388,y:PY-230,ax:1,z:8,by:'word'}).live(11,14.8).enter(11.05,'slot',{step:.05});
  [['5',12.0],['7',13.0]].forEach(([v,t])=>hrs.swap(t,0,v,{d:.4}));[['02',12.0],['38',13.0]].forEach(([v,t])=>hrs.swap(t,2,v,{d:.4}));
  const away=w.type('Now\nwalk away',{id:'away',size:124,align:'left',ax:0,x:-800,y:-20,lh:1.02}).live(11,14.8).enter(11.2,'mask',{step:.09,d:.7});
  const you=w.pointer({id:'you2',hand:1,x:330,y:150,z:150}).live(10.9,14.9);you.press(11.5,null,{sound:'tap'});you.float('y',7,.55);you.to(12.1,2.2,{x:1500},'glide').to(12.1,2.2,{y:-120},'soft').to(12.6,1.4,{s:1.9,z:260},'soft');
  const cup=w.box({id:'edge',w:760,h:460,r:40,bg:'#ffffff',x:-760,y:470,z:620,rz:-14,lift:2,bleed:1}).live(10.7,14.7);cup.from(10.5,1.2,{y:900},'carry').creep(11.5,3,{x:-700,rz:-11});cam.to(10.7,.5,{ap:.7},'soft');
  cam.creep(11,3.3,{z:90,x:20});
  // 5 OUTSIDE 14.5-17.5: the camera leaves with you. Real footage, cut on the beat
  const OX=2500,o=f.shot('outside',14.1,18),full={w:1960,h:1104,x:0,y:0,z:0,bleed:1};
  f.travel(14.05,{x:OX,z:60,ap:0},{d:.8,e:'pull',with:['you2','run'],kind:'follow',why:'the camera leaves the desk with the hand'});f.sfx(14.45,'whip');
  const run=o.clip('run',{id:'run',...full,x:OX,in:.2}).live(14.1,15.75);run.creep(14.1,1.7,{s:1.1});
  const go=o.type('Go outside',{id:'go',size:250,weight:600,color:'#fff',x:OX,y:-235,z:5,track:-.055}).enter(14.62,'rise',{step:.1,d:.6});go.until(15.75);
  cam.set(15.75,{x:0,z:0});const wheel=o.clip('wheel',{id:'wheel',...full,in:.6}).live(15.75,16.35);wheel.base.s=1.25;wheel.to(15.75,.7,{s:1.04,rz:-3},'strike');const pan=o.clip('pan',{id:'pan',...full,in:.5}).live(16.35,17);pan.base.rz=5;pan.base.s=1.22;pan.to(16.35,.7,{s:1.05,rz:0},'strike');
  f.cut(15.75,'strike',['run'],'sun to spokes, on the beat').cut(16.35,'match',['wheel','pan'],'round wheel, round pan');f.sfx(15.75,'shutter').sfx(16.35,'tap',{gain:.9});
  // 6 DONE 17-22.4: the last shot of your day is the picture on the finished page
  const d=f.shot('done',17,22.6);const PW=820,PH=560;
  const page=d.box({id:'page',w:PW,h:PH,r:26,bg:PAPER,x:-120,y:60,z:0,ry:-14,rx:4,lift:2,ui:1,html:`<div style="position:absolute;left:44px;right:44px;top:388px;display:flex;justify-content:space-between;align-items:center"><div style="font-size:54px;font-weight:600;letter-spacing:-.045em;line-height:1">Summer<br>starts here</div><div class="cta" style="background:${INK};color:#fff;font-size:30px;padding:18px 32px;border-radius:40px;font-weight:500">Shop the drop</div></div>`}).live(17.9,22.6);
  const surf=d.clip('surf',{id:'surf',w:PW,h:350,x:0,y:-105,z:6,r:26,in:.3,pos:'50% 62%'}).live(17,22.6);
  // surf starts full frame, then lands as the page picture (same plane as the page)
  const pg=[-120,60],R=Math.PI/180;surf.base.x=pg[0]+(-0)*Math.cos(14*R);surf.base.y=pg[1]-105;surf.base.ry=-14;surf.base.rx=4;surf.base.z=5;f.reveal(surf,17.55,{d:.95,from:17,why:'the wave you were on is the hero picture of the page'});f.cut(17,'cut',['pan'],'fire to water, on the beat');f.sfx(17,'thud',{gain:.55});f.sfx(17.75,'breath');f.sfx(18.4,'card');
  f.ground(17.2,'#dfe7ea');page.from(17.95,.6,{o:0},'soft').from(17.95,.8,{s:.9},'strike');page.q('.cta')[0].from(18.6,.5,{s:0},'land');
  const phone=d.box({id:'phone',w:300,h:610,r:48,bg:INK,x:520,y:70,z:260,ry:-20,lift:2.4,html:''}).live(18.3,22.6);const ph=d.clip('run',{id:'reel',w:276,h:586,r:38,x:520,y:70,z:262,ry:-20,in:1,pos:'48% 50%'}).live(18.3,22.6);[phone,ph].forEach(x=>x.from(18.3,.9,{y:1000,rz:12},'land'));f.sfx(18.75,'tap',{pan:.4});
  const mail=d.box({id:'mail',w:520,h:330,r:26,bg:'#ffffff',x:-680,y:-120,z:-420,ry:18,lift:1.4,ui:1,html:`<div style="padding:36px 40px;font-size:34px;letter-spacing:-.02em;line-height:1.3"><b style="font-weight:600">To 12 regions</b><div style="height:14px;background:#ececec;border-radius:7px;margin:30px 0 16px"></div><div style="height:14px;background:#ececec;border-radius:7px;width:72%"></div><div style="margin-top:34px;display:inline-block;background:#e7f1ff;color:#0a5fc4;border-radius:20px;padding:9px 22px;font-size:28px">Scheduled</div></div>`}).live(18.7,22.6);mail.from(18.7,.9,{x:-1500,ry:60},'strike');f.sfx(18.9,'paper',{pan:-.5});
  const strip=d.clip('wheel',{id:'edge2',w:560,h:380,r:30,x:-700,y:430,z:640,rz:-10,bleed:1,lift:2}).live(18.5,22.7);strip.from(18.5,1.1,{y:1100},'strike');
  const done=d.type('Done before you are back',{id:'doneT',size:96,y:-400,x:30,z:30,sharp:1,face:1}).enter(19.3,'cool',{step:.07});
  cam.to(18.0,.6,{ap:.45},'soft').to(18.1,4.2,{ry:9,x:40},'soft');[page,phone].forEach((b,i)=>b.float('y',5,4,i*.4));surf.fx=[];page.fx=[];
  // 7 GIVE 22.5-25.6: the near picture crosses the lens; behind it, only words
  const g=f.shot('give',22.45,26.2);const wipe=g.clip('surf',{id:'wipe',w:2500,h:1500,z:380,bleed:1,in:2,r:0});f.pass(wipe,22.5,{d:.62,from:'left',reach:1.5,why:'the picture itself sweeps the desk clean'});f.sfx(22.5,'whip',{gain:.9});
  [page,surf,phone,ph,mail,strip,done].forEach(x=>x.until(22.5));f.ground(22.499,'#fbfbfa');cam.set(22.499,{x:0,y:0,z:0,ry:0,ap:0});
  const give=g.type('Give it the list',{id:'give',size:190,weight:500}).live(22.5,25.75);give.base.x=-90;give.to(22.5,.9,{x:0},'strike');give.enter(22.5,'cut');give.swap(23.45,3,'mess',{d:.42});give.swap(24.2,3,'deadline',{d:.42});f.sfx(23.55,'snap',{gain:.7}).sfx(24.3,'snap',{gain:.8});
  give.tint(23.45,.5,BLUE,3).tint(24.2,.01,INK,3);cam.creep(22.9,2.5,{z:120});
  const mess=[['which file',-760,-330,-700,4],['shorter again',700,330,-500,-5],['wrong logo',-820,300,420,-8],['one more thing',760,-300,520,7],['any update',120,-430,-900,3]].map(([tx,x,y,z,rz],i)=>{const m=g.box({id:'m'+i,w:tx.length*25+96,h:104,r:52,bg:i%2?INK:'#ececec',ink:i%2?'#fff':INK,x,y,z,rz,ui:1,bleed:1,lift:.8,html:`<div style="height:100%;display:grid;place-items:center;font-size:46px;letter-spacing:-.02em;font-weight:450;white-space:nowrap">${tx}</div>`}).live(23.4,26);
    m.from(23.42+i*.035,.7,{x:x*.2,y:y*.2,s:.4,rz:rz*9},'strike').from(23.42+i*.035,.12,{o:0},'creep').float('y',9,4,i*.23);m.to(25.0+i*.02,.5,{x:0,y:0,z:0,s:.1,rz:0},'fall').until(25.5+i*.02);return m});f.sfx(23.5,'paper',{len:.5});cam.to(23.3,.5,{ap:.6},'soft').to(24.9,.4,{ap:0},'soft');
  // 8 END 25.3-30: the words sink into the box, the box closes on the mark
  const e=f.shot('end',25.2,30);give.to(25.1,.62,{s:.235,y:0},'pull');
  const box2=e.box({id:'composer2',w:860,h:124,r:62,bg:PAPER,lift:.8,html:`<div class="send" style="position:absolute;right:24px;top:24px">${send}</div>`,z:-2}).live(25.2,30);box2.from(25.2,.6,{w:1700,h:360,r:180,lift:0},'pull').from(25.2,.3,{o:0},'soft');f.sfx(25.5,'air',{gain:.7});f.cut(25.4,'sink',[give,box2],'the sentence goes back in the box it came from');
  box2.q('.send')[0].to(25.95,.08,{s:.86},'soft').to(26.05,.3,{s:1},'land');f.sfx(26,'click');give.until(26.12);
  box2.to(26.1,.62,{w:150,h:150,r:75,bg:INK,lift:0},'pull');box2.q('.send')[0].to(26.1,.25,{o:0},'soft');f.sfx(26.55,'suck',{gain:.6});
  const m2=e.img('/p/assets/blossom-w.svg',{id:'mark2',w:92,h:92,fit:'contain',clip:false,z:4}).live(26.4,30);m2.from(26.42,.9,{s:0,rz:-300},'strike');f.cut(26.4,'close',[box2,m2],'the box closes on the mark');
  const nm=e.type('ChatGPT 6.3 Alpha',{id:'wordmark',size:112,weight:500,ax:0,z:1}).live(27.1,30);const tw=150+40+nm.W;nm.base.x=-tw/2+190;nm.enter(27.12,'track',{d:.7,step:.05});[box2,m2].forEach(b=>b.to(27,.7,{x:-tw/2+75},'carry'));f.sfx(27.4,'settle');
  const tag=e.type('Give it the outcome',{id:'tag',size:46,weight:450,color:'#6b6b70',y:130,track:-.02}).enter(27.75,'rise',{step:.06});
  e.type('Concept film with placeholder claims',{id:'legal',size:24,weight:450,color:'#77777c',y:390,track:0}).enter(28,'focus',{step:.02});
  cam.creep(27,3,{z:70});
}};
