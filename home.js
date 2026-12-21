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

// The service ticker and the artwork share one clock. Each character maps to
// the photographed keyboard coordinates, including the physical Backspace key.
(function setupHeroTyping(){
 const hero=document.querySelector('.hero-paper');
 const output=document.getElementById('typedService');
 if(!hero||!output||reduce)return;
 const keyLight=hero.querySelector('.key-light');
 const left=hero.querySelector('.typing-hand-left');
 const right=hero.querySelector('.typing-hand-right');
 const toggle=hero.querySelector('.typing-toggle');
 const services=['Web Development','Mobile Apps','Digital Marketing','E-commerce','Custom Software','Graphic Design'];
 // Original artwork is 1536 x 1024. Coordinates are centres of its actual keys.
 const keys={Q:[446,478],W:[508,478],E:[570,478],R:[631,478],T:[694,478],Y:[756,478],U:[819,478],I:[881,478],O:[944,478],P:[1005,478],A:[473,540],S:[534,540],D:[592,540],F:[653,540],G:[715,540],H:[776,540],J:[838,540],K:[900,540],L:[961,540],Z:[476,603],X:[542,603],C:[619,603],V:[678,603],B:[739,603],N:[800,603],M:[861,603],'-':[1081,416],' ':[740,693,170,47],Backspace:[1170,415,91,48]};
 let service=0,position=0,phase='type',timer=0,userPaused=false,visible=true,started=false;
 let keyAnimation=null,leftAnimation=null,rightAnimation=null;
 const percent=(value,total)=>value/total*100+'%';
 function strike(character){
  const back=character==='Backspace',key=keys[back?character:character.toUpperCase()];
  if(!key||typeof keyLight.animate!=='function')return;
  const [x,y,w=49,h=47]=key;
  keyLight.style.setProperty('--key-x',percent(x,1536));
  keyLight.style.setProperty('--key-y',percent(y,1024));
  keyLight.style.setProperty('--key-w',percent(w,1536));
  keyLight.style.setProperty('--key-h',percent(h,1024));
  keyAnimation?.cancel();
  keyAnimation=keyLight.animate([
   {opacity:0,transform:'translate(-50%,-50%) scale(1)'},
   {opacity:1,transform:'translate(-50%,-50%) scale(.94)',offset:.25},
   {opacity:.65,transform:'translate(-50%,-50%) scale(.99)',offset:.55},
   {opacity:0,transform:'translate(-50%,-50%) scale(1)'}
  ],{duration:back?145:205,easing:'ease-out'});
  const useLeft=!back&&x<768,hand=useLeft?left:right;
  const direction=useLeft?-1:1;
  const toward=(x-(useLeft?480:970))/320;
  const dx=Math.max(-.7,Math.min(.7,toward))*0.8;
  const endX=back?1.1:dx;
  const lifting=back?-1.2:-.55;
  const turn=back?-1.65:direction*.9;
  if(useLeft)leftAnimation?.cancel();else rightAnimation?.cancel();
  const animation=hand.animate([
   {opacity:0,transform:'translate(0,0) rotate(0deg)'},
   {opacity:1,transform:'translate('+endX+'%,'+lifting+'%) rotate('+turn+'deg)',offset:.32},
   {opacity:1,transform:'translate('+endX*.3+'%,.23%) rotate('+(-turn*.3)+'deg)',offset:.62},
   {opacity:0,transform:'translate(0,0) rotate(0deg)'}
  ],{duration:back?145:205,easing:'ease-in-out'});
  if(useLeft)leftAnimation=animation;else rightAnimation=animation;
 }
 function canRun(){return started&&visible&&!document.hidden&&!userPaused}
 function schedule(ms){clearTimeout(timer);if(canRun())timer=setTimeout(step,ms)}
 function step(){
  if(!canRun())return;
  const word=services[service];
  if(phase==='type'){
   if(position<word.length){
    strike(word[position]);position++;output.textContent=word.slice(0,position);
    schedule(125+(position%3)*24);return;
   }
   phase='erase';schedule(1450);return;
  }
  if(position>0){
   strike('Backspace');position--;output.textContent=word.slice(0,position);
   schedule(85);return;
  }
  service=(service+1)%services.length;phase='type';schedule(400);
 }
 function sync(){
  clearTimeout(timer);
  const paused=!canRun();
  hero.classList.toggle('typing-paused',paused);
  if(paused){keyAnimation?.cancel();leftAnimation?.cancel();rightAnimation?.cancel()}
  else schedule(260);
 }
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
 function start(){
  if(started)return;started=true;output.textContent='';sync();
 }
 if(document.readyState==='complete')start();
 else window.addEventListener('load',start,{once:true});
})();
