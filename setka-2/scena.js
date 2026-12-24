// Сетка от котов, версия 2. Метры, y вверх, перила вдоль x при z=0, комната при z>0, улица при z<0.
// Сетка стоит С ВНУТРЕННЕЙ стороны перил: рама жалюзи занимает перила до внутреннего края, снаружи не пройти.
window.nizh=n=>{const e=document.getElementById('iB');e.value=n;e.onchange()};
const BTN='<p style="display:flex;gap:6px;flex-wrap:wrap"><button onclick="nizh(1)">Низ 1</button><button onclick="nizh(2)">Низ 2</button><button onclick="nizh(3)">Низ 3</button></p>';
window.MODEL={
 id:'setka-2',warn:'Размеры примерные, с фото. По ним не покупать',
 sizes:[{k:'L',label:'Длина перил, см',def:500,min:250,max:900},{k:'H',label:'От перил до потолка, см',def:160,min:90,max:230},{k:'B',label:'Вариант низа: 1, 2 или 3',def:3,min:1,max:3}],
 steps:[
 {t:'Балкон сейчас',h:'<p>Крути пальцем, приближай двумя. Справа жалюзи с оранжевой рамой, труба, стиралка и котёл, слева второй кондиционер.</p>',cam:'all'},
 {t:'1. Где пройдёт сетка',h:'<p>Зелёная плоскость: сетка стоит <b>внутри</b> балкона, вплотную к перилам. Раньше я рисовал её по наружному краю. Это была ошибка: там мешает рама жалюзи.</p><p>Так все дырки (жалюзи, щели, верх) остаются за сеткой, и наружу тянуться не надо.</p>',q:'Проверь: между перилами и трубой справа нужно 6 см, слева то же до кондиционера.',cam:'all'},
 {t:'2. Кольца в бетон',h:'<p>Анкер с кольцом: в потолок и боковые стены через 40 см, плюс по одному прямо в каждый угол. Кольцо стоит в 3 см от бетона.</p>',q:'Проверь: потолок бетонный или обшит панелью? Постучи. В панель анкер не ставим, только в бетон за ней.',cam:'near'},
 {t:'3. Один трос по кругу',h:'<p>Стальной трос 3 мм проходит через все кольца и углы одним кругом. Два натяжителя, слева и справа, тянут его как струну.</p>',cam:'near'},
 {t:'4. Сетка',h:'<p>Одно полотно, ячейка 3×3 см. Берём на 10 см больше с каждой стороны: край загибается за трос и закрывает щель до бетона.</p>',cam:'all'},
 {t:'5. Жгутики: верх и бока',h:'<p>Жгутик обхватывает <b>сразу трос и загнутый край сетки</b>. Через каждые 10 см, а у углов через каждую ячейку, 3 см.</p><p>На модели они жёлтые, чтобы было видно. Покупать чёрные уличные, шириной 4,8 мм.</p>',cam:'near'},
 {t:'6. Низ 1: вокруг перил',h:'<p>Показан разрез сбоку: перила, стекло, сетка. Длинный жгутик 50 см обхватывает <b>перила и трос</b>, через 15 см.</p>',q:'Можно, только если под перилами есть щель до стекла. На твоих фото её не видно. Проверь: пролезет ли картонка.',cam:'near'},
 {t:'7. Низ 2: кольца в перила',h:'<p>Щели нет: в <b>боковую грань перил</b>, изнутри, ставим кольца на резьбовых заклёпках через 25 см. Через них идёт трос, жгутики держат сетку за трос.</p>',q:'Запасной вариант: сверлим металл перил. Стекло не трогаем. Сначала узнай, что внутри перил и не против ли управляющая.',cam:'near'},
 {t:'8. Низ 3: до бортика',h:'<p><b>Мой выбор.</b> На разрезе самый низ у пола. Перила не нужны совсем: сетка идёт до самого низа, кольца стоят в бортике через 40 см. Все четыре стороны держит бетон.</p>',q:'Проверь: бортик бетонный? В плитку пола не сверлим, чтобы не протекло.',cam:'near'},
 {t:'9. Углы',h:'<p>В каждом углу своё кольцо, поэтому трос доходит до самого угла, а не срезает его. Жгутики здесь на каждой ячейке.</p><p>Кнопки «Слева» и «Справа» показывают оба бока целиком.</p>',q:'Правило: втулка от туалетной бумаги (4,5 см) не должна пролезть нигде.',cam:'near'},
 {t:'10. Жалюзи, труба и провод',h:'<p>Сетка идёт перед жалюзи до самой стены (оранжевый участок) и проходит между перилами и трубой.</p>',q:'Белый провод лучше оставить за сеткой. Где он её пересекает, сетку надрезаем и сшиваем вокруг провода жгутиками.',cam:'near'},
 {t:'11. Полка',h:'<p>Полка на ножках, вровень с перилами, шириной 28 см. Стоит на полу, поэтому сетку не тянет. К стойкам перил притянута жгутиками, чтобы не упала.</p>',cam:'near'},
 {t:'Готово. Проверка',h:'<p>Один кот лезет по сетке, двое отдыхают. До того как пустить котов:</p><ul><li>подвесь на сетку изнутри 12 литров воды на 10 минут;</li><li>подёргай сетку рукой у каждого угла;</li><li>пройди весь край втулкой 4,5 см;</li><li>раз в месяц смотри жгутики: солнце их старит.</li></ul><p>Посмотреть с другим низом:</p>'+BTN,cam:'all'}],
 build(a){
 const {S,V,M,add,box,cyl,wall,inst,lines,layers,label,only}=a,{L,H}=S,B=Math.min(3,Math.max(1,Math.round(S.B*100)));
 const RY=1.1,CY=RY+H,D=1.5,LW=.6,G=.12,lx=L-G-LW,RI=.075,OFF=.032,NT=.09,N=layers.length;
 const grp=()=>new THREE.Group(),st=M(0xb4bcc3,{metalness:.55,roughness:.35}),rope=M(0x8d979f,{metalness:.5,roughness:.4}),gold=M(0xd9a52a,{metalness:.5,roughness:.35}),yel=M(0xffd21c,{roughness:.5,emissive:0x5a4300}),black=M(0x22272c);
 // деталь g видна на шагах list (движок умеет один шаг на деталь, поэтому копии с общей геометрией)
 const on=(g,list)=>list.forEach((s,i)=>{const o=i?g.clone():g;layers[0].add(o);only(o,s)});
 const range=(p,q)=>{const r=[];for(let i=p;i<=q;i++)r.push(i);return r};
 const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
 let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const noise=(x,w,h,n,al)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${al*rnd()})`;x.fillRect(rnd()*w,rnd()*h,2+rnd()*30,1+rnd()*3)}};
 const plaster=(c,rx,ry)=>M(0xffffff,{roughness:.95,map:tex(256,256,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);noise(x,w,h,900,.035)},rx,ry)});
 const wood=M(0xffffff,{roughness:.6,map:tex(512,64,(x,w,h)=>{x.fillStyle='#c08a50';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.strokeStyle=`rgba(90,50,20,${.05+rnd()*.13})`;x.lineWidth=.5+rnd()*2;const y=rnd()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+rnd()*8-4,w*.6,y+rnd()*8-4,w,y);x.stroke()}},2,1)});
 // ---------- 0. балкон
 const b=layers[0],cz=D/2-.075,dz=D+.15,white=M(0xdcdedd,{roughness:.45});
 wall(b,L,dz,M(0xffffff,{roughness:.55,map:tex(512,512,(x,w,h)=>{x.fillStyle='#bdb5ab';x.fillRect(0,0,w,h);noise(x,w,h,1500,.05);x.strokeStyle='#8f877d';x.lineWidth=5;x.strokeRect(0,0,w,h)},L/.6,dz/.6)}),L/2,0,cz,-Math.PI/2,0);
 wall(b,L,dz,plaster('#d3d1cd',4,1.5),L/2,CY,cz,Math.PI/2,0);
 wall(b,dz,CY,plaster('#5d6777',2,3),0,CY/2,cz,0,Math.PI/2);wall(b,dz,CY,plaster('#8791a0',2,3),L,CY/2,cz,0,-Math.PI/2);
 box(b,L+.02,.2,.05,M(0xcfccc7),L/2,CY+.02,-.125);                                   // край плиты над жалюзи
 const curbM=plaster('#aaa49c',8,.3),railM=M(0x8399b2,{metalness:.35,roughness:.35}),postM=M(0x9aa0a4,{metalness:.35,roughness:.45}),glassM=()=>M(0xcfc8ac,{transparent:true,opacity:.8,roughness:.2});
 box(b,L,.12,.12,curbM,L/2,.06,0);box(b,L,.05,.15,railM,L/2,RY-.025,0);
 const n=Math.max(2,Math.round(lx/1.25)),posts=[];for(let i=0;i<=n;i++)posts.push(Math.max(.05,lx*i/n));
 [...posts,L-.03].forEach(x=>box(b,.05,RY-.17,.05,postM,x,.12+(RY-.17)/2,.03));
 box(b,L,.03,.04,postM,L/2,.135,.01);
 const glass=gap=>{const g=grp(),h=RY-.17-gap;box(g,L,h,.01,glassM(),L/2,.12+h/2,-.012);return g};
 on(glass(0),range(0,N-1).filter(s=>s!==6));on(glass(.03),[6]);
 const or=M(0xe8571f,{roughness:.5}),br=M(0x6f4033,{roughness:.5}),lz=.022;
 box(b,.05,H-.08,.1,or,lx+.025,RY+(H-.08)/2,lz);box(b,.03,H-.08,.1,br,L-G-.015,RY+(H-.08)/2,lz);
 [RY+.02,CY-.1].forEach(y=>box(b,LW-.08,.03,.09,br,lx+LW/2+.01,y,lz));
 for(let y=RY+.09;y<CY-.14;y+=.085)box(b,LW-.08,.07,.009,br,lx+LW/2+.01,y,lz).rotation.x=.75;
 const pz=.24;cyl(b,.05,V(L-.09,0,pz),V(L-.09,CY,pz),white);[.55,1.05,1.9].forEach(y=>y<CY-.1&&cyl(b,.058,V(L-.09,y,pz),V(L-.09,y+.07,pz),white));
 const wx=L-.34;box(b,.6,.85,.6,white,wx,.425,.95);box(b,.004,.1,.56,M(0xc6cacb),wx-.302,.78,.95);
 const disc=(r,mat,x,y,z,d=.012)=>{const m=add(b,new THREE.CylinderGeometry(r,r,d,40),mat,x,y,z);m.rotation.z=Math.PI/2;return m};
 disc(.21,black,wx-.303,.43,.95);disc(.15,M(0x3d474f,{roughness:.08,metalness:.4}),wx-.31,.43,.95);
 const ac=(x,s,z)=>{const y=CY-.45,f=x+s*.142;box(b,.28,.55,.78,white,x,y,z);disc(.23,black,f,y,z-.1);for(let r=.05;r<.23;r+=.03){const t=add(b,new THREE.TorusGeometry(r,.0025,6,36),M(0x8f979c),f+s*.008,y,z-.1);t.rotation.y=Math.PI/2}[-.28,.28].forEach(k=>box(b,.3,.03,.03,st,x,y-.29,z+k))};
 ac(.2,1,.62);ac(L-.2,-1,.74);
 box(b,.32,.6,.4,white,L-.17,1.25,1.2);[1.1,1.2,1.3].forEach(z=>cyl(b,.011,V(L-.1,.86,z),V(L-.1,.96,z),st));
 const wire=pts=>add(b,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.006,8),white);
 wire([V(.012,CY-.75,.35),V(.012,RY+.3,.066),V(.03,RY-.12,.066),...posts.slice(1).map((x,i)=>V(x,RY-(i%2?.17:.13),.066)),V(L-.1,RY-.3,.066),V(L-.03,.5,.066),V(L-.03,.16,.066)]);
 // дома напротив; рамка обрезана, чтобы не портить тени
 const facade=(c,x,y,z,w,h,ry,win)=>{const g=new THREE.PlaneGeometry(w,h);g.boundingBox=new THREE.Box3(V(0,0,0),V(.01,.01,.01));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,opacity:.5,map:tex(128,128,(q,W,HH)=>{q.fillStyle=c;q.fillRect(0,0,W,HH);q.fillStyle=win;q.fillRect(14,22,100,62);q.fillStyle='rgba(255,255,255,.75)';q.fillRect(60,22,5,62);q.fillStyle='rgba(120,90,40,.55)';q.fillRect(0,88,W,26);q.fillStyle='rgba(0,0,0,.18)';q.fillRect(0,114,W,14)},w/3,h/3)}));m.position.set(x*.001,y*.001,z*.001);m.scale.setScalar(1);m.matrixAutoUpdate=true;m.position.set(x,y,z);m.rotation.y=ry;m.frustumCulled=false;b.add(m)};
 facade('#d9cbb0',L*.35,-3,-26,26,34,0,'#5e6a72');facade('#8f9fb2',-17,-2,-17,14,34,.7,'#46525e');facade('#dfe3e6',L+19,-6,-24,14,24,-.6,'#58687a');
 // ---------- крепёж
 const Zt=NT,XE=OFF,TY=CY-OFF;
 const bot={1:{y:RY-.025,z:RI+.004},2:{y:RY-.025,z:RI+OFF},3:{y:.07,z:.06+OFF}};
 const eye=(g,p,nrm,dir)=>{const c=p.clone().addScaledVector(nrm,OFF);cyl(g,.0035,p,c.clone().addScaledVector(nrm,-.013),st);cyl(g,.011,p,p.clone().addScaledVector(nrm,.003),st);const t=add(g,new THREE.TorusGeometry(.0145,.003,8,22),st);t.position.copy(c);t.quaternion.setFromUnitVectors(V(0,0,1),dir.clone().normalize());return c};
 const spread=(p,q,step)=>{const k=Math.max(1,Math.ceil((q-p)/step-1e-6)),r=[];for(let i=1;i<k;i++)r.push(p+(q-p)*i/k);return r};
 const topX=spread(XE,L-XE,.4),X=V(1,0,0),Y=V(0,1,0),Q={};
 const turn=(g,c0,len)=>{ // натяжитель с коушами и зажимами на вертикальном тросе, центр c0
  const q=grp();q.position.copy(c0);g.add(q);[-1,1].forEach(s=>{box(q,.005,.1,.008,gold,s*.008,0,0);box(q,.021,.01,.012,gold,0,s*.047,0);cyl(q,.003,V(0,s*.045,0),V(0,s*.075,0),st);const r=add(q,new THREE.TorusGeometry(.007,.0025,8,18),st,0,s*.081,0),t=add(q,new THREE.TorusGeometry(.0105,.003,8,20),st,0,s*.097,0);t.rotation.y=Math.PI/2;t.scale.y=1.3;[.122,.145].forEach(k=>box(q,.013,.012,.018,st,.003,s*k,0));cyl(q,.0015,V(.006,s*.108,0),V(.005,s*.165,0),rope)})};
 const make=v=>{
  const {y:yb,z:zb}=bot[v],P={2:grp(),3:grp(),4:grp(),5:grp()},zz=y=>zb+(Zt-zb)*(y-yb)/(TY-yb);
  const sideY=spread(yb,TY,.4),botX=v===1?[]:spread(XE,L-XE,v===2?.25:.4);
  topX.forEach(x=>eye(P[2],V(x,CY,Zt),V(0,-1,0),X));[XE,L-XE].forEach((x,i)=>{const s=i?-1:1;
   eye(P[2],V(x,CY,Zt),V(0,-1,0),V(s,1,0));sideY.forEach(y=>eye(P[2],V(i?L:0,y,zz(y)),V(s,0,0),Y));
   eye(P[2],V(i?L:0,yb,zb),V(s,0,0),V(s,-1,0))});
  const face=v===2?RI:.06;botX.forEach(x=>eye(P[2],V(x,yb,face),V(0,0,1),X));
  // трос: одно кольцо, на боках разрыв под натяжитель
  const r=.0016,tc=(()=>{const a=[yb,...sideY,TY];let best=0,k=1.35,m=9;for(let i=1;i<a.length;i++){const c=(a[i]+a[i-1])/2;if(Math.abs(c-Math.max(k,yb+.3))<m){m=Math.abs(c-Math.max(k,yb+.3));best=c}}return best})();
  cyl(P[3],r,V(XE,TY,Zt),V(L-XE,TY,Zt),rope);cyl(P[3],r,V(XE,yb,zb),V(L-XE,yb,zb),rope);
  [XE,L-XE].forEach(x=>{cyl(P[3],r,V(x,yb,zb),V(x,tc-.1,zz(tc-.1)),rope);cyl(P[3],r,V(x,tc+.1,zz(tc+.1)),V(x,TY,Zt),rope);turn(P[3],V(x,tc,zz(tc)))});
  // сетка: до 4 мм от бетона
  const x0=.004,x1=L-.004,y0=v===3?.02:yb-.03,y1=CY-.004,nx=Math.round((x1-x0)/.03),ny=Math.round((y1-y0)/.03),pts=[],T=new THREE.Matrix4(),q0=new THREE.Quaternion(),qx=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),Math.PI/2),z0=zz(y0),z1=zz(y1),hh=Math.hypot(y1-y0,z1-z0);q0.setFromUnitVectors(Y,V(0,y1-y0,z1-z0).normalize());
  const thr=new THREE.CylinderGeometry(.00125,.00125,1,5),m=new THREE.InstancedMesh(thr,black,nx+ny+2);let k=0;
  for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx;pts.push(x,y0,z0,x,y1,z1);m.setMatrixAt(k++,T.compose(V(x,(y0+y1)/2,(z0+z1)/2),q0,V(1,hh,1)))}
  for(let i=0;i<=ny;i++){const y=y0+(y1-y0)*i/ny;pts.push(x0,y,zz(y),x1,y,zz(y));m.setMatrixAt(k++,T.compose(V(L/2,y,zz(y)),qx,V(1,x1-x0,1)))}
  m.frustumCulled=false;m.castShadow=true;P[4].add(m);lines(P[4],pts,0x1a1f24,true);
  // жгутики вокруг троса: 10 см, у углов 3 см
  const along=(p,q)=>{const r=[];for(let d=p+.02;d<q-.01;d+=(d-p<.3||q-d<.3)?.03:.1)r.push(d);return r};
  const ex=new THREE.TorusGeometry(.0065,.0016,6,14).rotateY(Math.PI/2),ey=new THREE.TorusGeometry(.0065,.0016,6,14).rotateX(Math.PI/2),hd=new THREE.BoxGeometry(.006,.006,.006),tl=new THREE.BoxGeometry(.0035,.0012,.016);
  const hx=along(XE,L-XE),vy=along(yb,TY).filter(y=>Math.abs(y-tc)>.11),pr=[...hx.map(x=>[x,TY,Zt]),...hx.map(x=>[x,yb,zb+(v===1?.002:0)])],pv=[];vy.forEach(y=>pv.push([XE,y,zz(y)],[L-XE,y,zz(y)]));
  inst(P[5],ex,yel,pr);inst(P[5],ey,yel,pv);const all=[...pr,...pv];inst(P[5],hd,yel,all.map(p=>[p[0],p[1],p[2]+.0085]));inst(P[5],tl,yel,all.map(p=>[p[0],p[1],p[2]+.018]));
  let big=0;if(v===1){const xs=[];for(let x=.1;x<L-.05;x+=.15)xs.push(x);big=xs.length;wrap(P[5],xs)}
  Q[v]={eyes:topX.length+4+sideY.length*2+botX.length,ties:all.length,big,cable:2*(L+TY-yb)+1.2,net:[L+.2,CY-y0+.2],sideY,yb,zb,tc};
  return P};
 const wrap=(g,xs)=>{const w=.0048,t=.0018,zi=RI+.009,zo=-RI-.002,yt=RY+.001,yl=RY-.052,d=zi-zo,c=(zi+zo)/2;
  inst(g,new THREE.BoxGeometry(w,t,d),yel,xs.flatMap(x=>[[x,yt,c],[x,yl,c]]));inst(g,new THREE.BoxGeometry(w,yt-yl,t),yel,xs.flatMap(x=>[[x,(yt+yl)/2,zi],[x,(yt+yl)/2,zo]]));inst(g,new THREE.BoxGeometry(.009,.009,.007),yel,xs.map(x=>[x,RY-.012,zi+.004]))};
 const at=s=>s>=6&&s<=8?s-5:B;[1,2,3].forEach(v=>{const P=make(v);[2,3,4,5].forEach(p=>{const l=range(p,N-1).filter(s=>at(s)===v);if(l.length)on(P[p],l)})});
 // ---------- 1. плоскость сетки
 const yb=bot[B].y,pl=wall(grp(),L-.01,CY-yb,new THREE.MeshBasicMaterial({color:0x18a558,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),L/2,(CY+yb)/2,NT,0,0);on(pl,[1]);
 // ---------- 6-8. разрез: кусок перил 24 см, отдельно в комнате
 const cx=L*.38,sz=.75,w=.24,slice=v=>{const g=grp(),{y,z}=bot[v],gap=v===1?.03:0,h=RY-.17-gap,low=v===3?.12:RY-.42;g.position.set(cx,.12,sz);
  const hi=v===3?.42:RY-.05;if(v!==3)box(g,w,.05,.15,railM,0,RY-.025,0);const gh=v===3?hi-low:.12+h-low;box(g,w,gh,.01,glassM(),0,low+gh/2,-.012);box(g,.05,hi-low,.05,postM,-.02,(hi+low)/2,.03);
  if(v===3){box(g,w,.12,.12,M(0xaaa49c),0,.06,0);box(g,w,.02,.4,M(0xbdb5ab),0,-.01,.05)}
  const top=v===3?.42:RY+.16,yy=v===3?.02:y-.03,z2=z+.004,pts=[];const th=(p,q)=>cyl(g,.0013,p,q,black);
  for(let x=-w/2;x<=w/2+1e-6;x+=.03)th(V(x,yy,z2),V(x,top,NT));for(let q=yy;q<top;q+=.03)th(V(-w/2,q,z2+(NT-z2)*(q-yy)/(top-yy)),V(w/2,q,z2+(NT-z2)*(q-yy)/(top-yy)));
  cyl(g,.0022,V(-w/2-.03,y,z),V(w/2+.03,y,z),rope);
  if(v>1)[-.075,.075].forEach(x=>eye(g,V(x,y,v===2?RI:.06),V(0,0,1),X));
  if(v===1)wrap(g,[-.075,.075]);
  const xs=v===1?[-.105,-.015,.045,.105]:[-.105,-.03,.03,.105];xs.forEach(x=>{const t=add(g,new THREE.TorusGeometry(.0075,.0021,8,16),yel,x,y,z+.002);t.rotation.y=Math.PI/2;box(g,.007,.007,.007,yel,x,y,z+.012);box(g,.004,.0015,.022,yel,x,y,z+.025)});
  const card=add(g,new THREE.PlaneGeometry(1.6,3.4),new THREE.MeshBasicMaterial({color:0xe9eff3}),.36,.75,-.3,false);card.rotation.y=-Math.atan2(1,v===1?.75:v===2?.8:.85);
  on(g,[5+v]);return (x,yy2,zz2)=>V(cx+x,.12+yy2,sz+zz2)};
 const s1=slice(1),s2=slice(2),s3=slice(3);
 // ---------- 9. втулка 4,5 см для проверки
 const tb=layers[9],tm=M(0xb98d5c,{side:THREE.DoubleSide,roughness:.9}),tube=add(grp(),new THREE.CylinderGeometry(.0225,.0225,.1,32,1,true),tm,.12,CY-.075,NT+.085);tube.rotation.x=Math.PI/2;on(tube,[9]);
 // ---------- 10. участок у жалюзи
 on(wall(grp(),L-lx,CY-RY,new THREE.MeshBasicMaterial({color:0xff6a1f,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),(lx+L)/2,(CY+RY)/2,NT+.006,0,0),[10]);
 // ---------- 11. полка на ножках
 const sh=layers[11],sx0=.42,sx1=Math.max(sx0+.8,lx-.25),sl=sx1-sx0,ztop=.285;box(sh,sl,.025,.28,wood,(sx0+sx1)/2,RY-.0125,ztop);box(sh,sl-.06,.008,.25,M(0x5f7282,{roughness:1}),(sx0+sx1)/2,RY+.004,ztop);
 const nl=Math.max(2,Math.ceil(sl/1.1)+1),legs=[];for(let i=0;i<nl;i++)legs.push(sx0+.05+(sl-.1)*i/(nl-1));
 legs.forEach(x=>{[ztop-.11,ztop+.11].forEach(z=>box(sh,.04,RY-.025,.04,wood,x,(RY-.025)/2,z));box(sh,.03,.05,.2,wood,x,RY-.06,ztop);box(sh,.03,.04,.2,wood,x,.25,ztop)});
 box(sh,sl-.1,.05,.02,wood,(sx0+sx1)/2,.3,ztop+.1);
 posts.filter(x=>x>sx0&&x<sx1).forEach(x=>[RY-.07].forEach(y=>{[-.028,.028].forEach(d=>box(sh,.004,.0048,.17,yel,x+d,y,.09));box(sh,.06,.0048,.002,yel,x,y,.004);box(sh,.06,.0048,.002,yel,x,y,.176)}));
 // ---------- 12. ступенька и коты
 const f=layers[12],tx=Math.min(sx0+.7,L*.35),tz=.62;box(f,.42,.025,.28,wood,tx,.55,tz);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,j])=>box(f,.035,.54,.035,wood,tx+i*.17,.27,tz+j*.1));
 const sg=new THREE.SphereGeometry(1,12,8);
 const cat=(col,belly,pose,pos,ry)=>{const g=grp(),m=M(col,{roughness:1}),m2=M(belly,{roughness:1});
  const chain=(p,mat=m)=>{const o=[];for(let i=1;i<p.length;i++){const[a,c]=[p[i-1],p[i]],d=Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),k=Math.max(2,Math.ceil(d/.013));for(let j=0;j<k;j++){const u=j/k;o.push([0,1,2,3].map(e=>a[e]+(c[e]-a[e])*u))}}o.push(p[p.length-1]);const q=new THREE.InstancedMesh(sg,mat,o.length),t=new THREE.Matrix4();o.forEach((e,i)=>q.setMatrixAt(i,t.makeScale(e[3],e[3],e[3]).setPosition(e[0],e[1],e[2])));q.castShadow=true;q.frustumCulled=false;g.add(q)};
  const head=(x,y,z,up)=>{chain([[x,y,z,.05],[x+.012,y-.002,z,.049]]);chain([[x+.045,y-.016,z-.01,.02],[x+.045,y-.016,z+.01,.02]],m2);const h=grp();h.position.set(x,y,z);g.add(h);[-1,1].forEach(s=>{const e=add(h,new THREE.ConeGeometry(.02,.045,10),m,0,.055,s*.029);e.rotation.x=s*.25;const y2=add(h,sg,M(0x9ec23c,{roughness:.2}),.05,.012,s*.02);y2.scale.setScalar(.0085);const p=add(h,sg,black,.0565,.012,s*.021);p.scale.set(.004,.007,.0035)});const o=add(h,sg,M(0xd58a86),.068,-.01,0);o.scale.set(.005,.005,.007)};
  if(pose==='sit'){chain([[-.05,.075,0,.075],[0,.13,0,.072],[.04,.2,0,.056],[.05,.26,0,.04]]);[-1,1].forEach(s=>{chain([[.05,.2,s*.03,.026],[.075,.1,s*.032,.018],[.08,.016,s*.032,.016],[.1,.013,s*.032,.014]]);chain([[-.03,.06,s*.055,.045],[.03,.018,s*.065,.018]])});chain([[-.11,.03,0,.02],[-.17,.018,.05,.016],[-.13,.016,.12,.015],[-.04,.015,.13,.012]]);head(.065,.315,0)}
  if(pose==='lie'){chain([[-.15,.06,0,.058],[-.05,.07,0,.07],[.08,.075,0,.062],[.15,.11,0,.042]]);[-1,1].forEach(s=>{chain([[.1,.04,s*.03,.025],[.2,.015,s*.03,.016],[.23,.014,s*.03,.014]]);chain([[-.12,.045,s*.05,.042],[-.06,.018,s*.07,.018]])});chain([[-.2,.04,0,.02],[-.27,.02,.04,.016],[-.25,.016,.1,.013]]);head(.18,.15,0)}
  if(pose==='climb'){chain([[.0,-.12,0,.062],[.0,.0,0,.066],[.0,.13,0,.056],[0,.2,0,.04]]);[-1,1].forEach(s=>{chain([[0,.13,s*.04,.026],[.045,.2,s*.07,.017],[.075,.24,s*.075,.013]]);chain([[0,-.1,s*.045,.036],[.035,-.07,s*.09,.02],[.075,-.13,s*.085,.013]])});chain([[-.02,-.17,0,.02],[-.05,-.27,.02,.016],[-.03,-.38,.04,.013]]);head(.0,.255,0)}
  g.position.copy(pos);g.rotation.y=ry;f.add(g)};
 const top=RY+.008;cat(0x5b5d63,0xcfcac2,'sit',V(sx0+sl*.45,top,ztop+.02),1.25);cat(0xc27f45,0xe8d3b8,'lie',V(sx0+sl*.8,top,ztop),.2);cat(0x3a3a3e,0xd8d4cc,'climb',V(sx0+sl*.13,RY+H*.52,NT+.086),Math.PI/2);
 // ---------- подписи
 const q3=Q[B],mx=topX[Math.floor(topX.length/2)];
 label(1,1,'линия сетки',V(L*.4,RY+H*.5,NT));label(1,'!','рама жалюзи мешает снаружи',V(lx+.03,RY+H*.3,.07));
 label(2,3,'кольцо в самом углу',V(XE,TY,NT));label(2,3,'кольцо в потолке',V(topX[0],TY,NT));label(2,3,'кольцо в стене',V(XE,q3.sideY[q3.sideY.length-1],NT));
 label(3,4,'натяжитель',V(XE+.01,q3.tc,NT));label(3,6,'коуш',V(XE,q3.tc+.097,NT));label(3,5,'зажимы',V(XE,q3.tc-.14,NT));label(3,2,'трос 3 мм',V(XE,q3.tc+.24,NT));
 label(4,1,'сетка 3×3 см',V(L*.42,RY+H*.5,NT));
 label(5,7,'жгутик: трос + сетка',V(mx+.05,TY,NT+.01));label(5,3,'кольцо',V(mx,TY+.02,NT));
 label(6,7,'длинный жгутик вокруг перил',s1(.075,RY,-.02));label(6,2,'трос',s1(-w/2-.02,RY-.025,RI));label(6,'!','щель до стекла',s1(-w/2,RY-.06,-.012));
 label(7,3,'кольцо в боку перил',s2(-.075,RY-.025,RI+OFF));label(7,7,'жгутик',s2(.03,RY-.025,RI+OFF+.03));label(7,'!','стекло не сверлим',s2(-w/2,RY-.14,-.012));
 label(8,3,'кольцо в бортике',s3(-.075,.07,.09));label(8,7,'жгутик',s3(.03,.07,.12));label(8,1,'сетка до низа',s3(.05,.34,NT));label(8,'!','стекло и стойка не нужны',s3(-w/2,.25,-.012));
 label(9,3,'угловое кольцо',V(XE,TY,NT));label(9,7,'через 3 см',V(.2,TY,NT+.01));label(9,'✓','втулка не проходит',V(.12,CY-.09,NT+.13));
 label(10,1,'сетка до стены',V(lx+.3,RY+H*.6,NT));label(10,'!','между перилами и трубой',V(L-.02,RY+H*.35,NT));
 label(11,8,'доска и коврик',V(sx0+sl*.35,RY,ztop+.13));label(11,9,'ножки',V(legs[1],.55,ztop+.12));
 const u=Q[B],ties=u.ties*1.15;
 return {sun:V(-.35,.75,-.7),
  views:{all:{name:'Весь',at:V(L/2,CY*.48,0),from:V(-.22,.1,1),w:L*1.2,h:CY*1.35},out:{name:'Улица',at:V(L/2,RY+H*.35,0),from:V(-.3,.1,-1),w:L*1.2,h:CY*1.2},
   left:{name:'Слева',at:V(.25,CY*.5,NT),from:V(.55,.05,1),w:.9,h:CY*1.12},right:{name:'Справа',at:V(L-.35,CY*.5,NT),from:V(-.75,.05,1),w:1,h:CY*1.12}},
  near:{2:{at:V(.2,CY-.2,NT),from:V(1.25,-.35,.8),w:.7,h:.66},3:{at:V(.09,u.tc+.03,NT),from:V(1,.05,.9),w:.42,h:.6},5:{at:V(mx+.02,CY-.06,NT),from:V(-.35,-.28,1),w:.34,h:.24},
   6:{at:s1(0,RY-.06,.02),from:V(-1,.35,.75),w:.44,h:.42},7:{at:s2(0,RY-.06,.03),from:V(-1,.3,.8),w:.44,h:.42},8:{at:s3(0,.17,.04),from:V(-1,.4,.85),w:.5,h:.5},
   9:{at:V(.12,CY-.11,NT+.03),from:V(1,-.3,.95),w:.36,h:.34},10:{at:V(L-.38,RY+H*.5,NT),from:V(-.55,.05,1),w:1.2,h:H*1.15},11:{at:V(L*.45,.75,ztop),from:V(-.45,.3,1),w:Math.min(3,L*.7),h:1.5}},
  qty:[`Низ: вариант ${B}`,`Сетка: кусок ${u.net[0].toFixed(1)} × ${u.net[1].toFixed(1)} м`,`Трос 3 мм: ${Math.ceil(u.cable*1.05)} м`,`Кольца: ${u.eyes} шт.`+(B===2?` (${u.eyes-topX.length-4-u.sideY.length*2} из них в перила)`:''),'Натяжители 2, коуши 4, зажимы 8',`Жгутики 4,8 мм чёрные: около ${Math.ceil(ties/10)*10} шт.`+(u.big?` и ${Math.ceil(u.big*1.15)} длинных по 50 см`:''),`Полка: ${sl.toFixed(1)} м, ножек ${nl*2}`]};
 }};
