// Prime Penalty. To rebuild game.js: npm i three esbuild, then
// npx esbuild penalty/src/main.js --bundle --minify --target=safari16 --outfile=penalty/game.js
import * as THREE from 'three';
import {Filter} from './filter.js';
import {shoot,parse,col} from './rules.js';
import {wake,setOn,setMusic,sfx} from './sound.js';
import {setup,read} from './live.js';

const $=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=x=>(x=cl(x),x*x*(3-2*x)),mix=(a,b,q)=>a+(b-a)*q,R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;

/* ---------- saved state ---------- */
// players: goals of each name. 3 goals and the player is in PRIME, with the gold shirt
const KEY='prime-penalty',PRIME=3,id=n=>n.toLocaleLowerCase();
let S={chat:0,keeper:0,players:{},queue:[],credit:{},sound:true,tune:true,only:false};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o){for(const k of['chat','keeper'])if(Number.isInteger(o[k])&&o[k]>=0)S[k]=o[k];S.sound=o.sound!==false;S.only=o.only===true;S.tune=o.tune!==false;for(const[k,n]of Object.entries(o.credit||{}))if(Number.isInteger(n)&&n>0)S.credit[k]=n;
  for(const[k,p]of Object.entries(o.players||{}))if(p&&typeof p.name==='string'&&Number.isInteger(p.goals)&&p.goals>0)S.players[k]={name:p.name.slice(0,20),goals:p.goals};
  if(Array.isArray(o.queue))S.queue=o.queue.filter(q=>q&&typeof q.name==='string'&&q.corner>=1&&q.corner<=6&&(!q.uid||q.rose)).map(q=>({name:q.name.slice(0,20),corner:q.corner,rose:!!q.rose,...(typeof q.uid==='string'&&{uid:q.uid})}))}}catch{}
// a player from the chat is known by the TikTok account, a typed one by the name
let demo=0;const who=q=>q.uid?'@'+q.uid:id(q.name);
const save=()=>{if(!demo)try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},isPrime=q=>(S.players[who(q)]?.goals||0)>=PRIME;
const hash=s=>[...id(s)].reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,7);

/* ---------- scene ---------- */
const cv=$('c'),gl=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,5,70);
gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFShadowMap;scene.background=new THREE.Color('#101c3a');
const NAVY='#14203f',GOLD='#ffd93b',mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.62,...o}),flat=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
scene.add(new THREE.HemisphereLight('#ffffff','#a9cf8a',2.1));const sun=new THREE.DirectionalLight('#fff6e0',2.5);sun.position.set(-6,11,7);sun.target.position.set(0,0,-1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:32});sun.shadow.radius=3;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
function tex(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;Object.assign(t,o);return t}
function mesh(geo,m,p,x=0,y=0,z=0,cast=false){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;p.add(o);return o}
const GZ=-4.1,GW=6.5,GH=3.15,CX=[-2.35,0,2.35],CY=[2.4,.68],spot=c=>new THREE.Vector3(CX[col(c)],CY[c>3?1:0],GZ);

// pitch, back wall, stands
const field=mesh(new THREE.PlaneGeometry(30,30),mat('#fff',{roughness:1,map:tex(8,256,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#69bd47':'#60b340';g.fillRect(0,i*32,w,32)}})}),scene,0,0,GZ-2.4+15);field.rotation.x=-Math.PI/2;field.receiveShadow=true;
for(const z of[GZ,GZ+2.05]){const m=mesh(new THREE.PlaneGeometry(30,.07),flat('#fff'),scene,0,.012,z);m.rotation.x=-Math.PI/2}
const WZ=GZ-2.4,WH=3.05;mesh(new THREE.BoxGeometry(30,WH,.3),flat(NAVY),scene,0,WH/2,WZ-.15);mesh(new THREE.BoxGeometry(30,.04,.06),flat('#6d6a52'),scene,0,WH,WZ+.02);
const ROWS=15,COLS=30,seats=[];for(let r=0;r<ROWS;r++){mesh(new THREE.BoxGeometry(30,.6,.55),flat(r%2?'#1d2f5e':'#1a2a55'),scene,0,WH+r*.62,WZ-.5-r*.5);for(let c=0;c<COLS;c++)if(Math.random()<.68)seats.push([(c-COLS/2+.5)*.38+(r%2)*.17+R(-.04,.04),WH+.5+r*.62,WZ-.45-r*.5,R(0,TAU)])}
const fans=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.15,.25,6,14),mat('#fff',{roughness:.5}),seats.length);{const C=['#e5322d','#ffd02e','#2f6fe0','#f6f6f6','#4fc07a','#f58a2a'],k=new THREE.Color();seats.forEach((s,i)=>fans.setColorAt(i,k.set(C[Math.floor(Math.random()*C.length)])))}fans.frustumCulled=false;scene.add(fans);

// goal and net
const white=mat('#ffffff',{roughness:.4,emissive:'#555'}),goal=new THREE.Group();scene.add(goal);
for(const s of[-1,1])mesh(new THREE.CylinderGeometry(.075,.075,GH+.07,14),white,goal,s*GW/2,GH/2,GZ,true);{const b=mesh(new THREE.CylinderGeometry(.075,.075,GW+.15,14),white,goal,0,GH,GZ,true);b.rotation.z=Math.PI/2}
const mesht=tex(64,64,g=>{g.strokeStyle='#ffffffb0';g.lineWidth=3.5;g.strokeRect(0,0,64,64)},{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping}),netm=(u,v)=>{const t=mesht.clone();t.repeat.set(u,v);t.needsUpdate=true;return flat('#fff',{map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.8})};
const ND=1.5,net=mesh(new THREE.PlaneGeometry(GW,GH,26,14),netm(17,8),goal,0,GH/2,GZ-ND),base=net.geometry.attributes.position.array.slice();
for(const s of[-1,1]){const m=mesh(new THREE.PlaneGeometry(ND,GH),netm(4,8),goal,s*GW/2,GH/2,GZ-ND/2);m.rotation.y=Math.PI/2}{const m=mesh(new THREE.PlaneGeometry(GW,ND),netm(17,4),goal,0,GH,GZ-ND/2);m.rotation.x=Math.PI/2}
let bulge={x:0,y:0,a:0,t:9};
function netStep(dt){bulge.t+=dt;const a=bulge.a*Math.exp(-bulge.t*2.6)*Math.cos(bulge.t*9),P=net.geometry.attributes.position;if(bulge.t>3)return;for(let i=0;i<P.count;i++){const dx=base[i*3]-bulge.x,dy=base[i*3+1]-bulge.y;P.array[i*3+2]=-a*Math.exp(-(dx*dx+dy*dy)*1.1)}P.needsUpdate=true}

// numbers: thin white circles, the chosen one turns into a yellow disc
const face=(n,on)=>tex(160,160,g=>{g.beginPath();g.arc(80,80,70,0,TAU);g.fillStyle=on?GOLD:'#ffffff14';g.fill();if(!on){g.lineWidth=7;g.strokeStyle='#fff';g.stroke()}g.fillStyle=on?NAVY:'#fff';g.font='88px Lilita,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,80,86)});
const faces=[],discs=[1,2,3,4,5,6].map(n=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));s.position.copy(spot(n));s.renderOrder=5;scene.add(s);return s});
function paintDiscs(){discs.forEach((s,i)=>{faces[i]=[face(i+1,false),face(i+1,true)];s.material.map=faces[i][0];s.material.needsUpdate=true})}

// players: big round head, small body. Feet at 0, facing -z
const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,8,20),ball3=r=>new THREE.SphereGeometry(r,36,26),HY=.64;
function player({skin,hair,shirt,hand,keeper}){
  const P=new THREE.Group(),B=new THREE.Group();P.add(B);const km=mat(skin),hm=mat(hair,{roughness:.8}),sm=mat(shirt),dark=mat('#15171f');
  const hip=new THREE.Group();hip.position.y=HY;B.add(hip);const up=new THREE.Group();hip.add(up);
  const t=mesh(ball3(.42),sm,up,0,.3,0,true);t.scale.set(1,1.16,.86);
  const head=new THREE.Group();head.position.y=1.27;up.add(head);mesh(ball3(.64),km,head,0,0,0,true).scale.y=.95;
  for(const s of[-1,1]){mesh(ball3(.11),km,head,s*.64,-.07,.02,true);const e=mesh(ball3(.085),mat('#15171f',{roughness:.25}),head,s*.225,-.1,-.575);e.scale.set(.85,1.25,.4);mesh(ball3(.022),flat('#fff'),head,s*.225-.025,-.055,-.612);const b=mesh(new THREE.CircleGeometry(.085,20),flat('#ff8f8f',{transparent:true,opacity:.6}),head,s*.37,-.25,-.478);b.rotation.y=Math.PI-s*.66;b.rotation.x=.0;b.scale.y=.65}
  const mouth=mesh(ball3(.06),flat('#6b2a2a'),head,0,-.27,-.545);mouth.scale.set(1,.45,.4);
  const dome=mesh(new THREE.SphereGeometry(.685,36,24,0,TAU,0,keeper?1.62:1.72),hm,head,0,.02,.02,true);dome.material.side=THREE.DoubleSide;dome.rotation.x=keeper?.34:.42;dome.scale.y=.97;
  if(keeper)mesh(ball3(.25),hm,head,0,.78,.04,true).scale.y=.92;
  else{const n=mesh(ball3(.5),hm,head,0,-.3,.24,true);n.scale.set(1.12,.72,.84)}
  const L=[],A=[];for(const s of[-1,1]){const leg=new THREE.Group();leg.position.set(s*.2,.02,0);hip.add(leg);mesh(cap(.145,.16),dark,leg,0,-.14,0,true);const knee=new THREE.Group();knee.position.y=-.3;leg.add(knee);mesh(cap(.145,.1),dark,knee,0,-.1,0,true);mesh(ball3(.155),dark,knee,0,-.2,-.05,true).scale.set(1,.85,1.3);L.push({leg,knee});
    const arm=new THREE.Group();arm.position.set(s*.33,.56,0);up.add(arm);mesh(cap(.135,.16),sm,arm,0,-.13,0,true);mesh(ball3(keeper?.2:.13),mat(hand||skin),arm,0,-.4,0,true);A.push(arm)}
  const pr=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.5,20,1,true,-.8,1.6),new THREE.MeshBasicMaterial({transparent:true}));pr.scale.z=.88;pr.position.set(0,.2,.005);up.add(pr);
  return{P,B,hip,up,head,L,A,sm,hm,pr,mouth};
}
const striker=player({skin:'#f6cfae',hair:'#6b3415',shirt:GOLD}),keeper=player({skin:'#dba268',hair:'#f2b233',shirt:'#74d08a',hand:'#ffd02e',keeper:true});keeper.pr.visible=false;
scene.add(striker.P,keeper.P);keeper.P.rotation.y=Math.PI;
const HAIR=['#6b3415','#2a1c18','#e0a63a','#8c4a1f','#3d2a22'];
function dress(q){const name=q?.name,gold=!q||isPrime(q),n=name?hash(name)%98+1:22;striker.sm.color.set(gold?GOLD:'#ffffff');striker.hm.color.set(name?HAIR[hash(name+'h')%HAIR.length]:HAIR[0]);
  striker.pr.material.map?.dispose();striker.pr.material.map=tex(256,160,(g,w,h)=>{g.fillStyle=NAVY;g.textAlign='center';g.textBaseline='middle';g.font='120px Lilita,sans-serif';g.fillText(n,w/2,h/2+4)});striker.pr.material.needsUpdate=true}
const ball=new THREE.Group();scene.add(ball);mesh(ball3(.31),mat('#fff',{roughness:.35}),ball,0,0,0,true);{const v=new THREE.IcosahedronGeometry(1).attributes.position,seen=new Set();for(let i=0;i<v.count;i++){const p=new THREE.Vector3().fromBufferAttribute(v,i).normalize(),k=p.toArray().map(x=>x.toFixed(2)).join();if(seen.has(k))continue;seen.add(k);const m=mesh(new THREE.CircleGeometry(.11,5),flat('#15171f'),ball);m.position.copy(p).multiplyScalar(.309);m.lookAt(p.clone().multiplyScalar(2))}}
// confetti
const CF=220,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.15,.24),flat('#fff',{side:THREE.DoubleSide,fog:false}),CF),bits=[];{const k=new THREE.Color();for(let i=0;i<CF;i++){bits.push({l:0});conf.setColorAt(i,k.set(['#ffcf33','#ffb800','#fff3c0','#ffffff','#58c4ff'][i%5]))}}conf.frustumCulled=false;scene.add(conf);
const party=()=>{for(const b of bits)Object.assign(b,{x:R(-3.3,3.3),y:R(4.5,8),z:R(-3,3),v:R(1.1,2.3),s:R(1,5),r:R(0,TAU),l:R(3,5.5)})};

/* ---------- poses ---------- */
const O=new THREE.Object3D();let clock=0,cheer=0,shake=0;
function rest(p){p.P.rotation.x=p.P.rotation.z=0;p.B.position.set(0,0,0);p.hip.rotation.set(0,0,0);p.hip.position.y=HY;p.up.rotation.set(0,0,0);p.head.rotation.set(0,0,0);p.L.forEach(l=>{l.leg.rotation.set(0,0,0);l.knee.rotation.set(0,0,0)});p.A.forEach((a,i)=>{a.rotation.set(0,0,(i?1:-1)*.42);a.scale.y=1});p.mouth.scale.y=.45}
function run(p,k){const s=Math.sin(k);p.L[0].leg.rotation.x=s*.95;p.L[1].leg.rotation.x=-s*.95;p.L[0].knee.rotation.x=-Math.max(0,-s);p.L[1].knee.rotation.x=-Math.max(0,s);p.A[0].rotation.x=-s*.9;p.A[1].rotation.x=s*.9;p.B.position.y=Math.abs(Math.cos(k))*.1}
const ready=(k,t)=>k.A.forEach((a,i)=>{a.rotation.z=(i?-1:1)*.34;a.rotation.x=1.05+Math.sin(t*5)*.06}); // gloves together in front
const HOME=new THREE.Vector3(-1.4,0,1.75),BALL0=new THREE.Vector3(0,.31,0);
// turn of the last shot of each viewer, and time of the comments
const shotAt=new Map();let turns=0,talk=0;
let shot=null,T=0,hold=.6;

function startShot(){
  const q=S.queue[0];shot={...q,...shoot(q.corner)};T=S.queue.length>1?.4:0;shot.done=false;
  const c=spot(q.corner),k=col(q.corner),low=q.corner>3;
  // where the ball really ends
  shot.aim=shot.result==='post'?(k===1?new THREE.Vector3(R(-.5,.5),GH,GZ+.2):new THREE.Vector3((k?1:-1)*GW/2,low?.9:2.2,GZ+.2)):shot.result==='saved'?new THREE.Vector3(c.x,c.y+(k===1?(low?.1:.15):0),GZ+(k===1?1.15:.75)):c.clone().setZ(GZ-ND+.3);
  shot.bend=R(-.6,.6);shot.reach=shot.result==='saved'?c.y:shot.high?CY[0]:CY[1];
  if(q.uid)shotAt.set(q.uid,++turns);dress(q);$('tag').textContent=q.name;discs.forEach((m,i)=>{m.material.map=faces[i][+(i+1===q.corner)]});bar();sfx.whistle();
}
function settle(){
  const r=shot.result;shot.done=true;S.queue.shift();let first=false;
  if(r==='goal'){S.chat++;const p=S.players[who(shot)]??={name:shot.name,goals:0};p.name=shot.name;p.goals++;first=p.goals===PRIME}else S.keeper++;
  const gold=r==='goal'&&isPrime(shot);save();hud();bar();const b=$('big');b.className='';void b.offsetWidth;b.replaceChildren({goal:'GOAL!',saved:'SAVED!',post:'POST!'}[r],Object.assign(document.createElement('small'),{textContent:first?shot.name+' is in PRIME!':shot.name}));b.className='show '+r+(S.queue.length?' quick':'');
  if(r==='goal'){cheer=2.6;shake=.25;bulge={x:shot.aim.x,y:shot.aim.y-GH/2,a:.6,t:0};sfx.goal();if(gold){party();dress(shot);if(first)setTimeout(sfx.prime,750)}}
  else if(r==='saved'){sfx.saved();shake=.12}else{sfx.post();shake=.2}
}
const KICK=1.35,FLY=.5,END=4;
function play(dt){
  const wait=S.queue.length-busy();T+=dt*(wait>7?2:wait>3?1.6:wait?1.25:1);const s=striker,k=keeper,u=T-KICK,f=cl(u/FLY);rest(s);rest(k);
  const go=ease((T-.45)/(KICK-.45));s.P.position.set(mix(HOME.x,-.42,go),0,mix(HOME.z,.42,go));s.P.rotation.y=-.34*(1-go*.4);
  if(T<KICK){if(T>.45)run(s,(T-.45)*17);const w=ease((T-KICK+.28)/.28);if(w>0){s.L[1].leg.rotation.x=mix(s.L[1].leg.rotation.x,-1.15,w);s.L[1].knee.rotation.x=-w}}
  else{const a=cl(u/.16);s.L[1].leg.rotation.x=mix(-1.15,1.25,ease(a))*(1-ease((u-.35)/.3));s.L[1].knee.rotation.x=a-1;s.A[0].rotation.z=-1.1;s.A[1].rotation.z=1;s.up.rotation.x=-.14}
  const v=u-FLY-.05;if(v>0){const q=ease(v/.3);if(shot.result==='goal'){s.P.rotation.y=mix(-.2,Math.PI,ease(v/.35));s.A.forEach((a,i)=>{a.rotation.z=(i?1:-1)*mix(.4,2.3+Math.sin(T*13)*.25,q);a.scale.y=1.35});s.B.position.y=Math.abs(Math.sin(v*7.5))*.5*(still?.2:1);s.mouth.scale.y=1.5}
    else{s.A.forEach((a,i)=>{a.rotation.z=(i?1:-1)*2.3*q;a.scale.y=1+.3*q});s.head.rotation.x=-.3*q}}
  // keeper: dives at the side chosen before the kick
  const d=ease((u-.02)/.44),back=ease((v-1.5)/.6),e=d*(1-back),side=shot.side-1,hi=shot.reach>1.5,arc=Math.sin(cl(u/.8)*Math.PI);
  const reach=()=>k.A.forEach((a,i)=>{a.rotation.x=1.05*(1-d);a.rotation.z=(i?1:-1)*mix(-.34,2.62,d)*(1-back*.85);a.scale.y=1+1.5*e});
  k.P.position.set(0,0,GZ+.35);
  if(u<0){ready(k,T);k.P.position.x=Math.sin(T*3)*.14;k.B.position.y=Math.abs(Math.sin(T*8))*.06;k.L.forEach((l,i)=>{l.leg.rotation.z=(i?1:-1)*.12})}
  else if(side){k.P.position.x=side*mix(0,hi?.3:-.05,d);k.P.position.y=e*(hi?.62:.3)+arc*(hi?.4:.12)-(v>.3?ease((v-.3)/.3)*(hi?.3:0)*(1-back):0);k.P.rotation.z=side*(hi?.95:1.4)*e;reach();k.L.forEach((l,i)=>{l.leg.rotation.z=(i?1:-1)*.35*e})}
  else if(hi){k.P.position.y=arc*.5;reach()}
  else{k.hip.position.y=HY-.2*e;k.L.forEach((l,i)=>{l.leg.rotation.z=(i?1:-1)*.7*e});k.up.rotation.x=-.3*e;k.A.forEach((a,i)=>{a.rotation.z=(i?-1:1)*.3;a.rotation.x=mix(1.05,.75,e);a.scale.y=1+.5*e})}
  // ball
  if(u>0&&!shot.kicked){shot.kicked=true;sfx.kick();$('tag').textContent=''}
  if(u<=0)ball.position.copy(BALL0);
  else if(f<1){const e=f*(1.18-.18*f),w=Math.sin(e*Math.PI);ball.position.lerpVectors(BALL0,shot.aim,e);ball.position.y+=w*.45;ball.position.x+=w*shot.bend;ball.rotation.x-=dt*26;ball.rotation.y+=dt*9}
  else{if(!shot.done){settle();shot.v=shot.result==='goal'?new THREE.Vector3(0,.3,.5):shot.result==='saved'?new THREE.Vector3((col(shot.corner)-1)*.5+R(-.5,.5),2.4,2.6):new THREE.Vector3((col(shot.corner)-1)*-1.1||R(-1,1),1.2,3.4)}
    shot.v.y-=dt*12;ball.position.addScaledVector(shot.v,dt);if(ball.position.y<.31){ball.position.y=.31;shot.v.y=Math.abs(shot.v.y)*.5;shot.v.x*=.8;shot.v.z*=.75}if(shot.result==='goal'&&ball.position.z>GZ-.5)shot.v.z=0;ball.rotation.x+=dt*shot.v.z*3}
  discs.forEach((m,i)=>{const on=i+1===shot.corner,z=on?.7+.05*Math.sin(T*11):.66;m.material.opacity=on?1-ease(f*2.2):.5*(1-ease(u/.2));m.scale.set(z,z,1)});
  if(T>=(wait?KICK+FLY+1.15:END)){shot=null;hold=wait?0:.35;$('tag').textContent='';dress();discs.forEach((m,i)=>{m.material.map=faces[i][0]})}
}
function idle(dt){
  hold-=dt;rest(striker);rest(keeper);const b=Math.sin(clock*2.2);striker.P.position.copy(HOME);striker.P.rotation.y=-.34;striker.B.position.y=Math.max(0,b)*.02;striker.A.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.42+b*.05)});striker.head.rotation.y=Math.sin(clock*.7)*.18;
  keeper.P.position.set(Math.sin(clock*1.5)*.5,0,GZ+.35);keeper.P.rotation.set(0,Math.PI,0);ready(keeper,clock);keeper.B.position.y=Math.abs(Math.sin(clock*6))*.05;
  ball.position.copy(BALL0);ball.rotation.set(.3,.5,0);discs.forEach((m,i)=>{const z=.66+.03*Math.sin(clock*3+i*.9);m.material.opacity=.62;m.scale.set(z,z,1)});
  if(hold<=0&&S.queue.length)startShot();
}

/* ---------- camera and frame ---------- */
let VW=0,VH=0;const V=new THREE.Vector3(),sy=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*VW,(1-V.y)/2*VH]};
function aim(x=0,y=0){cam.position.set(x,15.2+y,GZ+27);cam.lookAt(x,.55+y,GZ)}
function size(){const w=innerWidth,h=Math.round(cv.getBoundingClientRect().height)||innerHeight;if(w===VW&&h===VH)return;VW=w;VH=h;gl.setSize(w,h,false);cam.aspect=w/h;
  // the goal fills 89% of the width, on a wide screen the height decides
  cam.fov=Math.max(2*Math.atan(3.66/30.6/cam.aspect)*180/Math.PI,24);cam.updateProjectionMatrix();aim();cam.updateMatrixWorld();$('ask').style.top=sy(0,GH+.1,GZ)[1]+'px'}
let fr=0;function crowd(){if(cheer<=0&&fr++%3)return;const j=cheer>0?.42:.06;O.rotation.set(0,0,0);O.scale.setScalar(1);seats.forEach(([x,y,z,p],i)=>{O.position.set(x,y+(still?0:Math.abs(Math.sin(clock*(cheer>0?8:2.2)+p))*j),z);O.updateMatrix();fans.setMatrixAt(i,O.matrix)});fans.instanceMatrix.needsUpdate=true}
function flakes(dt){let any=false;bits.forEach((b,i)=>{if(b.l>0){any=true;b.l-=dt;b.y-=b.v*dt;b.r+=b.s*dt;O.position.set(b.x+Math.sin(b.r)*.25,Math.max(.03,b.y),b.z);O.rotation.set(b.r,b.r*.7,0);O.scale.setScalar(Math.min(1,b.l))}else O.scale.setScalar(0);O.updateMatrix();conf.setMatrixAt(i,O.matrix)});conf.instanceMatrix.needsUpdate=true;conf.visible=any}
function step(dt){clock+=dt;cheer=Math.max(0,cheer-dt);shake=Math.max(0,shake-dt);shot?play(dt):idle(dt);netStep(dt);const s=still?0:shake*.35;aim(Math.sin(clock*71)*s,Math.cos(clock*63)*s);flakes(dt);
  const p=striker.P.position,[x,y]=sy(p.x,2.72+striker.B.position.y,p.z);$('tag').style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`}
let last=0;// a slow phone skips images but the match keeps real time, and the picture gets lighter until it is smooth
const LIGHT=[2,1.5,1.15,.85];let level=0,slow=0,seen=0;
function lighter(ms){if(ms>250||document.hidden)return;seen++;if(ms>27)slow++;if(seen<45)return;if(slow>22&&level<LIGHT.length-1){level++;gl.setPixelRatio(Math.min(devicePixelRatio||1,LIGHT[level]));VW=0;if(level===2){sun.shadow.mapSize.set(512,512);sun.shadow.map?.dispose();sun.shadow.map=null}}seen=slow=0}
function frame(n){const ms=n-last;last=n;size();let dt=Math.min(.5,Math.max(0,ms/1000));do{const d=Math.min(.05,dt);step(d);dt-=d}while(dt>.001);crowd();gl.render(scene,cam);lighter(ms);requestAnimationFrame(frame)}

/* ---------- interface ---------- */
function hud(){$('sc').textContent=S.chat+' – '+S.keeper;
  const top=Object.values(S.players).sort((a,b)=>b.goals-a.goals).slice(0,3);$('top').replaceChildren(...top.map(p=>{const d=document.createElement('div'),n=document.createElement('span'),g=document.createElement('b');n.textContent=p.name;g.textContent=p.goals>=PRIME?'PRIME '+p.goals:p.goals+'/'+PRIME;d.append(n,g);return d}))}
function bar(){const from=shot&&!shot.done?1:0;$('q').replaceChildren(...S.queue.slice(from).map((q,i)=>{const b=document.createElement('button'),e=document.createElement('em'),x=document.createElement('u');b.type='button';e.textContent=q.corner;x.textContent='✕';b.append((q.rose?'🌹 ':'')+q.name,e,x);b.setAttribute('aria-label','Remove '+q.name+', corner '+q.corner);b.onclick=()=>{const k=S.queue.indexOf(q);if(k>=0&&!(k===0&&shot&&!shot.done)){S.queue.splice(k,1);save();bar()}};return b}))}
let mt=0;const say=s=>{$('msg').textContent=s;clearTimeout(mt);if(s)mt=setTimeout(()=>say(''),3200)};
const busy=()=>shot&&!shot.done?1:0;
function put(p){let i=S.queue.length;if(p.rose){i=busy();while(S.queue[i]?.rose)i++}S.queue.splice(i,0,p)}
// Viewers: roses first, then those who have not played or played longest ago, then the newest comment.
// Only 4 wait, so a shot answers a comment made a few seconds ago. Nobody is added twice
const LINE=4;
function sortLine(){
  const b=busy(),head=S.queue.slice(0,b),rest=S.queue.slice(b),chat=q=>q.uid&&!q.rose,v=rest.filter(chat).sort((x,y)=>(shotAt.get(x.uid)||0)-(shotAt.get(y.uid)||0)||y.at-x.at).slice(0,LINE);
  S.queue=[...head,...rest.filter(q=>!chat(q)),...v];
}
// A rose only moves the player up the queue, behind earlier roses. It never changes the odds of the shot
const add=rose=>{wake();const t=$('in').value.trim(),m=t.match(/^(.*[^\s])\s*(?:🌹|\srose)$/iu);let p=m&&parse(m[1]);if(p)rose=true;else p=parse(t);if(!p)return say('Type a name and a corner from 1 to 6, like "leo 3"');if(Filter(p.name))return say('This name is blocked');p.rose=rose;put(p);save();$('in').value='';say('');bar();sfx.tap();$('q').scrollLeft=rose?0:1e5};
$('f').onsubmit=e=>{e.preventDefault();add(false)};$('rose').onclick=()=>add(true);
const snd=()=>{$('snd').textContent='Son : '+(S.sound?'oui':'non');$('mus').textContent='Musique : '+(S.tune?'oui':'non');setMusic(S.tune);$('fol').textContent='Abonnés seulement : '+(S.only?'oui':'non');setOn(S.sound)};$('snd').onclick=()=>{S.sound=!S.sound;save();snd()};
let sure=0;$('new').onclick=()=>{const b=$('new');if(!sure){b.textContent='Sure?';b.className='sure';sure=setTimeout(()=>{sure=0;b.textContent='New match';b.className=''},2600);return}clearTimeout(sure);sure=0;b.textContent='New match';b.className='';Object.assign(S,{chat:0,keeper:0,players:{},queue:[],credit:{}});shot=null;hold=.5;$('tag').textContent='';$('big').className='';dress();discs.forEach((m,i)=>{m.material.map=faces[i][0]});save();hud();bar();sfx.whistle()};

/* ---------- TikTok LIVE chat ---------- */
// "3", "333", "go 3 !!", "corner 3 please": the first number from 1 to 6 of the comment. One waiting shot per viewer, a new comment changes its corner
const ASKS=[$('ask').textContent,'FOLLOW TO PLAY!'],followers=new Set();let nt=0,asked=-9,live=false;
const note=s=>{$('ask').textContent=s;$('ask').className='note';clearTimeout(nt);nt=setTimeout(()=>{nt=0;headline()},3200)};
// the big line above the goal alternates, a notice from the chat goes first
let turn=0;const headline=()=>{if(nt)return;$('ask').textContent=ASKS[turn%2];$('ask').className=turn%2?'sub':''};setInterval(()=>{turn++;headline()},5000);
const heard=(n,t,r)=>{$('last').textContent='Dernier commentaire : '+n+' « '+(Filter(t)?'…':[...t].slice(0,30).join(''))+' » → '+r};
function onEvent(e){
  const name=Filter(e.name)?'Player':[...e.name.replace(/\s+/g,' ').trim()].slice(0,14).join('')||'Player',k='@'+e.id;if(e.follower)followers.add(e.id);
  const mine=S.queue.find((q,i)=>i>=busy()&&q.uid===e.id);
  if(e.type==='follow'){followers.add(e.id);note('Welcome '+name+'! Comment 1–6')}
  else if(e.type==='gift'){S.credit[k]=(S.credit[k]||0)+e.count;if(mine&&!mine.rose){S.queue.splice(S.queue.indexOf(mine),1);useRose(mine);put(mine);note('🌹 '+name+' shoots first!')}else note('🌹 '+name+', comment 1–6 to shoot first!')}
  else{const m=e.text.match(/(?:^|[^0-9])([1-6])\1*(?![0-9])/);if(!m)return heard(name,e.text,'pas un chiffre de 1 à 6');
    if(mine){mine.corner=+m[1];mine.at=++talk;heard(name,e.text,'son coin est changé')}
    else if(!S.credit[k]&&S.only&&!followers.has(e.id)){heard(name,e.text,'pas abonné, donc pas de tir');if(clock-asked>5){asked=clock;note(name+', follow to play!')}return}
    else{const p={name,corner:+m[1],uid:e.id,rose:false,at:++talk};if(S.credit[k])useRose(p);put(p);sortLine();heard(name,e.text,S.queue.includes(p)?'tir ajouté':'file pleine, les autres passent avant')}}
  sortLine();save();bar();
}
function useRose(p){const k='@'+p.uid;p.rose=true;if(--S.credit[k]<=0)delete S.credit[k]}
$('mus').onclick=()=>{S.tune=!S.tune;save();snd()};$('open').onclick=()=>$('set').showModal();$('close').onclick=()=>$('set').close();$('fol').onclick=()=>{S.only=!S.only;save();snd()};
// Test: viewers named "Test", sent through the same code as the real chat. The real match comes back afterwards
let kept=null;const reset=()=>{shot=null;hold=.5;$('tag').textContent='';$('big').className='';dress();discs.forEach((m,i)=>{m.material.map=faces[i][0]});hud();bar()};
function endDemo(){if(!demo)return;clearInterval(demo);demo=0;const{sound,only,tune}=S;S=Object.assign(JSON.parse(kept),{sound,only,tune});$('demo').textContent='Tester avec un faux chat';reset();note('Test over')}
$('demo').onclick=()=>{if(demo)return endDemo();if(live)return;kept=JSON.stringify(S);let s=0;
  const ev=(t,n,x,f=true)=>{const o=read(t,{user:{uniqueId:'demo:'+n,nickname:'Test '+n},userIdentity:{isFollowerOfAnchor:f},...x});if(o)onEvent(o)},chat=(n,c,f)=>ev('WebcastChatMessage',n,{comment:String(c)},f),any=()=>1+Math.floor(Math.random()*6);
  const plan={1:()=>chat('Leo',3),2:()=>chat('Mia',5),3:()=>chat('Sam',1),4:()=>chat('Zoe',6),5:()=>ev('WebcastGiftMessage','Zoe',{repeatCount:1,repeatEnd:1,giftDetails:{giftType:1}}),9:()=>chat('Max',2,false),13:()=>ev('WebcastSocialMessage','Max',{action:1},false),15:()=>chat('Max',2,false)};
  demo=setInterval(()=>{s++;if(s>45)return endDemo();plan[s]?plan[s]():s>15&&s<38&&s%4===0&&chat('Leo',any())},1000);Object.assign(S,{chat:0,keeper:0,players:{},queue:[],credit:{}});$('demo').textContent='Arrêter le test';$('set').close();reset()};
for(const t of['pointerdown','touchend','click'])addEventListener(t,wake,{passive:true});
// the bar stays above the iPhone keyboard, the match does not move
const vv=window.visualViewport;if(vv){const f=()=>{const k=Math.max(0,innerHeight-vv.height-vv.offsetTop);$('bar').style.transform=k>60?`translateY(${-k}px)`:'';$('bar').style.paddingBottom=k>60?'8px':'';if(scrollY)scrollTo(0,0)};vv.addEventListener('resize',f);vv.addEventListener('scroll',f)}
let lock=null;const awake=async()=>{try{if(!lock||lock.released)lock=await navigator.wakeLock?.request('screen')}catch{}};addEventListener('pointerdown',awake,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden){awake();last=performance.now()}});

setup({uid:$('uid'),key:$('key'),button:$('conn'),state:$('state')},onEvent,v=>{live=v;if(v)endDemo();$('open').className=v?'on':''});
hud();bar();snd();
Promise.all(['40px Lilita','40px Nunito'].map(f=>document.fonts.load(f))).catch(()=>{}).then(()=>{paintDiscs();dress();requestAnimationFrame(n=>{last=n;frame(n)})});
