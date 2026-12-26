/* Original time-addressed fictional action and performance controller.
 * All event timing comes from the authored story. No game combat controls,
 * ballistic simulation, or real-world procedure. */
const TAU=Math.PI*2,C=(x,a,b)=>Math.max(a,Math.min(b,x)),L=(a,b,u)=>a+(b-a)*u,S=x=>(x=C(x,0,1),x*x*(3-2*x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),angle=(a,b,u)=>a+wrap(b-a)*u;
const HERO=['A','B'],ENEMY=['enemy1','enemy2','enemy3'],ALL=HERO.concat(ENEMY,'civilian',Array.from({length:6},(_,i)=>'ambient'+(i+1)));
const blendYaw=(a,b,u,side=1)=>{u=C(u,0,1);const bend=.20*Math.sin(Math.PI*u)*side;return Math.atan2(L(Math.sin(a),Math.sin(b),u)+bend*Math.cos(a),L(Math.cos(a),Math.cos(b),u)-bend*Math.sin(a));};
const OPP=id=>id==='A'?'B':'A',TYPE=b=>String(b?.type||'tension'),FOCUS=b=>HERO.includes(b?.focus)?b.focus:'both';
const POV_RUN=new Set(['b75','b77','b79','b82']);
const POV_GLANCES={b75:[.40,.48],b77:[.60,.66],b79:[.45,.54],b82:[.42,.51]};
const travelGlance=(beat,p,id)=>{let center=POV_GLANCES[beat]?.[id==='A'?0:1];return center==null?0:S((.255-Math.abs(p-center))/.12);};
const eventSubject=(e,id)=>e?(e.actor===id?e.target:e.target===id?e.actor:e.target):null;
const eventsKinds=new Set(['strike','burst','impact','pass','thud']);
const stage={
 dock:[[-4,-20],[-2,-16],[-1,-9],[-3,-3],[0,2],[-2,9],[1,17],[0,22]],
 street:[[-4,-20],[-3,-12],[.2,-6],[-3,-1],[-1,6],[-2,12],[.2,21]],
 warehouse:[[-3.4,-20],[-1,-14],[1,-7],[-2,-2],[-.2,4],[-3,13],[-1.2,21]],
 road:[[-2,-20],[-2,0],[-2,20]],
 terminal:[[-2,-20],[-1,-15],[0,-9],[-3,-3],[-5,4],[-4,10],[-3,17]],
 roof:[[-2,-18],[-3,-11],[0,-7],[-2,-2],[-.6,4],[.2,10],[.5,15]],
 roofLong:[[-2,-18],[-3,-11],[0,-7],[-2,-2],[-.6,4],[.2,10],[3.3,16],[4.4,8],[1.0,2],[-3.4,6],[-4.0,14],[-1.2,21],[2.5,17],[.4,12.5]]
};
// Extra authored turns in the pedestrian corridors keep the alternating
// chases lively without a simulator-generated path or blocking the camera.
const routes=Object.fromEntries(Object.entries(stage).map(([key,path])=>{
 if(key==='road')return[key,path];let out=[path[0]],amp=key==='street'?2.9:key==='warehouse'?2.6:key==='terminal'?2.4:key==='roof'||key==='roofLong'?2.5:2.8;
 for(let i=0;i<path.length-1;i++){let a=path[i],b=path[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1,nx=dz/len,nz=-dx/len,sgn=i%2?-1:1;
  for(let[f,m]of [[.25,1],[.66,-.83]])out.push([C(L(a[0],b[0],f)+nx*amp*m*sgn,-4.75,4.75),C(L(a[1],b[1],f)+nz*amp*m*sgn,-22.8,22.8)]);
  out.push(b);
 }return[key,out]}));
const weights={pursuit:3.0,escape:3.0,clash:1.55,cover:.26,impact:.34,rescue:.48,exchange:.50,reveal:.32,humor:.18,tension:.17};
function beatList(bs){return (bs||[]).filter(b=>Number.isFinite(b?.at)&&b.end>b.at).sort((a,b)=>a.at-b.at)}
function atBeat(bs,t){return bs.find(b=>t>=b.at&&t<b.end)||(t<(bs[0]?.at||0)?bs[0]:bs.at(-1))}
function phase(b,t){return b?C((t-b.at)/(b.end-b.at),0,1):0}
function sample(path,p){let q=C(p,0,1)*(path.length-1),i=Math.min(path.length-2,Math.floor(q)),u=q-i,a=path[i],b=path[i+1],before=path[Math.max(0,i-1)],after=path[Math.min(path.length-1,i+2)],x=j=>{let m=(b[j]-before[j])*.34,n=(after[j]-a[j])*.34,uu=u*u,uuu=uu*u;return(2*uuu-3*uu+1)*a[j]+(uuu-2*uu+u)*m+(-2*uuu+3*uu)*b[j]+(uuu-uu)*n;},d=0;for(let j=0;j<i;j++)d+=Math.hypot(path[j+1][0]-path[j][0],path[j+1][1]-path[j][1]);return{x:x(0),z:x(1),distance:d+Math.hypot(b[0]-a[0],b[1]-a[1])*u}}
function progress(bs,t){let a=0,b=0;for(let i=0;i<bs.length;i++){let q=bs[i],d=q.end-q.at,w=weights[TYPE(q)]??.4,u=phase(q,t),prev=i?(weights[TYPE(bs[i-1])]??.4):0,next=i+1<bs.length?(weights[TYPE(bs[i+1])]??.4):0,v0=Math.min(w,prev),v1=Math.min(w,next),u2=u*u,u3=u2*u;a+=d*((-2*u3+3*u2)*w+(u3-2*u2+u)*v0+(u3-u2)*v1);b+=d*w}return a/Math.max(1,b)}
function pathPos(path,p,dp=.007){let q=sample(path,p),a=sample(path,p-dp),b=sample(path,p+dp);q.heading=Math.atan2(b.x-a.x,b.z-a.z);return q}
function choice(choices,id){let v=choices instanceof Map?choices.get(id):choices?.[id];return typeof v==='string'?v:String(v?.optionId||v?.id||'')}
function effects(c){let a={injuryA:0,injuryB:0,trust:0,danger:0,evidence:0};for(const e of Object.values(c||{}))if(e&&typeof e==='object')for(const k of Object.keys(a))a[k]+=Number(e[k])||0;return a}
function fatalList(beats,selected=[]){let f=new Map();for(let b of beats)for(let q of b.casualties||[])if(q.id)f.set(q.id,{...q,beatId:b.id,target:q.target||q.actor});for(let q of selected||[])if(q.id)f.set(q.id,{...q,target:q.target||q.actor,beatId:q.beatId||atBeat(beats,q.at)?.id});return [...f.values()].filter(q=>Number.isFinite(q.at)&&ENEMY.concat('civilian').includes(q.target)).sort((a,b)=>a.at-b.at)}
function chosenFatal(bs,choices,t){return bs.flatMap(b=>(b.branch||[]).filter(q=>q.fatal&&choice(choices,q.choiceId)===q.optionId&&t>=(q.at??q.fatal.at-.4)).map(q=>({...q.fatal,beatId:b.id})))}
const add=(a,b,p,kind,weight,actor,target,rest={})=>a.push({time:L(b.at,b.end,p),kind,weight,actor,target,beatId:b.id,...rest});
export function getActionEvents(input,location,selected=[]){
 const bs=beatList(input),a=[];if(!bs.length)return a;add(a,bs[0],.008,'transition',.6);
 for(let i=0;i<bs.length;i++){const b=bs[i],k=TYPE(b),len=b.end-b.at,f=FOCUS(b)==='both'?HERO[i%2]:FOCUS(b),enemy=ENEMY[i%3],v=b.vehicle;
  if(location==='road'&&v){if(v.kind==='batmobile'&&v.phase==='drive'&&['pursuit','escape','clash'].includes(k))add(a,b,.25,'batmobile_accel',.90,'A');
   if(v.kind==='micro'&&['pursuit','escape','clash'].includes(k)){add(a,b,.23,'scooter_motor',.76,'A');add(a,b,.44,'gyro_roll',.62,'B')}
   if(v.kind==='micro'&&k==='humor'){add(a,b,.34,'gyro_roll',.46,'B');add(a,b,.52,'comic_bump',.54,'B')}
   if(v.kind==='batmobile'&&k==='humor')add(a,b,.52,'comic_bump',.52,'B');
   if(['transfer','deploy','regroup'].includes(v.phase))add(a,b,.43,'wheel_gravel',.65,'A');
   if(k==='impact'||k==='clash'){add(a,b,.24,'vehicle',1,f);add(a,b,.43,'wheel_gravel',.80,f);}
   else if(['pursuit','escape'].includes(k))add(a,b,.39,'vehicle',v.kind==='micro'?.46:1,f);
   if(['b49','b53','b58'].includes(b.id)){let x=b.id==='b53'?.60:.34,y=b.id==='b53'?.79:.65;for(let j=0;j<4;j++)add(a,b,L(x,y,j/3),'foot',.46+(j%2)*.10,HERO[j%2]);}
   continue;
  }
  if(['b60','b66','b76','b78'].includes(b.id)&&k==='clash'){
   // An authored nonfatal set-piece with the one remaining ensemble actor.
   const ps=[.10,.29,.48,.68,.86],styles=['heavy','agile','grapple','sweep','shove'];
   for(let j=0;j<ps.length;j++){let id=HERO[j%2];add(a,b,ps[j],'strike',1,id,'enemy3',{style:styles[j]});add(a,b,ps[j]+.105/len,'impact',.88,id,'enemy3',{style:styles[j],mark:j===4,knockdown:true});}
   for(let j=0;j<3;j++){let q=[.22,.58,.78][j],dst=HERO[(j+1)%2];add(a,b,q,'burst',.81,'enemy3',dst,{style:'flash'});add(a,b,q+.15/len,'impact',.65,'enemy3',dst,{style:'flash',mark:false});}
  }else if(k==='clash'){
   const styles=['heavy','agile','grapple','sweep','shove'],targets=['enemy1','enemy2','enemy3','enemy2','enemy1'],ps=[.10,.29,.48,.68,.86];
   for(let j=0;j<5;j++){let id=HERO[(i+j)%2];add(a,b,ps[j],'strike',1,id,targets[j],{style:styles[(i+j)%5]});add(a,b,Math.min(.97,ps[j]+.105/len),'impact',.86,id,targets[j],{style:styles[(i+j)%5],mark:j===4,knockdown:true});}
   for(let j=0;j<3;j++){let q=[.22,.58,.78][j],src=ENEMY[(i+j)%3],dst=HERO[(i+j+1)%2];add(a,b,q,'burst',.81,src,dst,{style:'flash'});add(a,b,q+.15/len,'impact',.65,src,dst,{style:'flash',mark:j===2});}
  }else if(k==='cover'){const src=b.id==='b80'?'enemy3':enemy;add(a,b,.23,'burst',.85,src,f);add(a,b,.27,'pass',.72,src,f);add(a,b,.55,'thud',.57,src,f);if(b.id==='b02')add(a,b,.31,'impact',.75,enemy,'B',{mark:false});}
  else if(k==='impact'){add(a,b,.24,'impact',1,enemy,b.id==='b37'?'enemy1':f,{mark:true});add(a,b,.41,'thud',.86,enemy,f);}
  else if(['pursuit','escape'].includes(k)){add(a,b,.05,'chase',.65,f);for(let j=0;j<Math.min(16,Math.floor((len-.6)/.8));j++)a.push({time:b.at+.35+j*.8,kind:'foot',weight:.48+(j%2)*.1,actor:HERO[(i+j)%2],beatId:b.id});if(location==='roof')add(a,b,.58,'wind',.65,f);if(['b05','b13','b16','b24','b33','b41','b77','b79'].includes(b.id))add(a,b,.56,'vault',.65,'B');if(b.id==='b59')add(a,b,.34,'gate_slide',.64,'A');if(b.id==='b62')add(a,b,.42,'cart_roll',.72,'A');if(b.id==='b68')add(a,b,.43,'wind',.76,'A');}
  else if(k==='rescue'){add(a,b,.25,'thud',.4,f,OPP(f));if(b.id==='b42')add(a,b,.21,'impact',.72,enemy,'B',{mark:false});if(b.id==='b64')add(a,b,.38,'metal_rattle',.68,'A');if(b.id==='b69')add(a,b,.35,'metal_rattle',.63,'A');}
  else if(k==='exchange')add(a,b,.52,'pass',.35,f,OPP(f));else if(b.id==='b71'&&k==='humor')add(a,b,.42,'metal_rattle',.52,'B');
  else if(k==='reveal'&&location==='terminal'){add(a,b,.24,'door',.6,f);add(a,b,.55,'alarm',.48,f)}
 }
 const fatal=fatalList(bs,selected),dead=new Map(fatal.map(f=>[f.target,f.at])),reveal=new Map(bs.filter(b=>b.cameo?.actor).map(b=>[b.cameo.actor,b.cameo.revealAt]));
 for(const f of fatal){let actor=f.source,hero=HERO.includes(actor),enemy=ENEMY.includes(actor);if((hero||enemy)&&actor!==f.target)a.push({time:f.at-(hero?.17:.21),kind:hero?'strike':'burst',weight:1,actor,target:f.target,beatId:f.beatId,fatalId:f.id,style:hero?'heavy':'flash'});a.push({time:f.at,kind:'impact',weight:1,actor:actor||f.target,target:f.target,beatId:f.beatId,fatalId:f.id,mark:f.blood!==false,knockdown:true});a.push({time:f.at+.38,kind:'thud',weight:.92,actor:actor||f.target,target:f.target,beatId:f.beatId,fatalId:f.id})}
 return a.filter(e=>e.fatalId||!([e.actor,e.target].some(id=>reveal.has(id)&&e.time<reveal.get(id)))).filter(e=>e.fatalId||!eventsKinds.has(e.kind)||!([e.actor,e.target].some(id=>dead.has(id)&&e.time>dead.get(id)+.015))).sort((a,b)=>a.time-b.time||a.kind.localeCompare(b.kind));
}
const joints=['torso','head','upperArmL','lowerArmL','upperArmR','lowerArmR','thighL','shinL','thighR','shinR','handL','handR'];
function rotate(r,p,x=0,y=0,z=0){if(r[p]?.rotation){r[p].rotation.x+=x;r[p].rotation.y+=y;r[p].rotation.z+=z}}
function yaw(a,b){return Math.atan2(b.x-a.x,b.z-a.z)}
function near(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
function reset(r,base){for(const [k,q] of Object.entries(base.q))r[k].quaternion.copy(q);r.root.rotation.x=r.root.rotation.z=0;}
function footSamples(T,r){let out={};for(let side of ['L','R']){let shin=r['shin'+side];if(!shin)continue;shin.updateWorldMatrix(true,true);const inv=shin.matrixWorld.clone().invert(),pts=[];shin.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;o.updateWorldMatrix(true,false);let a=o.geometry.attributes.position,m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),v=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);pts.push([v.x,v.y,v.z]);}});if(!pts.length)continue;let min=Math.min(...pts.map(q=>q[1]));out[side]=pts.filter(q=>q[1]<min+.115);}return out;}
function sampledFootY(T,r,samples){let min=Infinity,v=new T.Vector3();for(let side of ['L','R']){let shin=r['shin'+side],pts=samples?.[side];if(!shin||!pts?.length)continue;shin.updateWorldMatrix(true,false);for(let q of pts){v.set(...q).applyMatrix4(shin.matrixWorld);min=Math.min(min,v.y)}}return min;}
function actualFootY(T,r){let y=Infinity,v=new T.Vector3();for(let key of ['shinL','shinR'])r[key]?.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;o.updateWorldMatrix(true,false);let a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);y=Math.min(y,v.y)}});return y;}
function soleY(T,r){let y=Infinity;for(const k of ['shinL','shinR'])if(r[k])for(let x of [-.066,.066])for(let z of [-.061,.193])y=Math.min(y,r[k].localToWorld(new T.Vector3(x,-.499,z)).y);return y}
function point(T,r,p='root',offset=[0,0,0]){const n=r?.[p]||r?.root;return n?n.localToWorld(new T.Vector3(...offset)):new T.Vector3()}
function solve(T,upper,lower,target,L1,endVector,pole,blend=1){if(!upper||!lower)return;const origin=upper.getWorldPosition(new T.Vector3()),d=target.clone().sub(origin);if(d.lengthSq()<1e-8)return;const scale=upper.getWorldScale(new T.Vector3()).x;L1*=scale;const L2=endVector.length()*scale,dist=C(d.length(),.10,L1+L2-.001),u=(L1*L1+dist*dist-L2*L2)/(2*dist),v=Math.sqrt(Math.max(.00001,L1*L1-u*u));d.normalize();pole.addScaledVector(d,-pole.dot(d));if(pole.lengthSq()<.001)pole.set(0,0,1);pole.normalize();let knee=origin.clone().addScaledVector(d,u).addScaledVector(pole,v),parent=upper.parent.getWorldQuaternion(new T.Quaternion());
 let q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),knee.clone().sub(origin).normalize().applyQuaternion(parent.invert()));upper.quaternion.slerp(q,blend);upper.updateWorldMatrix(true,false);let ep=lower.getWorldPosition(new T.Vector3()),iq=upper.getWorldQuaternion(new T.Quaternion()).invert(),dir=target.clone().sub(ep).normalize().applyQuaternion(iq);q.setFromUnitVectors(endVector.clone().normalize(),dir);lower.quaternion.slerp(q,blend);}
function arm(T,r,side,target,weight=1,palm=false){const u=r['upperArm'+side],l=r['lowerArm'+side];if(!u||!l)return;const q=r.root.getWorldQuaternion(new T.Quaternion()),pole=new T.Vector3(side==='L'?-1:1,-.75,.10).applyQuaternion(q),len=l.position.length()||.31,end=r['hand'+side]?.position.clone()||new T.Vector3(0,-.296,0);if(palm)end.y-=.046;solve(T,u,l,target,len,end,pole,C(weight,0,1));}
function boot(T,r,side,target,weight=1){const u=r['thigh'+side],l=r['shin'+side];if(!u||!l)return;solve(T,u,l,target,l.position.length()||.43,new T.Vector3(0,-.498,.066),new T.Vector3(side==='L'?-.25:.25,0,1).applyQuaternion(r.root.getWorldQuaternion(new T.Quaternion())),C(weight,0,1));}
function footPose(T,r,id,b,p,time,speed,distance,hit,injury){let k=TYPE(b),hero=HERO.includes(id),v=S(Math.min(p,1-p)*6),finalSteps=hero&&b.id==='b83'?S((time-b.at)/.14)*S((b.end-time)/.25):0,poseSpeed=L(speed,Math.min(speed,1.35),finalSteps),walk=C(poseSpeed/.9,0,1),run=S((poseSpeed-.55)/1.45),s=Math.sin(distance/1.05*TAU+id.charCodeAt(0)),amp=L(.38,.78,run)*walk*(1-injury*.4);
 rotate(r,'torso',.17*walk+.035*Math.sin(time*2.7),0,-.075*s*walk);rotate(r,'head',-.07*walk,.10*Math.sin(time*1.6),.028*Math.sin(time*2.1));rotate(r,'thighL',amp*s);rotate(r,'thighR',-amp*s);rotate(r,'shinL',Math.max(0,-s)*1.03*walk);rotate(r,'shinR',Math.max(0,s)*1.03*walk);
 rotate(r,'upperArmL',-1.10*amp*s-.2*walk,0,-.09);rotate(r,'upperArmR',1.10*amp*s-.2*walk,0,.09);rotate(r,'lowerArmL',-.67*walk);rotate(r,'lowerArmR',-.67*walk);
 if(k==='clash'){rotate(r,'torso',.12*v,-.15*v,.06*v);for(let side of ['L','R']){rotate(r,'upperArm'+side,hero?-.45*v:-1.05*v,0,(side==='L'?-1:1)*.22*v);rotate(r,'lowerArm'+side,hero?-.95*v:-.50*v);rotate(r,'thigh'+side,-.16*v);rotate(r,'shin'+side,.27*v)}}
 else if(k==='cover'||k==='rescue'){rotate(r,'torso',.29*v,0,id==='A'?-.17*v:.17*v);rotate(r,'head',.13*v);for(let side of ['L','R']){rotate(r,'thigh'+side,-.48*v);rotate(r,'shin'+side,.78*v);rotate(r,'upperArm'+side,-.63*v,0,(side==='L'?-1:1)*.18*v);rotate(r,'lowerArm'+side,-.62*v)}}
 else if(k==='humor'&&hero){rotate(r,'head',-.13*v,.33*Math.sin(p*TAU)*v,-.14*v);rotate(r,'upperArmL',-.52*v,0,-.78*v);rotate(r,'upperArmR',-.6*v,0,.63*v);rotate(r,'lowerArmL',-.81*v);rotate(r,'lowerArmR',-.75*v)}
 else if(['exchange','tension','reveal','impact'].includes(k)){rotate(r,'head',.09*v,.21*Math.sin(p*TAU)*v);rotate(r,'torso',.05*v,-.15*v,.04*v);rotate(r,'upperArmR',-.58*v,0,.22*v);rotate(r,'lowerArmR',-.66*v);rotate(r,'upperArmL',-.24*v);}
 if(hit){rotate(r,'torso',-.36*hit,0,.28*hit);rotate(r,'head',-.25*hit,0,.12*hit);rotate(r,'thighR',-.25*hit);rotate(r,'shinR',.44*hit);
  if(hero){rotate(r,'upperArmL',-.26*hit,0,-.18*hit);rotate(r,'lowerArmL',-.31*hit);rotate(r,'upperArmR',-.13*hit,0,.12*hit);}}

 if(injury){rotate(r,'torso',.13*injury,0,id==='A'?-.10*injury:.10*injury);rotate(r,'head',.12*injury)}
 // The boot sole is part of the rigid shin mesh. During the planted half
 // of the gait counter-rotate the shin against the thigh so the whole
 // sole reads flat on the floor; the swing half remains naturally bent.
 if(['pursuit','escape'].includes(k)&&walk>.025){let width=L(.32,1.08,finalSteps),stanceL=S((s+width*.5)/width),stance={L:stanceL,R:1-stanceL};for(let side of ['L','R']){let thigh=r['thigh'+side],shin=r['shin'+side];if(!thigh||!shin)continue;let u=stance[side]*S(walk/.30);shin.rotation.x=L(shin.rotation.x,-thigh.rotation.x+.014,u)+(.38+.22*run)*walk*(1-stance[side]);shin.rotation.z=L(shin.rotation.z,-thigh.rotation.z,u);}}
 if(r.prop)r.prop.visible=!hero&&['clash','cover'].includes(k);
}
function ridePose(r,key,b,p,t,hit,id){let v=S(Math.min(p,1-p)*6);if(key==='batGyro'){rotate(r,'torso',.08+.07*Math.sin(t*1.7),0,.07*Math.sin(t*2.4));rotate(r,'head',-.05,.14*Math.sin(t*1.6));for(let s of ['L','R']){rotate(r,'thigh'+s,-.13,0,s==='L'?-.06:.06);rotate(r,'shin'+s,.20);rotate(r,'upperArm'+s,-.35,0,s==='L'?-.61:.61);rotate(r,'lowerArm'+s,-.32)}}
 else{for(const s of ['L','R']){rotate(r,'thigh'+s,key==='batScooter'?-1.14:-1.42,0,s==='L'?-.11:.11);rotate(r,'shin'+s,key==='batScooter'?1.26:1.50);rotate(r,'upperArm'+s,id==='A'?-1.05:-.68,0,s==='L'?-.19:.19);rotate(r,'lowerArm'+s,id==='A'?-.39:-.65)}if(key==='batScooter'){rotate(r,'torso',.63+.025*Math.sin(t*.8),0,.022*Math.sin(t*1.6));rotate(r,'head',-.42,.08*Math.sin(t*.85));}else{rotate(r,'torso',.10+.055*Math.sin(t*.8)-.20*hit,0,.065*Math.sin(t*1.6)+.16*hit);rotate(r,'head',-.07,.14*Math.sin(t*.85));}}
 if(TYPE(b)==='humor'&&id==='B'){rotate(r,'head',-.14*v,.34*v);rotate(r,'torso',-.11*v,0,.11*v)}if(r.prop)r.prop.visible=false;
}
// Only the rendered costume shells expand. Leave the torso bone, camera,
// neck, held props and every IK endpoint exactly where the story put them.
function costumePerformance(T,r,slot){
 const phase=slot*2.39996+.61,rate=1.38+.065*(slot%5),matrix=new T.Matrix4();
 const shells=(r.torso?.children||[]).filter(o=>o.isMesh&&!o.isSkinnedMesh&&!o.children.length&&o!==r.cape&&o!==r.prop&&!o.morphTargetInfluences?.length).map(o=>{
   const auto=o.matrixAutoUpdate;if(auto)o.updateMatrix();o.matrixAutoUpdate=false;
   return {o,auto,rest:o.matrix.clone()};
 });
 return {
   sample(t,speed,alive){
     if(!shells.length)return;const effort=S((speed-.35)/2.2);
     // A short inhale crest followed by a longer release. Blend two complete
     // oscillators; changing gait never jumps the time/phase of either cycle.
     const idle=Math.sin(t*rate+phase+.14*Math.sin(t*.51+phase));
     const moving=Math.sin(t*(rate+.86)+phase+.17*Math.sin(t*.78+phase));
     const air=alive*L(.69*idle+.15*(idle*idle-.5),moving,effort);
     matrix.makeScale(1+.012*air,1+.009*air,1+.041*air);
     for(const {o,rest} of shells){o.matrix.multiplyMatrices(matrix,rest);o.matrixWorldNeedsUpdate=true;}
   },
   restore(){for(const {o,rest,auto} of shells){o.matrix.copy(rest);o.matrixAutoUpdate=auto;o.matrixWorldNeedsUpdate=true;}}
 };
}
// Different weights of cloth respond to the same gust at different times.
// This changes only the inputs to the existing hem deformation, never a rig
// transform. Leave the authored snag, glide, contacts and vehicle poses alone.
function looseCape(r,id,q,b,p,t,event,location){
 const micro=q.seated&&(q.mount==='batScooter'||q.mount==='batGyro'),authored=b.id==='b67'||b.id==='b71';
 const normalSpeed=micro?1.45:authored?Math.max(q.speed,1.2*S(Math.min(p,1-p)*5)):q.speed;
 const free=(!q.seated&&!q.poseBridge&&!q.gliding&&!q.dead&&!authored&&!event&&
   ['pursuit','escape','tension','reveal','exchange','humor'].includes(TYPE(b)))?S(Math.min(p,1-p)*6):0;
 let clock=t,speed=normalSpeed,turn=event?1:0;
 if(free){
   const wind=location==='roof'?.95:location==='dock'?.70:location==='street'?.40:.09;
   const heavy=id==='A',lag=heavy?.58:.19,local=t-lag;
   const gust=.5+.32*Math.sin(local*.84+q.x*.14)+.18*Math.sin(local*1.61-q.z*.08);
   const cross=Math.sin(.91-r.root.rotation.y),travel=S(q.speed/2);
   speed+=free*wind*(.22+.85*gust);
   turn+=free*(wind*cross*(.42+.75*gust)+.36*travel*Math.sin(q.distance*3.4-lag));
   clock+=free*((heavy?-.31:.27)+.14*Math.sin(local*.73+q.z*.06));
 }
 r.updateCape(clock,speed,turn,q.seated&&!micro,q.glideAmount||0);
}
function curlSheet(geo,t,seed){
 const a=geo.attributes.position,fold=t*3.6+seed*1.73,tip=.016+.011*Math.sin(fold);
 for(let i=0;i<a.count;i++){const u=a.getX(i)/.08,v=a.getY(i)/.11;
   a.setZ(i,tip*(v*v-.33)+.010*u*v*Math.sin(fold-.8)+.0045*u*u*Math.sin(fold*1.47+v));
 }
 a.needsUpdate=true;geo.computeVertexNormals();
}
function drapeFlag(geo,rest,t){
 const a=geo.attributes.position,gust=.62+.24*Math.sin(t*1.17)+.14*Math.sin(t*1.91+.6);
 for(let i=0;i<a.count;i++){const j=i*3,x=rest[j],y=rest[j+1],u=x/.9+.5,v=.5-y/.64;
   // The hoist stays tensioned; folds gain amplitude toward the free corner.
   const free=u*u*(3-2*u),fold=8*u-1.6*v-4.1*t;
   a.setXYZ(i,x-free*.024*(1-Math.cos(fold)),y-free*(.028+.045*v)+free*.022*gust*Math.sin(fold-.8),
     rest[j+2]+free*(.105*gust*Math.sin(fold)+.032*v*Math.sin(2.15*fold+v*1.7)));
 }
 a.needsUpdate=true;geo.computeVertexNormals();
}
// A depth-tested local weather field, sampled from story time. Keeping the
// columns world-locked prevents the rain from following a runner or vehicle.
function rainyExterior(T,parent,world,location,g,m){
 if(!['dock','street','road','roof'].includes(location))return null;
 const n=180,frac=x=>x-Math.floor(x),wrapCell=(x,c,w)=>x-w*Math.floor((x-c)/w+.5);
 const geo=g(new T.BufferGeometry()),xyz=new Float32Array(n*6),rgb=new Float32Array(n*6);
 const drops=Array.from({length:n},(_,i)=>{
   const size=frac((i+.5)*.381966),shade=.32+.63*size;
   for(let end=0;end<2;end++){const j=i*6+end*3,v=shade*(end?1:.24);rgb[j]=v*.72;rgb[j+1]=v*.85;rgb[j+2]=v;}
   return {x:frac(i*.618034),z:frac(i*.754878),phase:frac(i*.39123),rate:.78+.60*size,len:.085+.21*size};
 });
 const xyzAttr=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',xyzAttr);geo.setAttribute('color',new T.BufferAttribute(rgb,3));
 const field=new T.LineSegments(geo,m(new T.LineBasicMaterial({color:0xb6ccd4,vertexColors:true,transparent:true,opacity:.27,depthWrite:false,blending:T.AdditiveBlending})));
 field.name='Rain streaks in world space';field.frustumCulled=false;parent.add(field);
 // Use only authored horizontal water patches, not a fictional ground plane:
 // no ripple appears above a stair, on dry walls, or inside a vehicle.
 const wet=(world?.children||world?.group?.children||[]).filter(o=>o.isMesh&&o.geometry?.type==='ShapeGeometry'&&o.material?.transparent&&Math.abs(o.rotation.x+Math.PI/2)<.01&&o.position.y>=0&&o.position.y<.05);
 const hits=wet.map((o,i)=>({p:o.getWorldPosition(new T.Vector3()),phase:frac(i*.754878),rate:.43+.25*frac(i*.618034)}));
 let rims=null,stamp=new T.Object3D(),tint=new T.Color();
 if(hits.length){
   const rim=g(new T.RingGeometry(.88,1,18));rim.rotateX(-Math.PI/2);
   rims=new T.InstancedMesh(rim,m(new T.MeshBasicMaterial({color:0x9dbdc4,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false})),hits.length*2);
   rims.name='Rain rings on authored puddles';rims.frustumCulled=false;rims.renderOrder=2;
   rims.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(rims);
 }
 const w=30,d=38,h=9;
 return {sample(t,cx,cz){
   const gust=.13*Math.sin(t*.58)+.08*Math.sin(t*.91+.7);
   for(let i=0;i<n;i++){
     const a=drops[i],q=t*a.rate+a.phase,cycle=Math.floor(q),fall=q-cycle,tilt=.10+gust*.23;
     const x=wrapCell(w*frac(a.x+cycle*.377)+fall*h*tilt,cx,w),z=wrapCell(d*frac(a.z+cycle*.263)+fall*.40,cz,d),y=(1-fall)*h,j=i*6;
     xyz[j]=x-a.len*tilt;xyz[j+1]=y+a.len;xyz[j+2]=z-a.len*.044;xyz[j+3]=x;xyz[j+4]=y;xyz[j+5]=z;
   }
   xyzAttr.needsUpdate=true;
   if(!rims)return;
   for(let i=0;i<hits.length;i++){
     const a=hits[i],q=t*a.rate+a.phase,cycle=Math.floor(q),u=q-cycle;
     const x=a.p.x+.075*Math.sin(cycle*1.94+i*4.13),z=a.p.z+.052*Math.cos(cycle*2.83+i*1.61);
     for(let k=0;k<2;k++){
       const age=C((u-k*.105)*1.48,0,1),rad=.012+.112*age,light=S(age/.10)*(1-S((age-.19)/.81))*(k?.49:1);
       stamp.position.set(x,a.p.y+.004+k*.0006,z);stamp.scale.set(rad,1,rad);stamp.updateMatrix();
       const j=i*2+k;rims.setMatrixAt(j,stamp.matrix);tint.setRGB(light,light,light);rims.setColorAt(j,tint);
     }
   }
   rims.instanceMatrix.needsUpdate=true;rims.instanceColor.needsUpdate=true;
 },dispose(){rims?.dispose();}};
}
export function createAction(T,scene,actors,world,location){
 const rigs=actors instanceof Map?Object.fromEntries(actors):actors||{},ids=ALL.filter(id=>rigs[id]?.root),base={},V=()=>new T.Vector3();
 for(let id of ids){let r=rigs[id];base[id]={q:Object.fromEntries(joints.filter(k=>r[k]?.quaternion).map(k=>[k,r[k].quaternion.clone()])),y:r.root.position.y,sole:soleY(T,r),footSamples:footSamples(T,r),actualSole:actualFootY(T,r)}}
 const performances=Object.fromEntries(ids.map(id=>[id,costumePerformance(T,rigs[id],ALL.indexOf(id))]));
 const group=new T.Group();group.name='Authored film choreography';scene.add(group);const geos=[],mats=[],g=(o)=>(geos.push(o),o),m=(o)=>(mats.push(o),o),box=g(new T.BoxGeometry(1,1,1)),sphere=g(new T.IcosahedronGeometry(1,1)),ring=g(new T.RingGeometry(.55,1,18));
 const std=(color,roughness=.65,metalness=0,more={})=>m(new T.MeshStandardMaterial({color,roughness,metalness,...more}));
 const fx=(color,opacity=1,add=false)=>m(new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide,blending:add?T.AdditiveBlending:T.NormalBlending}));
 const mesh=(geometry,material,parent=group)=>{let o=new T.Mesh(geometry,material);parent.add(o);return o},node=name=>{let o=new T.Group();o.name=name;group.add(o);return o};
 const prop=(p,mat,x,y,z,sx,sy,sz)=>{let o=mesh(box,mat,p);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;return o}
 const ochre=std(0xb69b4c,.62,.18),edge=std(0x332c28,.65,.25),steel=std(0x96948a,.45,.5),paper=std(0xb9c69e,.86,0,{side:T.DoubleSide}),caseObj=node('Yellow evidence case');prop(caseObj,ochre,0,0,0,.35,.23,.105);prop(caseObj,edge,0,.002,0,.36,.015,.11);for(let x of [-.16,.16])for(let y of [-.10,.10])prop(caseObj,edge,x,y,0,.032,.032,.119);for(let x of [-.112,.112])prop(caseObj,steel,x,.008,.062,.032,.046,.017);
 let h=mesh(g(new T.TorusGeometry(.053,.011,7,18,Math.PI)),edge,caseObj);h.position.y=.118;h.scale.set(1.30,.84,1);prop(caseObj,edge,0,-.074,.06,.085,.014,.006);prop(caseObj,steel,.14,.065,.060,.036,.012,.007);
 const ledger=node('Ledger sheet');let sheet=mesh(g(new T.PlaneGeometry(.21,.30)),paper,ledger);for(let j=0;j<6;j++)prop(ledger,edge,0,-.095+j*.035,.002,.146,.006,.003);
 const backup=node('Fictional backup capsule');prop(backup,edge,0,0,0,.13,.075,.034);prop(backup,steel,0,.015,.02,.086,.038,.012);const led=mesh(sphere,std(0x547e7d,.45,.1,{emissive:0x42a1a1,emissiveIntensity:2.6}),backup);led.name='Backup status LED';led.position.set(.03,.012,.024);led.scale.setScalar(.017);
 const cart=node('Rolling evidence-yard cart'),cartRed=std(0x854235,.65,.25);prop(cart,cartRed,0,.39,0,.88,.14,1.35);prop(cart,edge,0,.49,0,.84,.042,1.25);for(let z of [-.61,.61])for(let x of [-.4,.4])prop(cart,cartRed,x,.78,z,.06,.65,.06);for(let z of [-.61,.61])prop(cart,cartRed,0,1.10,z,.85,.063,.071);const cartWheels=[];for(let x of [-.39,.39])for(let z of [-.51,.51]){let w=mesh(g(new T.CylinderGeometry(.13,.13,.09,14)),edge,cart);w.position.set(x,.14,z);w.rotation.z=Math.PI/2;cartWheels.push(w)}
 const roofCover=node('Theatrical rooftop service crates');prop(roofCover,edge,0,.38,0,1.25,.76,.80);prop(roofCover,steel,0,.79,0,1.30,.06,.85);for(let x of [-.56,.56])prop(roofCover,ochre,x,.40,0,.055,.73,.83);roofCover.visible=false;
 const umbrella=node('Comic inverted umbrella'),canopy=mesh(g(new T.ConeGeometry(.42,.28,12,1,true)),std(0x476b72,.64,0,{side:T.DoubleSide}),umbrella);canopy.position.y=.16;prop(umbrella,steel,0,-.12,0,.022,.48,.022);prop(umbrella,edge,.07,-.37,0,.17,.035,.038);
 const flag=node('Weathered cloth flag'),cloth=g(new T.PlaneGeometry(.90,.64,12,7)),flagMesh=mesh(cloth,std(0x733e36,.86,0,{side:T.DoubleSide}),flag),flagBase=cloth.attributes.position.array.slice();
 const creamSheet=std(0xc9c4a8,.88,0,{side:T.DoubleSide});
 const papers=Array.from({length:9},(_,i)=>mesh(g(new T.PlaneGeometry(.16,.22,4,5)),i%3===0?paper:creamSheet));
 const glow=mesh(sphere,std(0x73c98b,.38,.1,{emissive:0x59be79,emissiveIntensity:2.8}));glow.visible=false;
 const flashes=Array.from({length:5},()=>{let p=node('Stylized flash'),core=mesh(sphere,fx(0xffd19a,1,true),p),halo=mesh(sphere,fx(0xff953b,.35,true),p),light=new T.PointLight(0xffb762,0,3.8,2);p.add(light);return{p,core,halo,light}});
 const flareLines=Array.from({length:6},()=>{let geo=g(new T.BufferGeometry()),pts=new Float32Array(6);geo.setAttribute('position',new T.BufferAttribute(pts,3));let o=new T.Line(geo,m(new T.LineBasicMaterial({color:0xffc777,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending})));o.frustumCulled=false;group.add(o);return{o,pts}});
 // A purely theatrical twin red eye-light is substituted for the existing
 // b60 flash when the temporary visual guest is present. No event is added.
 const eyeLight=location==='terminal'?(()=>{let root=node('Fictional cameo twin eye light'),geo=g(new T.CylinderGeometry(1,1,1,12,1,true));root.visible=false;let pupils=[],beams=[];
  for(let i=0;i<2;i++){let pupil=mesh(sphere,fx(0xff4630,.85,true),root);pupil.scale.setScalar(.024);pupil.name='Fictional cameo eye glow';pupils.push(pupil);let halo=mesh(geo,fx(0xff2117,.24,true),root),core=mesh(geo,fx(0xffb6a4,.87,true),root);core.name='Fictional cameo eye-light core';halo.name='Fictional cameo eye-light halo';beams.push({halo,core});}let light=new T.PointLight(0xff3d28,0,1.65,2);root.add(light);return{root,pupils,beams,light};})():null;
 const impacts=Array.from({length:7},()=>{let p=node('Cinematic impact'),bits=Array.from({length:12},(_,i)=>mesh(sphere,fx(i%3===0?0x7d2026:0xe6a66b,.85,i%3!==0),p));return{p,bits}});
 const marks={};for(const id of ids){let r=rigs[id],parent=r.torso||r.root;marks[id]=[];if(id.startsWith('ambient'))continue;for(let j=0;j<3;j++){let points=[];for(let k=0;k<11;k++){let a=k*TAU/11,len=.037*(.67+.33*Math.sin(j+k*4.3));points.push(new T.Vector2(Math.cos(a)*len,Math.sin(a)*len*.65));}const shape=new T.Shape(points),o=mesh(g(new T.ShapeGeometry(shape)),fx(0x592126,.84,false),parent);o.position.set((j-1)*.095,.24+j*.042,HERO.includes(id)?.185:.145);o.rotation.z=j*.71;o.visible=false;marks[id].push(o)}}
 const pools=Array.from({length:5},()=>{let q=node('Persistent stylized cloth/ground stain'),spots=Array.from({length:10},(_,i)=>{let p=mesh(g(new T.CircleGeometry(.052,10)),fx(i%2?0x641d24:0x70262d,.8,false),q);p.rotation.x=-Math.PI/2;return p});return{q,spots}});
 const weather=rainyExterior(T,group,world,location,g,m);
 const spray=Array.from({length:32},()=>mesh(sphere,fx(0x7497a0,.15,false)));
 const W=world?.userData||world?.group?.userData||{},visualGuest=W.visualCameoRig,record={van:W.vehicle||world?.vehicle,batmobile:W.batmobile||world?.batmobile,batScooter:W.batScooter||world?.batScooter,batGyro:W.batGyro||world?.batGyro};const chase=W.chaseVehicle||world?.chaseVehicle,pass=W.passVehicle||world?.passVehicle;
 let cracks=null;if(location==='road'&&record.van?.root){let vertices=[];for(let i=0;i<9;i++){let a=i*TAU/9,r=.16+.18*((i*7)%5)/5,x=.20+Math.cos(a)*r,y=1.64+Math.sin(a)*r*.72;vertices.push(.20,1.64,1.36,x,y,1.36+.19*(y-1.64));for(let j of [-1,1])vertices.push(x,y,1.36+.19*(y-1.64),x+Math.cos(a+j*.55)*.11,y+Math.sin(a+j*.55)*.10,1.36+.19*(y-1.64));}let cg=g(new T.BufferGeometry());cg.setAttribute('position',new T.Float32BufferAttribute(vertices,3));cracks=new T.LineSegments(cg,m(new T.LineBasicMaterial({color:0xbac7c8,transparent:true,opacity:.39,depthWrite:false})));cracks.name='Fictional fractured glazing';record.van.root.add(cracks);cracks.visible=false;}
 const terminalProps=location==='terminal'?(W.storyProps||{}):{},roofProps=location==='roof'?(W.storyProps||{}):{},propInitial=new Map();for(let rec of [terminalProps.ticketMachine,terminalProps.trolley,terminalProps.bench,terminalProps.shutter,roofProps.roofPanel||roofProps.loosePanel,roofProps.roofVent||roofProps.fallenVent,roofProps.roofSnag||roofProps.snagSign]){let o=rec?.root;if(o)propInitial.set(o,{position:o.position.clone(),quaternion:o.quaternion.clone(),visible:o.visible});}
 const initial=new Map(),wheels=new Map(),steerings=new Map();for(const rr of [...Object.values(record),chase,pass]){let root=rr?.root;if(!root||initial.has(root))continue;initial.set(root,{pos:root.position.clone(),q:root.quaternion.clone(),vis:root.visible});for(const w of rr.wheels||[])wheels.set(w,w.quaternion.clone());if(rr.steering)steerings.set(rr.steering,rr.steering.quaternion.clone());}
 const place=(r,x,z,a=0,roll=0,travel=0,visible=true,turn=0)=>{if(!r?.root)return;let o=r.root,orig=initial.get(o);o.position.set(x,orig?.pos.y||0,z);o.rotation.set(0,a,roll);o.visible=visible;
  // Wheel meshes have their local axle along negative vehicle X. Spin from
  // the actual cumulative authored travel, preserving the stopped phase.
  const radius=r===record.batmobile?.465:r===record.batScooter?.32:r===record.batGyro?.165:.395;
  const steeringYaw=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),turn);
  for(const w of r.wheels||[]){const neutral=wheels.get(w);if(neutral){w.quaternion.copy(neutral);if(r.steering&&w.position.z>0)w.quaternion.premultiply(steeringYaw);w.rotateY(-travel/radius);}}
  if(r.steering?.rotation){const neutral=steerings.get(r.steering);if(neutral)r.steering.quaternion.copy(neutral);r.steering.rotateZ(-2.2*turn);}o.updateWorldMatrix(true,true)};
 function rideAnchor(k,id){const r=record[k];if(!r?.root)return V();let q=k==='batGyro'?(r.standing?.[id]||r.standing||[0,.236,0]):(r.seats?.[id]||r.root.userData?.seats?.[id]||[id==='A'?-.50:.50,-.17,.23]);return r.root.localToWorld(new T.Vector3(...q))}
 const mount=(pos,id,k)=>{let r=record[k];if(!r?.root)return;let a=rideAnchor(k,id);Object.assign(pos[id],{x:a.x,y:a.y,z:a.z,heading:r.root.rotation.y,speed:0,mount:k,record:r,seated:true});};
 const side=(k,id)=>record[k]?.root?.localToWorld(new T.Vector3((id==='A'?-1:1)*(['batGyro','batScooter'].includes(k)?.80:1.55),0,.23))||V();
 function transfer(pos,id,from,to,u){
   if(!record[from]?.root||!record[to]?.root)return;if(u<.13)return mount(pos,id,from);if(u>.86)return mount(pos,id,to);
   const a=rideAnchor(from,id),b=side(from,id),c=side(to,id),d=rideAnchor(to,id),yaw1=Math.atan2(b.x-a.x,b.z-a.z),yaw2=Math.atan2(c.x-b.x,c.z-b.z),yaw3=Math.atan2(d.x-c.x,d.z-c.z);let q,heading,bridge=null,speed=1.1;
   if(u<.32){let x=S((u-.13)/.19);q=a.clone().lerp(b,x);heading=angle(record[from].root.rotation.y,yaw1,x);bridge={kind:from,record:record[from],amount:1-x};speed=.95*x;}
   else if(u<.67){let x=S((u-.32)/.35);q=b.clone().lerp(c,x);heading=angle(angle(yaw1,yaw2,S(x/.22)),yaw3,S((x-.78)/.22));}
   else{let x=S((u-.67)/.19);q=c.clone().lerp(d,x);heading=angle(yaw3,record[to].root.rotation.y,x);bridge={kind:to,record:record[to],amount:x};speed=.95*(1-x);}
   Object.assign(pos[id],{x:q.x,y:q.y,z:q.z,heading,speed,mount:'ground',seated:false,poseBridge:bridge});
 }
 function vhint(pos,kind){let seats={},mounts={},roleMounts={};for(let id of HERO){const q=pos[id],r=q.record?.root,k=q.mount||'ground';seats[id]=[q.x,q.y||0,q.z];roleMounts[id]=k;mounts[id]={kind:k,position:r?r.getWorldPosition(V()).toArray():seats[id].slice(),yaw:r?.rotation.y??q.heading,roll:r?.rotation.z||0,seat:seats[id].slice()}}const r=mounts.A.kind==='ground'?mounts.B:mounts.A;return{kind,position:r.position,yaw:r.yaw,roll:r.roll,seats,roleMounts,mounts,chase:chase?.root?.getWorldPosition(V()).toArray()||null,forward:[Math.sin(r.yaw),0,Math.cos(r.yaw)]}}
 function road(pos,t,b,p,bs,fatal){const bid=b.id,start=bs[0]?.at??300,end=bs.at(-1)?.end??520,vanEnd=bs.find(q=>q.id==='b49')?.at??348,batStart=bs.find(q=>q.id==='b50')?.at??360,deployAt=bs.find(q=>q.id==='b53')?.at??392,microA=bs.find(q=>q.id==='b54')?.at??412,microB=bs.find(q=>q.id==='b58')?.at??456,again=bs.find(q=>q.id==='b29')?.at??468,deployStop=deployAt+8;
   let u=C((t-start)/(vanEnd-start),0,1),vz=L(-70,-16,u),hit=bid==='b26'?S(1-Math.abs(p-.24)/.20):0;
   const vx=-1.85+.65*Math.sin(u*TAU*1.6)-.9*hit,vanTilt=S((1-u)/.055),vanYaw=Math.atan2(.65*TAU*1.6*Math.cos(u*TAU*1.6),54)*vanTilt+.09*hit,vanTurn=(-.19*Math.sin(u*TAU*1.6)+.20*hit)*vanTilt;
   place(record.van,vx,vz,vanYaw,(-.29*vanTurn+.018*Math.sin(t*2.7)+.16*hit)*vanTilt,vz+70,true,vanTurn);if(cracks)cracks.visible=t>=(bs.find(q=>q.id==='b26')?.at??312)+3.12;
   let bx=-2.25,bz=-8,by=0,driving=false,batTravel=0,batTurn=0,batRoll=0;
   const detour=[[-2.25,23],[6.8,22],[6.8,57.5],[-2.25,57]],detourSpan=sample(detour,1).distance;
   const lane=(u,f,len)=>{const envelope=S(u/.10)*S((1-u)/.12),wave=x=>.55*Math.sin(x*TAU*f)*S(x/.10)*S((1-x)/.12),h=.005;
    const dx=(wave(C(u+h,0,1))-wave(C(u-h,0,1)))/Math.max(.0001,C(u+h,0,1)-C(u-h,0,1));return{x:wave(u),yaw:Math.atan2(dx,len)*envelope,turn:-.20*Math.sin(u*TAU*f)*envelope};};
   if(t>=batStart&&t<deployStop){let u=S((t-batStart)/(deployStop-batStart)),q=lane(u,2,31);bz=L(-8,23,u);bx+=q.x;by=q.yaw;batTravel=31*u;batTurn=q.turn;driving=true}
   else if(t>=deployStop&&t<microA){bz=23;batTravel=31;}
   else if(t>=microA&&t<microB){let u=C((t-microA)/(microB-microA),0,1),q=pathPos(detour,u),a=pathPos(detour,u-.008),d=pathPos(detour,u+.008),e=S(u/.1)*S((1-u)/.12);bx=q.x;bz=q.z;by=wrap(q.heading)*e;batTravel=31+q.distance;batTurn=C(wrap(d.heading-a.heading)*1.8,-.25,.25)*e;driving=true}
   else if(t>=microB&&t<again){bz=57;batTravel=31+detourSpan;}
   else if(t>=again){let u=S((t-again)/(end-again)),q=lane(u,1.5,20);bz=L(57,77,u);bx+=q.x;by=q.yaw;batTravel=31+detourSpan+20*u;batTurn=q.turn;driving=true}
   if(driving)batRoll=-.27*batTurn+.015*Math.sin(t*1.6)*S((t-batStart)/.8)*S((end-t)/1.2);
   place(record.batmobile,bx,bz,by,batRoll,batTravel,t>=vanEnd-.15,batTurn);
   const v=C((t-microA)/(microB-microA),0,1),q=pathPos([[-2.25,24.5],[-.9,32],[-.15,41],[-1.4,49],[-2.25,55.25]],v),c=Math.cos(q.heading),s=Math.sin(q.heading),w=S(v/.08)*S((1-v)/.12),comic=bid==='b55'?Math.sin(p*Math.PI)*Math.sin(t*4.2):0;
   place(record.batScooter,q.x-c*1.05,q.z+s*1.05,q.heading,w*(.025*Math.sin(t*2.1)+.06*comic),q.distance,t>=deployStop-1&&t<again);place(record.batGyro,q.x+c*1.05,q.z-s*1.05,q.heading,w*(.06*Math.sin(t*2.6)+.11*comic),q.distance,t>=deployStop-1&&t<again);
   if(chase?.root){let f=fatal.find(f=>f.target==='enemy2'),w=f?S((t-f.at+1.1)/1.1):0,freeze=f?L(-70,-16,C((f.at-start)/(vanEnd-start),0,1))-5.6:vz-5.8;place(chase,L(L(2.4,vx+1.93,hit),2.88,w),L(L(vz-5.8,vz-1.35,hit),freeze,w),L(-.05-.10*hit,.56,w),L(-.03-.13*hit,-.12,w),L(vz+70,freeze+75.6,w),true,(-.12-.13*hit)*(1-w))}
   let k='van';if(t<vanEnd){for(let id of HERO)mount(pos,id,'van')}
   else if(t<batStart){for(let id of HERO)transfer(pos,id,'van','batmobile',p);k='transfer'}
   else if(t<deployStop){for(let id of HERO)mount(pos,id,'batmobile');k='batmobile'}
   else if(t<microA){let u=C((t-deployStop)/(microA-deployStop),0,1);transfer(pos,'A','batmobile','batScooter',u);transfer(pos,'B','batmobile','batGyro',u);k='transfer'}
   else if(t<microB){mount(pos,'A','batScooter');mount(pos,'B','batGyro');k='micro'}
   else if(t<again){transfer(pos,'A','batScooter','batmobile',p);transfer(pos,'B','batGyro','batmobile',p);k='transfer'}
   else{for(let id of HERO)mount(pos,id,'batmobile');k='batmobile'}return vhint(pos,k);
 }
 function terminal(pos,b,p){let k=record.batmobile?.root?'batmobile':'van',r=record[k];if(!r?.root)return null;if(b?.id!=='b33'){place(r,-3,-22,0,0,6,true);return null}let u=S(p/.2);place(r,-3,L(-28,-22,u),0,.015*Math.sin(p*TAU)*(1-u),u*6,true);
  for(let id of HERO){let q=pos[id];if(p<.13){mount(pos,id,k);continue}let a=rideAnchor(k,id),d=side(k,id),exit=S((p-.13)/.24),join=S((p-.37)/.34);Object.assign(q,{x:L(L(a.x,d.x,exit),q.x,join),z:L(L(a.z,d.z,exit),q.z,join),y:L(a.y,0,exit),heading:p<.37?angle(r.root.rotation.y,id==='A'?-Math.PI/2:Math.PI/2,exit):angle(id==='A'?-Math.PI/2:Math.PI/2,q.heading,join),speed:1.1*exit,mount:'ground',poseBridge:p<.37?{kind:k,record:r,amount:1-exit}:null})}return vhint(pos,k);}
 function roofCurve(bs,t){
   const first=bs.find(q=>q.id==='b65'),last=bs.find(q=>q.id==='b83')||bs.find(q=>q.id==='b74');
   if(!first||!last){let p=progress(bs,t);return{...sample(routes.roof,p),p,insert:false};}
   const duration=last.end-first.at,reference=bs.filter(q=>!/^b(65|66|67|68|69|70|71|72|73|74|75|76|77|78|79|80|81|82|83)$/.test(q.id)).map(q=>q.at>=last.end?{...q,at:q.at-duration,end:q.end-duration}:q);
   const p0=progress(reference,first.at),base=sample(routes.roof,p0),knots=[[0,base.x,base.z],[6,2.8,13.8],[12,2.5,17.0],[15,2.2,17.2],[23,2.0,16.0],[27,2.2,15.2],[36,.55,14.18],[50,.55,2.63],[56,-1.6,3.6],[62,-1.0,3.4],[67,2.8,-1.6],[74,2.6,-4.8],[83,2.6,-4.8],[89,-2.3,-3.0],[95,-3.6,7.5],[100,-4.3,12.5],[112,-4.3,12.5],[120,base.x,base.z]];
   if(duration>120){knots.push([125,-3.3,12.0],[130,-4.1,16.0],[133,-4.0,17.1],[140,-4.2,16.0],[145,-4.4,15.2],
     [149,-4.8,10.4],[154,-4.5,6.0],[158,-4.2,3.8],[168,-4.0,1.2],[173,-1.2,-2.5],[179,3.30,-7.20],
     [188,3.9,-8.6],[194,3.6,-8.5],[200,.0,-3.0],[204,-4.0,4.0],[205,-4.2,8.0],[210,base.x,base.z]);}
   let len=0;for(let i=1;i<knots.length;i++)len+=Math.hypot(knots[i][1]-knots[i-1][1],knots[i][2]-knots[i-1][2]);
   if(t<first.at){let p=progress(reference,t);return{...sample(routes.roof,p),p,insert:false};}
   if(t>=last.end){let p=progress(reference,t-duration),q=sample(routes.roof,p);q.distance+=len;return{...q,p,insert:false};}
   let lt=t-first.at,j=Math.max(0,knots.findIndex((q,i)=>i<knots.length-1&&lt>=q[0]&&lt<knots[i+1][0])),a=knots[j],b=knots[j+1],u=S((lt-a[0])/(b[0]-a[0])),dist=base.distance;for(let i=1;i<=j;i++)dist+=Math.hypot(knots[i][1]-knots[i-1][1],knots[i][2]-knots[i-1][2]);dist+=Math.hypot(b[1]-a[1],b[2]-a[2])*u;const hd=(k)=>{for(let n=k;n>=0;n--){let a=knots[n],b=knots[n+1];if(a&&b&&Math.hypot(b[1]-a[1],b[2]-a[2])>.01)return Math.atan2(b[1]-a[1],b[2]-a[2]);}return 0;};let current=hd(j),startHeading=angle(hd(Math.max(0,j-1)),current,.5),endHeading=j+1<knots.length-1?angle(current,hd(j+1),.5):current,phase=(lt-a[0])/(b[0]-a[0]);let heading=angle(startHeading,current,S(phase/.24));heading=angle(heading,endHeading,S((phase-.76)/.24));return{x:L(a[1],b[1],u),z:L(a[2],b[2],u),distance:dist,p:p0,insert:true,heading};
 }
 function basePosition(id,bs,t){
   let path=routes[location]||routes.dock,p=progress(bs,t),q,a,b;
   if(location==='roof'){q=roofCurve(bs,t);a=roofCurve(bs,t-.12);b=roofCurve(bs,t+.12);q.heading=Number.isFinite(q.heading)?q.heading:Math.atan2(b.x-a.x,b.z-a.z);p=q.p;}
   else{q=pathPos(path,p);a=sample(path,progress(bs,t-.12));b=sample(path,progress(bs,t+.12));}
   q.speed=Math.hypot(b.x-a.x,b.z-a.z)/.24;q.y=0;
   if(HERO.includes(id)){q.x+=(id==='A'?-1.05:1.05);q.z+=(id==='A'?.12:-.12);}
   else if(ENEMY.includes(id)){let i=ENEMY.indexOf(id),v=q.insert?{x:q.x,z:q.z}:pathPos(path,C(p+(.11+i*.045),0,1));q.x=C(v.x+(i===1?-4.5:4.7-i*.70),-7,7);q.z=C(v.z+(i===1?-1.2:1.7+i*.8),-23,23);q.heading=yaw(q,{x:v.x,z:v.z-2});}
   else if(id==='civilian'){q.x-=3.0;q.z+=1.2;}return q;
 }
 function ambiance(id,t,bs){
  let i=Number(id.slice(7))-1,plan=W.ambientSpots?.[i],raw=Array.isArray(plan)?plan:plan?.path,local=t-(bs[0]?.at||0),start=i*1.3,span=32+i*2,first=bs.find(b=>['clash','cover','impact'].includes(TYPE(b))),panicAt=(first?.at??(bs[0]?.at||0)+22)-(bs[0]?.at||0)+i*.22,elapsed=local-start,panic=Math.max(0,local-panicAt),effective=elapsed+.72*panic,p=C(effective/span,0,1),fallback=[[(i%2?-1:1)*(location==='street'?10.5:8.0),i%2?20:-20],[(i%2?-1:1)*(location==='street'?10.5:8.0),i%2?9:-9],[(i%2?-1:1)*(location==='street'?10.5:8.0),i%2?29:-29]];
  let path=Array.isArray(raw)&&raw.length>1&&raw.every(q=>Array.isArray(q))?raw.map(q=>q.length===3?[q[0],q[2]]:[q[0],q[1]]):fallback;
  if(path!==fallback){let a=path[0],b=path.at(-1),sign=Math.sign(a[1]||b[1]||1);if(Math.abs(b[1])<Math.abs(a[1]))path=path.concat(path.slice(0,-1).reverse(),[[a[0],a[1]+sign*6]]);else path=path.concat([[b[0],b[1]+Math.sign(b[1]||sign)*6]])}
  const q=pathPos(path,p),a=sample(path,(effective-.12*(panic>0?1.72:1))/span),b=sample(path,(effective+.12*(panic>0?1.72:1))/span);
  q.speed=Math.hypot(b.x-a.x,b.z-a.z)/.24;q.y=plan?.y||((location==='street')?.09:0);q.ambient=true;q.visible=location!=='road'&&elapsed>=0&&p<1;q.ambientType=panic>0?'escape':'tension';q.panic=S(panic/.9)*S((4.1-panic)/1.5);return q;
 }
 function fatalAnchor(f,bs){let q=basePosition(f.target,bs,f.at),src=HERO.includes(f.source)?basePosition(f.source,bs,f.at):null;if(src){let d=Math.max(.001,near(q,src)),x=q.x-src.x,z=q.z-src.z;q.x=src.x+.86*x/d;q.z=src.z+.86*z/d;q.heading=yaw(q,src)}if(location==='road'&&f.target==='enemy2'){q.x=4.18;q.z=L(-70,-16,C((f.at-300)/48,0,1))-5.25;q.heading=-Math.PI*.20}if(location==='terminal'&&f.target==='enemy1'&&f.beatId==='b40'){let e=W.platformEdge||{x:-8.65,z:4.2,dropY:-.65};q.x=e.x-.38;q.z=e.z+.14;q.y=e.dropY??-.65;q.heading=Math.PI/2;q.ledge=true}return q}
 function contact(q,h,gap=.83){let d=Math.max(.001,near(q,h));if(d<.003){q.x=h.x+gap;q.z=h.z;return}q.x=h.x+(q.x-h.x)*gap/d;q.z=h.z+(q.z-h.z)*gap/d}
 function clip(q){if(q.ambient||q.dead||q.edge||q.seated||location==='road')return;q.x=C(q.x,-7.3,7.3);q.z=C(q.z,-24,24);for(const b of W.actorObstacles||[]){let x0=(b.minX??b.min?.x??Infinity)-.36,x1=(b.maxX??b.max?.x??-Infinity)+.36,z0=(b.minZ??b.min?.z??Infinity)-.36,z1=(b.maxZ??b.max?.z??-Infinity)+.36;if(q.x>x0&&q.x<x1&&q.z>z0&&q.z<z1){let ds=[q.x-x0,x1-q.x,q.z-z0,z1-q.z],i=ds.indexOf(Math.min(...ds));if(i===0)q.x=x0;else if(i===1)q.x=x1;else if(i===2)q.z=z0;else q.z=z1;}}}
 let cacheKey=null,bs=[],events=[],fatal=[],fatalKey='',last=null,disposed=false;
 function update({time=0,local=0,role='A',beats=[],choices={},choiceEffects={},cast={},scene:meta=null,dialogue=null,ending=null,outcome=null,fatalities=[]}={}){
  if(disposed)return {cameraHints:last};let changed=cacheKey!==beats;if(changed){cacheKey=beats;bs=beatList(beats)}let selected=chosenFatal(bs,choices,time).concat(fatalities||[]),fk=selected.map(f=>f.id).sort().join('|');if(changed||fk!==fatalKey){fatalKey=fk;fatal=fatalList(bs,selected);events=getActionEvents(bs,location,selected)}
  const b=atBeat(bs,time)||{},p=phase(b,time),k=TYPE(b),focus=FOCUS(b),bid=b.id,str=S(Math.min(p,1-p)*7),dead=Object.fromEntries(fatal.filter(f=>time>=f.at).map(f=>[f.target,f])),state=effects(choiceEffects),branch=(b.branch||[]).find(q=>choice(choices,q.choiceId)===q.optionId&&time>=(q.at??b.at)),st=branch?.staging||{},branchV=branch?S((time-(branch.at??b.at))/.7)*S((b.end-time)/.8):0;
  let pos={};for(const id of ids)pos[id]=id.startsWith('ambient')?ambiance(id,time,bs):basePosition(id,bs,time);
  for(const id of HERO)if(!pos[id])pos[id]={x:id==='A'?-1:1,y:0,z:0,heading:0,speed:0,distance:0};
  const guestCameos=Object.fromEntries(Object.entries(cast).filter(([id,c])=>id.startsWith('ambient')&&c?.cameo).map(([id,c])=>[id,c.cameo]));
  const action=events.filter(e=>e.kind==='strike'&&e.beatId===bid&&time>=e.time-1.25&&time<=e.time+1.15),burstAction=events.filter(e=>e.kind==='burst'&&e.beatId===bid&&time>=e.time-.95&&time<=e.time+.65),cameo=b.cameo;
  const knocked={};for(const e of events){if(e.kind!=='impact'||!e.knockdown||e.fatalId||!ENEMY.includes(e.target)||time<e.time||dead[e.target]||cast[e.target]?.cameo)continue;if(events.some(q=>q.time>e.time+.015&&eventsKinds.has(q.kind)&&(q.actor===e.target||q.target===e.target)))continue;knocked[e.target]=e;}
  function knockAnchor(e){let q=basePosition(e.target,bs,e.time),h=basePosition(e.actor,bs,e.time);contact(q,h,.93);q.heading=e.beatId==='b60'?Math.PI/2:yaw(q,h);return q;}
  if(['rescue','exchange','humor','tension','reveal','impact'].includes(k)){let a=pos.A,d=pos.B,x=(a.x+d.x)*.5,z=(a.z+d.z)*.5,v=str*.80;a.x=L(a.x,x-.64,v);d.x=L(d.x,x+.64,v);a.z=L(a.z,z-.08,v);d.z=L(d.z,z+.08,v)}
  if(['b10','b11','b18','b19'].includes(bid)&&pos.civilian){let q=pos.civilian,a=pos.A,u=['b11','b19'].includes(bid)?S(p/.6):0;q.x=a.x-.88-2*u;q.z=a.z+.72+u;q.heading=yaw(q,a)}
  if(bid==='b10'&&p>.69&&pos.enemy3){let q=pos.enemy3,a=pos.A,v=S((p-.69)/.20);q.x=L(q.x,a.x+.82,v);q.z=L(q.z,a.z+.27,v)}
  if(location==='terminal'&&pos.enemy1){
    const edgeBeat=bs.find(q=>q.id==='b37'),rescueBeat=bs.find(q=>q.id==='b40'),edgeStart=(edgeBeat?.at??(bs[0]?.at||0)+48)-11,edgeEnd=(rescueBeat?.end??bs.at(-1)?.end??620),e=W.platformEdge||{x:-8.65,z:4.2},u=S((time-edgeStart)/10.5),leave=S((time-(edgeEnd-8))/8);
    pos.B.x=L(pos.B.x,L(e.x+1.65,-4.4,leave),u);pos.B.z=L(pos.B.z,L(e.z+.04,11.8,leave),u);pos.A.x=L(pos.A.x,L(e.x+2.92,-2.8,leave),u);pos.A.z=L(pos.A.z,L(e.z+.42,12,leave),u);
    if(time>=edgeStart+8&&time<edgeEnd+.1){let v=S((time-(edgeStart+8))/2.5),spared=choice(choices,'c10')==='a'?S((time-(edgeEnd-10))/3.3):0;pos.enemy1.x=L(pos.enemy1.x,e.x+.44+.72*spared,v);pos.enemy1.z=L(pos.enemy1.z,e.z+.14+.58*spared,v);pos.enemy1.edge=true;}
  }
  if(location==='roof'){let r=W.storyProps?.relay||{x:1.1,z:15.6},relayStart=(bs.at(-1)?.end??(bs[0]?.at||0)+100)-44,u=S((time-relayStart)/12.5);for(let id of HERO){let q=pos[id];q.x=L(q.x,(r.x||1.1)+(id==='A'?-1.65:.89),u);q.z=L(q.z,(r.z||15.6)-(id==='A'?1.0:1.45),u);q.heading=angle(q.heading,0,u);q.speed*=1-u}}
  if(location==='terminal'){
    const ticket=terminalProps.ticketMachine,trolley=terminalProps.trolley,bench=terminalProps.bench,worker=terminalProps.workerAnchor;
    if(ticket?.root){ticket.root.visible=bid==='b61';if(ticket.blinkLight)ticket.blinkLight.visible=bid==='b61'&&Math.sin(time*8.6)>.15;if(bid==='b61'){const target=ticket.anchor||[-3.12,1.18,4.5],u=S(p/.25)*S((1-p)/.25),q=pos.B;q.x=L(q.x,target[0]-.51,u);q.z=L(q.z,target[2],u);q.heading=angle(q.heading,Math.PI/2,u);q.speed*=1-u;}}
    if(trolley?.root){const a=trolley.start||[-4.9,0,8.5],d=trolley.end||[-6.8,0,9],from=bs.find(q=>q.id==='b62'),u=from?S((time-from.at-(from.end-from.at)*.20)/((from.end-from.at)*.52)):0,o=trolley.root;o.visible=!!from&&time>=from.at&&time<=(bs.find(q=>q.id==='b64')?.end??from.end+8);
      o.position.set(L(a[0],d[0],u),L(a[1],d[1],u),L(a[2],d[2],u));const dir=Math.atan2(d[0]-a[0],d[2]-a[2]);o.rotation.y=dir;o.updateWorldMatrix(true,true);for(let w of trolley.wheels||[])w.rotation.y=u*10;
      if(bid==='b62'){const g=o.localToWorld(new T.Vector3(...(trolley.grip||[0,1.03,-.45]))),v=S((p-.10)/.18)*S((.94-p)/.20),q=pos.A;
       q.x=L(q.x,g.x-Math.sin(dir)*.67,v);q.z=L(q.z,g.z-Math.cos(dir)*.67,v);q.heading=angle(q.heading,dir,v);q.speed=L(q.speed,.82,v);}
    }
    if(bench?.root){let a=bench.start||[-5,0,7.2],d=bench.end||[-3.8,0,7.2],from=bs.find(q=>q.id==='b64'),u=from?S((time-from.at-(from.end-from.at)*.12)/((from.end-from.at)*.48)):0,o=bench.root;o.visible=!!from&&time>=from.at&&time<from.end+3.0;
      o.position.set(L(a[0],d[0],u),L(a[1],d[1],u)+Math.sin(Math.PI*u)*.16,L(a[2],d[2],u));const origin=propInitial.get(o);if(origin)o.quaternion.copy(origin.quaternion);o.rotateZ(.20*Math.sin(Math.PI*u));o.updateWorldMatrix(true,true);
      if(bid==='b64'){const g=o.localToWorld(new T.Vector3(...(bench.grip||[0,.60,0]))),v=S(p/.22)*S((1-p)/.24),q=pos.A;q.x=L(q.x,g.x-.66,v);q.z=L(q.z,g.z+.22,v);q.heading=angle(q.heading,Math.atan2(g.x-q.x,g.z-q.z),v);q.speed=L(q.speed,.45,v)}
    }
    if(worker&&pos.civilian){const from=bs.find(q=>q.id==='b64'),show=from&&time>=from.at&&time<from.end+2.6,u=from?S((time-from.end+.6)/2.8):0;
     if(show){let q=pos.civilian;q.x=worker[0]+1.55*u;q.z=worker[2]+2.5*u;q.y=worker[1]||0;q.heading=Math.PI*.10;q.speed=u>0?1.15:0;q.worker=true;const v=bid==='b64'?S(p/.20)*S((1-p)/.24):0,h=pos.B;h.x=L(h.x,worker[0]-.66,v);h.z=L(h.z,worker[2]-.30,v);h.heading=angle(h.heading,Math.atan2(worker[0]-h.x,worker[2]-h.z),v);h.speed*=1-v;}
    }
  }
  let glideHint=null;
  if(location==='roof'&&bs.some(q=>q.id==='b65')){
   const panel=roofProps.roofPanel||roofProps.loosePanel,vent=roofProps.roofVent||roofProps.fallenVent,sign=roofProps.roofSnag||roofProps.snagSign,platform=roofProps.glidePlatforms||{},spider=guestCameos.ambient1;
   if(panel?.root&&spider){let o=panel.root,a=panel.start||[5.3,.50,18.5],d=panel.end||[6.1,.10,18.5],age=time-spider.revealAt,u=S((age-.35)/1.70);o.visible=bid==='b66'&&age>=-.15&&age<4.6;o.position.set(L(a[0],d[0],u),L(a[1],d[1],u)+Math.sin(Math.PI*u)*.27,L(a[2],d[2],u));let original=propInitial.get(o);if(original)o.quaternion.copy(original.quaternion);o.rotateZ(.24*Math.sin(Math.PI*u));o.updateWorldMatrix(true,true);
     if(pos.ambient1&&age>=0&&age<4.6){let q=pos.ambient1;q.x=o.position.x-.72;q.z=o.position.z;q.heading=Math.PI/2;q.speed=0;}
   }
   if(['b65','b70','b72','b75','b77','b79','b80','b82'].includes(bid)){let q=pos.enemy3,h=pos.A;if(q&&!dead.enemy3){let v=S(Math.min(p,1-p)*5);q.x=L(q.x,C(h.x+3.1,-6.7,6.7),v);q.z=L(q.z,C(h.z+2.9,-22,22),v);q.heading=yaw(q,h);q.speed=Math.max(q.speed,1.3*v);q.goblinRoute=true;}}
   if(bid==='b68'){
    const a=pos.A,d=pos.B,lt=time-b.at,top=platform.topY??.45,approach=platform.approach||[-.5,top,12.1],launch=platform.launch||[-.5,top,9.7],land=platform.land||[-.5,top,7.2],exit=platform.exit||[-.5,0,3],sideX=platform.sideX??2.3;let x,z,y=0,gl=0,air=0;
    if(lt<2.4){let u=S(lt/2.4);x=L(-.5,approach[0],u);z=L(14.30,approach[2],u);y=top*C((14.25-z)/.85,0,1);}
    else if(lt<4.4){let u=S((lt-2.4)/2);x=L(approach[0],launch[0],u);z=L(approach[2],launch[2],u);y=top;}
    else if(lt<7.2){let u=C((lt-4.4)/2.8,0,1);x=L(launch[0],land[0],S(u));z=L(launch[2],land[2],S(u));y=top+1.12*Math.pow(Math.sin(Math.PI*u),2);gl=Math.pow(Math.sin(Math.PI*u),.85);air=u;glideHint={actor:'A',position:[x,y,z],target:[land[0],top,land[2]],progress:u};}
    else if(lt<10.8){let u=S((lt-7.2)/3.6);x=L(land[0],exit[0],u);z=L(land[2],exit[2]+.9,u);y=top;}
    else{let u=S((lt-10.8)/3.2);x=exit[0];z=L(exit[2]+.9,exit[2]-.25,u);y=top*C((z-2.80)/.87,0,1);}
    const edgeEase=S(lt/.65)*S((14-lt)/.65),baseHeading=a.heading;a.x=x;a.z=z;a.y=y;a.heading=angle(baseHeading,Math.PI,edgeEase);a.speed=(lt<2.4?1.1:lt<7.2?1.7:1.0)*edgeEase;a.gliding=!!glideHint;a.glideAmount=gl;
    const bu=S(lt/14),sideBlend=S(lt/2.0)*S((14-lt)/2.0);d.x=L(1.60,sideX,sideBlend);d.z=L(14.06,2.51,bu);d.heading=angle(d.heading,Math.PI,edgeEase);d.speed=1.5*edgeEase;d.y=0;
   }
   if(vent?.root){let o=vent.root,a=vent.start||[-2.5,.20,3.8],d=vent.end||[-3.8,.20,3.8],beat=bs.find(q=>q.id==='b69'),u=beat?S((time-beat.at-(beat.end-beat.at)*.20)/((beat.end-beat.at)*.55)):0;o.visible=!!beat&&time>=beat.at&&time<beat.end+4;o.position.set(L(a[0],d[0],u),L(a[1],d[1],u)+Math.sin(Math.PI*u)*.16,L(a[2],d[2],u));let orig=propInitial.get(o);if(orig)o.quaternion.copy(orig.quaternion);o.rotateZ(.16*Math.sin(Math.PI*u));o.updateWorldMatrix(true,true);
     if(bid==='b69'){let h=pos.A,g=o.localToWorld(new T.Vector3(...(vent.grip||[0,.62,0]))),v=S(p/.23)*S((1-p)/.25);h.x=L(h.x,g.x+.69,v);h.z=L(h.z,g.z+.24,v);h.heading=angle(h.heading,Math.atan2(g.x-h.x,g.z-h.z),v);h.speed=L(h.speed,.48,v);}
   }
   if(pos.civilian&&['b69','b70'].includes(bid)){let beat=bs.find(q=>q.id==='b69'),anchor=roofProps.roofWorkerAnchor||roofProps.civilianAnchor||[-2.2,0,2.7],age=time-(beat?.end||803),q=pos.civilian;if(bid==='b69'||age<2.4){let u=S((age+.6)/2.7);q.x=anchor[0]+1.7*u;q.z=anchor[2]-1.8*u;q.y=anchor[1]||0;q.heading=Math.PI;q.roofRescue=true;q.speed=u>0?1.15:0;let h=pos.B,v=bid==='b69'?S(p/.20)*S((1-p)/.25):0;h.x=L(h.x,anchor[0]+.73,v);h.z=L(h.z,anchor[2]-.30,v);h.heading=angle(h.heading,Math.atan2(anchor[0]-h.x,anchor[2]-h.z),v);}}
   if(bid==='b71'&&sign){const a=pos.A,d=pos.B,g=sign.anchor||[3.8,1.02,-4.4],v=S(p/.22)*S((1-p)/.23);a.x=L(a.x,g[0],v);a.z=L(a.z,g[2]-.48,v);a.heading=angle(a.heading,Math.PI,v);a.speed*=1-v;d.x=L(d.x,g[0]-1.20,v);d.z=L(d.z,g[2]-.18,v);d.heading=angle(d.heading,Math.PI/2,v);d.speed*=1-v;}
   if(bid==='b73'){let v=S(Math.min(p,1-p)*6);for(let id of HERO){pos[id].heading=angle(pos[id].heading,-Math.PI/2,v);pos[id].speed*=1-v;}}
   roofCover.visible=bid==='b80';if(roofCover.visible){roofCover.position.set(4.5,0,-8.6);roofCover.rotation.y=.12;let v=S(Math.min(p,1-p)*6);pos.A.x=L(pos.A.x,2.75,v);pos.A.z=L(pos.A.z,-9.02,v);pos.B.x=L(pos.B.x,3.90,v);pos.B.z=L(pos.B.z,-8.50,v);for(let id of HERO)pos[id].speed*=1-v;}
   if(bid==='b81'){let u=S(Math.min(p,1-p)*5),a=pos.A,d=pos.B,x=(a.x+d.x)*.5,z=(a.z+d.z)*.5;a.x=L(a.x,x-.58,u);d.x=L(d.x,x+.58,u);a.z=L(a.z,z-.10,u);d.z=L(d.z,z+.16,u);a.heading=angle(a.heading,yaw(a,d),u);d.heading=angle(d.heading,yaw(d,a),u);a.speed*=1-u;d.speed*=1-u;}
   /* b83 uses the same continuous end-relative relay approach as the following finale. */
  }else roofCover.visible=false;
  for(const e of action){let h=pos[e.actor],q=pos[e.target];if(!h||!q||dead[e.target])continue;let age=time-e.time,w=S((age+1.25)/.85)*S((1.15-age)/.72),target={...q};contact(target,h,.83+.27*S((age-.12)/.65));q.x=L(q.x,target.x,w);q.z=L(q.z,target.z,w);q.heading=yaw(q,h)}
  for(const e of burstAction){let q=pos[e.actor],h=pos[e.target];if(!q||!h||dead[e.actor]||knocked[e.actor]||action.some(s=>s.target===e.actor&&Math.abs(time-s.time)<.42))continue;
    let age=time-e.time,w=S((age+.95)/.54)*S((.65-age)/.36),dir=e.actor==='enemy2'?-1:1,tx=C(h.x+dir*2.75,-7.0,7.0),tz=C(h.z+1.35,-22.8,22.8);q.x=L(q.x,tx,w);q.z=L(q.z,tz,w);q.heading=yaw(q,h);}
  for(const f of fatal){if(time<f.at-.95)continue;let q=pos[f.target],a=fatalAnchor(f,bs);if(!q)continue;let u=S((time-f.at+.95)/.95);q.x=L(q.x,a.ledge&&time<f.at?(W.platformEdge?.x??-8.65)+.23:a.x,u);q.z=L(q.z,a.z,u);q.heading=angle(q.heading,a.heading,u);q.speed*=1-u;q.dead=!!dead[f.target];q.edge=a.ledge;}
  for(const [id,e] of Object.entries(knocked)){let q=pos[id],a=knockAnchor(e),v=S((time-e.time)/.55);if(!q)continue;q.x=L(q.x,a.x,v);q.z=L(q.z,a.z,v);q.heading=angle(q.heading,a.heading,v);q.speed*=1-v;q.knocked=true;}
  if(cameo&&pos[cameo.actor]&&!guestCameos[cameo.actor]&&time>=cameo.revealAt-.6&&time<cameo.revealAt+3.1&&!['split','twoface','green-giant'].includes(cameo.style)&&!action.some(e=>e.target===cameo.actor&&Math.abs(time-e.time)<.6)){let q=pos[cameo.actor],a=pos.A,v=S((time-cameo.revealAt+.6)/.6)*S((cameo.revealAt+3.1-time)/.8);q.x=L(q.x,a.x+2.8,v);q.z=L(q.z,a.z+1.4,v);q.heading=yaw(q,a)}
  for(const [id,c] of Object.entries(guestCameos)){let q=pos[id];if(!q)continue;const age=time-c.revealAt;q.guest=true;q.guestAge=age;q.guestStyle=c.style;q.visible=age>=0&&age<(c.style==='spider-man'?5.4:4.6);q.speed=0;q.ambientType='tension';
    if(c.style==='streamer-parody'){q.x=-3.0;q.z=5.85;q.heading=yaw(q,pos.B);}
    else if(c.style==='spider-man'&&location==='roof'&&(roofProps.roofPanel||roofProps.loosePanel)?.root){let o=(roofProps.roofPanel||roofProps.loosePanel).root;q.x=o.position.x-.72;q.z=o.position.z;q.heading=Math.PI/2;}
    else{const center={x:(pos.A.x+pos.B.x)/2,z:(pos.A.z+pos.B.z)/2};let side=c.style==='madagascar-penguin'?-1:1;q.x=C(center.x+side*2.85,-6.7,6.7);q.z=C(center.z+1.45,-22,22);q.heading=yaw(q,center);}
  }
  let vehicleHint=location==='road'?road(pos,time,b,p,bs,fatal):location==='terminal'?terminal(pos,b,p):null;
  const giant=location==='road'&&cast.civilian?.cameo?.style==='green-giant',giantCue=giant?cast.civilian.cameo:null,giantAge=giant?time-giantCue.revealAt:-100,giantBarrier=W.storyProps?.giantBarrier||W.giantBarrier;
  if(giant&&pos.civilian){let q=pos.civilian,u=S((giantAge-.30)/1.80);q.x=L(3.12,3.98,u);q.z=43.45;q.heading=Math.PI/2;q.speed=giantAge>.30&&giantAge<2.1?.45:0;q.y=0;}
  if(giantBarrier?.root){let a=giantBarrier.start||[3.9,.55,43.5],d=giantBarrier.end||[4.72,.55,43.50],u=S((giantAge-.30)/1.80),q=giantBarrier.root;q.position.set(L(a[0],d[0],u),L(a[1],d[1],u)+Math.sin(Math.PI*u)*.43,L(a[2],d[2],u));q.rotation.z=-.42*Math.sin(Math.PI*u);q.updateWorldMatrix(true,true);}
  if(location==='street'&&pass?.root&&['b09','b13'].includes(bid))place(pass,6.1,bid==='b09'?L(-28,25,S(p)):L(25,-28,S(p)),bid==='b09'?0:Math.PI,0,p*50,true);
  if(location==='roof'&&roofProps.glidePlatforms&&bid!=='b68'){for(const id of ids){let q=pos[id];if(q.ambient||q.dead||q.edge||q.gliding||!HERO.includes(id)&&!ENEMY.includes(id))continue;
    const z=q.z,inside=z>=2.35&&z<=14.70,bridge=bid==='b67'?S((1-p)/.30):bid==='b69'?S(p/.20):1,finalFade=S(((bs.at(-1)?.end??900)-41-time)/5),wz=inside?S(Math.min(z-2.35,14.70-z)/1.55)*bridge*finalFade:0;
    if(wz>.001){let sameLeft=['b69','b70','b72','b73','b74','b75','b76','b77','b78','b82','b83'].includes(bid),sameRight=['b66','b67'].includes(bid),side=id==='enemy2'||id==='A'?-1:1;if(sameLeft&&(HERO.includes(id)||id==='enemy3'))side=-1;if(sameRight&&(HERO.includes(id)||id==='enemy3'))side=1;let edge=side<0?(sameLeft&&id==='A'&&!['b69'].includes(bid)?-3.10:-2.14):(sameRight&&id==='B'?2.17:1.13);if(bid==='b69'&&id==='A')edge=-2.03;if(bid==='b70'&&id==='A')edge=L(-2.03,-3.10,S(p/.22));let target=side<0?Math.min(q.x,edge):Math.max(q.x,edge);q.x=L(q.x,target,wz);}if(finalFade<1&&HERO.includes(id)){let deck=0;for(const [lo,hi] of [[3.7,7.5],[9.6,13.4]])deck=Math.max(deck,S((z-lo+.42)/.42)*S((hi+.42-z)/.42));const nearX=S((1.35-Math.abs(q.x+.50))/.28);if(deck>0&&nearX>0)q.y=Math.max(q.y,(roofProps.glidePlatforms.topY??.45)*deck*nearX*(1-finalFade));}
}}
  for(let id of ids)clip(pos[id]);
  // Last contact correction after scenic avoidance keeps the filmed palms
  // near their actual performer. Search only architectural floor positions,
  // not any combat simulation.
  for(const e of action){let h=pos[e.actor],q=pos[e.target],age=time-e.time;if(!h||!q||dead[e.target]||Math.abs(age)>.43)continue;let goal=.83+.27*S((age-.12)/.65),baseYaw=yaw(h,q),best=null;
    for(let i=0;i<9;i++){let a=baseYaw+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/4,z=h.z+Math.cos(a)*goal,x=h.x+Math.sin(a)*goal,candidate={x,z};clip(candidate);if(Math.hypot(candidate.x-x,candidate.z-z)>.06)continue;let deck=location==='roof'&&roofProps.glidePlatforms&&((candidate.z>=3.6&&candidate.z<=7.65)||(candidate.z>=9.45&&candidate.z<=13.55))&&Math.abs(candidate.x+.50)<1.50;if(deck)continue;best=candidate;break;}if(!best){best={...q};contact(best,h,goal);}const v=S((.43-Math.abs(age))/.18);q.x=L(q.x,best.x,v);q.z=L(q.z,best.z,v);q.heading=yaw(q,h);}
  if(!pos.A.seated&&!pos.B.seated&&location!=='road'){let a=pos.A,d=pos.B,dx=d.x-a.x,dz=d.z-a.z,dist=Math.hypot(dx,dz);if(dist<.96){let x=(a.x+d.x)*.5,z=(a.z+d.z)*.5,nx=dist>.15?dx/dist:1,nz=dist>.15?dz/dist:0;a.x=x-.49*nx;a.z=z-.49*nz;d.x=x+.49*nx;d.z=z+.49*nz;}}
  for(const id of ids){
    let r=rigs[id],q=pos[id],hero=HERO.includes(id),enemy=ENEMY.includes(id),c=cast[id]?.cameo||meta?.cast?.[id]?.cameo,ev=action.find(e=>e.actor===id||e.target===id),burstEv=burstAction.find(e=>e.actor===id||e.target===id);
    reset(r,base[id]);r.root.position.set(q.x,q.seated?q.y:base[id].y+(q.y||0),q.z);r.root.rotation.y=q.heading;
    let visible=hero||q.ambient&&q.visible||enemy&&location!=='road'&&(['clash','cover','impact'].includes(k)||['pursuit','escape'].includes(k)&&id==='enemy1'&&p>.44||['b37','b39','b40'].includes(bid)&&id==='enemy1')||id==='civilian'&&['b10','b11','b18','b19'].includes(bid)||id==='enemy3'&&bid==='b10'&&p>.70||events.some(e=>eventsKinds.has(e.kind)&&(e.actor===id||e.target===id)&&Math.abs(time-e.time)<.70)&&location!=='road'||!!dead[id]||fatal.some(f=>f.target===id&&Math.abs(time-f.at)<.95);
    if(c&&time<c.revealAt&&!dead[id])visible=false;if(cameo?.actor===id&&time>=cameo.revealAt)visible=true;if(q.worker&&id==='civilian')visible=true;if(q.roofRescue&&id==='civilian')visible=true;if(q.goblinRoute&&id==='enemy3')visible=true;if(knocked[id])visible=true;if(q.guest)visible=q.visible;if(giant&&id==='civilian')visible=giantAge>=0&&giantAge<4.6;r.root.visible=!!visible;
    let hit=0;for(let e of events){let age=time-e.time;if(e.kind==='impact'&&e.target===id&&age>=0&&age<1.32||q.seated&&e.kind==='vehicle'&&e.beatId==='b26'&&age>=0&&age<1.32)hit=Math.max(hit,(1-age/1.32)*S(age/.08))}
    const inj=hero?C((state['injury'+id]||0)/4,0,.8):0;
    if(q.seated){ridePose(r,q.mount,b,p,time,hit,id);r.root.rotation.copy(q.record.root.rotation);const roll=q.record.root.rotation.z;rotate(r,'torso',0,0,-roll*.43);rotate(r,'head',0,0,-roll*.15);}
    else{
      let facing=q.heading,propFacing=location==='terminal'&&(bid==='b61'&&id==='B'||bid==='b62'&&id==='A'||bid==='b64')||location==='roof'&&['b69','b71','b73'].includes(bid);
      // A transport dismount has an explicitly blended mount/path heading;
      // dialogue gestures never abruptly turn that pose toward the partner.
      if(location!=='road'&&!q.poseBridge){
       if(hero&&b.cameraMode==='firstPerson'&&['clash','cover','rescue'].includes(k)){let target=pos[k==='rescue'?OPP(id):'enemy3'];if(target)facing=location==='roof'&&k!=='rescue'?blendYaw(facing,yaw(q,target),str*.76,id==='A'?1:-1):angle(facing,yaw(q,target),str*.76);}
       else if(hero&&!propFacing&&['rescue','exchange','humor','tension','reveal'].includes(k))facing=angle(facing,yaw(q,pos[OPP(id)]),str*.72);
       const cues=[];for(let e of action){if(e.actor!==id&&e.target!==id)continue;let target=pos[e.actor===id?e.target:e.actor],w=S((time-e.time+1.25)/.6)*S((e.time+1.15-time)/.45);if(target)cues.push({yaw:yaw(q,target),w});}
       for(let e of burstAction){if(e.actor!==id&&e.target!==id)continue;let target=pos[e.actor===id?e.target:e.actor],w=S((time-e.time+.95)/.45)*S((e.time+.65-time)/.36);if(target)cues.push({yaw:yaw(q,target),w:w*.72});}
       // Smooth overlapping cues, avoiding hard replacement of one event
       // by a second actor at the boundary of its anticipation window.
       for(const cue of cues)facing=blendYaw(facing,cue.yaw,cue.w,id==='A'||id==='enemy2'?-1:1);
       // In the authored 90-second POV passage, performers acknowledge their
       // partner with their actual body orientation, not a detached camera.
       // During travel the hips retain the route; shoulders orient into the
       // companion side. Existing contact/prop cues retain the stronger turn.
       if(hero&&location==='roof'&&b.cameraMode==='firstPerson'){
        const side=id==='A'?1:-1;
        if(POV_RUN.has(bid)){facing=blendYaw(facing,yaw(q,pos[OPP(id)]),str*.58*travelGlance(bid,p,id),side);}
        else if(['b76','b78','b80'].includes(bid)){
         const own=cues.reduce((m,c)=>Math.max(m,c.w),0);
         if(bid==='b80')facing=blendYaw(facing,yaw(q,pos[OPP(id)]),str*.64*(1-own),side);
         for(const e of [...action,...burstAction]){if(e.actor===id||e.target===id)continue;const subject=pos[eventSubject(e,id)];if(!subject)continue;
          const age=time-e.time,w=S((age+.95)/.55)*S((.65-age)/.43)*str*.84*(1-own);facing=blendYaw(facing,yaw(q,subject),w,side);
         }
        }
       }
      }
      r.root.rotation.y=facing;
      footPose(T,r,id,q.ambient?{type:q.ambientType}:b,p,time,q.speed,q.distance,hit,inj);
      if(hero&&id==='A'&&location==='roof'&&b.cameraMode==='firstPerson'&&POV_RUN.has(bid)){
       // Higher compact running palms belong to the same rig and swing with
       // its travelled distance; no floating or camera-only limbs.
       const stride=Math.sin(q.distance/1.05*TAU+id.charCodeAt(0)),lift=str*S(q.speed/.55);
       for(const side of ['L','R']){const sign=side==='L'?-1:1;arm(T,r,side,point(T,r,'torso',[sign*.255,.31+sign*.055*stride,.49+sign*.075*stride]),lift*.83,true);}
      }
      if(q.ambient&&q.panic){
       // Independently authored crowd reactions: look over a shoulder, shield
       // the face, or hurry with elbows tucked. No new actors or clocks.
       const v=q.panic,variant=Number(id.slice(7))%3;
       if(variant===1){rotate(r,'head',.10*v,.44*v);rotate(r,'upperArmL',-.42*v,0,-.17*v);rotate(r,'lowerArmL',-.48*v);}
       else if(variant===2){rotate(r,'head',.16*v,-.30*v);rotate(r,'upperArmR',-.60*v,0,.18*v);rotate(r,'lowerArmR',-.72*v);}
       else{rotate(r,'head',.11*v,-.18*v);rotate(r,'torso',.10*v,0,-.09*v);for(const side of ['L','R']){rotate(r,'upperArm'+side,-.21*v,0,(side==='L'?-1:1)*.08*v);rotate(r,'lowerArm'+side,-.29*v);}}
      }
      if(q.gliding&&id==='A'){let v=q.glideAmount,walkQ=Object.fromEntries(joints.filter(j=>r[j]?.quaternion).map(j=>[j,r[j].quaternion.clone()]));reset(r,base[id]);r.root.rotation.x=.46*v;rotate(r,'torso',.30,0,.045*Math.sin(time));rotate(r,'head',-.34,.03*Math.sin(time));for(let side of ['L','R']){rotate(r,'upperArm'+side,-.62,0,side==='L'?-1.30:1.30);rotate(r,'lowerArm'+side,-.24);rotate(r,'thigh'+side,side==='L'?-.88:-.69);rotate(r,'shin'+side,side==='L'?.92:.76)}for(let [j,qq] of Object.entries(walkQ))r[j].quaternion.slerp(qq,1-v);}
      const bridge=q.poseBridge,blend=bridge?.amount||0;if(blend>0){const walk=Object.fromEntries(joints.filter(j=>r[j]?.quaternion).map(j=>[j,r[j].quaternion.clone()]));reset(r,base[id]);ridePose(r,bridge.kind,b,p,time,hit,id);for(let [j,qq] of Object.entries(walk))r[j].quaternion.slerp(qq,1-blend);}
      let sy=sampledFootY(T,r,base[id].footSamples),rest=base[id].actualSole;if(!Number.isFinite(sy)||!Number.isFinite(rest)){sy=soleY(T,r);rest=base[id].sole;}if(Number.isFinite(sy)&&Number.isFinite(rest)){const ground=(location==='dock'||location==='street'||location==='road')?.010:.012;r.root.position.y+=C(ground+(q.y||0)-sy,-.44,.32)*(1-blend)*(q.gliding?0:1);}
    }
    let knock=events.filter(e=>e.knockdown&&e.target===id&&!e.fatalId&&time>=e.time&&time<e.time+2.2).at(-1);
    if(knock&&!dead[id]){
      // An intermediate stumble recovers before the very same pre-existing
      // counter-light cue; a final authored knockdown still stays down below.
      const age=time-knock.time,counter=events.find(e=>e.kind==='burst'&&e.actor===id&&e.time>knock.time&&e.time<knock.time+2.2),rise=counter?S((time-counter.time+.62)/.54):0;
      const v=S(age/.45)*S((2.2-age)/.7)*(1-rise),style=knock.style,sign=id==='enemy2'?-1:1;
      const roll=style==='agile'?.78:style==='grapple'?.80:style==='sweep'?1.09:style==='heavy'?1.00:1.12;
      r.root.rotation.z+=sign*roll*v;r.root.position.y-=.15*v;
      rotate(r,'thighL',-.33*v);rotate(r,'shinL',.55*v);rotate(r,'upperArmR',-.50*v,0,.40*v);
      if(style==='heavy'){rotate(r,'torso',-.18*v,0,.08*v);rotate(r,'head',-.12*v);rotate(r,'upperArmL',-.27*v,0,-.28*v);rotate(r,'lowerArmL',-.29*v);}
      else if(style==='agile'){rotate(r,'torso',-.08*v,sign*.25*v,-sign*.10*v);rotate(r,'head',-.07*v,-sign*.16*v);rotate(r,'upperArmL',-.46*v,0,-.26*v);rotate(r,'lowerArmL',-.45*v);}
      else if(style==='grapple'){rotate(r,'torso',.16*v,-sign*.14*v);rotate(r,'head',.10*v);for(const side of ['L','R']){rotate(r,'upperArm'+side,-.28*v,0,(side==='L'?-1:1)*.16*v);rotate(r,'lowerArm'+side,-.48*v);}}
      else if(style==='sweep'){rotate(r,'torso',.10*v,0,sign*.14*v);rotate(r,'upperArmL',-.12*v,0,-.64*v);rotate(r,'upperArmR',.22*v,0,.35*v);rotate(r,'lowerArmL',-.23*v);}
      else if(style==='shove'){rotate(r,'torso',-.20*v);rotate(r,'head',-.12*v);rotate(r,'upperArmL',-.45*v,0,-.35*v);rotate(r,'lowerArmL',-.23*v);}
      if(r.prop)r.prop.visible=v<.18;
    }
    if(knocked[id]&&!dead[id]){const e=knocked[id],q=knockAnchor(e),v=S((time-e.time)/.55);for(let [j,rot] of Object.entries(base[id].q))r[j].quaternion.slerp(rot,v);if(v>=1){r.root.position.set(q.x,base[id].y+.20,q.z);r.root.rotation.set(0,q.heading,(id==='enemy2'?-1:1)*Math.PI*.5);}else{r.root.position.set(L(r.root.position.x,q.x,v),L(r.root.position.y,base[id].y+.20,v),L(r.root.position.z,q.z,v));r.root.rotation.y=angle(r.root.rotation.y,q.heading,v);r.root.rotation.z=(id==='enemy2'?-1:1)*Math.PI*.5*v;}rotate(r,'torso',.10*v);rotate(r,'head',.08*v);rotate(r,'thighL',-.18*v,0,.06*v);rotate(r,'shinL',.21*v);rotate(r,'upperArmL',-.33*v,0,-.55*v);rotate(r,'upperArmR',-.16*v,0,.28*v);if(r.prop)r.prop.visible=false;}
    if(dead[id]){let f=dead[id],a=fatalAnchor(f,bs),v=S((time-f.at)/.78);for(let [j,rot] of Object.entries(base[id].q))r[j].quaternion.slerp(rot,v);r.root.position.set(a.ledge?L((W.platformEdge?.x??-8.65)+.23,a.x,v):a.x,L(base[id].y,(a.y||0)+.24,v),a.z);r.root.rotation.set(0,a.heading,(id==='enemy2'?-1:1)*Math.PI*.5*v);rotate(r,'torso',.15*v);rotate(r,'thighL',-.19*v,0,.11*v);rotate(r,'shinL',.21*v);rotate(r,'upperArmL',-.38*v,0,-.54*v);rotate(r,'upperArmR',-.17*v,0,.29*v);if(r.prop)r.prop.visible=false;}
    if(hero&&id==='B'&&!q.seated){let vlt=events.find(e=>e.kind==='vault'&&Math.abs(time-e.time)<.75);if(vlt){let u=Math.sin(C((time-vlt.time+.75)/1.5,0,1)*Math.PI);r.root.position.y+=.21*u;rotate(r,'thighL',-.75*u);rotate(r,'shinL',.82*u);rotate(r,'thighR',.20*u);rotate(r,'head',-.14*u)}}
    if(cameo?.actor===id&&time>=cameo.revealAt&&!dead[id]&&cameo.style!=='green-giant'){let v=S((time-cameo.revealAt)/.32)*S((cameo.revealAt+2.8-time)/.6);rotate(r,'torso',-.08*v,0,.19*v);rotate(r,'head',-.18*v,.30*v,-.12*v);rotate(r,'upperArmL',-.58*v,0,-.64*v);rotate(r,'lowerArmL',-.84*v)}
    if(r.root.visible)performances[id].sample(time,q.speed,dead[id]?1-S((time-dead[id].at)/.78):1);
    if(typeof r.updateCape==='function')looseCape(r,id,q,b,p,time,ev,location);
    let count=(dead[id]?3:0)+events.filter(e=>e.kind==='impact'&&e.mark&&e.target===id&&e.time<=time&&!(visualGuest&&e.beatId==='b60'&&id==='enemy3')).length+Math.ceil(inj*2);for(let j=0;j<marks[id].length;j++)marks[id][j].visible=j<count;
  }
  // A nonviolent roadside cameo clears a theatrical prop while the riders pass.
  // Its state is driven by the existing reveal clock and is fully seekable.
  if(giant&&giantAge>=0&&giantAge<4.6&&rigs.civilian){
    let r=rigs.civilian,u=S(giantAge/.50)*S((4.6-giantAge)/.8),crouch=S(giantAge/.48)*S((2.85-giantAge)/.68);
    reset(r,base.civilian);r.root.position.y=base.civilian.y;r.root.rotation.y=Math.PI/2;
    rotate(r,'torso',.46*crouch,0,-.025*u);rotate(r,'head',-.25*crouch,-.10*u);
    rotate(r,'thighL',-1.10*crouch);rotate(r,'thighR',-1.10*crouch);rotate(r,'shinL',1.10*crouch);rotate(r,'shinR',1.10*crouch);
    let sy=actualFootY(T,r),rest=base.civilian.actualSole;if(!Number.isFinite(sy)||!Number.isFinite(rest)){sy=soleY(T,r);rest=base.civilian.sole;}if(Number.isFinite(sy)&&Number.isFinite(rest))r.root.position.y+=C(rest-sy,-.75,.35);
    if(giantBarrier?.root&&giantAge<2.85){let q=giantBarrier.root.getWorldPosition(V());for(let side of ['L','R'])arm(T,r,side,q.clone().add(new T.Vector3(-.18,.18,side==='L'?.26:-.26)),u,true);}
    else{rotate(r,'upperArmL',-.54*u,0,-.24*u);rotate(r,'upperArmR',-.44*u,0,.24*u);rotate(r,'lowerArmL',-.63*u);rotate(r,'lowerArmR',-.59*u);}if(r.prop)r.prop.visible=false;
  }
  for(const [id,c] of Object.entries(guestCameos)){const r=rigs[id],q=pos[id];if(!r?.root.visible||!q?.visible)continue;let age=q.guestAge,v=S(age/.45)*S(((c.style==='spider-man'?5.4:4.6)-age)/.85);if(c.style==='madagascar-penguin'){rotate(r,'head',-.13*v,.15*v,-.10*v);rotate(r,'upperArmR',-.85*v,0,.58*v);rotate(r,'lowerArmR',-.85*v);rotate(r,'upperArmL',-.20*v,0,-.25*v);}
    else if(c.style==='spider-man'){rotate(r,'torso',.10*v,0,.04*v);rotate(r,'head',-.06*v,.27*v);rotate(r,'upperArmR',-.80*v,0,.72*v);rotate(r,'lowerArmR',-.14*v);}
    else if(c.style==='streamer-parody'){rotate(r,'torso',-.07*v,0,.08*v);rotate(r,'head',-.10*v,.18*Math.sin(age*3)*v);let q=point(T,r,'head',[.09,.12,0]);arm(T,r,'R',q,v*.95,true);rotate(r,'upperArmL',-.42*v,0,-.22*v);rotate(r,'lowerArmL',-.62*v);}
    if(r.prop)r.prop.visible=false;
  }
  const a=rigs.A,d=rigs.B;if(a&&d){
   const owner=(beat,ph)=>{const id=beat?.id||'';return location==='street'?'A':location==='dock'&&id==='b08'&&ph>.47?'A':location==='warehouse'&&(id==='b17'||id==='b21'&&ph>.55||['b22','b23'].includes(id)||id==='b24'&&ph<.28)?'A':'B';};
   let carrier=owner(b,p),r=rigs[carrier],mix={A:carrier==='A'?1:0,B:carrier==='B'?1:0},anchor=point(T,r,'torso',[0,.18,.35]),heldFactor=1,transferMix=null,bi=bs.indexOf(b),before=bs[bi-1],after=bs[bi+1];
   // Explicit case handoffs, including a smooth over-beat transfer where
   // adjacent authored beats hand the same evidence to the other hero.
   if(['b08','b21','b24'].includes(bid)&&p>.28&&p<.56){let from=bid==='b24'?'A':'B',to=OPP(from),u=S((p-.28)/.28);transferMix={from,to,u,arc:Math.sin(u*Math.PI)*.35};}
   else if(before&&time-b.at<.32&&owner(before,1)!==carrier){let from=owner(before,1);transferMix={from,to:carrier,u:S((time-b.at+.32)/.64),arc:0};}
   else if(after&&b.end-time<.32&&owner(after,0)!==carrier){let to=owner(after,0);transferMix={from:carrier,to,u:S((time-b.end+.32)/.64),arc:0};}
   if(transferMix){let {from,to,u,arc}=transferMix;mix[from]=1-u;mix[to]=u;anchor=point(T,rigs[from],'torso',[0,.18,.35]).lerp(point(T,rigs[to],'torso',[0,.18,.35]),u);anchor.y+=arc;}
   const fpBlend=b.cameraMode==='firstPerson'&&['clash','cover'].includes(k)&&carrier==='B'?S(Math.min(p,1-p)*6):0,rideGesture=location==='road'&&pos.B.seated&&['b52','b55','b30'].includes(bid)?S((p-.12)/.20)*S((.88-p)/.20):0,oneHand=Math.max(fpBlend,rideGesture);
   if(oneHand)anchor.lerp(point(T,r,'torso',[-.25,.025,.13]),oneHand);
   caseObj.visible=true;
   if(['b02','b40'].includes(bid)&&p>.18&&p<.65){let u=S((p-.18)/.21),v=S((p-.50)/.15),drop=u*(1-v);anchor.y=L(anchor.y,.10,drop);anchor.z+=.55*drop;heldFactor=1-drop;}
   caseObj.position.copy(anchor);caseObj.rotation.set(-.14,r.root.rotation.y,-.08);
   for(let id of HERO){const performer=rigs[id];if(mix[id]<=0||id==='A'&&pos.A.seated)continue;let attacks=action.filter(e=>e.actor===id);
    for(let side of ['L','R']){let release=0;for(let e of attacks){let age=time-e.time,w=S((age+.84)/.34)*S((.80-age)/.31),activeSide=['agile','sweep'].includes(e.style)?'L':'R';release=Math.max(release,w*(side===activeSide?1:.75));}
      let q=anchor.clone().add(new T.Vector3(side==='L'?-.14:.14,0,-.012).applyAxisAngle(new T.Vector3(0,1,0),performer.root.rotation.y));
      let w=.94*mix[id]*heldFactor*(1-release)*(id==='B'&&side==='R'?1-oneHand:1);
      if(id==='B'&&side==='L'&&oneHand){q.lerp(anchor.clone().add(new T.Vector3(0,.07,0)),oneHand);}
      if(w>0)arm(T,performer,side,q,w,true);
    }
   }
   if(rideGesture){let palm=bid==='b52'?[.28,.37,.45]:bid==='b55'?[.50,.24+.09*Math.sin(time*4),.30]:[.30,.23,.49];arm(T,d,'R',point(T,d,'torso',palm),.90*rideGesture,true);rotate(d,'head',bid==='b52'?.13*rideGesture:0,bid==='b55'?-.25*rideGesture:.12*rideGesture);}
   ledger.visible=location!=='road'&&(['b15','b16','b17','b18','b19','b23','b35','b46'].includes(bid)||st.prop==='journal');if(ledger.visible){let owner=st.actor&&rigs[st.actor]?st.actor:'A',r=rigs[owner],hide=st.kind==='hideNote',q=point(T,r,'torso',hide?[.11,.04,.175]:[.17,.24,.43]);ledger.position.copy(q);ledger.rotation.set(hide?-.13:-.42,r.root.rotation.y+(hide?Math.PI:.05),hide?-.35:.12*Math.sin(time*2.5));ledger.scale.setScalar(hide?.78:1);arm(T,r,'R',q.clone().add(new T.Vector3(0,-.06,0)),.87*S((time-b.at)/.32)*S((b.end-time)/.32),true)}
   backup.visible=location==='road'&&['b31','b32'].includes(bid)||st.prop==='backup'||bid==='b33'&&choice(choices,'c08')==='a';
   if(backup.visible){let r=rigs[st.actor]||d,stow=st.kind==='stowBackup',signal=st.kind==='signalBackup',q;
    if(stow){q=caseObj.position.clone().add(new T.Vector3(.08,-.035,.035).applyAxisAngle(new T.Vector3(0,1,0),r.root.rotation.y));led.material.emissiveIntensity=.08;led.material.color.setHex(0x465350);backup.rotation.set(-.22,r.root.rotation.y,.28);}
    else{q=point(T,r,'torso',signal?[.24,.34,.40]:[.25,.25,.40]);led.material.emissiveIntensity=signal?3.5:.65;led.material.color.setHex(signal?0x8be3ab:0x547e7d);led.material.emissive.setHex(signal?0x55d88a:0x42a1a1);backup.rotation.set(-.16,r.root.rotation.y,signal?-.12:.15);}
    let normal=point(T,r,'torso',[.25,.25,.40]);if(stow||signal)q=normal.lerp(q,branchV);backup.position.copy(q);arm(T,r,'R',q.clone().add(new T.Vector3(0,-.015,0)),.94*S((time-b.at)/.32)*S((b.end-time)/.32),true);
   }
   cart.visible=bid==='b05'&&p>.04&&p<.97;if(cart.visible){let u=S((p-.05)/.88);cart.position.set(L(-7.3,7.3,u),0,(pos.A.z+pos.B.z)*.5+3.0);cart.rotation.y=Math.PI/2+.12*Math.sin(p*Math.PI);for(let w of cartWheels)w.rotation.y=u*30;}
   umbrella.visible=bid==='b11'&&p>.08&&p<.93;if(umbrella.visible){let q=point(T,d,'torso',[.28,.22,.46]),v=S((p-.16)/.23);umbrella.position.copy(q);umbrella.rotation.set(-.28+.50*Math.sin(p*TAU),d.root.rotation.y,.43*Math.sin(time*2.0));canopy.rotation.x=(v>.5?Math.PI:0)*S((p-.42)/.24);arm(T,d,'R',q.clone().add(new T.Vector3(0,-.20,0)),.9,true)}
   flag.visible=bid==='b43'&&p>.06&&p<.92;if(flag.visible){flag.position.copy(point(T,a,'torso',[0,.33,.32]));flag.rotation.set(.16*Math.sin(time*3),a.root.rotation.y,.24*Math.sin(time*2.4));drapeFlag(cloth,flagBase,time)}
   for(let i=0;i<papers.length;i++){let o=papers[i];o.visible=['b19','b22','b24'].includes(bid)&&p>.12&&p<.84;if(!o.visible)continue;let q=point(T,bid==='b19'?d:a,'torso',[0,.12,.33]),u=C((p-.12)*1.5,0,1),rad=(.28+.07*i)*Math.sin(Math.PI*u);o.position.set(q.x+Math.sin(i*2.4+time*.81)*rad,Math.max(.05,q.y+Math.cos(i*.72)*.43-u*.92),q.z+Math.cos(i*1.8+time*.63)*rad);const flutter=time*3.6+i*1.73;o.rotation.set(time*.8+i*.72+.24*Math.sin(flutter),time*1.17+i*2.1,time*.6+i+.16*Math.cos(flutter*.89));curlSheet(o.geometry,time,i)}
   glow.visible=bid==='b48'&&p>.72;const relay=W.storyProps?.relay;if(bid==='b48'&&relay){if(p>.45){let u=S((p-.45)/.28);caseObj.position.lerp(new T.Vector3(relay.x??1.1,1.08,(relay.z??15.6)-.68),u);}const opt=choice(choices,'c12');if(opt&&relay.setState)relay.setState(opt==='a'?'white':'green');}
   if(glow.visible){glow.position.copy(caseObj.position).add(new T.Vector3(0,.15,.035));glow.scale.setScalar(.085+.01*Math.sin(time*8));let white=choice(choices,'c12')==='a';glow.material.color.setHex(white?0xffeed4:0x74d5a5);glow.material.emissive.setHex(white?0xfff0d7:0x50c58a)}
   if(['b02','b21','b42','b43','b45','b47'].includes(bid)&&!pos.A.seated){let injured=['b02','b21','b42'].includes(bid)?'B':state.injuryA>state.injuryB?'A':'B',helper=OPP(injured);arm(T,rigs[helper],helper==='A'?'R':'L',point(T,rigs[injured],'torso',[injured==='A'?.20:-.20,.33,.06]),str*.84,true)}
   if(['b10','b18'].includes(bid)&&rigs.civilian)arm(T,a,'L',point(T,rigs.civilian,'torso',[.19,.25,.13]),str*.91,true);
   if(bid==='b40'&&rigs.enemy1&&!dead.enemy1)arm(T,d,'R',point(T,rigs.enemy1,'handL'),str*.82,true);
   if(st.actor&&rigs[st.actor]&&rigs[st.target]&&['assistHero','protectHero','bracePair','assistCivilian','protectCivilian','assistEnemy'].includes(st.kind)&&!dead[st.target]){let r=rigs[st.actor],t=rigs[st.target];if(st.kind==='bracePair'&&pos.A.seated){rotate(a,'torso',-.11*branchV);rotate(d,'torso',-.14*branchV);rotate(d,'head',-.07*branchV)}else{if(st.kind==='protectHero'&&pos.A.seated){rotate(a,'torso',.10*branchV,0,-.25*branchV);rotate(a,'head',.12*branchV,.32*branchV);rotate(d,'torso',-.07*branchV,0,.12*branchV)}arm(T,r,st.actor==='A'?'R':'L',point(T,t,'torso',[st.actor==='A'?-.17:.17,.28,.05]),branchV*.96,true);}}
  }
  if(location==='roof'&&a&&d){
   const panel=roofProps.roofPanel||roofProps.loosePanel,vent=roofProps.roofVent||roofProps.fallenVent,sign=roofProps.roofSnag||roofProps.snagSign;
   if(bid==='b66'&&panel?.root&&rigs.ambient1?.root.visible){let r=rigs.ambient1,age=time-(guestCameos.ambient1?.revealAt??756.2),v=S(age/.45)*S((2.8-age)/.60);if(age<2.8){let g=panel.grip||[0,.20,0],q=panel.root.localToWorld(new T.Vector3(...g));rotate(r,'torso',.37*v);rotate(r,'thighL',-.42*v);rotate(r,'thighR',-.40*v);rotate(r,'shinL',.65*v);rotate(r,'shinR',.62*v);let sy=soleY(T,r);if(Number.isFinite(sy))r.root.position.y+=C(base.ambient1.sole-sy,-.40,.25);for(let side of ['L','R'])arm(T,r,side,q.clone().add(new T.Vector3(0,0,side==='L'?.14:-.14)),v*.98,true);}}
   if(bid==='b67'||bid==='b71'){let v=S(Math.min(p,1-p)*6);if(bid==='b67'){rotate(a,'torso',.05*v,0,.09*Math.sin(time*5.2)*v);rotate(a,'upperArmL',-.35*v,0,-.55*v);rotate(a,'upperArmR',-.42*v,0,.55*v);rotate(d,'head',-.13*v,.25*v);}}
   if(bid==='b69'){let r=rigs.civilian,v=S(p/.22)*S((1-p)/.25);if(vent?.root){let g=vent.grip||[0,.62,0],q=vent.root.localToWorld(new T.Vector3(...g));rotate(a,'torso',.56*v);rotate(a,'thighL',-.44*v);rotate(a,'thighR',-.43*v);rotate(a,'shinL',.70*v);rotate(a,'shinR',.68*v);let sy=soleY(T,a);if(Number.isFinite(sy))a.root.position.y+=C(base.A.sole-sy,-.35,.20);for(let side of ['L','R'])arm(T,a,side,q.clone().add(new T.Vector3(0,.01,side==='L'?-.13:.13)),v*.96,true);}
    if(r?.root.visible){let rise=S((p-.20)/.48);rotate(r,'torso',.31*(1-rise));rotate(r,'thighL',-.45*(1-rise));rotate(r,'thighR',-.41*(1-rise));rotate(r,'shinL',.68*(1-rise));rotate(r,'shinR',.64*(1-rise));let sy=soleY(T,r);if(Number.isFinite(sy))r.root.position.y+=C(base.civilian.sole-sy,-.30,.25);arm(T,d,'L',point(T,r,'torso',[.15,.28,.10]),v*.94,true);rotate(r,'upperArmR',-.67*rise,0,.22*rise);}}
   if(bid==='b81'){let v=S((p-.06)/.19)*S((.96-p)/.24);rotate(d,'torso',.40*v,0,.21*v);rotate(d,'head',.14*v);rotate(d,'thighL',-.42*v);rotate(d,'thighR',-.34*v);rotate(d,'shinL',.70*v);rotate(d,'shinR',.58*v);let sy=sampledFootY(T,d,base.B.footSamples);if(Number.isFinite(sy))d.root.position.y+=C(.012-sy,-.32,.22);arm(T,a,'R',point(T,d,'torso',[-.20,.31,.06]),v*.96,true);rotate(a,'torso',.14*v,0,-.08*v);}
   if(bid==='b71'&&sign){let v=S((p-.15)/.20)*S((.90-p)/.24),cap=a.cape,attr=cap?.geometry?.attributes?.position;let q=null,g=sign.anchor||[3.8,1.02,-4.4],aim=new T.Vector3(...g);if(attr){let best=-1,min=Infinity,pt=new T.Vector3();for(let i=0;i<attr.count;i++){pt.fromBufferAttribute(attr,i);cap.localToWorld(pt);let d=pt.distanceToSquared(aim);if(d<min){min=d;best=i}}if(best>=0)q=cap.localToWorld(new T.Vector3(attr.getX(best),attr.getY(best),attr.getZ(best)));}if(!q)q=new T.Vector3(g[0]-.12,g[1]-.13,g[2]);rotate(a,'torso',-.10*v,0,.08*v);rotate(a,'head',.08*v,-.22*v);arm(T,d,'R',q,v*.95,true);}
  }
  if(location==='terminal'&&a&&d){
   if(bid==='b61'&&terminalProps.ticketMachine?.root){let q=terminalProps.ticketMachine.button||terminalProps.ticketMachine.anchor||[-3.12,1.18,4.5],v=S((p-.15)/.16)*S((.92-p)/.18);rotate(d,'head',-.12*v,.24*v,-.14*v);rotate(d,'torso',.23*v);arm(T,d,'R',new T.Vector3(...q),v*.99,true);}
   if(bid==='b62'&&terminalProps.trolley?.root){let o=terminalProps.trolley.root,g=terminalProps.trolley.grip||[0,1.03,-.45],v=S((p-.10)/.18)*S((.94-p)/.20);rotate(a,'torso',.25*v);rotate(a,'head',-.14*v);for(let side of ['L','R'])arm(T,a,side,o.localToWorld(new T.Vector3(g[0]+(side==='L'?-.14:.14),g[1],g[2])),v*.99,true)}
   if(bid==='b63'){let v=S(Math.min(p,1-p)*6);rotate(a,'head',.17*v,.25*v);rotate(d,'head',.18*v,-.12*v);arm(T,a,'R',caseObj.position.clone().add(new T.Vector3(-.12,.02,0)),v*.72,true);}
   if(bid==='b64'){let w=rigs.civilian,v=S(p/.22)*S((1-p)/.24),o=terminalProps.bench?.root;if(o){let q=o.localToWorld(new T.Vector3(...(terminalProps.bench.grip||[0,.60,0])));rotate(a,'torso',.53*v);rotate(a,'thighL',-.42*v);rotate(a,'thighR',-.40*v);rotate(a,'shinL',.68*v);rotate(a,'shinR',.66*v);let sy=soleY(T,a);if(Number.isFinite(sy)&&Number.isFinite(base.A.sole))a.root.position.y+=C(base.A.sole-sy,-.42,.25);for(let side of ['L','R'])arm(T,a,side,q.clone().add(new T.Vector3(0,.02,side==='L'?.12:-.12)),v*.99,true);}
    if(w&&w.root.visible){let rise=S((p-.20)/.48);rotate(w,'torso',.28*(1-rise));rotate(w,'thighL',-.48*(1-rise));rotate(w,'thighR',-.42*(1-rise));rotate(w,'shinL',.70*(1-rise));rotate(w,'shinR',.63*(1-rise));let sy=soleY(T,w);if(Number.isFinite(sy)&&Number.isFinite(base.civilian.sole))w.root.position.y+=C(base.civilian.sole-sy,-.32,.30);arm(T,d,'R',point(T,w,'torso',[-.18,.27,.12]),v*.94,true);rotate(w,'upperArmR',-.82*rise,0,.24*rise);rotate(w,'lowerArmR',-.33*rise);rotate(w,'head',-.09*rise,.25*rise);}
   }
  }
  for(const e of action){let h=rigs[e.actor],q=rigs[e.target];if(!h||!q||dead[e.target]||dead[e.actor]||!q.root.visible)continue;let age=time-e.time,v=S((age+.20)/.15)*S((.36-age)/.20),wind=S((age+.64)/.48)*S((-.04-age)/.15),side=['agile','sweep'].includes(e.style)?'L':'R';rotate(h,'torso',.14*wind,side==='L'?.44*wind:-.46*wind);rotate(h,'upperArm'+side,.38*wind,0,side==='L'?-.38*wind:.38*wind);rotate(h,'lowerArm'+side,-.78*wind);
   const recover=S(age/.12)*S((.74-age)/.48);rotate(h,'torso',.12*v,side==='L'?-.25*v:.25*v,side==='L'?.08*v:-.08*v);rotate(h,'head',.045*recover);
   if(e.style==='sweep'){rotate(h,'torso',.14*v,0,-.22*v);rotate(h,'thighL',-.32*v,0,-.06*v);rotate(h,'shinL',.35*v);rotate(h,'thighR',.12*v);}
   else if(e.style==='grapple'){rotate(h,'torso',.16*v);rotate(q,'torso',-.13*v,0,.08*v);}
   else if(e.style==='shove'){rotate(h,'torso',.15*v);rotate(q,'torso',-.22*v,0,.10*v);}
   let target=point(T,q,'torso',[0,.28,0]),dir=point(T,h,'torso').sub(target).setY(0);if(dir.lengthSq()>.001)target.addScaledVector(dir.normalize(),.18);arm(T,h,side,target,v,true);if(e.style==='grapple'||e.style==='shove')arm(T,h,side==='L'?'R':'L',target.clone().add(new T.Vector3(.12,-.06,0)),v*.74,true);}
  for(const e of burstAction){let r=rigs[e.actor];if(!r?.root.visible||dead[e.actor]||knocked[e.actor])continue;let age=time-e.time,u=S((age+.70)/.40)*S((.55-age)/.24),recoil=age>=0?S(age/.035)*S((.23-age)/.16):0;
   if(visualGuest&&bid==='b60'&&e.actor==='enemy3'&&rigs[e.target]){
    // The guest stands firm, turns his actual head toward the existing scene
    // partner, and opens his shoulders rather than miming a handheld prop.
    rotate(r,'torso',-.055*u,0,.055*recoil);for(const side of ['L','R']){rotate(r,'upperArm'+side,.72*u,0,(side==='L'?-1:1)*.21*u);rotate(r,'lowerArm'+side,.19*u);}
    const aim=point(T,rigs[e.target],'torso',[0,.30,.03]);r.head.parent.worldToLocal(aim);aim.sub(r.head.position);const yawAim=Math.atan2(aim.x,aim.z),pitchAim=-Math.atan2(aim.y,Math.hypot(aim.x,aim.z));r.head.rotation.y=angle(r.head.rotation.y,C(yawAim,-.42,.42),u);r.head.rotation.x=L(r.head.rotation.x,C(pitchAim,-.25,.25),u);if(r.prop)r.prop.visible=false;
   }else{rotate(r,'torso',-.12*recoil);rotate(r,'head',-.07*recoil);rotate(r,'upperArmR',-.42*u+.12*recoil,0,.04*u);rotate(r,'lowerArmR',-.17*u);if(r.prop)r.prop.visible=true;}
  }if(visualGuest&&bid==='b60'&&rigs.enemy3?.prop)rigs.enemy3.prop.visible=false;
  for(let id of HERO){let q=pos[id],r=rigs[id],bridge=q?.poseBridge,rec=q?.seated?q.record:bridge?.record,kind=q?.seated?q.mount:bridge?.kind,weight=q?.seated?1:S(bridge?.amount||0);if(!r||!rec?.root||weight<=0)continue;let root=rec.root;if(rec.feet)for(let side of ['L','R'])if(Array.isArray(rec.feet[side]))boot(T,r,side,root.localToWorld(new T.Vector3(...rec.feet[side])),weight);if(id==='A'){if(kind==='batScooter'&&rec.grips){for(let side of ['L','R'])arm(T,r,side,root.localToWorld(new T.Vector3(...rec.grips[side])),weight,true)}else if(rec.steering){let c=rec.steering.getWorldPosition(V()),rot=rec.steering.getWorldQuaternion(new T.Quaternion());for(let side of ['L','R'])if(!(side==='R'&&st.kind==='protectHero'&&branchV>.05))arm(T,r,side,c.clone().add(new T.Vector3(side==='L'?-.135:.135,0,0).applyQuaternion(rot)),weight,true)}}}
  const final=ending||outcome,finalStart=final?.visual?.at??(bs.at(-1)?.end??720)-1;if(location==='roof'&&final&&time>=finalStart&&a&&d){let v=S((time-finalStart)/.95),surv=final.outcome?.survivors||final.survivors||HERO,kind=final.visual?.kind;if(surv.length===1){let fallen=OPP(surv[0]),r=rigs[fallen],helper=rigs[surv[0]];r.root.position.x=L(r.root.position.x,helper.root.position.x+(fallen==='A'?-.66:.66),v);r.root.position.z=L(r.root.position.z,helper.root.position.z+.05,v);r.root.position.y-=.32*v;r.root.rotation.z+=(fallen==='A'?-.98:.98)*v;rotate(r,'head',.38*v);rotate(r,'torso',.30*v);arm(T,helper,fallen==='A'?'L':'R',point(T,r,'torso',[0,.32,.08]),v*.96,true)}else if(kind==='estranged'){a.root.rotation.y-=.7*v;d.root.rotation.y+=.7*v;rotate(a,'head',.14*v);rotate(d,'head',.13*v)}else if(kind==='protectedBackup'||kind==='protected'){rotate(a,'torso',.12*v,0,-.12*v);rotate(d,'torso',.05*v,0,.16*v);arm(T,a,'R',point(T,d,'torso',[-.20,.32,.02]),v*.92,true)}else if(kind==='publicCost'){rotate(d,'head',.28*v);rotate(d,'torso',.20*v);rotate(a,'head',-.1*v,.35*v)}else{rotate(a,'head',-.06*v);rotate(d,'head',-.10*v,.18*v)}}
  const elapsed=time-Number(dialogue?.at),duration=Number(dialogue?.audioDuration??dialogue?.duration??0);for(let id of ids){let r=rigs[id];if(r.head?.rotation){r.head.rotation.x=C(r.head.rotation.x,-.42,.38);r.head.rotation.y=C(r.head.rotation.y,-.50,.50);r.head.rotation.z=C(r.head.rotation.z,-.18,.18);}if(HERO.includes(id)&&r.prop)r.prop.visible=false;if(r.setMouth)r.setMouth(id===dialogue?.speaker&&!dead[id]&&elapsed>=0&&elapsed<duration?S(elapsed/.09)*S((duration-elapsed)/.12)*(.24+.50*Math.pow(Math.max(0,Math.sin(elapsed*18.7)+.33*Math.sin(elapsed*31.4)),.9)/1.33):0)}
  for(let f of flashes){f.p.visible=false;f.light.intensity=0}for(let f of flareLines)f.o.visible=false;for(let f of impacts)f.p.visible=false;for(let f of pools)f.q.visible=false;for(let o of spray)o.visible=false;if(eyeLight)eyeLight.root.visible=false;
  let fi=0,ii=0,di=0;
  if(visualGuest&&eyeLight&&bid==='b60'){
   let event=burstAction.find(e=>e.actor==='enemy3'&&time>=e.time-.10&&time<e.time+.27),r=rigs.enemy3,t=event&&rigs[event.target];
   if(event&&r?.root.visible&&t?.root.visible){const age=time-event.time,glowV=S((age+.10)/.06)*S((.27-age)/.105),beamV=S(age/.028)*S((.25-age)/.100),anchors=visualGuest.eyeAnchors||[[-.038,.153,.106],[.038,.153,.106]];eyeLight.root.visible=true;
    for(let i=0;i<2;i++){let pupil=eyeLight.pupils[i],{core,halo}=eyeLight.beams[i],origin=point(T,r,'head',anchors[i]),dest=point(T,t,'torso',[(i?1:-1)*.065,.27,.12]),delta=dest.clone().sub(origin),len=delta.length();pupil.position.copy(origin);pupil.scale.setScalar(.017+.010*glowV);pupil.material.opacity=glowV;let middle=origin.clone().addScaledVector(delta,.50),rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());for(const [mesh,rad,alpha] of [[core,.012,.92],[halo,.040,.32]]){mesh.visible=beamV>.001;mesh.position.copy(middle);mesh.quaternion.copy(rotation);mesh.scale.set(rad*(.55+.45*beamV),len,rad*(.55+.45*beamV));mesh.material.opacity=alpha*beamV;}}
    eyeLight.light.position.copy(eyeLight.pupils[0].position).lerp(eyeLight.pupils[1].position,.5);eyeLight.light.intensity=2.2*glowV;
   }
  }
  for(let e of events){let age=time-e.time;if(age<0)break;if(e.kind==='burst'&&age<.16&&rigs[e.actor]?.root.visible&&fi<flashes.length){if(visualGuest&&e.beatId==='b60'&&e.actor==='enemy3'){fi++;continue;}let f=flashes[fi++],r=rigs[e.actor],q=point(T,r,r.prop?'prop':'handR',[0,0,.20]),u=1-age/.16;f.p.position.copy(q);f.p.visible=true;f.core.scale.set(.075+.09*u,.075+.10*u,.18+.18*u);f.core.material.opacity=u;f.halo.scale.setScalar(.18+.09*u);f.halo.material.opacity=.35*u;f.light.intensity=6*u;if(e.target&&rigs[e.target]?.root.visible&&age<.09&&fi<=flareLines.length){let line=flareLines[fi-1],dest=point(T,rigs[e.target],'torso',[0,.28,.16]),a=q.clone().lerp(dest,.06),b=q.clone().lerp(dest,.82);line.pts.set([...a.toArray(),...b.toArray()]);line.o.geometry.attributes.position.needsUpdate=true;line.o.visible=true;line.o.material.opacity=.32*(1-age/.09);}}
   if(['impact','thud','pass'].includes(e.kind)&&age<.55&&rigs[e.target]?.root.visible&&ii<impacts.length){let f=impacts[ii++],q=point(T,rigs[e.target],'torso',[0,.28,.16]),u=1-age/.55;f.p.position.copy(q);f.p.visible=true;for(let j=0;j<f.bits.length;j++){let o=f.bits[j],a=j*2.39+e.time*.039,r=.04+age*(.48+j%4*.11);o.position.set(Math.cos(a)*r,Math.sin(a)*r-age*age*.52,.04+j*.012);let mark=e.mark&&!(visualGuest&&e.beatId==='b60'&&e.target==='enemy3');o.scale.setScalar((mark&&j%3===0?.025:.018+j%3*.008)*u);o.material.opacity=u*.75;o.material.color.setHex(mark&&j%3===0?0x85232a:0xcfa88a)}}}
  for(let f of Object.values(dead)){if(f.blood===false||di>=pools.length||time<f.at+.26||!rigs[f.target])continue;let o=pools[di++],q=point(T,rigs[f.target],'torso'),a=fatalAnchor(f,bs),u=S((time-f.at-.26)/1.2);o.q.visible=true;o.q.position.set(q.x,(a.y||0)+.018,q.z);for(let j=0;j<o.spots.length;j++){let x=o.spots[j],z=j*2.39+f.at*.08,r=j===0?0:(.08+j*.018)*u;x.position.set(Math.cos(z)*r,.002+j*.0006,Math.sin(z)*r);x.scale.setScalar((j===0?3.5:.48+j%3*.23)*u);x.material.opacity=.88*u}}
  if(weather){const c=vehicleHint?.position;weather.sample(time,c?.[0]??(pos.A.x+pos.B.x)*.5,c?.[2]??(pos.A.z+pos.B.z)*.5);}
  if(vehicleHint&&location==='road'&&b.vehicle?.phase==='drive'){let mobile=vehicleHint.kind==='micro';for(let i=0;i<spray.length;i++){let id=mobile&&i>=spray.length/2?'B':'A',r=pos[id].record?.root,o=spray[i];if(!r)continue;let u=(time*2.9+i*.347)%1,s=i%2?1:-1,q=new T.Vector3(s*((mobile?.30:.94)+u*(mobile?.42:.72)),.025+Math.sin(u*Math.PI)*(mobile?.065:.12),-(mobile?.45:1.9)-u*(mobile?.85:1.65));r.localToWorld(q);o.position.copy(q);o.rotation.copy(r.rotation);o.visible=true;o.scale.set(.008+.010*(1-u),.005+.006*(1-u),.035+.055*(1-u));o.material.opacity=.13*(1-u)}}
  const lead=HERO.includes(focus)?focus:HERO.includes(role)?role:'A',q=pos[lead],center=focus==='both'?[(pos.A.x+pos.B.x)*.5,1.20,(pos.A.z+pos.B.z)*.5]:[q.x,1.22,q.z];let encounter=[...action,...burstAction].sort((a,b)=>(Math.abs(time-a.time)+(a.actor===role||a.target===role?0:.18))-(Math.abs(time-b.time)+(b.actor===role||b.target===role?0:.18)))[0],recent=fatal.filter(f=>time>=f.at-.1&&time<f.at+3.1).at(-1),cameoHint=cameo&&time>=cameo.revealAt&&time<cameo.revealAt+(cameo.style==='spider-man'&&dialogue?.speaker===cameo.actor?5:3.2)&&pos[cameo.actor]?{actor:cameo.actor,position:[pos[cameo.actor].x,cameo.style==='green-giant'?1.9:cameo.style==='madagascar-penguin'?.57:1.3,pos[cameo.actor].z],style:cameo.style}:null;
  let actionPoint=encounter&&pos[encounter.actor]&&pos[encounter.target]?[(pos[encounter.actor].x+pos[encounter.target].x)/2,1.19,(pos[encounter.actor].z+pos[encounter.target].z)/2]:center.slice();if(recent&&rigs[recent.target]){let p=rigs[recent.target].root.position;actionPoint=[p.x,Math.max(.35,p.y+.7),p.z]}if(cameoHint)actionPoint=cameoHint.position.slice();
  const firstPersonDrive=location==='road'&&pos[role]?.seated&&['b25','b50','b29'].includes(bid)&&p>.34&&p<.65;
  let fp=null;if((b.cameraMode==='firstPerson'||firstPersonDrive)&&rigs[role]){let r=rigs[role],head=point(T,r,'head',[0,.13,.075]),target=actionPoint.slice(),subject=null;if(firstPersonDrive){let mount=pos[role].record?.root,q=mount?.localToWorld(new T.Vector3(0,1.14,12));target=q?q.toArray():[head.x+Math.sin(r.root.rotation.y)*6,head.y-.15,head.z+Math.cos(r.root.rotation.y)*6];}
    else if(encounter){subject=eventSubject(encounter,role);if(rigs[subject]?.root.visible)target=point(T,rigs[subject],'torso',[0,.31,.04]).toArray();}
    else if(k==='rescue'||location==='roof'&&(travelGlance(bid,p,role)>.48||bid==='b80')){subject=OPP(role);target=point(T,rigs[subject],'torso',[0,.31,.04]).toArray();}
    else if(bid==='b83'){let rr=roofProps.relay||{x:1.1,y:1.32,z:15.6};target=[rr.x,rr.y??1.32,rr.z];}
    else{target=[head.x+Math.sin(r.root.rotation.y)*4.0,head.y-.20,head.z+Math.cos(r.root.rotation.y)*4.0];}
    fp={actor:role,focusActor:subject,position:head.toArray(),target,hands:{L:point(T,r,'handL',[0,-.046,0]).toArray(),R:point(T,r,'handR',[0,-.046,0]).toArray()},activeStrike:encounter?.style||null,driving:firstPersonDrive};}
  last={focus:center,actionPoint,type:k,beatId:bid||'none',intensity:C(b.intensity??.4,0,1),location,...(recent?{casualty:{target:recent.target,age:time-recent.at,position:actionPoint}}:{}),...(cameoHint?{cameo:cameoHint}:{}),...(encounter?{encounter:{actor:encounter.actor,target:encounter.target,age:time-encounter.time,style:encounter.style}}:{}),...(st.kind?{branchKind:st.kind}:{}),...(vehicleHint?{vehicle:vehicleHint}:{}),...(glideHint?{glide:glideHint}:{}),...(fp?{firstPerson:fp}:{}),...(final&&time>=finalStart?{ending:true}:{})};
  return{cameraHints:last,positions:Object.fromEntries(ids.map(id=>[id,rigs[id].root.position.toArray()])),effects:{flashes:fi,impacts:ii,casualties:Object.keys(dead).length,knocked:Object.keys(knocked).length},casualties:Object.values(dead).map(f=>({id:f.id,target:f.target,at:f.at})),activeBeat:bid||null};
 }
 function dispose(){if(disposed)return;disposed=true;weather?.dispose();for(let id of ids){performances[id].restore();for(const o of marks[id])o.parent?.remove(o);reset(rigs[id],base[id]);if(rigs[id].setMouth)rigs[id].setMouth(0)}if(cracks?.parent)cracks.parent.remove(cracks);group.parent?.remove(group);for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(let [o,v] of propInitial){o.position.copy(v.position);o.quaternion.copy(v.quaternion);o.visible=v.visible;}for(let [o,v] of initial){o.position.copy(v.pos);o.quaternion.copy(v.q);o.visible=v.vis}for(let [w,q] of wheels)w.quaternion.copy(q);for(let [w,q] of steerings)w.quaternion.copy(q)}
 return{update,dispose,getCameraHint:()=>last};
}
