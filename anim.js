// Builds idle + walk clips for any Mixamo-rigged model that has none.
function mixamoClips(THREE,obj,monster){
 obj.updateMatrixWorld(true);const bones={};obj.traverse(o=>{if(o.isBone&&!bones[o.name])bones[o.name]=o});
 if(!bones.mixamorigHips)return[];
 const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
 const q=(axis,a)=>new THREE.Quaternion().setFromAxisAngle(axis,a);
 function chasePose(p){
  const s=Math.sin(p),out={Spine:q(X,.6+.08*Math.sin(2*p)),Spine1:q(Y,.25*s),Head:q(X,-.55).multiply(q(Z,.25*Math.sin(2*p)))};
  [['Left',1],['Right',-1]].forEach(([n,d])=>{const g=s*d;
   out[n+'Arm']=q(X,-1.8-g*.45).multiply(q(Z,-d*1.3));out[n+'ForeArm']=q(Y,-d*(.45+.3*g));
   out[n+'UpLeg']=q(X,-g*.95-.25);out[n+'Leg']=q(X,.35+Math.max(0,Math.cos(p)*d)*1.5);out[n+'Foot']=q(X,g*.3)});
  return out}
 function pose(p,walk){ // p: cycle phase 0..2PI. Rotations are in world axes of the T-pose.
  const s=Math.sin(p),w=walk?1:0,lean=monster?.35:.08,out={Spine:q(X,lean+(walk?.04*Math.sin(2*p):.03*s)),Spine1:q(Y,.12*s*w),
   Head:q(X,-lean*.8).multiply(q(Z,monster?.22*Math.sin(p+1):.03*s))};
  [['Left',1],['Right',-1]].forEach(([n,d])=>{const g=s*d*w;
   out[n+'Arm']=q(X,(monster?-.5:0)+g*(monster?.25:.5)).multiply(q(Z,-d*1.3));
   out[n+'ForeArm']=q(Y,-d*((monster?.7:.25)+.1*s*d));
   out[n+'UpLeg']=q(X,-g*.55-(monster?.15:0));
   out[n+'Leg']=q(X,(monster?.3:.05)+w*Math.max(0,Math.cos(p)*d)*.9);
   out[n+'Foot']=q(X,g*.15-(monster?.15:0))});
  return out}
 return (monster?['idle','walk','chase']:['idle','walk']).map(name=>{
  const chase=name==='chase',walk=name==='walk',dur=chase?.6:walk?(monster?1.3:1):3,times=[...Array(33)].map((_,i)=>i/32*dur);
  const frames=times.map(t=>chase?chasePose(t/dur*Math.PI*2):pose(t/dur*Math.PI*2,walk));
  const tracks=Object.keys(frames[0]).filter(k=>bones['mixamorig'+k]).map(k=>{
   const b=bones['mixamorig'+k],par=b.parent.getWorldQuaternion(new THREE.Quaternion()),inv=par.clone().invert();
   return new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,frames.flatMap(f=>inv.clone().multiply(f[k]).multiply(par).multiply(b.quaternion).toArray()))});
  const h=bones.mixamorigHips,k=1/h.parent.getWorldScale(new THREE.Vector3()).y;
  tracks.push(new THREE.VectorKeyframeTrack(h.name+'.position',times,times.flatMap(t=>[h.position.x,h.position.y+(chase?Math.abs(Math.cos(t/dur*Math.PI*2))*7-9:walk?Math.abs(Math.cos(t/dur*Math.PI*2))*3-3:0)*k,h.position.z])));
  return new THREE.AnimationClip(name,dur,tracks)})}
