#!/usr/bin/env python3
import hashlib,json,subprocess,os,numpy as np
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from render_audio import LENS
ROOT=Path(__file__).resolve().parents[2];DA=ROOT/'web'/'audio';story=json.loads((ROOT/'web'/'story.json').read_text());m=json.loads((DA/'voice-manifest.json').read_text())['lines'];expected={}
for s in story['scenes']:
 for kind in ['score','amb']:expected[f"{kind}_{s['location']}.ogg"]=(float(s['end']-s['start']),2,'bed')
 for d in s['dialogue']:
  row=m[d['id']];assert hashlib.sha256(d['text'].encode()).hexdigest()==row['textSha256'];assert row['at']==d['at'] and row['speaker']==d['speaker'] and row['slot']==d['duration'];assert not d.get('speakerName') or row.get('character')==d['speakerName'];expected[row['file']]=(row['duration'],1,'voice')
for kind in LENS:
 for i in range(1 if kind.startswith('choice') else 3):expected[f'fx_{kind}_{i}.ogg']=(None,2,'fx')
files={str(x.relative_to(DA)) for x in DA.rglob('*.ogg')};assert files==set(expected),files^set(expected)
def check(job):
 name,(duration,channels,typ)=job;p=DA/name;fp=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=codec_name,channels,sample_rate,duration','-of','json',str(p)]))['streams'][0];assert fp['codec_name']=='vorbis' and fp['channels']==channels and int(fp['sample_rate'])>20000,(name,fp)
 audio=subprocess.check_output(['ffmpeg','-hide_banner','-v','error','-i',str(p),'-f','f32le','-c:a','pcm_f32le','pipe:1']);v=np.frombuffer(audio,dtype='<f4').reshape(-1,channels);sec=len(v)/int(fp['sample_rate']);peak=float(np.max(abs(v)));rms=float(np.sqrt(np.mean(v*v)));assert np.isfinite(v).all() and rms>.012,(name,'silent/invalid',rms);assert peak<1.10,(name,peak)
 if duration is not None:assert abs(sec-duration)<.06,(name,sec,duration)
 if typ=='bed':
  sr=int(fp['sample_rate']);windows=[float(np.sqrt(np.mean(v[i:i+sr*2]**2))) for i in range(sr*2,len(v)-sr*2,sr*2)];assert min(windows)>.006,(name,'interior silence',min(windows))
 if typ=='voice':assert sec<=m[p.stem]['slot']-.025,(name,'subtitle overlap')
 return {'path':name,'kind':typ,'secs':round(sec,5),'sr':int(fp['sample_rate']),'channels':channels,'rms':round(rms,5),'peak':round(peak,5),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
with ThreadPoolExecutor(max_workers=max(1,int(os.environ.get('AUDIO_QA_WORKERS','2')))) as pool:results=list(pool.map(check,sorted(expected.items())))
out={'status':'PASS','nFiles':len(results),'bytes':sum(x['bytes'] for x in results),'beds':sum(x['kind']=='bed' for x in results),'dialogue':sum(x['kind']=='voice' for x in results),'effects':sum(x['kind']=='fx' for x in results),'maxPeak':max(x['peak'] for x in results),'minRMS':min(x['rms'] for x in results),'files':results};(ROOT/'qa'/'audio'/'asset-audit.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps({k:v for k,v in out.items() if k!='files'},indent=2))
