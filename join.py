#!/usr/bin/env python3
"""Local guest static server and restricted JSON-only LAN sync proxy; no game asset streaming."""
from __future__ import annotations
import argparse,ipaddress,json,re,sys,threading,webbrowser
from pathlib import Path
from urllib.parse import urlsplit,parse_qs,urlencode
from urllib.request import build_opener,ProxyHandler,HTTPRedirectHandler,Request
from urllib.error import HTTPError,URLError
from http.server import ThreadingHTTPServer
ROOT=Path(__file__).resolve().parent;sys.path.insert(0,str(ROOT))
from server import Story,CinemaServer,Handler,APIError,build_metadata,require,DEFAULT_PORT
LOCAL_PORT=8766;MAX_JSON=1024*1024;GET_PATHS=frozenset(('/api/health','/api/state'));POST_PATHS=frozenset(('/api/join','/api/ready','/api/choice','/api/leave'));NETWORKS=tuple(ipaddress.IPv4Network(x) for x in ('26.0.0.0/8','10.0.0.0/8','172.16.0.0/12','192.168.0.0/16','127.0.0.0/8'))

def parse_host(raw):
 if not isinstance(raw,str) or not raw.strip():raise ValueError('Укажите IPv4 ведущего.')
 raw=raw.strip();u=urlsplit(raw if '://' in raw else 'http://'+raw)
 if u.scheme!='http' or u.username or u.password or u.query or u.fragment or u.path not in ('','/'):raise ValueError('Нужен адрес вида 26.123.45.67:8765 без пути.')
 try:host=ipaddress.IPv4Address(u.hostname or '');port=u.port if u.port is not None else DEFAULT_PORT
 except ValueError:raise ValueError('Проверьте IPv4 и порт.') from None
 if not any(host in n for n in NETWORKS) or host.is_multicast or host.is_unspecified:raise ValueError('Только доверенный локальный/Radmin IPv4 (26.x).')
 if not 1<=port<=65535:raise ValueError('Некорректный порт.')
 return str(host),port

class NoRedirect(HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs):return None

class HostProxy:
 def __init__(self,host,port,build):self.host,self.port=parse_host(f'{host}:{port}');self.origin=f'http://{self.host}:{self.port}';self.build=build;self.opener=build_opener(ProxyHandler({}),NoRedirect());self.stats_lock=threading.Lock();self.upstream_requests=0;self.upstream_json_bytes=0;self.upstream_paths={}
 def _route(self,method,route):
  u=urlsplit(route);allowed=GET_PATHS if method=='GET' else POST_PATHS if method=='POST' else frozenset()
  if u.scheme or u.netloc or u.fragment or u.path not in allowed:raise APIError(404,'not_found','Неизвестный сетевой запрос.')
  if u.path=='/api/state':
   try:q=parse_qs(u.query,keep_blank_values=True,max_num_fields=2)
   except ValueError:raise APIError(400,'invalid_request','Некорректный запрос.') from None
   values=q.get('token',[])
   if set(q)!={'token'} or len(values)!=1 or not re.fullmatch(r'[A-Za-z0-9_-]{43}',values[0]):raise APIError(401,'invalid_token','Требуется ключ игрока.')
   return u.path+'?'+urlencode({'token':values[0]}),u.path
  if u.query:raise APIError(400,'invalid_request','Некорректный запрос.')
  return u.path,u.path
 def request(self,method,route,payload=None):
  clean,path=self._route(method,route);data=None if payload is None else json.dumps(payload,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode();headers={'Accept':'application/json','X-Coop-Build':self.build['buildId'],'User-Agent':'CoopCinema-local-guest/2'}
  if data is not None:headers['Content-Type']='application/json; charset=utf-8'
  req=Request(self.origin+clean,data=data,headers=headers,method=method)
  try:
   try:response=self.opener.open(req,timeout=2.0)
   except HTTPError as exc:response=exc
   with response:
    status=response.status
    if status<200 or 300<=status<400 or response.headers.get_content_type()!='application/json':raise APIError(502,'bad_host_reply','Ведущий вернул неподдерживаемый ответ.')
    raw=response.read(MAX_JSON+1)
    if len(raw)>MAX_JSON:raise APIError(502,'bad_host_reply','Слишком большой ответ ведущего.')
    try:result=json.loads(raw.decode())
    except (ValueError,UnicodeDecodeError,RecursionError):raise APIError(502,'bad_host_reply','Неверный JSON ведущего.') from None
    if not isinstance(result,dict):raise APIError(502,'bad_host_reply','Неверный объект состояния.')
    with self.stats_lock:self.upstream_requests+=1;self.upstream_json_bytes+=len(raw)+(len(data) if data else 0);self.upstream_paths[path]=self.upstream_paths.get(path,0)+1
    return status,result
  except APIError:raise
  except (URLError,TimeoutError,OSError):raise APIError(503,'host_unreachable','Связь с ведущим потеряна. Проверьте Radmin/LAN; фильм продолжается.') from None
 def handshake(self):
  code,h=self.request('GET','/api/health')
  if code!=200 or not h.get('ok'):raise APIError(503,'host_unreachable','Сначала запустите START.bat у ведущего.')
  if any(h.get(k)!=self.build.get(k) for k in ('buildId','storyVersion','duration','protocolVersion')):raise APIError(409,'build_mismatch','Версии игры не совпадают. Оба ПК распаковывают один и тот же ZIP.')
  return h

class GuestHandler(Handler):
 def do_POST(self):
  try:
   if urlsplit(self.path).path not in POST_PATHS:self.close_connection=True;raise APIError(404,'not_found','Неизвестный запрос.')
   status,result=self.server.proxy.request('POST',self.path,self._payload());self._json(status,result)
  except APIError as e:self._error(e.status,e.code,e.message)
  except (ConnectionError,TimeoutError):self.close_connection=True
  except Exception as e:print('guest POST',type(e).__name__,file=sys.stderr);self._error(500,'guest_error','Ошибка локального гостя.')
 def _get(self,head):
  try:
   t=urlsplit(self.path)
   if t.path=='/build.json':self._json(200,self.server.build,head)
   elif t.path=='/api/story':self._json(200,self.server.story.public,head)
   elif t.path in GET_PATHS:
    code,result=self.server.proxy.request('GET',self.path)
    if t.path=='/api/health' and code==200 and any(result.get(k)!=self.server.build.get(k) for k in ('buildId','storyVersion','duration','protocolVersion')):raise APIError(409,'build_mismatch','Версии игры не совпадают.')
    self._json(code,result,head)
   elif t.path.startswith('/api/'):raise APIError(404,'not_found','Неизвестный запрос.')
   else:self._static(t.path,head)
  except APIError as e:self._error(e.status,e.code,e.message,head)
  except ValueError:self._error(400,'invalid_request','Некорректный запрос.',head)
  except (ConnectionError,TimeoutError):self.close_connection=True
  except Exception as e:print('guest GET',type(e).__name__,file=sys.stderr);self._error(500,'guest_error','Ошибка локального гостя.',head)

class GuestServer(CinemaServer):
 def __init__(self,address,web_root,story,build,proxy):
  require(address[0]=='127.0.0.1','guest must bind loopback');self.web_root=Path(web_root).resolve();self.story=story;self.build=build;self.proxy=proxy;ThreadingHTTPServer.__init__(self,address,GuestHandler)
 def service_actions(self):pass

def main(argv=None):
 ap=argparse.ArgumentParser();ap.add_argument('--host');ap.add_argument('--port',type=int,default=LOCAL_PORT);ap.add_argument('--web',type=Path,default=ROOT/'web');ap.add_argument('--no-open',action='store_true');args=ap.parse_args(argv)
 try:story=Story.load(args.web/'story.json');require((args.web/'index.html').is_file(),'missing web/index.html');build=build_metadata(args.web,story)
 except (OSError,ValueError,KeyError,TypeError) as e:print('Ошибка локальных файлов:',e);return 2
 print(f'ГОСТЕВОЙ ЗАПУСК {build["title"]} · {story.duration//60}:{story.duration%60:02d} · версия {build["buildId"][:12]}',flush=True)
 print('Оба ПК распаковывают один ZIP. Файлы фильма локальные; по Radmin только JSON состояния/выборов.',flush=True)
 while True:
  raw=args.host if args.host is not None else input('IPv4[:порт] ведущего из START.bat (Enter — выйти): ').strip()
  if not raw:return 0
  try:host,port=parse_host(raw);proxy=HostProxy(host,port,build);proxy.handshake();break
  except (ValueError,APIError) as e:
   print('Не удалось подключиться:',e,flush=True)
   if args.host is not None:return 3
 try:local=GuestServer(('127.0.0.1',args.port),args.web,story,build,proxy)
 except OSError as e:print(f'Локальный порт недоступен: {e}. JOIN.bat --port 8767');return 4
 url=f'http://127.0.0.1:{local.server_port}/?role=B';print(f'Ведущий подтверждён: {host}:{port}\nОткройте в браузере: {url}\nФайлы читаются с ЭТОГО компьютера. Не закрывать окно JOIN.',flush=True)
 if not args.no_open:threading.Timer(.25,lambda:webbrowser.open(url)).start()
 try:local.serve_forever(poll_interval=.2)
 except KeyboardInterrupt:print('Локальное подключение остановлено.')
 finally:
  local.server_close()
  with proxy.stats_lock:print('Сетевой итог JSON: '+json.dumps({'upstream_requests':proxy.upstream_requests,'upstream_json_bytes':proxy.upstream_json_bytes,'upstream_paths':proxy.upstream_paths,'asset_proxy_bytes':0},ensure_ascii=False),flush=True)
 return 0
if __name__=='__main__':
 if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(errors='replace');sys.stderr.reconfigure(errors='replace')
 raise SystemExit(main())
