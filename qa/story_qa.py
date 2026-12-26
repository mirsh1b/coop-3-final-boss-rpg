#!/usr/bin/env python3
"""Independent exhaustive recovered story QA; no browser, network or audio claims."""
from pathlib import Path
import collections,hashlib,itertools,json,runpy,sys,re
P=Path(__file__).resolve().parents[1]; raw=(P/'web/story.json').read_bytes(); j=json.loads(raw); checks=0

def check(v,m):
 global checks;checks+=1
 if not v:raise AssertionError(m)
def unique(rows,m):check(len({x['id'] for x in rows})==len(rows),m)
locs=['dock','street','warehouse','road','terminal','roof'];bounds=[0,100,200,300,520,680,990];scenes=j['scenes'];fxkeys={'trust','injuryA','injuryB','danger','evidence'}
check(j['duration']==990 and j['storyVersion']=='2.6','duration or version');check([r['id'] for r in j['roles']]==['A','B'],'roles');check('25+' in j['roles'][1]['description'],'adult Robin');check([s['location'] for s in scenes]==locs,'locations')
choices=[q for s in scenes for q in s['choices']];beats=[b for s in scenes for b in s['beats']];dialog=[d for s in scenes for d in s['dialogue']];ends=j['endings']
for rows,msg in [(choices,'choice IDs'),(beats,'beat IDs'),(dialog,'dialogue IDs'),(ends,'ending IDs')]:unique(rows,msg)
check(len(choices)==12 and len(beats)==83 and len(dialog)==116 and len(ends)==7,'content counts');qmap={q['id']:q for q in choices}
expected_road=['b25','b26','b27','b28',*[f'b{x}' for x in range(49,59)],'b29','b30','b31','b32'];expected_vehicles=['van']*4+['batmobile']*5+['micro']*4+['batmobile']*5
cats=collections.Counter();speakers=collections.Counter();fatals=[];branch_count=0;cameos=[];extra_id=set();last_dialog_end=0;immediate=set();later=set();kinds={'assistHero','caseClutch','documentPickup','hurry','assistCivilian','withdraw','revealNote','hideNote','takeDocument','protectCivilian','recoverCase','protectHero','bracePair','signalBackup','stowBackup','assistEnemy','signalFull','signalProtected'}
for ix,s in enumerate(scenes):
 check((s['id'],s['start'],s['end'])==(f'sc{ix+1:02}',bounds[ix],bounds[ix+1]),'contiguous chapter');check({'A','B','enemy1','enemy2','enemy3','civilian'}<=set(s['cast']) and all(k in {'A','B','enemy1','enemy2','enemy3','civilian','ambient1'} for k in s['cast']),'cast slots')
 for slot,x in s['cast'].items():
  check(x['adult'] is True,'adult actors');
  if slot not in ('A','B'):check(x['id'] not in extra_id,'distinct extras');extra_id.add(x['id'])
  if 'cameo' in x:cameos.append((s['location'],slot,x['cameo']))
 check(s['cast']['B']['ageMinimum']>=25,'adult Robin cast');per=collections.Counter();t=s['start']
 for b in s['beats']:
  check(b['at']==t and b['at']<b['end']<=s['end'],'contiguous beats');t=b['end'];cat=b['category'];per[cat]+=b['end']-b['at'];cats[cat]+=b['end']-b['at'];check(b['focus'] in ('A','B','both') and 0<=b['intensity']<=1 and b['visual'] and b['action'] and b['shotPlan'],'beat staging')
  if s['location']=='road':
   v=b['vehicle'];check(v['driver']=='A' and v['rider']=='B' and v['kind'] in ('van','batmobile','micro'),'road mount roles');check(all(x.startswith('vehicle') for x in b['shotPlan']),'road shots');
   if v['kind']=='micro':check('vehicleCabin' not in b['shotPlan'],'no micro cabin')
  if 'cameo' in b:
   x=b['cameo'];p=s['cast'][x['actor']]['cameo'];check(p['beatId']==b['id'] and p['style']==x['style'] and b['at']<=x['revealAt']==p['revealAt']<b['end'],'cameo timed reveal')
  for f in b.get('casualties',[]):fatals.append((s,b,f));check(f['when']=={},'fixed event condition empty')
  branch_groups=collections.defaultdict(set)
  for v in b.get('branch',[]):
   branch_count+=1; q=qmap[v['choiceId']];o=next(o for o in q['options'] if o['id']==v['optionId']);at=v.get('at',b['at']);check(b['at']<=at<b['end'] and at>=q['deadline'],'no pre-choice branch');check(v['staging']==o['staging'] and v['branchCue']==o['branchCue'],'staging consistency');branch_groups[q['id']].add(o['id']);(immediate if at==q['deadline'] else later).add(q['id'])
   if 'fatal' in v:
    f=v['fatal'];fatals.append((s,b,f));check(f['when']=={q['id']:'b'} and o['id']=='b' and f['at']>=q['deadline'] and at==q['deadline'],'conditional casualty after selected moral deadline')
  for c,opts in branch_groups.items():check(opts=={'a','b'},'both staging variants present')
 check(t==s['end'] and per==({'action':255,'humor':33,'serious':22} if ix==5 else {'action':165,'humor':33,'serious':22} if ix==3 else {'action':120,'humor':24,'serious':16} if ix==4 else {'action':75,'humor':15,'serious':10}),'per-scene distribution')
 if ix==3:check([b['id'] for b in s['beats']]==expected_road and [b['vehicle']['kind'] for b in s['beats']]==expected_vehicles,'vehicle sequence')
 if ix==4:check([b['id'] for b in s['beats']]==['b33','b34','b35','b36',*[f'b{x}' for x in range(59,65)],'b37','b38','b39','b40'],'active terminal set-piece inserted between same beats')
 if ix==5:check([b['id'] for b in s['beats']]==['b41','b42','b43','b44','b45',*[f'b{x}' for x in range(65,84)],'b46','b47','b48'],'active rooftop set-piece inserted between same beats')
 for i,q in enumerate(s['choices']):
  check(q['id']==f'c{ix*2+i+1:02}' and q['owner']==('A' if i==0 else 'B'),'choice owner and ID');check(q['deadline']==q['at']+10 and any(b['at']<=q['at']<q['deadline']<=b['end'] and b['category']=='action' for b in s['beats']),'active action choice window');check(q['default'] in ('a','b') and [o['id'] for o in q['options']]==['a','b'],'two valid options')
  for o in q['options']:
   check(set(o['effects'])==fxkeys and all(type(x) is int for x in o['effects'].values()),'integer effects');check(o['staging']['kind'] in kinds and o['staging']['actor'] in ('A','B') and o['staging']['target'] in s['cast'] and o['branchCue'],'physical staging')
  check(q['options'][0]['effects']!=q['options'][1]['effects'] and q['options'][0]['staging']!=q['options'][1]['staging'],'physical and numeric choice contrast')
 for d in s['dialogue']:
  check(s['start']<=d['at']<d['at']+d['duration']<=s['end'] and d['at']>=last_dialog_end,'dialogue coverage nonoverlap');check(not any(d['at']<q['deadline'] and d['at']+d['duration']>q['at'] for q in s['choices']),'dialogue never overlaps decisions');check((d['speaker'] in ('A','B') or d['speaker'] in s['cast'] and d.get('speakerName')==s['cast'][d['speaker']]['cameo']['name'] and d['at']>=s['cast'][d['speaker']]['cameo']['revealAt']) and re.search('[А-Яа-яЁё]',d['text']) and len(d['text'].split())<=d['duration']*3,'dialogue feasibility');speakers[d['speaker']]+=1;last_dialog_end=d['at']+d['duration']
check(cats=={'action':765,'humor':135,'serious':90} and last_dialog_end==989,'exact category durations and last speech');pov=[b for b in scenes[5]['beats'] if b.get('cameraMode')=='firstPerson'];check(len(pov)==9 and sum(b['end']-b['at'] for b in pov)==90 and all(b['category']=='action' and b['cameraOwner']=='viewer' for b in pov),'90 active own-role first-person seconds');check(sum(len(b.get('povWindows',[])) for b in scenes[3]['beats'])==3,'three intermittent road POV windows');check(branch_count==46 and immediate==set(qmap) and later==set(qmap)-{'c12'},'all immediate and later choices');check(len(extra_id)==27,'27 adult authored identities including named ambient cameos');check(not any(f['identity'] in {'guest-streamer-parody','guest-madagascar-penguin','guest-spider-man'} or f['source']=='ambient1' for _,_,f in fatals),'nonviolent ambient cameo identities never involved in casualties');check(len(cameos)==8 and {x[2]['id'] for x in cameos}=={'villain-joker','villain-twoface','villain-green-goblin','villain-green-giant','guest-madagascar-penguin','villain-penguin','guest-streamer-parody','guest-spider-man'},'eight cameos');check(scenes[3]['cast']['civilian']['cameo']['id']=='villain-green-giant' and scenes[3]['cast']['civilian']['type']=='civilian' and not any(f['identity']=='villain-green-giant' for _,_,f in fatals),'green giant cameo is nonfatal civilian')
for _loc,_slot,c in cameos:
 for d in dialog:
  if c['name'].casefold() in d['text'].casefold():check(d['at']>=c['revealAt'],'no cameo dialogue spoiler')
for s,b,f in fatals:
 check(b['at']<=f['at']<b['end'] and f['actor']==f['target'] and f['target'].startswith('enemy'),'fatality in physical beat');victim=s['cast'][f['target']];check(victim['type']=='criminal' and victim['adult'] is True and victim['id']==f['identity'] and f['blood'] is True,'adult criminal casualty identity');
 if 'cameo' in victim:check(f['at']>=victim['cameo']['revealAt'],'cameo victim after reveal')
 if f['source'] is not None and 'cameo' in s['cast'][f['source']]:check(f['at']>=s['cast'][f['source']]['cameo']['revealAt'],'cameo source after reveal')
unique([f for _,_,f in fatals],'unique fatality ids');check(sum(not f['when'] for _,_,f in fatals)==8 and sum(bool(f['when']) for _,_,f in fatals)==3,'8+3 adult casualties');check(ends[-1]['when']=={} and all(e['when'] for e in ends[:-1]),'fallback ordering')
for e in ends:check(e['textA']!=e['textB'] and e['visual']['at']==989 and set(e['outcome']['survivors']).issubset({'A','B'}),'role-private endings at 989')
route_ends={};hist=collections.Counter();deathhist=collections.Counter();visits=collections.Counter();fx_min={k:10**9 for k in fxkeys};fx_max={k:-10**9 for k in fxkeys};moral=('c03','c06','c10')
for picks in itertools.product('ab',repeat=12):
 chosen=dict(zip(qmap,picks));total=collections.Counter()
 for q,pick in zip(choices,picks):
  total.update(next(o['effects'] for o in q['options'] if o['id']==pick));check(all(total[x]>=0 for x in ('injuryA','injuryB','danger','evidence')),'nonnegative physical totals')
 for k in fxkeys:fx_min[k]=min(fx_min[k],total[k]);fx_max[k]=max(fx_max[k],total[k])
 e=next(e for e in ends if all(chosen[k]==v for k,v in e['when'].items()));route_ends[picks]=e['id'];hist[e['id']]+=1;check(('A' in e['outcome']['survivors'])==(total['injuryA']<4) and ('B' in e['outcome']['survivors'])==(total['injuryB']<4),'ending survival consistent with wounds')
 active=[(s,f) for s,b,f in fatals if all(chosen[k]==v for k,v in f['when'].items())];dead=set()
 for s,f in sorted(active,key=lambda row:row[1]['at']):
  victim=(s['id'],f['target']);source=(s['id'],f['source']);check(victim not in dead,'no duplicate death');check(source not in dead,'dead extra never causes later death');dead.add(victim);visits[f['id']]+=1
 check(len(active)==8+sum(chosen[q]=='b' for q in moral),'lethal path follows exact selected choices');deathhist[len(active)]+=1
check(len(route_ends)==4096 and len(hist)==7,'all 4096 paths, all seven endings reachable');check(all(visits[f['id']]==(2048 if f['when'] else 4096) for _,_,f in fatals),'fatality branch reachability')
independent={}
for i,q in enumerate(choices):
 n=sum(route_ends[p]!=route_ends[p[:i]+('b',)+p[i+1:]] for p in route_ends if p[i]=='a');check(n>0,'every decision independently affects some final outcome');independent[q['id']]=n
check(route_ends[tuple(q['default'] for q in choices)]=='e05','timeout outcome'); source=runpy.run_path(str(P/'qa/story_author.py'),run_name='verify_recovered');check(raw==(json.dumps(source['build'](),ensure_ascii=False,indent=2)+'\n').encode(),'deterministic regeneration')
report={'status':'PASS','checks':checks,'story_sha256':hashlib.sha256(raw).hexdigest(),'duration':990,'beats':len(beats),'dialogue':len(dialog),'dialogues_by_speaker':dict(speakers),'choices':len(choices),'paths':len(route_ends),'ending_histogram':dict(hist),'each_choice_independent':independent,'category_seconds':dict(cats),'fixed_fatalities':8,'conditional_fatalities':3,'casualty_histogram':dict(deathhist),'cameos':len(cameos),'last_dialogue_end':last_dialog_end,'branch_variants':branch_count,'note':'Recovered v2.6 source expands equivalent rebuilt 720s film by 270 active seconds; not byte-identical to erased pre-reset source. Structural and exhaustive branch QA, not real visuals/network/audio.'}
print(json.dumps(report,ensure_ascii=False,indent=2))
