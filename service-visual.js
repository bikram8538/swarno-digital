// Native-scroll visual preview; the original service links stay untouched.
(function initServiceVisual(){
 const root=document.querySelector('#capabilities');
 if(!root)return;
 const rows=Array.from(root.querySelectorAll('.offer'));
 const frames=Array.from(root.querySelectorAll('.service-visual-frame'));
 if(rows.length!==frames.length||!rows.length)return;
 let active=0,scheduled=0;
 function select(i){
  if(i===active)return;
  active=i;
  frames.forEach((frame,index)=>frame.classList.toggle('is-active',index===i));
 }
 function update(){
  scheduled=0;
  const section=root.getBoundingClientRect();
  if(section.bottom<=0||section.top>=innerHeight)return;
  // The nearest service to the upper-middle reading line drives the visual.
  const readingLine=Math.min(innerHeight*.34,340);
  let nearest=0,distance=Infinity;
  rows.forEach((row,i)=>{
   const rect=row.getBoundingClientRect();
   const d=Math.abs(rect.top+rect.height/2-readingLine);
   if(d<distance){distance=d;nearest=i}
  });
  select(nearest);
 }
 function schedule(){
  if(!scheduled)scheduled=requestAnimationFrame(update);
 }
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 addEventListener('load',schedule,{once:true});
 schedule();
})();
