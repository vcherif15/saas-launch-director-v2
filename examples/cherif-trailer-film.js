const INK='#1a1714',PAPER='#f3ead9',CLAY='#c15f3c',SAGE='#9db8a4',DARK='#14100d',CREAM='#fff8ec';
export default {title:'Cherif Tas trailer v2',w:1920,h:1080,fps:30,dur:50,lit:.6,voice:{at:0},
brand:{ink:INK,ground:PAPER,accent:CLAY,display:'Source Serif',text:'Instrument Sans',weight:600,track:-.04,shade:'#2a1c12'},
build(f,{rnd}){
 f.score({mood:'pulse',bpm:128,key:'D',turn:15,end:48.5});
 const cam=f.cam; cam.base.ap=.5;
 const dot=f.box({id:'dot',w:54,h:54,r:27,bg:CLAY,x:-620,y:330,z:300,lift:1.2}).live(0,50);
 const tile=(s,id,src,x,y,z,w,t0,t1,rz=0)=>{const a=s.img('/p/assets/'+src,{id,w,h:w,x,y,z,rz,r:24,fit:'cover',lift:1}).live(t0,t1);a.from(t0,.7,{y:y+260,rz:rz-6},'land').from(t0,.2,{o:0},'soft');a.float('y',7,3.6,x*.001);return a};
 const card=(s,id,src,label,x,y,z,t0,t1)=>{const b=s.box({id:id+'card',w:430,h:430,r:36,bg:CREAM,x,y,z,lift:1.4,ui:1}).live(t0,t1);b.from(t0,.55,{y:y+520,rz:-7},'land');
   const im=s.img('/p/assets/'+src,{id,w:240,h:240,x,y:y-45,z:z+5,fit:'contain',clip:false}).live(t0,t1);im.from(t0,.55,{y:y+475,rz:-7},'land');
   const tx=s.type(label,{id:id+'label',size:52,y:y+145,x,z:z+6}).live(t0,t1).enter(t0+.15,'rise',{step:.04});f.sfx(t0+.12,'pop',{pan:x/1500});return b};
 const namecard=(s,id,label,sub,x,y,z,t0,t1,bg=CREAM)=>{const b=s.box({id:id+'card',w:560,h:360,r:36,bg,x,y,z,lift:1.4,ui:1}).live(t0,t1);b.from(t0,.55,{x:x+700,rz:5},'strike');
   s.type(label,{id:id+'label',size:76,x,y:y-40,z:z+6,color:bg===INK?CREAM:INK}).live(t0,t1).enter(t0+.15,'mask',{step:.05});
   s.type(sub,{id:id+'sub',size:44,x,y:y+80,z:z+6,color:CLAY}).live(t0,t1).enter(t0+.35,'rise',{step:.04});f.sfx(t0+.12,'card',{pan:x/1500});return b};
 // 1 hi
 let s=f.shot('hi',0,3.2); cam.set(0,{x:0,y:0,z:0,ap:.5}); cam.set(0,{x:0,y:0,z:0,ap:.5}); tile(s,'loopnear','h-loop.png',-680,300,650,420,0,3.4,-8); tile(s,'scaffoldfar','h-scaffold.png',700,-260,-900,520,0,3.4,5);
 s.type('Hi I am\nCherif',{id:'hi',size:190,y:-60,z:0,lh:.95,grad:[INK,CLAY,INK]}).enter(.15,'rise',{step:.08,d:.7});
 s.type('22 years old',{id:'age',size:64,y:300,color:CLAY,z:10}).enter(1.2,'track',{d:.6});
 dot.to(.2,1,{x:-330,y:300},'land'); f.sfx(.3,'pop'); f.sfx(1.25,'glass',{gain:.6}); cam.creep(0,3,{z:70}); f.cut(3,'become',['dot'],'dot lands and becomes the date point');
 // 2 date too big
 s=f.shot('date',3.2,6.6); cam.set(3.2,{x:0,y:0,z:0,ap:.5}); f.ground(3.1,'#e8d7b8'); tile(s,'checkcomp','h-checklist.png',690,300,420,340,3.2,6.8,6);
 s.type('04 11 2004',{id:'date',size:330,y:-40,z:0,bleed:1,grad:[INK,CLAY]}).enter(3.25,'slot',{d:.8,step:.06});
 s.type('the day it started',{id:'dateline',size:54,y:280,color:CLAY}).enter(4.6,'focus',{step:.04});
 dot.to(3.2,.7,{x:560,y:250,s:.7},'carry'); f.sfx(3.4,'tick'); f.sfx(4.7,'thud',{gain:.7}); cam.to(3.2,.8,{ap:.7},'soft').creep(4,2.4,{z:60});
 f.cut(6.5,'flood',['dot'],'numerals darken into the 2026 room');
 // 3 question dark
 s=f.shot('question',6.6,11); cam.set(6.6,{x:0,y:0,z:0,ap:.5}); f.ground(6.5,DARK); tile(s,'brain','still-brain.png',620,120,-500,760,6.6,11.2,0);
 s.type('2026',{id:'year',size:300,x:-430,y:-170,color:CREAM,z:0}).enter(6.7,'cool',{step:.08});
 s.type('was it my year',{id:'q',size:110,x:-430,y:90,color:SAGE,z:0}).enter(8,'mask',{step:.07,d:.7});
 s.type('I cannot lie',{id:'lie',size:58,x:-430,y:300,color:CLAY,z:0}).enter(9.6,'rise',{step:.05});
 dot.to(6.6,.8,{x:-760,y:-360,s:.55,bg:SAGE},'glide'); f.sfx(6.8,'breath'); f.sfx(9.7,'paper',{gain:.6}); cam.creep(6.6,4,{z:50,x:-30});
 f.cut(11,'glitch',['dot'],'the question glitches into the bug');
 // 4 afraid bug
 s=f.shot('afraid',11,15); cam.set(11,{x:0,y:0,z:0,ap:.5}); f.ground(11,'#0d0b09');
 for(let i=0;i<7;i++){const t=s.type('AFRAID',{id:'afraid'+i,size:210,x:(i-3)*36,y:(i-3)*92,z:i*8,color:i%2?CLAY:'#3a332c',bleed:1}).live(11,15.2);t.enter(11+i*.14,'drop',{step:.03,d:.35});t.creep(12+i*.1,2.6,{x:(i-3)*70,rz:(i-3)*1.4})}
 s.type('is it because',{id:'because',by:'glyph',size:56,y:430,color:CREAM,z:80}).enter(13.4,'type',{step:.045});
 dot.to(11,.5,{x:0,y:0,s:1.6,bg:CLAY},'strike').to(14.4,.55,{s:.5,x:620,y:-330},'fall'); f.sfx(11.2,'scrub'); f.sfx(14.5,'slam');
 f.cut(15,'gather',['dot'],'the bug collapses into the learned spark');
 // 5 learned
 s=f.shot('learned',15,18.2); cam.set(15,{x:0,y:0,z:0,ap:.5}); f.ground(15,'#dfe4d2'); tile(s,'scaffoldhero','h-scaffold.png',500,40,0,620,15,18.4,-3); tile(s,'loopfar','h-loop.png',-760,-300,-800,420,15,18.4,7);
 s.type('But I learned\na lot',{id:'learned',size:150,x:-430,y:-40,lh:1,z:10,grad:[INK,CLAY]}).enter(15.15,'grow',{step:.07,d:.7});
 dot.to(15,.7,{x:-730,y:330,s:1,bg:CLAY},'land'); f.sfx(15.3,'glass'); f.sfx(16,'rise',{gain:.6}); cam.to(15,.7,{ap:.45},'soft').creep(15.5,2.5,{z:80});
 f.cut(18.1,'reveal',['dot'],'the spark opens the logo cards');
 // 6 web fast
 s=f.shot('web',18.2,25); cam.set(18.2,{x:0,y:0,z:0,ap:.5}); f.ground(18.1,'#f0dfc2');
 s.type('Web development\ngot better',{id:'web',size:104,x:-360,y:-330,lh:1,z:20}).enter(18.3,'mask',{step:.06,d:.6});
 card(s,'gsap','greensock.png','GSAP',-560,130,0,19.2,25.2); card(s,'claude','claude.png','Claude Code hh',0,90,120,20.6,25.2); card(s,'webflow','webflow.png','Webflow',560,130,0,22,25.2);
 tile(s,'checknear','h-checklist.png',820,390,680,360,18.2,25.2,9);
 dot.to(18.2,.6,{x:-820,y:-390,s:.7},'carry').to(23.5,1.2,{x:760,y:-390},'glide'); f.sfx(20.8,'snap'); cam.creep(18.2,6,{z:90,x:30});
 f.cut(25,'flip',['dot','webflowcard'],'the last card flips into the timeline');
 // 7 editing
 s=f.shot('editing',25,31); cam.set(25,{x:0,y:0,z:0,ap:.5}); f.ground(25,'#e4d8c8');
 s.type('Video editing\nas you can see',{id:'editing',size:104,x:-340,y:-320,lh:1,z:20}).enter(25.15,'flip',{step:.06,d:.6});
 card(s,'ae','ae.png','After Effects',-430,140,0,26,31.2); namecard(s,'cavalry','Cavalry','motion with systems',430,140,80,27.4,31.2,INK);
 tile(s,'loophero','h-loop.png',800,-300,-700,460,25,31.2,-6);
 dot.to(25,.6,{x:-800,y:420,s:.8},'carry').to(29.5,1.4,{x:800,y:420},'glide'); f.sfx(26.2,'shutter'); f.sfx(27.6,'switch'); cam.creep(25,5.5,{z:80});
 f.cut(31,'match',['dot'],'the playhead becomes the teacher star');
 // 8 ai teachers
 s=f.shot('teachers',31,37); cam.set(31,{x:0,y:0,z:0,ap:.5}); f.ground(31,'#d8e0d0'); tile(s,'brainfar','still-brain.png',-720,280,-800,560,31,37.2,4);
 s.type('AI taught\nme a lot',{id:'ai',size:130,x:-340,y:-280,lh:1,z:20,grad:[INK,CLAY]}).enter(31.15,'cool',{step:.07});
 namecard(s,'opus','Opus 5.6','Max',60,150,0,32.2,37.2); namecard(s,'astra','Astra 6.3','Ultra',620,110,140,33.8,37.2,INK);
 dot.to(31,.7,{x:820,y:-380,s:1.1},'land'); f.sfx(32.4,'chime'); f.sfx(34,'glass'); cam.to(31,.7,{ap:.6},'soft').creep(32,4.5,{z:70});
 f.cut(37,'travel',['dot'],'the star lands on the scaffold joint');
 // 9 engineer harness
 s=f.shot('engineer',37,43); cam.set(37,{x:0,y:0,z:0,ap:.5}); f.ground(37,'#efe3cb'); tile(s,'scaffold2','h-scaffold.png',560,80,0,600,37,43.2,3); tile(s,'checkfar','h-checklist.png',-820,330,-850,440,37,43.2,-5);
 s.type('Engineer almost',{id:'eng',size:112,x:-320,y:-300,z:20}).enter(37.15,'rise',{step:.06});
 s.type('ENSTP harness mind',{id:'enstp',size:64,x:-320,y:-150,color:CLAY,z:20}).enter(38.4,'track',{d:.6});
 s.type('Analyse first\nthen build',{id:'analyse',size:96,x:-320,y:110,lh:1.05,z:20}).enter(39.8,'mask',{step:.07,d:.7});
 dot.to(37,.7,{x:250,y:-330,s:.8},'carry').to(41.5,1.2,{x:820,y:360},'glide'); f.sfx(38.6,'pen'); f.sfx(40,'tick'); cam.creep(37,5.5,{z:80,x:-20});
 f.cut(43,'through',['dot'],'the cursor walks through the dark door');
 // 10 2027
 s=f.shot('future',43,47); cam.set(43,{x:0,y:0,z:0,ap:.5}); f.ground(43,DARK);
 s.type('2027',{id:'future',size:360,y:-140,color:CREAM,bleed:1,grad:[CREAM,SAGE,CREAM]}).enter(43.15,'slot',{d:.8,step:.08});
 s.type('what are you hiding',{id:'hiding',size:76,y:230,color:SAGE}).enter(44.8,'focus',{step:.05});
 dot.to(43,.7,{x:0,y:390,s:.9,bg:SAGE},'land'); f.sfx(43.3,'breath'); f.sfx(45,'air',{gain:.6}); cam.creep(43,3.6,{z:110});
 f.cut(47,'flood2',['dot'],'the door point opens into ready');
 // 11 ready lockup
 s=f.shot('ready',47,50); cam.set(47,{x:0,y:0,z:0,ap:.5}); f.ground(47,'#f3ead9'); tile(s,'loopend','h-loop.png',680,260,500,380,47,50,8); tile(s,'scaffoldend','h-scaffold.png',-720,-280,-800,460,47,50,-6);
 s.type('I am ready',{id:'ready',size:170,y:-170,z:10,grad:[INK,CLAY]}).enter(47.15,'grow',{step:.07,d:.7});
 s.type('Cherif Tas',{id:'lockup',size:120,y:90,z:10}).enter(48.2,'track',{d:.7});
 dot.to(47,.8,{x:430,y:150,s:1,bg:CLAY},'land'); f.sfx(47.4,'glass'); f.sfx(48.6,'settle'); cam.creep(47,2.8,{z:60});
}};
