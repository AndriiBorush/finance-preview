// ДВИЖОК: общий для всех моделей, под задачу его не меняют. Сцена лежит в scena.js
{
const $=i=>document.getElementById(i),v=$('v'),MD=window.MODEL;
const fail=m=>{const e=document.createElement('p');e.style.cssText='padding:80px 20px;text-align:center';e.textContent=m;v.append(e)};
const S={};MD&&MD.sizes.forEach(z=>S[z.k]=z.def/100);
try{const o=JSON.parse(localStorage.getItem('3d-'+MD.id)||'{}');for(const k in S)if(o[k]>0)S[k]=o[k]}catch(e){}
let step=0,cam='all',R,scene,C,ctl,root,layers=[],labs=[],lab=[],anim=0,sun,out,fades=[];
try{R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){fail(window.THREE?'Телефон не смог показать 3D. Открой ссылку в Safari.':'Не загрузилось. Проверь интернет и обнови страницу.')}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,...o});
const add=(g,geo,mat,x=0,y=0,z=0,sh=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=sh;g.add(m);return m};
const box=(g,w,h,d,mat,x,y,z,sh)=>add(g,new THREE.BoxGeometry(w,h,d),mat,x,y,z,sh);
const cyl=(g,r,a,b,mat)=>{const d=b.clone().sub(a),m=add(g,new THREE.CylinderGeometry(r,r,d.length(),14),mat);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m};
// стена-плоскость видна только с лицевой стороны: снаружи сквозь неё видно комнату
const wall=(g,w,h,mat,x,y,z,rx,ry)=>{const m=add(g,new THREE.PlaneGeometry(w,h),mat,x,y,z);m.castShadow=false;m.rotation.set(rx,ry,0);return m};
// много одинаковых мелочей одним объектом: pos = [[x,y,z],…]
const inst=(g,geo,mat,pos)=>{const m=new THREE.InstancedMesh(geo,mat,pos.length),t=new THREE.Matrix4();pos.forEach((p,i)=>m.setMatrixAt(i,t.makeTranslation(...p)));m.frustumCulled=false;g.add(m);return m};
// тонкие линии (сетка, швы плитки): pts = [x,y,z, x,y,z, …]; fade: вдали бледнее, чтобы не рябило
const lines=(g,pts,color,fade)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const m=new THREE.LineBasicMaterial({color,transparent:!!fade,opacity:fade?.6:1});if(fade)fades.push(m);const l=new THREE.LineSegments(q,m);g.add(l);return l};
function build(){
 if(root){scene.remove(root);root.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()})}
 root=new THREE.Group();scene.add(root);fades=[];lab=[];layers=MD.steps.map(()=>{const g=new THREE.Group();root.add(g);return g});
 out=MD.build({S,V,M,add,box,cyl,wall,inst,lines,layers,label:(st,n,name,p)=>lab.push([st,n,name,p]),only:(o,st)=>{o.userData.only=st;return o}});
 // тени под размер сцены
 const b=new THREE.Box3().setFromObject(root),c=b.getCenter(V(0,0,0)),r=b.getSize(V(0,0,0)).length()/2;
 const d=out.sun||V(-.35,.75,.6);sun.position.copy(c).addScaledVector(d.clone().normalize(),r*2);sun.target.position.copy(c);Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:r*.2,far:r*4});sun.shadow.camera.updateProjectionMatrix();
 $('qty').replaceChildren();if(out.qty&&out.qty.length){const p=document.createElement('p'),u=document.createElement('ul');p.innerHTML='<b>Для этих размеров'+(MD.warn?', пока примерно':'')+':</b>';out.qty.forEach(t=>{const l=document.createElement('li');l.textContent=t;u.append(l)});$('qty').append(p,u)}
 R.shadowMap.needsUpdate=true}
function view(k,fly=true){cam=k;document.querySelectorAll('#cams button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===k));
 const o=k==='near'?out.near[step]||out.views.all:out.views[k],{at:t,from:d,w,h=0}=o;
 const hf=2*Math.atan(Math.tan(C.fov*Math.PI/360)*C.aspect),dist=Math.max(w,h*C.aspect)/2/Math.tan(hf/2);
 const to=t.clone().addScaledVector(d.clone().normalize(),dist),p0=C.position.clone(),t0=ctl.target.clone();cancelAnimationFrame(anim);
 if(!fly||matchMedia('(prefers-reduced-motion:reduce)').matches){C.position.copy(to);ctl.target.copy(t);ctl.update();draw();return}
 const s=performance.now();const go=n=>{let u=Math.min(1,Math.max(0,(n-s)/650));u=u*u*(3-2*u);C.position.lerpVectors(p0,to,u);ctl.target.lerpVectors(t0,t,u);ctl.update();draw();if(u<1)anim=requestAnimationFrame(go)};anim=requestAnimationFrame(go)}
function draw(){const far=C.position.distanceTo(ctl.target);fades.forEach(m=>m.opacity=Math.min(.75,Math.max(.3,2/far)));R.render(scene,C);const w=v.clientWidth,h=v.clientHeight,used=[];
 labs.forEach(o=>{const p=o.p.clone().project(C),x=(p.x+1)/2*w,y=(1-p.y)/2*h,off=p.z>1||x<0||x>w||y<30||y>h-50;o.e.style.display=off?'none':'';if(off)return;
  const lw=o.e.offsetWidth;let X=Math.min(Math.max(4,x-12),w-lw-4),Y=y+10;while(used.some(u=>Math.abs(u[1]-Y)<28&&X<u[0]+u[2]+4&&u[0]<X+lw+4))Y+=29;used.push([X,Y,lw]);o.e.style.transform=`translate(${X}px,${Y}px)`})}
function show(i,fly=true){const N=MD.steps.length;step=Math.min(N-1,Math.max(0,i));const s=MD.steps[step];
 layers.forEach((g,k)=>{g.visible=k<=step;g.traverse(o=>{if(o.userData.only!=null)o.visible=step===o.userData.only})});
 $('t').textContent=$('ft').textContent=s.t;$('d').innerHTML=s.h;$('q').hidden=!s.q;$('q').textContent=s.q||'';$('cnt').textContent=`${step+1} из ${N}`;
 $('prev').disabled=$('fp').disabled=!step;$('next').disabled=$('fx').disabled=step===N-1;$('p').scrollTop=0;
 labs.forEach(o=>o.e.remove());labs=lab.filter(l=>l[0]===step).map(l=>{const e=document.createElement('div'),b=document.createElement('b'),n=document.createElement('span');e.className='l';b.textContent=l[1];n.textContent=l[2];e.append(b,n);v.append(e);return{e,p:l[3]}});
 R.shadowMap.needsUpdate=true;try{history.replaceState(null,'','#shag-'+step)}catch(e){}view(s.cam||'all',fly)}
if(R&&MD){
 $('warn').textContent=MD.warn||'';$('warn').hidden=!MD.warn;if(!MD.warn)$('warn').style.display='none';
 R.setPixelRatio(Math.min(2,devicePixelRatio));R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=THREE.PCFSoftShadowMap;v.prepend(R.domElement);
 scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xffffff,0xb5aca2,.5));sun=new THREE.DirectionalLight(0xfff1dc,.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.002;const fill=new THREE.DirectionalLight(0xffffff,.12);fill.position.set(1,2,6);scene.add(sun,sun.target,fill);
 C=new THREE.PerspectiveCamera(42,1,.02,120);ctl=new THREE.OrbitControls(C,R.domElement);ctl.minDistance=.2;ctl.maxDistance=30;ctl.addEventListener('change',()=>draw());ctl.addEventListener('start',()=>cancelAnimationFrame(anim));
 const size=()=>{const w=v.clientWidth,h=v.clientHeight;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()};size();build();
 [['near','Крупно'],...Object.entries(out.views).map(([k,o])=>[k,o.name])].forEach(([k,n])=>{const b=document.createElement('button');b.dataset.c=k;b.textContent=n;b.onclick=()=>view(k);$('cams').append(b)});
 const h=()=>+(location.hash.match(/shag-(\d+)/)||[])[1]||0;show(h(),false);
 let lw=v.clientWidth;const ro=new ResizeObserver(()=>{size();if(v.clientWidth!==lw){lw=v.clientWidth;view(cam,false)}else draw()});ro.observe(v);addEventListener('hashchange',()=>show(h()));
 $('prev').onclick=$('fp').onclick=()=>show(step-1);$('next').onclick=$('fx').onclick=()=>show(step+1);
 // iPhone не даёт странице настоящий полный экран, поэтому прячем панель; где можно, включаем и настоящий
 const full=on=>{document.body.classList.toggle('full',on);$('fs').textContent=on?'Свернуть':'На весь экран';$('fs').setAttribute('aria-pressed',on);size();lw=v.clientWidth;view(cam,false)};
 $('fs').onclick=()=>{const on=!document.body.classList.contains('full'),e=document.documentElement;full(on);try{const q=on?e.requestFullscreen&&e.requestFullscreen():document.fullscreenElement&&document.exitFullscreen();q&&q.catch(()=>{})}catch(x){}};
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('full'))full(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('full'))full(false)});
 MD.sizes.forEach(z=>{const l=document.createElement('label'),e=document.createElement('input');l.htmlFor=e.id='i'+z.k;l.textContent=z.label;Object.assign(e,{type:'number',inputMode:'numeric',min:z.min,max:z.max,value:Math.round(S[z.k]*100)});l.append(e);$('inp').append(l);
  e.onchange=()=>{const n=Math.min(z.max,Math.max(z.min,+e.value||z.def));e.value=n;S[z.k]=n/100;try{localStorage.setItem('3d-'+MD.id,JSON.stringify(S))}catch(x){}build();const c=cam;show(step,false);view(c,false)}});
}
}
