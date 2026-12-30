// The stage: one continuous world, actors with property tracks, one camera.
// Everything is a pure function of time: seek(t) gives the same picture every time.
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,p)=>a+(b-a)*p, R=Math.PI/180;
const bez=(x1,y1,x2,y2)=>{const c=(a,b,t)=>((1-3*b+3*a)*t+(3*b-6*a))*t*t+3*a*t;
  return p=>{if(p<=0)return 0;if(p>=1)return 1;let lo=0,hi=1,t=p;for(let i=0;i<22;i++){const x=c(x1,x2,t);if(Math.abs(x-p)<1e-5)break;x<p?lo=t:hi=t;t=(lo+hi)/2}return c(y1,y2,t)}};
const spring=(bounce=.18)=>{const z=1-bounce,w=9.2,wd=w*Math.sqrt(1-z*z)||1e-6,k=Math.exp(-z*w);
  return p=>p<=0?0:p>=1?1:(1-Math.exp(-z*w*p)*(Math.cos(wd*p)+z*w/wd*Math.sin(wd*p)))/(1-k*(Math.cos(wd)+z*w/wd*Math.sin(wd)))};
// Ease names say what the thing does physically, not a curve family.
export const E={strike:bez(.08,.9,.12,1),settle:bez(.2,.7,.2,1),glide:bez(.65,0,.35,1),carry:bez(.5,.02,.12,1),
  pull:bez(.7,0,.1,1),fall:bez(.55,0,.9,.45),leave:bez(.6,0,.95,.5),creep:p=>p,soft:bez(.35,0,.25,1),land:spring(.16),bounce:spring(.36)};
const ease=e=>typeof e==='function'?e:Array.isArray(e)?bez(...e):E[e]||(()=>{throw Error('no ease '+e)})();
export const rnd=(n,s=1)=>{const x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};
const hex=c=>{if(Array.isArray(c))return c;let s=c.replace('#','');if(s.length===3)s=[...s].map(x=>x+x).join('');
  return[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)).concat(s.length===8?parseInt(s.slice(6),16)/255:1)};
const rgba=a=>`rgba(${a.slice(0,3).map(v=>clamp(v,0,255).toFixed(1)).join()},${clamp(a[3]).toFixed(3)})`;
const mix=(a,b,p)=>hex(a).map((v,i)=>lerp(v,hex(b)[i],p));
// 4x4, column-major
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>{const o=Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const T=(x,y,z=0)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],Sc=(x,y)=>[x,0,0,0,0,y,0,0,0,0,1,0,0,0,0,1];
const rot=(x,y,z)=>{let m=I(),c,s;if(z){c=Math.cos(z*R);s=Math.sin(z*R);m=mul(m,[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])}
  if(x){c=Math.cos(x*R);s=Math.sin(x*R);m=mul(m,[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])}
  if(y){c=Math.cos(y*R);s=Math.sin(y*R);m=mul(m,[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])}return m};
const pt=(m,x,y,z=0)=>{const w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w]};

// Tracks add up: each move contributes (target - previous target) * ease. Two moves that
// overlap blend their speed instead of snapping, so nothing ever stops dead between moves.
class Tracks{
  constructor(base){this.base={...base};this.tr={};this.fx=[]}
  has(k){return k in this.tr||k in this.base}
  to(t,d,props,e='settle'){const f=ease(e);for(const k in props){const isC=typeof props[k]==='string';const v=isC?hex(props[k]):props[k];
      if(!(k in this.base))this.base[k]=isC?hex('#00000000'):(k==='o'||k==='s'||k==='sx'||k==='sy'?1:0);
      if(typeof this.base[k]==='string')this.base[k]=hex(this.base[k]);
      const a=this.tr[k]??=[];a.push({t,d:Math.max(d,1e-4),v,f});a.sort((p,q)=>p.t-q.t)}
    this._moves??=[];this._moves.push({t,d,props:Object.keys(props),e:typeof e==='string'?e:'custom'});return this}
  // a hard set also ends every move still running on that property
  set(t,props){this.to(t,1e-4,props,'creep');for(const k in props)this.tr[k].find(m=>m.t===t&&m.d===1e-4).hard=1;return this}
  from(t,d,props,e){const now={};for(const k in props){now[k]=this.get(k,t);if(Array.isArray(now[k]))now[k]=rgba(now[k])}
    for(const k in props){const v=typeof props[k]==='string'?hex(props[k]):props[k];if(!this.tr[k]?.length)this.base[k]=v;else this.set(t-1e-3,{[k]:props[k]})}
    for(const k in now)if(typeof now[k]==='string')now[k]='#'+hexOf(now[k]);return this.to(t,d,now,e)}
  get(k,t){let v=this.base[k];const a=this.tr[k];if(a){let prev=v;const arr=Array.isArray(v);if(arr)v=[...v];
      for(const s of a){if(t<s.t)break;if(s.hard){v=arr?[...s.v]:s.v;prev=s.v;continue}const p=s.f((t-s.t)/s.d);if(arr){for(let i=0;i<v.length;i++)v[i]+=(s.v[i]-prev[i])*p}else v+=(s.v-prev)*p;prev=s.v}}
    for(const f of this.fx)if(f.k===k)v+=f.fn(t);return v}
  // small life under a hold; amp in the unit of the property
  float(k,amp,period=5,phase=0){this.base[k]??=(k==='s'?1:0);this.fx.push({k,fn:t=>amp*Math.sin((t/period+phase)*2*Math.PI)});return this}
  creep(t,d,props){return this.to(t,d,props,'creep')}
}
const hexOf=s=>{const m=s.match(/[\d.]+/g).map(Number);return m.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')+Math.round((m[3]??1)*255).toString(16).padStart(2,'0')};

class Part extends Tracks{ // an element inside an actor, moved in 2D
  constructor(el){super({x:0,y:0,s:1,o:1});this.el=el;this.own=getComputedStyle(el).transform}
  apply(t){const g=k=>this.has(k)?this.get(k,t):null,st=this.el.style;
    const x=g('x'),y=g('y'),s=g('s'),rz=g('rz')||0,rx=g('rx')||0,sx=g('sx')??1,sy=g('sy')??1;
    this.now={x,y,s,o:g('o')};
    st.transform=`${rx?'perspective(900px) ':''}translate(${x}px,${y}px) rotate(${rz}deg) rotateX(${rx}deg) scale(${s*sx},${s*sy})`;
    st.opacity=clamp(this.now.o);box(this,st,t,g)}
}
function box(a,st,t,g){
  for(const k of ['w','h'])if(a.has(k))st[k==='w'?'width':'height']=Math.max(0,g(k))+'px';
  if(a.has('r'))st.borderRadius=Math.max(0,g('r'))+'px';
  if(a.has('bg')&&a.get('bg',t))st.backgroundColor=rgba(a.get('bg',t));
  if(a.has('ink'))st.color=rgba(a.get('ink',t));
  if(a.has('ct')||a.has('cb')||a.has('cl')||a.has('cr'))st.clipPath=`inset(${['ct','cr','cb','cl'].map(k=>(g(k)||0)+'%').join(' ')} round ${g('r')||0}px)`;
  if(a.has('iris'))st.clipPath=`circle(${Math.max(0,g('iris'))}px at ${(a.at_?.[0]??50)}% ${(a.at_?.[1]??50)}%)`;
  for(const k of new Set([...Object.keys(a.base),...Object.keys(a.tr)]))if(k.startsWith('--')){const v=a.get(k,t);st.setProperty(k,Array.isArray(v)?rgba(v):v)}
}
export class Actor extends Tracks{
  constructor(f,kind,o,life){super({x:o.x||0,y:o.y||0,z:o.z||0,s:o.s??1,sx:1,sy:1,rx:o.rx||0,ry:o.ry||0,rz:o.rz||0,o:o.o??1,blur:o.blur||0,lift:o.lift||0});
    this.f=f;this.kind=kind;this.opt=o;this.life=life;this.id=o.id||kind+(f.actors.length+1);this.parts=[];this.hooks=[];
    this.ax=o.ax??.5;this.ay=o.ay??.5;this.parent=o.parent;this.el=document.createElement('div');this.el.className='a '+(o.cls||'');this.el.dataset.id=this.id;
    f.root.append(this.el);f.actors.push(this);if(o.float)this.float('y',o.float,5+rnd(f.actors.length)*2,rnd(f.actors.length,3))}
  live(a,b){this.life=[a,b];return this}
  until(b){this.life=[this.life[0],b];return this}
  at(x,y){this.at_=[x,y];return this}
  on(fn){this.hooks.push(fn);return this}
  // inner elements: a.q('.row') -> array of Parts, each with .to/.from/.float
  q(sel){return[...this.el.querySelectorAll(sel)].map(el=>this.parts.find(p=>p.el===el)||(this.parts.push(new Part(el)),this.parts.at(-1)))}
  // stagger several inner elements in one line
  rows(sel,t,step,d,from,e='settle'){this.q(sel).forEach((p,i)=>p.from(t+i*step,d,from,e));return this}
  size(t){return[this.has('w')?Math.max(0,this.get('w',t)):this.W||0,this.has('h')?Math.max(0,this.get('h',t)):this.H||0]}
  local(t){const g=k=>this.get(k,t),[w,h]=this.size(t),s=g('s');
    const ck=k=>-this.f.cam.get(k,t),fc=this.opt.face?mul(rot(0,ck('ry'),0),mul(rot(ck('rx'),0,0),rot(0,0,ck('rz')))):null; // face:1 keeps a line square to the lens while the camera orbits
    let m=mul(mul(fc?mul(T(g('x'),g('y'),g('z')),fc):T(g('x'),g('y'),g('z')),rot(g('rx'),g('ry'),g('rz'))),Sc(s*g('sx'),s*g('sy')));
    if(this.parent)m=mul(this.parent.local(t),m);return m}
  matrix(t,view){const[w,h]=this.size(t);const m=mul(mul(view,this.local(t)),T(-w*this.ax,-h*this.ay));return m}
  quad(t){const[w,h]=this.size(t),m=this.matrix(t,this.f.view(t));return[[0,0],[w,0],[w,h],[0,h]].map(p=>pt(m,...p))}
  screen(t){const q=this.quad(t),x=q.map(p=>p[0]),y=q.map(p=>p[1]);const l=Math.min(...x),r=Math.max(...x),u=Math.min(...y),b=Math.max(...y);return{x:(l+r)/2,y:(u+b)/2,w:r-l,h:b-u,l,r,t:u,b,near:Math.min(...q.map(p=>p[2]))}}
  alive(t){return t>=this.life[0]-1e-6&&t<this.life[1]-1e-6}
  apply(t,view,cam){const st=this.el.style;const o=this.alive(t)?clamp(this.get('o',t)*(this.parent?this.parent.get('o',t):1)):0;
    if(o<.004){st.display='none';this.vis=0;return}
    const m=this.matrix(t,view),[w,h]=this.size(t),c=pt(m,w/2,h/2);
    if(c[2]<.03){st.display='none';this.vis=0;return}
    const lens=clamp((c[2]-.03)/.05);const op=o*lens;this.vis=op;this.depth=c[2];
    st.display='block';st.transform=`matrix3d(${m.map(v=>Math.abs(v)<1e-9?0:+v.toFixed(7)).join()})`;st.opacity=op;
    st.zIndex=Math.round(50000-c[2]*10000)+(this.opt.top||0);
    const g=k=>this.has(k)?this.get(k,t):null;box(this,st,t,g);
    const scale=Math.hypot(pt(m,w/2+1,h/2)[0]-c[0],pt(m,w/2+1,h/2)[1]-c[1])||1e-3;this.scale=scale;
    let bl=this.get('blur',t);if(cam.ap&&!this.opt.sharp)bl+=cam.ap*Math.abs(c[2]-cam.fd)/c[2]*26/scale*Math.min(1,1); // depth of field, screen px
    this.bl=bl*scale;st.filter=(this.bl>.35?`blur(${Math.min(bl,90/scale).toFixed(2)}px) `:'')+(this.opt.filter||'')||'none';
    const L=this.get('lift',t);if(L>0){const k=L,c=this.f.shade;
      st.boxShadow=`0 ${1*k}px ${2*k}px rgba(${c},.07),0 ${6*k}px ${14*k}px rgba(${c},.07),${3*k}px ${26*k}px ${60*k}px rgba(${c},.13)`}else if(this.has('lift')&&this.tr.lift)st.boxShadow='none';
    for(const p of this.parts)p.apply(t);for(const h of this.hooks)h(t,this)}
}
// ---------- type ----------
const ENT={ // u: 0..1 per unit -> style of the unit; em-based so it scales
  rise:u=>({y:.55*(1-u),o:clamp(u*1.6)}), mask:u=>({y:1.25*(1-u),m:1}), cool:u=>({y:.1*(1-u),o:clamp(u*3),k:1-u}),
  focus:u=>({o:clamp(u*1.4),b:.28*(1-u),s:1+.06*(1-u)}), flip:u=>({rx:-92*(1-u),o:clamp(u*2.2),y:.25*(1-u)}),
  slot:u=>({y:-1.25*(1-u),m:1}), track:(u,c)=>({x:.5*c*(1-u),o:clamp(u*1.5)}), drop:u=>({y:-.8*(1-u),o:clamp(u*3),r:(1-u)*-6}),
  grow:u=>({s:.2+.8*u,o:clamp(u*4)}), type:u=>({o:u>0?1:0}), cut:u=>({o:u>0?1:0})};
export class Type extends Actor{
  constructor(f,text,o,life){super(f,'type',o,life);const el=this.el,b=f.brand;this.text=text;this.size_=o.size||88;this.inkc=o.color||b.ink;
    const inner=this.inner=document.createElement('div');inner.className='type';this.el.append(inner);
    Object.assign(inner.style,{fontFamily:`"${o.font||b.display}"`,fontWeight:o.weight??b.weight??500,fontSize:this.size_+'px',lineHeight:o.lh??1.08,
      letterSpacing:(o.track??b.track??-.03)+'em',color:this.inkc,textAlign:o.align||'center',fontStyle:o.italic?'italic':'normal',fontFeatureSettings:o.feat||'normal'});
    if(o.width){inner.style.width=o.width+'px';inner.style.whiteSpace='pre-wrap'}
    this.by=o.by||'word';this.units=[];let wi=0;
    text.split('\n').forEach((ln,li)=>{if(li)inner.append(document.createElement('br'));
      ln.split(/( )/).forEach(w=>{if(w===' '){inner.append(document.createTextNode(' '));return}if(!w)return;
        const mk=(s,cls)=>{const m=document.createElement('span'),u=document.createElement('span');m.className=o.masked||this.by==='mask'?'m':'';u.className=cls;u.textContent=s;m.append(u);return[m,u]};
        if(this.by==='glyph'){const ws=document.createElement('span');ws.style.whiteSpace='nowrap';[...w].forEach(c=>{const u=document.createElement('span');u.className='ch';u.textContent=c;ws.append(u);this.units.push({el:u,w:wi,line:li})});inner.append(ws)}
        else if(this.by==='char'){const ws=document.createElement('span');ws.style.whiteSpace='nowrap';[...w].forEach(c=>{const[m,u]=mk(c,'u');ws.append(m);this.units.push({el:u,w:wi,line:li,box:m})});inner.append(ws)}
        else{const[m,u]=mk(w,'u');inner.append(m);this.units.push({el:u,w:wi,line:li,box:m})}
        wi++})});
    this.words=wi;this.measure();this.ent=null;this.out=null;this.inks=[];this.swaps=[];
    if(o.grad)this.units.forEach(u=>Object.assign(u.el.style,{webkitTextFillColor:'transparent',webkitBackgroundClip:'text',backgroundClip:'text'}))}
  measure(){const s=this.el.style;s.display='block';s.transform='none';s.width='max-content';this.W=this.inner.offsetWidth;this.H=this.inner.offsetHeight;
    const r=this.inner.getBoundingClientRect(),k=r.width/this.inner.offsetWidth||1;
    this.units.forEach(u=>{const b=u.el.getBoundingClientRect();u.x=(b.left-r.left)/k;u.y=(b.top-r.top)/k;u.wd=b.width/k;u.ht=b.height/k;u.c=((u.x+u.wd/2)/this.W-.5)*2});s.display='none'}
  // how: rise mask cool focus flip slot track drop grow type cut
  enter(t,how='rise',o={}){const n=this.units.length;this.ent={t,how,d:o.d??(how==='type'?.001:.62),st:o.step??(how==='type'?.042:this.by==='word'?.07:.022),e:ease(o.e||'strike'),accent:o.accent||this.f.brand.accent,order:o.order};
    if(how==='mask'||how==='slot')this.units.forEach(u=>u.box&&(u.box.className='m'));
    if(how==='type'){if(this.by!=='glyph')throw Error(this.id+": enter 'type' needs by:'glyph'");let c=0;this.units.forEach((u,i)=>{u.d=c;c+=this.ent.st*(.55+.9*rnd(i,7))+(this.units[i+1]&&this.units[i+1].w!==u.w?this.ent.st*.9:0)});this.ent.len=c;
      if(o.caret!==false){this.caret=document.createElement('i');this.caret.className='caret';this.caret.style.background=o.caret||this.inkc;this.inner.append(this.caret)}}
    else this.units.forEach((u,i)=>{const j=o.order==='center'?Math.abs(i-(n-1)/2):o.order==='end'?n-1-i:o.order==='rand'?rnd(i,5)*n:i;u.d=j*this.ent.st});
    this.end_=t+(this.ent.len??Math.max(...this.units.map(u=>u.d))+this.ent.d);this.life=[Math.min(this.life[0],t),this.life[1]];return this}
  get done(){return this.end_} // when the last unit has landed
  // how: lift fall blur delete spread cut ; the line is gone afterwards
  leave(t,how='lift',o={}){this.out={t,how,d:o.d??(how==='delete'?.001:.34),st:o.step??(how==='delete'?.02:.02),e:ease(o.e||'leave')};
    if(how==='lift'||how==='fall')this.units.forEach(u=>u.box&&(u.box.className='m'));
    const end=t+this.out.d+this.out.st*this.units.length+.02;this.life=[this.life[0],Math.min(this.life[1],end)>t?end:this.life[1]];return this}
  // colour one word (index or [from,to]) at t
  tint(t,d,color,i){this.inks.push({t,d,color,a:Array.isArray(i)?i[0]:i??0,b:Array.isArray(i)?i[1]:i??1e9});return this}
  // selection highlight over words, like a real text cursor drag
  select(t,d,i,color){const us=this.units.filter(u=>u.w>=i[0]&&u.w<=i[1]);const s=document.createElement('i');s.className='sel';this.inner.append(s);
    const x=us[0].x,w=us.at(-1).x+us.at(-1).wd-x,y=us[0].y,h=us[0].ht,c=color||this.f.brand.accent;
    this.on(tt=>{const p=E.glide((tt-t)/d),off=this.out&&tt>=this.out.t+.03;Object.assign(s.style,{left:x-w*.01+'px',top:y+h*.02+'px',height:h*.96+'px',width:w*1.02*p+'px',background:c,opacity:p>0&&!off?1:0})});return this.tint(t+d*.5,.1,'#ffffff',i)}
  // replace word i by another text, the line re-centres around it
  swap(t,i,text,o={}){const u=this.units.find(u=>u.w===i),old=u.el.textContent,alt=u.el.cloneNode();alt.textContent=text;alt.style.position='absolute';alt.style.margin='0';u.box.style.boxSizing='content-box';alt.style.left='0';alt.style.top='0';u.box.className='m';u.box.style.position='relative';
    if(this.by!=='word')throw Error(this.id+': swap needs by word');
    this.el.style.display='block';u.box.append(alt);const w0=u.wd,wa=alt.offsetWidth;this.el.style.display='none';const pad=0,k=ease(o.e||'carry'),d=o.d||.5;u.alt=[...(u.alt||[]),alt];const first=u.swapW==null,from=first?w0:u.swapW;u.swapW=wa;const prev=first?u.el:u.alt.at(-2);
    if(o.color)alt.style.color=o.color;alt.style.transform='translateY(130%)';this.text_=[...(this.text_||[[0,this.text]]),[t,this.text.replace(old,text)]];
    this.on(tt=>{if(tt<t&&!first)return;const p=k((tt-t)/d);if(tt>=t||first)u.box.style.width=lerp(from,wa,p)-this.size_*.1+'px';if(tt>=t)prev.style.transform=`translateY(${-130*p}%)`;alt.style.transform=`translateY(${130*(1-p)}%)`;
      if(tt>=t)this.grow_=lerp(from,wa,p)-w0;else if(first)this.grow_=0});this.swaps.push(t);return this}
  size(t){return[(this.W||0)+(this.grow_||0),this.H||0]}
  apply(t,view,cam){super.apply(t,view,cam);if(!this.vis)return;const e=this.ent,o=this.out,em=this.size_;let last=null,shown=0;
    this.units.forEach((u,i)=>{let s={};if(e){const p=(t-e.t-u.d)/e.d;s=ENT[e.how](e.how==='type'||e.how==='cut'?(p>=0?1:0):e.e(clamp(p)),u.c)}
      let x=(s.x||0)*em,y=(s.y||0)*em,op=s.o??1,b=(s.b||0)*em,sc=s.s??1,rx=s.rx||0,rz=s.r||0,tr='';
      if(o&&t>=o.t){const n=this.units.length,j=o.how==='delete'?n-1-i:i,p=o.e(clamp((t-o.t-j*o.st)/o.d));
        if(o.how==='lift')y-=1.3*em*p;else if(o.how==='fall')y+=1.3*em*p;else if(o.how==='blur'){b+=.3*em*p;op*=1-p}else if(o.how==='delete')op*=t-o.t-j*o.st>=0?0:1;
        else if(o.how==='spread'){x+=u.c*em*1.6*p;op*=1-p}else if(o.how==='cut')op=0;}
      if(op>.5){last=u;shown++}
      const st=u.el.style;let col=null;if(s.k>0)col=mix(this.inkc,e.accent,clamp(s.k*1.5));
      for(const k of this.inks)if(u.w>=k.a&&u.w<=k.b&&t>=k.t)col=mix(col?rgbaHex(col):this.inkc,k.color,E.soft(clamp((t-k.t)/k.d)));
      if(this.opt.grad){const g=this.opt.grad,sp=this.opt.drift??.05,W=this.W*2.2,off=u.x+((t-this.life[0])*sp%1)*W*.5;Object.assign(st,{backgroundImage:`linear-gradient(96deg,${g.concat(g[0]).join()})`,backgroundSize:`${W}px 100%`,backgroundPosition:`${-off}px 0`})}
      else st.color=col?rgba(col):'';
      if(u.el.className!=='ch'){if(!u.swapW||t<Math.min(...this.swaps))st.transform=x||y||sc!==1||rx||rz?`translate(${x}px,${y}px) ${rx?`perspective(${em*6}px) rotateX(${rx}deg)`:''} rotate(${rz}deg) scale(${sc})`:'none';st.filter=b>.3?`blur(${b}px)`:'none'}
      u.now=[x,y,op];st.opacity=op});
    this.shown=shown/this.units.length;
    if(this.caret){const c=this.caret.style,u=last||this.units[0],typing=t<this.end_+.12||(o&&t>=o.t);c.left=(last?u.x+u.wd+em*.03:u.x)+'px';c.top=u.y+em*.04+'px';c.opacity=e&&t>=e.t-.5&&(typing||((t-this.end_)%1.06)<.6)&&!(this.opt.caretOff&&t>this.opt.caretOff)?1:0}}
}
const rgbaHex=c=>'#'+hexOf(rgba(c));
// ---------- film ----------
export class Film{
  constructor(root,def){Object.assign(this,{w:1920,h:1080,fps:30,P:1700},def);this.root=root;this.actors=[];this.cuts=[];this.cues=[];this.shots=[];this.floods=[];
    this.brand={ink:'#111111',ground:'#f4f3f0',accent:'#2f5bff',display:'Instrument Sans',text:'Instrument Sans',weight:500,track:-.035,...def.brand};
    const g=hex(this.brand.shade||'#1c1a17');this.shade=g.slice(0,3).join();
    this.cam=new Tracks({x:0,y:0,z:0,tz:0,rx:0,ry:0,rz:0,ap:def.aperture??0,focus:0});
    this.gr=new Tracks({bg:hex(this.brand.ground),lit:def.lit??.5,lx:42,ly:30});this.gEl=document.getElementById('ground');this.scope=[0,this.dur]}
  // a shot is a stretch of time and the actors born in it; actors that carry on get .until()/.live()
  shot(name,a,b){this.shots.push({name,a,b});const s=Object.create(this);s.scope=[a,b];s.name=name;return s}
  _add(k,o){return new Actor(Object.getPrototypeOf(this)===Film.prototype?this:this.film_(),k,o,[...this.scope])}
  film_(){let p=this;while(Object.getPrototypeOf(p)!==Film.prototype)p=Object.getPrototypeOf(p);return p}
  // a rectangle with real HTML in it. w,h,r,bg,lift are animatable. fill:1 lets the content follow the shell
  box(o){const a=this._add(o.kind||'box',o);Object.assign(a.base,{w:o.w,h:o.h,r:o.r??0});if(o.bg)a.base.bg=hex(o.bg);if(o.ink)a.base.ink=hex(o.ink);
    const c=document.createElement('div');c.className='c'+(o.fill?' fill':'');c.style.width=(o.cw||o.w)+'px';c.style.height=(o.ch||o.h)+'px';c.innerHTML=o.html||'';a.c=c;a.el.append(c);
    a.el.style.fontFamily=`"${o.font||this.brand.text}"`;a.el.style.color=o.ink||this.brand.ink;if(o.css)a.el.style.cssText+=';'+o.css;if(o.clip!==false)a.el.style.overflow='hidden';a.ui=!!o.ui;
    a.el.style.width=o.w+'px';a.el.style.height=o.h+'px';return a}
  img(src,o){return this.box({kind:'img',fill:1,...o,html:`<img class="pic" src="${src}" style="${o.pos?`object-position:${o.pos};`:''}${o.fit?`object-fit:${o.fit}`:''}">${o.over||''}`})}
  // footage prepared by tools/footage.py: clips/<name>/f0001.jpg + clip.json
  clip(name,o){const m=this.clips[name];if(!m)throw Error('no clip '+name);const a=this.img(`${this.base}clips/${name}/f0001.jpg`,{...o});a.kind='clip';const im=a.el.querySelector('img');let cur=1;
    a.sync=async t=>{if(!a.alive(t))return;let n=Math.floor(((t-(o.start??a.life[0]))*(o.rate??1)+(o.in||0))*m.fps);n=(o.loop===false?Math.min(n,m.frames-1):((n%m.frames)+m.frames)%m.frames)+1;
      if(n!==cur){cur=n;im.src=`${this.base}clips/${name}/f${String(n).padStart(4,'0')}.jpg`;await im.decode().catch(()=>{})}};return a}
  type(text,o={}){return new Type(this.film_ ?this._root():this,text,o,[...this.scope])}
  _root(){return Object.getPrototypeOf(this)===Film.prototype?this:this.film_()}
  group(o={}){return this._add('group',{...o})}
  pointer(o={}){const hand=o.hand,a=this.box({kind:'pointer',w:46,h:54,clip:false,z:60,ax:.12,ay:.08,...o,html:hand?
    `<svg viewBox="0 0 46 54" width="46" height="54"><path d="M14 26V8.5a4.2 4.2 0 0 1 8.4 0V22l14 3.2c3.6.8 5.8 3.6 5.4 7.4l-1.2 10.8c-.5 4.4-3.6 7.1-8 7.1H22.8c-2.9 0-5.300-1.100-7.100-3.500L5.400 34.200c-2.900-4 1.900-8.200 5.200-5.300z" fill="#fff" stroke="#111" stroke-width="2.600" stroke-linejoin="round"/></svg>`:
    `<svg viewBox="0 0 46 54" width="46" height="54"><path d="M5 4v36.500l9.600-8.700 6.300 14.800 7.300-3.100-6.300-14.600h13z" fill="#111" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`});
    a.go=(t,x,y,d=.6,e='carry')=>a.to(t,d,{x},e).to(t,d,{y},'glide');
    a.press=(t,b,o={})=>{a.to(t-.07,.07,{s:.84},'soft').to(t+.02,.28,{s:1},'land');if(b)b.to(t-.03,.07,{s:(b.get('s',t))*.965},'soft').to(t+.05,.35,{s:b.get('s',t)},'land');this.sfx(t,o.sound||'click',{of:a});return a};return a}
  // ground colour of the world, and where the light falls on it
  ground(t,color,d=0,e='soft'){d?this.gr.to(t,d,{bg:color},e):this.gr.set(t,{bg:color});return this}
  sfx(t,name,o={}){this.cues.push({t:+t.toFixed(4),name,gain:o.gain??1,of:o.of?.id,pan:o.pan,len:o.len,seed:this.cues.length+1});return this}
  score(o){this._root().music=o;return this}
  cut(t,kind,carries,why){this.cuts.push({t,kind,carries:[].concat(carries||[]).map(a=>a.id||a),why});return this}
  view(t){const c=k=>this.cam.get(k,t),P=this.P;const persp=[1,0,0,0,0,1,0,0,0,0,1,-1/P,0,0,0,1];
    return mul(mul(mul(mul(T(this.w/2,this.h/2),persp),T(0,0,c('z'))),rot(c('rx'),c('ry'),c('rz'))),T(-c('x'),-c('y'),-c('tz')))}
  // how far to push so that a width covers a share of the frame
  zFor(w,share=1){return this.P*(1-w/(this.w*share))}

  // ---- cuts that have a cause. Each returns the film; each records itself for the gate. ----
  // one shape turns into another: same shell, contents change inside it
  become(a,b,t,o={}){const d=o.d||.7,e=o.e||'pull',s=k=>a.get(k,t);const from={x:s('x'),y:s('y'),z:s('z'),rx:s('rx'),ry:s('ry'),rz:s('rz'),s:s('s')/1,w:a.size(t)[0],h:a.size(t)[1],r:a.has('r')?s('r'):0};
    if(a.ax!==b.ax){from.x+=(b.ax-a.ax)*from.w*from.s;from.y+=(b.ay-a.ay)*from.h*from.s}
    const gh=document.createElement('div');gh.className='ghost';gh.style.width=from.w+'px';gh.style.height=from.h+'px';gh.innerHTML=(a.c||a.inner)?.outerHTML||'';if(a.c){const k=gh.firstChild;k.className='c';k.style.cssText+=';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)'}gh.style.color=a.el.style.color;gh.style.fontFamily=a.el.style.fontFamily;
    b.live(t,b.life[1]);a.until(t);const bg=a.get('bg',t);for(const k in from){const v=b.get(k,t+d);b.tr[k]=(b.tr[k]||[]).filter(m=>m.t>t+d*.5);b.base[k]=from[k];b.to(t,d*(k==='w'||k==='x'?1:.94),{[k]:v},e)}
    if(bg&&b.base.bg){const v=b.base.bg;b.base.bg=bg;b.to(t,d*.6,{bg:'#'+hexOf(rgba(v))},'soft')}
    b.el.append(gh);const g=new Part(gh);g.own='';b.on(tt=>{const p=(tt-t)/d;gh.style.opacity=clamp(1-p*4);gh.style.display=p>.3?'none':'block';if(b.c&&!o.keep)b.c.style.opacity=E.soft(clamp((p-.22)/.4))});
    return this.cut(t+d*.35,'become',[a,b],o.why)}
  // hard cut; b is born exactly where a was on screen, then goes to its own place
  match(a,b,t,o={}){const A=a.screen(t-1e-3),d=o.d||.8,bx=b.get('x',t),by=b.get('y',t),bs=b.get('s',t);b.live(t,b.life[1]);a.until(t);const B=b.screen(t),k=(o.by==='h'?A.h/B.h:A.w/B.w)*bs,sc=B.w/(b.size(t)[0]*bs);
    b.base.x=bx+(A.x-B.x)/sc;b.base.y=by+(A.y-B.y)/sc;b.base.s=k;b.to(t+(o.hold||0),d,{x:bx,y:by,s:bs},o.e||'carry');return this.cut(t,'match',[a,b],o.why)}
  // what filled the frame was only this object: it shrinks to its place
  reveal(a,t,o={}){const d=o.d||1,v={};for(const k of['x','y','w','h','r','rx','ry','rz','s'])v[k]=a.get(k,t+d+1);const c=k=>this.cam.get(k,t),k=1.02;
    a.live(Math.min(a.life[0],o.from??a.life[0]),a.life[1]);Object.assign(a.base,{x:c('x'),y:c('y'),w:this.w*k,h:this.h*k,r:0,rx:0,ry:0,rz:0,s:1});a.to(t,d,v,o.e||'pull');return this.cut(t+d*.3,'reveal',[a],o.why)}
  // colour runs out of an object until it is the ground of the next shot
  flood(a,t,color,o={}){const f=this._root(),d=o.d||.6,q=a.screen(t),el=document.createElement('div');el.className='flood';el.style.background=color;f.gEl.after(el);const far=Math.hypot(Math.max(q.x,f.w-q.x),Math.max(q.y,f.h-q.y));const r0=Math.min(q.w,q.h)/2;
    f.floods.push(tt=>{const p=ease(o.e||'pull')(clamp((tt-t)/d));el.style.display=tt>=t&&tt<t+d+.02?'block':'none';const P=o.follow?a.screen(tt):q;el.style.clipPath=o.round===false?`inset(${lerp(q.t,0,p)}px ${lerp(f.w-q.r,0,p)}px ${lerp(f.h-q.b,0,p)}px ${lerp(q.l,0,p)}px round ${lerp(a.has('r')?a.get('r',t)*(a.scale||1):0,0,p)}px)`:`circle(${lerp(r0,far*1.02,p)}px at ${P.x}px ${P.y}px)`});
    f.ground(t+d,color);return this.cut(t+d*.5,'flood',[a],o.why)}
  // camera goes through an object into the next place; ground takes its colour
  through(a,t,o={}){const d=o.d||.7,s=a.screen(t),need=Math.max(this.w/s.w,this.h/s.h)*(o.over||1.5),z0=this.cam.get('z',t),w=pt(this.view(t),a.get('x',t),a.get('y',t),a.get('z',t))[2];const z=z0+this.P*(w-w/need);
    this.cam.to(t,d,{x:a.get('x',t),y:a.get('y',t),z},o.e||'fall');if(o.color)this.ground(t+d,o.color);const n=o.land||{};this.cam.set(t+d,{x:n.x||0,y:n.y||0,z:(n.z||0)-(o.after??420),rx:n.rx||0,ry:n.ry||0,rz:n.rz||0});this.cam.to(t+d,o.settle||1.1,{z:n.z||0},'strike');return this.cut(t+d,'through',[a],o.why)}
  // camera travels to another place in the same world
  travel(t,to,o={}){this.cam.to(t,o.d||.8,to,o.e||'pull');return this.cut(t+(o.d||.8)*.5,o.kind||'travel',o.with||[],o.why)}
  // something close to the lens crosses the frame; behind it the shot has changed
  pass(a,t,o={}){const d=o.d||.7,side=o.from||'left',sg=side==='left'?-1:1;a.live(t-d/2,t+d/2);const vert=side==='top'||side==='bottom',far=(vert?this.h:this.w)*(o.reach||1.25);
    const k=vert?'y':'x',c=a.get(k,t);a.base[k]=c+(side==='left'||side==='top'?-1:1)*far;a.to(t-d/2,d,{[k]:c-(side==='left'||side==='top'?-1:1)*far},o.e||'glide');return this.cut(t,'pass',[a],o.why)}
  // many things fly into one
  gather(list,b,t,o={}){const d=o.d||.55,st=o.step??.03;list.forEach((a,i)=>{a.to(t+i*st,d,{x:b.get('x',t),y:b.get('y',t),z:b.get('z',t),rx:0,ry:0,rz:0},'fall').to(t+i*st+d*.35,d*.65,{s:o.s??.12,blur:0},'fall').until(t+i*st+d)});
    const at=t+d+(o.early??-.05);b.live(at,b.life[1]);b.from(at,.6,{s:b.get('s',at)*.82},'land');return this.cut(at,'gather',[...list.slice(0,3),b],o.why)}

  // a storyboard made with design-engine: every layer of spec.json becomes an actor at its place
  async board(dir,o={}){const s=await(await fetch(`${this.base}${dir}/spec.json`)).json(),k=(o.scale||Math.min(this.w/s.w,this.h/s.h)),out={spec:s,bg:s.palette[s.bg]};
    s.layers.forEach((l,i)=>{const id=(o.prefix||dir.split('/').pop())+'.'+l.id,z=(o.z?.[l.id]??0),cx=o.x||0,cy=o.y||0;const pos=(w,h)=>({x:cx+(l.x+w/2-s.w/2)*k,y:cy+(l.y+h/2-s.h/2)*k,rz:l.rotate||0,z,id,top:i,o:l.opacity??1});
      if(l.type==='text'){const a=this.type(l.text,{size:l.size*k,weight:l.weight,track:(l.tracking||0)/l.size,color:s.palette[l.color],font:o.fonts?.[l.font||s.font]||o.font||l.font||s.font,lh:1.15,align:'left',by:o.by?.[l.id]||'word',id,z,top:i});Object.assign(a.base,{x:cx+(l.x-s.w/2)*k+a.W/2,y:cy+(l.y-s.h/2)*k+a.H/2,rz:l.rotate||0});out[l.id]=a}
      else out[l.id]=l.type==='rect'?this.box({w:l.w*k,h:l.h*k,bg:s.palette[l.color],r:(l.radius||0)*k,...pos(l.w,l.h)}):this.img(`${this.base}${dir}/${l.src}`,{w:l.w*k,h:l.h*k,clip:false,fit:'contain',...pos(l.w,l.h),css:l.blend?`mix-blend-mode:${l.blend}`:''})});return out}

  async seek(t){for(const a of this.actors)if(a.sync)await a.sync(t);this.draw(t)}
  draw(t){const c=k=>this.cam.get(k,t),v=this.view(t),g=this.gr,b=g.get('bg',t),l=g.get('lit',t);const hi=b.map((x,i)=>i<3?x+(255-x)*.55*l*(x>128?1:.10):1),lo=b.map((x,i)=>i<3?x*(1-.075*l*(x>128?1:4)):1);
    this.gEl.style.background=l?`radial-gradient(120% 130% at ${g.get('lx',t)}% ${g.get('ly',t)}%,${rgba(hi)} 0%,${rgba(b)} 46%,${rgba(lo)} 100%)`:rgba(b);
    const f=pt(v,this.cam.get('x',t),this.cam.get('y',t),c('focus'));const cam={ap:c('ap'),fd:f[2]};
    for(const fl of this.floods)fl(t);for(const a of this.actors)a.apply(t,v,cam);this.t=t}
  // largest screen displacement (px) while the shutter is open: decides how many sub-frames to average
  speed(t,dt){let m=0;const W=this.w,H=this.h,far=300;const inn=p=>[clamp(p[0],-far,W+far),clamp(p[1],-far,H+far)];
    const snap=tt=>{const v=this.view(tt),cam={ap:0,fd:1};return this.actors.map(a=>{if(!a.alive(tt)||a.get('o',tt)<.05)return null;const[w,h]=a.size(tt),M=a.matrix(tt,v);const q=[[0,0],[w,0],[w,h],[0,h]].map(p=>inn(pt(M,...p)));const k=Math.min(8,Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])/(w||1));
        const inner=a.parts.map(p=>[p.get('x',tt)*k,p.get('y',tt)*k]);let ty=0;if(a.ent||a.out){a.apply(tt,v,cam);ty=a.units.map(u=>u.now?[u.now[0]*k,u.now[1]*k,u.now[2]]:[0,0,0])}return{q,inner,ty}})};
    const A=snap(t),B=snap(t+dt);A.forEach((a,i)=>{const b=B[i];if(!a||!b)return;a.q.forEach((p,j)=>m=Math.max(m,Math.hypot(p[0]-b.q[j][0],p[1]-b.q[j][1])));a.inner.forEach((p,j)=>m=Math.max(m,Math.hypot(p[0]-b.inner[j][0],p[1]-b.inner[j][1])));
      if(a.ty&&b.ty)a.ty.forEach((p,j)=>{if(p[2]>.03)m=Math.max(m,Math.hypot(p[0]-b.ty[j][0],p[1]-b.ty[j][1]))})});return m}
  // what the gate reads
  probe(t){this.draw(t);const W=this.w,H=this.h;return this.actors.filter(a=>a.vis>.03&&a.kind!=='group').map(a=>{const s=a.screen(t);const on=s.r>0&&s.l<W&&s.b>0&&s.t<H;if(!on)return null;
      const txt=a instanceof Type?(a.text_?.filter(x=>x[0]<=t).at(-1)?.[1]??a.text):null;
      return{id:a.id,kind:a.kind,o:+a.vis.toFixed(3),blur:+(a.bl||0).toFixed(2),z:Math.round((1-a.depth)*this.P),l:Math.round(s.l),r:Math.round(s.r),t:Math.round(s.t),b:Math.round(s.b),zi:+a.el.style.zIndex,text:txt,shown:a.shown,px:a.size_?a.size_*a.scale:0,ui:a.ui,bleed:!!a.opt.bleed,bgpx:a.kind==='box'&&!!a.base.bg,scale:a.scale}}).filter(Boolean)}
  dump(){return{w:this.w,h:this.h,fps:this.fps,dur:this.dur,title:this.title,cuts:this.cuts.sort((a,b)=>a.t-b.t),cues:this.cues.sort((a,b)=>a.t-b.t),shots:this.shots,music:this.music||null,voice:this.voice||null,brand:this.brand,
    actors:this.actors.map(a=>({id:a.id,kind:a.kind,life:a.life,text:a.text||null,ent:a.ent?.how||null,entT:a.ent?.t,out:a.out?.how||null,svg:a.el.querySelectorAll('svg').length,icon:a.kind==='pointer',ui:!!a.ui,size:a.size_||null,w:a.size(a.life[0])[0],over:[].concat(a.opt.over||[]),partMoves:a.parts.flatMap(p=>(p._moves||[]).map(m=>+m.t.toFixed(3))),moves:(a._moves||[]).map(m=>[+m.t.toFixed(3),+m.d.toFixed(3),m.e,m.props.join('+')]),
      html:a.c&&a.ui?a.c.innerText.slice(0,400):null}))}}
}
export async function boot(def,base,clips){const stage=document.getElementById('stage');const f=new Film(document.getElementById('world'),def);f.base=base;f.clips=clips||{};
  stage.style.width=f.w+'px';stage.style.height=f.h+'px';await Promise.all([...document.fonts].map(x=>x.load().catch(()=>{})));await def.build(f,{E,rnd,clamp,lerp,mix});
  await Promise.all([...document.images].map(i=>i.decode().catch(()=>{throw Error('image not found: '+i.getAttribute('src'))})));await f.seek(0);window.film=f;return f}
