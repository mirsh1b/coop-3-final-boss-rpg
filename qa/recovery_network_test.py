#!/usr/bin/env python3
"""Post-reset production server/guest API regression; accelerated clock, real local TCP."""
import hashlib,itertools,json,shutil,tempfile,threading,unittest,sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import build_opener,ProxyHandler,Request
from urllib.error import HTTPError
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT))
from server import Story,Session,CinemaServer,APIError,build_metadata
from join import HostProxy,GuestServer,parse_host
class Clock:
 def __init__(self):self.t=1900000000000
 def __call__(self):return self.t
 def at(self,s,t):self.t=s.start_at+t*1000
class RemoteHost(CinemaServer):
 def is_local_peer(self,a):return False

def assert_eq(a,b):assert a==b,(a,b)
class Tests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();r=Path(self.tmp.name);self.hr=r/'host';self.gr=r/'guest';w=self.hr/'web';w.mkdir(parents=True);shutil.copyfile(ROOT/'web/story.json',w/'story.json');(w/'index.html').write_bytes(b'<html>local only</html>');(w/'test.js').write_bytes(b'const local=true;');(w/'media.ogg').write_bytes(b'0123456789'*1000);(self.hr/'server.py').write_bytes(b'host snapshot');(self.hr/'join.py').write_bytes(b'guest snapshot');(self.hr/'MANIFEST.sha256').write_text(''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.relative_to(self.hr).as_posix()}\n' for p in sorted(self.hr.rglob('*')) if p.is_file()));shutil.copytree(self.hr,self.gr)
  self.story=Story.load(w/'story.json');self.clock=Clock();self.s=Session(self.story,self.clock);self.build=build_metadata(w,self.story);self.host=RemoteHost(('127.0.0.1',0),w,self.s,self.build);self.ht=threading.Thread(target=self.host.serve_forever,args=(.01,),daemon=True);self.ht.start();gs=Story.load(self.gr/'web/story.json');gb=build_metadata(self.gr/'web',gs);self.assertEqual(gb,self.build);self.proxy=HostProxy('127.0.0.1',self.host.server_port,gb);self.proxy.handshake();self.guest=GuestServer(('127.0.0.1',0),self.gr/'web',gs,gb,self.proxy);self.gt=threading.Thread(target=self.guest.serve_forever,args=(.01,),daemon=True);self.gt.start();self.urls={'A':f'http://127.0.0.1:{self.host.server_port}','B':f'http://127.0.0.1:{self.guest.server_port}'};self.clients={r:build_opener(ProxyHandler({})) for r in 'AB'}
 def tearDown(self):self.guest.shutdown();self.guest.server_close();self.host.shutdown();self.host.server_close();self.gt.join(2);self.ht.join(2);self.tmp.cleanup()
 def req(self,role,path,data=None,status=200,raw=False,header=None):
  h={'X-Coop-Build':self.build['buildId']} if role=='A' else {};h.update(header or {});payload=None if data is None else json.dumps(data).encode()
  if payload:h['Content-Type']='application/json'
  try:res=self.clients[role].open(Request(self.urls[role]+path,data=payload,headers=h),timeout=3)
  except HTTPError as e:res=e
  with res:self.assertEqual(res.status,status,path);b=res.read();return b if raw else json.loads(b)
 def join(self):
  tokens={r:self.req(r,'/api/join',{'role':r})['token'] for r in 'AB'};self.req('A','/api/ready',{'token':tokens['A']});b=self.req('B','/api/ready',{'token':tokens['B']})['state'];self.assertEqual(b['phase'],'running');return tokens
 def state(self,r,t):return self.req(r,'/api/state?token='+t[r])
 def test_local_assets_no_forward_and_version(self):
  before=(self.proxy.upstream_requests,self.proxy.upstream_json_bytes)
  for rel in ('index.html','test.js','media.ogg'):
   self.assertEqual(self.req('B','/'+rel,raw=True),(self.gr/'web'/rel).read_bytes());self.assertEqual(self.req('A','/'+rel,status=403)['code'],'local_assets_only')
  self.assertEqual(self.req('B','/api/story'),self.story.public);self.assertEqual(self.req('A','/api/story',status=403)['code'],'local_assets_only');self.assertEqual(self.req('B','/build.json'),self.build);self.assertEqual(self.req('A','/build.json',status=403)['code'],'local_assets_only');self.req('B','/story.json',status=404);self.req('B','/api/unknown',status=404)
  self.assertEqual((self.proxy.upstream_requests,self.proxy.upstream_json_bytes),before)
  self.req('A','/api/join',{'role':'A'},status=409,header={'X-Coop-Build':'wrong'});wrong={**self.build,'buildId':'0'*64}
  with self.assertRaises(APIError):HostProxy('127.0.0.1',self.host.server_port,wrong).handshake()
  (self.gr/'web/test.js').write_text('tampered')
  with self.assertRaises(ValueError):build_metadata(self.gr/'web',self.story)
 def test_all_12_timed_roles_branches_final(self):
  t=self.join();public=json.dumps(self.story.public);self.assertNotIn('"branch":',public);self.assertNotIn('"endings":',public);self.assertEqual(self.s.start_at,self.clock()+3000)
  for idx,c in enumerate(self.story.choices):
   owner=c['owner'];other='B' if owner=='A' else 'A';self.clock.at(self.s,c['at']+1);a,b=self.state(owner,t),self.state(other,t);self.assertEqual(a['activeChoice']['id'],c['id']);self.assertIn('options',a['activeChoice']);self.assertTrue(b['activeChoice']['waiting']);self.assertNotIn('options',b['activeChoice']);self.assertNotIn('prompt',b['activeChoice']);self.assertEqual(a['elapsed'],b['elapsed']);self.assertEqual(self.req(other,'/api/choice',{'token':t[other],'id':c['id'],'option':c['options'][0]['id']},status=403)['code'],'wrong_owner')
   if idx==6:
    self.clock.at(self.s,c['deadline']);self.assertEqual(self.state(other,t)['choices'][c['id']],c['default']);self.assertEqual(self.req(owner,'/api/choice',{'token':t[owner],'id':c['id'],'option':c['default']},status=409)['code'],'choice_closed');self.assertEqual(self.req(owner,'/api/join',{'role':owner,'token':t[owner]})['token'],t[owner]);continue
   option=c['options'][-1]['id'];self.req(owner,'/api/choice',{'token':t[owner],'id':c['id'],'option':option});self.assertTrue(self.req(owner,'/api/choice',{'token':t[owner],'id':c['id'],'option':option})['replayed']);state=self.state(other,t);self.assertEqual(state['choices'][c['id']],option)
   for variants in state['choiceBranches'].values():
    for variant in variants:self.assertEqual(state['choices'][variant['choiceId']],variant['optionId'])
  self.clock.at(self.s,self.story.duration-1);a=self.state('A',t);self.assertIsNone(a['ending']);self.assertIsNotNone(a['endingVisual']);self.assertNotIn('text',a['endingVisual']);self.clock.at(self.s,self.story.duration);a,b=self.state('A',t),self.state('B',t);self.assertEqual(a['phase'],'ended');self.assertEqual(a['elapsed'],self.story.duration);self.assertEqual(a['choices'],b['choices']);self.assertEqual(len(a['choices']),12);self.assertEqual(a['ending']['id'],b['ending']['id']);self.assertNotEqual(a['ending']['text'],b['ending']['text']);self.assertTrue(set(self.proxy.upstream_paths)<={'/api/health','/api/join','/api/ready','/api/state','/api/choice','/api/leave'})
 def test_concurrent_conflict(self):
  t=self.join();c=self.story.choices[0];self.clock.at(self.s,c['at']+1);barrier=threading.Barrier(2)
  def race(option):
   barrier.wait()
   try:return self.s.choose({'token':t['A'],'id':c['id'],'option':option})['option']
   except APIError as e:return e.code
  with ThreadPoolExecutor(max_workers=2) as pool:out=list(pool.map(race,[x['id'] for x in c['options'][:2]]))
  self.assertEqual(out.count('choice_closed'),1)
 def test_canonical_branches_4096(self):
  rows=self.story.choices;counts={e['id']:0 for e in self.story.endings}
  for values in itertools.product(*(sorted(self.story.option_ids[c['id']]) for c in rows)):counts[self.story.resolve(dict(zip((c['id'] for c in rows),values)))['id']]+=1
  self.assertEqual(sum(counts.values()),4096);print('Ending paths',counts)
 def test_proxy_allowlist_and_range(self):
  data=self.req('B','/media.ogg',raw=True,header={'Range':'bytes=2-5'},status=206);self.assertEqual(data,b'2345')
  for bad in ('8.8.8.8','example.com','https://26.1.2.3','26.1.2.3/path','26.1.2.3:0'):
   with self.assertRaises(ValueError):parse_host(bad)
  for bad in ('http://8.8.8.8/api/health','/api/story','/index.html','/api/health?x=1'):
   with self.assertRaises(APIError):self.proxy.request('GET',bad)
if __name__=='__main__':unittest.main(verbosity=2)
