const $=s=>document.querySelector(s),nav=$('nav'),brand=$('#brand'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('#menu').onclick=()=>{$('#menu').setAttribute('aria-expanded',nav.classList.toggle('open'));$('#menu').innerText=nav.classList.contains('open')?'Close ×':'Menu +'};
nav.querySelectorAll('a').forEach(a=>a.onclick=()=>{if(nav.classList.contains('open'))$('#menu').click()});

if(window.gsap&&window.ScrollTrigger&&!reduce){
 gsap.registerPlugin(ScrollTrigger);
 window.addEventListener('load',()=>{
 gsap.from('.line',{yPercent:106,opacity:0,rotateX:-28,stagger:.095,duration:.82,ease:'power3.out'});
 document.querySelectorAll('.reveal').forEach(el=>gsap.from(el,{scrollTrigger:{trigger:el,start:'top 94%',once:true},opacity:0,y:42,duration:.8,ease:'power3.out'}));
 document.querySelectorAll('.drift').forEach(el=>gsap.fromTo(el,{scale:1.08},{scale:1,scrollTrigger:{trigger:el,scrub:true,start:'top bottom',end:'bottom 60%'}}));
 ScrollTrigger.refresh()
 });
}
const views=document.querySelectorAll('[data-view]');
views.forEach(btn=>btn.onclick=()=>{
 views.forEach(el=>el.setAttribute('aria-pressed',el===btn));
 const img=$('#compare');img.src='assets/'+btn.dataset.view+'.webp';img.alt='Gitanjali Group '+btn.textContent;
 if(!reduce&&window.gsap)gsap.fromTo(img,{opacity:.4,y:10},{opacity:1,y:0,duration:.35})
});
const choices=[...document.querySelectorAll('.choices button')];
choices.forEach(btn=>btn.onclick=()=>{
 btn.setAttribute('aria-pressed',btn.getAttribute('aria-pressed')!=='true');
 const services=choices.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.textContent).join(', ');
 $('.draft').href='mailto:hello@swarnodigital.in?subject=Project%20enquiry&body='+encodeURIComponent('Hello Swarno Digital,\n\nI would like to discuss '+(services||'a new project')+'.\n\nBusiness name: \nWebsite: \nProject goals: \nPreferred launch date: ');
});
if(window.gsap&&window.ScrollTrigger&&!reduce){
 if($('.marks'))gsap.from('.marks a img',{scrollTrigger:{trigger:'.marks',start:'top 85%',once:true},scale:.7,opacity:0,stagger:.065,duration:.55,ease:'back.out(1.3)'});
 if($('.fan'))gsap.fromTo('.fan',{y:32},{y:-32,scrollTrigger:{trigger:'.social5',scrub:true,start:'top bottom',end:'bottom top'}});
}
