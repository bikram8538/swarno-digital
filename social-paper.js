// Native vertical scrolling, mapped to a horizontal hanging-print rail.
(function initSocialRail(){
 const track=document.querySelector('#campaigns .social-scroll-track');
 if(!track)return;
 const stage=track.querySelector('.social-scroll-stage'),rail=track.querySelector('.social-paper-gallery');
 const cards=[...rail.querySelectorAll('.social-paper')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 let travel=0,run=0,stickyTop=0,enabled=false,frame=0,lastX=null,impulse=0,sway=0,velocity=0,previousTime=0,positions=[];
 // Preload the small archive images just before entering the rail.
 const warmImages=()=>rail.querySelectorAll("img").forEach(img=>{img.loading="eager";img.decoding="async"});
 if("IntersectionObserver" in window){const loader=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){warmImages();loader.disconnect()}},{rootMargin:"125% 0px"});loader.observe(track)}else warmImages();
 function reset(){
  enabled=false;track.classList.remove('is-scroll-ready');
  track.style.removeProperty('--stage-height');track.style.removeProperty('--scroll-run');track.style.removeProperty('--sticky-top');
  rail.style.removeProperty('transform');
  cards.forEach(card=>{card.style.removeProperty('--paper-x');card.style.removeProperty('--paper-y');card.style.removeProperty('--paper-z')});
  lastX=null;impulse=sway=velocity=0;previousTime=0;
 }
 function measure(){
  const nav=document.querySelector('nav');
  const navHeight=nav?.getBoundingClientRect().height||0;
  const viewHeight=document.documentElement.clientHeight;
  travel=Math.max(0,rail.offsetWidth-stage.clientWidth);
  positions=cards.map(card=>card.offsetLeft+card.offsetWidth/2);
  const available=viewHeight-navHeight;
  // Small landscape screens and reduced motion keep a native swipeable rail.
  if(reduced.matches||travel<8||stage.offsetHeight>available+1){reset();return;}
  const stageHeight=stage.offsetHeight;
  stickyTop=Math.max(navHeight,Math.round(navHeight+(available-stageHeight)/2));
  run=Math.round(travel*.95);
  track.style.setProperty('--stage-height',stageHeight+'px');
  track.style.setProperty('--scroll-run',run+'px');
  track.style.setProperty('--sticky-top',stickyTop+'px');
  track.classList.add('is-scroll-ready');enabled=true;
  // Clear any horizontal fallback offset after a viewport change.
  if(stage.scrollLeft)stage.scrollLeft=0;
  lastX=null;schedule();
 }
 function render(time){
  frame=0;if(!enabled)return;
  const bounds=track.getBoundingClientRect();
  if(bounds.bottom<0||bounds.top>innerHeight){lastX=null;previousTime=0;return;}
  const progress=clamp((stickyTop-bounds.top)/run,0,1);
  const x=progress*travel;
  const dt=previousTime?clamp((time-previousTime)/16.667,.5,3):1;previousTime=time;
  const delta=lastX===null?0:x-lastX;
  lastX=x;
  // A damped spring gives the hanging material a tiny, scroll-driven swing.
  impulse=clamp(delta/dt*.13,-5.5,5.5);
  velocity+=(impulse-sway)*.11*dt;
  velocity*=Math.pow(.77,dt);sway+=velocity*dt;
  rail.style.transform='translate3d('+(-x).toFixed(2)+'px,0,0)';
  const center=stage.clientWidth/2;
  cards.forEach((card,i)=>{
   const offset=positions[i]-x-center;
   const relative=clamp(offset/(center||1),-1,1);
   const phase=progress*Math.PI*3.5-i*.8;
   // Rotate about the two suspension strings, not the card's centre.
   const swing=sway*(.7+.25*Math.cos(phase))+.75*Math.sin(phase)*Math.min(1,Math.abs(sway));
   const depth=relative*7;
   card.style.setProperty('--paper-y',(depth+swing*.42).toFixed(2)+'deg');
   card.style.setProperty('--paper-x',(swing*.68).toFixed(2)+'deg');
   card.style.setProperty('--paper-z',(-swing*.56).toFixed(2)+'deg');
  });
  if(Math.abs(sway)>.025||Math.abs(velocity)>.025)schedule();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render)}
 // Keep the real project links reachable by keyboard, even offscreen.
 rail.addEventListener('focusin',event=>{
  if(!enabled)return;
  const card=event.target.closest('.social-paper');if(!card)return;
  const x=clamp((stickyTop-track.getBoundingClientRect().top)/run,0,1)*travel;
  const left=card.offsetLeft-x,right=left+card.offsetWidth;
  if(left<10||right>stage.clientWidth-10){
    const target=clamp(card.offsetLeft+card.offsetWidth/2-stage.clientWidth/2,0,travel);
    const top=scrollY+track.getBoundingClientRect().top-stickyTop+target/travel*run;
    scrollTo({top,behavior:'instant'});schedule();
  }
 });
 let resizeFrame=0;
 function resize(){if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;measure()})}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',resize,{passive:true});
 addEventListener('load',resize,{once:true});
 reduced.addEventListener?.('change',resize);
 if('ResizeObserver' in window){const observer=new ResizeObserver(resize);observer.observe(stage);observer.observe(rail);}
 measure();
})();
