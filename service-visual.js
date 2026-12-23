// Service showcase: native scroll drives depth and position; a card click selects
// its matching scroll position. Normal links remain available without JavaScript.
(function initServiceGlassDeck(){
 const root=document.querySelector('#capabilities');
 if(!root)return;
 const film=root.querySelector('.service-film'),stage=root.querySelector('.service-stage'),
       deck=root.querySelector('.service-deck'),panel=root.querySelector('.service-popover'),
       controls=root.querySelector('.service-controls');
 const cards=Array.from(root.querySelectorAll('.service-glass-card'));
 if(!film||!stage||!deck||!panel||!controls||cards.length<2)return;
 const name=panel.querySelector('.service-popover-name'),desc=panel.querySelector('.service-popover-desc');
 const detail=panel.querySelector('.service-detail-link'),detailText=panel.querySelector('.service-detail-text');
 const prev=controls.querySelector('.service-prev'),next=controls.querySelector('.service-next'),count=controls.querySelector('.service-count');
 const data=cards.map(card=>({name:card.querySelector('strong').textContent,desc:card.querySelector('.service-card-description').textContent,href:card.getAttribute('href')}));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const short=matchMedia('(max-height: 480px) and (orientation: landscape)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 let active=-1,ready=false,scheduled=0,popAnimation=null,lastProgress=-1;
 function select(index,animate){
  if(active===index)return;
  active=index;
  const item=data[index];
  name.textContent=item.name;desc.textContent=item.desc;
  detail.href=item.href;detail.setAttribute('aria-label','Explore '+item.name);
  detailText.href=item.href;
  detailText.setAttribute('aria-label','Explore '+item.name);
  count.textContent=String(index+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
  prev.disabled=index===0;next.disabled=index===cards.length-1;
  cards.forEach((card,i)=>{
   card.classList.toggle('is-active',i===index);
   card.setAttribute('aria-pressed',String(i===index));
   card.tabIndex=i===index?0:-1;
  });
  if(animate&&panel.animate){
   if(popAnimation)popAnimation.cancel();
   const tilt=getComputedStyle(panel).getPropertyValue('--popover-tilt').trim()||'-4deg';
   popAnimation=panel.animate([
    {opacity:.55,transform:'translate(-50%,24px) rotate('+tilt+') scale(.93)'},
    {opacity:1,transform:'translate(-50%,-5px) rotate('+tilt+') scale(1.025)',offset:.72},
    {opacity:1,transform:'translate(-50%,0) rotate('+tilt+') scale(1)'}
   ],{duration:360,easing:'cubic-bezier(.2,.7,.24,1)'});
  }
 }
 function measure(){
  const box=film.getBoundingClientRect(),range=film.offsetHeight-stage.offsetHeight,
        top=parseFloat(getComputedStyle(stage).top)||0;
  return {box,range,top};
 }
 function update(){
  scheduled=0;
  if(!ready)return;
  const {box,range,top}=measure();
  if(range<=0)return;
  const t=clamp((top-box.top)/range)*(cards.length-1);
  const index=Math.round(t);
  select(index,active>=0);
  const n=cards.length,cardWidth=cards[0].offsetWidth;
  const mobile=deck.clientWidth<=760;
  const gap=cardWidth*(mobile?.64:.53);
  const leftSpan=mobile?n/2:3.7,rightSpan=n-leftSpan;
  cards.forEach((card,i)=>{
   // Bias the visible deck toward the left, fading each end before wrapping.
   const delta=((i-t+leftSpan)%n+n)%n-leftSpan,dist=Math.abs(delta);
   const lift=clamp(1-dist),x=delta*gap;
   const y=-x*(mobile?.16:.14)-lift*Math.min(45,cardWidth*.14);
   const z=lift*68-dist*19;
   const scale=1+lift*.055-Math.min(dist,3)*(mobile?.014:.035);
   const opacity=Math.min(clamp((delta+leftSpan)/.45),clamp((rightSpan-delta)/.35));
   card.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateZ('+((mobile?-24:-31)+lift*2)+'deg) rotateY('+(-37+lift*7)+'deg) rotateX(10deg) scale('+scale+')';
   card.style.zIndex=String(100-Math.round(dist*20));
   card.style.opacity=String(opacity);
   card.style.visibility=opacity>.02?'visible':'hidden';
   card.style.pointerEvents=opacity>.1?'auto':'none';
   if(opacity>.02)card.removeAttribute('aria-hidden');else card.setAttribute('aria-hidden','true');
  });
  lastProgress=t;
 }
 function schedule(){
  if(ready&&!scheduled)scheduled=requestAnimationFrame(update);
 }
 function jump(index){
  if(!ready)return;
  index=clamp(index,0,cards.length-1);
  const {box,range,top}=measure();
  window.scrollTo({top:scrollY+box.top-top+range*index/(cards.length-1),behavior:'smooth'});
 }
 function syncMode(){
  const allowed=!motion.matches&&!short.matches;
  if(allowed===ready){schedule();return}
  ready=allowed;
  if(ready){
   film.classList.add('is-ready');film.style.setProperty('--service-steps',cards.length-1);
   panel.hidden=false;controls.hidden=false;
   cards.forEach(card=>card.setAttribute('role','button'));
   active=-1;update();
  }else{
   film.classList.remove('is-ready');panel.hidden=true;controls.hidden=true;
   if(popAnimation)popAnimation.cancel();
   cards.forEach(card=>{
    card.classList.remove('is-active');card.removeAttribute('role');card.removeAttribute('aria-pressed');card.removeAttribute('aria-hidden');card.removeAttribute('tabindex');
    ['transform','z-index','opacity','visibility','pointer-events'].forEach(key=>card.style.removeProperty(key));
   });
   active=-1;
  }
  if(window.ScrollTrigger)requestAnimationFrame(()=>window.ScrollTrigger.refresh());
 }
 cards.forEach((card,i)=>{
  card.addEventListener('click',event=>{
   if(!ready||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
   event.preventDefault();jump(i);
  });
  card.addEventListener('keydown',event=>{
   if(!ready)return;
   if(event.key===' '){event.preventDefault();jump(i)}
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){
    event.preventDefault();jump(active+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1));
   }
  });
 });
 prev.addEventListener('click',()=>jump(active-1));
 next.addEventListener('click',()=>jump(active+1));
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',syncMode,{passive:true});
 addEventListener('load',schedule,{once:true});
 motion.addEventListener('change',syncMode);short.addEventListener('change',syncMode);
 syncMode();
})();
