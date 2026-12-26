#!/usr/bin/env python3
"""Local licensed Piper dialogue authoring; only canonical story lines. No actor imitation."""
from pathlib import Path
import argparse,io,json,wave,hashlib,subprocess,re
import numpy as np
from piper_tts import PiperVoice,SynthesisConfig
ROOT=Path(__file__).resolve().parents[2];DIR=ROOT/'web'/'audio';VOICEDIR=DIR/'voice';VOICEDIR.mkdir(exist_ok=True)
# Original generic timbre profiles, NOT real actor imitations. Same two open CC0-trained voice models.
PITCH={'A':.90,'B':1.045,'ambient1':1.18,'enemy3':1.07}
PROFILES={'A':['highpass=f=64','equalizer=f=175:t=q:w=1.1:g=2.2','equalizer=f=2850:t=q:w=1.2:g=1.7'], 'B':['highpass=f=77','equalizer=f=290:t=q:w=1.2:g=-1.5','equalizer=f=2850:t=q:w=1.2:g=1.7'], 'ambient1':['highpass=f=86','equalizer=f=315:t=q:w=1.2:g=-1.8','equalizer=f=3100:t=q:w=1.2:g=2.5'], 'enemy3':['highpass=f=72','equalizer=f=950:t=q:w=1.15:g=2.0','equalizer=f=2700:t=q:w=1.2:g=1.9']}
def encode(samples,sr,target,sec,speaker):
 samples=samples.astype(np.float32)/32768;hot=np.flatnonzero(np.abs(samples)>.006)
 if len(hot):samples=samples[max(0,hot[0]-round(.06*sr)):min(len(samples),hot[-1]+round(.11*sr))]
 current=len(samples)/sr;speed=max(1.,current/(sec-.15));pitch=PITCH[speaker]
 chain=[f'asetrate={round(sr*pitch)}',f'aresample={sr}',f'atempo={1/pitch:.7f}',PROFILES[speaker][0],'lowpass=f=9800',*PROFILES[speaker][1:],'acompressor=threshold=0.105:ratio=2.2:attack=8:release=85:makeup=1.6']
 if speed>1:chain.append(f'atempo={speed:.6f}')
 b=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0','-af',','.join(chain),'-f','f32le','pipe:1'],input=samples.astype('<f4').tobytes(),capture_output=True,check=True).stdout;x=np.frombuffer(b,dtype='<f4').copy();x=np.tanh(x*(1.16 if speaker=='enemy3' else 1.10)).astype(np.float32) if speaker in ('A','enemy3') else x
 x*=.135/max(float(np.sqrt(np.mean(x*x))),1e-5);x*=min(1,.90/max(float(np.max(np.abs(x))),1e-5));lead=min(round(.008*sr),len(x)//4);tail=min(round(.025*sr),len(x)//4);x[:lead]*=np.linspace(0,1,lead);x[-tail:]*=np.linspace(1,0,tail);duration=len(x)/sr
 # Correct any small post-resample overrun without cutting a word.
 if duration>sec-.05:
  rate=duration/(sec-.12);b=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0','-af',f'atempo={rate:.7f}','-f','f32le','pipe:1'],input=x.astype('<f4').tobytes(),capture_output=True,check=True).stdout;x=np.frombuffer(b,dtype='<f4').copy();duration=len(x)/sr;speed*=rate
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0','-c:a','libvorbis','-q:a','5',str(target)],input=x.astype('<f4').tobytes(),check=True)
 return round(duration,4),round(speed,3),round(float(np.sqrt(np.mean(x*x))),4),round(float(np.max(np.abs(x))),4)
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--models-dir',type=Path,required=True);ap.add_argument('--changed-only',action='store_true');a=ap.parse_args();story_path=ROOT/'web'/'story.json';story=json.loads(story_path.read_text());lines=[x for s in story['scenes'] for x in s['dialogue']];path=DIR/'voice-manifest.json';old=json.loads(path.read_text())['lines'] if a.changed_only and path.exists() else {}
 def fp(l):return (l['id'],l['speaker'],l['at'],l['duration'],hashlib.sha256(l['text'].encode()).hexdigest())
 snapshot=[fp(l) for l in lines];manifest=dict(old);configs={'A':('denis',1.02,.47,.333),'B':('dmitri',.94,.52,.333),'ambient1':('dmitri',.89,.44,.30),'enemy3':('denis',.97,.56,.34)}
 def changed(l):p=old.get(l['id']);return not p or not (VOICEDIR/(l['id']+'.ogg')).is_file() or (p['speaker'],p['slot'],p['textSha256'])!=(l['speaker'],l['duration'],fp(l)[-1])
 for speaker,(name,tempo,noise,nw) in configs.items():
  use=[l for l in lines if l['speaker']==speaker and changed(l)];
  if not use:continue
  voice=PiperVoice.load(a.models_dir/(name+'.onnx'),config_path=a.models_dir/(name+'.onnx.json'))
  for l in use:
   text=l['text'];sec=float(l['duration']);cfg=SynthesisConfig(length_scale=tempo if '!' in text else tempo+(.05 if '...' in text else 0),noise_scale=noise,noise_w_scale=nw,sentence_silence=.065);bio=io.BytesIO()
   with wave.open(bio,'wb') as w:voice.synthesize_wav(text,w,syn_config=cfg)
   with wave.open(io.BytesIO(bio.getvalue()),'rb') as w:sr=w.getframerate();raw=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').copy()
   if not len(raw):raise RuntimeError('No audio '+l['id'])
   dur,speed,rms,peak=encode(raw,sr,VOICEDIR/(l['id']+'.ogg'),sec,speaker);assert .2<dur<=sec+.02,(l['id'],dur,sec)
   manifest[l['id']]={'id':l['id'],'speaker':speaker,'voiceModel':name,'character':l.get('speakerName',{'A':'Бэтмен','B':'Робин','ambient1':'Фантастический герой','enemy3':'Фантастический противник'}[speaker]),'pitchFactor':PITCH[speaker],'at':l['at'],'slot':l['duration'],'duration':dur,'file':f"voice/{l['id']}.ogg",'textSha256':fp(l)[-1],'speed':speed,'rms':rms,'peak':peak};print(l['id'],speaker,dur,speed,flush=True)
  del voice
 final=[x for s in json.loads(story_path.read_text())['scenes'] for x in s['dialogue']];assert [fp(l) for l in final]==snapshot,'story dialogue changed during rendering'
 for l in final:
  p=manifest[l['id']];assert (p['speaker'],p['slot'],p['textSha256'])==(l['speaker'],l['duration'],fp(l)[-1]);p['at']=l['at']
 tmp=path.with_suffix('.json.tmp');tmp.write_text(json.dumps({'version':1,'lines':{l['id']:manifest[l['id']] for l in final}},ensure_ascii=False,indent=2)+'\n');tmp.replace(path);print('MANIFEST',len(final),'lines',flush=True)
if __name__=='__main__':main()
