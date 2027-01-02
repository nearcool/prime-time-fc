// Le Velours in 3D (club/?3d). Only the picture: the game itself lives in club/index.html and gives its state through `api`.
// To rebuild scene3d.js: npm i three esbuild, then
// npx esbuild club/src/scene.js --bundle --minify --target=safari16 --outfile=club/scene3d.js
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

window.Velours3D=api=>{
const {g,text,bubbleAt,heart,rose,box,short,T,show1}=api,TAU=Math.PI*2,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=x=>(x=cl(x),x*x*(3-2*x)),mix=(a,b,q)=>a+(b-a)*q;
const gl=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,powerPreference:'high-performance'}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,9/16,4,60);
gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFShadowMap;scene.background=new THREE.Color('#1c0f45');
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.65,...o}),flat=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
const mesh=(geo,m,p,x=0,y=0,z=0,cast=false)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;p.add(o);return o},B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
scene.add(new THREE.HemisphereLight('#f4ecff','#6a5aa8',2));
const sun=new THREE.DirectionalLight('#fff1dd',2.1);sun.position.set(-5,11,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:8,bottom:-7,near:1,far:32});sun.shadow.normalBias=.03;scene.add(sun,sun.target);

/* ---------- the club: dance floor at y 0, street at y -ST ---------- */
const ST=1.5,FD=5.4,FW=7.1,FX=-1.25,CX=1.1,club=new THREE.Group();scene.add(club);
// four big colored squares over a dark pit: two of them fall at each round
const HUES=['#a45cff','#ffd52e','#3d9bff','#45d66b'],TW=2.3,TD=2.42,tx=i=>.0+i%2*2.38-.06,tz=i=>-1.66-Math.floor(i/2)*2.5;
const pads=HUES.map((c,i)=>{const p=new THREE.Group();p.position.set(tx(i),0,tz(i));club.add(p);const m=mat(c,{roughness:.5,emissive:c,emissiveIntensity:.1}),b=mesh(B(TW,.16,TD),m,p,0,-.08,0);b.receiveShadow=true;
  const r=mesh(B(TW-.3,.02,TD-.3),mat(new THREE.Color(c).lerp(new THREE.Color('#fff'),.22),{roughness:.5}),p);r.receiveShadow=true;
  const w=mesh(new THREE.PlaneGeometry(1.9,.62),new THREE.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false}),p,0,.02,.72);w.rotation.x=-Math.PI/2;return{p,m,w}});
mesh(B(4.85,.04,FD),flat('#0d0524'),club,CX+.02,-ST+.02,-FD/2);mesh(B(4.85,ST,.05),flat('#2b1258'),club,CX+.02,-ST/2-.1,-FD);for(const s of[-1,1])mesh(B(.05,ST,FD),flat('#1e0b43'),club,CX+.02+s*2.42,-ST/2-.1,-FD/2);
const rim=mat('#c89b2c',{metalness:.2});mesh(B(4.9,.2,.44),mat('#3a1d6b'),club,CX+.02,-.1,-.19).receiveShadow=true;mesh(B(4.9,.2,.1),rim,club,CX+.02,-.095,.06);mesh(B(.08,.14,FD-.4),rim,club,tx(0)+1.19,-.08,-FD/2-.2);mesh(B(4.8,.14,.08),rim,club,CX+.02,-.08,-2.91);for(const s of[-1,1])mesh(B(.08,.2,FD),rim,club,CX+.02+s*2.43,-.09,-FD/2);
mesh(B(4.9,ST-.2,.1),mat('#8f1a2a'),club,CX+.02,-.2-(ST-.2)/2,.05);
const sign=mesh(new THREE.PlaneGeometry(4.3,.68),new THREE.MeshBasicMaterial({transparent:true}),club,CX,3.05,-FD-1.55);
const street=mesh(new THREE.PlaneGeometry(FW+.12,14),mat('#7d7bb0',{roughness:1}),club,0,-ST,7);street.rotation.x=-Math.PI/2;street.receiveShadow=true;
// room
mesh(B(30,.1,7),flat('#150a35'),club,0,-.2,-FD-3);mesh(B(30,14,.2),flat('#21124f'),club,0,5,-FD-2.6);
for(const s of[-1,1]){const w=mesh(B(.2,14,14),flat('#291760'),club,s*4.25,5,-5);w.rotation.y=s*.06}
for(let i=0;i<7;i++)mesh(B(.9,14,.1),flat(i%2?'#2a1863':'#1d0f48'),club,(i-3)*1.25,5,-FD-2.45);
mesh(B(4.9,.5,2),mat('#120a26'),club,CX,.1,-FD-1.1);
const cones=[];for(const s of[-1,1]){mesh(B(1,2.1,.8),mat('#140c2b'),club,CX+s*1.95,1.4,-FD-1.2,true);for(const[y,r]of[[1.95,.2],[1.1,.3]]){const c=mesh(new THREE.CircleGeometry(r,28),flat('#a99fe0'),club,CX+s*1.95,y,-FD-.78);cones.push(c)}}
mesh(B(2.4,1,.7),mat('#170d33'),club,CX,.8,-FD-.6,true);mesh(B(2.5,.1,.85),mat('#8df2d4',{emissive:'#2f8f78'}),club,CX,1.34,-FD-.55);mesh(B(2.5,.16,.05),flat('#8df2d4'),club,CX,1.25,-FD-.12);
const decks=[-1,1].map(s=>{const d=mesh(new THREE.CylinderGeometry(.24,.24,.05,26),mat('#d9a02f'),club,CX+s*.66,1.42,-FD-.5);mesh(B(.05,.06,.36),mat('#5a3c10'),d);return d});
const orb=new THREE.Group();orb.position.set(-2.2,2.9,-4.6);club.add(orb);mesh(new THREE.IcosahedronGeometry(.42,3),mat('#e9f3ff',{flatShading:true,roughness:.2,metalness:.25,emissive:'#56638a'}),orb);mesh(new THREE.CylinderGeometry(.015,.015,8,6),flat('#caa15a'),club,-2.2,7.25,-4.6);
const beams=['#ff8fd0','#55e6e0','#ffd9a0','#9a8cff','#ff7a8a'].map((c,i)=>{const p=new THREE.Group();p.position.set((i-2)*1.7,7,-4.6);club.add(p);const m=mesh(new THREE.ConeGeometry(.85,9,26,1,true),flat(c,{transparent:true,opacity:.15,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),p,0,-4.5,0);m.renderOrder=3;return p});
// door, carpet, rope
const SZ=1.45,DX=2.32,mint=mat('#8df2d4',{emissive:'#3f9f88'});for(const s of[-1,1])mesh(B(.12,2.3,.12),mint,club,DX+s*.78,-ST+1.15,SZ+.15);mesh(B(1.68,.12,.12),mint,club,DX,-ST+2.3,SZ+.15);
const red=mat('#c22a48',{roughness:1}),carpet=mesh(new THREE.PlaneGeometry(1.2,2.6),red,club,DX,-ST+.012,SZ+1.35);carpet.rotation.x=-Math.PI/2;carpet.receiveShadow=true;
const STEPS=5;for(let i=0;i<STEPS;i++){const y=ST*(i+1)/(STEPS+1),d=SZ/STEPS,z=SZ-d*(i+.5);mesh(B(1.5,y,d),mat('#3a1d6b'),club,DX,-ST+y/2,z);mesh(B(1.14,.03,d+.02),red,club,DX,-ST+y+.015,z).receiveShadow=true;mesh(B(1.14,ST/(STEPS+1),.02),mat('#9c1d38',{roughness:1}),club,DX,-ST+y-ST/(STEPS+1)/2,z+d/2+.011)}
mesh(B(1.14,.02,.46),red,club,DX,.012,-.17);
const gold=mat('#d9a93a',{metalness:.3,roughness:.4}),RX=[DX-.88,DX+.88];for(const x of RX){mesh(new THREE.CylinderGeometry(.045,.06,.78,12),gold,club,x,-ST+.39,SZ+.65,true);mesh(new THREE.SphereGeometry(.1,16,12),gold,club,x,-ST+.83,SZ+.65,true);mesh(new THREE.CylinderGeometry(.16,.18,.05,18),gold,club,x,-ST+.03,SZ+.65,true)}
const rope=new THREE.Group();rope.position.set(RX[0],-ST+.74,SZ+.65);club.add(rope);mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(),new THREE.Vector3(.88,-.24,0),new THREE.Vector3(1.76,0,0)),20,.05,8),mat('#d3203a'),rope,0,0,0,true);
// VIP island: its own pink platform, joined to the floor by a small carpet bridge
const VY=.2,VX=-2.72,VZ=-2.75,BZ=-2.91;{const v=new THREE.Group();v.position.set(VX,0,VZ);club.add(v);const w=1.78,d=4.1;mesh(B(w,VY+ST,d),mat('#7a1f5c',{roughness:.6}),v,0,(VY-ST)/2,0).receiveShadow=true;mesh(B(w-.14,.02,d-.14),mat('#b8327f',{roughness:.9}),v,0,VY+.01,0).receiveShadow=true;
  mesh(B(w+.06,.08,.07),gold,v,0,VY,d/2);mesh(B(.07,.08,d),gold,v,-w/2,VY,0);for(const[z,l]of[[-1.27,1.55],[1.09,1.9]])mesh(B(.07,.08,l),gold,v,w/2,VY,z);
  const so=mat('#ff5c9d',{roughness:.55});mesh(B(1.6,.3,.4),so,v,0,VY+.16,-d/2+.22,true);mesh(B(1.6,.62,.16),so,v,0,VY+.42,-d/2+.06,true);for(const s of[-1,1])mesh(B(.16,.46,.44),so,v,s*.8,VY+.24,-d/2+.24,true);
  for(const[a,b]of[[d/2-.05,.22],[-.52,-d/2+.1]]){for(const z of[a,b]){mesh(new THREE.CylinderGeometry(.035,.045,.55,12),gold,v,w/2,VY+.27,z,true);mesh(new THREE.SphereGeometry(.07,14,10),gold,v,w/2,VY+.58,z,true)}mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(w/2,VY+.5,a),new THREE.Vector3(w/2,VY+.22,(a+b)/2),new THREE.Vector3(w/2,VY+.5,b)),16,.035,8),mat('#d3203a'),v,0,0,0,true)}
  const b=new THREE.Group();b.position.set(-1.56,.1,BZ);b.rotation.z=-.3;club.add(b);mesh(B(.74,.08,.62),mat('#3a1d6b'),b,0,-.04,0);mesh(B(.74,.02,.46),red,b,0,.01,0).receiveShadow=true;for(const s of[-1,1])mesh(B(.74,.1,.05),gold,b,0,-.02,s*.31)}
// gifts: spotlight, broom, boot
const spot=mesh(new THREE.ConeGeometry(.75,8,26,1,true),flat('#ffe9a8',{transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),club,0,4,0);spot.visible=false;spot.renderOrder=3;
const broom=new THREE.Group();broom.visible=false;club.add(broom);mesh(new THREE.CylinderGeometry(.06,.06,3,10),mat('#b97d2c'),broom,0,2.1,0,true);mesh(B(.35,.2,1.9),mat('#c4204a'),broom,0,.66,0,true);mesh(B(.3,.6,1.8),mat('#ffcf5c',{roughness:1}),broom,0,.3,0,true);
const boot=new THREE.Group();boot.visible=false;club.add(boot);mesh(B(.34,.9,.4),mat('#17131a'),boot,-.15,.5,0,true);mesh(new THREE.CapsuleGeometry(.2,.5,6,14),mat('#17131a'),boot,.1,.1,0,true).rotation.z=Math.PI/2;mesh(B(.9,.08,.42),mat('#e9ae4f'),boot,.08,-.11,0);

/* ---------- Allô doudou: a pink stage, far from the club ---------- */
const LX=60,stage=new THREE.Group();stage.position.x=LX;stage.visible=false;scene.add(stage);
mesh(new THREE.PlaneGeometry(40,30),flat('#c2346a'),stage,0,6,-4);for(let i=0;i<13;i++)mesh(B(.5,30,.1),flat('#d2447b'),stage,(i-6)*1.1,6,-3.9);
{const f=mesh(new THREE.PlaneGeometry(40,24),mat('#9c2450',{roughness:.5}),stage,0,0,4);f.rotation.x=-Math.PI/2;f.receiveShadow=true;const d=mesh(new THREE.CylinderGeometry(3,3.1,.2,48),mat('#ffb3cd',{emissive:'#7a2548'}),stage,0,.05,0);d.receiveShadow=true;const r=mesh(new THREE.TorusGeometry(3.05,.06,8,60),flat('#ffe08a'),stage,0,.15,0);r.rotation.x=Math.PI/2}
for(const s of[-1,1])for(let i=0;i<4;i++)mesh(new THREE.CylinderGeometry(.32,.38,16,14),mat(i%2?'#8a1638':'#a01c44'),stage,s*(3.15+i*.5),7,-1.5+i*.5);
const lb=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*2.6,9,-1);stage.add(p);mesh(new THREE.ConeGeometry(1.3,11,26,1,true),flat('#ffd9e6',{transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),p,0,-5,0);return p});

/* ---------- people: big round head, small body. Feet at 0, facing +z. Six meshes each ---------- */
const skinMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,side:THREE.DoubleSide}),sph=(r,a=24,b=16)=>new THREE.SphereGeometry(r,a,b),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,5,14),HY=.64;
function piece(geo,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,rz=0,ry=0){let q=geo.index?geo.toNonIndexed():geo;q=q.clone();q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));const k=new THREE.Color(c),n=q.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);q.setAttribute('color',new THREE.BufferAttribute(a,3));q.deleteAttribute('uv');return q}
const join=L=>mergeGeometries(L);
const mouthGeo=new THREE.SphereGeometry(.07,14,10),mouthMat=flat('#6b2a2a'),crownGeo=new THREE.CylinderGeometry(.42,.36,.3,10,1,true),crownMat=mat('#ffcf33',{side:THREE.DoubleSide,metalness:.3,roughness:.35});
function person(p){
  const P=new THREE.Group(),geos=[],add=(L,to)=>{const q=join(L);geos.push(q);const m=new THREE.Mesh(q,skinMat);m.castShadow=true;to.add(m);return m},boss=p.boss,eye='#15121c';
  const hip=new THREE.Group();hip.position.y=HY;P.add(hip);const up=new THREE.Group();hip.add(up);
  const body=[piece(sph(.42),p.top,0,.3,0,boss?1.12:1,1.16,.86),piece(sph(.4),p.leg,0,-.02,0,1,.6,.82)];
  if(boss)body.push(piece(B(.34,.44,.06),'#f6f2ff',0,.42,.335,1,1,1,-.12),piece(B(.11,.42,.06),'#d3203a',0,.39,.37,1,1,1,-.12));
  else if(p.style===1)body.push(piece(B(.12,.6,.06),'#fff3dc',0,.34,.345));else if(p.style===2)for(const y of[.16,.34,.52])body.push(piece(new THREE.TorusGeometry(y>.5?.375:.42,.035,6,28),'#fff3dc',0,y,0,1,.86,1,Math.PI/2));
  add(body,up);
  const head=new THREE.Group();head.position.y=1.27;up.add(head);const H=[piece(sph(.64,32,22),p.skin,0,0,0,1,.95,1)];
  for(const s of[-1,1])H.push(piece(sph(.11,12,8),p.skin,s*.64,-.07,0));
  const dome=new THREE.SphereGeometry(.69,32,18,0,TAU,0,boss?1.42:1.6);H.push(piece(dome,p.hair,0,.03,-.02,1,.97,1,boss?-.16:-.34));
  if(boss){H.push(piece(B(.9,.24,.14),'#0a080e',0,-.06,.58),piece(B(.14,.1,.5),'#0a080e',-.58,-.04,.36),piece(B(.14,.1,.5),'#0a080e',.58,-.04,.36),piece(B(.22,.05,.02),'#5a5668',-.24,0,.655),piece(B(.22,.05,.02),'#5a5668',.24,0,.655))}
  else for(const s of[-1,1])H.push(piece(sph(.085,14,10),eye,s*.225,-.1,.575,.85,1.25,.4),piece(sph(.022,8,6),'#fff',s*.225+.025,-.055,.612),piece(sph(.085,12,8),'#f08f8f',s*.38,-.25,.49,1,.6,.25,0,0,s*.66));
  if(p.style===0)H.push(piece(sph(.25),p.hair,0,.78,-.04));
  if(p.style===3)H.push(piece(sph(.5),p.hair,0,-.34,-.24,1.16,.95,.84));
  add(H,head);
  const mouth=new THREE.Mesh(mouthGeo,mouthMat);mouth.position.set(0,-.3,.545);mouth.scale.set(1.1,.45,.4);head.add(mouth);
  const crown=mesh(crownGeo,crownMat,head,0,.72,0);crown.visible=false;
  const L=[],A=[];for(const s of[-1,1]){const leg=new THREE.Group();leg.position.set(s*.2,.02,0);hip.add(leg);add([piece(cap(.145,.34),p.leg,0,-.26,0),piece(sph(.165),boss?'#f4f4f4':'#f5e9d2',0,-.54,.06,1,.72,1.35)],leg);L.push(leg);
    const arm=new THREE.Group();arm.position.set(s*(boss?.38:.33),.56,0);up.add(arm);add([piece(cap(.135,.2),p.top,0,-.14,0),piece(sph(.13),p.skin,0,-.4,0)],arm);A.push(arm)}
  return{P,hip,up,head,L,A,mouth,crown,geos};
}
const BOUNCER={boss:true,skin:'#d9a684',hair:'#17110f',top:'#1a1c33',leg:'#1a1c33',style:-1},bouncer=person(BOUNCER),dj=person({skin:'#8a5232',hair:'#e0592a',top:'#f6f2ff',leg:'#22304a',style:-1}),partner=person(BOUNCER);
club.add(bouncer.P,dj.P);stage.add(partner.P);dj.P.position.set(CX,.35,-FD-1.05);dj.P.scale.setScalar(.72);
const pool=new Map();let frame=0;
function get(p,parent=club){let c=pool.get(p);if(!c){c=person(p);pool.set(p,c)}if(c.P.parent!==parent)parent.add(c.P);c.seen=frame;c.crown.visible=!!p.vip;return c}
function sweep(){for(const[p,c]of pool)if(c.seen!==frame){c.P.removeFromParent();c.geos.forEach(q=>q.dispose());pool.delete(p)}}
function rest(c){c.P.rotation.set(0,0,0);c.hip.position.y=HY;c.up.rotation.set(0,0,0);c.head.rotation.set(0,0,0);c.L.forEach(l=>l.rotation.set(0,0,0));c.A.forEach((a,i)=>{a.rotation.set(0,0,(i?1:-1)*.42);a.scale.y=1});c.mouth.scale.y=.45}
const arms=(c,l,r,x=0)=>{c.A[0].rotation.set(x,0,-l);c.A[1].rotation.set(x,0,r);c.A[0].scale.y=1+.35*cl((l-1.5)/1.2);c.A[1].scale.y=1+.35*cl((r-1.5)/1.2)};
const walk=(c,k)=>{const s=Math.sin(k);c.L[0].rotation.x=s*.8;c.L[1].rotation.x=-s*.8;c.A[0].rotation.x=-s*.7;c.A[1].rotation.x=s*.7;c.P.position.y+=Math.abs(Math.cos(k))*.08};
/* places 0 to 5 are the VIP island, the others stand on their colored square */
const slot=i=>[VX-.4+i%2*.82,VZ+1.5-Math.floor(i/2)*1.18,VY],SPOT=[[-.66,.5],[.66,.5],[0,-.15],[-.66,-.8],[.66,-.8],[0,.85],[0,-.95],[-.78,-.15],[.78,-.15],[-.35,.2],[.35,.2],[.35,-.5]];
const place=p=>{if(p.slot<6)return slot(p.slot);const[a,b]=SPOT[(p.spot||0)%12],t=p.tile||0;return[tx(t)+a,tz(t)+b,0]};
const poufs=[...Array(6).keys()].map(i=>{const[x,z,y]=slot(i);const m=mesh(new THREE.CylinderGeometry(.27,.3,.2,24),mat('#ff6fa5',{roughness:.6}),club,x,y+.1,z,true);m.visible=false;return m});
/* new people start at the top of the stairs. Between the island and the floor, everybody uses the bridge */
function stroll(c,X,Z,now,hold){const dt=cl(now-(c.now??now),0,.1);c.now=now;if(c.x===undefined){c.x=DX;c.z=-.15}if(still){c.x=X;c.z=Z}let x=X,z=Z;const L=-1.95,Q=-1.15,vip=X<-1.56;
  if(vip!==c.x<-1.56||c.x>L-.02&&c.x<Q){if(c.x>L-.02&&c.x<Q+.02&&Math.abs(c.z-BZ)<.06){x=vip?L-.05:Q+.05;z=BZ}else{x=c.x<-1.56?L:Q;z=BZ}}
  if(hold)return 0;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<.03){c.x=x;c.z=z;return x!==X||z!==Z?1:0}const e=Math.min(d,dt*2.5);c.x+=dx/d*e;c.z+=dz/d*e;c.go=Math.atan2(dx,dz);return 1}
const high=x=>mix(VY,0,cl((x+1.9)/.7));
function moves(c,m,b,bt,i){const u=Math.abs(b),f=Math.floor(bt/Math.PI)%2?1:-1;c.P.position.y+=u*.2;c.mouth.scale.y=.95;
  if(m===0){arms(c,2.6+b*.3,2.6-b*.3);c.P.rotation.z=b*.16}
  else if(m===1){const k=(bt/Math.PI/4)%1;c.P.rotation.y=k<.5?ease(k*2)*TAU:b*.3;arms(c,1.75,1.75)}
  else if(m===2){c.P.position.x+=b*.2;c.P.rotation.z=-b*.12;arms(c,1.6+b*1.1,1.6-b*1.1)}
  else{f>0?arms(c,.5,2.75):arms(c,2.75,.5);c.up.rotation.z=f*.14*u;c.P.rotation.y=f*.35}
  c.L[0].rotation.x=b*.7;c.L[1].rotation.x=-b*.7;c.head.rotation.z=b*.16}

/* ---------- signs ---------- */
let signed='';const fonts=Promise.all(['40px Lilita','900 20px Nunito'].map(f=>document.fonts.load(f))).catch(()=>{}).then(()=>{signed=''});
function paintSign(s){if(s===signed)return;signed=s;const c=document.createElement('canvas');c.width=1024;c.height=163;const k=c.getContext('2d');k.font='150px Lilita,sans-serif';const m=k.measureText(s).width;if(m>1000)k.font=150*1000/m+'px Lilita,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillStyle='#fff';k.shadowColor='#ffb3d9';k.shadowBlur=14;k.fillText(s,512,90);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;sign.material.map?.dispose();sign.material.map=t;sign.material.needsUpdate=true}

/* ---------- frame ---------- */
let VW=0,VH=0,ratio=0,W=0,H=0;const LIGHT=[2,1.5,1.1,.8];let level=0,slow=0,seen=0,lastN=0;
const V=new THREE.Vector3(),at=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*W,(1-V.y)/2*H]};
function size(s){W=s.W;H=s.H;const r=gl.domElement.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height),k=Math.min(devicePixelRatio||1,LIGHT[level]);if(w!==VW||h!==VH||k!==ratio){VW=w;VH=h;ratio=k;gl.setPixelRatio(k);gl.setSize(w,h,false);cam.aspect=w/h}}
function lighter(){const n=performance.now(),ms=n-lastN;lastN=n;if(ms>250||document.hidden)return;seen++;if(ms>27)slow++;if(seen<60)return;if(slow>32&&level<3)level++;seen=slow=0}
let ctaNow='',named='';fonts.then(()=>{named=''});
function label(){const s=T().cols.join();if(s===named)return;named=s;T().cols.forEach((n,i)=>{const c=document.createElement('canvas');c.width=384;c.height=125;const k=c.getContext('2d');k.font='92px Lilita,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillStyle='#1a1030';k.fillText(n.toUpperCase(),192,68,370);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=pads[i].w.material;m.map?.dispose();m.map=t;m.needsUpdate=true})}
function draw(){
  const s=api.state(),{clock,phase,t,verdict,cur,line,inside,love,boss}=s,c0=still?0:clock;size(s);frame++;if(!W)return;
  const S=s.shows[0],k=S?.k||0,inLove=S?.a==='love'&&S.k!==undefined,bt=c0*s.bpm/60*Math.PI,v=S?.d?Math.min(ease(k/.4),ease((S.d-k)/.4)):0;
  const title=(s.club?T().chez(short(s.club.name,16)):'Le Velours').toUpperCase();paintSign(title);
  const h1=document.querySelector('h1');if(h1.textContent!==title)h1.textContent=title;const n=inside.length+'/'+s.FULL,ce=document.getElementById('count');if(ce.textContent!==n)ce.textContent=n;
  const say=T().p3[clock%16<11?0:s.fol?1:2],ct=document.getElementById('cta');if(ctaNow!==say||!ct.firstChild)ct.innerHTML=ctaNow=say; // fixed texts from TXT, never chat
  const fit=Math.atan(3.72/17)*2;cam.fov=2*Math.atan(Math.tan(fit/2)/cam.aspect)*180/Math.PI;
  club.visible=!inLove;stage.visible=inLove;g.clearRect(0,0,W,H);
  if(inLove){loveShow(S,k,v,c0);sweep();gl.render(scene,cam);lighter();return confetti(s)}
  sun.position.set(-5,11,8);sun.target.position.set(0,0,0);cam.position.set(0,9.6,14.7);cam.lookAt(0,1.1,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();{const[,y]=at(CX,3.45,-FD-1.55);cam.projectionMatrix.elements[9]-=(y-H*.075)/H*2;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}cam.updateMatrixWorld();

  // lights and floor follow the music
  const R=s.round,rk=R.k;label();
  pads.forEach(({p,m},i)=>{const f=rk!==undefined&&R.fall.includes(i);let y=0,e=.08+.16*Math.abs(Math.sin(bt/2+i*1.6));
    if(rk<2)e=rk<1.5?(Math.floor(rk*9)%2===(i===1||i===2?1:0)?.9:0):f?(Math.floor(rk*16)%2?1:.1):.05;else if(f)y=rk<5?-6*(rk-2)**2:-1.1*(1-ease((rk-5)/.7));else if(rk>=2)e=.35;else if(R.t<5)e=.1+.6*(1-R.t%1);
    m.emissiveIntensity=e;p.visible=y>-1.2;p.position.y=y+(f&&rk<2&&rk>1.5&&!still?Math.sin(rk*70)*.025:0)});
  orb.rotation.y=c0*.8;beams.forEach((b,i)=>{b.rotation.z=Math.sin(c0*.7+i*1.9)*.42;b.rotation.x=-.25+Math.sin(c0*.5+i)*.16});cones.forEach(c=>c.scale.setScalar(1+.08*Math.abs(Math.sin(bt))));decks.forEach((d,i)=>d.rotation.y=c0*(i?2.4:2));
  rest(dj);arms(dj,.5,2.1+Math.sin(bt)*.4);dj.head.rotation.z=Math.sin(bt)*.12;dj.P.position.y=.35+Math.abs(Math.sin(bt))*.05;

  // dance floor
  const tags=[];spot.visible=false;poufs.forEach(m=>m.visible=false);
  for(const p of inside){const c=get(p),[sx,sz]=place(p),go=stroll(c,sx,sz,clock,rk>=2&&rk<5.7),x=c.x,z=c.z,y0=high(x),b=Math.sin(bt+p.beat*.2),star=S?.a==='enter'&&S.p===p,q=.56*(1+(p.pop||0)*.3)*(star?1+.25*v:1),out=cl((s.stayOf(p)-(p.age||0))/.6,.01,1);rest(c);c.P.scale.setScalar(q*out);c.P.position.set(x,y0+Math.abs(b)*.14*(star?2:1)+(1-out)*.5,z);c.P.rotation.y=b*.22+(1-out)*9;c.P.rotation.z=b*.05;const on=p.dance&&p.dance.t>clock&&!go&&out>=1;
    if(star){arms(c,2.7,2.7);c.L[0].rotation.x=b*.25;c.L[1].rotation.x=-b*.25}
    else if(go){c.P.position.y=y0;c.P.rotation.set(0,c.go,0);walk(c,clock*11)}
    else if(p.sit&&p.slot<6){poufs[p.slot].visible=true;c.P.position.y=y0;c.P.rotation.set(0,Math.sin(c0*.6+p.beat)*.25,0);c.hip.position.y=.6;c.L.forEach((l,i)=>l.rotation.set(-1.35+Math.sin(c0*3+i*2+p.beat)*.12,0,(i?1:-1)*.12));arms(c,.55,p.slot%2?.55:.6+Math.max(0,Math.sin(c0*.8+p.beat))*1.7);c.up.rotation.z=b*.05;c.mouth.scale.y=.8}
    else if(on)moves(c,p.dance.m,b,bt+p.beat*.2)
    else{c.P.position.y=y0+Math.abs(b)*.06+(1-out)*.5;arms(c,.75+b*.25,.75-b*.25,-.35);c.L[0].rotation.x=b*.16;c.L[1].rotation.x=-b*.16}
    if(star){spot.visible=true;spot.position.set(x,3.9,z);spot.material.opacity=.42*v}tags.push([p,x,z,on])}
  if(rk>=2&&R.out)for(const p of R.out){const c=get(p),f=rk-2.05,q=Math.max(0,f);rest(c);if(c.x===undefined)[c.x,c.z]=place(p);arms(c,2.7,2.7);c.mouth.scale.y=1.6;c.L[0].rotation.x=Math.sin(rk*22)*.7;c.L[1].rotation.x=-Math.sin(rk*22)*.7;c.P.visible=q<.75;c.P.scale.setScalar(.56*cl(1.15-q));c.P.position.set(c.x,-3.2*q*q,c.z);c.P.rotation.y=still?0:q*7}
  // gifts played in 3D
  boot.visible=broom.visible=false;
  if(S?.a==='kick'&&S.p&&S.k!==undefined){const c=get(S.p),[x,z]=place(S.p),q=cl((k-.5)/1.6),dir=x<0?1:-1;rest(c);arms(c,2.6,2.6);c.P.scale.setScalar(.56*(1+q*.5));c.P.visible=q<1;c.P.position.set(x+dir*q*6.5,Math.sin(q*Math.PI*.8)*3.4,z+q*1.5);c.P.rotation.z=still?0:-dir*q*13;if(k<1.1){boot.visible=true;boot.scale.set(dir*1.5,1.5,1.5);boot.position.set(x-dir*(.75+(1-cl(k/.5))*3),.45,z+.1)}}
  if(S?.a==='clear'&&S.out){const q=cl((k-.6)/3.6),bx=-5.2+q*11.5;broom.visible=q<1;broom.position.set(bx,0,-2.4);broom.scale.set(1.25,1.25,2);broom.rotation.z=.25+(still?0:Math.sin(k*9)*.14);
    for(const p of S.out){const c=get(p),[x0,z]=place(p),on=bx>x0-.5,x=on?bx+.55+p.slot%4*.14:x0;rest(c);arms(c,2.5,2.5,0);c.P.scale.setScalar(.56);c.P.visible=x<5;c.P.position.set(x,0,z);if(on){walk(c,k*18);c.P.rotation.z=-.3}}}

  // a new follower: the whole line and the bouncer dance, the follower in front
  const fan=S?.a==='fan'&&S.k!==undefined,fs=still?0:Math.sin(k*Math.PI*1.75),groove=(c,i,o=1)=>{const turn=Math.floor(k/3.5)%2;c.P.position.y+=Math.abs(fs)*.17;c.P.rotation.z=-fs*.09*o;c.P.rotation.y+=fs*.25;turn?arms(c,2.5+fs*.25*o,2.5-fs*.25*o):arms(c,1.7+fs*.85*o,1.7-fs*.85*o);c.L[0].rotation.x=fs*.4;c.L[1].rotation.x=-fs*.4;c.head.rotation.z=fs*.12;c.mouth.scale.y=.9};
  if(fan){const c=get(S.p);rest(c);c.P.scale.setScalar(.72*Math.max(.01,v));c.P.position.set(-.1,-ST,SZ+2.35);groove(c,0)}
  // street
  const q=cl(1-t/(phase==='arrive'?.7:2.7)),BX=.7,GX=-.9,GZ=SZ+1.05,BY=SZ+.85,yes=phase==='verdict'&&verdict,no=phase==='verdict'&&!verdict;
  rest(bouncer);bouncer.P.position.set(BX,-ST,BY);bouncer.hip.position.y=HY+Math.sin(c0*1.8)*.012;bouncer.P.rotation.y=-.18;bouncer.crown.visible=!!boss;
  if(yes){arms(bouncer,.5,1.75);bouncer.P.rotation.y=.25;bouncer.mouth.scale.y=.8}else if(no){bouncer.A[0].rotation.set(-1.5,0,-.35);bouncer.head.rotation.y=still?0:Math.sin(clock*12)*.35;bouncer.P.rotation.y=-.5}else if(cur)bouncer.P.rotation.y=-.42;
  if(fan&&!yes&&!no)groove(bouncer,1,-1);
  if(s.mouth>clock)bouncer.mouth.scale.y=.35+Math.abs(Math.sin(clock*17))*1.1;
  rope.rotation.z=mix(rope.rotation.z,yes?-1.45:0,.14);
  const wait=i=>[GX-.95-i*.8,GZ+.3+i*.5];
  line.slice(0,3).forEach((p,i)=>{const c=get(p),[x,z]=wait(i);rest(c);c.P.scale.setScalar(.72);c.P.position.set(x,-ST,z);c.P.rotation.y=.45+Math.sin(c0*1.4+p.beat)*.12;c.up.rotation.z=Math.sin(c0*2+p.beat)*.04;if(fan)groove(c,i,i%2?1:-1)});
  if(cur){const c=get(cur);rest(c);c.P.scale.setScalar(.84);let x=GX,z=GZ,y=-ST,ry=.45;c.P.visible=true;
    c.P.position.set(x,y,z);
    if(phase==='arrive'){const e=ease(q);x=mix(-4.3,GX,e);z=mix(GZ+1,GZ,e);ry=1.2;c.P.position.set(x,y,z);walk(c,clock*11)}
    else if(phase==='plead'||phase==='think'){arms(c,.45+Math.abs(Math.sin(c0*2))*.2,.45+Math.abs(Math.sin(c0*2.3))*.5);c.mouth.scale.y=.45+Math.abs(Math.sin(c0*9))*.5}
    else if(yes){if(q<.45)arms(c,2.6,2.6);else{const e=(q-.45)/.55,a=cl(e/.35),b=cl((e-.35)/.35),d=cl((e-.7)/.3);x=mix(mix(GX,-.1,a),DX,b);z=mix(mix(GZ,SZ+1.7,a),SZ+1.2,b);z=mix(z,-.15,d);y=-ST+ST*cl((SZ-z)/SZ);ry=d>0?Math.PI:b>0?1.9:.9;c.P.position.set(x,y,z);walk(c,clock*12)}}
    else if(no&&q>.45){const e=ease((q-.45)/.55);c.P.position.set(mix(GX,-4.6,e),y,mix(GZ,GZ+1.1,e));ry=-1.3;walk(c,clock*11);c.head.rotation.x=.3}
    c.P.rotation.y=ry;if(fan&&(phase==='plead'||phase==='think'))groove(c,0)}
  sweep();gl.render(scene,cam);lighter();

  /* texts above the picture */
  for(const[p,x,z,on]of tags){const[a,b]=at(x,-.02,z);text(short(p.name,9),a,b+7,13,p.vp?'#ffe03b':'#fff','#1a1030',W*.14);if(on){const k=(c0*.6+p.beat)%1,[u,w]=at(x,1.35+k*.5,z);g.save();g.globalAlpha=Math.sin(k*Math.PI);text('♪',u+(p.slot%2?1:-1)*(20+k*8),w,20,'#8df2d4','#1a1030');g.restore()}}
  {const[a,b]=at(VX,1.5,VZ-2.05);text(T().vip,a,b,21,'#ffe03b','#8a1560',W*.28);}
  {const[a,b]=at(CX,.84,-FD-.24);if(rk===undefined)text(R.t>59?'1:00':'0:'+String(Math.max(0,Math.ceil(R.t))).padStart(2,'0'),a,b,25,R.t<10?'#ff6b5e':'#8df2d4','#1a1030');
    const[u,w]=at(CX,.5,-2.9);if(rk===undefined&&R.t<5&&R.t>0){const q=R.t%1;g.save();g.translate(u,w);g.scale(1+q*.35,1+q*.35);text(String(Math.ceil(R.t)),0,0,96,'#fff','#1a1030');g.restore()}
    else if(rk<2)text(T().who,u,w,44,'#fff','#1a1030',W*.62);
    else if(rk<5.6){R.fall.forEach((i,n)=>text(T().cols[i].toUpperCase(),u+(n?1:-1)*W*.155,w-22,38,HUES[i],'#1a1030',W*.29));text(R.out.length?T().lost(R.out.length):T().safe,u,w+20,27,'#fff','#1a1030',W*.62)}}
  const head=(x,z,h)=>at(x,-ST+h,z);
  line.slice(0,3).forEach((p,i)=>{const[x,z]=wait(i),[a,b]=at(x,-ST,z);text((i+1)+' '+short(p.name,9),Math.max(42,a),b+14,15,p.pri?'#ffe03b':'#fff','#1a1030',W*.24)});if(line.length>3)text('+'+(line.length-3),26,at(0,-ST,SZ+2)[1],18,'#fff','#1a1030');
  if(boss){const[a,b]=at(BX,-ST,BY);text(short(boss.name),a,b+16,18,'#ffe03b','#1a1030',W*.3)}
  const[hx,hy]=head(GX,GZ,2.35),[bx,by]=head(BX,BY,2.5),[fx,fy]=at(GX,-ST,GZ);
  if(cur&&phase!=='arrive'&&(phase!=='verdict'||q<.45))text(short(cur.name),fx,fy+18,21,cur.vip?'#ffe03b':'#fff','#1a1030',W*.36);
  if(phase==='plead'||phase==='think'){
    const bw=W*.36,x=cl(fx-bw/2,8,W),y=fy+34;box(g,x,y,bw,20,10,'#14203f');box(g,x+3,y+3,Math.max(14,(bw-6)*s.score/100),14,7,s.score>42?'#2aa77d':s.score>26?'#f58a3a':'#d3402f');text(T().conv+' '+s.score+' %',x+bw/2,y+10.5,13,'#fff','#14203f');
    if(phase==='plead'&&!boss)box(g,x,y+23,Math.max(8,bw*cl(t/s.vote)),5,2,'#8df2d4');
    if(s.plea)bubbleAt(s.plea,hx-W*.04,hy,W*.44,'#14203f','#ffe7b0',.1);else if(phase==='plead'&&!cur?.msg)bubbleAt('…',hx,hy,W*.3,'#14203f','#ffe7b0',.1);
    bubbleAt(phase==='think'?'Hmm…':s.talk,bx+W*.17,by,W*.46,'#14203f','#fff',-.25)}
  if(phase==='wait')if(!S)bubbleAt(T().ask,bx+W*.14,by,W*.72,'#14203f','#fff',-.25);
  if(phase==='verdict'){bubbleAt(s.bubble,bx+W*.14,by,W*.5,verdict?'#0d5c43':'#9c1a1a','#fff',-.25);text((verdict?T().yes:T().no)+' !',W*.25,hy-38,74,verdict?'#8df2d4':'#ff6b5e','#1a1030',W*.44)}
  if(phase==='full'){text(T().full,W/2,H*.4,52,'#ffe03b','#1a1030');text(T().night,W/2,H*.4+44,24,'#fff','#1a1030')}
  if(S&&S.k!==undefined){
    if(S.a==='mega'){g.save();g.translate(0,H*.205);show1(S);g.restore()}
    else if(fan){const[a,b]=at(-.1,-ST,SZ+2.35);g.save();g.globalAlpha=v;text(S.txt[0],W/2,b+32,42,'#ffe03b','#1a1030',W-30);text(S.txt[1],W/2,b+68,23,'#fff','#1a1030');for(let i=0;i<8;i++){const q=(c0*.22+i*.37)%1;heart(a+Math.sin(i*2.4)*W*.3+Math.sin(c0*2+i)*8,b-q*H*.3,8+i%3*4,'#ff8fb0',(1-q)*v)}g.restore()}
    else if(S.txt){const y=H*.385;g.save();g.translate(W/2,y);g.scale(.6+v*.4,.6+v*.4);g.globalAlpha=v;text(S.txt[0],0,0,42,S.a==='kick'||S.a==='clear'?'#ff8a7a':'#ffe03b','#1a1030',W-30);text(S.txt[1],0,37,23,'#fff','#1a1030',W-30);g.restore()}}
  confetti(s);
}
function confetti(s){for(const f of s.fx){g.save();g.fillStyle=f.c;g.translate(f.x*W,f.y*H);g.rotate(f.l*6);g.fillRect(-5,-3,10,6);g.restore()}}
/* the bouncer and the giver dance side by side */
function loveShow(S,k,v,c0){
  const e=still?0:k*Math.PI*1.75,sw=Math.sin(e),st=Math.abs(sw),turn=Math.floor(k/3.5)%3,d=get(S.p,stage),b=partner;
  sun.position.set(LX-5,11,8);sun.target.position.set(LX,0,0);const cx=Math.sin(c0*.5)*.8;cam.position.set(LX+cx,6.1,14.6);cam.lookAt(LX,2.75,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  lb.forEach((p,i)=>{p.rotation.z=(i?-1:1)*.25+sw*.06});
  for(const[c,x,o]of[[d,-1.22,1],[b,1.22,-1]]){rest(c);c.P.visible=true;c.P.scale.setScalar(c===b?1.18:1.06);c.P.position.set(x+sw*.14,.16+st*.24,0);c.P.rotation.y=turn===2&&!still?(k%3.5)*3.6*o:o*.3+sw*.22;c.P.rotation.z=-sw*.07;
    const hi=2.55+sw*.25,lo=.8+sw*.35;turn===1?arms(c,1.7+sw*.8,1.7-sw*.8):turn===2?arms(c,2.5,2.5):o>0?arms(c,lo,hi):arms(c,hi,lo);c.L[0].rotation.x=sw*.4;c.L[1].rotation.x=-sw*.4;c.head.rotation.z=sw*.12;c.mouth.scale.y=.9+st*.5}
  for(let i=0;i<14;i++){const a=((still?.5:k*.13)+i*.271)%1,x=W*((i*.379+.06)%1)+Math.sin(k+i)*12,y=i%2?H*(.25+a*.75):H*(1-a*.72),A=Math.min(1,a*6,(1-a)*6)*v;g.save();g.globalAlpha=A;if(i%2)rose(x,y,11+i%3*3,still?0:k*1.2+i);else heart(x,y,10+i%4*4,'#ffc2d6',A*.9);g.restore()}
  g.save();g.globalAlpha=v;text(S.txt[0],W/2,H*.295,44,'#ffd9e6','#5c1030');text(short(S.name,18),W/2,H*.35,52,'#fff','#a01c36');if(S.label)text(S.label,W/2,H*.398,24,'#ffe08a','#5c1030');g.restore();
}
return{draw,HUES};
};
