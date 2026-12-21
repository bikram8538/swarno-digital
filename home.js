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



// Original photographic collage. The SVG base, keyboard and wrists never
// transform. Only an original-photograph fingertip cutout flexes per strike.
(function setupHeroTyping(){
 const hero=document.querySelector('.hero-paper'),output=document.getElementById('typedService'),svg=hero?.querySelector('.keyboard-photo-rig');
 if(!hero||!output||!svg||reduce)return;
 const toggle=hero.querySelector('.typing-toggle');
 const services=['Web Development','Mobile Apps','Digital Marketing','E-commerce','Custom Software','Graphic Design'];
 const keys={"Q":[446,478,47,47],"W":[508,478,47,47],"E":[570,478,47,47],"R":[631,478,47,47],"T":[694,478,47,47],"Y":[756,478,47,47],"U":[819,478,47,47],"I":[881,478,47,47],"O":[944,478,47,47],"P":[1005,478,47,47],"A":[473,540,47,47],"S":[534,540,47,47],"D":[592,540,47,47],"F":[653,540,47,47],"G":[715,540,47,47],"H":[776,540,47,47],"J":[838,540,47,47],"K":[900,540,47,47],"L":[961,540,47,47],"Z":[476,603,47,47],"X":[542,603,47,47],"C":[619,603,47,47],"V":[678,603,47,47],"B":[739,603,47,47],"N":[800,603,47,47],"M":[861,603,47,47],"-":[1023,416,48,47]," ":[743,664,165,45],"Backspace":[1168,416,92,47]};
 const model={"L2":{"pivot":[480,562],"flex":[1,-10,4]},"L1":{"pivot":[537,605],"flex":[2,-12,5]},"L3":{"pivot":[419,642],"flex":[-2,-7,3]},"L4":{"pivot":[386,674],"flex":[-2,-7,4]},"L0":{"pivot":[582,712],"flex":[1,-9,4]},"R1":{"pivot":[953,635],"flex":[-2,-12,-5]},"R2":{"pivot":[1021,616],"flex":[-1,-11,-4]},"R3":{"pivot":[1051,649],"flex":[2,-9,-3]},"R4":{"pivot":[1091,675],"flex":[3,-12,-5]},"R0":{"pivot":[900,722],"flex":[-2,-10,-4]}};
 const digits=new Map([...svg.querySelectorAll('[data-finger]')].map(el=>[el.dataset.finger,{el,motion:el.querySelector('.photo-digit-motion'),f:model[el.dataset.finger]}]));
 const feedback=svg.querySelector('.photo-key-feedback'),glow=svg.querySelector('.photo-key-glow');
 const assignment={Q:'L4',A:'L4',Z:'L4',W:'L2',S:'L3',X:'L3',E:'L2',D:'L1',C:'L2',R:'L1',T:'L1',F:'L1',G:'L1',V:'L1',B:'L1',Y:'R1',U:'R1',H:'R1',J:'R1',N:'R1',M:'R1',I:'R2',K:'R1',O:'R3',L:'R2',P:'R4','-':'R4',' ':'L0',Backspace:'R4'};
 let service=0,position=0,phase='type',timer=0,frame=0,userPaused=false,visible=true,started=false,active=null;
 const smooth=t=>t*t*(3-2*t);
 function resetStroke(){
  cancelAnimationFrame(frame);frame=0;
  if(active){active.el.setAttribute('opacity','0');active.el.setAttribute('display','none');active.motion.removeAttribute('transform');active=null}
  feedback.setAttribute('opacity','0');feedback.removeAttribute('data-pressed-key');
 }
 function canRun(){return started&&visible&&!document.hidden&&!userPaused}
 function schedule(ms){clearTimeout(timer);if(canRun())timer=setTimeout(step,ms)}
 function strike(character,onContact,done){
  const char=character==='Backspace'?character:character.toUpperCase(),digit=digits.get(assignment[char]),key=keys[char];
  if(!digit||!key){onContact();done();return}
  resetStroke();
  const [x,y,w,h]=key,[px,py]=digit.f.pivot,[fx,fy,turn]=digit.f.flex;
  const duration=char==='Backspace'?220:275+(position%3)*18;
  glow.setAttribute('x',x-w/2);glow.setAttribute('y',y-h/2);glow.setAttribute('width',w);glow.setAttribute('height',h);
  let start=null,contacted=false;active=digit;digit.el.setAttribute('display','inline');
  // Curl the actual fingertip toward its fixed joint, then release. The cutout
  // has a feathered root; a tiny clipped patch covers the newly exposed rim.
  function tick(now){
   if(!canRun()){resetStroke();return}
   if(start===null)start=now;
   const p=Math.min(1,(now-start)/duration);
   const flex=p<.46?smooth(p/.46):p<.60?1:1-smooth((p-.60)/.40);
   const pressing=p>=.42&&p<.73;
   const lift=flex*Math.abs(fy)*1.12;
   const yaw=turn*flex*.72;
   const lateral=fx*flex;
   digit.el.setAttribute('opacity',Math.min(1,flex*5).toFixed(3));
   digit.motion.setAttribute('transform','translate('+lateral.toFixed(2)+' '+lift.toFixed(2)+') rotate('+yaw.toFixed(2)+' '+px+' '+py+')');
   if(pressing){feedback.setAttribute('opacity',(.32+.47*flex).toFixed(3));feedback.setAttribute('data-pressed-key',char)}
   else{feedback.setAttribute('opacity','0');feedback.removeAttribute('data-pressed-key')}
   if(!contacted&&p>=.48){contacted=true;onContact()}
   if(p<1)frame=requestAnimationFrame(tick);else{resetStroke();done()}
  }
  frame=requestAnimationFrame(tick);
 }
 function step(){
  if(!canRun())return;
  const word=services[service];
  if(phase==='type'){
   if(position<word.length){strike(word[position],()=>{position++;output.textContent=word.slice(0,position)},()=>schedule(10));return}
   phase='erase';schedule(1350);return;
  }
  if(position>0){strike('Backspace',()=>{position--;output.textContent=word.slice(0,position)},()=>schedule(8));return}
  service=(service+1)%services.length;phase='type';schedule(400);
 }
 function sync(){clearTimeout(timer);hero.classList.toggle('typing-paused',!canRun());if(!canRun())resetStroke();else if(!active)schedule(250)}
 toggle.hidden=false;
 toggle.addEventListener('click',()=>{
  userPaused=!userPaused;
  const label=userPaused?'Resume typing animation':'Pause typing animation';
  toggle.setAttribute('aria-label',label);toggle.title=label;
  toggle.firstElementChild.textContent=userPaused?'▶':'Ⅱ';sync();
 });
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:0});observer.observe(hero)}
 document.addEventListener('visibilitychange',sync);
 function start(){if(started)return;started=true;output.textContent='';sync()}
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();
