const words=$('#about p');words.innerHTML=words.textContent.split(' ').map(w=>'<span>'+w+'</span>').join(' ');
const cases=[
[5,'Jewellery / E-commerce','Jhuli India','From a portrait to the collection','A close portrait opens the store. The jewellery stays in focus while one red button takes visitors to the collection.','The black navigation strip echoes the photograph. As visitors scroll, the image gives way to a catalogue organised around finding a match.'],
[24,'Art & culture / Editorial','Nature of the Canvas','A landscape sets the scale','The opening photograph fills the width of the page. Above it, the tree symbol and navigation share a narrow strip of sky.','Below the landscape, the page switches to a white background. The short introduction gives readers a quieter space to move from the image into the articles.'],
[45,'Hospitality / Restaurant','Priya Japan','From the dining room to the menu','A photograph of the dining room introduces Priya before visitors choose a dish. The restaurant mark sits at the centre of the image.','A row of circular food photographs bridges the room and the menu. Visitors can recognise a category by its image before browsing the individual dishes.']];
const hero=n=>'assets/show'+n+(n===1?'.webp':'.jpg');
const stage=$('#stage'),film=$('#film');
const panels=cases.map(([id,kind,name,tag],n)=>{
 const el=document.createElement('button');el.className='scene';el.innerHTML='<img alt="" src="'+hero(n)+'"><div class="caption"><small>0'+(n+1)+' / 03　 ·　 '+kind+'</small><strong>'+name+'</strong><span>'+tag+'</span><i>View project ↗︎</i></div>';
 el.onclick=()=>location.href='projects/'+id+'.html';stage.insertBefore(el,$('.progress'));return el
});
function clamp(v){return Math.max(0,Math.min(1,v))}
function moveFilm(){
 if(reduce||document.body.classList.contains('archive'))return;
 const box=film.getBoundingClientRect(),h=stage.offsetHeight,top=innerHeight-h;
 const t=clamp((top-box.top)/(box.height-h))*3;
 const enter=clamp((box.top-top)/Math.max(1,film.offsetTop-top));
 stage.style.clipPath='inset(0 '+(4*enter)+'vw)';
 panels.forEach((el,n)=>{
 const y=n?clamp((n-t+.16)/.68):0, out=clamp((t-n-.48)/.68);
 el.style.transform='translate3d(0,'+100*y+'%,0)';
 el.firstChild.style.transform='translateY('+(-y*23-out*5)+'%) scale('+(1+y*.08+out*.13+enter*.12)+')';
 const cap=el.lastChild;cap.style.transform='translateY('+(y*70-out*75)+'px)';cap.style.opacity=1-out;
 el.inert=n!==Math.floor(Math.min(2,t+.18));
 });
 $('.progress b').style.transform='scaleX('+(t/3)+')'
}
function scrollFrame(){moveFilm();
 const w=document.documentElement.clientWidth,m=w<=700,top=m?90:105,end= Math.min(m?175:Math.min(225,w*.28),w*.56),k=Math.min(1,Math.max(0,scrollY/(top+w*.08))),s=reduce||document.body.classList.contains('archive')?1:1-(1-k)**2;
 brand.style.transform='translate('+w*.04+'px,'+(top*(1-s)+((m?62:76)-end*.149)/2*s)+'px) scale('+(1-s+s*end/brand.offsetWidth)+')';
 const p=(innerHeight-words.getBoundingClientRect().top)/(innerHeight*.6);
 Array.from(words.children).forEach((a,i)=>a.style.opacity=reduce||p>i/words.children.length?1:.26)
}
addEventListener('scroll',scrollFrame,{passive:true});addEventListener('resize',scrollFrame);scrollFrame();
function makeMark(){
 const box=$('#art'),outline=box.querySelector('path'),len=outline.getTotalLength();
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,2000);
 cam.position.z=570;
 const pts=Array.from({length:280},(_,i)=>{let p=outline.getPointAtLength(i*len/280);return new THREE.Vector2(p.x-1350,145-p.y)});
 const geo=new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:53,bevelSize:2,bevelThickness:2,bevelSegments:3});geo.center();
 const mark=new THREE.Mesh(geo,[new THREE.MeshStandardMaterial({color:0xeb3238,roughness:.46}),new THREE.MeshStandardMaterial({color:0x161b6f,roughness:.45})]);
 scene.add(mark,new THREE.AmbientLight(0xffffff,1.6));const sun=new THREE.DirectionalLight(0xffffff,1.9);sun.position.set(3,4,5);scene.add(sun);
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
