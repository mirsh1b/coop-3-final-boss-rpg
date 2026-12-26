#!/usr/bin/env python3
"""Authoritative offline LAN cinematic host, restored after cloud reset. Standard library only."""
from __future__ import annotations
import argparse,hashlib,ipaddress,json,math,mimetypes,re,secrets,socket,sys,threading,time
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit,unquote,parse_qs
ROOT=Path(__file__).resolve().parent
ROLES=('A','B');DEFAULT_PORT=8765;PROTOCOL_VERSION=2;MAX_REQUEST=8192;COUNTDOWN_MS=3000;CONNECTED_MS=6000
MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.ogg':'audio/ogg','.wav':'audio/wav','.mp3':'audio/mpeg','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.woff2':'font/woff2'}
class APIError(Exception):
 def __init__(self,status,code,message):super().__init__(message);self.status,self.code,self.message=status,code,message

def require(value,message):
 if not value:raise ValueError(message)

def num(x):return isinstance(x,(int,float)) and not isinstance(x,bool) and math.isfinite(x)

class Story:
 def __init__(self,data):
  require(isinstance(data,dict),'story object required');self.data=data;self.duration=data.get('duration');require(self.duration in (600,720,780,900,990) and isinstance(self.duration,int),'invalid duration')
  roles=data.get('roles',[]);require(len(roles)==2 and {r.get('id') for r in roles}==set(ROLES),'two roles A/B required');self.names={r['id']:r['name'] for r in roles}
  scenes=data.get('scenes',[]);require(len(scenes)==6,'six scenes required');self.choices=[];self.by_id={};self.option_ids={};self.branches={};self.effects={};self.cues={};elapsed=0
  for scene,location in zip(scenes,('dock','street','warehouse','road','terminal','roof')):
   require(scene.get('location')==location and scene.get('start')==elapsed and num(scene.get('end')) and elapsed<scene['end']<=self.duration,'scene continuity/location mismatch');elapsed=scene['end']
   for row in scene.get('choices',[]):
    require(num(row.get('at')) and num(row.get('deadline')) and scene['start']<=row['at']<row['deadline']<=scene['end'],'choice timing mismatch');self.choices.append(row)
  require(elapsed==self.duration,'scene duration mismatch');self.choices.sort(key=lambda c:c['at']);require(12<=len(self.choices)<=14,'12–14 choices required');previous=0
  for i,row in enumerate(self.choices):
   cid=row.get('id');ids=[o.get('id') for o in row.get('options',[])];require(isinstance(cid,str) and cid and cid not in self.by_id,'duplicate choice id');require(row.get('owner')==ROLES[i%2] and row['at']>=previous,'choice owner/window mismatch');require(len(ids)>=2 and len(ids)==len(set(ids)) and all(isinstance(x,str) and x for x in ids) and row.get('default') in ids,'invalid choice options/default');require(isinstance(row.get('prompt'),str) and row['prompt'],'missing prompt');self.by_id[cid]=row;self.option_ids[cid]=set(ids);self.effects[cid]={o['id']:o.get('effects',{}) for o in row['options']};self.cues[cid]={o['id']:o.get('branchCue') for o in row['options']};previous=row['deadline']
  self.endings=data.get('endings',[]);require(self.endings and self.endings[-1].get('when')=={},'ending fallback required');seen=set()
  for i,e in enumerate(self.endings):
   require(e.get('id') not in seen and isinstance(e.get('when'),dict) and bool(e['when'])!=(i==len(self.endings)-1),'ending conditions/id invalid');seen.add(e['id']);require(all(k in self.option_ids and v in self.option_ids[k] for k,v in e['when'].items()),'unknown ending condition');require(all(isinstance(e.get(k),str) and e[k] for k in ('title','textA','textB')),'ending text missing')
  self.public={k:data[k] for k in ('title','duration','premise','roles') if k in data};self.public['scenes']=[]
  for sc in scenes:
   pub={k:sc[k] for k in ('id','location','start','end','title','dialogue','cast') if k in sc};pub['choices']=[{k:c[k] for k in ('id','at','deadline','owner')} for c in sc.get('choices',[])];pub['beats']=[]
   for beat in sc.get('beats',[]):
    variants=beat.get('branch',[])
    if variants:
     require(isinstance(variants,list) and isinstance(beat.get('id'),str),'invalid branch list/id');require(all(x.get('choiceId') in self.option_ids and x.get('optionId') in self.option_ids[x['choiceId']] for x in variants),'invalid branch choice');self.branches[beat['id']]=variants
    pub['beats'].append({k:v for k,v in beat.items() if k!='branch'})
   self.public['scenes'].append(pub)
 @classmethod
 def load(cls,path):return cls(json.loads(Path(path).read_text(encoding='utf-8-sig')))
 def resolve(self,choices):return next(e for e in self.endings if all(choices.get(k)==v for k,v in e['when'].items()))

def file_sha(path):
 h=hashlib.sha256()
 with Path(path).open('rb') as f:
  for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
 return h.hexdigest()

def build_metadata(web_root,story):
 web=Path(web_root).resolve();root=web.parent;manifest=root/'MANIFEST.sha256'
 if (root/'runtime/python.exe').is_file():require(manifest.is_file(),'missing MANIFEST.sha256; extract entire ZIP')
 if manifest.is_file():
  blob=manifest.read_bytes();seen=set()
  for line in blob.decode().splitlines():
   m=re.fullmatch(r'([a-f0-9]{64})  (.+)',line);require(m is not None,'bad manifest');expected,rel=m.groups();require(not rel.startswith('/') and '\\' not in rel and ':' not in rel and all(x not in ('','.','..') for x in rel.split('/')),'unsafe manifest path');p=(root/rel).resolve();require(p.is_relative_to(root) and p.is_file() and rel not in seen,'missing/duplicate file '+rel);require(file_sha(p)==expected,'checksum mismatch '+rel);seen.add(rel)
  needed={f'{web.name}/story.json',f'{web.name}/index.html','server.py','join.py'}
  if (root/'runtime').is_dir():needed.update({'runtime/python.exe','runtime/python313.dll','runtime/python313.zip','START.bat','JOIN.bat','README_RU.txt'})
  require(needed<=seen,'incomplete manifest');require({x.relative_to(root).as_posix() for x in web.rglob('*') if x.is_file()}<=seen,'extra unverified game files');bid=hashlib.sha256(blob).hexdigest()
 else:
  paths=[p for p in web.rglob('*') if p.is_file()]+[root/x for x in ('server.py','join.py') if (root/x).is_file()];bid=hashlib.sha256(''.join(f'{file_sha(p)}  {p.relative_to(root).as_posix()}\n' for p in sorted(paths)).encode()).hexdigest()
 return {'buildId':bid,'duration':story.duration,'storyVersion':str(story.data.get('storyVersion','dev')),'title':story.data.get('title','Готэм: Ночной рейс'),'protocolVersion':PROTOCOL_VERSION}

class MonotonicEpoch:
 def __init__(self):self.epoch=time.time()*1000;self.origin=time.monotonic()
 def __call__(self):return self.epoch+(time.monotonic()-self.origin)*1000

class Session:
 def __init__(self,story,now=None):self.story=story;self.now=now or MonotonicEpoch();self.lock=threading.RLock();self.players={};self.choices={};self.choice_sources={};self.start_at=None;self.ending=None
 def _player(self,token,now):
  if not isinstance(token,str) or not re.fullmatch(r'[A-Za-z0-9_-]{43}',token):raise APIError(401,'invalid_token','Требуется ключ подключённого игрока.')
  for p in self.players.values():
   if secrets.compare_digest(p['token'],token):p['last_seen']=now;return p
  raise APIError(401,'invalid_token','Ключ сеанса неизвестен. Возможно, ведущий перезапустился.')
 def _elapsed(self,now):return 0 if self.start_at is None else min(self.story.duration,max(0,(now-self.start_at)/1000))
 def _phase(self,now):return 'lobby' if self.start_at is None else 'ended' if self._elapsed(now)>=self.story.duration else 'running'
 def _advance(self,now):
  if self.start_at is None or now<self.start_at:return
  t=self._elapsed(now)
  for c in self.story.choices:
   if t>=c['deadline'] and c['id'] not in self.choices:self.choices[c['id']]=c['default'];self.choice_sources[c['id']]='timeout'
  if t>=self.story.duration and self.ending is None:self.ending=self.story.resolve(self.choices)
 def join(self,d):
  with self.lock:
   now=self.now();self._advance(now);role=d.get('role');token=d.get('token')
   if token:
    p=self._player(token,now)
    if role is not None and role!=p['role']:raise APIError(403,'role_mismatch','Ключ принадлежит другому герою.')
    return {'ok':True,'token':p['token'],'role':p['role']}
   if role not in ROLES:raise APIError(400,'invalid_role','Выберите героя A или B.')
   if self.start_at is not None:raise APIError(409,'session_started','Фильм уже начался. Вернитесь с исходным ключом.')
   if role in self.players:raise APIError(409,'role_taken','Этот герой уже занят.')
   name=d.get('name','')
   if not isinstance(name,str):raise APIError(400,'invalid_name','Имя должно быть строкой.')
   name=''.join(c for c in name.strip() if c.isprintable())[:24] or self.story.names[role];p={'role':role,'token':secrets.token_urlsafe(32),'name':name,'ready':False,'last_seen':now};self.players[role]=p;return {'ok':True,'token':p['token'],'role':role}
 def ready(self,d):
  with self.lock:
   now=self.now();self._advance(now);p=self._player(d.get('token'),now);p['ready']=True
   if self.start_at is None and len(self.players)==2 and all(x['ready'] for x in self.players.values()):self.start_at=int(now)+COUNTDOWN_MS
   return {'ok':True,'state':self._state(p,now)}
 def leave(self,d):
  with self.lock:
   now=self.now();p=self._player(d.get('token'),now)
   if self.start_at is not None:raise APIError(409,'session_started','Нельзя передать героя после старта.')
   del self.players[p['role']];return {'ok':True}
 def choose(self,d):
  with self.lock:
   now=self.now();self._advance(now);p=self._player(d.get('token'),now);cid,oid=d.get('id'),d.get('option')
   if not isinstance(cid,str) or cid not in self.story.by_id:raise APIError(400,'unknown_choice','Неизвестный момент выбора.')
   c=self.story.by_id[cid]
   if c['owner']!=p['role']:raise APIError(403,'wrong_owner','Выбирает другой игрок.')
   if not isinstance(oid,str) or oid not in self.story.option_ids[cid]:raise APIError(400,'invalid_option','Недоступный ответ.')
   if cid in self.choices:
    if self.choice_sources[cid]=='manual' and self.choices[cid]==oid:return {'ok':True,'id':cid,'option':oid,'replayed':True,'state':self._state(p,now)}
    raise APIError(409,'choice_closed','Выбор уже зафиксирован сервером.')
   t=self._elapsed(now)
   if self.start_at is None or now<self.start_at or t<c['at']:raise APIError(409,'choice_early','Время выбора ещё не наступило.')
   if t>=c['deadline']:raise APIError(409,'choice_closed','Время выбора истекло.')
   self.choices[cid]=oid;self.choice_sources[cid]='manual';return {'ok':True,'id':cid,'option':oid,'state':self._state(p,now)}
 def state(self,token):
  with self.lock:
   now=self.now();self._advance(now);return self._state(self._player(token,now),now)
 def health(self):
  with self.lock:
   now=self.now();self._advance(now);return {'ok':True,'duration':self.story.duration,'phase':self._phase(now)}
 def _state(self,p,now):
  t=self._elapsed(now);active=None
  if self.start_at is not None and now>=self.start_at:
   for c in self.story.choices:
    if c['at']<=t<c['deadline'] and c['id'] not in self.choices:
     active=dict(c) if c['owner']==p['role'] else {**{k:c[k] for k in ('id','owner','at','deadline')},'waiting':True};break
  players={}
  for role in ROLES:
   q=self.players.get(role);players[role]={'name':q['name'] if q else self.story.names[role],'joined':q is not None,'ready':bool(q and q['ready']),'connected':bool(q and now-q['last_seen']<=CONNECTED_MS)}
  final=None;visual=None
  if self.ending is not None:final={'id':self.ending['id'],'title':self.ending['title'],'text':self.ending['text'+p['role']],**{k:self.ending[k] for k in ('outcome','visual') if k in self.ending}}
  if t>=self.story.duration-1:
   end=self.ending or self.story.resolve(self.choices);visual={k:end[k] for k in ('id','outcome','visual') if k in end}
  branches={k:[x for x in entries if self.choices.get(x['choiceId'])==x['optionId']] for k,entries in self.story.branches.items()};branches={k:v for k,v in branches.items() if v}
  return {'serverNow':int(now),'startAt':self.start_at,'phase':self._phase(now),'elapsed':round(t,3),'duration':self.story.duration,'role':p['role'],'players':players,'choices':dict(self.choices),'choiceSources':dict(self.choice_sources),'choiceEffects':{k:self.story.effects[k][v] for k,v in self.choices.items()},'choiceCues':{k:self.story.cues[k][v] for k,v in self.choices.items()},'choiceBranches':branches,'activeChoice':active,'endingVisual':visual,'ending':final}

class CinemaServer(ThreadingHTTPServer):
 daemon_threads=True;allow_reuse_address=sys.platform!='win32';request_queue_size=32
 def __init__(self,address,web_root,session,build=None):self.web_root=Path(web_root).resolve();self.session=session;self.story=session.story;self.build=build or build_metadata(web_root,self.story);super().__init__(address,Handler)
 def is_local_peer(self,address):
  try:return ipaddress.ip_address(address).is_loopback
  except ValueError:return False
 def server_bind(self):
  if sys.platform=='win32' and hasattr(socket,'SO_EXCLUSIVEADDRUSE'):self.socket.setsockopt(socket.SOL_SOCKET,socket.SO_EXCLUSIVEADDRUSE,1)
  super().server_bind()
 def handle_error(self,request,address):
  if isinstance(sys.exc_info()[1],(ConnectionResetError,BrokenPipeError,TimeoutError,ConnectionAbortedError)):return
  super().handle_error(request,address)
 def service_actions(self):
  with self.session.lock:self.session._advance(self.session.now())

class Handler(BaseHTTPRequestHandler):
 protocol_version='HTTP/1.1';server_version='CoopCinema/2'
 def setup(self):super().setup();self.connection.settimeout(15)
 def log_message(self,*args):pass
 def _headers(self,status,ctype,size,extra=None):
  self.send_response(status);self.send_header('Content-Type',ctype);self.send_header('Content-Length',str(size));self.send_header('Cache-Control','no-store' if 'json' in ctype else 'no-cache');self.send_header('Referrer-Policy','no-referrer');self.send_header('X-Content-Type-Options','nosniff');self.send_header('X-Frame-Options','DENY')
  for k,v in (extra or {}).items():self.send_header(k,str(v))
  self.end_headers()
 def _json(self,status,data,head=False):
  body=json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode();self._headers(status,'application/json; charset=utf-8',len(body));
  if not head:self.wfile.write(body)
 def _error(self,status,code,message,head=False):self._json(status,{'ok':False,'code':code,'error':message},head)
 def _payload(self):
  if self.headers.get('Transfer-Encoding') or self.headers.get_content_type()!='application/json':self.close_connection=True;raise APIError(415,'content_type','Требуется JSON.')
  try:n=int(self.headers.get('Content-Length','0'))
  except ValueError:n=0
  if not 0<n<=MAX_REQUEST:self.close_connection=True;raise APIError(413 if n>MAX_REQUEST else 400,'invalid_body','Некорректный размер запроса.')
  try:d=json.loads(self.rfile.read(n).decode())
  except (ValueError,UnicodeDecodeError,RecursionError):raise APIError(400,'invalid_json','Некорректный JSON.')
  if not isinstance(d,dict):raise APIError(400,'invalid_json','Нужен объект JSON.')
  return d
 def _local_peer(self):return self.server.is_local_peer(self.client_address[0])
 def _session_permission(self):
  offered=self.headers.get('X-Coop-Build')
  if (not self._local_peer() or offered is not None) and offered!=self.server.build['buildId']:self.close_connection=True;raise APIError(409,'build_mismatch','Версии не совпадают. Оба игрока распаковывают один и тот же ZIP.')
 def do_POST(self):
  try:
   route=urlsplit(self.path);fn={'/api/join':self.server.session.join,'/api/ready':self.server.session.ready,'/api/choice':self.server.session.choose,'/api/leave':self.server.session.leave}.get(route.path)
   if not fn or route.query:self.close_connection=True;raise APIError(404,'not_found','Неизвестный запрос.')
   self._session_permission();self._json(200,fn(self._payload()))
  except APIError as e:self._error(e.status,e.code,e.message)
  except (ConnectionError,TimeoutError):self.close_connection=True
  except Exception as e:print('POST host error:',type(e).__name__,file=sys.stderr);self._error(500,'server_error','Ошибка ведущего.')
 def do_GET(self):self._get(False)
 def do_HEAD(self):self._get(True)
 def _get(self,head):
  try:
   t=urlsplit(self.path)
   if t.path=='/api/health':self._json(200,{**self.server.session.health(),**self.server.build},head)
   elif t.path in ('/api/story','/build.json'):
    if not self._local_peer():raise APIError(403,'local_assets_only','Файлы находятся локально. Второй ПК запускает JOIN.bat.')
    self._json(200,self.server.story.public if t.path=='/api/story' else self.server.build,head)
   elif t.path=='/api/state':
    self._session_permission();token=parse_qs(t.query,keep_blank_values=True,max_num_fields=12).get('token',[''])[0];self._json(200,self.server.session.state(token),head)
   elif t.path.startswith('/api/'):raise APIError(404,'not_found','Неизвестный запрос.')
   else:
    if not self._local_peer():raise APIError(403,'local_assets_only','Файлы фильма не передаются по сети. Запустите локальный JOIN.bat.')
    self._static(t.path,head)
  except APIError as e:self._error(e.status,e.code,e.message,head)
  except ValueError:self._error(400,'invalid_request','Некорректный запрос.',head)
  except (ConnectionError,TimeoutError):self.close_connection=True
  except Exception as e:print('GET host error:',type(e).__name__,file=sys.stderr);self._error(500,'server_error','Ошибка ведущего.',head)
 def _static(self,path,head):
  rel=unquote(path,errors='strict').lstrip('/') or 'index.html'
  if '\\' in rel or '\x00' in rel or any(x in ('.','..') or ':' in x for x in rel.split('/')):raise APIError(404,'not_found','Файл не найден.')
  p=(self.server.web_root/rel).resolve()
  if not p.is_relative_to(self.server.web_root) or p==(self.server.web_root/'story.json').resolve() or not p.is_file():raise APIError(404,'not_found','Файл не найден.')
  size=p.stat().st_size;a,b,status=0,size-1,200;extra={'Accept-Ranges':'bytes'};r=self.headers.get('Range')
  if r:
   m=re.fullmatch(r'bytes=(\d*)-(\d*)',r.strip());invalid=not m or not size or not (m.group(1) or m.group(2))
   if not invalid:
    x,y=m.groups()
    if x:a=int(x);b=min(size-1,int(y)) if y else size-1
    else:a=max(0,size-int(y));b=size-1
    invalid=a>b or a>=size
   if invalid:self._headers(416,'text/plain',0,{'Content-Range':f'bytes */{size}'});return
   status=206;extra['Content-Range']=f'bytes {a}-{b}/{size}'
  length=max(0,b-a+1);self._headers(status,MIME.get(p.suffix.lower()) or mimetypes.guess_type(p.name)[0] or 'application/octet-stream',length,extra)
  if head or not length:return
  with p.open('rb') as f:
   f.seek(a)
   while length:
    chunk=f.read(min(length,65536))
    if not chunk:break
    self.wfile.write(chunk);length-=len(chunk)

def local_ipv4():
 ips=set()
 try:ips.update(x[-1][0] for x in socket.getaddrinfo(socket.gethostname(),0,socket.AF_INET,socket.SOCK_STREAM))
 except OSError:pass
 if sys.platform=='win32':
  try:
   import subprocess
   data=subprocess.run(['ipconfig.exe'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=4).stdout.decode(errors='replace');ips.update(re.findall(r'(?im)^\s*[^\r\n:]*IPv4[^\r\n:]*:\s*([0-9.]+)',data))
  except (OSError,subprocess.SubprocessError):pass
 out=[]
 for ip in ips:
  try:
   p=ipaddress.IPv4Address(ip)
   if not(p.is_loopback or p.is_unspecified or p.is_link_local):out.append(ip)
  except ValueError:pass
 return sorted(out,key=lambda x:(not x.startswith('26.'),x))

def main(argv=None):
 ap=argparse.ArgumentParser();ap.add_argument('--port',type=int,default=DEFAULT_PORT);ap.add_argument('--bind',default='0.0.0.0');ap.add_argument('--web',type=Path,default=ROOT/'web');ap.add_argument('--open',action='store_true',dest='open_browser');ap.add_argument('--check',action='store_true');args=ap.parse_args(argv)
 try:story=Story.load(args.web/'story.json');require((args.web/'index.html').is_file(),'missing web/index.html');build=build_metadata(args.web,story)
 except (OSError,ValueError,TypeError,KeyError) as e:print('Ошибка запуска:',e,file=sys.stderr);return 2
 if args.check:print(f'Story OK: {story.duration}s, 6 scenes, {len(story.choices)} alternating choices, build {build["buildId"][:12]}');return 0
 try:host=CinemaServer((args.bind,args.port),args.web,Session(story),build)
 except OSError as e:print(f'Порт {args.port} недоступен: {e}. START.bat --port 8767',file=sys.stderr);return 3
 port=host.server_port;url=f'http://127.0.0.1:{port}/';print(f'ГОТЭМ — ведущий. Откройте {url}',flush=True)
 for ip in local_ipv4():print(f'Адрес для JOIN.bat второго игрока: {ip}:{port}',flush=True)
 print(f'Версия {build["buildId"][:12]} · {story.duration//60}:{story.duration%60:02d} · {len(story.choices)} решений. Гость запускает локальный JOIN из того же ZIP; только JSON по Radmin. Не закрывать окно.',flush=True)
 if args.open_browser:
  import webbrowser;threading.Timer(.25,lambda:webbrowser.open(url)).start()
 try:host.serve_forever(poll_interval=.2)
 except KeyboardInterrupt:print('Ведущий остановлен.')
 finally:host.server_close()
 return 0
if __name__=='__main__':
 if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(errors='replace');sys.stderr.reconfigure(errors='replace')
 raise SystemExit(main())
