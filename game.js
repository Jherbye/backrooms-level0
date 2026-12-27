const $=id=>document.getElementById(id);
const N=41,S=4,players=new Map();
let grid,monster,fuses,exit,state='menu',path=[],think=0,start=0,found=0,actx;
const R=new THREE.WebGLRenderer({antialias:true});R.domElement.className='game';R.setSize(innerWidth,innerHeight);document.body.prepend(R.domElement);
let scene;
onresize=()=>R.setSize(innerWidth,innerHeight);

// Room + phones
const code=Math.random().toString(36).slice(2,7).toUpperCase();
const peer=new Peer('lvl0-'+code);
peer.on('open',()=>{const u=new URL('controller.html?v=6&room='+code,location.href).href;new QRCode($('qr'),{text:u,width:200,height:200});$('code').textContent='Room '+code});
peer.on('error',e=>$('code').textContent='Connection problem ('+e.type+'). Reload the page.');
peer.on('connection',c=>{
 c.on('data',d=>{
  let p=players.get(c.pid);
  if(d.t==='join'){
   p=players.get(d.pid);
   if(!p){if(players.size>=4||state!=='menu')return c.send({msg:'Room is full or a game is running. Wait for the next round, then tap Join.'});
    p={color:COLORS[[0,1,2,3].find(i=>![...players.values()].some(q=>q.slot===i))],slot:[0,1,2,3].find(i=>![...players.values()].some(q=>q.slot===i)),x:0,y:0,stam:1};players.set(d.pid,p)}
   c.pid=d.pid;p.conn=c;p.name=d.name;if(state==='menu')p.char=d.char;lobby();return}
  if(!p)return;
  if(d.t==='in'){p.x=Math.max(-1,Math.min(1,+d.x||0));p.y=Math.max(-1,Math.min(1,+d.y||0));p.run=d.run;p.yaw=(p.yaw||0)-(+d.dx||0)*.007;p.pitch=Math.max(-1.2,Math.min(1.2,(p.pitch||0)-(+d.dy||0)*.006))}
  if(d.t==='start')begin();
 });
 c.on('close',()=>{const p=players.get(c.pid);if(!p||p.conn!==c)return;p.x=p.y=0;if(state==='menu'){players.delete(c.pid);lobby()}});
});
function lobby(){$('list').replaceChildren(...[...players.values()].map(p=>{const e=document.createElement('button');e.textContent=p.name+' as '+PLAYERS[p.char];e.style.borderColor='#'+p.color.toString(16).padStart(6,'0');send(p,'You are in. Press Start when everyone has joined.');return e}))}
function send(p,msg,v){if(p.conn&&p.conn.open)p.conn.send({msg,v})}
const all=(m,v)=>players.forEach(p=>send(p,m,v));

// Maze
function maze(){
 let reached;
 do{grid=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>x&&y&&x<N-1&&y<N-1?0:1));
  for(let i=0;i<190;i++){const x=1+Math.random()*(N-2)|0,y=1+Math.random()*(N-2)|0,h=Math.random()<.5,len=1+Math.random()*6|0;
   for(let j=0;j<len;j++){const a=x+(h?j:0),b=y+(h?0:j);if(a<N-1&&b<N-1&&(a>3||b>3))grid[b][a]=1}}
  // keep only what can be reached from the start
  const seen=new Set(['1,1']),q=[[1,1]];
  while(q.length){const[x,y]=q.pop();for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(grid[b][a]===0&&!seen.has(a+','+b)){seen.add(a+','+b);q.push([a,b])}}
  grid.forEach((r,y)=>r.forEach((v,x)=>{if(!v&&!seen.has(x+','+y))r[x]=1}));reached=seen.size;
 }while(reached<N*N*.55);
}
// tells a phone which way the nearest goal is
function guide(p){
 const goals=fuses.length?fuses.map(f=>f.position):[exit.position],t=goals.sort((a,b)=>dist(a,p.pos)-dist(b,p.pos))[0];
 let a=Math.atan2(t.x-p.pos.x,t.z-p.pos.z)-p.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));
 send(p,(fuses.length?'Fuse: ':'Exit: ')+(Math.abs(a)<.8?'ahead':Math.abs(a)>2.35?'behind':a>0?'left':'right')+', '+Math.round(dist(p.pos,t))+' m');
}
let tick=0;
const open=(x,z)=>grid[Math.round(z/S)]?.[Math.round(x/S)]===0;
const free=(x,z,r=.5)=>[[r,r],[r,-r],[-r,r],[-r,-r]].every(([a,b])=>open(x+a,z+b));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function spot(minFrom){let p,n=0;do{p={x:(1+Math.random()*(N-2)|0)*S,z:(1+Math.random()*(N-2)|0)*S}}while((!open(p.x,p.z)||dist(p,{x:S,z:S})<minFrom)&&++n<999);return p}

function begin(){
 if(state!=='menu'||!players.size)return;
 sound();maze();scene=new THREE.Scene();scene.background=new THREE.Color(0x000000);
 scene.add(new THREE.HemisphereLight(0xfff3a0,0x222010,.09));
 const floor=part(scene,box(N*S,.2,N*S),0x8c7d3c,(N-1)*S/2,-.1,(N-1)*S/2);
 const cells=[];grid.forEach((r,y)=>r.forEach((v,x)=>v&&cells.push([x,y])));
 const walls=new THREE.InstancedMesh(box(S,3.8,S),new THREE.MeshStandardMaterial({map:paper()}),cells.length),m=new THREE.Matrix4();
 cells.forEach(([x,y],i)=>walls.setMatrixAt(i,m.makeTranslation(x*S,1.9,y*S)));scene.add(walls);
 const lamps=[];for(let y=2;y<N-1;y+=3)for(let x=2;x<N-1;x+=3)if(!grid[y][x])lamps.push([x,y]);
 const panel=new THREE.InstancedMesh(box(1.8,.05,1.8),new THREE.MeshBasicMaterial({color:0x7d7748}),lamps.length);
 lamps.forEach(([x,y],i)=>panel.setMatrixAt(i,m.makeTranslation(x*S,3.78,y*S)));scene.add(panel);part(scene,box(N*S,.2,N*S),0x6e6540,(N-1)*S/2,3.9,(N-1)*S/2);
 players.forEach(p=>{p.model=makeModel(p.char,p.color);p.pos=p.model.position;p.pos.set(S+(p.slot%2)*.8,0,S+(p.slot>1)*.8);p.down=false;p.rev=0;p.yaw=0;p.pitch=0;p.scare=0;p.stam=1;
  p.light=new THREE.PointLight(0xfff5cc,.45,6);p.torch=new THREE.SpotLight(0xfff1c0,2.2,20,.48,.6);scene.add(p.model,p.light,p.torch,p.torch.target);p.beacon=part(scene,cyl(.08,.08,3.6),0x33ff66,0,1.8,0,true);p.beacon.visible=false;send(p,'Find 5 fuses. Then everyone reaches the green exit.')});
 monster=makeModel($('mon').value);const s=spot(60);monster.position.set(s.x,0,s.z);
 const red=new THREE.PointLight(0xff1100,.5,5);red.position.set(0,2.5,1);monster.add(red);scene.add(monster);
 fuses=Array.from({length:5},()=>{const p=spot(30),f=part(scene,cyl(.25,.25,.8),0x55ffee,p.x,.8,p.z,true);return f});
 const e=spot(100);exit=part(scene,box(2,3,.4),0x33ff66,e.x,1.5,e.z,true);
 found=0;path=[];think=0;start=performance.now();state='play';$('menu').hidden=true;
}
function bfs(from,to){
 const k=p=>[Math.round(p.x/S),Math.round(p.z/S)],[sx,sy]=k(from),[tx,ty]=k(to),prev={[sx+','+sy]:null},q=[[sx,sy]];
 while(q.length){const[x,y]=q.shift();if(x===tx&&y===ty){const out=[];let c=[x,y];while(c){out.unshift({x:c[0]*S,z:c[1]*S});c=prev[c]}out.shift();return out.length?out:[{x:to.x,z:to.z}]}
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=(x+a)+','+(y+b);if(grid[y+b]?.[x+a]===0&&!(n in prev)){prev[n]=[x,y];q.push([x+a,y+b])}}}
 return[]}
function move(o,dx,dz,r){if(free(o.x+dx,o.z,r))o.x+=dx;if(free(o.x,o.z+dz,r))o.z+=dz}

function step(dt,t){
 const up=[...players.values()].filter(p=>!p.down);
 players.forEach(p=>{
  const moving=!p.down&&Math.hypot(p.x,p.y)>.15,run=moving&&p.run&&p.stam>.05;p.noisy=run;
  p.stam=Math.max(0,Math.min(1,p.stam+(run?-.3:.15)*dt));
  if(moving){const v=(run?6.5:4)*dt;const s=Math.sin(p.yaw),c=Math.cos(p.yaw);move(p.pos,(-p.y*s-p.x*c)*v,(-p.y*c+p.x*s)*v,.45)}p.model.rotation.y=p.yaw;
  animate(p.model,t,moving);p.model.rotation.x=p.down?-1.45:0;p.light.position.set(p.pos.x,2.4,p.pos.z);
  p.torch.position.set(p.pos.x,1.6,p.pos.z);const k=Math.cos(p.pitch)*6;p.torch.target.position.set(p.pos.x+Math.sin(p.yaw)*k,1.6+Math.sin(p.pitch)*6,p.pos.z+Math.cos(p.yaw)*k);
  p.torch.intensity=p.down||Math.random()<(dist(p.pos,monster.position)<14?.2:.008)?.15:2.2;
  p.beacon.visible=p.down;p.beacon.position.set(p.pos.x,1.8,p.pos.z);
  if(p.down){if(up.some(q=>dist(q.pos,p.pos)<3)){if(!p.rev)send(p,'A friend is reviving you…');p.rev+=dt}else p.rev=Math.max(0,p.rev-dt);
   if(p.rev>1){p.down=false;p.rev=0;p.safe=t+5;send(p,'You are back up. Move!',100)}}
 });
 fuses=fuses.filter(f=>{f.rotation.y+=dt*2;if(!up.some(p=>dist(p.pos,f.position)<1.2))return true;scene.remove(f);found++;all('Fuse found: '+found+' of 5',80);return false});
 if((tick-=dt)<0){tick=1;up.forEach(guide)}
 // monster CPU
 const mp=monster.position,grace=performance.now()-start<5000;
 if(!grace&&(think-=dt)<0){think=.4;
  const heard=up.filter(p=>dist(p.pos,mp)<(p.noisy?36:18)).sort((a,b)=>dist(a.pos,mp)-dist(b.pos,mp))[0];
  if(heard)path=bfs(mp,heard.pos);else if(!path.length)path=bfs(mp,up.length&&Math.random()<.6?up[Math.random()*up.length|0].pos:spot(0));monster.hunting=!!heard}
 const n=path[0];
 if(n&&!grace){const d=dist(mp,n),v=(monster.hunting?4.6:2.8)*$('diff').value*(1+found*.05)*dt;
  if(d<=v){mp.x=n.x;mp.z=n.z;path.shift()}else{mp.x+=(n.x-mp.x)/d*v;mp.z+=(n.z-mp.z)/d*v;monster.rotation.y=Math.atan2(n.x-mp.x,n.z-mp.z)}}
 monster.userData.chase=monster.hunting;animate(monster,t,!grace);
 up.forEach(p=>{if(!grace&&!(p.safe>t)&&dist(p.pos,mp)<1.3){p.down=true;p.rev=0;path=bfs(mp,spot(40));think=4;monster.hunting=false;send(p,'You are down. A friend must stand next to you.',600);p.scare=1.3;screech()}});
 const near=Math.min(99,...up.map(p=>dist(p.pos,mp)));
 if(near<22&&(beat-=dt)<0){beat=.3+near/22;thump();setTimeout(thump,150);up.forEach(p=>{if(dist(p.pos,mp)<14&&p.conn.open)p.conn.send({hb:1})})}
 exit.visible=found>=5;
 if(players.size&&[...players.values()].every(p=>p.down))end('It got everyone');
 else if(exit.visible&&up.length&&up.every(p=>dist(p.pos,exit.position)<3))end('You escaped Level 0');
 $('hud').textContent=grace?'It wakes in a few seconds':found<5?'Fuses '+found+' / 5':'Exit open. Get to the green door';
 players.forEach(p=>{if(p.down)$('hud').textContent+=' | '+p.name+' is down: go to the green light'});
}
function end(msg){state='end';$('hud').textContent=msg;all(msg);setTimeout(()=>{state='menu';$('menu').hidden=false;$('hud').textContent='';players.forEach((p,id)=>{if(!p.conn.open)players.delete(id)});lobby()},6000)}
$('go').onclick=begin;
// audio: fluorescent hum + growl (click the TV page once to allow sound)
function tone(f,vol,dur){if(!actx)return;const o=actx.createOscillator(),g=actx.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.value=vol;o.connect(g).connect(actx.destination);o.start();if(dur){o.frequency.exponentialRampToValueAtTime(30,actx.currentTime+dur);o.stop(actx.currentTime+dur)}}
function sound(){if(!actx){actx=new AudioContext();tone(120,.015)}actx.resume()}
const thump=()=>tone(65,.3,.18);
function screech(){[900,947,1310,90].forEach(f=>tone(f,.22,1.3))}
let beat=0,scare=0;const eye=new THREE.PerspectiveCamera(70,1,.1,80);eye.rotation.order='YXZ';
// split screen: one first-person view per player
function draw(dt){
 const list=[...players.values()].filter(p=>p.model),n=list.length,W=innerWidth,H=innerHeight,cols=n>1?2:1,rows=n>2?2:1,w=W/cols,h=H/rows;
 R.setScissorTest(false);R.clear();R.setScissorTest(true);
 list.forEach((p,i)=>{const x=i%cols*w,y=H-(Math.floor(i/cols)+1)*h;R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);eye.aspect=w/h;eye.updateProjectionMatrix();
  if(p.scare>0){p.scare-=dt;const m=monster.position,a=monster.rotation.y,d=1+p.scare*.9,t=monster.userData.mixer?HEIGHT[monster.userData.type]*.88:monster.userData.type==='lanky'?2.75:1.45,j=()=>(Math.random()-.5)*.15;
   eye.position.set(m.x+Math.sin(a)*d+j(),t+j(),m.z+Math.cos(a)*d+j());eye.lookAt(m.x,t,m.z);eye.add(flash);scene.add(eye);R.render(scene,eye);eye.remove(flash);scene.remove(eye)}
  else{eye.position.set(p.pos.x,p.down?.4:1.75,p.pos.z);eye.rotation.set(p.pitch,p.yaw+Math.PI,p.down?.5:0);p.model.visible=false;R.render(scene,eye);p.model.visible=true}
 });
}
const flash=new THREE.PointLight(0xffddcc,2,8);
function paper(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b3a14c';x.fillRect(0,0,128,128);
 x.fillStyle='#8f7f36';for(let i=0;i<128;i+=16)x.fillRect(i,0,4,128);
 for(let i=0;i<14;i++){x.fillStyle='rgba(40,25,5,.18)';x.beginPath();x.arc(Math.random()*128,90+Math.random()*40,4+Math.random()*18,0,7);x.fill()}
 return new THREE.CanvasTexture(c)}
addEventListener('click',sound);
let last=0;
(function loop(ms){requestAnimationFrame(loop);const dt=Math.min(.05,(ms-last)/1000||0);last=ms;if(state==='play')step(dt,ms/1000);if(scene)draw(dt)})(0);
