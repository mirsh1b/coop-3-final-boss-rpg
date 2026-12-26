#!/usr/bin/env python3
"""Recovery-safe Windows x64 portable archive builder. Checkpoint vs strict final are distinct."""
from pathlib import Path,PurePosixPath
import argparse,base64,hashlib,io,json,os,re,signal,socket,struct,subprocess,sys,tempfile,time,zipfile
from urllib.request import build_opener,ProxyHandler,Request
from urllib.error import HTTPError
ROOT=Path(__file__).resolve().parents[1];RUNTIME=ROOT/'qa/python-3.13.11-embed-amd64.zip';SHA='1ec066fb61ba5e8c73e29e048cd07c26850f74585e3a116005135b31b8004890'
TOP=('START.bat','JOIN.bat','README_RU.txt','server.py','join.py');CORE={'web/story.json','web/index.html','web/client.js','web/renderer.js','web/world.js','web/action.js','web/style.css','web/vendor/LICENSE','web/vendor/three.module.min.js'}
EXT={'.html','.css','.js','.mjs','.json','.png','.jpg','.jpeg','.webp','.svg','.ogg','.wav','.mp3','.mp4','.webm','.woff','.woff2','.txt','.glb','.gltf','.bin','.obj','.mtl','.fbx','.tga','.bmp','.hdr','.ktx2'}
def check(x,m):
 if not x:raise RuntimeError(m)
def digest(x):return hashlib.sha256(x).hexdigest()
def safe(name):
 reserved={'CON','PRN','AUX','NUL','CLOCK$'}|{f'COM{i}' for i in range(1,10)}|{f'LPT{i}' for i in range(1,10)}
 return not PurePosixPath(name).is_absolute() and chr(92) not in name and all(x not in ('','.','..') and not x.endswith(('.', ' ')) and not any(c in x for c in '<>:'+chr(34)+'|?*') and x.split('.')[0].upper() not in reserved for x in PurePosixPath(name).parts)
def pe(data):return data[:2]==b'MZ' and data[struct.unpack_from('<I',data,0x3c)[0]:struct.unpack_from('<I',data,0x3c)[0]+6]==b'PE\x00\x00\x64\x86'

def collect(checkpoint=False, expected_duration=990, expected_cameos=8, expected_lines=116, expected_story_sha=None):
 files={n:(ROOT/n).read_bytes() for n in TOP}
 for p in sorted((ROOT/'web').rglob('*')):
  if not p.is_file():continue
  rel=p.relative_to(ROOT).as_posix();check(not p.is_symlink() and safe(rel),'unsafe web path '+rel);check(not any(x.startswith('.') or x.lower() in ('qa','__pycache__','test','tests') for x in p.relative_to(ROOT).parts),'unexpected QA web file '+rel);check(p.suffix.lower() in EXT or p.name.upper().startswith(('LICENSE','NOTICE','COPYING')),'unknown asset '+rel);files[rel]=p.read_bytes()
 if checkpoint:
  check('web/story.json' in files,'checkpoint story not ready')
 else:
  check(CORE|{'web/audio.js','web/audio/voice-manifest.json','web/audio/ATTRIBUTION.txt','web/assets/ATTRIBUTION.txt'}<=files.keys(),'missing release files: '+str(sorted((CORE|{'web/audio.js','web/audio/voice-manifest.json','web/audio/ATTRIBUTION.txt','web/assets/ATTRIBUTION.txt'})-files.keys())))
 runtime=RUNTIME.read_bytes();check(digest(runtime)==SHA,'runtime SHA mismatch');bundle=json.loads(RUNTIME.with_suffix('.zip.sigstore').read_text());check(base64.b64decode(bundle['messageSignature']['messageDigest']['digest']).hex()==SHA,'official Sigstore digest mismatch')
 with zipfile.ZipFile(io.BytesIO(runtime)) as z:
  check(z.testzip() is None,'runtime CRC');
  for n in z.namelist():
   if not n.endswith('/'):
    check(safe(n),'unsafe runtime path');files['runtime/'+n]=z.read(n)
 check(pe(files['runtime/python.exe']) and pe(files['runtime/python313.dll']),'not x64 PE');check('runtime/LICENSE.txt' in files,'runtime license missing')
 with zipfile.ZipFile(io.BytesIO(files['runtime/python313.zip'])) as z:
  check(z.testzip() is None,'stdlib CRC');check(all(n in z.namelist() for n in ('http/server.pyc','socketserver.pyc','secrets.pyc','webbrowser.pyc','json/__init__.pyc','argparse.pyc','threading.pyc','subprocess.pyc','urllib/request.pyc')),'stdlib module missing')
 story=json.loads(files['web/story.json']);roles={r['id']:r for r in story['roles']};duration=story['duration'];check(duration in ((720,780,900,990) if checkpoint else (expected_duration,)) and len(story['scenes'])==6,'wrong final duration/scenes');story_sha=digest(files['web/story.json']);
 if expected_story_sha:check(story_sha==expected_story_sha,'story differs from frozen authorized SHA')
 check(roles['A']['name']=='Бэтмен' and roles['B']['name']=='Робин','wrong roles');check('25+' in roles['B'].get('description','') or 'взросл' in roles['B'].get('description','').lower(),'adult Robin metadata missing');choices=sorted([c for sc in story['scenes'] for c in sc['choices']],key=lambda c:c['at']);check(len(choices)==12 and [x['owner'] for x in choices]==list('AB'*6),'wrong choices');beats=[b for sc in story['scenes'] for b in sc['beats']];split={}
 for b in beats:split[b['category']]=split.get(b['category'],0)+b['end']-b['at']
 desired={'action':765,'humor':135,'serious':90} if duration==990 else {'action':duration*.75,'humor':duration*.15,'serious':duration*.10};check(split==desired,'timing split mismatch '+str(split));cameos=[b['cameo'] for b in beats if b.get('cameo')];check(len(cameos) in ((3,4,8) if checkpoint else (expected_cameos,)),f'{expected_cameos} final cameo cues required');dialogue_rows=[d for sc in story['scenes'] for d in sc['dialogue']];dialogue={d['id']:d for d in dialogue_rows};check(len(dialogue)==len(dialogue_rows),'duplicate dialogue ids');
 if not checkpoint:
  check(len(dialogue)==expected_lines,f'final {expected_lines}-line story expected')
  if expected_duration==990:check(len(beats)==83 and story.get('storyVersion')=='2.6' and len(story['endings'])==7,'v2.6 final story counts')
 errors=[];lines={}
 if 'web/audio/voice-manifest.json' in files:lines=json.loads(files['web/audio/voice-manifest.json']).get('lines',{})
 for id,d in dialogue.items():
  x=lines.get(id)
  if not x:errors.append('missing '+id);continue
  if x.get('speaker')!=d['speaker'] or x.get('at')!=d['at'] or x.get('slot')!=d['duration'] or x.get('textSha256')!=digest(d['text'].encode()):errors.append('stale '+id)
  if 'web/audio/'+str(x.get('file','')) not in files:errors.append('asset '+id)
  if not 0<x.get('duration',0)<=d['duration']+.08:errors.append('duration '+id)
 for id in lines.keys()-dialogue.keys():errors.append('ghost '+id)
 ogg=[n for n in files if n.startswith('web/audio/') and n.lower().endswith('.ogg')];
 if not checkpoint:
  check(not errors,'Voice integrity failures: '+', '.join(errors[:20]));check(all(files[n].startswith(b'OggS') for n in ogg),'invalid Ogg header');check(len({x.get('file') for x in lines.values()})==len(lines),'voice clips share unexpected file');
  if expected_duration==990:check(len(ogg)==193,'v2.6 requires exactly 193 validated Ogg assets')
  elif expected_duration>=900:check(len(ogg)>=184,'long-form audio asset coverage incomplete');
  check(not re.search(r'(?i)\b(?:src|href)\s*=\s*["\']https?://',files['web/index.html'].decode()),'external HTML dependency')
 if checkpoint:files['QA_CHECKPOINT_NOT_RELEASE.txt']=b'Internal recovery checkpoint, not a final user release. Some lanes/assets may be incomplete.\n'
 check(len({n.casefold() for n in files})==len(files),'Windows case-insensitive path collision');check(all(safe(n) for n in files),'invalid Windows archive path')
 files['MANIFEST.sha256']=''.join(f'{digest(data)}  {name}\n' for name,data in sorted(files.items())).encode()
 return files,{'story_version':str(story.get('storyVersion','recovery')),'story_sha256':story_sha,'duration_seconds':duration,'roles':[roles['A']['name'],roles['B']['name']],'timed_choices':len(choices),'scenes':len(story['scenes']),'authored_beats':len(beats),'category_seconds':split,'cameo_cues':len(cameos),'dialogue_lines':len(dialogue),'voice_entries':len(lines),'ogg_assets':len(ogg),'voice_errors':errors}

def write_zip(path,files):
 path.parent.mkdir(parents=True,exist_ok=True);tmp=path.with_suffix('.zip.tmp')
 with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
  for name,data in sorted(files.items()):
   zi=zipfile.ZipInfo(name,(2026,12,26,0,0,0));zi.compress_type=zipfile.ZIP_STORED if Path(name).suffix.lower() in ('.ogg','.mp3','.mp4','.png','.jpg','.jpeg','.webp','.zip','.webm') else zipfile.ZIP_DEFLATED;zi.external_attr=0o100644<<16;z.writestr(zi,data)
 with zipfile.ZipFile(tmp) as z:
  check(z.testzip() is None and set(z.namelist())==set(files),'archive CRC/entries mismatch');check(all(digest(z.read(n))==digest(d) for n,d in files.items()),'archive file SHA mismatch');check(not any(n.startswith(('qa/','TEAM_')) for n in z.namelist()),'private files in release')
 os.replace(tmp,path)

def extracted_smoke(path):
 with tempfile.TemporaryDirectory(prefix='gotham-two-local-') as name:
  hr,gr=Path(name)/'host',Path(name)/'guest'
  with zipfile.ZipFile(path) as z:z.extractall(hr);z.extractall(gr)
  result=subprocess.run([sys.executable,'-B',str(hr/'server.py'),'--check'],cwd=hr,capture_output=True,text=True,timeout=20);check(result.returncode==0,'extract check '+result.stderr+result.stdout)
  def freeport():
   s=socket.socket();s.bind(('127.0.0.1',0));p=s.getsockname()[1];s.close();return p
  hp,gp=freeport(),freeport()
  while hp==gp:gp=freeport()
  host=subprocess.Popen([sys.executable,'-B','server.py','--port',str(hp)],cwd=hr,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE);guest=None;glog=tempfile.TemporaryFile();base={'A':f'http://127.0.0.1:{hp}','B':f'http://127.0.0.1:{gp}'};clients={r:build_opener(ProxyHandler({})) for r in 'AB'};qa={}
  def req(role,route,payload=None,expect=200,raw=False):
   r=Request(base[role]+route,data=json.dumps(payload).encode() if payload is not None else None,headers={'Content-Type':'application/json'} if payload is not None else {})
   try:res=clients[role].open(r,timeout=3)
   except HTTPError as e:res=e
   with res:check(res.status==expect,f'{role} {route}: status {res.status}, expected {expect}');d=res.read();return d if raw else json.loads(d)
  def wait(role):
   for _ in range(120):
    try:return req(role,'/api/health')
    except OSError:time.sleep(.1)
   raise RuntimeError('host/guest startup timeout '+role)
  try:
   a=wait('A');guest=subprocess.Popen([sys.executable,'-B','join.py','--host',f'127.0.0.1:{hp}','--port',str(gp),'--no-open'],cwd=gr,stdout=glog,stderr=subprocess.STDOUT);b=wait('B');check(a['buildId']==b['buildId'] and req('A','/build.json')==req('B','/build.json'),'local build mismatch')
   total=0
   for rel in ('index.html','renderer.js','vendor/three.module.min.js'):
    x=req('B','/'+rel,raw=True);check(x==(gr/'web'/rel).read_bytes(),'guest local asset mismatch '+rel);total+=len(x)
   media=next((x for x in (gr/'web/audio').rglob('*.ogg')),None)
   if media:
    rel=media.relative_to(gr/'web').as_posix();x=req('B','/'+rel,raw=True);check(x==media.read_bytes(),'guest local audio mismatch');total+=len(x)
   pub=req('A','/api/story');check(pub==req('B','/api/story') and pub['duration']==a['duration'],'local guest story/duration differs');req('B','/story.json',expect=404);req('B','/api/unknown',expect=404)
   ta=req('A','/api/join',{'role':'A'})['token'];tb=req('B','/api/join',{'role':'B'})['token'];check(ta!=tb,'token collision');req('A','/api/ready',{'token':ta});rb=req('B','/api/ready',{'token':tb})['state'];ra=req('A','/api/state?token='+ta);check(ra['startAt']==rb['startAt'] and ra['phase']=='running','countdown mismatch');qa={'two_independent_local_extractions':True,'extracted_cli_check':result.stdout.strip(),'guest_local_asset_bytes_verified':total,'build_id':a['buildId'],'windows_exe_executed':False}
  finally:
   try:
    if guest and guest.poll() is None:
     guest.send_signal(signal.SIGINT)
     try:guest.wait(6)
     except subprocess.TimeoutExpired:guest.kill();guest.wait()
    if qa:
     glog.seek(0);text=glog.read().decode(errors='replace');marker='Сетевой итог JSON: ';check(marker in text,'guest network stats missing '+text[:300]);stats=json.loads(text.split(marker,1)[1].splitlines()[0]);check(stats['asset_proxy_bytes']==0 and stats['upstream_requests']>0 and set(stats['upstream_paths'])<={'/api/health','/api/join','/api/ready','/api/state','/api/choice','/api/leave'},'guest non-JSON upstream');qa.update(guest_json_only_network=True,guest_proxy_json_requests=stats['upstream_requests'],guest_proxy_json_bytes=stats['upstream_json_bytes'],guest_proxy_asset_bytes=0)
   finally:
    glog.close();host.terminate()
    try:host.wait(3)
    except subprocess.TimeoutExpired:host.kill();host.wait()
  return qa

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--output',type=Path,required=True);ap.add_argument('--checkpoint',action='store_true');ap.add_argument('--duration',type=int,default=990);ap.add_argument('--cameos',type=int,default=8);ap.add_argument('--lines',type=int,default=116);ap.add_argument('--story-sha');args=ap.parse_args();files,meta=collect(args.checkpoint,args.duration,args.cameos,args.lines,args.story_sha);write_zip(args.output,files);qa={} if args.checkpoint else extracted_smoke(args.output);print(json.dumps({'file':str(args.output),'bytes':args.output.stat().st_size,'sha256':digest(args.output.read_bytes()),'entries':len(files),'checkpoint_not_release':args.checkpoint,'zip_crc_and_file_digests':True,'runtime_sha256':SHA,**meta,**qa},ensure_ascii=False,indent=2));return 0
if __name__=='__main__':raise SystemExit(main())
