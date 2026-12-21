const words=$('#about p');words.innerHTML=words.textContent.split(' ').map(w=>'<span>'+w+'</span>').join(' ');
// A curved project wheel driven by native page scrolling.
const stage=$('#stage'),film=$('#film'),deck=$('.wheel-deck');
const panels=[...deck.querySelectorAll('.wheel-card')];
const wheelInfo=$('.wheel-info'),wheelName=$('#wheelName'),wheelCategory=$('#wheelCategory');
const wheelPrev=$('#wheelPrev'),wheelNext=$('#wheelNext'),wheelCount=$('#wheelCount');
const clamp=v=>Math.max(0,Math.min(1,v));
let wheelIndex=-1;
const workSection=$('#work');
// Read each card's own frame palette once; keep the ambient colors light enough
// for the existing navy text. Interpolate fractional progress, not just index changes.
const readColor=(el,key)=>{
 const hex=el.style.getPropertyValue(key).trim();
 return /^#[a-f\d]{6}$/i.test(hex)?hex.slice(1).match(/../g).map(v=>parseInt(v,16)):[174,183,220];
};
const mixColor=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const light=[247,247,251];
const wheelPalettes=panels.map(el=>{
 const a=readColor(el,'--project-a'),b=readColor(el,'--project-b'),c=readColor(el,'--project-c');
 return [mixColor(light,a,.24),mixColor(light,b,.055),mixColor(light,mixColor(a,c,.45),.42)];
});
const ambientKeys=['--wheel-wash','--wheel-base','--wheel-glow'];
let lastTone='';
function updateWheelTone(t){
 const i=Math.floor(t),f=t-i,a=wheelPalettes[i],b=wheelPalettes[Math.min(i+1,wheelPalettes.length-1)];
 const colors=a.map((color,k)=>'rgb('+mixColor(color,b[k],f).map(Math.round).join(',')+')');
 const signature=colors.join('|');
 if(signature===lastTone)return;
 lastTone=signature;
 colors.forEach((color,k)=>workSection.style.setProperty(ambientKeys[k],color));
}
if(!reduce){
 film.classList.add('wheel-ready');
 film.style.setProperty('--wheel-steps',panels.length-1);
 wheelInfo.hidden=false;
}
function moveFilm(){
 if(reduce||!film.classList.contains('wheel-ready'))return;
 const box=film.getBoundingClientRect(),range=film.offsetHeight-stage.offsetHeight;
 if(range<=0)return;
 const pinTop=parseFloat(getComputedStyle(stage).top)||0;
 const t=clamp((pinTop-box.top)/range)*(panels.length-1);
 const active=Math.round(t),n=panels.length;
 updateWheelTone(t);
 if(active!==wheelIndex){
  wheelIndex=active;
  wheelName.textContent=panels[active].dataset.name;
  wheelCategory.textContent=panels[active].dataset.category;
  wheelCount.textContent=String(active+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
  wheelPrev.disabled=active===0;
  wheelNext.disabled=active===n-1;
 }
 const radiusY=deck.clientHeight*.57, radiusX=deck.clientWidth*.42;
 panels.forEach((el,i)=>{
  // Wrap at the far side of the wheel; that part remains outside the visible arc.
  const d=((i-t+n/2)%n+n)%n-n/2,dist=Math.abs(d),theta=d*.34;
  const x=-radiusX*(1-Math.cos(theta)),y=radiusY*Math.sin(theta);
  const scale=1-Math.min(dist,3.5)*.09;
  const visible=dist<3.35;
  el.style.transform='translate(-50%, -50%) translate3d('+x+'px,'+y+'px,0) rotate('+d*15+'deg) scale('+scale+')';
  el.style.zIndex=String(100-Math.round(dist*20));
  el.style.opacity=String(clamp((3.35-dist)/.42));
  el.style.visibility=visible?'visible':'hidden';
  el.style.pointerEvents=visible?'auto':'none';
  el.tabIndex=i===active?0:-1;
  el.classList.toggle('is-current',i===active);
  if(visible)el.removeAttribute('aria-hidden');else el.setAttribute('aria-hidden','true');
 });
}
function jumpWheel(delta){
 if(reduce)return;
 const next=Math.max(0,Math.min(panels.length-1,wheelIndex+delta));
 const top=film.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0);
 const range=film.offsetHeight-stage.offsetHeight;
 window.scrollTo({top:top+range*next/(panels.length-1),behavior:'smooth'});
}
wheelPrev.addEventListener('click',()=>jumpWheel(-1));
wheelNext.addEventListener('click',()=>jumpWheel(1));
stage.addEventListener('keydown',e=>{
 if(reduce)return;
 if(e.key==='ArrowUp'||e.key==='ArrowLeft'||e.key==='ArrowDown'||e.key==='ArrowRight'){
  e.preventDefault();
  jumpWheel(e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1);
 }
});
function scrollFrame(){moveFilm();
 const w=document.documentElement.clientWidth,m=w<=700,top=m?90:105,end= Math.min(m?175:Math.min(225,w*.28),w*.56),k=Math.min(1,Math.max(0,scrollY/(top+w*.08))),s=reduce||document.body.classList.contains('archive')?1:1-(1-k)**2;
 brand.style.transform='translate('+w*.04+'px,'+(top*(1-s)+((m?62:76)-end*.149)/2*s)+'px) scale('+(1-s+s*end/brand.offsetWidth)+')';
 document.body.classList.toggle('scrolled',scrollY>60);
 const p=(innerHeight-words.getBoundingClientRect().top)/(innerHeight*.6);
 Array.from(words.children).forEach((a,i)=>a.style.opacity=reduce||p>i/words.children.length?1:.26)
}
let wheelFrame=0;
function scheduleScrollFrame(){if(!wheelFrame)wheelFrame=requestAnimationFrame(()=>{wheelFrame=0;scrollFrame()})}
addEventListener('scroll',scheduleScrollFrame,{passive:true});addEventListener('resize',scheduleScrollFrame);scrollFrame();


// All keycaps and finger joints live inside a stationary SVG. Only the
// corresponding digit's silhouette, nail and creases are redrawn.
(function setupHeroTyping(){
 const hero=document.querySelector('.hero-paper'),output=document.getElementById('typedService'),svg=hero?.querySelector('.keyboard-vector');
 if(!hero||!output||!svg||reduce)return;
 const toggle=hero.querySelector('.typing-toggle');
 const services=['Web Development','Mobile Apps','Digital Marketing','E-commerce','Custom Software','Graphic Design'];
 const model={"fingers":{"L4":{"base":[418,675],"rest":[440,565],"width":44,"bend":-8},"L3":{"base":[456,663],"rest":[488,534],"width":48,"bend":-7},"L2":{"base":[493,664],"rest":[532,512],"width":52,"bend":-4},"L1":{"base":[531,688],"rest":[588,558],"width":51,"bend":5},"L0":{"base":[551,761],"rest":[619,677],"width":52,"bend":25},"R1":{"base":[1003,697],"rest":[914,562],"width":51,"bend":-5},"R2":{"base":[1041,677],"rest":[978,536],"width":52,"bend":4},"R3":{"base":[1079,680],"rest":[1031,553],"width":48,"bend":7},"R4":{"base":[1118,691],"rest":[1083,589],"width":44,"bend":8},"R0":{"base":[985,773],"rest":[901,688],"width":52,"bend":-25}},"keys":{"~":[352.04,414.5],"1":[413.11,414.5],"2":[474.18,414.5],"3":[535.24,414.5],"4":[596.3,414.5],"5":[657.38,414.5],"6":[718.44,414.5],"7":[779.5,414.5],"8":[840.57,414.5],"9":[901.64,414.5],"0":[962.71,414.5],"-":[1023.77,414.5],"+":[1084.85,414.5],"Backspace":[1168.44,414.5],"Tab":[366.25,478.5],"Q":[441.33,478.5],"W":[501.99,478.5],"E":[562.65,478.5],"R":[623.32,478.5],"T":[683.98,478.5],"Y":[744.65,478.5],"U":[805.31,478.5],"I":[865.97,478.5],"O":[926.64,478.5],"P":[987.3,478.5],"[":[1047.97,478.5],"]":[1108.63,478.5],"\\":[1180.23,478.5],"CapsLock":[375.55,542.5],"A":[460.41,542.5],"S":[522.01,542.5],"D":[583.62,542.5],"F":[645.25,542.5],"G":[706.85,542.5],"H":[768.46,542.5],"J":[830.07,542.5],"K":[891.69,542.5],"L":[953.3,542.5],";":[1014.91,542.5],"'":[1076.54,542.5],"Enter":[1164.42,542.5],"Shift":[389.89,606.5],"Z":[489.41,606.5],"X":[551.63,606.5],"C":[613.88,606.5],"V":[676.11,606.5],"B":[738.34,606.5],"N":[800.58,606.5],"M":[862.81,606.5],",":[925.04,606.5],".":[987.27,606.5],"/":[1049.5,606.5],"ShiftRight":[1151.07,606.5],"Control":[357.27,670.5],"Alt":[433.25,670.5],"Meta":[512.54,670.5]," ":[771.5,670.5],"MetaRight":[1030.46,670.5],"AltRight":[1109.75,670.5],"ControlRight":[1185.73,670.5]}};
 const keys=new Map([...svg.querySelectorAll('[data-key]')].map(key=>[key.dataset.key,key]));
 const digits=new Map([...svg.querySelectorAll('[data-finger]')].map(el=>{
  const f=model.fingers[el.dataset.finger];
  return [el.dataset.finger,{el,f,skin:el.querySelector('.finger-skin'),ink:el.querySelector('.finger-ink'),nail:el.querySelector('.finger-nail'),crease:el.querySelector('.finger-creases'),shine:el.querySelector('.finger-shine')}];
 }));
 const assignment={Q:'L4',A:'L4',Z:'L4',W:'L3',S:'L3',X:'L3',E:'L2',D:'L2',C:'L2',R:'L1',T:'L1',F:'L1',G:'L1',V:'L1',B:'L1',Y:'R1',U:'R1',H:'R1',J:'R1',N:'R1',M:'R1',I:'R2',K:'R2',O:'R3',L:'R3',P:'R4','-':'R4',' ':'L0',Backspace:'R4'};
 let service=0,position=0,phase='type',timer=0,frame=0,userPaused=false,visible=true,started=false,active=null;
 const smooth=t=>t*t*(3-2*t);
 const mix=(a,b,t)=>a+(b-a)*t;
 function pose(d,tip,press=0){
  const {f}=d,[bx,by]=f.base,[tx,ty]=tip,dx=tx-bx,dy=ty-by,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
  const w=f.width,bend=f.bend*(1-.35*press);
  const p=(t,side)=>[bx+dx*t+nx*side,by+dy*t+ny*side].map(n=>n.toFixed(1)).join(' ');
  const shape='M'+p(0,w*.51)+' Q'+p(.43,bend+w*.53)+' '+p(.82,bend*.35+w*.39)+' Q'+p(1.055,w*.34)+' '+p(1.055,0)+' Q'+p(1.055,-w*.34)+' '+p(.82,bend*.35-w*.39)+' Q'+p(.43,bend-w*.53)+' '+p(0,-w*.51)+' Z';
  const nail='M'+p(.79,w*.21)+' Q'+p(.95,w*.24)+' '+p(1,0)+' Q'+p(.95,-w*.24)+' '+p(.79,-w*.21)+' Q'+p(.75,0)+' '+p(.79,w*.21)+' Z';
  const crease=t=>'M'+p(t,w*.27)+' Q'+p(t+.035,0)+' '+p(t,-w*.26);
  d.skin.setAttribute('d',shape);d.ink.setAttribute('d',shape);d.nail.setAttribute('d',nail);
  d.crease.setAttribute('d',crease(.52)+' '+crease(.59));
  d.shine.setAttribute('d','M'+p(.17,w*.11)+' Q'+p(.52,w*.14+bend*.35)+' '+p(.74,w*.12));
 }
 function resetStroke(){
  cancelAnimationFrame(frame);frame=0;
  if(!active)return;
  pose(active.d,active.d.f.rest);
  active.d.el.classList.remove('is-reaching');
  active.key.classList.remove('is-pressed');
  active.cap.removeAttribute('transform');
  active=null;
 }
 function canRun(){return started&&visible&&!document.hidden&&!userPaused}
 function schedule(ms){clearTimeout(timer);if(canRun())timer=setTimeout(step,ms)}
 // On the contact frame the finger reaches the key, the keycap depresses,
 // and the actual text changes. Release returns the digit to its rest pose.
 function strike(character,onContact,done){
  const char=character==='Backspace'?character:character.toUpperCase();
  const d=digits.get(assignment[char]),key=keys.get(char),target=model.keys[char];
  if(!d||!key||!target){onContact();done();return}
  resetStroke();
  const duration=char==='Backspace'?235:285+(position%3)*20;
  const [tx,ty]=target;
  // Contact near the lower edge, with a short lift before tapping.
  const at=[tx,ty+(char==='Backspace'?18:7)];
  const cap=key.querySelector('.keycap');
  let start=null,contacted=false;
  active={d,key,cap};
  d.el.classList.add('is-reaching');
  function tick(now){
   if(!canRun()){resetStroke();return}
   if(start===null)start=now;
   const p=Math.min(1,(now-start)/duration);
   const reach=p<.42?smooth(p/.42):p<.64?1:1-smooth((p-.64)/.36);
   const press=p<.42?0:p<.54?smooth((p-.42)/.12):p<.7?1-smooth((p-.54)/.16):0;
   const arc=p<.42?Math.sin(Math.PI*p/.42)*13:0;
   pose(d,[mix(d.f.rest[0],at[0],reach),mix(d.f.rest[1],at[1],reach)-arc+press*4],press);
   if(p>=.42&&p<.7){key.classList.add('is-pressed');cap.setAttribute('transform','translate(0 '+(press*5).toFixed(1)+')')}
   else{key.classList.remove('is-pressed');cap.removeAttribute('transform')}
   if(!contacted&&p>=.48){contacted=true;onContact()}
   if(p<1)frame=requestAnimationFrame(tick);
   else{resetStroke();done()}
  }
  frame=requestAnimationFrame(tick);
 }
 function step(){
  if(!canRun())return;
  const word=services[service];
  if(phase==='type'){
   if(position<word.length){strike(word[position],()=>{position++;output.textContent=word.slice(0,position)},()=>schedule(18));return}
   phase='erase';schedule(1450);return;
  }
  if(position>0){strike('Backspace',()=>{position--;output.textContent=word.slice(0,position)},()=>schedule(10));return}
  service=(service+1)%services.length;phase='type';schedule(400);
 }
 function sync(){
  clearTimeout(timer);
  hero.classList.toggle('typing-paused',!canRun());
  if(!canRun())resetStroke();else if(!active)schedule(250);
 }
 digits.forEach(d=>pose(d,d.f.rest));
 toggle.hidden=false;
 toggle.addEventListener('click',()=>{
  userPaused=!userPaused;
  const label=userPaused?'Resume typing animation':'Pause typing animation';
  toggle.setAttribute('aria-label',label);toggle.title=label;
  toggle.firstElementChild.textContent=userPaused?'▶':'Ⅱ';
  sync();
 });
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:0});
  observer.observe(hero);
 }
 document.addEventListener('visibilitychange',sync);
 function start(){if(started)return;started=true;output.textContent='';sync()}
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();
