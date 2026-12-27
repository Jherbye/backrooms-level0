// All 3D models, built from three.js geometry (r128). Edit here to restyle.
const PLAYERS={hazmat:'Hazmat',explorer:'Explorer',clerk:'Office Clerk',miner:'Miner'};
const MONSTERS={lanky:'The Lanky',grinner:'The Grinner'};
const COLORS=[0xf2c14e,0x4ec5f2,0xf26d6d,0x7ddc6f];
function mat(c,glow){return new THREE.MeshStandardMaterial({color:c,roughness:.75,emissive:glow?c:0})}
function part(p,geo,c,x,y,z,glow){const m=new THREE.Mesh(geo,mat(c,glow));m.position.set(x,y,z);p.add(m);return m}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d), ball=r=>new THREE.SphereGeometry(r,16,12),
 cyl=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,10), cone=(r,h)=>new THREE.ConeGeometry(r,h,8);
function limb(g,x,y,len,r,c,tip){const p=new THREE.Group();p.position.set(x,y,0);
 part(p,cyl(r,r*.8,len),c,0,-len/2,0);part(p,ball(r*1.3),tip,0,-len,0);g.add(p);return p}
function makeModel(type,color=COLORS[0]){
 const g=new THREE.Group();let legs,arms;
 if(type==='lanky'){const k=0x0c0a08;
  legs=[-.25,.25].map(x=>limb(g,x,1.5,1.45,.07,k,k));
  arms=[-.45,.45].map(x=>limb(g,x,2.5,1.9,.05,k,k));
  part(g,cyl(.3,.12,1.1),k,0,2,0);part(g,ball(.25),k,0,2.85,.1);
  for(let i=0;i<22;i++){const w=part(g,cyl(.015,.015,.5+Math.random()*.5),k,(Math.random()-.5)*.6,1.6+Math.random()*1.5,(Math.random()-.5)*.3);w.rotation.set(Math.random()*3,0,Math.random()*3)}
  part(g,ball(.2),0x3a0000,0,2.68,.22).scale.set(.8,1.5,.6);
  for(let i=0;i<7;i++){const x=(i-3)*.045;part(g,cone(.022,.16+Math.random()*.1),0xcfc6a8,x,2.89-x*x*3,.36).rotation.x=Math.PI;part(g,cone(.022,.14),0xcfc6a8,x,2.47+x*x*3,.36)}
  for(let i=0;i<4;i++){const r=part(g,new THREE.TorusGeometry(.27-i*.03,.025,5,12,Math.PI),0x4a4438,0,2.35-i*.17,.05);r.rotation.x=Math.PI/2}
  [-.1,.1].forEach((x,i)=>part(g,ball(i?.035:.055),0xffffff,x,3+i*.05,.3,true));
  arms.forEach(a=>[-.08,0,.08].forEach(x=>part(a,cone(.025,.3),0xcfc6a8,x*1.6,-2.15,0).rotation.x=Math.PI));
 }else if(type==='grinner'){const k=0x15131a;
  legs=[-.4,.4].map(x=>limb(g,x,.8,.75,.13,k,k));
  arms=[-.85,.85].map(x=>limb(g,x,1.5,1.3,.11,k,0x2a2630));
  part(g,ball(.8),k,0,1.35,0).scale.set(1,1.1,.8);
  [-.28,.28].forEach(x=>{part(g,ball(.17),0x000000,x,1.68,.56);part(g,ball(.035),0xffffff,x,1.68,.73,true)});
  for(let i=0;i<11;i++){const x=(i-5)*.1,y=1.1+x*x*1.2;
   part(g,cone(.045,.17),0xfff8d8,x,y+.07,.7,true).rotation.x=Math.PI;
   part(g,cone(.045,.14),0xfff8d8,x,y-.1,.7,true)}
  part(g,ball(.5),0x220000,0,1.08,.36).scale.set(1.2,.55,.6);
  [-.4,.4].forEach(x=>part(g,cone(.14,.6),k,x,2.25,0).rotation.z=-x);
 }else{
  const suit={hazmat:color,explorer:0x8a7650,clerk:0xe8e8e0,miner:0x44546a}[type],skin=0xd9a57b,dark=0x26262a;
  legs=[-.18,.18].map(x=>limb(g,x,.75,.65,.13,type==='hazmat'?color:dark,dark));
  arms=[-.45,.45].map(x=>limb(g,x,1.4,.6,.1,suit,type==='hazmat'?dark:skin));
  part(g,cyl(.3,.34,.75),suit,0,1.12,0);
  part(g,ball(.32),type==='hazmat'?color:skin,0,1.8,0);
  if(type==='hazmat'){part(g,box(.38,.22,.1),0x10242c,0,1.82,.29);part(g,box(.4,.55,.22),0x999999,0,1.15,-.38)}
  else{[-.11,.11].forEach(x=>part(g,ball(.045),dark,x,1.83,.29))}
  if(type==='explorer'){part(g,cyl(.48,.48,.05),0x5b4526,0,2.02,0);part(g,cyl(.24,.3,.22),0x5b4526,0,2.14,0);part(g,box(.5,.6,.3),color,0,1.15,-.4)}
  if(type==='clerk'){part(g,box(.11,.5,.05),color,0,1.15,.33);part(g,ball(.33),0x3b2418,0,1.9,-.06);[-.11,.11].forEach(x=>part(g,new THREE.TorusGeometry(.08,.015,6,14),dark,x,1.83,.33))}
  if(type==='miner'){part(g,ball(.36),color,0,1.93,-.04).scale.y=.65;part(g,ball(.08),0xfff6b0,0,2,.33,true);part(g,box(.66,.1,.45),0xff7a1a,0,1.2,0)}
 }
 g.userData={legs,arms,type};return g}
function animate(g,t,moving){const s=moving?Math.sin(t*(g.userData.type==='lanky'?7:11))*.7:Math.sin(t*2)*.05;
 g.userData.legs.forEach((l,i)=>l.rotation.x=i?s:-s);g.userData.arms.forEach((a,i)=>a.rotation.x=i?-s:s);
 if(MONSTERS[g.userData.type]){g.rotation.z=Math.sin(t*3)*.05+(Math.random()<.04?(Math.random()-.5)*.35:0);g.userData.arms.forEach(a=>a.rotation.x-=moving?.5:0)}}

// Real models: put assets/<name>.glb or .fbx in the repo and it replaces the built-in shape.
// Names: hazmat, explorer, clerk, miner, lanky, grinner
const HEIGHT={lanky:3.2,grinner:2.6};
const buildBasic=makeModel;
makeModel=function(type,color){
 const g=buildBasic(type,color);
 if(!MONSTERS[type]){const ring=part(g,new THREE.TorusGeometry(.6,.05,6,24),color||COLORS[0],0,.05,0,true);ring.rotation.x=Math.PI/2;ring.userData.keep=true}
 const use=(obj,clips)=>{
  if(!clips.length)clips=mixamoClips(THREE,obj,!!MONSTERS[type]);
  obj.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(obj);
  obj.scale.multiplyScalar((HEIGHT[type]||2)/(b.max.y-b.min.y));obj.updateMatrixWorld(true);
  b=new THREE.Box3().setFromObject(obj);obj.position.y-=b.min.y;
  obj.traverse(o=>{o.frustumCulled=false});
  g.children.filter(c=>!c.userData.keep&&!c.isLight).forEach(c=>g.remove(c));g.add(obj);
  if(clips.length){const mixer=new THREE.AnimationMixer(obj);const walk=mixer.clipAction(clips.find(c=>/walk|run/i.test(c.name))||clips[0]).play(),idle=clips.find(c=>c.name==='idle');g.userData.mixer=mixer;g.userData.walk=walk;g.userData.idle=idle&&mixer.clipAction(idle).play();
  const ch=clips.find(c=>c.name==='chase');g.userData.run=ch&&mixer.clipAction(ch).play();if(g.userData.run)g.userData.run.weight=0}
 };
 const fbx=()=>THREE.FBXLoader&&new THREE.FBXLoader().load('assets/'+type+'.fbx',o=>use(o,o.animations),undefined,()=>{});
 if(THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/'+type+'.glb',f=>use(f.scene,f.animations),undefined,fbx);
 return g};
const animateBasic=animate;
animate=function(g,t,moving){const u=g.userData;if(!u.mixer)return animateBasic(g,t,moving);
 const dt=Math.max(0,Math.min(.05,t-(u.last??t)));u.last=t;
 if(u.idle){const c=u.run&&moving&&u.chase?1:0;if(u.run)u.run.weight+=(c-u.run.weight)*.15;
  const r=u.run?u.run.weight:0;u.idle.weight+=((moving?0:1)-u.idle.weight)*.15;u.walk.weight=Math.max(0,1-r-u.idle.weight)}
 u.mixer.update(u.idle||moving?dt:0)};
