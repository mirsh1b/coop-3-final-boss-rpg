#!/usr/bin/env python3
"""QA only: production local host from extracted ZIP, forward held clock via stdin, no release hook."""
from pathlib import Path
import sys,threading,json
ROOT=Path(sys.argv[1]).resolve();sys.path.insert(0,str(ROOT))
from server import Story,Session,CinemaServer,MonotonicEpoch
class Clock:
 def __init__(self):self.base=MonotonicEpoch();self.offset=0;self.held=None;self.lock=threading.Lock()
 def __call__(self):
  with self.lock:return self.held if self.held is not None else self.base()+self.offset
 def advance_to(self,t,hold=True):
  with self.lock:
   old=self.held if self.held is not None else self.base()+self.offset;desired=max(old,t);self.offset=desired-self.base();self.held=desired if hold else None
clock=Clock();s=Session(Story.load(ROOT/'web/story.json'),clock);host=CinemaServer(('127.0.0.1',0),ROOT/'web',s);th=threading.Thread(target=host.serve_forever,args=(.05,),daemon=True);th.start();print(json.dumps({'ready':True,'url':f'http://127.0.0.1:{host.server_port}/'}),flush=True)
try:
 for line in sys.stdin:
  try:
   d=json.loads(line);at=float(d['at']);assert s.start_at is not None and 0<=at<=s.story.duration+5
   with s.lock:clock.advance_to(s.start_at+at*1000,d.get('hold',True));s._advance(clock());actual=s._elapsed(clock())
   print(json.dumps({'ack':d['id'],'at':actual}),flush=True)
  except Exception as e:print(json.dumps({'error':str(e)}),flush=True)
finally:host.shutdown();host.server_close();th.join(2)
