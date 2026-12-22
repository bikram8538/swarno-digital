/* Photographic keyboard rig. All visible skin, cuffs, paper and key textures are
   sampled from the original artwork. A separate clean plate reconstructs only
   the hidden portions of the keyboard and paper. The original SVG remains the exact neutral pose. */
(function(root){
 'use strict';
 const W=1536,H=1024;
 const left={x:190,y:465,w:470,h:559,path:'M 215 1024 Q 258 972 288 946 L 303 901 Q 309 875 319 852 L 342 846 L 341 754 Q 338 729 348 705 C 360 680 366 653 376 627 Q 388 593 406 571 Q 431 537 456 518 Q 481 497 501 489 Q 520 482 530 500 Q 536 516 518 537 L 498 560 Q 489 577 482 597 L 470 650 Q 470 663 479 658 Q 490 615 513 582 Q 538 550 558 541 Q 577 531 586 545 Q 592 557 577 574 Q 548 600 541 629 L 533 697 Q 535 728 539 742 Q 546 711 558 684 Q 573 647 589 645 Q 606 642 614 655 Q 621 671 610 691 Q 599 719 594 747 Q 591 796 564 838 L 525 905 Q 536 919 529 947 L 516 989 L 510 1024 Z',tips:{middle:[509,501],index:[574,550],ring:[434,558],pinky:[389,613],thumb:[594,657]}};
 const right={x:825,y:520,w:505,h:504,path:'M 979 1024 L 977 964 Q 949 942 927 917 Q 889 870 879 826 L 861 742 Q 854 728 856 705 L 853 681 Q 847 665 853 676 Q 855 660 861 655 Q 875 650 886 664 L 918 710 Q 927 706 925 689 Q 922 649 905 612 Q 891 578 885 565 Q 880 550 892 544 Q 905 540 918 553 L 941 573 Q 936 557 949 551 Q 974 534 995 547 Q 1014 554 1030 569 Q 1048 573 1065 588 Q 1089 603 1099 624 Q 1115 648 1124 691 L 1127 733 Q 1138 769 1148 807 L 1153 871 Q 1174 860 1190 899 L 1209 936 Q 1256 970 1290 1024 Z',tips:{index:[899,556],middle:[982,554],ring:[1039,579],pinky:[1073,601],thumb:[867,668]}};
 // Source-space key centres measured from the supplied photograph.
 const keys={Q:[446,478],W:[508,478],E:[569,478],R:[630,478],T:[692,478],Y:[753,478],U:[814,478],I:[875,478],O:[936,478],P:[995,478],A:[462,540],S:[523,540],D:[585,540],F:[647,540],G:[708,540],H:[770,540],J:[831,540],K:[891,540],L:[951,540],Z:[492,602],X:[553,602],C:[617,602],V:[678,602],B:[739,602],N:[800,602],M:[861,602],'-':[1023,417],' ':[745,660],Backspace:[1167,417]};
 const fingers={Q:['L','ring'],W:['L','middle'],E:['L','index'],R:['L','index'],T:['L','index'],A:['L','ring'],S:['L','middle'],D:['L','index'],F:['L','index'],G:['L','index'],Z:['L','pinky'],X:['L','middle'],C:['L','index'],V:['L','index'],B:['L','index'],Y:['R','index'],U:['R','index'],I:['R','index'],O:['R','middle'],P:['R','middle'],H:['R','index'],J:['R','index'],K:['R','index'],L:['R','middle'],N:['R','index'],M:['R','index'],'-':['R','ring'],' ':['R','thumb'],Backspace:['R','pinky']};
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const zero=()=>({dx:0,dy:0,tip:null,press:0});
 function target(char){const [side,finger]=fingers[char],hand=side==='L'?left:right,tip=hand.tips[finger],key=keys[char];return {side,pose:{tip,dx:key[0]-tip[0],dy:key[1]+5-tip[1],press:1}};}
 function blend(a,b,t){return {dx:mix(a.dx,b.dx,t),dy:mix(a.dy,b.dy,t),tip:a.tip&&b.tip?[mix(a.tip[0],b.tip[0],t),mix(a.tip[1],b.tip[1],t)]:b.tip||a.tip,press:mix(a.press,b.press,t)};}
 function createRig(photo,cleanPhoto,canvas,makeCanvas,Path,preferGPU=true){
  const aligned=makeCanvas(W,H),ac=aligned.getContext('2d');
  ac.drawImage(cleanPhoto,0,0,W,695,0,0,W,695);ac.drawImage(cleanPhoto,0,695,W,49,0,695,W,55);ac.drawImage(cleanPhoto,0,744,W,280,0,750,W,274);
  function buildHand(h){
   const sprite=makeCanvas(h.w,h.h),s=sprite.getContext('2d'),path=new Path(h.path);
   s.save();s.translate(-h.x,-h.y);s.clip(path);s.drawImage(photo,0,0,W,H);s.restore();
   const patch=makeCanvas(h.w,h.h),p=patch.getContext('2d');
   // Feather only the outer rim of the reconstructed plate, then retain opaque
   // coverage over the entire old hand and its shadow (no double hand).
   p.save();p.translate(-h.x,-h.y);p.fillStyle='#fff';p.strokeStyle='#fff';p.lineWidth=24;p.lineJoin='round';p.shadowColor='#fff';p.shadowBlur=8;p.fill(path);p.stroke(path);p.restore();
   p.globalCompositeOperation='source-in';p.drawImage(aligned,h.x,h.y,h.w,h.h,0,0,h.w,h.h);
   return {...h,sprite,patch};
  }
  const hands={L:buildHand(left),R:buildHand(right)};
  // A continuously deformed photographic mesh; the fingertip hits the target
  // exactly, the wrist follows the reach, and the sleeve anchors to the border.
  function mapped(hand,pose,x,y){
   const t=pose.tip||[x,y],top=t[1],{dx,dy,press}=pose;
   const curve=y<=top?1:y<=850?mix(1,.72,smooth((y-top)/(850-top))):.72*(1-smooth((y-850)/174));
   const local=Math.exp(-Math.pow((x-t[0])/55,2)-Math.pow((y-top)/77,2));
   const fingerWeight=.86+.14*local;
   const skew=hand===hands.R&&dy<-65?Math.max(-.29,dy/580):0;
   return [x+dx*curve*fingerWeight,y+dy*curve*fingerWeight+skew*curve*(x-t[0])+press*4*local];
  }
  // Include the precise active finger coordinate as a vertex to ensure contact.
  function mesh(hand,pose,cols=10,rows=16){
   const coords=(size,n,extra)=>[...new Set([...Array.from({length:n+1},(_,i)=>size*i/n),Math.max(0,Math.min(size,extra))])].sort((a,b)=>a-b);
   const xs=coords(hand.w,cols,pose.tip[0]-hand.x),ys=coords(hand.h,rows,pose.tip[1]-hand.y),verts=[];
   const vertices=ys.map(y=>xs.map(x=>[...mapped(hand,pose,hand.x+x,hand.y+y),x/hand.w,y/hand.h]));
   for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
    const a=vertices[j][i],b=vertices[j][i+1],c=vertices[j+1][i],d=vertices[j+1][i+1];verts.push(...a,...b,...c,...b,...d,...c);
   }
   return new Float32Array(verts);
  }
  function keyBounds(key){const [x,y]=keys[key],w=key==='Backspace'?96:key===' '?170:48,h=key===' '?45:49;return[x-w/2,y-h/2,w,h]}
  function keyTexture(w,h){const c=makeCanvas(w+6,h+6),p=c.getContext('2d');p.strokeStyle='rgba(226,47,41,.7)';p.fillStyle='rgba(226,47,41,.10)';p.lineWidth=2.5;p.beginPath();if(p.roundRect)p.roundRect(3,3,w,h,7);else p.rect(3,3,w,h);p.fill();p.stroke();return c}
  const moving=poses=>Object.entries(poses).filter(([,p])=>p.tip&&Math.abs(p.dx)+Math.abs(p.dy)+p.press>.15);
  // GPU path: one texture and one mesh draw per hand. No full-image SVG filters.
  function gpu(){
   const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!gl)return null;
   const shader=(kind,src)=>{const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
   const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,'attribute vec2 a_pos;attribute vec2 a_uv;varying vec2 v_uv;void main(){v_uv=a_uv;gl_Position=vec4(a_pos.x/768.0-1.0,1.0-a_pos.y/512.0,0.0,1.0);}'));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D u_tex;varying vec2 v_uv;void main(){gl_FragColor=texture2D(u_tex,v_uv);}'));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
   const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);const a=gl.getAttribLocation(p,'a_pos'),b=gl.getAttribLocation(p,'a_uv');gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(b);gl.vertexAttribPointer(a,2,gl.FLOAT,false,16,0);gl.vertexAttribPointer(b,2,gl.FLOAT,false,16,8);
   gl.uniform1i(gl.getUniformLocation(p,'u_tex'),0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.clearColor(0,0,0,0);gl.viewport(0,0,canvas.width,canvas.height);
   const textures=new Map();function texture(source){if(textures.has(source))return textures.get(source);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);textures.set(source,t);return t}
   function draw(source,vertices){gl.bindTexture(gl.TEXTURE_2D,texture(source));gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,vertices.length/4)}
   const quad=(x,y,w,h)=>new Float32Array([x,y,0,0,x+w,y,1,0,x,y+h,0,1,x+w,y,1,0,x+w,y+h,1,1,x,y+h,0,1]);
   const clear=()=>gl.clear(gl.COLOR_BUFFER_BIT),keyImages=new Map();
   return {clear,render(poses,key,pressed){clear();const ms=moving(poses);ms.forEach(([side])=>{const h=hands[side];draw(h.patch,quad(h.x,h.y,h.w,h.h))});if(key&&pressed){const[x,y,w,h]=keyBounds(key),id=w+'x'+h;if(!keyImages.has(id))keyImages.set(id,keyTexture(w,h));draw(keyImages.get(id),quad(x-3,y-3,w+6,h+6))}ms.forEach(([side,pose])=>{const h=hands[side];draw(h.sprite,mesh(h,pose))})}};
  }
  if(preferGPU){try{const g=gpu();if(g)return g}catch(err){console.warn('Keyboard GPU unavailable',err)}}
  // CPU fallback also preserves the exact stationary SVG. Use a smaller mesh.
  // Each triangle draws only its tiny source tile; adjacent triangles overlap
  // by a fraction of a pixel to prevent seams on antialiased Canvas2D.
  const layer=canvas.getContext('2d',{alpha:true});if(!layer)return null;
  layer.scale(canvas.width/W,canvas.height/H);
  function triangle(hand,a,b,c){
   const sx=a[2]*hand.w,sy=a[3]*hand.h,ux=b[2]*hand.w-sx,uy=b[3]*hand.h-sy,vx=c[2]*hand.w-sx,vy=c[3]*hand.h-sy,det=ux*vy-uy*vx;if(Math.abs(det)<1e-6)return;
   const ax=b[0]-a[0],ay=b[1]-a[1],bx=c[0]-a[0],by=c[1]-a[1],m11=(ax*vy-bx*uy)/det,m12=(ay*vy-by*uy)/det,m21=(bx*ux-ax*vx)/det,m22=(by*ux-ay*vx)/det;
   const cx=(a[0]+b[0]+c[0])/3,cy=(a[1]+b[1]+c[1])/3;
   layer.save();layer.beginPath();[a,b,c].forEach((v,i)=>{const d=Math.hypot(v[0]-cx,v[1]-cy)||1,x=v[0]+(v[0]-cx)*.9/d,y=v[1]+(v[1]-cy)*.9/d;i?layer.lineTo(x,y):layer.moveTo(x,y)});layer.closePath();layer.clip();layer.transform(m11,m12,m21,m22,a[0]-m11*sx-m21*sy,a[1]-m12*sx-m22*sy);
   const l=Math.max(0,Math.floor(Math.min(sx,sx+ux,sx+vx))-2),t=Math.max(0,Math.floor(Math.min(sy,sy+uy,sy+vy))-2),r=Math.min(hand.w,Math.ceil(Math.max(sx,sx+ux,sx+vx))+2),d=Math.min(hand.h,Math.ceil(Math.max(sy,sy+uy,sy+vy))+2);
   if(r>l&&d>t)layer.drawImage(hand.sprite,l,t,r-l,d-t,l,t,r-l,d-t);layer.restore();
  }
  function clear(){layer.clearRect(0,0,W,H)}
  return {clear,render(poses,key,pressed){clear();const ms=moving(poses);ms.forEach(([side])=>{const h=hands[side];layer.drawImage(h.patch,h.x,h.y)});if(key&&pressed){const[x,y,w,h]=keyBounds(key);layer.drawImage(keyTexture(w,h),x-3,y-3)}ms.forEach(([side,pose])=>{const h=hands[side],v=mesh(h,pose,6,10);for(let i=0;i<v.length;i+=12)triangle(h,v.subarray(i,i+4),v.subarray(i+4,i+8),v.subarray(i+8,i+12))})}};
 }
 const api={createRig,target,blend,zero,keys};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(!root.document)return;
 const doc=root.document,hero=doc.querySelector('.hero-paper'),output=doc.getElementById('typedService'),canvas=hero?.querySelector('.keyboard-motion');
 if(!hero||!output||!canvas||root.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const toggle=hero.querySelector('.typing-toggle'),photo=new Image(),cleanPhoto=new Image();
 const services=['Web Development','Mobile Apps','Digital Marketing','E-commerce','Custom Software','Graphic Design'];
 let rig,service=0,position=0,phase='type',timer=0,frame=0,userPaused=false,visible=true,ready=false,poses={L:zero(),R:zero()},generation=0;
 const allowed=()=>ready&&visible&&!doc.hidden&&!userPaused;
 function reset(){generation++;clearTimeout(timer);cancelAnimationFrame(frame);poses={L:zero(),R:zero()};rig?.clear();}
 function later(ms){clearTimeout(timer);if(allowed())timer=setTimeout(step,ms)}
 // Keep the text clock and the key-contact frame together, independent of display refresh rate.
 function strike(char,onContact,done){
  const k=char==='Backspace'?char:char.toUpperCase();if(!keys[k]){onContact();done();return}
  const {side,pose}=target(k),other=side==='L'?'R':'L',from=poses[side],opposite=poses[other];
  const distance=Math.hypot(pose.dx-from.dx,pose.dy-from.dy);
  const duration=k==='Backspace'?(distance>45?265:110):Math.min(235,130+distance*.40);
  const run=generation,start=performance.now();let contacted=false,last=0;
  function tick(now){
   if(run!==generation||!allowed())return;
   const p=Math.min(1,(now-start)/duration),reach=smooth(p/.62),contactNow=!contacted&&p>=.62,press=contactNow||(p>=.62&&p<.83);
   poses[side]=blend(from,pose,reach);poses[side].press=press?1:.18;
   poses[other]=blend(opposite,zero(),smooth(p));
   if(p>=.62&&!contacted){contacted=true;onContact()}
   if(now-last>=30||p===1||contactNow){rig?.render(poses,k,press);last=now}
   if(p<1)frame=requestAnimationFrame(tick);else{poses[side].press=0;done()}
  }
  frame=requestAnimationFrame(tick);
 }
 function settle(done){
  const start=performance.now(),run=generation,from={...poses};
  function tick(now){if(run!==generation||!allowed())return;const p=Math.min(1,(now-start)/170);poses={L:blend(from.L,zero(),smooth(p)),R:blend(from.R,zero(),smooth(p))};rig?.render(poses,null,false);if(p<1)frame=requestAnimationFrame(tick);else{rig?.clear();done()}}
  frame=requestAnimationFrame(tick);
 }
 function step(){if(!allowed())return;const word=services[service];if(phase==='type'){
  if(position<word.length){strike(word[position],()=>{position++;output.textContent=word.slice(0,position)},()=>later(12));return}
  phase='erase';settle(()=>later(900));return;
 }if(position>0){strike('Backspace',()=>{position--;output.textContent=word.slice(0,position)},()=>later(10));return}
 service=(service+1)%services.length;phase='type';settle(()=>later(260));}
 function sync(){reset();hero.classList.toggle('typing-paused',!allowed());if(allowed())later(120)}
 let loaded=0;
 function initialize(){
  if(++loaded!==2)return;
  const createCanvas=(w,h)=>{const c=doc.createElement('canvas');c.width=w;c.height=h;return c};
  try{rig=createRig(photo,cleanPhoto,canvas,createCanvas,Path2D)}catch(err){console.warn('Keyboard animation fallback',err)}
  if(!rig){output.textContent=services[0];return}
  ready=true;output.textContent='';toggle.hidden=false;sync();
 }
 photo.onload=cleanPhoto.onload=initialize;
 photo.onerror=cleanPhoto.onerror=()=>{output.textContent=services[0]};
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();ready=false;reset();toggle.hidden=true;output.textContent=services[0]});
 toggle.addEventListener('click',()=>{userPaused=!userPaused;const label=userPaused?'Resume typing animation':'Pause typing animation';toggle.setAttribute('aria-label',label);toggle.title=label;toggle.firstElementChild.textContent=userPaused?'▶':'Ⅱ';sync()});
 if('IntersectionObserver' in root){new IntersectionObserver(entries=>{const next=entries[0].isIntersecting;if(visible!==next){visible=next;sync()}},{threshold:.05}).observe(hero)}
 doc.addEventListener('visibilitychange',sync);
 photo.src='assets/editorial-keyboard.webp?v=paper-hero-2';
 cleanPhoto.src='assets/editorial-keyboard-clean.webp?v=wrist-rig-1';
})(typeof window==='undefined'?globalThis:window);
