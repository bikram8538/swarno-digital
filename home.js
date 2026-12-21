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
function makeMark(){
 const box=$('#art'),outline=box.querySelector('path'),len=outline.getTotalLength();
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,2000);
 cam.position.z=540;
 const pts=Array.from({length:280},(_,i)=>{let p=outline.getPointAtLength(i*len/280);return new THREE.Vector2(p.x-1350,145-p.y)});
 const geo=new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:53,bevelSize:2,bevelThickness:2,bevelSegments:3});geo.center();
 const mark=new THREE.Mesh(geo,[new THREE.MeshStandardMaterial({color:0xeb3238,roughness:.33}),new THREE.MeshStandardMaterial({color:0x161b6f,roughness:.38})]);
 scene.add(mark,new THREE.AmbientLight(0xffffff,1.05));const sun=new THREE.DirectionalLight(0xffffff,2.05);sun.position.set(3,4,5);scene.add(sun);const rim=new THREE.DirectionalLight(0xdbe5ff,.7);rim.position.set(-4,1,2);scene.add(rim);
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 function resize(){cam.aspect=box.clientWidth/box.clientHeight;cam.updateProjectionMatrix();renderer.setSize(box.clientWidth,box.clientHeight,false)}
 resize();box.append(renderer.domElement);box.querySelector('svg').style.display='none';
 let x=0,y=0;
 function draw(ms){if(box.getBoundingClientRect().bottom>0){
 mark.rotation.y=-.4+(reduce?0:Math.sin(ms*.0009)*.21+scrollY/innerHeight*2.5+x);
 mark.rotation.x=.18+y;mark.rotation.z=.09;renderer.render(scene,cam)}
 if(!reduce)requestAnimationFrame(draw)}
 addEventListener('resize',()=>{resize();if(reduce)draw(0)});
 if(!reduce)addEventListener('pointermove',e=>{x=(e.clientX/innerWidth-.5)*.36;y=(e.clientY/innerHeight-.5)*.24});
 draw(0);
}
try{makeMark()}catch(e){console.info('Using SVG fallback')}

