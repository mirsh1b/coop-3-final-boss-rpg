#!/usr/bin/env python3
"""Actual wall-clock host/guest network test from two extractions, no acceleration."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import build_opener,ProxyHandler,Request
from urllib.error import HTTPError
import hashlib,json,signal,socket,statistics,subprocess,sys,tempfile,time,zipfile,threading
ROOT=Path(__file__).resolve().parents[1]
LOG=ROOT/'qa/LIVE_FINAL_TRANSPORT.log'
def log(*x):
 line=' '.join(map(str,x));print(line,flush=True)
 with LOG.open('a',encoding='utf-8') as f:f.write(line+'\n')
def check(x,m):
 if not x:raise RuntimeError(m)
def port():
 s=socket.socket();s.bind(('127.0.0.1',0));p=s.getsockname()[1];s.close();return p

def run(bundle,expected_duration):
 global LOG
 LOG=ROOT/'qa'/f'LIVE_FINAL_TRANSPORT_{expected_duration}_{int(time.time())}.log'
 with tempfile.TemporaryDirectory(prefix='gotham-live-two-local-') as name:
  hr,gr=Path(name)/'host',Path(name)/'guest'
  with zipfile.ZipFile(bundle) as z:check(z.testzip() is None,'ZIP CRC');z.extractall(hr);z.extractall(gr)
  hp,gp=port(),port()
  while hp==gp:gp=port()
  base={'A':f'http://127.0.0.1:{hp}','B':f'http://127.0.0.1:{gp}'};clients={r:build_opener(ProxyHandler({})) for r in 'AB'};tokens={};calls=0;call_lock=threading.Lock();poll_pool=ThreadPoolExecutor(max_workers=2);guest=None;glog=None;guest_stats=[];hostlog=tempfile.TemporaryFile();host=subprocess.Popen([sys.executable,'-B','server.py','--port',str(hp)],cwd=hr,stdout=hostlog,stderr=subprocess.STDOUT)
  def api(role,path,body=None,expect=200,raw=False):
   nonlocal calls
   with call_lock:calls+=1
   req=Request(base[role]+path,data=json.dumps(body).encode() if body is not None else None,headers={'Content-Type':'application/json'} if body is not None else {})
   try:r=clients[role].open(req,timeout=4)
   except HTTPError as e:r=e
   with r:
    data=r.read();check(r.status==expect,f'{role} {path}: expected {expect}, got {r.status} {data[:100]}');return data if raw else json.loads(data)
  def wait(role):
   for _ in range(120):
    try:return api(role,'/api/health')
    except (OSError,ValueError):time.sleep(.1)
   raise RuntimeError('startup timeout '+role)
  def start_guest():
   nonlocal guest,glog
   glog=tempfile.TemporaryFile();guest=subprocess.Popen([sys.executable,'-B','join.py','--host',f'127.0.0.1:{hp}','--port',str(gp),'--no-open'],cwd=gr,stdout=glog,stderr=subprocess.STDOUT);return wait('B')
  def stop_guest():
   nonlocal guest,glog
   if guest is None:return
   if guest.poll() is None:
    guest.send_signal(signal.SIGINT)
    try:guest.wait(6)
    except subprocess.TimeoutExpired:guest.kill();guest.wait()
   glog.seek(0);text=glog.read().decode(errors='replace');glog.close();marker='Сетевой итог JSON: ';check(marker in text,'guest stats missing '+text[:300]);stats=json.loads(text.split(marker,1)[1].splitlines()[0]);check(stats['asset_proxy_bytes']==0 and set(stats['upstream_paths'])<={'/api/health','/api/join','/api/ready','/api/state','/api/choice','/api/leave'},'guest forwarded non-JSON asset');guest_stats.append(stats);log('GUEST JSON-ONLY',json.dumps(stats,ensure_ascii=False));guest=None;glog=None
  def state(r):return api(r,'/api/state?token='+tokens[r])
  def timed_state(r):
   sent=time.monotonic();packet=state(r);received=time.monotonic();return packet,sent,received
  def choose(r,cid,oid,expect=200):return api(r,'/api/choice',{'token':tokens[r],'id':cid,'option':oid},expect)
  try:
   a=wait('A');b=start_guest();check(a['buildId']==b['buildId'] and a['duration']==b['duration']==expected_duration,'local build mismatch');check(api('A','/build.json')==api('B','/build.json'),'local metadata mismatch');story=api('A','/api/story');check(story==api('B','/api/story'),'local guest story differs');raw=json.loads((hr/'web/story.json').read_text());rows=sorted([c for sc in raw['scenes'] for c in sc['choices']],key=lambda c:c['at']);byid={c['id']:c for c in rows};check(len(rows)==12 and 'endings' not in story,'story privacy/count')
   asset_bytes=0
   for rel in ('index.html','renderer.js','vendor/three.module.min.js','audio/amb_dock.ogg'):
    got=api('B','/'+rel,raw=True);check(got==(gr/'web'/rel).read_bytes(),'guest local asset mismatch '+rel);asset_bytes+=len(got)
   api('B','/story.json',expect=404);api('B','/api/unknown',expect=404);log('RECOVERY BUILD',a['buildId'],'zip_sha256',hashlib.sha256(Path(bundle).read_bytes()).hexdigest(),'story_sha256',hashlib.sha256((hr/'web/story.json').read_bytes()).hexdigest(),'guest_local_asset_bytes',asset_bytes)
   for r in 'AB':tokens[r]=api(r,'/api/join',{'role':r,'name':'Live QA '+r})['token']
   check(tokens['A']!=tokens['B'],'token collision');api('A','/api/ready',{'token':tokens['A']});check(state('A')['phase']=='lobby','started before both ready');rb=api('B','/api/ready',{'token':tokens['B']})['state'];start=rb['startAt'];t0=time.monotonic()+(start-rb['serverNow'])/1000;log(f'LIVE START {expected_duration}s',start)
   manual={};verified=set();defaults=set();skews=[];rtts=[];dispatch_skews=[];clock_errors=[];maxskew=0;nextlog=-30;a_drop=False;a_rejoin=False;guest_stopped=False;guest_rejoined=False;late=False;visual_seen=False;fatal=set()
   limit=time.monotonic()+expected_duration+35
   while time.monotonic()<limit:
    tick=time.monotonic();approx=max(0,tick-t0);c7,c8,c9=byid['c07'],byid['c08'],byid['c09']
    if c7['at']+2<=approx<c7['deadline']+1 and 'c07' in verified:a_drop=True;omit_a=True
    else:omit_a=False
    if not guest_stopped and approx>=c8['at']+2 and 'c08' in verified:
     stop_guest();guest_stopped=True;log('LOCAL JOIN stopped during c08',round(approx,2))
    if guest_stopped and not guest_rejoined and approx>=c8['deadline']+1:
     b=start_guest();check(b['buildId']==a['buildId'],'guest restart version mismatch');resp=api('B','/api/join',{'role':'B','token':tokens['B']});check(resp['token']==tokens['B'],'guest token changed');new=state('B');check(new['startAt']==start and new['choiceSources'].get('c08')=='timeout','guest restart/default failed');guest_rejoined=True;log('LOCAL JOIN RECONNECTED',new['elapsed'])
    roles=[r for r in 'AB' if not(r=='A' and omit_a) and not(r=='B' and guest is None)]
    pending={r:poll_pool.submit(timed_state,r) for r in roles};timed={r:f.result() for r,f in pending.items()};states={r:sample[0] for r,sample in timed.items()};st=next(iter(states.values()));e=st['elapsed'];check(all(s['startAt']==start for s in states.values()),'start changed')
    for r,(packet,sent,received) in timed.items():
     rtts.append(received-sent);canonical=min(expected_duration,max(0,(packet['serverNow']-start)/1000));err=abs(packet['elapsed']-canonical);clock_errors.append(err);check(err<.003,'canonical host time mismatch '+str((r,packet['serverNow'],start,packet['elapsed'],canonical)))
    if len(states)==2:
     skew=abs(states['A']['elapsed']-states['B']['elapsed']);skews.append(skew);maxskew=max(maxskew,skew);dispatch_skews.append(abs(timed['A'][1]-timed['B'][1]));detail={r:{'serverNow':packet['serverNow'],'startAt':packet['startAt'],'elapsed':packet['elapsed'],'rtt_s':round(received-sent,4),'sent_s':round(sent-t0,4)} for r,(packet,sent,received) in timed.items()}
     if skew>=.5:log('POLL SKEW DETAIL',round(skew,4),json.dumps(detail))
     check(skew<2,'state mismatch '+json.dumps(detail))
    if a_drop and not a_rejoin and e>c7['deadline']+1.5:
     resp=api('A','/api/join',{'role':'A','token':tokens['A']});check(resp['token']==tokens['A'],'A reconnect token mismatch');a_rejoin=True;log('A REJOIN',e)
    for packet in states.values():
     for entries in packet['choiceBranches'].values():
      for v in entries:
       check(packet['choices'].get(v['choiceId'])==v['optionId'],'unchosen branch leak');
       if isinstance(v.get('fatal'),dict):fatal.add(v['fatal']['id'])
     if packet['elapsed']<expected_duration-1:check(packet['endingVisual'] is None and packet['ending'] is None,'early ending leak')
     elif packet['elapsed']<expected_duration:check(packet['endingVisual'] and 'text' not in packet['endingVisual'] and packet['ending'] is None,'penultimate second visual privacy');visual_seen=True
    for cid,oid in st['choices'].items():
     if st['choiceSources'][cid]=='timeout' and cid not in defaults:check(oid==byid[cid]['default'],'wrong default');defaults.add(cid);log('DEFAULT',cid,oid,e)
    for c in rows:
     cid,owner=c['id'],c['owner'];other='B' if owner=='A' else 'A'
     if c['at']+.25<=e<c['deadline']-.3 and cid not in verified and owner in states and other in states:
      own,waiter=states[owner]['activeChoice'],states[other]['activeChoice'];check(own and own['id']==cid and own.get('options') and own.get('prompt'),cid+' missing owner prompt');check(waiter and waiter['id']==cid and waiter.get('waiting') and 'options' not in waiter and 'prompt' not in waiter,cid+' other leak');verified.add(cid)
     if cid in ('c07','c08','c09') or cid in manual or not(c['at']+1.3<=e<c['deadline']-.4) or owner not in states:continue
     option=c['options'][-1]['id']
     if cid=='c03':check(choose(other,cid,option,expect=403)['code']=='wrong_owner','wrong owner accepted')
     if cid=='c05':
      def race(o):
       try:return choose(owner,cid,o)['option']
       except RuntimeError as err:
        if 'got 409' in str(err):return 'closed'
        raise
      with ThreadPoolExecutor(max_workers=2) as pool:out=list(pool.map(race,[x['id'] for x in c['options'][:2]]))
      check(out.count('closed')==1,'parallel conflict accepted');option=next(v for v in out if v!='closed');check(choose(owner,cid,option)['replayed'],'idempotency');log('CONFLICT/RETRY PASS',cid,option)
     else:check(choose(owner,cid,option)['option']==option,'manual failed')
     manual[cid]=option;log('MANUAL',cid,owner,option,round(e,2))
    if not late and e>c9['deadline']+.5:check(choose(c9['owner'],'c09',c9['options'][0]['id'],expect=409)['code']=='choice_closed','late accepted');late=True;log('LATE REJECT PASS',e)
    if e-nextlog>=30:log('PROGRESS',round(e,2),'choices',len(st['choices']),'max_skew_s',round(maxskew,3),'requests',calls);nextlog=e
    if st['phase']=='ended':
     fa,fb=state('A'),state('B');check(fa['elapsed']==fb['elapsed']==expected_duration and fa['choices']==fb['choices'] and len(fa['choices'])==12,'final mismatch');check(defaults=={'c07','c08','c09'} and len(verified)==12,'default/window coverage '+str((defaults,verified)));check(a_rejoin and guest_rejoined and late and visual_seen,'missing live QA');check(fa['ending']['id']==fb['ending']['id'] and fa['ending']['text']!=fb['ending']['text'],'ending privacy');actual=time.monotonic()-t0;check(expected_duration-.5<=actual<=expected_duration+5,'wall time wrong');stop_guest();log(f'LIVE FINAL {expected_duration} PASS',json.dumps({'actual_elapsed_s':round(actual,3),'requests':calls,'choices':12,'manual':len(manual),'defaults':sorted(defaults),'windows_verified':len(verified),'max_skew_s':round(maxskew,3),'p95_skew_s':round(statistics.quantiles(skews,n=100)[94],3),'poll_mode':'parallel_independent','max_rtt_s':round(max(rtts),4),'p95_rtt_s':round(statistics.quantiles(rtts,n=100)[94],4),'max_dispatch_difference_s':round(max(dispatch_skews),4),'max_canonical_clock_error_s':round(max(clock_errors),4),'guest_restart_same_token':True,'ending_visual_privacy':True,'selected_fatal_ids':sorted(fatal),'guest_json_requests':sum(x['upstream_requests'] for x in guest_stats),'guest_json_bytes':sum(x['upstream_json_bytes'] for x in guest_stats),'guest_proxy_asset_bytes':0,'guest_local_asset_bytes':asset_bytes,'two_local_extractions':True},ensure_ascii=False));return
    time.sleep(max(0,.2-(time.monotonic()-tick)))
   raise RuntimeError('live recovery timeout')
  except Exception as exc:
   log('LIVE FINAL FAILURE',type(exc).__name__,str(exc));raise
  finally:
   poll_pool.shutdown(wait=True,cancel_futures=True)
   try:stop_guest()
   finally:
    host.terminate()
    try:host.wait(5)
    except subprocess.TimeoutExpired:host.kill();host.wait()
    hostlog.seek(0);log('HOST:',hostlog.read().decode(errors='replace')[:700]);hostlog.close()
if __name__=='__main__':run(Path(sys.argv[1]),int(sys.argv[2]))
