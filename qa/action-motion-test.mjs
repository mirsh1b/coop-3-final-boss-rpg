/* Time-addressed motion and neck skin integration QA, no browser pixels claimed.
   Uses actual production Three meshes/bones and final authored story. */
import * as T from '../web/vendor/three.module.min.js';
import {buildWorld,makeActor} from '../web/world.js';
import {createAction,getActionEvents} from '../web/action.js';
import fs from 'node:fs';
const story=JSON.parse(fs.readFileSync(new URL('../web/story.json',import.meta.url),'utf8')),allChoices=story.scenes.flatMap(x=>x.choices),H=['A','B'],parts=['root','head','torso','upperArmL','lowerArmL','upperArmR','lowerArmR','thighL','shinL','thighR','shinR'];
const out={checks:0,failureCount:0,failures:[],motionFrames:0,neckSamples:0,maxNeckRingSegment:0,maxRootStep:0,maxRootAngle:0,maxHeadAngle:0,maxTorsoAngle:0,maxLimbAngle:0,firstPersonFrames:0,firstPersonChecks:0,headBoneCount:0,scenes:[]};
function check(ok,msg){out.checks++;if(!ok){out.failureCount++;if(out.failures.length<80)out.failures.push(msg)}}
function input(s,t,role='A'){let choices={},choiceEffects={};for(const c of allChoices)if(t>=c.deadline){choices[c.id]=c.default;choiceEffects[c.id]=c.options.find(o=>o.id===c.default)?.effects||{}}let dialogue=s.dialogue.find(d=>t>=d.at&&t<d.at+d.duration);return{time:t,local:t-s.start,role,sceneId:s.id,beats:s.beats,scene:s,cast:s.cast,choices,choiceEffects,dialogue}}
const quat=(r)=>Object.fromEntries(parts.filter(k=>r[k]?.quaternion).map(k=>[k,r[k].quaternion.clone()]));
function actualNeck(r,id,location,t){const n=r.neckLink;if(!n)return;check(r.head?.isBone&&n.isSkinnedMesh,location+' neck attached to head bone '+id);r.root.updateMatrixWorld(true);n.skeleton.update();let attr=n.geometry.attributes.position,N=attr.count,rings=N/25;check(N===200&&rings===8,location+' neck ring count '+id);const arr=[];for(let i=0;i<rings;i++){let p=new T.Vector3();n.getVertexPosition(i*25+6,p);n.localToWorld(p);check(p.toArray().every(Number.isFinite),location+' neck deformed vertex finite '+id);arr.push(p)}for(let i=1;i<arr.length;i++){let gap=arr[i].distanceTo(arr[i-1]);out.maxNeckRingSegment=Math.max(out.maxNeckRingSegment,gap);check(gap<.15*r.root.scale.x,location+' actual neck ring stays contiguous '+id+' '+t+' '+gap.toFixed(5));}out.neckSamples++;}
for(const s of story.scenes){
 const scene=new T.Scene(),world=buildWorld(T,s.location),ids=['A','B','enemy1','enemy2','enemy3','civilian',...(world.userData.ambientSpots||[]).map((_,i)=>'ambient'+(i+1))],actors={};scene.add(world);
 for(const id of ids){let name=s.cast?.[id]?.cameo?.id||(id.startsWith('ambient')?(world.userData.ambientSpots[Number(id.slice(7))-1]?.variant||'civilian'):(id==='civilian'&&s.location==='terminal'?'worker1':id));actors[id]=makeActor(T,name);scene.add(actors[id].root);if(actors[id].neckLink){out.headBoneCount++;let a=actors[id].neckLink.geometry.attributes.skinWeight,idx=actors[id].neckLink.geometry.attributes.skinIndex,weight=(vertex,bone)=>{let weights=[a.getX(vertex),a.getY(vertex),a.getZ(vertex),a.getW(vertex)],indices=[idx.getX(vertex),idx.getY(vertex),idx.getZ(vertex),idx.getW(vertex)];return weights.reduce((sum,w,k)=>sum+(indices[k]===bone?w:0),0)};for(let i=0;i<25;i++){check(weight(i,0)>.99,s.location+' lower neck ring follows torso '+id);check(weight(7*25+i,1)>.99,s.location+' upper neck ring follows head '+id)}}}
 const action=createAction(T,scene,actors,world,s.location),f0=out.failureCount,windows=s.beats.slice(1).map(b=>b.at);
 let events=getActionEvents(s.beats,s.location);for(let e of events)if(e.kind==='strike'||e.kind==='burst')windows.push(e.time);
 if(s.location==='road')for(let t of [348+12*.13,348+12*.32,348+12*.67,348+12*.86,400,400+12*.13,400+12*.86,456+12*.13,456+12*.86,468])windows.push(t);
 if(s.location==='roof')for(let t of [781.4,782.8,784.2,788,790.9])windows.push(t);
 let sceneMax={root:0,head:0,torso:0,limb:0,step:0},samples=0;
 for(let t0 of windows){if(t0<s.start+.20||t0>s.end-.20)continue;let prev=null,lastPos=null;
  for(let n=-12;n<=12;n++){const t=t0+n/60,o=action.update(input(s,t)),qs=Object.fromEntries(H.map(id=>[id,quat(actors[id])]));out.motionFrames++;samples++;
   if(prev){for(const id of H){let step=new T.Vector3(...o.positions[id]).distanceTo(new T.Vector3(...lastPos[id]));out.maxRootStep=Math.max(out.maxRootStep,step);sceneMax.step=Math.max(sceneMax.step,step);check(step<.24,s.location+' 60Hz root step '+id+' '+t.toFixed(3)+' '+step.toFixed(3));
     for(const k of Object.keys(qs[id])){let a=qs[id][k].angleTo(prev[id][k]),label=k==='root'?'root':k==='head'?'head':k==='torso'?'torso':'limb';sceneMax[label]=Math.max(sceneMax[label],a);let field=label==='root'?'maxRootAngle':label==='head'?'maxHeadAngle':label==='torso'?'maxTorsoAngle':'maxLimbAngle';out[field]=Math.max(out[field],a);check(a<(label==='root'?.80:label==='head'?.45:label==='torso'?.58:.90),s.location+' motion angular step '+id+' '+k+' '+t.toFixed(3)+' '+a.toFixed(3));}
   }}prev=qs;lastPos=o.positions;
   if(n===0||n===8)for(let [id,r] of Object.entries(actors))if(r.root.visible)actualNeck(r,id,s.location,t);
  }
 }
 if(s.location==='roof'&&s.beats.some(b=>b.id==='b75')){
  const start=s.beats.find(b=>b.id==='b75').at,end=s.beats.find(b=>b.id==='b83').end;check(end-start===90,'first-person mission exactly90 seconds');
  // The earlier event-window samples missed wrap-around shoulder turns and a
  // short high-frequency gait between authored beats. Check every mission
  // frame at 60Hz with the same strict joint/root thresholds, both performers.
  let wholePrev=null,wholePositions=null,wholeMax={root:0,head:0,torso:0,limb:0,step:0};out.wholeMissionMotionFrames=0;
  for(let n=0;n<90*60;n++){const t=start+n/60,o=action.update(input(s,t,H[n%2])),now=Object.fromEntries(H.map(id=>[id,quat(actors[id])]));out.wholeMissionMotionFrames++;
   if(wholePrev)for(const id of H){let step=new T.Vector3(...o.positions[id]).distanceTo(new T.Vector3(...wholePositions[id]));wholeMax.step=Math.max(wholeMax.step,step);check(step<.24,'whole POV mission root step '+id+' '+t+' '+step);for(const k of Object.keys(now[id])){let a=now[id][k].angleTo(wholePrev[id][k]),label=k==='root'?'root':k==='head'?'head':k==='torso'?'torso':'limb';wholeMax[label]=Math.max(wholeMax[label],a);check(a<(label==='root'?.80:label==='head'?.45:label==='torso'?.58:.90),'whole POV mission motion '+id+' '+k+' '+t+' '+a);}}
   wholePrev=now;wholePositions=o.positions;
  }out.wholeMissionMaxima=wholeMax;
  for(const time of [865,892])for(const id of H){const r=actors[id],other=id==='A'?'B':'A',h=action.update(input(s,time,id)).cameraHints.firstPerson,subject=new T.Vector3(...h.target).sub(new T.Vector3(...h.position)),yaw=Math.atan2(subject.x,subject.z)-r.root.rotation.y;check(h.focusActor===other&&Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))<1.10,'authored partner glance physically in body-facing range '+time+id);if(id==='A')for(let side of ['L','R']){let palm=r.root.worldToLocal(r['hand'+side].localToWorld(new T.Vector3(0,-.046,0)));check(palm.y>1.0&&palm.z>.32,'actual higher running hand visible area '+time+side);}}
  for(const id of H)for(const t of [861.2,869.8,886.2,894.8,910.1])check(action.update(input(s,t,id)).cameraHints.firstPerson.focusActor==null,'POV returns to actual route between glances '+t+id);
  for(const t of [879,880]){const r=actors.B,h=action.update(input(s,t,'B')).cameraHints.firstPerson,d=new T.Vector3(...h.target).sub(new T.Vector3(...h.position)),yaw=Math.atan2(d.x,d.z)-r.root.rotation.y;check(h.focusActor==='A'&&Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))<1.50,'support performer smoothly faces real partner '+t);}

  for(let n=0;n<90*30;n++){let t=start+n/30,id=H[n%2],o=action.update(input(s,t,id)),f=o.cameraHints.firstPerson,r=actors[id];out.firstPersonFrames++;const expected=r.head.localToWorld(new T.Vector3(0,.13,.075));check(f?.actor===id,'first-person owns actual role '+id+' '+t);check(f?.position?.every(Number.isFinite)&&new T.Vector3(...f.position).distanceTo(expected)<.001,'POV actual head anchor '+id+' '+t);check(f?.target?.every(Number.isFinite)&&new T.Vector3(...f.position).distanceTo(new T.Vector3(...f.target))>.15,'POV finite focal subject '+id+' '+t);
   for(let side of ['L','R']){let palm=r['hand'+side].localToWorld(new T.Vector3(0,-.046,0));check(f?.hands?.[side]?.every(Number.isFinite)&&new T.Vector3(...f.hands[side]).distanceTo(palm)<.001,'POV actual own palm '+id+side+' '+t);}out.firstPersonChecks+=5;
  }
  for(const beat of ['b76','b78']){check(events.filter(e=>e.beatId===beat&&e.kind==='strike'&&e.target==='enemy3').length===5,'mission real Goblin contacts '+beat);check(events.filter(e=>e.beatId===beat&&e.kind==='burst'&&e.actor==='enemy3').length===3,'mission stylized visual flashes '+beat);}
 }
 if(s.location==='road')for(let t of [306.2,366.1,474.2])for(let role of H){let o=action.update(input(s,t,role)),f=o.cameraHints.firstPerson;check(f?.actor===role&&f.driving,'occasional actual POV riding '+role+' '+t);check(o.cameraHints.vehicle.roleMounts[role]!=='ground','first-person driving actual mounted seat');out.firstPersonChecks+=2;}
 out.scenes.push({location:s.location,windows:windows.length,motionSamples:samples,failures:out.failureCount-f0,maxima:sceneMax});console.log(JSON.stringify({checkpoint:s.location,...out.scenes.at(-1)}));action.dispose();
}
for(let k of ['maxNeckRingSegment','maxRootStep','maxRootAngle','maxHeadAngle','maxTorsoAngle','maxLimbAngle'])out[k]=Number(out[k].toFixed(5));
console.log(JSON.stringify({status:out.failureCount?'FAIL':'PASS',...out},null,2));if(out.failureCount)process.exitCode=1;
