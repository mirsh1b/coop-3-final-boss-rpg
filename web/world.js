// Original cinematic scenery and costumes. +Y up, +Z forward; metres.
const PI=Math.PI,TAU=PI*2,CACHE=new WeakMap();let HEAD=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(seed=1){let s=seed|0;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
function tx(T,col,kind='concrete',rep=2,seed=1){if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(256,256),r=rng(seed),n=Array.from({length:64},()=>r()-.5);for(let y=0;y<256;y++)for(let x=0;x<256;x++){let ix=x>>5,iy=y>>5,fx=(x%32)/32,fy=(y%32)/32,a=n[iy*8+ix],b=n[iy*8+(ix+1)%8],d=n[((iy+1)%8)*8+ix],e=n[((iy+1)%8)*8+(ix+1)%8],broad=(a*(1-fx)+b*fx)*(1-fy)+(d*(1-fx)+e*fx)*fy,fine=r()-.5,k=kind==='cloth'?fine*13+broad*9+(x%3===0?3:-2):kind==='metal'?fine*13+broad*22+Math.sin(y*1.7)*3:kind==='hair'?fine*6+broad*9+Math.sin(x*.88+broad*3.1)*7+(x%5===0?3:-1):fine*27+broad*34;let i=(x+y*256)*4;for(let j=0;j<3;j++)im.data[i+j]=clamp(col[j]+k,0,255);im.data[i+3]=255}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;t.userData.sharedCache=true;return t}
function gothicArchGeo(T){const s=new T.Shape();s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.015);s.quadraticCurveTo(.47,.295,0,.5);s.quadraticCurveTo(-.47,.295,-.5,.015);s.closePath();return new T.ShapeGeometry(s,12)}
function tireGeo(T){return new T.LatheGeometry([[.34,-.48],[.40,-.48],[.455,-.43],[.485,-.32],[.5,-.18],[.5,.18],[.485,.32],[.455,.43],[.40,.48],[.34,.48],[.34,-.48]].map(([x,y])=>new T.Vector2(x,y)),40)}
function leafClusterGeo(T){const r=rng(784509),p=[],uv=[],col=[];for(let i=0;i<30;i++){const c=new T.Vector3((r()-.5)*.8,(r()-.5)*.70,(r()-.5)*.80),q=new T.Quaternion().setFromEuler(new T.Euler(r()*PI,r()*TAU,r()*PI)),l=.13+r()*.115,w=.052+r()*.05,light=.69+r()*.42,cl=new T.Color(0x374b39).multiplyScalar(light);let a=[[0,-l*.5,.006],[-w*.52,-l*.23,0],[-w*.56,l*.18,.01],[0,l*.57,0],[w*.56,l*.18,.01],[w*.52,-l*.23,0]],mid=new T.Vector3(0,0,.026).applyQuaternion(q).add(c);for(let j=0;j<a.length;j++){let v1=new T.Vector3(...a[j]).applyQuaternion(q).add(c),v2=new T.Vector3(...a[(j+1)%a.length]).applyQuaternion(q).add(c);for(let v of [mid,v1,v2]){p.push(v.x,v.y,v.z);uv.push(0,0);col.push(cl.r,cl.g,cl.b)}}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function gaugeMat(T,k){if(typeof document==='undefined')return new T.MeshStandardMaterial({color:0x303943,roughness:.72});let c=document.createElement('canvas');c.width=c.height=256;let a=c.getContext('2d');a.fillStyle='#19242b';a.fillRect(0,0,256,256);let rad=a.createRadialGradient(128,128,20,128,128,128);rad.addColorStop(0,'#1b303a');rad.addColorStop(.8,'#1b2529');rad.addColorStop(1,'#11191e');a.fillStyle=rad;a.beginPath();a.arc(128,128,124,0,TAU);a.fill();const max=[180,8,100][k];for(let i=0;i<=24;i++){let ang=(.75+i/24*1.50)*PI,x=Math.cos(ang),y=Math.sin(ang),big=i%4===0;a.strokeStyle=big?'#b9d1cf':'#607776';a.lineWidth=big?3.7:1.75;a.beginPath();a.moveTo(128+x*111,128+y*111);a.lineTo(128+x*(big?96:103),128+y*(big?96:103));a.stroke();if(big){a.fillStyle='#d9e3dc';a.font='bold 17px Arial';a.textAlign='center';a.textBaseline='middle';a.fillText(String(Math.round(max*i/24)),128+x*80,128+y*80)}}a.fillStyle='#d6ceaa';a.font='bold 18px Arial';a.textAlign='center';a.fillText(['КМ/Ч','×1000','ТОПЛИВО'][k],128,158);a.strokeStyle='#496067';a.lineWidth=3;a.beginPath();a.arc(128,128,120,0,TAU);a.stroke();let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:tex,emissive:0x192a2f,emissiveIntensity:.35,roughness:.67})}
function radioMat(T){if(typeof document==='undefined')return new T.MeshStandardMaterial({color:0x304755,roughness:.7});let c=document.createElement('canvas');c.width=512;c.height=192;let a=c.getContext('2d');a.fillStyle='#182127';a.fillRect(0,0,512,192);a.fillStyle='#27373b';a.fillRect(12,10,488,172);a.strokeStyle='#657570';a.lineWidth=4;a.strokeRect(12,10,488,172);a.textAlign='left';a.textBaseline='middle';a.font='bold 43px Arial';a.fillStyle='#b9ccae';a.fillText('ГОРОД · FM',30,46);a.font='bold 77px monospace';a.fillStyle='#e7d5a5';a.fillText('97.4',31,120);a.fillStyle='#6b9b8a';for(let j=0;j<7;j++)a.fillRect(355+j*14,154-j*11,8,7+j*11);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:tx,emissive:0x233d3a,emissiveIntensity:.42,roughness:.63})}
function microNormal(T,kind,seed=1){if(typeof document==='undefined')return null;const c=document.createElement('canvas'),N=128;c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N),r=rng(seed),h=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let fine=(r()-.5)*.24;let weave=kind==='leather'?.19*Math.sin(x*1.83+y*.7)*Math.sin(y*1.57-x*.38):.13*(Math.sin(x*PI*.72)*Math.cos(y*PI*.58)+Math.sin(y*PI*.76)*Math.cos(x*PI*.60));h[x+y*N]=fine+weave;}
 const get=(x,y)=>h[(x+N)%N+((y+N)%N)*N];for(let y=0;y<N;y++)for(let x=0;x<N;x++){let dx=(get(x+1,y)-get(x-1,y))*.72,dy=(get(x,y+1)-get(x,y-1))*.72,len=Math.hypot(dx,dy,1),i=(x+y*N)*4;im.data[i]=Math.round(127.5-127.5*dx/len);im.data[i+1]=Math.round(127.5-127.5*dy/len);im.data[i+2]=Math.round(127.5+127.5/len);im.data[i+3]=255}ctx.putImageData(im,0,0);let q=new T.CanvasTexture(c);q.wrapS=q.wrapT=T.RepeatWrapping;q.repeat.set(4,4);q.anisotropy=4;q.userData.sharedCache=true;return q;}
function materials(T){if(CACHE.has(T))return CACHE.get(T);let m={},g={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,12),round:new T.CylinderGeometry(.5,.5,1,24),tire:tireGeo(T),arch:gothicArchGeo(T),sphere:new T.SphereGeometry(.5,12,10),smooth:new T.SphereGeometry(.5,24,16),cone:new T.ConeGeometry(.5,1,12),pyramid:new T.ConeGeometry(Math.SQRT1_2,1,4),ring:new T.TorusGeometry(.5,.09,8,24),plane:new T.PlaneGeometry(1,1),leaf:new T.IcosahedronGeometry(.5,1),leafCluster:leafClusterGeo(T)},jobs=[];
const mat=(k,c,o={})=>m[k]=new T.MeshStandardMaterial({color:c,roughness:.82,...o});
const map=(k,c,kind='concrete',rep=2,o={})=>mat(k,0xffffff,{map:tx(T,c,kind,rep,k.length*19),...o});
map('road',[65,69,72],'concrete',13,{roughness:.65});map('ccRoad',[65,69,72],'concrete',1,{roughness:.65});map('stone',[139,135,125]);map('stoneWarm',[129,115,99]);m.stoneWarm.color.setHex(0xc0ad95);map('stoneDark',[72,81,91]);m.stoneDark.color.setHex(0x75818c);map('plaster',[128,123,117]);m.plaster.color.setHex(0xb7afaa);map('concrete',[105,108,108]);map('floor',[109,111,113],'concrete',8);map('roofFloor',[74,80,87],'concrete',10,{roughness:.78});m.roofFloor.color.setHex(0x737d87);map('brick',[92,67,61]);map('brickDeep',[71,45,43]);m.brickDeep.color.setHex(0xa98280);map('wall',[96,103,109]);map('steel',[116,124,125],'metal',2,{metalness:.44,roughness:.56});map('darkmetal',[46,51,54],'metal',2,{metalness:.35,roughness:.68});map('rust',[93,60,46],'metal');map('redCont',[106,57,43],'metal');map('greenCont',[47,82,83],'metal');map('blueCont',[45,62,82],'metal');map('creamCont',[136,127,103],'metal');map('wood',[115,93,64]);map('cardboard',[143,120,82]);
for(const [k,c] of Object.entries({black:0x202327,tar:0x3c4143,rubber:0x252729,white:0xbebdb1,yellow:0xb29553,red:0x8c4234,navy:0x364856,olive:0x5a624b,foliage:0x3e4b40,bark:0x665b4c,cream:0xc2bdb0,chrome:0xaeb6b7,carBlue:0x314455,batTrim:0x49525b,batAccent:0x8c6b3f,eyeWhite:0xd9d7cc,eyeDim:0xa8aaa6,iris:0x57534d,pupil:0x101419,hair:0x302a27,hairGrey:0x766f64,jokerHair:0x4f893b,goblinMask:0x3a6149,faceSplit:0x918398,jokerPale:0xc9c0b9,jokerLip:0x92353d,petBlack:0x152125,petWhite:0xd9d8c6,petBeak:0xd08b2d,spiderInk:0x251d25}))mat(k,c);
for(const [k,c,e] of [['warm',0xffd5a5,0xffb35d],['cold',0xcfe8e9,0xa0def7],['redLamp',0xd53b2b,0xf4381b],['greenLamp',0x66bd80,0x52d77a],['amberLamp',0xf0c277,0xf8a642],['whiteLamp',0xffe9cf,0xffd6a5],['neonCyan',0x379abe,0x259bd4],['neonRose',0xb64c5d,0xda4863]])mat(k,c,{emissive:e,emissiveIntensity:1.75,roughness:.43});
for(let i=0;i<3;i++)m['gauge'+i]=gaugeMat(T,i);mat('leafDetail',0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.92});mat('window',0x2d4551,{metalness:.38,roughness:.25});mat('dimWindow',0x202e38,{roughness:.38});mat('litWindow',0xbe9d62,{emissive:0x927039,emissiveIntensity:.75});mat('litWindowCool',0x7197a7,{emissive:0x567b91,emissiveIntensity:.66});mat('litWindowWarm',0xc69b78,{emissive:0xa27450,emissiveIntensity:.72});mat('architecturalGlass',0x47616d,{metalness:.1,roughness:.36,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});mat('glass',0x648590,{metalness:.25,roughness:.20,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide});
mat('puddle',0x53636b,{metalness:.68,roughness:.16,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide});mat('water',0x294857,{metalness:.53,roughness:.26});
map('batFabric',[34,38,43],'cloth',3,{roughness:.93});map('batPlate',[63,67,72],'cloth',2,{metalness:.10,roughness:.66});map('robinRed',[105,42,42],'cloth',2);map('robinFabric',[41,46,49],'cloth',3);map('capeBlack',[26,30,35],'cloth',3,{roughness:.97,side:T.BackSide});map('capeGold',[79,66,41],'cloth',3,{side:T.FrontSide,roughness:.96});m.capeInner=m.capeBlack.clone();m.capeInner.side=T.FrontSide;map('cowl',[27,31,34],'cloth',3,{roughness:.92});map('purple',[103,60,117],'cloth');map('spiderRed',[152,37,43],'cloth',2,{roughness:.83});map('spiderBlue',[28,53,99],'cloth',2,{roughness:.88});map('superBlue',[32,68,124],'cloth',3,{roughness:.86});map('superRed',[160,41,46],'cloth',2,{roughness:.80});map('superCapeBack',[130,30,36],'cloth',3,{side:T.BackSide,roughness:.95});map('superCapeInner',[142,38,44],'cloth',3,{side:T.FrontSide,roughness:.95});mat('superGold',0xc6a548,{roughness:.62,metalness:.18});map('formalCoat',[39,34,37],'cloth',2);map('streamHood',[55,66,73],'cloth',2);map('green',[58,87,64],'cloth');map('grey',[96,100,103],'cloth');map('tan',[128,111,89],'cloth');map('blue',[64,84,101],'cloth');map('wine',[106,68,58],'cloth');map('batCar',[21,24,29],'metal',2,{metalness:.66,roughness:.28});map('seat',[50,49,46],'cloth');map('seatLeather',[52,46,43],'cloth',3,{roughness:.70});map('dashLeather',[28,33,36],'cloth',4,{roughness:.73});map('steerLeather',[26,24,24],'cloth',5,{roughness:.61});mat('satinTrim',0x686967,{metalness:.59,roughness:.36});mat('leatherSeam',0x52483d,{roughness:.86});m.radioDisplay=radioMat(T);

 m.chrome.metalness=.68;m.chrome.roughness=.29;m.batTrim.metalness=.32;m.batTrim.roughness=.54;m.batAccent.metalness=.28;m.batAccent.roughness=.49;map('skinA',[161,136,120],'cloth',1,{roughness:.88});map('skinB',[168,137,119],'cloth',1,{roughness:.88});map('skinDeep',[126,98,86],'cloth',1,{roughness:.88});map('hair',[43,35,30],'hair',5,{roughness:.72});map('hairGrey',[116,108,97],'hair',5,{roughness:.74});map('jokerHair',[71,126,60],'hair',5,{roughness:.73});map('bootLeather',[36,39,42],'cloth',4,{roughness:.70});map('gloveLeather',[29,32,35],'cloth',4,{roughness:.80});mat('faceA',0xece7e1,{map:tx(T,[163,139,125],'cloth',1),roughness:.88});mat('faceB',0xece7e1,{map:tx(T,[166,139,124],'cloth',1),roughness:.88});mat('faceTheatre',0xe0dcd2,{roughness:.9});mat('faceDeep',0x927969,{roughness:.87});mat('faceTint',0xa99cae,{roughness:.88});mat('faceBatman',0xf0e9e3,{map:tx(T,[162,136,120],'cloth',1),roughness:.89});mat('faceRobin',0xf0e9e3,{map:tx(T,[164,138,122],'cloth',1),roughness:.89});mat('faceGiant',0xe8f0db,{map:tx(T,[78,110,66],'concrete',1),roughness:.88});map('giantSkin',[81,126,69],'cloth',1,{roughness:.88});;map('giantPants',[59,49,71],'cloth',2,{roughness:.93});
const leatherN=microNormal(T,'leather',916),clothN=microNormal(T,'cloth',121);if(leatherN)for(let k of ['seatLeather','dashLeather','steerLeather','bootLeather','gloveLeather']){m[k].normalMap=leatherN;m[k].normalScale.set(.27,.27)}if(clothN)for(let k of ['superBlue','superRed','spiderBlue','spiderRed','streamHood','formalCoat','giantPants','purple','grey','tan','blue','wine','green']){m[k].normalMap=clothN;m[k].normalScale.set(.19,.19)}
// Separate the hard armor finish from woven clothing and oily vehicle trim.
if(leatherN){m.batPlate.normalMap=leatherN;m.batPlate.normalScale.set(.16,.16);}
m.batPlate.roughness=.53;m.batPlate.metalness=.16;
for(const k of ['grey','tan','blue','wine','green','purple','formalCoat','streamHood'])m[k].roughness=.88;
m.gloveLeather.roughness=.74;m.bootLeather.roughness=.66;
if(typeof document!=='undefined'&&typeof window!=='undefined'&&window.__worldArtFiles){/* optional manifest compatibility */}
function load(name,cb){if(typeof document==='undefined')return;jobs.push(new Promise(resolve=>new T.TextureLoader().load(new URL('./assets/textures/'+name,import.meta.url).href,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.userData.sharedCache=true;try{cb(t);resolve({file:name,ok:true})}catch(e){resolve({file:name,ok:false,error:String(e)})}},undefined,e=>resolve({file:name,ok:false,error:String(e)}))))}
const pack=(stem,keys,repeat=2,strength=.3)=>{for(const [suffix,prop] of [['color','map'],['normal','normalMap'],['roughness','roughnessMap']])load(stem+'-'+suffix+'.jpg',master=>{if(prop==='map')master.colorSpace=T.SRGBColorSpace;for(const k of keys){let t=master.clone();t.userData.sharedCache=true;t.repeat.set(repeat,repeat);t.needsUpdate=true;m[k][prop]=t;if(prop==='normalMap')m[k].normalScale.set(strength,strength);m[k].needsUpdate=true}})};
const setupLicensed=()=>{pack('wet-asphalt',['ccRoad'],1,.6);pack('old-concrete',['wall','concrete','stone','stoneWarm','stoneDark','plaster','floor','roofFloor'],4,.4);pack('dark-brick',['brick','brickDeep'],4,.5);for(const [stem,k] of [['adult-head-batman','faceBatman'],['adult-head-robin','faceRobin']])pack(stem,[k],1,.27);load('adult-head-aksel-color.jpg',v=>{v.colorSpace=T.SRGBColorSpace;m.faceA.map=v;m.faceTint.map=v;m.faceDeep.map=v;m.faceA.needsUpdate=m.faceTint.needsUpdate=m.faceDeep.needsUpdate=true});load('adult-head-younger-color.jpg',v=>{v.colorSpace=T.SRGBColorSpace;m.faceB.map=v;m.faceB.needsUpdate=true});load('adult-head-theatre-color.jpg',v=>{v.colorSpace=T.SRGBColorSpace;m.faceTheatre.map=v;m.faceTheatre.needsUpdate=true});load('adult-head-giant-color.jpg',v=>{v.colorSpace=T.SRGBColorSpace;m.faceGiant.map=v;m.faceGiant.needsUpdate=true});load('adult-head-normal.jpg',v=>{for(const k of ['faceA','faceB','faceTint','faceDeep','faceTheatre','faceGiant']){m[k].normalMap=v;m[k].normalScale.set(.27,.27);m[k].needsUpdate=true}});load('adult-head-roughness.jpg',v=>{for(const k of ['faceA','faceB','faceTint','faceDeep','faceTheatre','faceGiant']){m[k].roughnessMap=v;m[k].needsUpdate=true}});load('carbon-cloth-normal.jpg',v=>{v.repeat.set(5,5);for(const k of ['batFabric','robinFabric','robinRed','capeBlack','capeGold','capeInner','cowl']){m[k].normalMap=v;m[k].normalScale.set(.12,.12);m[k].needsUpdate=true}})};
const value={m,g,jobs,setupLicensed};CACHE.set(T,value);for(let o of [...Object.values(m),...Object.values(g)]){o.userData.sharedCache=true;for(const v of Object.values(o))if(v?.isTexture)v.userData.sharedCache=true}return value}
export async function prepareWorldArt(T){const c=materials(T);if(typeof document==='undefined')return[];try{const module=await import('./assets/adult-head-base.js');HEAD=module.adultHeadData;if(HEAD&&!c.loaded){c.loaded=true;c.setupLicensed()}}catch(e){return [{file:'assets/adult-head-base.js',ok:false,error:String(e)}]}return Promise.all(c.jobs)}
class Build{constructor(T,id){this.T=T;this.lib=materials(T);this.root=new T.Group();this.root.name='Original world '+id;this.batches=new Map();this.tmp=new T.Object3D();this.anim=[]}geo(k){return this.lib.g[k]||k}mat(k){return this.lib.m[k]||k}
mesh(type,mat,x,y,z,w=1,h=w,d=w,rx=0,ry=0,rz=0){let g=this.geo(type),m=this.mat(mat),key=g.uuid+'/'+m.uuid,b=this.batches.get(key);if(!b)this.batches.set(key,b={g,m,ts:[]});const o=this.tmp;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);o.updateMatrix();b.ts.push(o.matrix.clone())}
box(m,x,y,z,w,h,d,ry=0){this.mesh('box',m,x,y,z,w,h,d,0,ry,0)}cyl(m,x,y,z,w,h,d=w,rx=0,ry=0,rz=0){this.mesh('cyl',m,x,y,z,w,h,d,rx,ry,rz)}sphere(m,x,y,z,w,h,d){this.mesh('sphere',m,x,y,z,w,h,d)}
beam(m,a,b,th=.10,type='box'){let T=this.T,d=new T.Vector3(...b).sub(new T.Vector3(...a)),p=new T.Vector3(...a).addScaledVector(d,.5),g=this.geo(type),mt=this.mat(m),key=g.uuid+'/'+mt.uuid,v=this.batches.get(key);if(!v)this.batches.set(key,v={g,m:mt,ts:[]});let o=this.tmp;o.position.copy(p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());o.scale.set(th,d.length(),th);o.updateMatrix();v.ts.push(o.matrix.clone())}
loose(type,m,parent=this.root,x=0,y=0,z=0,w=1,h=w,d=w,rx=0,ry=0,rz=0){let o=new this.T.Mesh(this.geo(type),this.mat(m));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.castShadow=!o.material.transparent;o.receiveShadow=true;parent.add(o);return o}
sign(text,x,y,z,w,h,ry=0,bg='#34434a',fg='#e8dcc2',sub=''){if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=512;c.height=128;let f=c.getContext('2d');f.fillStyle=bg;f.fillRect(0,0,512,128);f.strokeStyle='#9e9a85';f.lineWidth=3;f.strokeRect(7,7,498,114);f.fillStyle=fg;f.font='bold 54px Arial';f.textAlign='center';f.textBaseline='middle';f.fillText(text,256,sub?49:66,472);if(sub){f.font='22px Arial';f.fillText(sub,256,98,472)}let t=new this.T.CanvasTexture(c);t.colorSpace=this.T.SRGBColorSpace;let m=new this.T.MeshStandardMaterial({map:t,side:this.T.DoubleSide,roughness:.8,emissive:0x333333,emissiveIntensity:.13});return this.loose('plane',m,this.root,x,y,z,w,h,1,0,ry)}
lamp(x,y,z,c=0xffc991,p=62,r=12){const l=new this.T.PointLight(c,p,r,1.35);l.position.set(x,y,z);this.root.add(l);return l}
finish(){
 // Large opaque scenery batches are tiled spatially for actual frustum
 // culling. Every original matrix is retained; no LOD or quality reduction.
 // Bright fixture groups stay intact to preserve the renderer's glow ordering.
 const stats={sourceBatches:this.batches.size,spatialBatches:0,instances:0,splitBatches:0};
 for(let {g,m,ts} of this.batches.values()){
  let parts=[ts];
  if(ts.length>=128&&!m.transparent&&(m.emissiveIntensity??1)<1.15){
   let cells=new Map(),minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
   for(let v of ts){let x=v.elements[12],z=v.elements[14];minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);let key=Math.floor((x+16)/32)+'/'+Math.floor((z+16)/32),part=cells.get(key);if(!part)cells.set(key,part=[]);part.push(v)}
   if(cells.size>1&&Math.max(maxX-minX,maxZ-minZ)>42){parts=[...cells.values()];stats.splitBatches++;}
  }
  for(let part of parts){let o=new this.T.InstancedMesh(g,m,part.length);part.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.castShadow=!m.transparent&&m.emissive?.getHex()===0;o.receiveShadow=!m.transparent;o.updateMatrix();o.matrixAutoUpdate=false;this.root.add(o);stats.instances+=part.length;stats.spatialBatches++;}
 }
 this.root.userData.staticBatchStats=stats;this.root.userData.update=t=>{for(let f of this.anim)f(t)};return this.root}}
const worldThemes={
dock:{sky:0x263645,fog:0x425160,fogNear:28,fogFar:128,ambient:0x91a5b8,key:0xd9bf9f,accent:0x90bfd7,exposure:1.04},street:{sky:0x282e3a,fog:0x454954,fogNear:27,fogFar:132,ambient:0x9faab8,key:0xf0c18f,accent:0x89b7d1,exposure:1.08},warehouse:{sky:0x242c32,fog:0x454a4f,fogNear:28,fogFar:100,ambient:0x9ba7a0,key:0xe7d3b1,accent:0xbacccc,exposure:1.14},road:{sky:0x293744,fog:0x52626e,fogNear:32,fogFar:178,ambient:0x9faab5,key:0xe0bc95,accent:0x92b9d1,exposure:1.13},terminal:{sky:0x26373e,fog:0x465b63,fogNear:27,fogFar:114,ambient:0xb2c3c4,key:0xe6e1d1,accent:0x9adee8,exposure:1.10},roof:{sky:0x343646,fog:0x55505e,fogNear:36,fogFar:168,ambient:0xb3a7b3,key:0xe8c0a3,accent:0x8dbad1,exposure:1.11}};
export {worldThemes};
function asphalt(b,x,z,w,d,y=.009){const a=new b.T.PlaneGeometry(w,d),u=a.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*.75,u.getY(i)*d*.75);let o=b.loose(a,'ccRoad',b.root,x,y,z,1,1,1,-PI/2);o.castShadow=false}
function puddles(b,seed,n,w,d,y=.018){let r=rng(seed);for(let j=0;j<n;j++){let s=new b.T.Shape(),a=.5+r()*1.7,c=.25+r()*.9;for(let i=0;i<24;i++){let t=i*TAU/24,f=1+.14*Math.sin(t*5+j)+.08*(r()-.5),x=a*Math.cos(t)*f,z=c*Math.sin(t)*f;i?s.lineTo(x,z):s.moveTo(x,z)}s.closePath();let o=b.loose(new b.T.ShapeGeometry(s),'puddle',b.root,(r()-.5)*w,y,(r()-.5)*d,1,1,1,-PI/2,0,r()*PI);o.castShadow=false}}
function pole(b,x,z,h=6,s=1,m='warm'){b.box('stone',x,.13,z,.44,.26,.44);b.cyl('steel',x,h*.5,z,.12,h,.12);b.beam('steel',[x,h-.1,z],[x-s*1.1,h,z],.085,'cyl');b.box('darkmetal',x-s*1.2,h,z,.56,.14,.27);b.box(m,x-s*1.2,h-.085,z,.49,.05,.22)}
function crate(b,x,z,y=0,w=.87,h=.73,d=.79,m='wood'){b.box(m,x,y+h/2,z,w,h,d);for(let s of [-1,1]){b.box('darkmetal',x+s*w*.42,y+h*.52,z,.075,h*1.02,d*1.03);b.box('wood',x,y+h*.11,z+s*d*.51,w,.10,.045);b.box('wood',x,y+h*.89,z+s*d*.51,w,.10,.045)}}
function pallet(b,x,z,y=0){for(let j=0;j<5;j++)b.box('wood',x-.42+j*.21,y+.11,z,.17,.075,.94);for(let s of [-1,0,1])b.box('wood',x+s*.40,y+.04,z,.14,.08,.91)}
function tower(b,x,z,y,w,d,h,seed=1){
 const r=rng(seed),sty=['brick','wall','stoneWarm','stoneDark','brickDeep','plaster'][Math.abs(seed)%6],lit=()=>{let u=r();return u<.12?'litWindow':u<.19?'litWindowCool':u<.23?'litWindowWarm':'dimWindow'};
 const body=(ww,dd,yy,hh,ornate)=>{
  b.box(sty,x,yy+hh*.5,z,ww,hh,dd);
  b.box('darkmetal',x,yy+hh+.055,z,ww+.40,.17,dd+.38);
  b.box('stone',x,yy+hh-.11,z,ww+.19,.14,dd+.20);
  for(let s of [-1,1]){
   for(let p=yy+1.6;p<yy+hh-.76;p+=3.05){
    for(let q=-dd*.35;q<dd*.36;q+=2.05){b.box('darkmetal',x+s*(ww*.5+.018),p,z+q,.050,1.58,1.07);b.box(lit(),x+s*(ww*.5+.058),p,z+q,.040,1.34,.83);if(ornate){b.box('stone',x+s*(ww*.5+.08),p-.75,z+q,.18,.10,1.15);b.box('stone',x+s*(ww*.5+.07),p+.73,z+q,.15,.10,1.05);}}
    for(let q=-ww*.35;q<ww*.36;q+=2.05){b.box('darkmetal',x+q,p,z+s*(dd*.5+.018),1.08,1.58,.05);b.box(lit(),x+q,p,z+s*(dd*.5+.058),.83,1.34,.04);if(ornate){b.box('stone',x+q,p-.75,z+s*(dd*.5+.08),1.15,.10,.18);b.box('stone',x+q,p+.73,z+s*(dd*.5+.07),1.05,.10,.15);}}
   }
   for(let q=-dd*.41;q<dd*.43;q+=dd*.28)b.box('stone',x+s*(ww*.5+.068),yy+hh*.49,z+q,.19,hh*.96,.20);
   for(let q=-ww*.41;q<ww*.43;q+=ww*.28)b.box('stone',x+q,yy+hh*.49,z+s*(dd*.5+.068),.20,hh*.96,.19);
   for(let k=1;k<3;k++)if(ornate){let fy=yy+hh*k/3;b.box('darkmetal',x+s*(ww*.5+.08),fy,z,.18,.14,dd+.3);b.box('darkmetal',x,fy,z+s*(dd*.5+.08),ww+.3,.14,.18)}
  }
 };
 const form=Math.abs(seed)%5;
 if(form===0){body(w,d,y,h*.54,true);body(w*.84,d*.77,y+h*.54,h*.30,true);body(w*.51,d*.56,y+h*.84,h*.16,false)}
 else if(form===1){body(w,d,y,h*.85,true);body(w*.72,d*.72,y+h*.85,h*.15,false)}
 else if(form===2){body(w,d,y,h*.45,true);body(w*.69,d*.78,y+h*.45,h*.45,true);body(w*.39,d*.45,y+h*.90,h*.10,false)}
 else if(form===3){body(w,d,y,h*.72,true);body(w*.82,d*.82,y+h*.72,h*.20,false);body(w*.62,d*.50,y+h*.92,h*.08,false)}
 else{body(w,d,y,h*.66,true);body(w*.75,d*.74,y+h*.66,h*.25,false);body(w*.47,d*.48,y+h*.91,h*.09,false);}
 const top=y+h,roofH=1.6+r()*3.2;
 if(seed%4!==1){b.mesh('pyramid','darkmetal',x,top+roofH*.5,z,w*.51,roofH,d*.52,0,PI/4);b.box('stone',x,top+.11,z,w*.56,.22,d*.56);b.cyl('steel',x,top+roofH+.62,z,.072,1.25,.072)}
 else{b.box('darkmetal',x,top+.55,z,w*.30,1.1,d*.38);b.box('stone',x,top+1.15,z,w*.33,.18,d*.42)}
 if(seed%3===0){b.sphere('redLamp',x,top+roofH+1.27,z,.12,.16,.12);for(let sx of [-1,1])for(let sz of [-1,1]){let xx=x+sx*w*.36,zz=z+sz*d*.36,base=y+h*.66;b.cyl('stone',xx,base+1.07,zz,.78,2.1,.78);b.mesh('cone','darkmetal',xx,base+2.8,zz,1.04,1.8,1.04);b.cyl('steel',xx,base+3.99,zz,.05,.60,.05)}}
 if(seed%5===0){b.box('steel',x,top+.36,z-d*.22,1.4,.70,.9);b.cyl('darkmetal',x,top+1.03,z-d*.22,.91,.65,.91)}
}
function distantDistrict(b,id){
 const r=rng({dock:901,street:902,warehouse:903,road:904,terminal:905,roof:906}[id]),height=id==='roof'?-30:0,dark='darkmetal';
 if(['warehouse','terminal'].includes(id))return;
 for(let s of [-1,1])for(let j=0;j<12;j++){
  const z=-81+j*14.5+(r()-.5)*5,x=s*(43+r()*13),w=8+r()*7,d=9+r()*6,h=id==='roof'?44+r()*39:24+r()*34;
  b.box(dark,x,height+h*.44,z,w,h*.88,d);b.box('wall',x,height+h*.94,z,w*.67,h*.12,d*.65);b.box('stone',x,height+h*.88,z,w+.14,.12,d+.12);
  for(let k=0;k<Math.floor(h*.88/3.15);k++){let yy=height+1.9+k*3.15;for(let q=-1;q<=1;q++){let zz=z+q*d*.24;b.box('black',x-s*(w*.5+.018),yy,zz,.045,1.65,.99);b.box(r()<.26?'litWindow':'dimWindow',x-s*(w*.5+.058),yy,zz,.04,1.44,.78);for(let qz of [-1,1]){let xx=x+q*w*.23;b.box('black',xx,yy,z+qz*(d*.5+.018),.98,1.65,.045);b.box(r()<.26?'litWindow':'dimWindow',xx,yy,z+qz*(d*.5+.058),.78,1.44,.04)}}if(k%4===0){b.box('stone',x,yy-1.10,z,w+.14,.105,d+.14)}}
 for(let sx of [-1,1])for(let q of [-1,0,1]){b.box('wall',x+sx*(w*.5+.04),height+h*.44,z+q*d*.38,.15,h*.86,.16);b.box('wall',x+q*w*.38,height+h*.44,z+sx*(d*.5+.04),.16,h*.86,.15)}
  const hh=2+r()*6;b.mesh('pyramid','darkmetal',x,height+h+hh*.5,z,w*.70,hh,d*.70,0,PI/4);b.cyl('steel',x,height+h+hh+.6,z,.065,1.2,.065);if(j%3===0)b.sphere('redLamp',x,height+h+hh+1.2,z,.17,.17,.17);
 }
}
function landmarkTower(b,x,z,y,w,d,h,seed=1){
 const r=rng(seed),base='stoneDark',trim='stoneWarm',win=()=>r()<.17?'litWindowCool':r()<.26?'litWindowWarm':'dimWindow';
 const mainH=h*.74;b.box(base,x,y+mainH*.5,z,w,mainH,d);b.box(trim,x,y+mainH,z,w+.45,.31,d+.45);
 for(let sx of [-1,1])for(let q of [-1,1]){b.box(trim,x+sx*w*.46,y+mainH*.5,z+q*d*.46,.40,mainH,.40);b.box('darkmetal',x+sx*w*.48,y+mainH+.18,z+q*d*.48,.6,.32,.6);b.mesh('pyramid','darkmetal',x+sx*w*.46,y+mainH+1.23,z+q*d*.46,1.04,1.7,1.04,0,PI/4)}
 for(let sy of [-1,1])for(let j=0;j<Math.floor(mainH/4.0);j++){let yy=y+2.3+j*4.0;for(let q of [-1,0,1]){let zz=z+q*d*.25,xx=x+q*w*.25,l=win();
 b.mesh('arch','stoneWarm',x+sy*(w*.5+.04),yy,zz,1.12,2.52,1,0,sy*PI/2);b.mesh('arch',l,x+sy*(w*.5+.115),yy,zz,.82,2.12,1,0,sy*PI/2);
 b.mesh('arch','stoneWarm',xx,yy,z+sy*(d*.5+.04),1.12,2.52,1,0,sy>0?0:PI);b.mesh('arch',win(),xx,yy,z+sy*(d*.5+.115),.82,2.12,1,0,sy>0?0:PI);}
 if(j%3===0){b.box('darkmetal',x,yy-1.6,z,w+.23,.15,d+.2)}}
 let yy=y+mainH,ww=w*.55,dd=d*.57,topH=h*.24;b.box('brickDeep',x,yy+topH*.5,z,ww,topH,dd);b.box(trim,x,yy+.15,z,ww+.32,.26,dd+.32);
 // Four illuminated circular original municipal clocks, distinct landmark silhouette.
 for(let s of [-1,1]){b.cyl('black',x+s*(ww*.5+.10),yy+topH*.63,z,ww*.40,.12,ww*.40,0,0,PI/2);b.cyl('litWindowWarm',x+s*(ww*.5+.18),yy+topH*.63,z,ww*.31,.07,ww*.31,0,0,PI/2);b.box('darkmetal',x+s*(ww*.5+.235),yy+topH*.63+.26,z,.045,.58,.052);b.box('darkmetal',x+s*(ww*.5+.24),yy+topH*.63,z+.21,.045,.055,.65);
 b.cyl('black',x,yy+topH*.63,z+s*(dd*.5+.10),ww*.40,.12,ww*.40,PI/2,0,0);b.cyl('litWindowWarm',x,yy+topH*.63,z+s*(dd*.5+.18),ww*.31,.07,ww*.31,PI/2,0,0);b.box('darkmetal',x,yy+topH*.63+.27,z+s*(dd*.5+.235),.052,.58,.045);b.box('darkmetal',x+.21,yy+topH*.63,z+s*(dd*.5+.24),.65,.055,.045)}
 b.box(trim,x,yy+topH+.05,z,ww+.38,.21,dd+.38);let sp=6.2+r()*3.8;b.mesh('pyramid','darkmetal',x,yy+topH+sp*.5,z,ww+.10,sp,dd+.10,0,PI/4);b.cyl('steel',x,yy+topH+sp+.62,z,.075,1.25,.075);b.sphere('redLamp',x,yy+topH+sp+1.26,z,.13,.16,.13);
}
function skylineBlock(b,x,z,y,w,d,h,seed){
 const r=rng(seed),style=Math.abs(seed)%5,m=['brickDeep','plaster','stoneDark','stoneWarm','wall'][style],a=h*(style===1?.79:.70);
 b.box(m,x,y+a*.5,z,w,a,d);b.box('darkmetal',x,y+a+.04,z,w+.37,.19,d+.36);
 let w2=w*(style===2?.55:.78),d2=d*(style===2?.58:.76),rem=h-a;b.box(style===3?'stoneDark':m,x,y+a+rem*.5,z,w2,rem,d2);b.box('stoneDark',x,y+h+.05,z,w2+.24,.17,d2+.24);
 for(let s of [-1,1])for(let j=0;j<Math.floor(a/3.5);j++){let yy=y+2+j*3.5,warm=()=>{let u=r();return u<.14?'litWindow':u<.19?'litWindowCool':u<.23?'litWindowWarm':'dimWindow'};for(let q=-1;q<=1;q++){b.box('black',x+s*(w*.5+.025),yy,z+q*d*.25,.055,1.80,1.08);b.box(warm(),x+s*(w*.5+.071),yy,z+q*d*.25,.04,1.52,.84);b.box('black',x+q*w*.25,yy,z+s*(d*.5+.025),1.08,1.80,.055);b.box(warm(),x+q*w*.25,yy,z+s*(d*.5+.071),.84,1.52,.04)}if(j%4===0)b.box(m,x,yy-1.0,z,w+.10,.12,d+.10);}
 for(let s of [-1,1])for(let q of [-1,1]){b.box('stoneDark',x+s*w*.475,y+a*.52,z+q*d*.38,.14,a*.95,.18);b.box('stoneDark',x+q*w*.38,y+a*.52,z+s*d*.475,.18,a*.95,.14)}
 let top=y+h,hp=2+r()*4.3;if(style===0||style===2)b.mesh('pyramid','darkmetal',x,top+hp*.5,z,w2*.97,hp,d2*.97,0,PI/4);else if(style===3){for(let q of [-1,1])b.mesh('pyramid','darkmetal',x+q*w2*.31,top+hp*.45,z,w2*.38,hp*.90,d2*.63,0,PI/4)}else{b.box('darkmetal',x,top+.68,z,w2*.45,1.2,d2*.42);b.cyl('steel',x,top+1.9,z,.12,2.0,.12)}
 if(seed%4===0){b.cyl('steel',x,top+hp+.8,z,.08,1.6,.08);b.sphere('redLamp',x,top+hp+1.64,z,.16,.18,.16)}
}
function cityContinuation(b,id){
 const r=rng({dock:1210,street:1220,road:1240,roof:1260}[id]||1200);
 if(!['dock','street','road','roof'].includes(id))return;
 if(id==='roof'){
  // Surround all roof-facing directions with actual blocks; beyond the stage
  // are stepped rooflines, clock towers, office windows and intersecting streets.
  b.box('darkmetal',0,-30.37,0,440,.54,440);
  for(let s of [-1,1])for(let j=0;j<10;j++){let x=-81+j*17.6,z=s*(79+r()*17),w=10+r()*7,d=10+r()*7,h=32+r()*44;skylineBlock(b,x,z,-30,w,d,h,7000+j*17+s)}
  for(let s of [-1,1])for(let j=0;j<8;j++){let z=-76+j*21,x=s*(78+r()*16),w=11+r()*7,d=10+r()*7,h=40+r()*42;skylineBlock(b,x,z,-30,w,d,h,7200+j*31+s)}
  for(let s of [-1,1]){landmarkTower(b,s*40,s*37,-30,10.2,9.5,53+s*4,7423+s);for(let z of [-55,55])skylineBlock(b,s*18,z,-31,10,9,24+r()*10,7513+z+s)}
  return;
 }
 // Broad underlay prevents exposed prototype map edges, road/quay geometry
 // and buildings continue past the visible playable stage in all directions.
 b.box('darkmetal',0,-.78,0,440,.43,id==='road'?580:440);
 if(id==='road'){
  for(let s of [-1,1]){
    let z=s*184;b.box('road',0,-.15,z,18.3,.30,181);asphalt(b,0,z,18.2,180.8,.0102);
    for(let side of [-1,1]){b.box('concrete',side*11.6,.04,z,1.85,.14,181);b.box('road',side*15.3,-.03,z,3.15,.06,181);b.box('white',side*7.15,.011,z,.15,.018,181);b.box('stone',side*8.75,.026,z,.36,.15,181);
     for(let q=101;q<=270;q+=12){b.box('white',side*3.6,.014,s*q,.10,.018,2.2);if(q%3===2)pole(b,side*10.4,s*q,7.8,side);b.box('steel',side*9.68,.78,s*q,.18,.18,12.05);b.box('steel',side*9.68,.39,s*q,.12,.78,.16)}
    }
    for(let q=98;q<=270;q+=5){b.box('yellow',-.17,.012,s*q,.08,.018,2.3);b.box('yellow',.17,.012,s*q,.08,.018,2.3)}
    for(let side of [-1,1])for(let j=0;j<8;j++){let zz=s*(105+j*22+r()*4),xx=side*(25+r()*8);skylineBlock(b,xx,zz,-.25,10+r()*8,11+r()*6,23+r()*34,8100+j*21+side+s*7);skylineBlock(b,side*(49+r()*14),zz+6,-.25,10+r()*13,13+r()*10,30+r()*45,8240+j*29+side+s*9)}
    // Far overpasses and signed side entrances visible through the highway vanishing point.
    for(let q of [128,188,245]){let zz=s*q;b.box('steel',0,6.42,zz,24,.29,1.02);for(let side of [-1,1])b.box('stone',side*10.9,3.1,zz,1.05,6.2,1.05);b.sign('ГОРОД · ТРАНЗИТ',0,6.82,zz,5.3,.72,s>0?PI:0,'#2b424d','#cbd7d1')}
  }
 }else if(id==='street'){
  for(let s of [-1,1]){
   b.box('road',0,-.16,s*107,24,.32,35);asphalt(b,0,s*107,17.4,34.8,.0104);
   // A clearly authored city intersection, not a featureless wall or world end.
   let cz=s*82;b.box('road',0,-.13,cz,115,.26,15);asphalt(b,0,cz,114.8,14.9,.012);
   for(let side of [-1,1]){b.box('stone',0,.08,cz+side*7.8,115,.16,.23);for(let j=0;j<5;j++){let x=side*(13+j*10.7);skylineBlock(b,x,s*(96+r()*7),-.1,9.5+r()*3,9+r()*4,21+r()*24,8511+j*11+side+s*3);skylineBlock(b,x,s*(70+r()*4),-.1,8.5+r()*3,7+r()*3,18+r()*18,8619+j*13+side+s*7)}
   }
   for(let side of [-1,1])for(let j=0;j<4;j++){let zz=s*(51+j*10.1),x=side*(16.1+r()*1.5);skylineBlock(b,x,zz,-.1,8.8+r()*1.2,7.7+r()*2,14+r()*18,8780+j*15+side+s);}
   // Beyond the cross-street the central backdrop is a distant inhabited
   // clock tower with real windows and a pitched silhouette.
   landmarkTower(b,s*2.9,s*103,-.2,9.5,9.4,37+r()*13,8912+s);
   for(let xx=-48;xx<=48;xx+=5)b.box('white',xx,.014,cz,.55,.014,.06);
  }
 }else if(id==='dock'){
  for(let s of [-1,1]){
   b.box('road',0,-.21,s*111,38,.42,81);asphalt(b,0,s*111,37.9,80.8,.0102);b.box('stone',-18.7,-.7,s*111,1.6,1.4,81);b.box('water',-62,-.54,s*120,85,.12,138);
   for(let j=0;j<6;j++){let z=s*(78+j*12),x=10.4+(j%2)*2.8;containers(b,x,z,0,['redCont','greenCont','blueCont'][j%3]);if(j%2===0)containers(b,x+.05,z,2.74,'creamCont');if(j%3===0)crane(b,20,z,-1);skylineBlock(b,28+r()*10,z,-.3,9+r()*6,8+r()*5,18+r()*26,9000+j*17+s);}
   for(let z of [78,98,118,138])pole(b,8.8,s*z,6.6,1,'warm');
   b.box('brickDeep',14.3,3.6,s*149,14.3,7.2,12.5);b.mesh('pyramid','darkmetal',14.3,8.1,s*149,14.4,1.8,12.8,0,PI/4);b.sign('ПОРТ · СКЛАД',14.3,4.9,s*142.67,4.1,.71,s>0?PI:0,'#373f45','#e4ded0');
  }
 }
}
// Raised factory glazing sits on the existing curbs, outside all actor routes.
function roofArchitecture(b) {
 const halfRun=.67, eave=.61, rise=.41, pitch=Math.atan2(rise,halfRun);
 const slope=Math.hypot(halfRun,rise);
 for(const side of [-1,1]) for(let bay=0;bay<4;bay++){
  // The fifth curb is inside the existing hut/tank assembly at the far end.
  const x=side*13.8,z=-19.2+bay*10.7;
  for(const face of [-1,1]){
   const cx=x+face*halfRun/2;
   for(let pane=0;pane<3;pane++){
    const glass=(side<0 && bay===1 && pane===1)?'litWindowCool':'window';
    b.mesh('box',glass,cx,eave+rise/2,z+(pane-1)*1.02,slope,.042,1.0,0,0,-face*pitch);
   }
   for(const joint of [-1.53,-.51,.51,1.53]){
    b.beam('steel',[x+face*halfRun,eave+.027,z+joint],[x,eave+rise+.027,z+joint],.052);
   }
   b.box('darkmetal',x+face*halfRun,eave,z,.09,.13,3.19);
  }
  b.box('steel',x,eave+rise+.042,z,.095,.07,3.19);
  for(const end of [-1,1]) b.box('steel',x,eave+rise/2,z+end*1.52,.055,rise,.055);
 }
 // Two stair-house elevations face the playable roof. Deep sills and nested
 // reveals retain their relief in side light; neither door face is altered.
 for(const h of [
  {x:12.9,z:-22.1,face:1,width:6,height:3.28},
  {x:-12.5,z:22.8,face:-1,width:6.7,height:2.68}
 ]){
  const {x,z,face,width,height}=h, y=height*.57, at=d=>z+face*d;
  b.box('stoneDark',x,.18,at(.045),width,.36,.15);
  b.box('stoneWarm',x,height-.20,at(.09),width+.12,.14,.26);
  for(const s of [-1,1]){
   const edge=x+s*(width/2-.20);
   b.box('stoneDark',edge,height/2,at(.06),.32,height-.27,.18);
   b.box('stoneWarm',edge,height-.37,at(.13),.44,.22,.21);
  }
  b.box('darkmetal',x,y,at(.055),4.72,1.35,.13);
  for(let i=0;i<5;i++){
   const px=x+(i-2)*.90;
   b.box(i===2 && face<0?'litWindowWarm':'window',px,y,at(.134),.81,1.13,.052);
   b.box('steel',px,y+.22,at(.18),.81,.045,.045);
  }
  b.box('stoneWarm',x,y-.72,at(.15),4.96,.14,.37);
  b.box('stoneDark',x,y+.75,at(.12),4.90,.17,.30);
 }
}
// Gatehouse canopies and the overhead service walk are part of the existing
// masonry portals. Reuse opaque box batches; no lights or textures are added.
function dockGatework(b){
 for(const end of [-1,1]){
  const gateZ=end*31, inward=-end;
  for(const x of [-10.2,10.2]){
   const face=end*28.5, nose=face+inward*1.40;
   b.box('darkmetal',x,6.35,face+inward*.69,5.75,.15,1.52);
   b.box('rust',x,6.29,nose,5.79,.21,.11);
   for(const dx of [-2.46,0,2.46]){
    b.box('steel',x+dx,6.46,face+inward*.69,.09,.08,1.53);
    b.box('darkmetal',x+dx,5.89,face+inward*.09,.20,.83,.15);
    b.beam('steel',[x+dx,5.55,face+inward*.14],[x+dx,6.23,nose-inward*.12],.11);
   }
   for(const dx of [-1.22,1.22]){
    b.box('darkmetal',x+dx,6.23,face+inward*.77,.79,.13,.28);
    b.box('warm',x+dx,6.15,face+inward*.77,.65,.036,.19);
   }
  }
  // The port sign stays forward of the nearest rail on both approaches.
  for(const flank of [-1,1]){
   const z=gateZ+flank*.46;
   b.box('steel',0,8.48,z,14.2,.068,.068);
   b.box('darkmetal',0,7.99,z,14.2,.049,.049);
   for(let j=-3;j<=3;j++) b.box('steel',j*2.28,8.03,z,.063,.95,.063);
  }
  for(const x of [-6.6,6.6]){
   b.box('darkmetal',x,7.27,gateZ,.66,.20,1.36);
   b.beam('rust',[x+Math.sign(x)*.68,6.65,gateZ],[x,7.25,gateZ],.18);
  }
 }
}
function streetsideRichness(b,id){
 if(id==='dock') dockGatework(b);
 if(id==='roof') roofArchitecture(b);
 if(id==='dock'){
  for(let s of [-1,1])for(let z of [-26,26]){b.cyl('darkmetal',s*8.25,.38,z,.58,.76,.58);b.cyl('steel',s*8.25,.77,z,.72,.10,.72);for(let q of [-1,1])b.box('yellow',s*8.25+q*.17,.40,z+.26,.12,.33,.041);b.box('steel',s*8.25,.11,z,.82,.22,.82);}
  for(let s of [-1,1])for(let z of [-18,-10,8,18]){b.cyl('rust',s*7.9,.45,z,.56,.9,.56);for(let yy of [.17,.72])b.cyl('steel',s*7.9,yy,z,.58,.04,.58);b.box('yellow',s*7.95,.49,z+.28,.23,.12,.012)}
  for(let s of [-1,1]){b.sign(s>0?'ПОГРУЗКА':'АРХИВ',s*8.46,2.7,-10,1.75,.52,-s*PI/2,s>0?'#344d5c':'#594657');b.box('neonCyan',s*8.42,3.04,-10,.055,.05,1.7);b.box('neonRose',s*8.42,2.4,-10,.055,.05,1.7)}
 }
 if(id==='street'){
  for(let s of [-1,1]){b.box('concrete',s*9.52,.035,0,1.35,.12,105);for(let z=-49;z<49;z+=1.46){b.box('stone',s*9.46,.105,z,1.27,.033,1.41);b.box('darkmetal',s*8.74,.049,z-.70,.22,.025,.04)}for(let z=-37;z<40;z+=8.7){b.box('darkmetal',s*8.39,.019,z,.43,.026,.54);for(let j=0;j<4;j++)b.box('steel',s*8.39,.036,z-.19+j*.12,.43,.014,.025);b.cyl('darkmetal',s*9.54,.34,z+.55,.15,.68,.15);b.cyl('steel',s*9.54,.69,z+.55,.18,.07,.18);}}
  for(let [x,z,yaw] of [[-9.72,-1.5,PI],[-9.73,24,PI],[9.73,-24,0],[9.72,.5,0]]){let a=car(b,b.root,x,z);a.root.rotation.y=yaw;}
  for(let [x,z] of [[-3.35,-18],[3.34,-3],[-3.4,14],[3.4,29]]){b.cyl('darkmetal',x,.008,z,.69,.010,.69);b.mesh(new b.T.TorusGeometry(.335,.006,6,40),'darkmetal',x,.014,z,1,1,1,-PI/2);for(let j=0;j<6;j++)b.box('steel',x,.017,z,.022,.004,.43,j*PI/6);}
  for(let s of [-1,1])for(let z of [-23,-4,14,30]){b.box('darkmetal',s*11.05,.59,z,.13,1.18,.13);b.box('window',s*11.05,1.20,z,.24,.31,.20);b.box('neonCyan',s*11.05+(-s*.126),1.25,z,.02,.09,.13);b.box('concrete',s*11.05,.06,z,.37,.12,.33);}
  for(let s of [-1,1])for(let z of [-21.5,-11.4,9.3,20.2]){b.box('darkmetal',s*10.15,.18,z,.50,.36,1.48);b.box('wood',s*10.15,.46,z,.56,.16,1.65);b.box('darkmetal',s*10.4,.75,z,.13,.43,1.48);b.cyl('darkmetal',s*10.85,.44,z+1.23,.43,.88,.43)}
  for(let s of [-1,1])for(let j=0;j<4;j++){let z=-28+j*19;const hue=(j+s)%2?'neonCyan':'neonRose';b.box(hue,s*12.01,3.65,z,.06,.10,2.45);b.box(hue,s*11.96,2.6,z+.98,.06,2.1,.07);b.sign(['НОЧНОЕ КАФЕ','ГОРОДСКИЕ ВЕСТИ','ПЕРЕХОД','КИНО'][j],s*12.04,3.9,z,2.5,.51,-s*PI/2,j%2?'#253943':'#402b34')}
 }
 if(id==='road'){
  for(let s of [-1,1]){b.box('road',s*15.3,-.022,0,3.15,.058,182);b.box('concrete',s*11.60,.045,0,1.85,.15,182);b.box('stone',s*12.59,.102,0,.22,.19,182);
   for(let z=-89;z<90;z+=2.6){b.box('stone',s*11.61,.12,z,1.70,.022,2.55);b.box('white',s*15.3,.014,z,.06,.012,1.1);}
   for(let z=-80;z<=80;z+=14.0){b.box('stone',s*19.4,.11,z,2.4,.22,4.5);b.box('darkmetal',s*19.4,.65,z,2.2,1.0,4.3);b.box('steel',s*19.4,1.25,z,2.25,.25,4.4);b.sign('ГОТЭМ',s*18.15,1.2,z,1.75,.48,-s*PI/2,'#303b4a','#e8d9ba');}
   for(let z=-83;z<84;z+=6.4){b.cyl('steel',s*12.55,.40,z,.11,.82,.11);b.box('darkmetal',s*12.55,.66,z+2.9,.13,.12,5.85)}
  }
 }
 if(id==='warehouse'){for(let s of [-1,1]){for(let j=0;j<5;j++){let z=-23+j*11.5;b.box('darkmetal',s*9.12,.12,z,1.37,.24,1.20);b.box('steel',s*9.12,.53,z,1.19,.64,.99);for(let yy=.30;yy<=.72;yy+=.11)b.box('darkmetal',s*8.51,yy,z,.045,.045,.86);b.box('yellow',s*8.47,.79,z,.05,.12,.74)}for(let z=-25;z<=25;z+=5.0){b.box('yellow',s*7.61,.023,z,.17,.020,.78,PI*.24*s);b.box('darkmetal',s*7.63,.023,z+.37,.17,.018,.49,PI*.24*s)}}for(let s of [-1,1])for(let z of [-22,-12,9,20]){b.cyl('rust',s*8.1,.48,z,.59,.96,.59);for(let y of [.15,.78])b.cyl('darkmetal',s*8.1,y,z,.61,.045,.61);b.box('yellow',s*9.0,2.8,z,.055,.15,1.2);}for(let s of [-1,1]){b.sign('СЕКТОР '+(s>0?'Б':'А'),s*9.55,3.8,0,2.4,.60,-s*PI/2);b.box('redLamp',s*9.53,4.2,0,.13,.15,.15)}}
 if(id==='terminal'){for(let s of [-1,1])for(let z of [-18,0,18]){b.box('darkmetal',s*4.4,5.67,z,3.45,.82,.16);b.sign('ПЛАТФОРМЫ · РЕЙСЫ',s*4.4,5.68,z+.09,3.25,.65,0,'#303a43','#dfd8bd','01   02   03   04   05   06');b.sign('ПЛАТФОРМЫ · РЕЙСЫ',s*4.4,5.68,z-.09,3.25,.65,PI,'#303a43','#dfd8bd','01   02   03   04   05   06');for(let q of [-1,1])b.beam('steel',[s*4.4+q*1.42,6.03,z],[s*4.4+q*1.42,8.1,z],.05,'cyl');b.box('neonCyan',s*4.4,6.12,z+.09,3.40,.065,.05)}
 for(let j=0;j<4;j++){let z=-20+j*12; b.sign(['БИЛЕТЫ','ТАБЛО','СЕКТОР B','ВЫХОД'][j],8.38,4,z,2.3,.52,-PI/2);b.box('neonCyan',8.39,4.28,z,.055,.05,2.15);b.box('darkmetal',14.3,.50,z,.62,1,.62);b.box('steel',14.3,1.06,z,.7,.14,.7)}}
}
function containers(b,x,z,y,m,len=6.1){let w=2.55,h=2.67;b.box(m,x,y+h*.5,z,w,h,len);for(let s of [-1,1]){for(let j=-Math.floor(len*2);j<=Math.floor(len*2);j++)b.box(m,x+s*(w*.5+.026),y+h*.5,z+j*.24,.075,h*.86,.10);for(let yy of [.10,h-.10])b.box('darkmetal',x+s*w*.49,y+yy,z,.13,.17,len+.09);for(let zz of [-len*.495,len*.495])b.box('steel',x+s*w*.48,y+h*.5,z+zz,.165,h,.17)}for(let j=-4;j<=4;j++)b.box(m,x+j*.25,y+h*.5,z-len*.5-.026,.10,h*.85,.07);for(let j of [-.70,-.34,.34,.70])b.box('steel',x+j,y+h*.5,z-len*.5-.07,.035,h*.8,.045)}
function crane(b,x,z,s=1){for(let u of [-2.4,2.4]){b.box('steel',x+u,.42,z,1.22,.84,1.8);b.box('rust',x+u,6.6,z,.43,13.2,.43)}for(let i=0;i<4;i++){let y=2.4+i*2.7;b.beam('rust',[x-2.4,y,z],[x+2.4,y+2.6,z],.16);b.beam('steel',[x+2.4,y,z],[x-2.4,y+2.6,z],.12)}b.box('rust',x,13.3,z,6.2,.45,.6);b.beam('rust',[x-2.4,13.3,z],[x+s*7.9,16,z],.40);b.beam('rust',[x+2.4,13.3,z],[x+s*7.9,16,z],.40);b.box('rust',x+s*2.7,15.9,z,11,.33,.4);b.beam('darkmetal',[x+s*7.5,15.9,z],[x+s*7.5,7,z],.05,'cyl')}
function arch(b,x,z,s,w=4,h=6){b.box('darkmetal',x,h*.39,z,w*.92,h*.77,.18);b.box('window',x,h*.62,z-s*.10,w*.78,h*.30,.055);for(let q of [-1,0,1])b.box('steel',x+q*w*.23,h*.62,z-s*.16,.07,h*.3,.05);for(let q of [-1,1])b.box('stone',x+q*w*.43,h*.27,z,.25,h*.54,.28);for(let i=0;i<12;i++){let a=i*PI/12,c=(i+1)*PI/12;b.beam('stone',[x+w*.43*Math.cos(a),h*.54+w*.32*Math.sin(a),z],[x+w*.43*Math.cos(c),h*.54+w*.32*Math.sin(c),z],.24)}}
function dock(b){b.box('road',0,-.21,0,38,.42,143);asphalt(b,0,0,37.9,142);b.box('water',-62,-.54,0,85,.12,220);b.box('stone',-18.7,-.7,0,1.6,1.4,143);let r=rng(646),cs=['redCont','greenCont','blueCont','creamCont'];for(let s of [-1,1]){for(let j=0;j<9;j++){let z=-33+j*8.4+(j%2?.28:-.3),x=s*(9.6+(j%3)*.65);containers(b,x,z,0,cs[j%4]);if(j%3!==1)containers(b,x+.05,z+.05,2.74,cs[(j+1)%4]);if(j%2===0)containers(b,s*15.0,z+1,0,cs[(j+2)%4])}for(let z of [-38,-15,14,38])pole(b,s*8.8,z,6.6,s,s<0?'warm':'cold');for(let z of [-34,29])crane(b,s*20,z,-s);for(let j=0;j<7;j++)tower(b,-33+j*10.6,s*(62+r()*13),-.7,8+r()*4,8+r()*5,20+r()*30,101+j*17+s);for(let j=0;j<5;j++)tower(b,s*(34+r()*10),-44+j*21,-.7,10,9,20+r()*27,700+j*11+s);for(let x of [-10.2,10.2]){b.box('brick',x,4.2,s*31,7.4,8.4,5);b.box('stone',x,8.5,s*31,7.8,.4,5.4);arch(b,x,s*28.4,s,5.3,6);b.box('litWindow',x,7.55,s*28.35,2.4,.7,.04)}for(let x of [-7.3,7.3])b.box('rust',x,3.8,s*31,.35,7.6,.41);b.box('steel',0,7.5,s*31,15.3,.3,1.3);b.box('steel',0,8.7,s*31,15.3,.25,.3);for(let x=-7;x<7;x+=2.1)b.beam('rust',[x,7.6,s*31],[x+2.1,8.6,s*31],.13);b.sign('ГОТЭМ · ПОРТ 03',0,8.05,s*30.4,4.7,.65,s>0?PI:0);b.lamp(0,6.8,s*31,0xecb877,90,17)}for(let j=0;j<6;j++){pallet(b,8.1,-13+j*5.2);crate(b,8.1,-13+j*5.2,.15)}b.box('wall',-9.43,1.12,1.6,.15,2.24,2.0);for(let z of [.68,2.52])b.box('wall',-8.85,1.12,z,1.24,2.24,.15);b.box('wall',-8.24,.54,1.6,.15,1.08,1.85);b.box('wall',-8.24,2.02,1.6,.15,.39,1.85);b.box('stone',-8.23,1.15,1.60,.26,.12,1.30);b.box('architecturalGlass',-8.17,1.55,1.6,.04,.69,1.16);b.box('steel',-8.14,1.55,1.6,.055,.70,.045);b.box('wood',-8.82,.81,1.6,.55,.09,1.12);for(let z of [1.12,2.08])b.box('darkmetal',-8.82,.41,z,.09,.8,.10);b.box('darkmetal',-8.85,1.02,1.48,.13,.32,.43);b.box('litWindowCool',-8.77,1.07,1.48,.035,.23,.33);b.box('seatLeather',-9.12,.51,1.89,.30,.10,.34);b.box('seatLeather',-9.25,.78,1.89,.11,.44,.33);b.box('darkmetal',-8.85,2.32,1.6,1.68,.22,2.5);b.box('warm',-8.86,2.13,1.66,.35,.035,.39);b.sign('НА ПЕРЕРЫВЕ',-8.17,.98,1.66,1.2,.29,PI/2,'#554c45');b.box('redLamp',-8.12,2.12,1.02,.16,.14,.16);b.lamp(-8,2.17,1.1,0xdd4b37,22,6);b.sign('ХРУПКОЕ',7.72,.60,-.65,.72,.26,-PI/2,'#66533b');for(let z=-55;z<56;z+=5)b.box('white',0,.015,z,.09,.017,2.15);puddles(b,42,32,17,75);b.lamp(7.7,4.8,-4.8,0xf0b572,52,10);b.lamp(-8.1,4.7,6.8,0x98cdee,66,12)}
function building(b,s,z,w,levels,seed){let x=s*16,face=s*12.5,h=levels*3+1,r=rng(seed),m=['brick','wall','stoneWarm','brickDeep','plaster'][Math.abs(seed)%5];b.box(m,x,h*.5,z,7,h,w);b.box('stone',face,.4,z,.40,.8,w+.15);for(let k=0;k<=levels;k++)b.box('stone',face-s*.12,1+k*3,z,.32,.13,w+.2);for(let e of [-1,1])b.box('stone',face-s*.12,h*.52,z+e*w*.46,.25,h,.25);let cols=Math.floor(w/2.5);for(let k=1;k<=levels;k++)for(let j=1;j<=cols;j++){let zz=z-w/2+j*w/(cols+1),y=1.2+(k-.52)*3;let ar=(seed+j+k)%4!==1,brightness=r()<.32?'litWindow':'dimWindow';if(ar){
 b.mesh('arch','stone',face-s*.053,y+.055,zz,1.27,1.98,1,0,-s*PI/2);b.mesh('arch','darkmetal',face-s*.095,y+.035,zz,1.08,1.84,1,0,-s*PI/2);b.mesh('arch',brightness,face-s*.135,y+.032,zz,.85,1.61,1,0,-s*PI/2);b.box('steel',face-s*.174,y-.048,zz,.036,1.5,.043);b.box('steel',face-s*.178,y+.04,zz,.036,.042,.82);
 }else{b.box('darkmetal',face-s*.07,y,zz,.17,1.76,1.16);b.box(brightness,face-s*.18,y,zz,.03,1.55,.91);b.box('steel',face-s*.22,y,zz,.036,1.55,.045);b.box('steel',face-s*.22,y-.10,zz,.036,.047,.92);}
 b.box('stone',face-s*.32,y-.83,zz,.43,.11,1.35);if((seed+j)%3===0)b.box('stone',face-s*.24,y+.90,zz,.28,.10,1.30)}for(let j=1;j<=cols;j++){let zz=z-w/2+j*w/(cols+1);let bay=w/(cols+1),open=(j+seed)%4===0;b.box('stone',face-s*.05,1.37,zz,.18,2.68,bay*.94);b.box('black',face-s*.165,1.33,zz,.17,2.35,bay*.84);b.box(open?'litWindow':j%3===0?'steel':'window',face-s*.28,1.37,zz,.04,2.01,bay*.73);if(open){b.box('wood',face-s*.33,.78,zz,.055,.23,bay*.68);for(let q of [-1,0,1])b.box(q%2?'navy':'wine',face-s*.38,1.01,zz+q*bay*.20,.09,.19,.24);b.box('glass',face-s*.42,1.38,zz,.045,1.93,bay*.71);}for(let q of [-1,1])b.box('steel',face-s*.43,1.36,zz+q*bay*.22,.08,2.06,.048);b.box('steel',face-s*.43,1.78,zz,.08,.063,bay*.76);b.box('stone',face-s*.45,2.58,zz,.37,.11,bay*.94);}b.box('darkmetal',face-s*.82,3,z,1.45,.18,w*.86);b.box(seed%2?'navy':'red',face-s*.87,3.13,z,1.55,.16,w*.86);b.box('stone',x,h-.28,z,7.36,.22,w+.34);b.box('darkmetal',x,h+.05,z,7.44,.27,w+.42);for(let zz=z-w*.40;zz<z+w*.42;zz+=1.38)b.box(m,face-.05*s,h+.45,zz,.62,.48,.56);if(seed%3===0){b.mesh('pyramid','darkmetal',x,h+1.2,z,7.3,2.5,w*.94,0,PI/4);for(let q of [-1,1])b.mesh('cone','stone',face-s*.12,h+2,z+q*w*.40,.65,2.1,.65)}for(let zz=z-w*.36;zz<z+w*.4;zz+=2.4){b.box('darkmetal',face-s*.30,4.27,zz,.22,.21,.97);b.box('stone',face-s*.24,4.34,zz,.27,.11,1.10)}}
function tree(b,x,z,seed){let r=rng(seed),h=3.1+r()*1.7;b.cyl('bark',x,h*.44,z,.18,h*.88,.18);for(let i=0;i<7;i++){let a=i*TAU/7,p=[x+Math.cos(a)*(.6+r()*.75),h*.80+r()*.72,z+Math.sin(a)*(.6+r()*.75)];b.beam('bark',[x,h*.50,z],p,.075,'cyl');for(let j=0;j<8;j++){let q=[p[0]+(r()-.5)*1.18,p[1]+(r()-.5)*1.02,p[2]+(r()-.5)*1.18],d=.65+r()*.62;b.mesh('leafCluster','leafDetail',...q,d,d*.85,d*1.04,r()*PI,r()*PI,r()*PI);if(j<3)b.beam('bark',p,q,.026,'cyl')}}}
function ornatePole(b,x,z,h=5.1,s=1){b.cyl('stone',x,.13,z,.44,.26,.44);b.cyl('darkmetal',x,.68,z,.27,.87,.27);b.cyl('steel',x,2.62,z,.10,3.8,.10);for(let y of [.29,.50,.96,4.22])b.cyl('batTrim',x,y,z,.19,.075,.19);let a=[x,h-.55,z],end=[x-s*.74,h-.15,z];let old=a;for(let j=1;j<=7;j++){let u=j/7,p=[x-s*.74*u,h-.55+.62*Math.sin(u*PI*.58),z];b.beam('darkmetal',old,p,.065,'cyl');old=p}b.cyl('darkmetal',end[0],h-.26,z,.11,.15,.11);b.box('warm',end[0],h-.53,z,.28,.39,.28);for(let xx of [-1,1])for(let zz of [-1,1])b.box('darkmetal',end[0]+xx*.155,h-.53,z+zz*.155,.04,.45,.04);b.mesh('pyramid','darkmetal',end[0],h-.25,z,.45,.22,.45,0,PI/4);b.mesh('pyramid','darkmetal',end[0],h-.80,z,.34,.15,.34,PI,PI/4)}
function street(b){b.box('road',0,-.15,0,24,.30,192);asphalt(b,0,0,17.4,191);let r=rng(710);for(let s of [-1,1]){b.box('concrete',s*15,-.02,0,12.7,.22,108);b.box('stone',s*8.85,.10,0,.24,.26,108);for(let z=-44,j=0;z<=44;z+=10.5,j++)building(b,s,z,10.1,3+j%3,713+j*11+s);for(let j=0;j<8;j++)tower(b,s*(21+r()*8),-45+j*13.4,-.08,9+r()*4,8+r()*7,22+r()*31,713+j*11+s);for(let z of [-32,-12,11,31])ornatePole(b,s*9.75,z,5.6,s);for(let z of [-24,24])tree(b,s*10.15,z,351+z*s);for(let z of [-29,0,29])b.cyl('steel',s*9.18,.54,z,.15,1.08);b.sign(s<0?'КАФЕ АРКА':'СЕРВИС',s*11.52,3.43,-3.5,2.35,.63,-s*PI/2,s<0?'#76382f':'#244d59');b.sign('ГОТЭМ · ПАССАЖ',s*11.52,3.48,17.4,2.5,.59,-s*PI/2);car(b,b.root,s*7.55,s<0?-27:26,'carBlue')}for(let s of [-1,1]){let z=s*37;b.box('brick',0,8.2,z,25,1.5,2.2);b.box('steel',0,7.35,z,25,.35,1.9);for(let x of [-10,10])b.box('stone',x,3.6,z,1.15,7.2,1.38);tower(b,-14,z+s*13,-.08,11,9,34,1012+s);tower(b,15,z+s*17,-.08,10,9,42,1103+s);for(let side of [-1,1]){tower(b,side*12.3,z+s*31,-.08,9.3,12,25+side*2,1112+s+side);tower(b,side*14.7,z+s*48,-.08,11,10,38+side*3,1212+s+side);b.box('stone',side*8.83,.08,z+s*18.5,.20,.16,39);}for(let zz=42;zz<95;zz+=5)b.box('white',0,.015,s*zz,.06,.017,1.8);for(let side of [-1,1]){tower(b,side*6.8,s*77,-.08,6.6,8.5,26+side*2,1420+s+side);tower(b,side*8.6,s*94,-.08,7.8,11,45-side*4,1450+s+side);for(let z of [55,70,83])ornatePole(b,side*9.75,s*z,5.6,side);b.box('stone',side*8.92,.1,s*66,.25,.20,40)}b.box('brick',0,8.5,s*65,19.5,1.0,1.12);b.box('steel',0,7.92,s*65,19.6,.18,1.1);for(let side of [-1,1]){b.box('stone',side*8.8,4.0,s*65,.84,8.0,1.08);b.box('neonRose',side*5.2,8.55,s*64.4,2.4,.08,.05);}b.sign('ГОТЭМ · ЦЕНТР',0,8.55,s*64.39,3.8,.58,s>0?PI:0,'#34414f','#e5cbaa');}for(let z=-55;z<56;z+=5)b.box('white',0,.015,z,.09,.017,2.15);for(let z of [-15.9,15.9])for(let x=-7.65;x<7.7;x+=1.1)b.box('white',x,.018,z,.56,.016,2.7);puddles(b,501,44,15.3,76);b.lamp(-8.1,4.7,-12,0xffc190,66,12);b.lamp(8.3,4.7,11,0xacd9fa,62,12);const pass=van(b,b.root,6.25,-22);b.root.userData.passVehicle=pass;b.root.userData.vehicles=[pass]}
function rack(b,x,z,seed){let r=rng(seed);for(let s of [-1,1])for(let q of [-2.5,0,2.5])b.box('darkmetal',x+s*.9,2.6,z+q,.12,5.2,.12);for(let y of [.27,1.82,3.38,4.95]){b.box('steel',x,y,z,2,.14,5.2);for(let s of [-1,1])b.box('rust',x+s*.99,y+.04,z,.09,.16,5.2);if(y<4.8)for(let j=0;j<5;j++)if(r()>.16){let h=.35+r()*.66,zz=z-2+j,w=.66+.63*r(),s=Math.sign(x)||1;if((j+seed)%5===0){b.cyl(j%2?'rust':'blueCont',x,y+.09+h/2,zz,.59,h,.59);for(let yy of [y+.12,y+h+.04])b.cyl('steel',x,yy,zz,.62,.045,.62);b.box('yellow',x-s*.31,y+.31,zz,.024,.18,.23);}else{let k=j%2?'wood':'cardboard';b.box(k,x,y+.08+h/2,zz,w,h,.83);for(let q of [-1,1])b.box('darkmetal',x+q*w*.34,y+.08+h/2,zz,.037,h*.98,.84);b.box('cream',x-s*(w*.5+.013),y+.08+h*.63,zz,.022,.13,.26);b.box('darkmetal',x-s*(w*.5+.026),y+.08+h*.63,zz,.018,.046,.16);}}}}
function fan(b,x,y,z){let p=group(b.T,b.root,x,y,z);b.loose('cyl','darkmetal',p,0,0,0,.38,.2,.38);for(let i=0;i<4;i++){let q=group(b.T,p);q.rotation.y=i*PI/2;b.loose('box','steel',q,0,0,.48,.21,.045,.82)}b.anim.push(t=>p.rotation.y=t*.87)}
function interiorOffice(b,x,z,side,kind='office'){
 const w=4.3,d=4.65,h=2.65,front=x-side*w*.5;const wm=kind==='station'?'stoneDark':'wall',trim='steel';
 b.box('concrete',x,.08,z,w,.16,d);b.box(wm,x+side*w*.5,.5*h,z,.16,h,d);for(let s of [-1,1])b.box(wm,x,h*.5,z+s*d*.5,w,h,.16);
 b.box(wm,front,.45,z,.17,.90,d);b.box(wm,front,2.44,z,.17,.40,d);b.box('darkmetal',front,h*.50,z-d*.42,.23,h,d*.17);
 for(let q of [-1,0,1]){b.box(trim,front-side*.04,1.61,z+q*d*.27,.10,1.40,.065);b.box('architecturalGlass',front-side*.09,1.62,z+q*d*.27+.15,.04,1.30,d*.21)}
 b.box('darkmetal',x,2.73,z,w+.24,.17,d+.24);b.box('cold',x,2.56,z,.75,.05,.4);
 // Actual desk, drawers, padded seat and screen standing inside the glass.
 b.box('wood',x-side*.34,.86,z-.30,1.0,.10,1.71);for(let q of [-1,1])b.box('darkmetal',x-side*.34,.46,z-.30+q*.69,.09,.80,.10);b.box('steel',x+side*.04,.43,z+.28,.62,.71,.45);b.box('darkmetal',x-side*.73,1.13,z-.34,.11,.40,.65);b.box('litWindowCool',x-side*.80,1.16,z-.34,.025,.29,.51);b.box('black',x-side*.66,.93,z+.18,.41,.035,.27);
 b.box('seatLeather',x+side*.57,.49,z-.05,.45,.12,.43);b.box('seatLeather',x+side*.79,.79,z-.05,.13,.48,.42);b.cyl('steel',x+side*.57,.26,z-.05,.082,.48,.082);b.box('darkmetal',x+side*.57,.06,z-.05,.52,.06,.49);
 b.box('steel',x+side*1.50,1.12,z-1.20,.12,1.9,.98);for(let q of [-1,0,1]){b.box('wood',x+side*1.39,.94+q*.48,z-1.20,.21,.045,.94);b.box(q%2?'cream':'cardboard',x+side*1.36,.98+q*.48,z-1.17,.23,.24,.31);}
 b.sign(kind==='station'?'СПРАВОЧНАЯ':'ДИСПЕТЧЕР',front-side*.095,2.43,z,2.80,.36,-side*PI/2,'#303a43','#e4dfd1');b.box('neonCyan',front-side*.10,2.66,z,.065,.044,2.75);
}
// Fixed hardware on the public-facing warehouse racks. Use existing batched
// box/beam materials only: no textures, scene nodes or interactive anchors.
function warehouseRackFace(b,x,z,side,bay){
 const face=x-side*1.04,end=z-2.47,cy=3.42,cz=z-1.73;
 // A dark enamel bay marker with a painted digit and a left/right aisle band.
 // Stencil segments are shared box instances rather than a texture per bay.
 b.box('darkmetal',face,cy,cz,.024,.52,.70);
 b.box('yellow',face-side*.016,cy,cz-.27,.010,.46,.046);
 if(side>0)b.box('yellow',face-side*.016,cy,cz-.20,.010,.46,.024);
 const mask=[0,6,91,79,102,109,125,7,127,111][bay];
 const strokes=[[0,.18,true],[.082,.088,false],[.082,-.088,false],[0,-.18,true],[-.082,-.088,false],[-.082,.088,false],[0,0,true]];
 for(let j=0;j<7;j++)if(mask&(1<<j)){const [hz,hy,bar]=strokes[j];
   b.box('cream',face-side*.019,cy+hy,cz+side*(hz+.034),.010,bar?.034:.137,bar?.138:.032);
 }
 // Closed rack end: an X brace behind the uprights, a battered kick guard
 // and foot plates remain within the original storage bay footprint.
 b.beam('steel',[x-.84,.34,end],[x+.84,1.74,end],.055);
 b.beam('steel',[x+.84,.34,end+.07],[x-.84,1.74,end+.07],.055);
 for(const d of [-1,1]){
   b.box('steel',x+d*.90,.038,end,.25,.068,.23);
   b.box('yellow',x+d*.90,.36,end,.17,.56,.15);
   b.box('darkmetal',x+d*.90,.42,end-.079,.17,.075,.012);
 }
}
function warehouse(b){b.box('floor',0,-.2,0,38,.4,62);for(let s of [-1,1]){b.box('brick',s*17.9,1.7,0,.75,3.4,62);b.box('wall',s*18,4.82,0,.55,2.84,62);b.box('wall',s*18,9.20,0,.55,1.44,62);for(let z=-26;z<27;z+=7){b.box('steel',s*16.85,4.8,z,.45,9.6,.52);b.box('wall',s*18,7.50,z+6.05,.55,2.5,1.72);b.box('architecturalGlass',s*17.93,7.5,z+2.6,.065,2.0,4.8);b.box('stone',s*17.82,6.43,z+2.6,.32,.17,4.9);b.box('stone',s*17.82,8.56,z+2.6,.32,.17,4.9);for(let j=-1;j<=1;j++)b.box('steel',s*17.43,7.5,z+2.6+j*1.15,.08,2.1,.07)}for(let z=-24,j=0;z<=24;z+=6,j++){if(s<0&&j===2||s>0&&j===6){interiorOffice(b,s*13.0,z,s);continue;}rack(b,s*10.9,z,438+j*51+s);warehouseRackFace(b,s*10.9,z,s,j+1);if(j%2===0)rack(b,s*14.75,z,830+j*30+s);if(j%3===0){pallet(b,s*8.8,z);crate(b,s*8.8,z,.15)}}for(let j=0;j<6;j++){let zz=-31+j*12;skylineBlock(b,s*(27+j%2*4),zz,-.25,8.9,10.8,14+j%4*4,3270+j*17+s)}b.box('yellow',s*7.8,.016,0,.105,.017,59);b.box('steel',s*15.05,6.4,0,3.5,.15,50);for(let z=-24;z<25;z+=1.4)b.box('steel',s*13.4,7,z,.06,1.0,.06);b.box('steel',s*13.4,7.52,0,.1,.07,50)}b.box('wall',0,10.15,0,36.4,.3,61.8);for(let z=-28;z<=28;z+=7){b.box('steel',0,9.65,z,35.8,.24,.35);for(let s of [-1,1]){b.beam('steel',[0,9.65,z],[s*17.8,9.15,z],.17);b.beam('steel',[s*2,9.65,z],[s*8.4,8.8,z],.15);b.beam('steel',[s*8.4,8.8,z],[s*15.6,9.65,z],.15);b.box('darkmetal',s*4.5,8.4,z,3.2,.16,.72);b.box('cold',s*4.5,8.29,z,2.9,.085,.55)}if(z%14===0)fan(b,0,8.2,z)}for(let s of [-1,1]){b.box('brick',0,2,s*30.4,36,4,.72);b.box('wall',0,7.2,s*30.4,36,6.4,.52);for(let x of [-11,0,11]){b.box('darkmetal',x,2.4,s*30,s*0+5.9,4.6,.28);for(let j=0;j<19;j++)b.box('steel',x,.35+j*.225,s*29.84,5.65,.095,.07)}}b.sign('ГОТЭМСКИЙ СКЛАД',0,6.0,29.88,4.2,.85,PI);puddles(b,827,25,15,53);b.lamp(-4.5,8,-7,0xbce7ff,88,16);b.lamp(4.5,8,7,0xf2cda4,96,16)}
function group(T,p,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
function bevel(T,w,h,d,r=.055){r=Math.min(r,w*.2,h*.2,d*.2);let a=w/2-r,c=h/2-r,s=new T.Shape();s.moveTo(-a,-c);s.lineTo(a,-c);s.lineTo(a,c);s.lineTo(-a,c);s.closePath();let dep=d-2*r,g=new T.ExtrudeGeometry(s,{depth:dep,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,steps:1});g.translate(0,0,-dep/2);return g}
// A rounded shoulder and recessed, staggered tread are one indexed tire mesh.
// Its maximum radius and axle stay exactly where the original rolling rig expects.
const VEHICLE_TREADS=new WeakMap();
function wheelTreadGeo(T){
 if(VEHICLE_TREADS.has(T))return VEHICLE_TREADS.get(T);
 const profile=[[.34,-.48],[.40,-.48],[.455,-.43],[.485,-.32],[.496,-.23],[.5,-.10],[.498,0],[.5,.10],[.496,.23],[.485,.32],[.455,.43],[.40,.48],[.34,.48],[.34,-.48]];
 const n=96,p=[],uv=[],idx=[];
 for(let j=0;j<profile.length;j++){
  const [radius,y]=profile[j],onTread=1-clamp((Math.abs(y)-.18)/.19,0,1);
  for(let i=0;i<=n;i++){
   const a=TAU*i/n,phase=24*a+Math.abs(y)*9,groove=Math.max(0,Math.cos(phase))**10;
   const r=radius-onTread*.015*groove;
   p.push(Math.sin(a)*r,y,Math.cos(a)*r);uv.push(i/n,j/(profile.length-1));
  }
 }
 for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){
  const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,d,a,d,c);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 smoothVehicleSeam(g,profile.length,n);g.userData.sharedCache=true;VEHICLE_TREADS.set(T,g);return g;
}
function wheel(b,p,x,y,z,d=.78,width=.25,s=1){
 const T=b.T,o=group(T,p,x,y,z);o.rotation.z=PI/2;
 // Terminal trolley casters are only 20 cm across, not automobile rims.
 // Keep their original radius and pivot, with a solid bearing on each face.
 // Merge inside the wheel so non-vehicle callers also have four draw buckets.
 if(d<=.22){
  b.loose('tire','rubber',o,0,0,0,d,width,d);
  for(const side of [s,-s]){
   b.loose('round','darkmetal',o,0,side*width*.43,0,d*.66,.016,d*.66);
   b.loose('round','steel',o,0,side*width*.58,0,d*.48,.014,d*.48);
   b.loose('round','chrome',o,0,side*width*.70,0,d*.15,.013,d*.15);
  }
  mergeRigid(T,o);return o;
 }
 b.loose(wheelTreadGeo(T),'rubber',o,0,0,0,d,width,d);
 // The dish, bead and separated spoke faces are present on both sides: the
 // rotating group retains its original transform, not two extra animated rigs.
 for(const side of [s,-s]){
  const face=side*width;
  b.loose('round','darkmetal',o,0,face*.43,0,d*.66,.042,d*.66);
  b.loose('round','steel',o,0,face*.51,0,d*.60,.034,d*.60);
  b.loose('round','darkmetal',o,0,face*.60,0,d*.52,.018,d*.52);
  b.loose(new T.TorusGeometry(d*.323,d*.015,7,48),'chrome',o,0,face*.55,0,1,1,1,PI/2);
  b.loose(new T.TorusGeometry(d*.405,d*.006,5,48),'rubber',o,0,face*.481,0,1,1,1,PI/2);
  for(let i=0;i<5;i++){
   const a=i*TAU/5;
   for(const q of [-1,1]){
    const t=a+q*.17,r=d*.18;
    b.loose('box','batTrim',o,Math.sin(t)*r,face*.66,Math.cos(t)*r,d*.039,.018,d*.29,0,t);
    b.loose('box','chrome',o,Math.sin(t)*r,face*.697,Math.cos(t)*r,d*.010,.008,d*.22,0,t);
   }
   const bolt=a+PI/5;
   b.loose('round','chrome',o,Math.sin(bolt)*d*.079,face*.69,Math.cos(bolt)*d*.079,d*.032,.017,d*.032);
  }
  b.loose('round','chrome',o,0,face*.70,0,d*.13,.025,d*.13);
 }
 return o;
}
function smoothVehicleSeam(g,count,n){
 const a=g.attributes.normal;
 for(let j=0;j<count;j++){
  const i=j*(n+1),k=i+n,x=a.getX(i)+a.getX(k),y=a.getY(i)+a.getY(k),z=a.getZ(i)+a.getZ(k),l=Math.hypot(x,y,z)||1;
  a.setXYZ(i,x/l,y/l,z/l);a.setXYZ(k,x/l,y/l,z/l);
 }
}
// Smooth longitudinal highlights while preserving every authored cross-section
// and preventing cubic overshoot beyond the station's segment dimensions.
function vehicleRings(stations,steps=3){
 const out=[],slope=(j,k)=>{if(j===0)return(stations[1][k]-stations[0][k])/(stations[1][0]-stations[0][0]);
  if(j===stations.length-1)return(stations[j][k]-stations[j-1][k])/(stations[j][0]-stations[j-1][0]);
  const a=(stations[j][k]-stations[j-1][k])/(stations[j][0]-stations[j-1][0]),c=(stations[j+1][k]-stations[j][k])/(stations[j+1][0]-stations[j][0]);
  return a*c<=0?0:2*a*c/(a+c);};
 for(let j=0;j<stations.length-1;j++){
  const a=stations[j],b=stations[j+1],d=b[0]-a[0];
  for(let i=0;i<steps;i++){
   const u=i/steps,u2=u*u,u3=u2*u,q=[a[0]+u*d];
   for(let k=1;k<4;k++)q.push(clamp((2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*d*slope(j,k)+(-2*u3+3*u2)*b[k]+(u3-u2)*d*slope(j+1,k),Math.min(a[k],b[k]),Math.max(a[k],b[k])));
   out.push(q);
  }
 }
 out.push(stations[stations.length-1]);return out;
}
function hull(T,stations){
 const rings=vehicleRings(stations),p=[],uv=[],idx=[],n=32;
 for(let j=0;j<rings.length;j++){
  const [z,w,lo,hi]=rings[j];
  for(let i=0;i<=n;i++){
   const a=TAU*i/n;p.push(Math.sin(a)*w,(hi+lo)/2+(hi-lo)/2*Math.cos(a),z);uv.push(i/n,j/(rings.length-1));
  }
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,d,b,a,c,d)}
 // Separate end-cap vertices preserve a crisp seam instead of reflecting
 // the end as an open hollow shell or blending the cap into the side panel.
 for(const j of [0,rings.length-1]){
  const [z,w,lo,hi]=rings[j],center=p.length/3,mid=(lo+hi)/2;p.push(0,mid,z);uv.push(.5,.5);
  for(let i=0;i<=n;i++){
   const a=TAU*i/n;p.push(Math.sin(a)*w,mid+(hi-lo)/2*Math.cos(a),z);uv.push(.5+.5*Math.sin(a),.5+.5*Math.cos(a));
  }
  for(let i=0;i<n;i++){if(j===0)idx.push(center,center+1+i,center+2+i);else idx.push(center,center+2+i,center+1+i);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();smoothVehicleSeam(g,rings.length,n);return g;
}
function canopyGeo(T,stations,a0=-PI/2,a1=PI/2,dense=false){
 const rings=dense?stations:vehicleRings(stations),p=[],uv=[],idx=[],N=40;
 for(let j=0;j<rings.length;j++){
  const [z,w,base,hi]=rings[j];
  for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N;p.push(Math.sin(a)*w,base+(hi-base)*Math.cos(a),z);uv.push(i/N,j/(rings.length-1));}
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function fenderArch(T,side,z0){
 const pos=[],uv=[],idx=[],N=28,R=8;for(let i=0;i<=N;i++)for(let j=0;j<=R;j++){let a=PI*i/N,u=j/R,x=side*(.70+.58*u),rad=.483+.122*Math.sin(PI*u)**.7;pos.push(x,.445+rad*Math.sin(a),z0+rad*Math.cos(a));uv.push(i/N,u)}
 for(let i=0;i<N;i++)for(let j=0;j<R;j++){let a=i*(R+1)+j,b=a+1,c=a+R+1,d=c+1;signedPush(idx,a,b,c,d,side)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
function signedPush(a,b,c,d,e,s){if(s>0)a.push(b,c,d,c,e,d);else a.push(b,d,c,c,d,e)}
function dashHullGeo(T,stations){const p=[],uv=[],idx=[],N=28;for(let j=0;j<stations.length;j++){let[x,y,z,ry,rz]=stations[j];for(let q=0;q<=N;q++){let a=TAU*q/N;p.push(x,y+ry*Math.cos(a),z+rz*Math.sin(a));uv.push(j/(stations.length-1),q/N)}}for(let j=0;j<stations.length-1;j++)for(let q=0;q<N;q++){let a=j*(N+1)+q,b=a+1,c=a+N+1,d=c+1;idx.push(a,b,d,a,d,c)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
function columnShellGeo(T){const a=[[.039,.028],[.049,.030],[.062,.056],[.073,.100],[.087,.171],[.103,.236],[.106,.266],[.074,.271]].map(([r,y])=>new T.Vector2(r,y));let g=new T.LatheGeometry(a,40);g.rotateX(PI/2);g.computeVertexNormals();return g}
// Local trim meshes use the same material buckets as their parent shell.
// These are purely decorative surfaces: no contacts or animated pivots here.
function vehicleCurve(T,points,r=.012){
 return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)),false,'centripetal'),Math.max(8,points.length*5),r,5,false);
}
function vehiclePane(T,points){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g;
}
function wheelOpeningTrim(T,s,x,y,z,r=.405){
 const p=[],uv=[],idx=[],N=24;
 for(let i=0;i<=N;i++){
  const a=PI*i/N;
  for(let j=0;j<2;j++){const rad=r+j*.043;p.push(s*x,y+rad*Math.sin(a),z+rad*Math.cos(a));uv.push(i/N,j);}
 }
 for(let i=0;i<N;i++){const a=i*2,b=a+1,c=a+2,d=a+3;if(s>0)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function compactFender(T,x,y,z,r,halfWidth){
 const p=[],uv=[],idx=[],N=24,M=8;
 for(let i=0;i<=N;i++){
  const a=.27+(PI-.54)*i/N;
  for(let j=0;j<=M;j++){const u=j/M,rad=r+.017*Math.sin(u*PI)*Math.sin(a);p.push(x+(u*2-1)*halfWidth,y+rad*Math.sin(a),z+rad*Math.cos(a));uv.push(j/M,i/N);}
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function autoSurfaceDetail(T,put,rb,kind,half,l,roof){
 const bat=kind==='batmobile',simple=kind==='car',line=(m,pts,r=.012)=>put(vehicleCurve(T,pts,r),m,0,0,0);
 for(const s of [-1,1]){
  if(bat){
   // A narrow shoulder highlight and dark body shut-lines, distinct from
   // the wheel arches and cabin glazing. No changes to the stylized fin.
   line('batTrim',[[s*.34,.805,.89],[s*.38,.87,1.19],[s*.40,.829,1.67],[s*.33,.648,2.25],[s*.23,.515,2.60]],.009);
   line('black',[[s*.99,.69,-.74],[s*1.03,.67,-.38],[s*1.05,.64,.15],[s*1.01,.70,.70]],.011);
   rb('batTrim',s*1.04,.46,.13,.025,.040,1.38,.006);
   rb('amberLamp',s*1.12,.54,1.35,.025,.045,.15,.007);
   rb('redLamp',s*.89,.48,-2.54,.065,.045,.15,.007);
  }else{
   const edge=half+.045;
   for(const z of [-l*.64,l*.64])put(wheelOpeningTrim(T,s,edge,.43,z),'black',0,0,0);
   rb('darkmetal',s*edge,.44,-.06,.035,.075,1.53,.014);
   line('black',[[s*edge,.58,-.06],[s*edge,.71,-.06],[s*edge,1.00,-.05]],.008);
   line('black',[[s*edge,.58,-.06],[s*edge,.55,.57],[s*edge,.57,1.03]],.008);
   rb('amberLamp',s*(half+.02),.67,l-.31,.035,.065,.17,.008);
   rb('darkmetal',s*.69,.69,l-.015,.42,.21,.067,.028);
   rb('cold',s*.69,.70,l+.022,.32,.115,.026,.014);
   rb('amberLamp',s*.85,.655,l+.027,.09,.045,.026,.006);
   rb('black',s*.72,.70,-l-.015,.49,.15,.065,.018);
   rb('redLamp',s*.76,.718,-l-.052,.29,.085,.023,.009);
   rb('whiteLamp',s*.56,.718,-l-.052,.075,.075,.023,.007);
   if(!simple){
    // Tapered cabin side windows, within original pillars and sill;
    // cargo-side pressed panel, rubber bumper and handle recess.
    const xx=s*(half-.025);
    put(vehiclePane(T,[[xx,1.035,-.01],[xx,1.035,1.21],[xx,roof-.135,1.035],[xx,roof-.135,-.01]]),'glass',0,0,0);
    line('darkmetal',[[xx,roof-.125,-.01],[xx,roof-.125,.53],[xx,roof-.125,1.035]],.018);
    rb('darkmetal',xx,1.045,.56,.05,.055,1.20,.012);
    const sx=s*.971;
    line('batTrim',[[sx,.76,-1.99],[sx,.74,-1.31],[sx,.74,-.70],[sx,.79,-.26]],.008);
    line('batTrim',[[sx,.79,-.26],[sx,1.25,-.25],[sx,1.77,-.27]],.008);
    line('batTrim',[[sx,1.77,-.27],[sx,1.79,-1.12],[sx,1.77,-1.99]],.008);
    line('batTrim',[[sx,1.77,-1.99],[sx,1.25,-2.00],[sx,.76,-1.99]],.008);
    rb('darkmetal',s*.989,1.12,-.38,.027,.080,.19,.014);rb('chrome',s*1.004,1.12,-.38,.018,.031,.13,.005);
    rb('batTrim',s*.991,.51,-1.23,.036,.10,1.75,.010);
    rb('chrome',s*.76,.66,-l-.055,.035,.28,.025,.006);
   }else{
    line('darkmetal',[[s*.81,1.07,-1.08],[s*.79,1.47,-.80],[s*.78,1.47,.31]],.014);
    line('chrome',[[s*.84,1.061,-.72],[s*.85,1.06,-.10],[s*.84,1.061,.61]],.006);
    line('batTrim',[[s*.36,.843,.45],[s*.40,.798,.98],[s*.36,.741,1.35],[s*.27,.604,1.85]],.008);
   }
  }
  if(!simple){
   // Passenger trim and the lower cabin door pocket remain below eye
   // and reach anchors, with narrow seams rather than bulky new silhouettes.
   rb('black',s*(half-.27),.745,.56,.055,.12,.43,.018);
   rb('satinTrim',s*(half-.285),.795,.49,.025,.025,.29,.006);
   line('leatherSeam',[[s*(half-.205),.928,.15],[s*(half-.205),.934,.48],[s*(half-.205),.928,.83]],.004);
  }
 }
 if(!bat&&!simple){
  // The unglazed rear bulkhead and light painted uprights are visible from
  // both front seats. An inset liner stays on the existing wall/roof planes
  // (not between the camera and occupants), with fabric seams and a header.
  rb('dashLeather',0,1.749,-.023,1.71,.29,.073,.021);
  rb('seatLeather',0,1.884,-.021,1.71,.040,.072,.010);
  rb('satinTrim',0,1.620,.017,1.60,.013,.012,.003);
  rb('dashLeather',0,1.928,.40,1.72,.035,.88,.012);
  for(const s of [-1,1]){
   rb('seatLeather',s*.909,1.525,.020,.078,.88,.027,.008);
   rb('seatLeather',s*.852,1.525,-.052,.027,.88,.10,.007);
   rb('dashLeather',s*.940,1.008,.58,.118,.032,1.33,.010);
  }
  rb('darkmetal',0,1.901,.70,.28,.036,.16,.012);
  rb('satinTrim',0,1.881,.70,.19,.015,.075,.005);
 }
 if(!bat){
  rb('darkmetal',0,.46,l+.020,1.56,.20,.091,.022);
  rb('black',0,.62,l+.042,.83,.21,.065,.018);
  for(let j=0;j<5;j++)rb('chrome',0,.556+j*.032,l+.082,.76,.010,.015,.003);
  rb('black',0,.47,-l-.037,.49,.135,.036,.012);rb('cream',0,.47,-l-.06,.40,.093,.017,.007);
  for(let j=0;j<6;j++)rb('darkmetal',-.125+j*.05,.47,-l-.07,.031,.031,.007,.002);
  if(!simple){
   rb('darkmetal',0,.41,-l-.047,1.70,.16,.13,.023);
   rb('black',0,1.34,-l-.032,.028,1.05,.021,.004);
   for(const s of [-1,1]){rb('black',s*.43,1.39,-l-.044,.73,.60,.028,.022);rb('window',s*.43,1.39,-l-.061,.66,.52,.014,.016);}
   rb('chrome',.112,1.06,-l-.052,.25,.04,.027,.007);
  }
 }
 if(!simple){
  rb('black',.52,1.046,.874,.42,.10,.018,.008);
  rb('dashLeather',.52,1.047,.860,.39,.082,.021,.012);
  rb('satinTrim',.52,1.033,.847,.105,.018,.012,.003);
 }
}
function auto(b,parent,x,z,kind='van'){const T=b.T,bat=kind==='batmobile',simple=kind==='car',p=group(T,parent,x,0,z);p.name=bat?'Original fan-film Batmobile':simple?'Fictional road car':'Original ivory van';let body=bat?'batCar':simple?'carBlue':'cream',half=bat?1.05:.94,l=bat?2.7:simple?2:2.37,tail=bat?-.35:-.04,roof=bat?1.72:simple?1.48:2;
function put(g,m,x,y,z,w=1,h=w,d=w,rx=0,ry=0,rz=0){return b.loose(g,m,p,x,y,z,w,h,d,rx,ry,rz)}
function rb(m,x,y,z,w,h,d,r=.06){return put(bevel(T,w,h,d,r),m,x,y,z)}
rb('darkmetal',0,.32,0,half*1.95,.18,l*1.94,.04);
if(bat){put(hull(T,[[-2.68,.74,.36,.68],[-2.43,.97,.31,.79],[-1.85,1.125,.34,.92],[-1.37,1.08,.38,.96],[-.65,.99,.43,.83],[-.31,.90,.44,.67]]),body,0,0,0);put(hull(T,[[.77,.91,.39,.87],[1.13,1.04,.34,.93],[1.67,1.14,.28,.84],[2.25,.99,.27,.68],[2.60,.77,.26,.56],[2.72,.56,.27,.49]]),body,0,0,0)}
else if(simple){put(hull(T,[[-2.06,.69,.32,.55],[-1.85,.88,.31,.70],[-1.39,.98,.30,.87],[-.65,.95,.32,.90],[.45,.95,.32,.87],[1.16,.94,.33,.79],[1.73,.85,.32,.69],[2.03,.68,.32,.56]]),body,0,0,0);rb('darkmetal',0,.46,1.99,1.35,.17,.08,.03);rb('chrome',0,.42,-2.01,1.44,.045,.045,.012)}
else{rb(body,0,1.17,-1.23,1.94,1.52,2.32,.10);rb(body,0,.81,1.88,1.95,.47,.94,.10);rb(body,0,1.91,-.97,1.98,.16,2.79,.07)}
if(bat){
 const bubble=[[-.90,.32,.78,.85],[-.66,.57,.86,1.31],[-.42,.78,.91,1.61],[-.19,.86,.98,1.76],[.24,.88,1.00,1.81],[.52,.83,1.04,1.75],[.79,.70,1.04,1.54],[1.08,.54,1.05,1.21],[1.24,.39,1.055,1.105]];
 const smoothBubble=vehicleRings(bubble);
 put(canopyGeo(T,smoothBubble,-PI/2,PI/2,true),'glass',0,0,0);put(canopyGeo(T,smoothBubble.filter(r=>r[0]>=bubble[1][0]&&r[0]<=bubble[bubble.length-2][0]),-.37,.37,true),body,0,.013,0);
 for(let s of [-1,1])for(let a of [s*.38,s*1.38]){let pts=smoothBubble.map(([z,w,lo,hi])=>new T.Vector3(Math.sin(a)*w,lo+(hi-lo)*Math.cos(a)+.008,z));put(new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.025,7,false),'batCar',0,0,0)}
 for(let j of [1,3,7]){let [z,w,lo,hi]=bubble[j],pts=[];for(let i=0;i<=20;i++){let a=-PI/2+i*PI/20;pts.push(new T.Vector3(Math.sin(a)*w,lo+(hi-lo)*Math.cos(a),z))}put(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.021,7,false),'batTrim',0,0,0)}
 put(hull(T,[[-.80,.86,.30,.68],[-.32,.98,.30,.70],[.20,1.06,.29,.72],[.80,.93,.32,.80]]),body,0,0,0);
 put(hull(T,[[-.96,.57,.42,.71],[-.66,.82,.50,.92],[-.42,.84,.59,1.10]]),body,0,0,0);for(let s of [-1,1]){rb(body,s*.91,.505,-.03,.27,.25,1.55,.075);rb('batTrim',s*1.015,.34,-.03,.10,.075,1.88,.02)}
 // central raised hood spine and inset dark grille
 put(hull(T,[[.83,.24,.70,.82],[1.24,.25,.79,.92],[1.73,.19,.76,.88],[2.23,.14,.59,.70],[2.64,.075,.46,.54]]),'batTrim',0,0,0);
 rb('black',0,.42,2.67,.88,.18,.065,.028);for(let j=0;j<6;j++)rb('chrome',-.37+j*.148,.42,2.709,.016,.13,.013,.004);
 }else if(simple){put(hull(T,[[-1.13,.53,1.02,1.10],[-.84,.72,1.40,1.50],[-.28,.80,1.43,1.53],[.31,.78,1.40,1.49],[.68,.64,1.12,1.21]]),body,0,0,0);rb('darkmetal',0,.84,-.35,1.52,.46,.12,.04);}else{rb(body,0,roof,.32,half*2,.13,1.08,.05);rb('darkmetal',0,1.04,tail,half*1.82,1.12,.13,.033);}
for(let s of [-1,1]){rb(body,s*half,.70,.70,.16,.59,1.49,.045);rb('darkmetal',s*(half-.12),.81,.65,.085,.38,1.20,.028);if(simple){put('plane','glass',s*.83,1.205,-.05,1.36,.40,1,0,s*PI/2);rb('darkmetal',s*.86,1.4,-.14,.055,.064,1.42,.012);rb('darkmetal',s*.87,1.06,-.12,.055,.065,1.42,.018);rb('darkmetal',s*.86,1.23,-.16,.061,.41,.062,.015);rb('chrome',s*.98,.87,.18,.04,.026,.13,.006)}rb('seatLeather',s*(half-.16),.90,.57,.057,.18,.97,.018);rb('chrome',s*(half+.08),1.0,.38,.04,.04,.20,.01);if(!simple){rb('dashLeather',s*(half-.18),.91,.54,.11,.14,.76,.045);rb('satinTrim',s*(half-.25),.97,.44,.036,.035,.23,.012);rb('black',s*(half-.245),.91,.76,.052,.07,.17,.020);for(let j=0;j<3;j++)rb('satinTrim',s*(half-.275),.921,.70+j*.053,.012,.029,.031,.003);rb('seatLeather',s*(half-.20),.77,.04,.12,.09,.38,.025);}if(!bat){let post=rb(body,s*(half-.065),(roof+1.05)*.5,1.24,.11,roof-1.05,.13,.023);post.rotation.x=-.25;rb(body,s*(half-.03),(roof+1.05)*.5,-.05,.11,roof-1.05,.13,.025);rb('darkmetal',s*(half+.08),1.19,1.02,.29,.12,.17,.025);rb('cold',s*.69,.69,l-.02,.35,.15,.06,.02);rb('redLamp',s*.72,.70,-l,.43,.10,.045,.02);}else{for(let j=0;j<2;j++){let x=s*(.62+j*.17),y=.62-j*.018;put('round','chrome',x,y,2.50,.245,.07,.245,PI/2);put('round','cold',x,y,2.545,.195,.037,.195,PI/2);put('round','chrome',x,.608,-2.61,.146,.05,.146,PI/2);put('round','redLamp',x,.608,-2.644,.112,.027,.112,PI/2)}rb('darkmetal',s*1.00,1.02,.96,.25,.105,.17,.04);}rb('seatLeather',s*.51,.69,.20,.52,.17,.62,.06);rb('seatLeather',s*.51,.78,.20,.47,.08,.51,.04);let rest=rb('seatLeather',s*.51,1.06,-.12,.53,.60,.21,.068);rest.rotation.x=-.12;rb('seatLeather',s*.51,1.42,-.104,.30,.18,.19,.05);
 if(!simple){for(let q of [-1,1]){let xx=s*.51+q*.196;put('smooth','seatLeather',xx,.779,.19,.092,.102,.50,0,0,q*.11);put('smooth','seatLeather',xx,1.062,-.026,.105,.52,.112,-.12,0,q*.07);rb('leatherSeam',xx,.821,.18,.005,.004,.41,.001);let seam=[];for(let j=0;j<=16;j++){let yy=.858+j*.025,seamZ=.028-.120*(yy-1.062);seam.push(new T.Vector3(xx,yy,seamZ))}put(new T.TubeGeometry(new T.CatmullRomCurve3(seam),18,.0024,5,false),'leatherSeam',0,0,0);rb('satinTrim',s*.51+q*.086,1.328,-.08,.031,.17,.031,.008)}for(let j=0;j<4;j++){rb('darkmetal',s*.51,.827,-.002+j*.12,.34,.005,.010,.001);rb('leatherSeam',s*.51,1.02+j*.112,-.012-.013*j,.34,.004,.004,.001)}rb('black',s*.51+s*.22,.685,.26,.037,.08,.23,.012);rb('satinTrim',s*.51+s*.24,.73,.32,.022,.021,.095,.006)}if(bat){
 for(let q of [-1.76,1.72]){put(fenderArch(T,s,q),'batCar',0,0,0);const pp=[];for(let j=0;j<=28;j++){let a=PI*j/28;pp.push(new T.Vector3(s*1.275,.445+.485*Math.sin(a),q+.485*Math.cos(a)))}put(new T.TubeGeometry(new T.CatmullRomCurve3(pp),30,.018,7,false),'batTrim',0,0,0)}
 let fin=put(panel(T,[[-.84,-.015],[-.60,.07],[-.04,.18],[.47,.38],[.73,.63],[.86,.10],[.76,-.07],[-.72,-.08]],.065,.021),'batCar',s*.86,.81,-1.76,1,1,1,0,PI/2);
 let line=put('box','batAccent',s*1.13,.81,-.15,.016,.022,2.04);line.rotation.x=.025;
 rb('darkmetal',s*.89,.45,-2.49,.22,.07,.27,.02);
 }}
if(!bat)put('plane','glass',0,(roof+1.1)*.5,1.20,half*1.77,roof-1.08,1,-.27);else for(let s of [-1,1])rb('batTrim',s*.97,1.07,.26,.055,.055,1.60,.012);put(dashHullGeo(T,[[-half*.94,1.053,1.10,.052,.082],[-half*.84,1.062,1.10,.102,.164],[-.60,1.08,1.075,.127,.211],[-.29,1.083,1.075,.133,.204],[0,1.073,1.079,.124,.216],[.33,1.070,1.078,.119,.201],[half*.84,1.062,1.105,.102,.164],[half*.94,1.052,1.10,.052,.082]]),'dashLeather',0,0,0);
 rb('satinTrim',0,1.034,.893,half*1.79,.022,.021,.005);
 put(dashHullGeo(T,[[-.80,1.248,.942,.062,.047],[-.72,1.250,.931,.094,.084],[-.51,1.252,.931,.105,.087],[-.30,1.250,.931,.096,.084],[-.23,1.246,.942,.058,.046]]),'dashLeather',0,0,0);
 let hood=put(dashHullGeo(T,[[-.82,1.313,.899,.018,.024],[-.71,1.347,.895,.028,.064],[-.51,1.356,.894,.033,.066],[-.31,1.347,.895,.028,.064],[-.20,1.311,.899,.018,.024]]),'dashLeather',0,0,0);for(let side of [-1,1]){rb('darkmetal',side*.83,1.12,.889,.23,.083,.045,.016);for(let j=0;j<4;j++)rb('satinTrim',side*.83,1.095+j*.016,.860,.19,.005,.013,.002);}for(let j=0;j<3;j++){let gx=-.66+j*.15;put('round','steel',gx,1.25,.852,.12,.022,.12,PI/2);put('round','black',gx,1.25,.837,.104,.012,.104,PI/2);put(new T.CircleGeometry(.5,40),'gauge'+j,gx,1.25,.826,.095,.095,1,0,PI,0);let needle=group(T,p,gx,1.25,.821);b.loose('box','batAccent',needle,0,.021,0,.004,.046,.005);b.loose('round','chrome',needle,0,0,-.002,.013,.008,.013,PI/2);b.anim.push(t=>{if(p.visible)needle.rotation.z=[-.65+Math.sin(t*.82)*.36,.74+Math.sin(t*1.2+.9)*.58,-.38+Math.sin(t*.13)*.10][j]})}put(dashHullGeo(T,[[-.112,1.191,.936,.052,.062],[-.045,1.19,.941,.090,.100],[.1,1.19,.941,.099,.100],[.245,1.190,.941,.090,.100],[.312,1.191,.936,.052,.062]]),'dashLeather',0,0,0);rb('satinTrim',.10,1.218,.857,.341,.129,.027,.014);rb('black',.1,1.218,.841,.327,.116,.013,.008);put('plane','radioDisplay',.10,1.218,.831,.32,.108,1,0,PI,0);for(let i=0;i<4;i++){let x=-.005+i*.070;rb('black',x,1.154,.842,.050,.035,.018,.006);rb(i%3===0?'greenLamp':'amberLamp',x,1.156,.828,.018,.011,.008,.002);}for(let s of [-1,1]){put('round','satinTrim',.1+s*.173,1.187,.836,.044,.035,.044,PI/2);put('round','black',.1+s*.173,1.187,.812,.034,.018,.034,PI/2);put('box','leatherSeam',.1+s*.173,1.20,.799,.005,.010,.004)}
 rb('dashLeather',0,.65,.2,.24,.31,.88,.055);if(!simple){rb('satinTrim',0,.807,.18,.192,.022,.73,.006);rb('black',0,.827,.55,.124,.045,.16,.020);put(loft(T,[[0,.054,.072],[.018,.048,.061],[.028,.051,.056],[.041,.039,.045],[.051,.042,.043],[.066,.029,.031],[.084,.018,.018]],32),'bootLeather',0,.841,.56);put('round','satinTrim',0,.929,.56,.033,.071,.033);put('smooth','steerLeather',0,.981,.56,.093,.069,.083);put('round','satinTrim',0,1.014,.56,.039,.009,.039);for(let j=0;j<2;j++)rb('black',.055,.826,.04+j*.15,.073,.028,.075,.007);}let steer=group(T,p,-.51,bat?1.12:1.20,.88);steer.rotation.x=-.44;
 const column=group(T,p,-.51,bat?1.12:1.20,.88);column.name='Fixed continuous padded steering column';column.rotation.x=-.44;
 b.loose(columnShellGeo(T),'dashLeather',column);b.loose('round','satinTrim',column,0,0,.046,.069,.041,.069,PI/2);b.loose('round','darkmetal',column,0,0,.19,.176,.039,.176,PI/2);b.loose('smooth','dashLeather',column,0,-.013,.228,.226,.173,.155);
 b.loose('round','satinTrim',steer,0,0,.043,.045,.094,.045,PI/2);
 b.loose(new T.TorusGeometry(.177,.029,16,56),'steerLeather',steer);b.loose(new T.TorusGeometry(.174,.0024,6,56),'leatherSeam',steer,0,0,-.0265);for(let j=0;j<3;j++){let a=j*TAU/3,q=group(T,steer);q.rotation.z=a;b.loose(panel(T,[[-.018,.041],[.018,.041],[.026,.12],[.042,.157],[-.042,.157],[-.026,.12]],.019,.005),'satinTrim',q,0,0,-.009);b.loose('box','darkmetal',q,0,.105,-.017,.015,.065,.006);b.loose('sphere','black',q,0,.159,-.003,.045,.027,.035);}b.loose('round','satinTrim',steer,0,0,-.005,.132,.029,.132,PI/2);b.loose('smooth','steerLeather',steer,0,0,-.025,.112,.112,.033);b.loose('round','batAccent',steer,0,0,-.046,.029,.009,.029,PI/2);
autoSurfaceDetail(T,put,rb,kind,half,l,roof);
if(bat){rb('black',0,.35,-2.66,1.49,.13,.19,.04);for(let s of [-1,1]){put('round','steel',s*.28,.34,-2.77,.16,.10,.16,PI/2);put('round','black',s*.28,.34,-2.831,.108,.02,.108,PI/2)}}let wheels=[];for(let s of [-1,1])for(let q of [-l*.64,l*.64])wheels.push(wheel(b,p,s*half,.43,q,bat?.93:.79,bat?.35:.24,s));let seats={A:[-.51,-.17,.20],B:[.51,-.17,.20]};p.userData.seats=seats;p.userData.steering=steer;mergeRigid(T,p);return{root:p,wheels,seats,steering:steer,dimensions:[bat?2.5:2.0,roof+.1,l*2],interiorCamera:{front:[0,1.47,1.18],side:[-1.17,1.45,.26],chase:[0,2.15,-5.1]}}}
const van=(b,p,x,z)=>auto(b,p,x,z,'van'),car=(b,p,x,z)=>auto(b,p,x,z,'car'),batmobile=(b,p,x,z)=>auto(b,p,x,z,'batmobile');
function scooter(b,x,z){
 const T=b.T,p=group(T,b.root,x,0,z);p.name='Original Batscooter';
 const put=(m,x,y,z,w,h,d,r=.05)=>b.loose(bevel(T,w,h,d,r),m,p,x,y,z);
 const shell=(m,rings)=>b.loose(hull(T,rings),m,p);
 // Rounded fairings taper at the ends instead of stacked cuboids. The
 // existing pad, foot contact, axle centers and handle rig remain untouched.
 shell('batCar',[[-.83,.18,.35,.57],[-.65,.27,.29,.68],[-.25,.285,.28,.67],[.29,.26,.30,.62],[.73,.19,.37,.54]]);
 shell('batCar',[[-.87,.20,.51,.73],[-.68,.30,.49,.84],[-.42,.305,.49,.85],[-.17,.23,.49,.79],[.00,.16,.54,.73]]);
 put('seat',0,.86,-.16,.39,.14,.98,.061);
 put('batTrim',0,.52,.56,.50,.36,.68);
 shell('batCar',[[.535,.17,.60,.94],[.70,.23,.51,1.055],[.89,.216,.51,1.05],[1.025,.16,.60,.98]]);
 put('darkmetal',0,.91,1.013,.35,.139,.043,.018);put('amberLamp',0,.91,1.039,.31,.095,.028,.014);
 put('darkmetal',0,.68,-.90,.40,.12,.043,.020);put('redLamp',0,.68,-.927,.34,.074,.025,.012);
 for(const z of [-.82,.81])b.loose(compactFender(T,0,.32,z,.325,.125),'batCar',p);
 for(let s of [-1,1]){
  put('darkmetal',s*.305,.39,.13,.24,.11,.60);put('batAccent',s*.335,.448,.13,.17,.013,.43,.005);
  for(let j=0;j<5;j++)put('black',s*.335,.454,.13+(j-2)*.072,.125,.003,.014,.001);
  b.loose(vehicleCurve(T,[[s*.186,.58,-.79],[s*.266,.59,-.57],[s*.271,.55,-.24],[s*.22,.54,.24]],.010),'batTrim',p);
  b.loose(vehicleCurve(T,[[s*.182,.863,-.57],[s*.188,.89,-.29],[s*.188,.89,.06],[s*.17,.87,.28]],.004),'leatherSeam',p);
  put('batTrim',s*.275,.514,-.42,.035,.12,.25,.013);
  put('amberLamp',s*.236,.70,.72,.025,.042,.17,.005);
 }
 const h=group(T,p,0,1.13,.69);
 b.loose('round','steel',p,0,.94,.75,.09,.49,.09,-.24);
 b.loose('round','steel',h,0,0,0,.048,.69,.048,0,0,PI/2);
 b.loose(bevel(T,.20,.07,.17,.018),'darkmetal',h,0,.005,.01);
 b.loose(bevel(T,.13,.025,.075,.009),'litWindowCool',h,0,.043,-.004);
 for(let s of [-1,1]){
  b.loose('round','rubber',h,s*.34,0,0,.069,.17,.069,0,0,PI/2);
  for(const x of [.267,.414])b.loose('round','batTrim',h,s*x,0,0,.075,.013,.075,0,0,PI/2);
 }
 let wheels=[wheel(b,p,0,.32,-.82,.64,.19),wheel(b,p,0,.32,.81,.64,.19)],seats={A:[0,-.045,-.12],B:[0,-.045,-.12]},grips={L:[-.34,1.13,.69],R:[.34,1.13,.69]},feet={L:[-.305,.454,.13],R:[.305,.454,.13]};
 p.userData.seats=seats;p.userData.grips=grips;mergeRigid(T,p);return{root:p,wheels,seats,handlebar:h,grips,feet,dimensions:[.84,1.2,2.24]}
}
function gyro(b,x,z){
 const T=b.T,p=group(T,b.root,x,0,z);p.name='Original Bat-gyroscooter';
 const put=(m,x,y,z,w,h,d,r=.03)=>b.loose(bevel(T,w,h,d,r),m,p,x,y,z);
 put('batCar',0,.115,0,.67,.19,.46,.046);put('batTrim',0,.192,0,.60,.046,.40,.025);
 put('darkmetal',0,.114,-.218,.55,.085,.041,.013);put('darkmetal',0,.114,.218,.55,.085,.041,.013);
 put('batAccent',0,.219,.172,.078,.012,.045,.006);
 for(let s of [-1,1]){
  put('rubber',s*.155,.224,0,.245,.023,.34,.016);
  for(let j=0;j<6;j++)put('black',s*.155,.235,-.137+j*.054,.18,.002,.013,.001);
  b.loose(compactFender(T,s*.350,.165,0,.166,.074),'batCar',p);
  put('batCar',s*.324,.16,0,.11,.17,.40,.025);
  put('amberLamp',s*.259,.171,.222,.12,.035,.027,.009);put('redLamp',s*.259,.171,-.222,.12,.03,.026,.009);
  put('batTrim',s*.28,.115,0,.03,.07,.24,.007);
 }
 let wheels=[wheel(b,p,-.392,.165,0,.33,.15,-1),wheel(b,p,.392,.165,0,.33,.15,1)],standing={A:[0,.236,0],B:[0,.236,0]},feet={L:[-.155,.236,0],R:[.155,.236,0]};
 p.userData.standing=standing;mergeRigid(T,p);return{root:p,wheels,standing,feet,dimensions:[.94,.34,.51]}
}
function road(b){b.box('road',0,-.17,0,18.3,.34,188);asphalt(b,0,0,18.2,187.9);let r=rng(6138);for(let s of [-1,1]){b.box('road',s*12,-.18,0,7.2,.30,188);b.box('stone',s*8.75,.026,0,.36,.15,188);b.box('white',s*7.15,.011,0,.15,.018,188);b.box('yellow',s*.17,.012,0,.08,.018,188);for(let z=-88;z<=88;z+=5)b.box('white',s*3.6,.01,z,.1,.014,2.7);for(let z=-90;z<93;z+=3.5){b.box('steel',s*9.7,.45,z,.12,.92,.16);b.box('steel',s*9.68,.78,z+1.5,.18,.18,3.54)}for(let z=-80;z<=82;z+=18)pole(b,s*10.4,z,7.8,s);for(let z=-72;z<80;z+=11)tree(b,s*(13+r()*3.5),z,600+z*s);b.box('olive',s*60,-.33,0,92,.5,190);for(let j=0;j<9;j++)tower(b,s*(25+r()*18),-78+j*19,-.7,7+r()*6,9+r()*7,11+r()*20,813+j*19+s);for(let z=24;z<=55;z+=2.6){b.box('steel',s*4.95,.36,z,.13,.72,.16);b.box('darkmetal',s*4.95,.085,z,.45,.17,.42);b.box('steel',s*4.95,.65,z+1.3,.12,.19,2.52)}b.sign('УЗКИЙ ПРОХОД',s*5.05,1.6,25,1.35,.72,-s*PI/2,'#615039');b.box('amberLamp',s*4.96,2.08,25,.2,.12,.17)}for(let z of [-71,72]){for(let s of [-1,1])b.box('concrete',s*11,2.5,z,1.02,5,2.75);b.box('concrete',0,5.49,z,31,.62,3.3);b.box('steel',0,5.2,z-1.4,30,.4,.25)}let v=van(b,b.root,-2.15,-9),ch=car(b,b.root,3.3,-17),bm=batmobile(b,b.root,-5.5,36),bs=scooter(b,-4.7,40),bg=gyro(b,4.2,40);bm.root.visible=bs.root.visible=bg.root.visible=false;let tr=[];for(let j=0;j<3;j++){let q=car(b,b.root,j===1?6.25:5.25,-71+j*58.5);q.root.rotation.y=PI;tr.push(q);b.anim.push(t=>{q.root.position.z=89-((t*3.35+j*59.33)%178);for(let w of q.wheels)w.rotation.y=t*4.4})}Object.assign(b.root.userData,{vehicle:v,chaseVehicle:ch,vehicles:[v,ch,...tr],batmobile:bm,batScooter:bs,batGyro:bg,specialVehicles:{batmobile:bm,batScooter:bs,batGyro:bg}});const sideBarrier=group(b.T,b.root,3.9,.55,43.5);sideBarrier.name='Fictional movable bent platform rail';b.loose('box','steel',sideBarrier,0,0,0,1.4,.11,.14,0,0,-.17);b.loose('box','yellow',sideBarrier,0,.065,.01,1.28,.075,.15,0,0,-.17);for(let q of [-.54,.54])b.loose('box','darkmetal',sideBarrier,q,-.26,0,.11,.67,.16,0,0,q*.18);b.root.userData.giantBarrier={root:sideBarrier,start:[3.9,.55,43.5],end:[4.7,.55,43.5]};b.root.userData.storyProps={...(b.root.userData.storyProps||{}),giantBarrier:b.root.userData.giantBarrier};puddles(b,810,29,16.3,172);b.lamp(-8.5,6.8,-18,0xffc089,74,14);b.lamp(8.5,6.8,20,0xffcc95,74,14)}
function bench(b,x,z){for(let q of [-.9,0,.9])b.box('darkmetal',x,.26,z+q,.54,.52,.1);for(let i=0;i<4;i++)b.box('steel',x-.15+i*.1,.53,z,.10,.11,2.2);for(let i=0;i<3;i++)b.box('steel',x-.27,.68+i*.14,z,.07,.11,2.2)}
function kiosk(b,x,z){b.box('darkmetal',x,.84,z,.80,1.69,.67);b.box('navy',x-.43,1.08,z,.07,.95,.62);b.box('window',x-.48,1.29,z,.022,.33,.41);b.box('black',x-.48,.86,z,.027,.12,.28);b.box('greenLamp',x-.48,1.58,z,.025,.054,.25);b.sign('БИЛЕТЫ',x-.497,1.30,z,.35,.22,-PI/2,'#273b45','#c3dbcd','ЭКРАН');for(let j=0;j<3;j++)b.box('steel',x-.505,1.05,z-.09+j*.09,.018,.045,.05);}
function terminal(b){b.box('floor',3.3,-.17,0,24.7,.34,65);b.box('concrete',-13.6,-.84,0,8.9,.31,65);b.box('stone',-9.17,-.37,0,.62,.75,65);b.box('yellow',-8.76,.019,0,.22,.022,64.9);for(let z=-30;z<=30;z+=2.6){b.box('darkmetal',-13.8,-.645,z,4.7,.12,.25);for(let x of [-15.2,-12.4])b.box('steel',x,-.55,z,.115,.095,2.64)}for(let x=-8.5;x<15.3;x+=1.24)for(let z=-31.5;z<32;z+=1.55)b.box('stone',x,.006,z,1.215,.018,1.525);
for(let s of [-1,1]){b.box('brick',s*17.9,.82,0,.45,1.65,66);for(let z=-30;z<=30;z+=5.5){b.box('stone',s*17.7,4.15,z,.68,8.3,.52);b.box('architecturalGlass',s*17.84,4.8,z+2.7,.065,5.8,4.9);b.box('stoneDark',s*17.73,1.84,z+2.7,.23,.13,4.98);for(let j=0;j<3;j++)b.box('steel',s*17.60,4.8,z+1.3+j*1.35,.1,5.9,.08)}for(let j=0;j<6;j++)tower(b,s*27,-29+j*12,-.9,11,10,19+j%4*3,826+j*13+s)}b.box('wall',0,10.43,0,36.4,.31,65.8);for(let z=-28;z<=28;z+=7){let pts=[[-17.9,8,z],[-12,9.3,z],[-6,10.05,z],[0,10.24,z],[6,10.05,z],[12,9.3,z],[17.9,8,z]];for(let i=1;i<pts.length;i++)b.beam('steel',pts[i-1],pts[i],.22);b.beam('darkmetal',[-17.9,8.1,z],[17.9,8.1,z],.20);for(let s of [-1,1]){b.box('steel',s*10.8,4.05,z,.44,8.1,.42);b.box('darkmetal',s*4.5,7.96,z,2.8,.13,.61);b.box('cold',s*4.5,7.85,z,2.6,.06,.51)}}for(let z=-23;z<=23;z+=11.5){bench(b,11.8,z);bench(b,13.2,z);kiosk(b,9.55,z+2.4)}interiorOffice(b,13.65,5.5,1,'station');interiorOffice(b,13.65,-17.2,1,'station');for(let s of [-1,1]){b.box('stone',0,4.2,s*32.25,36,8.4,.48);for(let x of [-12,-6,0,6,12]){b.box('darkmetal',x,2.65,s*31.95,4.6,4.55,.2);for(let j=0;j<18;j++)b.box('steel',x,.45+j*.24,s*31.81,4.4,.092,.08)}}b.sign('СТАРЫЙ ТЕРМИНАЛ',0,6.25,31.87,9.8,1.25,PI,'#354a58','#e8e1cd','ПЛАТФОРМЫ 01–06');b.sign('ПЛАТФОРМА 2',-9.42,3.7,-10.9,2.2,.53,PI/2);b.sign('ВЫХОД ↑',8.45,4.05,14.4,2.15,.59,-PI/2);b.box('darkmetal',8.4,3.12,3.4,.24,1.2,3.36);let on=b.sign('ПОСЛЕДНИЙ РЕЙС',8.26,3.12,3.4,3.15,.91,-PI/2),off=b.sign('РЕЙС ОТМЕНЁН',8.255,3.12,3.4,3.15,.91,-PI/2,'#3b3d43','#ffd67b');if(on&&off)b.anim.push(t=>{on.visible=t<25||t>=39;off.visible=!on.visible});let v=batmobile(b,b.root,14.2,-18.3);v.root.rotation.y=PI/2;Object.assign(b.root.userData,{vehicle:v,batmobile:v,passVehicle:v,vehicles:[v],platformEdge:{x:-8.65,z:4.2,y:.02,dropY:-.65},storyProps:{board:[8.33,3.12,3.4],platformEdge:{x:-8.65,z:4.2,y:.02,dropY:-.65}}});terminalSetProps(b);puddles(b,228,26,17,58,.024);fan(b,0,7.7,-9);fan(b,0,7.7,12);b.lamp(-5,7.1,-13,0xc0eaff,82,15);b.lamp(5,7.1,7,0xbdebea,90,16)}
function relay(b,x,z){b.box('darkmetal',x,.11,z,2.4,.22,1.55);b.box('steel',x,1.04,z,.83,1.87,.51);b.box('darkmetal',x,1.32,z-.30,.68,.49,.11);let red=b.loose('box','redLamp',b.root,x,1.32,z-.366,.46,.17,.018),green=b.loose('box','greenLamp',b.root,x,1.32,z-.37,.46,.17,.018),white=b.loose('box','whiteLamp',b.root,x,1.32,z-.376,.46,.17,.018),amber=b.loose('box','amberLamp',b.root,x,1.32,z-.382,.46,.17,.018);green.visible=white.visible=amber.visible=false;b.box('steel',x,1.91,z,.89,.16,.61);b.cyl('steel',x,2.78,z,.16,1.86,.16);for(let yy of [2.78,3.17])b.beam('steel',[x-1.04,yy,z],[x+1.04,yy,z],.085);for(let s of [-1,1])b.box('darkmetal',x+s*.80,3.18,z,.32,.82,.16);b.sphere('redLamp',x,3.77,z,.2,.2,.2);const setState=(s)=>{red.visible=s==='red'||!s;green.visible=s==='green';white.visible=s==='white'||s==='warm-white'||s===true;amber.visible=s==='amber'};return{x,y:1.32,z:z-.4,red,green,white,amber,setState}}
function flag(b,x,z){const g=new b.T.PlaneGeometry(1.7,.74,16,6),m=new b.T.MeshStandardMaterial({color:0xa6a086,roughness:.96,side:b.T.DoubleSide}),o=b.loose(g,m,b.root,x,2.25,z,1,1,1,0,.55),p=g.attributes.position,rest=p.array.slice();b.cyl('steel',x-.89,1.67,z,.07,3.34,.07);b.anim.push(t=>{let u=t>=25&&t<33?(t-25)/8:0;o.position.set(x+Math.sin(u*PI)*2.65,2.25-Math.sin(u*PI)*.83,z+Math.sin(u*PI)*1.8);for(let i=0;i<p.count;i++){let j=i*3,dx=rest[j],amp=(dx+.85)/1.7;p.setXYZ(i,dx,rest[j+1]+amp*.067*Math.sin(t*4.6+dx*6.2),amp*.19*Math.sin(t*5.2-dx*8.6))}p.needsUpdate=true;g.computeVertexNormals()});return o}
function roofExtensionProps(b){
 const T=b.T,props=b.root.userData.storyProps;
 function deck(z,depth){b.box('stone',-.5,.17,z,2.7,.34,depth);b.box('steel',-.5,.395,z,2.68,.11,depth);for(let i=0;i<Math.floor(depth/.28);i++)b.box('darkmetal',-.5,.454,z-depth*.5+.15+i*.28,2.66,.018,.032);for(let s of [-1,1]){b.box('darkmetal',-.5+s*1.36,.31,z,.06,.22,depth);b.box('yellow',-.5+s*1.34,.458,z,.035,.021,depth*.96)}}
 deck(11.5,3.8);deck(5.6,3.8);
 function ramp(z,sign){const ang=Math.atan2(.45,.84);b.mesh('box','steel',-.5,.225,z,2.7,.08,.95,sign*ang,0,0);b.box('yellow',-.5,.458,z-sign*.41,2.64,.025,.06);}
 ramp(13.82,1);ramp(3.28,-1);
 // Clear roof-floor detour next to the decks. No hidden obstacles at x+2.3.
 for(let z=4;z<=12;z+=.90)b.box('white',2.30,.020,z,.20,.02,.57);
 props.glidePlatforms={topY:.45,approach:[-.5,.45,12.1],launch:[-.5,.45,9.7],land:[-.5,.45,7.2],exit:[-.5,0,3.0],sideX:2.3};
 const panel=group(T,b.root,5.3,.52,18.5);panel.name='Loose rooftop ventilation service panel';panel.userData.dynamicTransform=true;panel.visible=false;
 b.loose(bevel(T,.86,.37,.095,.025),'steel',panel,0,0,0);for(let y of [-.105,-.035,.035,.105])b.loose('box','darkmetal',panel,0,y,.054,.78,.032,.018);for(let x of [-.36,.36])b.loose('round','chrome',panel,x,.146,.069,.035,.022,.035,PI/2);b.loose('ring','black',panel,-.39,.086,.057,.12,.15,.035);
 props.roofPanel={root:panel,start:[5.3,.52,18.5],end:[6.0,.52,18.5],grip:[-.42,.15,0]};
 const vent=group(T,b.root,-2.5,.30,3.8);vent.name='Loose adult-worker rooftop vent';vent.userData.dynamicTransform=true;vent.visible=false;
 b.loose(bevel(T,.85,.39,.66,.03),'steel',vent,0,0,0);for(let j=0;j<7;j++)b.loose('box','darkmetal',vent,0,-.139+j*.043,.336,.76,.020,.012);b.loose('round','rubber',vent,0,.2,0,.05,.44,.05,0,0,PI/2);
 props.roofVent={root:vent,start:[-2.5,.30,3.8],end:[-3.8,.30,3.8],grip:[0,.20,0]};props.roofWorkerAnchor=[-2.2,0,2.7];
 const snX=3.8,snZ=-4.4;b.box('darkmetal',snX,.14,snZ,.56,.27,.54);b.cyl('steel',snX,.59,snZ,.09,1.18,.09);b.box('yellow',snX,1.05,snZ,.58,.28,.10);b.sign('ОСТОРОЖНО',snX,1.05,snZ+.057,.55,.24,0,'#5b563c','#e3d8bd');props.roofSnag={anchor:[snX,1.05,snZ]};
 props.roofOverlook=[-4.3,0,12.5];b.box('darkmetal',-10.35,1.83,13.2,2.14,.55,.095);b.sign('СЛУЖЕБНЫЙ ПРОХОД',-10.35,1.83,13.26,2.02,.49,0,'#343844','#ebe6d7');b.sign('СЛУЖЕБНЫЙ ПРОХОД',-10.35,1.83,13.14,2.02,.49,PI,'#343844','#ebe6d7');for(let s of [-1,1]){b.cyl('steel',-10.35+s*.83,.83,13.2,.085,1.66,.085);b.box('stone',-10.35+s*.83,.065,13.2,.27,.13,.27);}
}
function roof(b){b.box('roofFloor',0,-.2,0,35,.4,62);let r=rng(6550);for(let s of [-1,1]){b.box('stone',s*16.85,.56,0,.52,1.12,61.5);b.box('steel',s*16.85,1.13,0,.68,.095,61.9);for(let z=-28;z<=28;z+=4.5){b.box('stone',s*16.85,1.09,z,.73,1.06,.72);b.box('darkmetal',s*16.85,1.64,z,.83,.15,.82);b.mesh('pyramid','stone',s*16.85,1.85,z,.76,.32,.76,0,PI/4);}b.box('stone',0,.56,s*30.52,33.85,1.12,.52);for(let x=-15;x<=15;x+=5.0){b.box('stone',x,1.05,s*30.52,.72,.98,.71);b.mesh('pyramid','darkmetal',x,1.66,s*30.52,.76,.30,.76,0,PI/4);}for(let j=0;j<5;j++){let z=-22+j*10.7,x=s*10.6;b.box('concrete',x,.14,z,2.5,.28,1.9);b.box('steel',x,.76,z,2.2,1.08,1.6);for(let k=0;k<8;k++)b.box('darkmetal',x+s*1.11,.47+k*.09,z,.065,.045,1.35);b.cyl('darkmetal',x,1.33,z,.8,.10,.8);b.box('darkmetal',s*13.8,.24,z+2.8,1.46,.4,3.4);b.box('glass',s*13.8,.49,z+2.8,1.39,.12,3.2);for(let j=0;j<4;j++)b.box('steel',s*13.8,.56,z+1.5+j*.87,1.42,.09,.075)}for(let j=0;j<10;j++)tower(b,s*(26+r()*9),-54+j*12,-30,8+r()*4,8+r()*4,23+r()*17,442+j*7+s);for(let j=0;j<8;j++)tower(b,-51+j*14.4,s*(46+r()*9),-30,8+r()*5,9+r()*5,26+r()*25,940+j*11+s);for(let j=0;j<7;j++)tower(b,s*(55+r()*15),-80+j*23,-30,12+r()*5,12+r()*5,36+r()*27,740+j*13+s)}b.box('wall',12.9,1.64,-25.5,6,3.28,6.8);b.box('darkmetal',12.9,3.35,-25.5,6.25,.25,7);
b.mesh('pyramid','darkmetal',12.9,3.87,-25.5,6.28,1.02,7.1,0,PI/4);b.box('darkmetal',9.87,1.09,-25.5,.15,2.04,1.08);b.box('steel',9.79,1.12,-25.5,.045,1.92,.94);b.box('chrome',9.77,1.0,-25.26,.045,.046,.15);b.sign('ТЕХНИЧЕСКАЯ',9.77,2.22,-25.5,1.46,.33,-PI/2,'#333b40','#e4dfd1');b.cyl('steel',10.02,1.59,-28.31,.10,3.17,.1);b.box('darkmetal',10.01,3.20,-25.5,.15,.11,6.70);
b.box('wall',-12.5,1.34,25.9,6.7,2.68,6.2);b.box('darkmetal',-12.5,2.76,25.9,6.9,.22,6.45);b.mesh('pyramid','darkmetal',-12.5,3.25,25.9,6.84,.93,6.5,0,PI/4);b.box('darkmetal',-9.10,1.03,25.9,.14,1.96,1.05);b.box('steel',-9.02,1.03,25.9,.045,1.87,.95);b.box('chrome',-8.99,.99,26.14,.033,.049,.15);b.sign('ВЫХОД',-9.01,2.09,25.9,1.43,.34,PI/2,'#343c44','#e4dfd1');for(let s of [-1,1])for(let z of [-18,-11,-4,4,11,18]){b.box('darkmetal',s*6.8,.002,z,.56,.011,.84);for(let q=0;q<7;q++)b.box('steel',s*6.8,.008,z-.37+q*.116,.51,.005,.027);}
let rel=relay(b,1.1,16),fl=flag(b,-8.8,-1.7);b.root.userData.storyProps={relay:rel,flag:fl};roofExtensionProps(b);b.root.userData.themeAt=t=>({sky:0x9b827a,fog:0x9d8b88,mix:clamp((t-68)/25,0,1)});for(let x of [-2.4,2.4]){b.box('darkmetal',x,1.22,15.95,.10,2.44,.10);b.box('darkmetal',x,2.49,15.95,1.10,.18,.47);b.box('cold',x,2.38,15.8,.95,.055,.34)}b.sign('СВЯЗЬ',1.1,2.04,15.66,1.45,.39,PI);
for(let s of [-1,1])for(let j=0;j<5;j++){let z=-23+j*11.2,x=s*15.3;b.box('darkmetal',x,.13,z,1.74,.26,2.08);b.cyl('steel',x,.75,z,.63,1.5,.63);b.mesh('cone','darkmetal',x,1.60,z,.83,.44,.83);b.cyl('darkmetal',x,.26,z,.70,.15,.70);for(let y of [.35,1.34])b.cyl('darkmetal',x,y,z,.68,.065,.68);b.box('neonRose',s*16.80,1.21,z,.06,.08,1.25)}
for(let s of [-1,1])for(let j=0;j<4;j++){let x=s*12.25,z=-17.5+j*11.5;b.cyl('darkmetal',x,.28,z,.60,.55,.60);b.cyl('steel',x,.38,z,.40,.66,.40);b.beam('steel',[x,.47,z],[x+s*1.65,.47,z+.35],.29,'cyl');b.beam('steel',[x+s*1.65,.47,z+.35],[x+s*1.65,1.41,z+.35],.29,'cyl');b.cyl('darkmetal',x+s*1.65,1.49,z+.35,.36,.15,.36);b.box('darkmetal',x-s*.15,.22,z+2.2,1.70,.43,1.23);for(let q=0;q<5;q++)b.box('steel',x-s*.15,.45,z+1.79+q*.17,1.62,.06,.043)}
for(let s of [-1,1]){let x=s*13.4,fz=s*24;b.box('stone',x,.75,fz,2.2,1.5,2.6);b.cyl('darkmetal',x,2.53,fz,1.32,2.05,1.32);for(let y of [1.73,2.6,3.36])b.cyl('steel',x,y,fz,1.42,.085,1.42);b.mesh('cone','darkmetal',x,3.72,fz,1.6,.37,1.60);b.sign('ГОТЭМ',s*16.49,2.68,-7,3.3,.66,-s*PI/2,'#30354b','#f4e0dc');b.box('neonCyan',s*16.45,3.03,-7,.06,.06,3.0);b.box('neonRose',s*16.45,2.28,-7,.06,.06,3.0);let bz=s*17;for(let q of [-1,1]){b.box('darkmetal',s*14.8,.25,bz+q*2.35,.65,.50,.66);b.beam('steel',[s*14.8,.50,bz+q*2.35],[s*14.8,4.78,bz+q*2.21],.14);b.beam('steel',[s*15.9,.50,bz+q*2.35],[s*14.8,3.68,bz+q*2.21],.10)}b.box('black',s*14.8,3.78,bz,.21,1.70,4.85);b.sign('НОЧНОЙ ГОРОД',s*14.65,3.80,bz,4.54,1.42,-s*PI/2,'#312c46','#f3d9b8','РАДИО · 97.4');b.box('neonRose',s*14.62,4.61,bz,.055,.07,4.77);b.box('neonCyan',s*14.62,2.96,bz,.055,.065,4.77)}
b.box('wall',0,-12.65,0,34.7,25.2,61.4);puddles(b,377,33,27,56);b.lamp(-5,3.1,-6,0xc3deef,45,11);b.lamp(1.1,2.6,15.8,0xe5f0d7,72,16)}
const ambient={dock:[['worker1',-7.6,-23,-17],['worker2',7.6,-23,-17],['guard1',-7.6,17,24],['worker3',7.6,17,24]],street:[['passerby1',-10.6,-17,-5],['passerby2',10.6,-15,-4],['passerby3',-10.5,5,17],['passerby4',10.6,16,5],['traveler1',-10.7,-29,-22],['passerby5',10.7,28,19]],warehouse:[['worker2',-7.9,-19,-10],['worker3',7.9,-18,-9],['guard2',-7.9,7,15]],road:[],terminal:[['traveler1',8.65,-17,-7],['traveler2',8.65,-23,-16],['traveler3',8.65,10,18],['traveler4',8.65,18,24],['passerby4',-6.9,-20,-15],['guard3',8.9,21,27]],roof:[['worker4',-9.7,18,22]]};
export function buildWorld(T,location='dock'){let id=typeof location==='string'?location:location?.id||'dock',b=new Build(T,id),fn={dock,street,warehouse,road,terminal,roof}[id];if(!fn)throw Error('Unknown world '+id);fn(b);cityContinuation(b,id);distantDistrict(b,id);streetsideRichness(b,id);b.root.userData.theme={...worldThemes[id]};b.root.userData.location=id;b.root.userData.ambientSpots=(ambient[id]||[]).map(([variant,x,a,z])=>({variant,path:[[x,a],[x,(a+z)/2],[x,z]],y:0}));return b.finish()}
// The first and last vertex of a lathe share a position, not UVs. Smooth
// their two lighting normals without welding UVs or changing skin indices.
function smoothRingSeam(g,segments){
 const n=g.attributes.normal,stride=segments+1;
 for(let a=0;a<n.count;a+=stride){
  const b=a+segments,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),len=Math.hypot(x,y,z);
  if(len>1e-8){n.setXYZ(a,x/len,y/len,z/len);n.setXYZ(b,x/len,y/len,z/len)}
 }
 n.needsUpdate=true;return g;
}
function loft(T,rings,N=24){const p=[],u=[],idx=[];for(let j=0;j<rings.length;j++){let[y,rx,rz,zc=0,xc=0]=rings[j];for(let i=0;i<=N;i++){let a=TAU*i/N;p.push(xc+Math.sin(a)*rx,y,zc+Math.cos(a)*rz);u.push(i/N,j/(rings.length-1))}}for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;idx.push(a,b,d,a,d,c)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();return smoothRingSeam(g,N)}
// Fit curved costume segments to their actual underlying torso/limb profiles.
function frontProfile(rings,x,y){
 let a=rings[0],b=rings.at(-1),v=0;
 for(let i=1;i<rings.length;i++)if(y<=rings[i][0]){a=rings[i-1];b=rings[i];break} else a=rings[i],b=a;
 v=clamp((y-a[0])/Math.max(.00001,b[0]-a[0]),0,1);
 let rx=a[1]+(b[1]-a[1])*v,rz=a[2]+(b[2]-a[2])*v,zc=(a[3]||0)+((b[3]||0)-(a[3]||0))*v;
 return zc+rz*Math.sqrt(Math.max(.035,1-(x/Math.max(.008,rx))**2));
}
function fittedPanel(T,p,pts,rings,x0,y0,height=.008,th=.008){
 let contour=pts.map(([x,y])=>new T.Vector2(x+x0,y+y0));
 const faces=T.ShapeUtils.triangulateShape(contour,[]),pos=[],uv=[],n=[];
 const orientation=Math.sign(contour.reduce((a,v,i)=>{let b=contour[(i+1)%contour.length];return a+v.x*b.y-v.y*b.x;},0))||1;
 // Recess the crown at its perimeter, retaining the existing outer extent and
 // joint location. A 2.5 mm maximum roundover catches specular light naturally.
 const bevel=Math.min(th*.33,.0025),width=.012;
 function crown(x,y){let d2=Infinity;for(let i=0;i<contour.length;i++){let a=contour[i],b=contour[(i+1)%contour.length],dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy,u=clamp(((x-a.x)*dx+(y-a.y)*dy)/Math.max(l2,1e-12),0,1);d2=Math.min(d2,(x-a.x-u*dx)**2+(y-a.y-u*dy)**2)}let v=clamp(Math.sqrt(d2)/width,0,1);return frontProfile(rings,x,y)+height+th-bevel*(1-v*v*(3-2*v));}
 const vert=(x,y,level=0)=>[x,y,level===th?crown(x,y):frontProfile(rings,x,y)+height+level];
 function triangle(a,b,c,detail=3){
   if(detail){let ab=a.clone().add(b).multiplyScalar(.5),bc=b.clone().add(c).multiplyScalar(.5),ca=c.clone().add(a).multiplyScalar(.5);triangle(a,ab,ca,detail-1);triangle(ab,b,bc,detail-1);triangle(ca,bc,c,detail-1);triangle(ab,bc,ca,detail-1);return}
   if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)<0)[b,c]=[c,b];
   for(let q of [a,b,c]){let [x,y,z]=vert(q.x,q.y,th);pos.push(x,y,z);uv.push(x*3+.5,y*3);let dzx=(crown(x+.0005,y)-crown(x-.0005,y))/.001,dzy=(crown(x,y+.0005)-crown(x,y-.0005))/.001,len=Math.hypot(dzx,dzy,1);n.push(-dzx/len,-dzy/len,1/len);}
 }
 for(let f of faces)triangle(...f.map(i=>contour[i]));
 for(let i=0;i<contour.length;i++){let a=contour[i],b=contour[(i+1)%contour.length];for(let j=0;j<4;j++){let v=a.clone().lerp(b,j/4),w=a.clone().lerp(b,(j+1)/4),q=[vert(v.x,v.y,0),vert(w.x,w.y,0),vert(w.x,w.y,th),vert(v.x,v.y,th)];let normal=new T.Vector3((w.y-v.y)*orientation,(v.x-w.x)*orientation,0).normalize();for(let k of orientation>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){pos.push(...q[k]);uv.push(q[k][0]*3+.5,q[k][1]*3);n.push(normal.x,normal.y,normal.z)}}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g;
}
function shoeSoleGeo(T){let s=new T.Shape();s.moveTo(-.054,-.14);s.lineTo(.054,-.14);s.quadraticCurveTo(.074,-.137,.074,-.104);s.lineTo(.071,.058);s.quadraticCurveTo(.073,.113,.047,.136);s.quadraticCurveTo(.014,.140,-.007,.140);s.quadraticCurveTo(-.073,.135,-.074,.070);s.lineTo(-.073,-.097);s.quadraticCurveTo(-.074,-.139,-.054,-.140);s.closePath();let g=new T.ExtrudeGeometry(s,{depth:.030,bevelEnabled:false,steps:1,curveSegments:10});g.rotateX(PI/2);g.translate(0,.015,0);return g;}
// Layered shoulder cap. Both shells follow the outside of the existing
// upper arm, with a tucked-in edge and a raised crown catching rim light.
function shoulderCapGeo(T,side,lower=false){
 const N=14,rows=lower?[
  [-.099,.080,.073],[-.095,.087,.078],[-.073,.089,.080],[-.069,.082,.074]
 ]:[
  [-.076,.082,.073],[-.071,.093,.083],[-.032,.097,.088],
  [.008,.089,.080],[.036,.068,.066],[.055,.046,.048],[.058,.033,.036]
 ];
 const p=[],uv=[],ix=[];
 for(let j=0;j<rows.length;j++){
  const [y,rx,rz]=rows[j];
  for(let i=0;i<=N;i++){
   const u=i/N,t=(u-.5)*2,a=t*1.52;
   p.push(side*(rx*Math.cos(a)-Math.max(0,y)*.42),y+.016*t*t*(1-j/(rows.length-1)),rz*Math.sin(a));
   uv.push(u,j/(rows.length-1));
  }
 }
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++){
  const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;
  if(side>0)ix.push(a,c,b,b,c,d);else ix.push(a,b,c,b,d,c);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
function handMeshes(T,h,o,k,side,armored=false){
 // Single adult palm plus continuous digit shapes; the hand group/palm contact
 // transform remains exactly the same for steering, props, and scene action.
 o(h,loft(T,[[-.094,.032,.022,.005],[-.077,.042,.027,.005],[-.049,.043,.028,.002],[-.020,.037,.024,0],[.008,.029,.022,0]],28),k);
 for(let j=0;j<4;j++){let x=-.030+j*.020,len=[.046,.058,.060,.051][j],rx=j===0||j===3?.0105:.0115,rz=.012;let finger=loft(T,[[-len,.004,.005,.014],[-len*.91,rx*.83,rz*.72,.013],[-len*.53,rx,rz,.009],[-len*.13,rx*.98,rz,.005],[.009,rx,.011,0]],16);o(h,finger,k,x,-.077,.007,1,1,1,0,0,(j-1.5)*.045);
  if(armored){o(h,'smooth','batPlate',x,-.076,.023,.019,.018,.009);o(h,'smooth','gloveLeather',x,-.098,.023,.016,.027,.010);}
 }
 let tx=-side*.035;o(h,'smooth',k,tx,-.035,.004,.028,.053,.027,0,0,-side*.54);o(h,'smooth',k,tx-side*.016,-.060,.013,.024,.044,.026,0,0,-side*.32);
 if(armored){o(h,'smooth','gloveLeather',0,-.039,.021,.063,.054,.020);for(let q of [-1,1]){let pts=[new T.Vector3(q*.027,-.022,.021),new T.Vector3(q*.030,-.050,.024),new T.Vector3(q*.026,-.074,.021)];o(h,new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,.0015,4,false),'batTrim')}}
}
function panel(T,pts,depth=.015,b=.004){let s=new T.Shape();pts.forEach((v,i)=>i?s.lineTo(...v):s.moveTo(...v));s.closePath();return new T.ExtrudeGeometry(s,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,steps:1})}
function mergeRigid(T,root){let ps=[];root.traverse(o=>{if(o.isGroup||o.isBone)ps.push(o)});for(let p of ps){let groups=new Map();for(let c of [...p.children]){if(!c.isMesh||c.isSkinnedMesh||c.morphTargetInfluences?.length||c.children.length||Array.isArray(c.material))continue;let k=c.material.uuid+'/'+c.castShadow+'/'+c.receiveShadow;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c)}for(let items of groups.values()){if(items.length<2)continue;let pos=[],ns=[],uv=[],idx=[],v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();for(let q of items){q.updateMatrix();nm.getNormalMatrix(q.matrix);let g=q.geometry,a=g.attributes.position,b=g.attributes.normal,c=g.attributes.uv,off=pos.length/3;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(q.matrix);pos.push(v.x,v.y,v.z);if(b)n.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();else n.set(0,1,0);ns.push(n.x,n.y,n.z);uv.push(c?c.getX(i):0,c?c.getY(i):0)}if(g.index)for(let i=0;i<g.index.count;i++)idx.push(off+g.index.getX(i));else for(let i=0;i<a.count;i++)idx.push(off+i)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(ns,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);let o=new T.Mesh(g,items[0].material);o.castShadow=items[0].castShadow;o.receiveShadow=items[0].receiveShadow;o.updateMatrix();o.matrixAutoUpdate=false;for(let q of items)p.remove(q);p.add(o)}}}
function bone(T,p,x=0,y=0,z=0){let q=new T.Bone();q.position.set(x,y,z);p.add(q);return q}
function tube(T,root,bones,rings,mat){let pos=[],uv=[],idx=[],si=[],sw=[],N=24;for(let j=0;j<rings.length;j++){let[x,y,z,rx,rz,i,w,k]=rings[j];for(let q=0;q<=N;q++){let a=TAU*q/N;pos.push(x+rx*Math.sin(a),y,z+rz*Math.cos(a));uv.push(q/N,j/(rings.length-1));si.push(i,k||0,0,0);sw.push(w,1-w,0,0)}}for(let j=0;j<rings.length-1;j++)for(let q=0;q<N;q++){let a=j*(N+1)+q,b=a+1,c=a+N+1,d=c+1;idx.push(a,b,d,a,d,c)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(idx);g.computeVertexNormals();smoothRingSeam(g,N);let o=new T.SkinnedMesh(g,mat);root.add(o);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;root.updateMatrixWorld(true);o.bind(new T.Skeleton(bones));o.normalizeSkinWeights();return o}
function groupSkinMaterial(mesh,mats,selector){const g=mesh.geometry,pos=g.attributes.position,raw=g.index.array,groups=mats.map(()=>[]);for(let i=0;i<raw.length;i+=3){let a=raw[i],b=raw[i+1],c=raw[i+2],x=(pos.getX(a)+pos.getX(b)+pos.getX(c))/3,y=(pos.getY(a)+pos.getY(b)+pos.getY(c))/3,z=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;groups[selector(x,y,z)].push(a,b,c)}g.clearGroups();g.setIndex(groups.flat());let off=0;groups.forEach((v,i)=>{g.addGroup(off,v.length,i);off+=v.length});mesh.material=mats;return mesh}
function graphicBadge(T,top,sub){if(typeof document==='undefined')return new T.MeshStandardMaterial({color:0x394751,roughness:.92});const c=document.createElement('canvas');c.width=512;c.height=192;let a=c.getContext('2d');a.fillStyle='#252e39';a.fillRect(0,0,512,192);a.strokeStyle='#728a91';a.lineWidth=7;a.strokeRect(8,8,496,176);a.fillStyle='#d5dad6';a.textAlign='center';a.textBaseline='middle';a.font='bold 86px Arial';a.fillText(top,256,77,460);a.font='bold 35px Arial';a.fillStyle='#d5bd79';a.fillText(sub,256,148,460);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:tex,roughness:.92})}
function neckCuffGeo(T){const N=40,rings=[[.004,.068,.064,-.025],[.020,.067,.067,-.026],[.036,.063,.065,-.028],[.047,.060,.060,-.029],[.050,.058,.056,-.028]],p=[],uv=[],idx=[];
 for(let j=0;j<rings.length;j++){let [y,rx,rz,zc]=rings[j];for(let i=0;i<=N;i++){let a=TAU*i/N,side=Math.cos(a),top=j/(rings.length-1),yy=y+top*(side<0?.012*(-side):-.015*side);p.push(rx*Math.sin(a),yy,zc+rz*Math.cos(a));uv.push(i/N,top)}}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;idx.push(a,b,d,a,d,c)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
function cape(T,p,m,bat,superman=false){let N=24,R=28,g=new T.PlaneGeometry(1,1,N,R),a=g.attributes.position;for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){let v=j/R,u=i/N*2-1,w=.235+(bat?.25:superman?.27:.14)*v,pleat=(.008+.015*v)*Math.sin(v*PI*.72)*Math.cos(PI*u*(bat?5:superman?3:4)),hem=bat?.022*(2*Math.abs(Math.sin(u*PI*3))-1):superman?0:.008*Math.cos(u*PI*4);a.setXYZ(j*(N+1)+i,u*w,.401-v*(bat?1.12:superman?1.09:.94)+hem*v**10,-.092-v*.23-.026*u*u+pleat)}g.computeVertexNormals();let c=new T.Mesh(g,superman?m.superCapeBack:m.capeBlack);c.castShadow=c.receiveShadow=true;p.add(c);let inner=new T.Mesh(g,bat?m.capeInner:superman?m.superCapeInner:m.capeGold);c.add(inner);let base=a.array.slice();const updateCape=(t=0,speed=0,turn=0,seated=false,glideAmount=0)=>{let f=clamp(speed/4.2,0,1),flight=bat?clamp(glideAmount,0,1):0;for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){let v=j/R,u=i/N*2-1,k=(j*(N+1)+i)*3,w=(.022+.082*f)*v**1.3,x=base[k]+v**1.3*(.08*Math.sin(t*2.15+v*5)*f+turn*.024),y=base[k+1]+f*v*v*.16,z=base[k+2]-.49*f*v**1.4+w*Math.sin(t*5.3-u*5+v*8)+v*.035*Math.sin(u*PI*4);if(seated){y=.401-v*.56;z=-.135-v*.075;x=base[k]*(1-v*.38)}else if(flight>0){let gx=u*(.245+.91*v**.72),gy=.394-.12*v+.13*Math.abs(u)*v+.028*Math.sin(t*7+u*5)*v,trail=.69+.16*(1-Math.abs(u))+.069*Math.cos(u*PI*5),gz=-.11-v*trail+.045*Math.sin(u*PI)*v; x+=(gx-x)*flight;y+=(gy-y)*flight;z+=(gz-z)*flight}a.setXYZ(k/3,x,y,z)}a.needsUpdate=true;g.computeVertexNormals()};return{cape:c,capeBase:base,updateCape}}
function ears(T,s){return loft(T,[[.246,.029,.035,-.009,s*.050],[.271,.025,.028,-.013,s*.054],[.294,.018,.020,-.016,s*.059],[.321,.010,.011,-.019,s*.065],[.344,.001,.002,-.020,s*.070]],16)}
// Transport the sculpt's authored normals through the same deformation
// as its positions. Unlike re-welding the mesh this preserves lips, UV
// islands and hard edges. Mouth normals use the matching target pose.
function headShadingFrames(srcPos,srcNorm,rest,mouth,deform,speak){
 const nRest=new Float32Array(srcNorm.length),nMouth=new Float32Array(srcNorm.length);
 const ep=.00020;
 function writeCross(out,i,b,a,c,fallback){
  const ax=a[0]-b[0],ay=a[1]-b[1],az=a[2]-b[2],bx=c[0]-b[0],by=c[1]-b[1],bz=c[2]-b[2];
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,L=Math.hypot(nx,ny,nz);
  if(L>1e-12){out[i]=nx/L;out[i+1]=ny/L;out[i+2]=nz/L}
  else {out[i]=fallback[i];out[i+1]=fallback[i+1];out[i+2]=fallback[i+2]}
 }
 for(let i=0;i<srcPos.length;i+=3){
  const x=srcPos[i],y=srcPos[i+1],z=srcPos[i+2],nx=srcNorm[i],ny=srcNorm[i+1],nz=srcNorm[i+2];
  let tx=Math.abs(nz)<.85?-ny:nz,ty=Math.abs(nz)<.85?nx:0,tz=Math.abs(nz)<.85?0:-nx;
  const scale=ep/(Math.hypot(tx,ty,tz)||1);tx*=scale;ty*=scale;tz*=scale;
  const a=deform(x+tx,y+ty,z+tz),c=deform(x+ny*tz-nz*ty,y+nz*tx-nx*tz,z+nx*ty-ny*tx);
  writeCross(nRest,i,[rest[i],rest[i+1],rest[i+2]],a,c,srcNorm);
  writeCross(nMouth,i,[mouth[i],mouth[i+1],mouth[i+2]],speak(...a),speak(...c),nRest);
 }
 return [nRest,nMouth];
}
// Clip a cosmetic layer against the original head triangles. Adjacent
// triangles share interpolated cut vertices instead of showing the sawtooth
// edge of a material chosen by triangle centroid.
function headOverlay(T,pos,norm,uv,index,field,lift){
 const p=[],n=[],tex=[],idx=[],used=new Map(),edges=new Map(),D=new Float32Array(pos.length/3);
 for(let i=0;i<D.length;i++)D[i]=field(pos[3*i],pos[3*i+1],pos[3*i+2]);
 function put(a,b,t,d){
  const at=(v,stride,k)=>v[stride*a+k]+(v[stride*b+k]-v[stride*a+k])*t;
  const x=at(pos,3,0),y=at(pos,3,1),z=at(pos,3,2),nx=at(norm,3,0),ny=at(norm,3,1),nz=at(norm,3,2),len=Math.hypot(nx,ny,nz)||1;
  const h=lift(x,y,z,d)/len,i=p.length/3;p.push(x+nx*h,y+ny*h,z+nz*h);n.push(nx/len,ny/len,nz/len);tex.push(at(uv,2,0),at(uv,2,1));return i;
 }
 const interior=i=>{if(!used.has(i))used.set(i,put(i,i,0,D[i]));return used.get(i)};
 const cut=(a,b)=>{let k=Math.min(a,b)*D.length+Math.max(a,b);if(!edges.has(k))edges.set(k,put(a,b,D[a]/(D[a]-D[b]),0));return edges.get(k)};
 for(let j=0;j<index.length;j+=3){let poly=[];for(let k=0;k<3;k++){
  const a=index[j+k],b=index[j+(k+1)%3];if(D[a]>=0)poly.push(interior(a));if((D[a]>=0)!==(D[b]>=0))poly.push(cut(a,b));
 }for(let k=1;k+1<poly.length;k++)idx.push(poly[0],poly[k],poly[k+1]);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.setIndex(idx);geo.computeVertexNormals();
 const N=geo.attributes.normal;for(let i=0;i<N.count;i++){let x=.58*n[i*3]+.42*N.getX(i),y=.58*n[i*3+1]+.42*N.getY(i),z=.58*n[i*3+2]+.42*N.getZ(i),L=Math.hypot(x,y,z)||1;N.setXYZ(i,x/L,y/L,z/L)}
 return geo;
}
// A broken, directional fibre pattern is specific to the hair shell;
// do not apply it to brows, face colour maps, caps or other costumes.
const fibreCache=new WeakMap();
function hairFibreFinish(T,base,tone){
 const old=fibreCache.get(base);if(old)return old;
 const S=256,pixels=new Uint8Array(S*S*4),R=rng(913562),strands=Array.from({length:S},()=>R()*2-1);
 const palette={hair:[48,38,32],hairGrey:[116,109,99],jokerHair:[72,124,58]}[tone];
 const noise=(p,period=S)=>{let i=Math.floor(p),v=p-i;v*=v*(3-2*v);return strands[(i%period+period)%period]*(1-v)+strands[((i+1)%period+period)%period]*v};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const u=x*TAU/S,v=y*TAU/S,i=(y*S+x)*4;
  const px=x+2.6*Math.sin(v+2*u)+1.4*Math.sin(2*v-u)+.7*Math.sin(3*u+3*v);
  const fibre=noise(px),bundle=noise(px*.125+3*Math.sin(v),S/8),light=.5+.5*Math.cos(v+2*u+.6*Math.sin(u));
  const k=1+.18*fibre*(.6+.4*light)+.062*bundle+.019*(R()-.5);
  for(let c=0;c<3;c++)pixels[i+c]=palette[c]*k;pixels[i+3]=255;
 }
 const tex=new T.DataTexture(pixels,S,S);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.repeat.set(3,3);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;tex.userData.sharedCache=true;
 const mat=base.clone();mat.map=tex;mat.roughness=.68;mat.userData.sharedCache=true;fibreCache.set(base,mat);return mat;
}
function detailedHead(T,p,id,o,m){let bat=id==='A',robin=id==='B',joker=id.includes('joker'),two=id.includes('twoface')||id.includes('two-face'),goblin=id.includes('goblin'),giant=id.includes('green-giant'),stream=id.includes('streamer-parody'),superman=id==='guest-superman-visual',enemy=/^(enemy|extra)/.test(id),seed=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,1),generic=!(bat||robin||joker||two||goblin||giant||stream||superman||id==='villain-penguin'),hairStyle=seed%6,olderFace=seed%7===0,skin=bat?'faceBatman':robin?'faceRobin':joker?'faceTheatre':goblin?'goblinMask':giant?'faceGiant':generic?['faceA','faceB','faceDeep','faceA'][seed%4]:'faceA';
if(!HEAD){o(p,'smooth',bat?'cowl':goblin?'goblinMask':joker?'jokerPale':'skinB',0,.138,-.008,.183,.249,.182);if(bat)o(p,'smooth','skinA',0,.058,.048,.136,.092,.102);for(let s of [-1,1]){o(p,'smooth',bat||robin?'black':'skinA',s*.038,.153,.083,.047,.025,.022);o(p,'smooth','eyeDim',s*.038,.153,.097,.026,.008,.01);o(p,'sphere','iris',s*.038,.153,.103,.009,.009,.004)}if(bat){for(let s of [-1,1])o(p,ears(T,s),'cowl')}else{o(p,'smooth',joker?'jokerHair':'hair',0,.239,-.018,.182,.087,.17)}return{eyeAnchors:[[-.038,.153,.105],[.038,.153,.105]],setMouth:()=>{}}}
let pos=[],morph=[],base=HEAD.position,uv=HEAD.uv,norm=HEAD.normal,raw=HEAD.index,faces=[m[skin],m.hair,m.hairGrey,m.jokerHair,m.faceTint,m.jokerLip,m.goblinMask,m.black,m.cowl,m.navy,m.grey],groups=faces.map(()=>[]);const deform=(x,y,z)=>{let jaw=Math.exp(-Math.pow((y-.070)/.065,2));if(bat){x*=1.04+.115*jaw;z+=.006*jaw*(z>.025?1:0)}else if(robin){x*=.985-.035*jaw;y+=.0025*Math.tanh(x*18)*jaw}else if(joker){x*=.96-.10*jaw;y+=.003*Math.min(1,Math.abs(x)/.04)*Math.exp(-Math.pow((y-.092)/.018,2))}else if(two)x*=1.035+.035*jaw;else if(giant){x*=1.15+.18*jaw;let brow=Math.exp(-(((y-.175)/.020)**2))*clamp((z-.018)/.06,0,1)*clamp(Math.abs(x)/.07,.2,1);z+=.006*jaw*(z>.02?1:0)+.011*brow;y-=.004*brow;}
 else if(superman){x*=1.05+.14*jaw;z+=.004*jaw*clamp((z-.018)/.07,0,1);y-=.003*jaw;}else if(stream){x*=.93-.035*jaw;z+=.004*Math.exp(-(((y-.13)/.032)**2))*clamp((z-.035)/.05,0,1);y+=.003*Math.tanh(x*18)*jaw;}
 else {let breadth=.94+(seed%7)*.024,chin=(seed%5-2)*.018,cheek=Math.exp(-(((y-.125)/.035)**2))*clamp(Math.abs(x)/.07,0,1);x*=breadth+chin*jaw;z+=.004*(seed%4-1.5)*cheek+.003*(seed%3-1)*Math.exp(-(((y-.13)/.025)**2))*clamp((z-.045)/.06,0,1);if(generic&&olderFace)y-=.003*jaw;}
 // HM08's open neck-base is intentionally oversized by the standalone crop.
 // Taper only the low rear nape inside the actual skinned collar; eyebrows,
 // cheek, jaw, and visible front chin remain unmodified.
 if(y<.038&&z<.018){let u=clamp(y/.038,0,1),v=u*u*(3-2*u);x=clamp(x,-(.052+.016*v),.052+.016*v);z=Math.max(z,-(.067+.019*v));}
 return[x,y,z]};
const speak=(x,y,z)=>{let a=clamp((.106-y)/.072,0,1)*clamp((z+.025)/.081,0,1),b=Math.exp(-Math.pow((y-.084)/.023,2))*Math.exp(-Math.pow(x/.047,2))*clamp((z-.024)/.056,0,1),d=.0055*a+.0085*b;return [x,y-d,z-d*.18]};
for(let i=0;i<base.length;i+=3){let v=deform(base[i],base[i+1],base[i+2]);pos.push(...v);morph.push(...speak(...v))}
const [restNormals,talkNormals]=headShadingFrames(base,norm,pos,morph,deform,speak);
const smooth01=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const angle=(x,z)=>Math.atan2(x,z+.012),hairline=[[0,.215],[.47,.221],[.83,.209],[1.13,.185],[1.35,.151],[1.55,.170],[1.70,.182],[1.96,.156],[2.43,.123],[PI,.113]];
function hairDistance(x,y,z){
 let a=angle(x,z),v=Math.abs(a),k=1;while(k<hairline.length-1&&v>hairline[k][0])k++;
 const [a0,h0]=hairline[k-1],[a1,h1]=hairline[k],h=h0+(h1-h0)*smooth01((v-a0)/(a1-a0));
 return y-h-(generic?(hairStyle-2)*.005:0)-.0018*Math.sin(13*a+.4)-.0012*Math.sin(21*a-.8);
}
const hasHair=!bat&&!goblin&&!(generic&&hairStyle===5),hasMask=enemy&&seed%3!==0;
function maskDistance(x,y,z){const a=Math.abs(angle(x,z)),side=smooth01(a/1.49);
 return Math.min(.131+.011*Math.exp(-((x/.023)**2))-.018*side-y,y-(.045+.043*side),.060*(1.46-a));
}
function cat(x,y,z){if((bat||robin)&&(y<.025||y<.045&&z<-.041))return 8;if(bat)return 0;if(goblin)return z>.055&&y>.13&&y<.184&&Math.abs(x)<.062?7:6;if(hasHair&&hairDistance(x,y,z)>.024)return joker?3:two&&x>0||generic&&olderFace?2:1;if(joker&&z>.060&&y>.077&&y<.106&&Math.abs(x)<.048)return 5;if(two&&x>0)return 4;return 0}
for(let i=0;i<raw.length;i+=3){let a=raw[i],b=raw[i+1],c=raw[i+2],x=(pos[a*3]+pos[b*3]+pos[c*3])/3,y=(pos[a*3+1]+pos[b*3+1]+pos[c*3+1])/3,z=(pos[a*3+2]+pos[b*3+2]+pos[c*3+2])/3;groups[cat(x,y,z)].push(a,b,c)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(restNormals,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(groups.flat());let off=0;groups.forEach((v,i)=>{if(v.length){g.addGroup(off,v.length,i);off+=v.length}});g.morphAttributes.position=[new T.Float32BufferAttribute(morph,3)];g.morphAttributes.normal=[new T.BufferAttribute(talkNormals,3)];let f=new T.Mesh(g,faces);f.castShadow=f.receiveShadow=true;p.add(f);const eyeAnchors=[];for(let q of HEAD.eyeCenters){let[x,y,z]=deform(...q);eyeAnchors.push([x,y,z+.0163]);o(p,'smooth',bat?'eyeDim':'eyeWhite',x,y,z,.027,.027,.029);// A narrow dark limbal rim sits behind the coloured iris, rather
// than painting a fixed white glint onto every face in every light.
o(p,'smooth','pupil',x,y,z+.01315,.0116,.0116,.0023);
o(p,'smooth',goblin?'black':'iris',x,y,z+.0141,.0100,.0100,.0024);o(p,'sphere','pupil',x,y,z+.0155,.0044,.0044,.0016);if(!bat&&!robin&&!goblin){const s=Math.sign(x)||1,bb=[new T.Vector3(x-s*.015,y+.018,z+.007),new T.Vector3(x-s*.005,y+.023,z+.010),new T.Vector3(x+s*.014,y+.020,z+.007)];o(p,new T.TubeGeometry(new T.CatmullRomCurve3(bb),10,giant?.0030:.0016,5,false),joker?'jokerHair':generic&&olderFace?'hairGrey':'hair')}}if(bat){for(let s of [-1,1])o(p,ears(T,s),'cowl')}else if(!goblin){if(hasHair){
 const hairGeo=headOverlay(T,pos,restNormals,uv,raw,hairDistance,(x,y,z,d)=>{
   let a=angle(x,z),crow=smooth01((y-.13)/.126),ramp=smooth01(d/.022),flow=a+.76*crow+.12*Math.sin(2*a),
       fore=Math.max(0,Math.cos(a+.50)),lock=.5+.5*Math.cos(14*flow);
   return .0008+ramp*(.0028+.0031*crow+.0020*lock*lock+.0045*fore*crow*crow);
 });
 const hairTone=joker?'jokerHair':generic&&olderFace?'hairGrey':'hair',finish=k=>hairFibreFinish(T,m[k],k);
 if(two){let hm=new T.Mesh(hairGeo,finish('hair'));groupSkinMaterial(hm,[finish('hair'),finish('hairGrey')],x=>x>0?1:0);hm.castShadow=hm.receiveShadow=true;p.add(hm)}
 else o(p,hairGeo,finish(hairTone));
}}else for(let s of [-1,1]){let geo=loft(T,[[.149,.025,.026,.007,s*.073],[.195,.021,.022,0,s*.113],[.236,.003,.004,-.013,s*.16]],12);o(p,geo,'goblinMask')}
let faceCover=null;if(hasMask){
 const cover=headOverlay(T,pos,restNormals,uv,raw,maskDistance,(x,y,z,d)=>.0019+.0017*smooth01(d/.008));
 const P=cover.attributes.position,move=[];for(let j=0;j<P.count;j++)move.push(...speak(P.getX(j),P.getY(j),P.getZ(j)));
 cover.morphAttributes.position=[new T.Float32BufferAttribute(move,3)];
 faceCover=o(p,cover,seed%2?'black':'navy');
}
if(superman){const curl=new T.CatmullRomCurve3([new T.Vector3(-.052,.238,.052),new T.Vector3(-.024,.241,.077),new T.Vector3(.012,.229,.083),new T.Vector3(.016,.217,.078),new T.Vector3(.007,.211,.075)]);o(p,new T.TubeGeometry(curl,20,.0035,6,false),'hair');}
 return{faceMesh:f,eyeAnchors,setMouth:v=>{let u=clamp(v||0,0,1);if(f.morphTargetInfluences)f.morphTargetInfluences[0]=u;if(faceCover)faceCover.morphTargetInfluences[0]=u}}}
function makeMaskedHead(T,p,o,m){
 const r=[[.015,.040,.045,-.025],[.046,.058,.066,-.012],[.082,.075,.079,-.008],[.127,.088,.083,-.012],[.177,.090,.085,-.012],[.222,.080,.078,-.013],[.252,.057,.058,-.014],[.274,.003,.008,-.016]];
 o(p,loft(T,r,40),'spiderRed');
 for(let s of [-1,1]){
 const outline=[[s*.014,.145],[s*.022,.173],[s*.065,.207],[s*.081,.186],[s*.070,.142],[s*.040,.122]];
 const inner=[[s*.024,.151],[s*.031,.174],[s*.065,.198],[s*.073,.181],[s*.060,.147],[s*.041,.134]];
 o(p,fittedPanel(T,p,outline,r,0,0,.002,.005),'spiderInk');o(p,fittedPanel(T,p,inner,r,0,0,.008,.002),'eyeWhite');
 }
 const onMask=(y,a)=>{let ix=r.findIndex(q=>q[0]>=y);ix=clamp(ix,1,r.length-1);let A=r[ix-1],B=r[ix],u=clamp((y-A[0])/(B[0]-A[0]),0,1),rx=A[1]+(B[1]-A[1])*u,rz=A[2]+(B[2]-A[2])*u,zc=A[3]+(B[3]-A[3])*u;return new T.Vector3((rx+.0021)*Math.sin(a),y,zc+(rz+.0021)*Math.cos(a));};
 for(let a=0;a<8;a++){let pts=[];for(let j=0;j<=32;j++)pts.push(onMask(.033+j*.0072,a*TAU/8+.12*Math.sin(j/32*PI)));o(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,.0011,5,false),'spiderInk')}
 for(let y of [.070,.108,.188,.225]){let pts=[];for(let j=0;j<48;j++)pts.push(onMask(y,TAU*j/48));o(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),64,.0011,5,true),'spiderInk')}
 return{setMouth:()=>{}};
}
function makeBirdCameo(T,id){
 const {m,g}=materials(T),root=new T.Group();root.name='Original stylized adult comic penguin';root.scale.setScalar(.58);root.userData={id,adult:true,kind:'cameo',height:1.06};
 const o=(p,type,k,x=0,y=0,z=0,w=1,h=w,d=w,rx=0,ry=0,rz=0)=>{let a=new T.Mesh(g[type]||type,m[k]||k);a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);a.castShadow=a.receiveShadow=true;p.add(a);return a};
 let pelvis=bone(T,root),torso=bone(T,root,0,.94,0);
 const birdBody=[[-.72,.01,.016],[-.66,.13,.115],[-.49,.239,.181],[-.24,.283,.218],[.04,.28,.218],[.27,.22,.172],[.43,.15,.123],[.48,.06,.05]];
 const bodyGeo=loft(T,birdBody,64),pa=bodyGeo.attributes.position,colors=[],dark=new T.Color(0x152125),pale=new T.Color(0xdedbc8),c=new T.Color();
 for(let i=0;i<pa.count;i++){let x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),mask=clamp(1-(((y+.055)/.59)**2),0,1),lim=.216*Math.sqrt(mask);let weight=clamp((lim-Math.abs(x))/.018+.50,0,1)*clamp(z/.035+.5,0,1);c.copy(dark).lerp(pale,weight);colors.push(c.r,c.g,c.b)}
 bodyGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));o(torso,bodyGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}));
 const head=bone(T,torso,0,.49,-.015);o(head,'smooth','petBlack',0,.12,0,.304,.35,.29);for(let s of [-1,1]){o(head,'smooth','petWhite',s*.055,.119,.093,.132,.174,.098);o(head,'smooth','eyeWhite',s*.051,.148,.136,.065,.088,.031);o(head,'smooth','pupil',s*.048,.149,.153,.028,.045,.013);o(head,'smooth','petWhite',s*.048,.162,.161,.009,.011,.005);o(head,'smooth','petBlack',s*.052,.190,.145,.080,.019,.018,0,0,s*.18)}
 o(head,'smooth','petBeak',0,.081,.172,.137,.064,.155,.08);o(head,'smooth','petBeak',0,.048,.161,.112,.028,.124);
 function arm(s){let u=bone(T,torso,s*.215,.37,0),l=bone(T,u,0,-.31,0),h=group(T,l,0,-.296,0);o(u,loft(T,[[-.33,.047,.021],[-.22,.077,.034],[-.06,.104,.051],[.055,.07,.041],[.09,.001,.001]],26),'petBlack');o(l,loft(T,[[-.31,.003,.009],[-.22,.034,.021],[-.08,.054,.029],[.03,.049,.028]],24),'petBlack');return{u,l,h}}
 function leg(s){let t=bone(T,pelvis,s*.105,.94,0),l=bone(T,t,0,-.43,0);o(t,'smooth','petBlack',0,-.26,0,.13,.35,.15);o(l,loft(T,[[-.50,.09,.13,.052],[-.48,.10,.145,.052],[-.435,.095,.135,.048],[-.37,.062,.047],[-.27,.039,.037]],28),'petBeak');for(let j=-1;j<=1;j++)o(l,'smooth','petBeak',j*.047,-.468,.137,.071,.054,.107,0,j*.10,0);return{t,l}}
 let a=arm(-1),b=arm(1),ll=leg(-1),rr=leg(1),prop=group(T,b.h);prop.visible=false;mergeRigid(T,root);
 return{root,torso,head,upperArmL:a.u,lowerArmL:a.l,handL:a.h,upperArmR:b.u,lowerArmR:b.l,handR:b.h,thighL:ll.t,shinL:ll.l,thighR:rr.t,shinR:rr.l,prop,setMouth:()=>{}};
}
export function makeActor(T,id='A'){id=String(id);if(id.includes('green-giant'))return makeGreenGiant(T,id);if(id.includes('madagascar-penguin'))return makeBirdCameo(T,id);let{m,g}=materials(T),hero=id==='A'||id==='B',spider=id.includes('spider-man'),superman=id==='guest-superman-visual',penguin=id==='villain-penguin',stream=id.includes('streamer-parody'),athletic=hero||spider||superman,bat=id==='A',robin=id==='B',joker=id.includes('joker'),two=id.includes('twoface')||id.includes('two-face'),goblin=id.includes('goblin'),enemy=/^(enemy|extra)/.test(id),worker=id.startsWith('worker'),travel=id.startsWith('traveler'),guard=id.startsWith('guard'),generic=!(hero||spider||superman||penguin||stream||joker||two||goblin),seed=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,1),num=Number(id.match(/\d+/)?.[0]||0);
let root=new T.Group();root.userData={id,adult:true,kind:hero?'hero':joker||two||goblin||spider||superman||penguin||stream?'cameo':enemy?'ensemble':'civilian',height:penguin?1.48:1.75};root.name='Original adult actor '+id;if(penguin)root.scale.setScalar(.87);if(generic){root.userData.appearanceVariant=seed%24;if(id.startsWith('passerby')||travel||guard)root.scale.set(1,.975+(seed%7)*.009,1);}
let fabric=bat?'batFabric':robin?'robinFabric':spider?'spiderBlue':superman?'superBlue':penguin?'formalCoat':stream?'streamHood':joker?'purple':goblin?'green':two?'navy':enemy?['olive','darkmetal','navy'][seed%3]:worker?['olive','navy','grey'][seed%3]:guard?['navy','olive','darkmetal'][seed%3]:['tan','blue','wine','grey','olive','navy'][seed%6],hard=hero?'batPlate':goblin?'goblinMask':fabric,chest=robin?'robinRed':hard,pants=athletic?fabric:penguin?'formalCoat':joker?'purple':goblin?'green':two?'navy':['grey','navy','olive','tan'][seed%4];
function o(p,type,k,x=0,y=0,z=0,w=1,h=w,d=w,rx=0,ry=0,rz=0){let q=new T.Mesh(g[type]||type,m[k]||k);q.position.set(x,y,z);q.scale.set(w,h,d);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;p.add(q);return q}
const pan=(p,pts,k,x,y,z,depth=.01)=>o(p,panel(T,pts,depth,.003),k,x,y,z);
let pelvis=bone(T,root),torso=bone(T,root,0,.94,0);
const bodyProfile=[[0,.145,.096],[.045,.17,.114],[.14,.18,.126],[.23,.20,.139],[.33,bat?.235:superman?.227:.216,.137],[.40,.212,.109],[.46,.064,.061]],armProfile=[[-.31,.060,.060],[-.22,.065,.066],[-.15,.078,.071],[-.08,.08,.076],[-.025,.078,.073],[.023,.069,.061]],foreProfile=[[-.296,.052,.050],[-.23,.054,.053],[-.15,.064,.065],[-.065,.067,.066],[0,.060,.060]],thighProfile=[[-.43,.068,.067],[-.32,.077,.082],[-.24,.089,.096],[-.15,.10,.105],[-.061,.103,.101],[.001,.101,.094]],shinProfile=[[-.43,.052,.05],[-.33,.054,.061],[-.23,.067,.078],[-.15,.075,.076],[-.04,.066,.064],[0,.068,.067]];
const fit=(p,pts,k,rings,x,y,offset=.003,th=.006)=>o(p,fittedPanel(T,p,pts,rings,x,y,offset,th),k);
if(generic)for(let q of bodyProfile){q[1]*=.93+(seed%7)*.023;q[2]*=.94+(seed%5)*.032;}if(superman)for(let q of bodyProfile){q[1]*=1.025;q[2]*=1.04;}if(penguin)for(let q of bodyProfile){q[1]*=1.16+.16*Math.exp(-(((q[0]-.12)/.12)**2));q[2]*=1.18+.36*Math.exp(-(((q[0]-.12)/.14)**2))}o(torso,loft(T,bodyProfile,40),fabric);o(torso,'smooth',pants,0,-.045,0,.33,.15,.23);
if(hero){for(let side of [-1,1]){let line=[];for(let j=0;j<=24;j++){let y=.066+j*.013,x=side*(.112+.049*j/24),z=frontProfile(bodyProfile,x,y)+.0023;line.push(new T.Vector3(x,y,z))}o(torso,new T.TubeGeometry(new T.CatmullRomCurve3(line),25,.00145,5,false),'batTrim');}for(let side of [-1,1]){let line=[];for(let j=0;j<=14;j++){let y=.438-j*.004,x=side*(.028+j*.012),z=frontProfile(bodyProfile,x,y)+.0025;line.push(new T.Vector3(x,y,z))}o(torso,new T.TubeGeometry(new T.CatmullRomCurve3(line),16,.0017,5,false),'darkmetal')}}
 if(hero||goblin){if(goblin)fit(torso,[[0,.427],[.124,.385],[.174,.325],[.121,.205],[0,.157],[-.121,.205],[-.174,.325],[-.124,.385]],'purple',bodyProfile,0,0,.007,.006);if(robin)fit(torso,[[0,.437],[.104,.40],[.182,.338],[.169,.245],[.127,.155],[.103,.045],[.078,.027],[-.078,.027],[-.103,.045],[-.127,.155],[-.169,.245],[-.182,.338],[-.104,.40]],'robinRed',bodyProfile,0,0,.001,.004);for(let s of [-1,1]){fit(torso,[[s*.012,.30],[s*.027,.337],[s*.070,.357],[s*.158,.351],[s*.188,.335],[s*.204,.302],[s*.191,.267],[s*.16,.244],[s*.072,.232],[s*.031,.255]],chest,bodyProfile,0,0,.001,.010);for(let j=0;j<3;j++)fit(torso,[[-.046,-.016],[.039,-.019],[.049,-.007],[.048,.013],[.032,.021],[-.032,.019],[-.046,.009]],hard,bodyProfile,s*(.049+j*.011),.075+j*.052,.001,.007)}if(bat){fit(torso,[[0,.018],[.038,.035],[.064,.018],[.106,.037],[.130,.014],[.178,.026],[.144,-.016],[.105,-.027],[.083,-.018],[.057,-.041],[.035,-.026],[0,-.05],[-.035,-.026],[-.057,-.041],[-.083,-.018],[-.105,-.027],[-.144,-.016],[-.178,.026],[-.130,.014],[-.106,.037],[-.064,.018],[-.038,.035]],'black',bodyProfile,0,.295,.015,.004)}else if(robin){fit(torso,Array.from({length:24},(_,i)=>[Math.cos(i*TAU/24)*.036,Math.sin(i*TAU/24)*.036]),'batAccent',bodyProfile,-.115,.319,.015,.005);fit(torso,Array.from({length:24},(_,i)=>[Math.cos(i*TAU/24)*.027,Math.sin(i*TAU/24)*.027]),'black',bodyProfile,-.115,.319,.022,.003);fit(torso,[[-.014,-.018],[-.006,-.018],[-.006,-.001],[.006,-.001],[.016,-.018],[.024,-.018],[.012,.003],[.021,.009],[.021,.019],[.011,.025],[-.014,.025]],'batAccent',bodyProfile,-.115,.319,.027,.002)}o(torso,'smooth','black',0,.026,0,.348,.055,.251);o(torso,'box','batAccent',0,.028,.126,.075,.041,.018);for(let s of [-1,1])for(let j=0;j<2;j++){let xx=s*(.084+j*.054),zz=frontProfile(bodyProfile,xx,.025)+.011;let q=o(torso,bevel(T,.041,.052,.025,.004),'batAccent',xx,.027,zz);q.rotation.y=s*(.15+j*.25)}}
else if(superman){
 fit(torso,[[-.092,.039],[-.053,.083],[.053,.083],[.096,.040],[0,-.066]],'superRed',bodyProfile,0,.285,.003,.008);
 fit(torso,[[-.073,.04],[-.047,.063],[.047,.063],[.074,.039],[0,-.046]],'superGold',bodyProfile,0,.285,.013,.003);
 fit(torso,[[.048,.042],[-.021,.049],[-.050,.032],[-.052,.005],[-.025,-.008],[.024,-.009],[.025,-.024],[-.030,-.029],[-.044,-.018],[-.052,-.030],[-.023,-.043],[.028,-.039],[.047,-.021],[.045,.004],[.021,.017],[-.022,.018],[-.028,.026],[.036,.025]],'superRed',bodyProfile,0,.287,.019,.003);
 o(torso,'smooth','superRed',0,.025,0,.353,.082,.254);o(torso,bevel(T,.082,.047,.021,.005),'superGold',0,.028,.132);for(let side of [-1,1]){fit(torso,[[side*.018,.424],[side*.091,.399],[side*.153,.345],[side*.118,.333],[side*.063,.383]],'superRed',bodyProfile,0,0,.006,.007);let line=[];for(let j=0;j<=16;j++){let y=.071+j*.014,x=side*(.097+j*.003),z=frontProfile(bodyProfile,x,y)+.0023;line.push(new T.Vector3(x,y,z))}o(torso,new T.TubeGeometry(new T.CatmullRomCurve3(line),20,.0015,4,false),'navy');}
 }
 else if(spider){fit(torso,[[0,.437],[.136,.393],[.199,.328],[.176,.252],[.083,.209],[.062,.056],[.012,.037],[-.062,.056],[-.083,.209],[-.176,.252],[-.199,.328],[-.136,.393]],'spiderRed',bodyProfile,0,0,.001,.004);fit(torso,[[-.015,.034],[-.006,.052],[.005,.051],[.014,.033],[.029,.026],[.041,.039],[.045,.033],[.033,.013],[.048,-.008],[.039,-.016],[.022,.001],[.014,-.01],[.018,-.036],[.008,-.041],[0,-.018],[-.008,-.041],[-.018,-.036],[-.014,-.01],[-.022,.001],[-.039,-.016],[-.048,-.008],[-.033,.013],[-.045,.033],[-.041,.039],[-.029,.026]],'spiderInk',bodyProfile,0,.30,.007,.002);for(let s of [-1,1])for(let i=0;i<3;i++){let points=[];for(let j=0;j<12;j++){let y=.21+j*.016,x=s*(.025+i*.022+j*.006);points.push(new T.Vector3(x,y,frontProfile(bodyProfile,x,y)+.0075))}o(torso,new T.TubeGeometry(new T.CatmullRomCurve3(points),14,.0018,4,false),'spiderInk')}
 let back=fit(torso,[[0,.393],[.052,.355],[.073,.272],[.058,.173],[0,.124],[-.058,.173],[-.073,.272],[-.052,.355]],'spiderRed',bodyProfile,0,0,.006,.003);back.rotation.y=PI;
 let icon=fit(torso,[[0,.065],[.011,.023],[.043,.044],[.049,.030],[.020,.009],[.055,-.017],[.047,-.031],[.016,-.015],[.021,-.050],[.011,-.059],[0,-.024],[-.011,-.059],[-.021,-.050],[-.016,-.015],[-.047,-.031],[-.055,-.017],[-.020,.009],[-.049,.030],[-.043,.044],[-.011,.023]],'spiderInk',bodyProfile,0,.252,.013,.002);icon.rotation.y=PI;}
else if(penguin||stream){
 if(penguin){fit(torso,[[-.084,.40],[.084,.40],[.09,.025],[-.09,.025]],'cream',bodyProfile,0,0,.004,.004);for(let s of [-1,1]){fit(torso,[[0,.44],[s*.13,.43],[s*.12,.34],[s*.075,.28],[s*.044,.16],[s*.023,.32]],'black',bodyProfile,0,0,.008,.005);fit(torso,[[s*.012,.35],[s*.058,.374],[s*.058,.315],[s*.012,.33]],'wine',bodyProfile,0,0,.018,.004);o(torso,'smooth','batAccent',0,.19,.176,.016,.018,.009)}}
 else {fit(torso,[[-.085,.17],[.085,.17],[.094,.10],[.055,.066],[-.055,.066],[-.094,.10]],'grey',bodyProfile,0,0,.004,.006);for(let s of [-1,1]){let pp=[new T.Vector3(s*.056,.417,.093),new T.Vector3(s*.043,.32,.142),new T.Vector3(s*.052,.273,.139)];o(torso,new T.TubeGeometry(new T.CatmullRomCurve3(pp),10,.003,5,false),'cream')}o(torso,'smooth','streamHood',0,.385,-.082,.229,.234,.12);let badge=graphicBadge(T,'ПАПИЧ','ПАРОДИЯ · LIVE');o(torso,new T.PlaneGeometry(.169,.071),badge,0,.255,.148);o(torso,new T.PlaneGeometry(.169,.071),badge,0,.254,-.149,1,1,1,0,PI);o(torso,'box','black',-.07,.165,.144,.082,.017,.024);o(torso,'box','greenLamp',-.071,.165,.157,.028,.012,.014)}
}
else{for(let s of [-1,1]){let c=two&&s>0?'cream':fabric;fit(torso,[[s*.024,.41],[s*.09,.36],[s*.046,.24],[s*.025,.3]],c,bodyProfile,0,0,.003,.004);
 // Body-profile matched pocket and separate flap: follows each civilian's
 // actual torso width instead of a rigid cube floating over the jacket.
 fit(torso,[[-.042,-.030],[.037,-.030],[.041,.025],[-.046,.026]],c,bodyProfile,s*.112,.129,.002,.006);
 fit(torso,[[-.047,.015],[.041,.015],[.045,.031],[-.050,.032]],c,bodyProfile,s*.112,.129,.008,.003);if(joker||two)pan(torso,[[s*.015,.037],[s*.16,.033],[s*.177,-.31],[s*.050,-.36],[s*.019,-.18]],c,0,0,-.125,.012);if(worker){fit(torso,[[s*.045,.382],[s*.158,.365],[s*.148,.095],[s*.064,.09]],seed%3===0?'yellow':seed%3===1?'rust':'cream',bodyProfile,0,0,.005,.006);fit(torso,[[s*.047,.198],[s*.151,.198],[s*.151,.176],[s*.047,.176]],'white',bodyProfile,0,0,.013,.003)}}if(joker){fit(torso,[[-.058,.389],[.061,.389],[.078,.14],[-.078,.14]],'green',bodyProfile,0,0,.008,.004);fit(torso,[[-.05,.389],[.05,.39],[.018,.33],[.016,.26],[-.012,.26],[-.019,.33]],'wine',bodyProfile,0,0,.014,.003);for(let s of [-1,1])fit(torso,[[s*.03,.435],[s*.11,.421],[s*.13,.343],[s*.065,.29],[s*.027,.33]],'purple',bodyProfile,0,0,.014,.007);}if(generic&&!worker){let cut=seed%4;if(enemy&&cut!==0){fit(torso,[[0,.401],[.136,.393],[.177,.30],[.155,.076],[-.155,.076],[-.177,.30],[-.136,.393]],cut===1?'darkmetal':'navy',bodyProfile,0,0,.004,.006);for(let s of [-1,1]){fit(torso,[[-.032,-.023],[.032,-.023],[.032,.023],[-.032,.023]],'black',bodyProfile,s*.090,.178,.014,.006);fit(torso,[[s*.063,.398],[s*.092,.405],[s*.115,.113],[s*.074,.107]],'batTrim',bodyProfile,0,0,.014,.004)}}else{for(let s of [-1,1]){fit(torso,[[s*.018,.42],[s*.098,.385],[s*.057,.291],[s*.024,.332]],cut===1?'cream':cut===2?'navy':'grey',bodyProfile,0,0,.005,.003);fit(torso,[[-.045,-.027],[.045,-.027],[.045,.027],[-.045,.027]],fabric,bodyProfile,s*.083,.138,.007,.004);}for(let j=0;j<4;j++)o(torso,'sphere',cut===1?'batAccent':'darkmetal',0,.102+j*.055,frontProfile(bodyProfile,0,.102+j*.055)+.012,.013,.014,.008);}}
 if(travel){o(torso,bevel(T,.28,.35,.15,.035),'olive',0,.235,-.151);for(let s of [-1,1])fit(torso,[[s*.081,.397],[s*.122,.386],[s*.119,.106],[s*.084,.090]],'darkmetal',bodyProfile,0,0,.009,.006);o(torso,bevel(T,.20,.13,.041,.016),'darkmetal',0,.19,-.236)}
 }
// Tailored seams follow the actual variable adult torso rather than adding
// contact geometry around joints. Distinct zip/hem finishes for street cast.
if(generic||joker||two){for(let side of [-1,1]){
  const points=[];for(let j=0;j<=18;j++){const y=.043+j*.018,x=side*(.129+.030*Math.sin(j/18*PI*.93)),z=frontProfile(bodyProfile,x,y)+.0035;points.push(new T.Vector3(x,y,z));}
  o(torso,new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.0014,5,false),worker?'cream':enemy?'black':fabric);
 }
 if(generic&&!worker&&!enemy){let h=[];for(let j=0;j<=16;j++){let y=.066+j*.019,x=0;h.push(new T.Vector3(x,y,frontProfile(bodyProfile,x,y)+.005));}o(torso,new T.TubeGeometry(new T.CatmullRomCurve3(h),16,.0016,5,false),'darkmetal');
  o(torso,bevel(T,.010,.022,.006,.0018),'satinTrim',0,.245,frontProfile(bodyProfile,0,.245)+.008);}
}
// The licensed head's bottom ring is offset slightly backward. Skin the collar
// to the actual head pivot so its upper edge remains inside the neck under
// pitch/yaw/roll rather than leaving a visible disconnected rigid seam.
let head=bone(T,torso,0,.49,0),face=spider?makeMaskedHead(T,head,o,m):detailedHead(T,head,id,o,m);
if(penguin){o(head,'round','black',0,.250,-.014,.235,.027,.221);o(head,loft(T,[[.25,.075,.076,-.014],[.27,.079,.078,-.014],[.357,.066,.070,-.014],[.372,.064,.068,-.014],[.373,.001,.001,-.014]],24),'formalCoat');o(head,'round','wine',0,.277,-.014,.158,.024,.16);o(head,'ring','chrome',.039,.154,.087,.049,.048,.024);o(head,'smooth','skinB',0,.128,.088,.034,.049,.056,.15);let ch=new T.CatmullRomCurve3([new T.Vector3(.06,.132,.093),new T.Vector3(.063,.06,.076),new T.Vector3(.027,.025,.060)]);o(head,new T.TubeGeometry(ch,12,.0016,5,false),'batAccent')}
if(stream){for(let s of [-1,1]){o(head,'smooth','black',s*.088,.157,-.003,.045,.080,.067,0,0,s*.14);o(head,'smooth','batTrim',s*.106,.157,-.003,.019,.065,.052,0,0,s*.14);o(head,'ring','greenLamp',s*.115,.157,-.003,.051,.056,.025,0,PI/2);const pts=[[-.026,-.012],[-.029,.012],[-.019,.020],[.021,.020],[.028,.012],[.026,-.012],[.018,-.018],[-.020,-.018]].map(([x,y])=>new T.Vector3(s*.033+x,.157+y,.089+Math.abs(x)*-.08));o(head,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),24,.0031,5,true),'black')}o(head,'box','black',0,.158,.092,.017,.006,.009);const pp=[];for(let i=0;i<=24;i++){let a=Math.PI*i/24;pp.push(new T.Vector3(Math.cos(a)*.098,.177+Math.sin(a)*.105,-.015))}o(head,new T.TubeGeometry(new T.CatmullRomCurve3(pp),28,.009,7,false),'black');o(head,new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.105,.142,.016),new T.Vector3(.083,.103,.071),new T.Vector3(.028,.099,.100)]),12,.004,5,false),'darkmetal');o(head,'smooth','black',.024,.099,.100,.028,.011,.014)}
const neckLink=tube(T,root,[torso,head],[[0,1.344,0,.129,.095,0,1,0],[0,1.371,-.005,.111,.087,0,.99,1],[0,1.397,-.014,.088,.074,0,.83,1],[0,1.420,-.022,.075,.062,0,.50,1],[0,1.435,-.029,.076,.056,1,.70,0],[0,1.452,-.031,.067,.051,1,.93,0],[0,1.466,-.031,.055,.043,1,1,0],[0,1.479,-.028,.046,.035,1,1,0]],m[hero?'cowl':spider?'spiderRed':fabric]);neckLink.name='Continuous skinned neck and flexible costume collar';if(hero)o(head,neckCuffGeo(T),'cowl');if(worker){let color=['yellow','cream','rust'][seed%3];o(head,'smooth',color,0,.245,-.009,.206,.091,.206);o(head,'smooth',color,0,.207,.04,.22,.022,.22);o(head,'box','darkmetal',0,.219,.103,.057,.020,.013)}if(guard){o(head,'smooth','navy',0,.245,-.008,.206,.085,.20);o(head,'smooth','darkmetal',0,.212,.074,.176,.024,.135);o(head,'box','batAccent',0,.235,.088,.038,.029,.016)}
 if(generic&&!worker&&!guard){let k=seed%8;if(k===0||k===1){const hm=k===0?'darkmetal':'olive';o(head,'smooth',hm,0,.237,-.009,.205,.090,.193);if(k===1)o(head,'smooth',hm,0,.208,.071,.172,.022,.124);else o(head,'round','batTrim',0,.213,-.014,.197,.025,.19)}
 else if(k===3||k===6){for(let s of [-1,1]){const e=new T.CatmullRomCurve3([[-.026,-.011],[-.025,.014],[.017,.017],[.026,.004],[.021,-.015],[-.022,-.015]].map(([x,y])=>new T.Vector3(s*.033+x,.157+y,.089)),true);o(head,new T.TubeGeometry(e,22,.0024,4,true),'black')}o(head,'box','black',0,.158,.092,.014,.004,.006)}}
function arm(s){let k=two&&s>0?'cream':fabric,u=bone(T,torso,s*.238,.422,0),l=bone(T,u,0,-.31,0),h=group(T,l,0,-.296,0);if(hero){
 o(u,shoulderCapGeo(T,s,true),'batTrim');o(u,shoulderCapGeo(T,s),robin?'robinRed':'batPlate');
 fit(u,[[-.055,-.115],[.039,-.118],[.055,-.085],[.056,.022],[.028,.054],[-.028,.058],[-.061,.024]],hard,armProfile,0,-.088,.002,.006);fit(l,[[-.045,-.104],[.035,-.106],[.051,-.071],[.056,.044],[.033,.088],[-.032,.091],[-.050,.058]],hard,foreProfile,0,-.128,.003,.008)}if(spider)o(l,loft(T,[[-.294,.052,.050],[-.22,.056,.056],[-.14,.067,.067],[-.095,.067,.068]],24),'spiderRed');o(l,'cyl',hero?'batPlate':spider?'spiderRed':k,0,-.272,0,.108,.043,.11);handMeshes(T,h,o,spider?'spiderRed':hero||enemy||goblin?'gloveLeather':generic&&seed%4===2?'skinDeep':seed%3===0?'skinA':'skinB',s,hero||enemy);if(penguin&&s>0){o(h,'round','black',0,-.205,.034,.032,.36,.032);o(h,'smooth','formalCoat',0,-.295,.034,.078,.40,.078);o(h,'ring','chrome',0,-.02,.04,.063,.071,.04,0,PI/2)}if(travel&&s>0)o(h,'box','wood',0,-.16,.06,.27,.25,.16);return{u,l,h}}
function leg(s){let t=bone(T,pelvis,s*.103,.94,0),l=bone(T,t,0,-.43,0);if(hero){fit(t,[[-.052,-.110],[.038,-.112],[.055,-.083],[.064,.063],[.027,.118],[-.035,.103],[-.061,.071]],hard,thighProfile,0,-.187,.002,.006);fit(t,[[-.048,-.026],[.047,-.026],[.055,.019],[.032,.051],[-.032,.051],[-.055,.018]],hard,thighProfile,0,-.378,.001,.007);fit(l,[[-.039,-.118],[.033,-.121],[.047,-.091],[.053,.066],[.024,.11],[-.039,.103],[-.048,.067]],hard,shinProfile,0,-.172,.002,.007)}o(l,loft(T,[[-.497,.067,.132,.066],[-.472,.071,.146,.069],[-.43,.070,.140,.062],[-.395,.065,.108,.038],[-.35,.055,.062,.006],[-.30,.052,.050,0]],32),superman?'superRed':spider?'spiderRed':'bootLeather');o(l,shoeSoleGeo(T),'rubber',0,-.483,.066);
 if(!spider&&!superman){const fp=[[-.472,.071,.146,.069],[-.43,.070,.140,.062],[-.395,.065,.108,.038],[-.35,.055,.062,.006],[-.30,.052,.050,0]];for(let j=0;j<4;j++){let y=-.405+j*.020;fit(l,[[-.031,-.003],[.031,-.003],[.031,.003],[-.031,.003]],hero?'batTrim':'darkmetal',fp,0,y,.003,.001);}let pts=[];for(let j=0;j<=16;j++){let a=PI*j/16,x=.058*Math.cos(a),y=-.457+.007*Math.sin(a),z=frontProfile(fp,x,y)+.006;pts.push(new T.Vector3(x,y,z))}o(l,new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.002,5,false),'darkmetal');}
 return{t,l}}
let a=arm(-1),b=arm(1),ll=leg(-1),rr=leg(1),prop=group(T,b.h,0,-.06,.025);prop.visible=false;if(enemy){o(prop,'box','darkmetal',0,.014,.12,.055,.048,.235);o(prop,'box','red',0,.015,.24,.046,.047,.017)}
for(let[s,A,L]of[[-1,a,ll],[1,b,rr]]){const ar=[[-.607,.05,.047,2,1],[-.54,.052,.05,2,1],[-.46,.064,.065,2,1],[-.375,.067,.066,2,1],[-.337,.061,.061,2,.76,1],[-.31,.06,.06,2,.5,1],[-.28,.062,.062,2,.27,1],[-.22,.065,.066,1,1],[-.15,.078,.071,1,1],[-.08,.08,.076,1,1],[-.025,.078,.073,1,.79,0],[.023,.069,.061,1,.49,0],[.055,.039,.037,1,.14,0],[.065,.001,.001,0,1]].map(q=>[s*(.238-Math.max(0,q[0])*.68),1.362+q[0],0,q[1]*(generic?.95+(seed%6)*.021:1),q[2]*(generic?.95+(seed%4)*.03:1),q[3],q[4],q[5]||0]);tube(T,root,[torso,A.u,A.l],ar,m[two&&s>0?'cream':fabric]);const lr=[[-.844,.052,.05,2,1],[-.76,.054,.061,2,1],[-.66,.067,.078,2,1],[-.58,.075,.076,2,1],[-.47,.066,.064,2,.78,1],[-.43,.068,.067,2,.5,1],[-.395,.072,.073,2,.22,1],[-.32,.077,.082,1,1],[-.24,.089,.096,1,1],[-.15,.10,.105,1,1],[-.061,.103,.101,1,.79,0],[.001,.101,.094,1,.53,0],[.054,.078,.073,1,.22,0],[.076,.001,.001,0,1]].map(q=>[s*.103,.94+q[0],0,q[1]*(generic?.94+(seed%5)*.027:1),q[2]*(generic?.95+(seed%4)*.03:1),q[3],q[4],q[5]||0]);const limb=tube(T,root,[pelvis,L.t,L.l],lr,m[pants]);if(spider||superman)groupSkinMaterial(limb,superman?[m.superBlue,m.superRed]:[m.spiderBlue,m.spiderRed],(x,y,z)=>y<(superman?.36:.285)?1:0);}
let capeRig=hero||superman?cape(T,torso,m,bat,superman):{};mergeRigid(T,root);return{root,torso,head,neckLink,upperArmL:a.u,lowerArmL:a.l,handL:a.h,upperArmR:b.u,lowerArmR:b.l,handR:b.h,thighL:ll.t,shinL:ll.l,thighR:rr.t,shinR:rr.l,prop,...capeRig,...face}}
const giantSkinCache=new WeakMap();
function giantSkinFinish(T,base){
 let cached=giantSkinCache.get(base);if(cached)return cached;
 // Fine pores and soft olive mottling instead of a regular woven grid.
 const size=128,rgba=new Uint8Array(size*size*4),noise=rng(6138);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x*TAU/size,v=y*TAU/size,i=4*(y*size+x);
  const tone=2.2*Math.sin(u+2*v)+1.4*Math.cos(3*u-v)+.9*Math.sin(5*v-2*u)+(noise()-.5)*5;
  rgba[i]=91+tone;rgba[i+1]=119+tone*.83;rgba[i+2]=73+tone*.8;rgba[i+3]=255;
 }
 const tex=new T.DataTexture(rgba,size,size);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;tex.userData.sharedCache=true;
 const mat=base.clone();mat.map=tex;mat.color.setHex(0xffffff);mat.roughness=.74;mat.metalness=0;mat.userData.sharedCache=true;
 giantSkinCache.set(base,mat);return mat;
}
function makeGreenGiant(T,id){
  const{m:palette,g}=materials(T),m={...palette,giantSkin:giantSkinFinish(T,palette.giantSkin)},root=new T.Group();root.name='Original fictional adult green giant';root.scale.setScalar(1.51);root.userData={id,adult:true,kind:'cameo',height:2.63};
  function o(p,type,k,x=0,y=0,z=0,w=1,h=w,d=w,rx=0,ry=0,rz=0){let a=new T.Mesh(g[type]||type,m[k]||k);a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);a.castShadow=a.receiveShadow=true;p.add(a);return a}
  const pelvis=bone(T,root),torso=bone(T,root,0,.94,0);
  // Preserve the eight authored cross-sections, sampling between them
  // so the chest/abdomen relief has vertices at its actual crests.
  const profile=[[0,.20,.14],[.05,.231,.16],[.14,.246,.18],[.24,.278,.187],[.34,.322,.180],[.41,.295,.154],[.47,.155,.105],[.50,.086,.077]];
  const sections=[profile[0]];
  for(let i=1;i<profile.length;i++){let a=profile[i-1],b=profile[i],steps=Math.ceil((b[0]-a[0])/.020);for(let n=1;n<=steps;n++)sections.push(a.map((v,k)=>v+(b[k]-v)*n/steps))}
  let giantTorso=loft(T,sections,48);
  const pp=giantTorso.attributes.position;for(let i=0;i<pp.count;i++){let x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),front=clamp(z/.14,0,1),ax=Math.abs(x),pec=.065*Math.exp(-(((y-.332)/.060)**2)-(((ax-.135)/.103)**2)),abs=.024*Math.exp(-(((ax-.064)/.055)**2))*(Math.exp(-(((y-.10)/.036)**2))+Math.exp(-(((y-.16)/.031)**2))+Math.exp(-(((y-.221)/.030)**2))),sternum=.011*Math.exp(-((x/.028)**2))*Math.exp(-(((y-.245)/.14)**2)),serr=.008*Math.sin((y-.06)*46)*Math.exp(-(((ax-.145)/.038)**2))*Math.exp(-(((y-.215)/.10)**2));pp.setZ(i,z+front*(pec+abs+serr-sternum))}giantTorso.computeVertexNormals();smoothRingSeam(giantTorso,48);o(torso,giantTorso,'giantSkin');
  // A shaped waistband extends between the legs without the floating
  // sphere previously visible below the abdomen in a low-angle shot.
  o(torso,loft(T,[[-.148,.090,.079],[-.112,.156,.121],[-.072,.207,.147],[-.032,.237,.163],[.006,.225,.154],[.019,.211,.144]],40),'giantPants');
  o(torso,loft(T,[[-.015,.232,.158],[-.011,.233,.159],[.004,.230,.158],[.012,.219,.151]],40),'giantPants');
  const head=bone(T,torso,0,.52,0),face=detailedHead(T,head,id,o,m);
  const neckLink=tube(T,root,[torso,head],[[0,1.355,0,.151,.113,0,1,1],[0,1.40,-.008,.124,.091,0,.95,1],[0,1.435,-.015,.101,.082,0,.76,1],[0,1.46,-.022,.088,.069,1,.65,0],[0,1.48,-.027,.09,.061,1,.88,0],[0,1.501,-.028,.069,.055,1,1,0]],m.giantSkin);
  function arm(s){let u=bone(T,torso,s*.307,.442,0),l=bone(T,u,0,-.31,0),h=group(T,l,0,-.296,0);
    const ar=[[-.606,.061,.049,2,1],[-.52,.066,.059,2,1],[-.455,.087,.084,2,1],[-.375,.097,.094,2,1],[-.337,.081,.079,2,.75,1],[-.31,.076,.078,2,.52,1],[-.28,.085,.085,2,.25,1],[-.23,.097,.102,1,1],[-.16,.118,.117,1,1],[-.085,.13,.13,1,1],[-.025,.138,.132,1,.74,0],[.045,.131,.115,1,.48,0],[.085,.107,.088,1,.14,0],[.105,.015,.017,0,1]].map(q=>[s*(.307-Math.max(0,q[0])*.91),1.382+q[0],0,q[1],q[2],q[3],q[4],q[5]||0]);// The original upper deltoid ended as a spike separated from the
    // neck. Continue its existing skinned surface medially into the trap.
    ar.splice(-3,3,...[
      [.045,.230,.170,.111,.52],[.067,.214,.159,.103,.38],
      [.085,.180,.138,.093,.22],[.097,.142,.112,.081,.11],
      [.105,.099,.063,.065,.04],[.106,.075,.009,.012,0]
    ].map(([y,xc,rx,rz,w])=>[s*xc,1.382+y,-.010,rx,rz,1,w,0]));
    let muscle=tube(T,root,[torso,u,l],ar,m.giantSkin),mp=muscle.geometry.attributes.position;
    const weights=muscle.geometry.attributes.skinWeight;
    for(let i=0;i<mp.count;i++){if(mp.getY(i)<1.422)continue;const reach=clamp((Math.abs(mp.getX(i))-.086)/.239,0,1),w=weights.getX(i)*reach;weights.setXY(i,w,1-w)}
    weights.needsUpdate=true;for(let i=0;i<mp.count;i++){let x=mp.getX(i),y=mp.getY(i),z=mp.getZ(i),bulge=.022*Math.exp(-(((y-1.21)/.080)**2))*clamp(z/.10,0,1)+.012*Math.exp(-(((y-1.00)/.085)**2))*clamp(z/.08,0,1),triceps=.014*Math.exp(-(((y-1.21)/.09)**2))*clamp(-z/.10,0,1);mp.setZ(i,z+bulge-triceps)}muscle.geometry.computeVertexNormals();smoothRingSeam(muscle.geometry,24);
    o(h,'smooth','giantSkin',0,-.044,.004,.133,.15,.090);
    // Folded, asymmetric digits read as a hand in silhouette; thumb stays
    // inside the existing palm breadth. The hand/prop contact stays fixed.
    for(let j=0;j<4;j++){let x=s*(-.042+j*.028),length=[.057,.064,.061,.048][j];
     o(h,'smooth','giantSkin',x,-.089,.018,.034,length,.040,-.18,0,(j-1.5)*s*.035);
     o(h,'smooth','giantSkin',x,-.091-length*.30,.030,.032,.031,.034,-.41);
    }
    o(h,'smooth','giantSkin',-s*.046,-.057,.030,.038,.071,.044,-.28,0,-s*.55);
    o(h,'smooth','giantSkin',-s*.047,-.077,.046,.032,.042,.034,-.40,0,s*.60);
    return{u,l,h}}
  function leg(s){let t=bone(T,pelvis,s*.134,.94,0),l=bone(T,t,0,-.43,0);
    const lr=[[-.800,.076,.068,2,1],[-.705,.091,.092,2,1],[-.61,.100,.096,2,1],[-.48,.091,.091,2,.78,1],[-.43,.085,.091,2,.5,1],[-.395,.096,.095,2,.22,1],[-.32,.104,.107,1,1],[-.24,.121,.126,1,1],[-.15,.133,.131,1,1],[-.061,.137,.128,1,.79,0],[.001,.119,.110,1,.53,0],[.054,.086,.078,1,.22,0],[.078,.002,.002,0,1]].map(q=>[s*.134,.94+q[0],0,q[1],q[2],q[3],q[4],q[5]||0]);// Put a real edge loop at the torn hem. Selecting whole coarse
    // triangles by their centroid used to make long green spikes.
    const bottom=lr.find(q=>q[1]>.32),top=lr.find(q=>q[1]>.45),hem=.433;
    for(const y of [.394,hem,.453]){const k=(y-bottom[1])/(top[1]-bottom[1]);
      lr.push([s*.134,y,0,bottom[3]+k*(top[3]-bottom[3]),bottom[4]+k*(top[4]-bottom[4]),2,bottom[6]+k*(top[6]-bottom[6]),1])}
    lr.sort((a,b)=>a[1]-b[1]);
    const limb=tube(T,root,[pelvis,t,l],lr,m.giantPants);
    groupSkinMaterial(limb,[m.giantPants,m.giantSkin],(_x,y)=>y<hem?1:0);
    const geo=limb.geometry,verts=geo.attributes.position;
    for(let i=0;i<verts.count;i++)if(Math.abs(verts.getY(i)-hem)<1e-5){
      const a=Math.atan2(verts.getZ(i),verts.getX(i)-s*.134);
      verts.setY(i,hem+.018*Math.sin(7*a+s)+.004*Math.sin(3*a-s));
    }
    geo.computeVertexNormals();smoothRingSeam(geo,24);o(l,loft(T,[[-.504,.078,.133,.067],[-.493,.082,.146,.069],[-.469,.092,.159,.072],[-.42,.09,.143,.065],[-.35,.078,.073,.003]],32),'giantSkin');for(let j=0;j<5;j++)o(l,'smooth','giantSkin',-.056+j*.028,-.471,.185-.006*j,.033,.055,.064);return{t,l}}
  const a=arm(-1),b=arm(1),ll=leg(-1),rr=leg(1),prop=group(T,b.h,0,-.06,.025);prop.visible=false;mergeRigid(T,root);
  return{root,torso,head,upperArmL:a.u,lowerArmL:a.l,handL:a.h,upperArmR:b.u,lowerArmR:b.l,handR:b.h,thighL:ll.t,shinL:ll.l,thighR:rr.t,shinR:rr.l,prop,...face};
}
function terminalSetProps(b){
  const T=b.T,props=b.root.userData.storyProps;
  // Closed old service roller shutter at the peripheral cargo entrance.
  const shutterX=-8.88,shutterZ=-4.0;
  b.box('brick',shutterX,1.98,shutterZ,.45,3.96,3.6);
  b.box('darkmetal',shutterX+.26,1.66,shutterZ,.14,3.25,2.95);
  for(let i=0;i<15;i++)b.box('steel',shutterX+.35,.22+i*.2,shutterZ,.07,.07,2.83);
  b.box('yellow',shutterX+.35,3.34,shutterZ,.11,.14,3.02);
  b.sign('ВЫХОД ЗАКРЫТ',shutterX+.38,3.7,shutterZ,2.65,.43,PI/2,'#483b37','#ead4b0');
  b.box('redLamp',shutterX+.43,3.60,shutterZ-1.72,.21,.17,.19);
  b.lamp(shutterX+.58,3.60,shutterZ-1.72,0xed5536,44,9);
  for(let z of [-8,-1,12,17]){pallet(b,8.05,z);crate(b,8.05,z,.15,.86,.72,.81,'cardboard')}
  // Ticket machine, independently animated by the authored beat.
  const ticket=group(T,b.root,-2.7,0,4.5);ticket.name='Old fictional ticket machine';ticket.visible=false;
  b.loose(bevel(T,.78,1.62,.65,.045),'darkmetal',ticket,0,.81,0);
  b.loose('box','navy',ticket,-.405,1.09,0,.05,.92,.58);
  b.loose('box','window',ticket,-.437,1.30,0,.025,.32,.40);
  b.loose('box','black',ticket,-.447,.88,0,.025,.115,.25);
  b.loose('box','steel',ticket,-.446,1.03,-.19,.015,.11,.075);
  const blinkLight=b.loose('box','amberLamp',ticket,-.45,1.60,0,.028,.075,.22);
  props.ticketMachine={root:ticket,anchor:[-3.12,1.18,4.5],button:[-3.15,1.03,4.31],blinkLight};
  b.anim.push(t=>{if(ticket.visible)blinkLight.visible=Math.sin(t*7.0)>.12;});
  // Empty wheeled luggage trolley, removable by scene choreography.
  const trolley=group(T,b.root,-4.9,0,8.5);trolley.name='Empty terminal luggage trolley';trolley.visible=false;
  b.loose('box','steel',trolley,0,.20,0,.88,.12,1.04);
  b.loose('box','darkmetal',trolley,0,.27,0,.81,.055,.94);
  for(let i=0;i<5;i++)b.loose('box','steel',trolley,-.35+i*.175,.31,0,.07,.025,.90);
  for(let s of [-1,1]){
    b.loose('cyl','steel',trolley,s*.37,.67,-.45,.055,.78,.055);
    b.loose('box','steel',trolley,s*.40,.48,-.03,.055,.05,.93);
    for(let z of [-.40,.40])wheel(b,trolley,s*.38,.10,z,.20,.06,s);
  }
  b.loose('round','rubber',trolley,0,1.06,-.45,.055,.72,.055,0,0,PI/2);
  props.trolley={root:trolley,start:[-4.9,0,8.5],end:[-6.8,0,9.0],grip:[0,1.06,-.45]};
  // Overturned metal bench blocks the adult worker. Its prop is a real rig
  // with independent root, not static geometry teleported under performers.
  const bench=group(T,b.root,-5.0,0,7.2);bench.name='Overturned terminal bench';bench.visible=false;
  const frame=group(T,bench,0,.52,0);frame.rotation.z=PI*.44;
  for(let i=0;i<4;i++)b.loose('box','steel',frame,-.18+i*.12,.02,0,.095,.105,1.62);
  for(let z of [-.70,.70])b.loose('box','darkmetal',frame,0,-.25,z,.53,.52,.11);
  for(let i=0;i<3;i++)b.loose('box','steel',frame,-.24,.15+i*.13,0,.08,.105,1.63);
  props.bench={root:bench,start:[-5.0,0,7.2],end:[-3.8,0,7.2],grip:[0,.60,0]};
  props.workerAnchor=[-4.9,0,6.05];
  props.quietLamp=[-5.8,2.7,10.8];
  b.lamp(-5.8,2.7,10.8,0xecc38b,36,9);
}
