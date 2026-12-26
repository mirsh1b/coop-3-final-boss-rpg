#!/usr/bin/env python3
"""Original deterministic rainy neo-noir score, stereo beds and abstract film Foley.
No sampled recordings, protected themes, real mechanisms or external music. Offline authoring only.
"""
from pathlib import Path
import subprocess,math,json,zlib
import numpy as np
from scipy.signal import butter,sosfilt
ROOT=Path(__file__).resolve().parents[2];DIR=ROOT/'web'/'audio';DIR.mkdir(exist_ok=True)
FS=32000;PI=np.pi;R=np.random.default_rng(20261226)
LOC=['dock','street','warehouse','road','terminal','roof'];BOUNDS=[0,100,200,300,520,680,990]
FALLBACK={loc:{'location':loc,'start':BOUNDS[i],'end':BOUNDS[i+1],'beats':[]} for i,loc in enumerate(LOC)}
# Authoring fallback before screenplay restoration: actual scene span and fictional vehicle mood phases.
FALLBACK['road']['beats']=[{'at':300,'end':348,'category':'action','vehicle':{'kind':'van'}},{'at':348,'end':360,'category':'action','vehicle':{'kind':'batmobile'}},{'at':360,'end':376,'category':'action','vehicle':{'kind':'batmobile'}},{'at':376,'end':392,'category':'humor','vehicle':{'kind':'batmobile'}},{'at':392,'end':412,'category':'action','vehicle':{'kind':'micro'}},{'at':412,'end':428,'category':'humor','vehicle':{'kind':'micro'}},{'at':428,'end':456,'category':'action','vehicle':{'kind':'micro'}},{'at':456,'end':520,'category':'action','vehicle':{'kind':'batmobile'}}]
try:STORY={x['location']:x for x in json.loads((ROOT/'web'/'story.json').read_text())['scenes']}
except Exception:STORY=FALLBACK
for k,v in FALLBACK.items():STORY.setdefault(k,v)

def tt(d):return np.arange(round(d*FS),dtype=np.float32)/FS

def noise(n,lo=0,hi=0):
 x=R.standard_normal(n).astype(np.float32)
 if lo and hi:typ='bandpass';cutoff=[lo,hi]
 elif lo:typ='highpass';cutoff=lo
 elif hi:typ='lowpass';cutoff=hi
 else:return x
 x=sosfilt(butter(2,cutoff,btype=typ,fs=FS,output='sos'),x).astype(np.float32);return x/max(np.std(x),1e-6)

def env(t,atk,rel):return np.maximum(0,np.minimum(np.minimum(1,t/max(atk,1e-5)),np.minimum(1,(t[-1]-t)/max(rel,1e-5)))).astype(np.float32)
def hz(n):return 440*2**((n-69)/12)
def tone(n,d,kind):
 t=tt(d);w=2*PI*hz(n)*t
 if kind=='pad':x=(.57*np.sin(w+.14*np.sin(2*PI*.52*t))+.19*np.sin(w*1.003+.6)+.14*np.sin(w*.5+.2)+.18*np.sin(w*1.999+.30*np.sin(2*PI*.31*t))+.08*np.sin(w*3.003)+.025*np.sin(w*4.99)+.016*noise(len(t),180,2400))*env(t,.65,.90)*(.8+.20*np.sin(2*PI*.27*t+1))
 elif kind=='pulse':x=(np.sin(w+1.6*np.exp(-t*12)*np.sin(w*2.003))+.22*np.sin(w*3.001)+.35*np.sin(w*.5))*np.exp(-t*5.2)*env(t,.007,.055)
 elif kind=='felt':x=(np.sin(w)+.45*np.sin(w*2.008)*np.exp(-t*4)+.19*np.sin(w*3.02)*np.exp(-t*8)+.11*np.sin(w*4.04)*np.exp(-t*17)+.18*np.sin(w*1.002+.5))*np.exp(-t*2.1)*env(t,.012,.12)
 elif kind=='bass':x=(np.sin(w)+.34*np.sin(w*2.001)+.13*np.sin(w*3.002))*env(t,.035,.16)*(.8+.20*np.sin(2*PI*1.2*t))
 elif kind=='texture':x=(.42*np.sin(w+.25*np.sin(2*PI*.4*t))+.20*np.sin(w*1.008)+.13*np.sin(w*2.013+.4)+.09*np.sin(w*2.97)+.04*noise(len(t),110,1700))*env(t,.88,.92)*(.8+.2*np.sin(2*PI*.19*t))
 else:x=(.66*np.sin(w+.9*np.sin(w))+.2*np.sin(w*2)+.09*np.sin(w*3)+.04*np.sin(w*4))*env(t,.16,.35)*(.85+.15*np.sin(2*PI*3.4*t))
 return x.astype(np.float32)
def drum(d,kind):
 t=tt(d)
 if kind=='big':p=2*PI*(46*t+61*(1-np.exp(-19*t))/19);x=.8*np.sin(p)*np.exp(-t*5.7)+.4*np.sin(p*1.44)*np.exp(-t*13)+.18*noise(len(t),70,1900)*np.exp(-t*18)+.05*noise(len(t),1800,8000)*np.exp(-t*42)
 elif kind=='knock':x=.48*np.sin(2*PI*(110*t+95*(1-np.exp(-22*t))/22))*np.exp(-t*9)+.32*noise(len(t),350,4000)*np.exp(-t*18)
 else:x=.48*noise(len(t),3800,13500)*np.exp(-t*22)+.04*np.sin(2*PI*7411*t)*np.exp(-t*30)
 return (x*env(t,.001,.04)).astype(np.float32)
def add(dst,x,sec,amp=1,pan=0):
 i=max(0,round(sec*FS));n=min(len(x),len(dst)-i)
 if n<=0:return
 ang=(max(-1,min(1,pan))+1)*PI/4;dst[i:i+n,0]+=x[:n]*amp*np.cos(ang);dst[i:i+n,1]+=x[:n]*amp*np.sin(ang)
def reverb(dst):
 wet=dst.copy()
 for delay,g in ((.071,.11),(.113,.09),(.181,.06),(.303,.045)):
  d=round(delay*FS);dst[d:]+=wet[:-d,::-1]*g
 return dst
def save(name,y,rms=.09):
 y=np.asarray(y,dtype=np.float32);y*=rms/max(float(np.sqrt(np.mean(y*y))),.00001);y*=min(1,.94/max(float(np.max(np.abs(y))),.001));f=DIR/(name+'.ogg');channels=1 if y.ndim==1 else y.shape[1]
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(FS),'-ac',str(channels),'-i','pipe:0','-c:a','libvorbis','-q:a','4',str(f)],input=y.astype('<f4').tobytes(),check=True)
 print(name,round(len(y)/FS,3),'sec',round(f.stat().st_size/1024,1),'KiB',flush=True)
SCENES=[
 ('dock',94,[(38,45,50,53,64),(34,41,46,53,64),(36,43,48,51,59),(33,40,45,49,58),(38,45,50,53,63),(39,46,51,55,61)],[62,64,61,67,65,58],.65),
 ('street',112,[(41,48,53,56,67),(39,46,51,55,65),(37,44,49,53,60),(36,43,48,52,61),(41,48,53,56,63),(43,50,55,58,66)],[65,67,64,70,68,61],.86),
 ('warehouse',102,[(35,42,47,50,61),(36,43,48,51,58),(31,38,43,46,50),(42,49,54,57,60),(35,42,47,50,59),(38,45,50,54,61)],[59,61,58,64,62,55],.72),
 ('road',135,[(38,45,50,53,64),(34,41,46,50,57),(41,48,53,56,63),(33,40,45,49,58),(39,46,51,55,62),(36,43,48,52,55)],[62,64,61,67,65,58],1),
 ('terminal',108,[(40,47,52,55,66),(36,43,48,52,59),(38,45,50,53,64),(42,49,54,57,60),(41,48,53,57,60),(35,42,47,50,58)],[64,66,63,69,67,60],.80),
 ('roof',90,[(38,45,50,53,64),(34,41,46,50,57),(41,48,53,57,60),(36,43,48,52,59),(38,45,50,53,62),(41,48,53,57,65)],[62,64,61,67,65,58],.68)]
def score(name,bpm,prog,motif,lev):
 st=STORY[name];length=float(st['end']-st['start']);beat=60/bpm;bar=4*beat;y=np.zeros((round(length*FS),2),np.float32)
 for k in range(math.ceil(length/bar)):
  sec=k*bar;frac=sec/length;ch=prog[(k//2+(1 if k>=22 else 0))%len(prog)];intensity=np.interp(frac,[0,.09,.21,.38,.48,.59,.78,.89,1],[.24,.56,.78,.93,.42,.74,1,.83,.35]);mid=st['start']+sec+bar/2;active=next((x for x in st.get('beats',[]) if x['at']<=mid<x['end']),{});cat=active.get('category','action');veh=active.get('vehicle',{}).get('kind')
  if cat=='humor':intensity*=.57
  elif cat!='action':intensity*=.61
  if veh=='batmobile':intensity=min(1.,intensity*1.14)
  if veh=='micro':intensity*=.82
  if name=='roof':
   intensity*=np.interp(frac,[0,.32,.72,1],[.9,1,1,.22]);ch=prog[-1] if frac>.86 else ch
   if length>100 and 61<=sec<181:ch=prog[(k//2+1+(k//8)%2)%len(prog)];intensity=min(1.,intensity*1.12) if cat=='action' else intensity
   if length>=300 and 181<=sec<271:ch=prog[(3+k//2+(k//6)%2)%len(prog)];intensity=min(1.,intensity*1.08) if cat=='action' else intensity*.80
  if name=='terminal':
   intensity*=np.interp(frac,[0,.22,.48,.74,1],[.63,.93,.49,.95,.58])
   # Extended platform set-piece gets its own development of the original harmony, not a loop.
   if length>100 and 48<=sec<108:ch=prog[(k//2+2+(k//6)%2)%len(prog)];intensity=min(1.,intensity*1.10) if cat=='action' else intensity
  if k%2==0:
   for j,n in enumerate(ch[1:]):add(y,tone(n,bar*2+.6,'pad'),sec+.08*j,.045*(.75+intensity)*lev,[-.62,.45,-.24,.68][j])
   add(y,tone(ch[0]-12,bar*1.65,'bass'),sec,.085*lev*(.65+intensity));add(y,tone(ch[0]+12,bar*2.05,'texture'),sec+.15,.041*lev*(.8+intensity),-.73 if k%4 else .73)
  if k%4 in (0,2) and cat=='action':
   for j,n in enumerate(ch[2:4]):add(y,tone(n,beat*2.6,'brass'),sec+beat*(.5+j*.25),.025*intensity*lev,(-1)**j*.45)
  patt=[0,1.5,2.25,3.5] if name=='road' else [0,1.75,3] if k%3==0 else [.5,2.5]
  for p in patt:add(y,tone(ch[0]+(12 if p>2.9 and k%3 else 0),beat*(.55 if p>2 else .75),'pulse'),sec+beat*p,.12*intensity*lev)
  if k%4 in (0,1) and (intensity>.35 or name=='roof'):
   for j,p in enumerate([.25,1.25,2.75,3.25] if k%4==0 else [.5,2.25,3.]):
    n=motif[(k+j*2+k//4)%len(motif)]+(12 if k%8==4 else 0);add(y,tone(n,beat*2.4,'felt'),sec+beat*p,.045*(.8+intensity*.3),(-1 if k%2 else 1)*(.18+.13*j))
  if (name!='roof' or frac<.81) and cat=='action':
   kick=[0,2.5] if k%2==0 else [.5,2,3.25]
   if name in ('road','street') and intensity>.72:kick=[0,1.5,2.5,3.5]
   for j,p in enumerate(kick):add(y,drum(.66,'big'),sec+beat*p,.21*lev*intensity*(1 if j==0 else .7),-.1 if j%2 else .07)
   if intensity>.48:
    for p in (1,3):add(y,drum(.30,'knock'),sec+beat*p,.085*lev*intensity,.28 if k%2 else -.28)
    for j,p in enumerate(np.arange(.25,4,.5)):
     if (k+j)%5:add(y,drum(.15,'hat'),sec+beat*float(p),.014*lev*intensity*(1 if j%2 else .6),(-1)**j*.66)
  if name=='terminal' and length>100 and 48<=sec<108 and cat=='action' and intensity>.48:
   add(y,drum(.36,'knock'),sec+beat*1.2,.045*intensity,(-1)**k*.6);add(y,tone(ch[3],beat*2.35,'brass'),sec+beat*2.15,.023*intensity,.4*(-1)**k)
  if name=='roof' and length>100 and 61<=sec<181 and cat=='action' and intensity>.50:
   add(y,tone(ch[1]+12,beat*2.15,'texture'),sec+.25*beat,.028*intensity,-.76);add(y,drum(.33,'knock'),sec+beat*2.75,.045*intensity,.55*(-1)**k)
  if name=='roof' and length>=300 and 181<=sec<271:
   # Intimate first-person mission development: sparse original suspense pulse, then action accents.
   add(y,tone(ch[0]-12,beat*1.7,'bass'),sec+beat*.4,.043*(.7+intensity),0)
   if cat=='action' and intensity>.52:add(y,drum(.38,'knock'),sec+beat*1.4,.046*intensity,(-1)**k*.45)
   if cat!='action':add(y,tone(motif[(k*3+1)%len(motif)],beat*1.6,'felt'),sec+beat*.35,.035,-.38)
  if name=='road' and veh=='micro':
   for j,p in enumerate((.75,2.15,3.55)):add(y,tone(ch[2]+12+(3 if j==1 else 0),beat*.8,'pulse'),sec+beat*p,.042*(.8+intensity),(-1)**j*.45)
  if k%8==7:
   for j in range(5):add(y,drum(.37,'knock'),sec+beat*(2+j*.40),(.04+j*.012)*lev*intensity,(-1)**j*.31)
 reverb(y);y*=env(tt(length),.75,1.10)[:,None];save('score_'+name,y,.090 if name!='roof' else .082)
def ambience(name):
 st=STORY[name];length=float(st['end']-st['start']);t=tt(length);n=len(t);y=np.zeros((n,2),np.float32)
 if name=='dock':
  for i in range(2):y[:,i]=.11*noise(n,80,1700)*(.6+.25*np.sin(2*PI*.15*t+i)+.1*np.sin(2*PI*.34*t))+.06*noise(n,30,100)
  for sec in (16,41,73):add(y,tone(28,3.6,'brass'),sec,.045,(-1)**int(sec)*.7)
 elif name=='street':
  for i in range(2):y[:,i]=.06*noise(n,38,300)+.045*noise(n,450,7000)*(.75+.25*np.sin(2*PI*.07*t+i))
  for j in range(10):
   d=float(R.uniform(2,6));r=tt(d);p=2*PI*(80*r+14*np.sin(PI*r/d));add(y,(np.sin(p)*.4+noise(len(r),80,900)*.22)*env(r,.65,1.1),float(R.uniform(0,94)),.046,float(R.uniform(-.9,.9)))
 elif name=='warehouse':
  for i in range(2):y[:,i]=.06*noise(n,40,400)*(.65+.25*np.sin(2*PI*.42*t+i))+.023*noise(n,800,4000)+.07*np.sin(2*PI*53*t+i*.35)*(.7+.3*np.sin(2*PI*.06*t+i))
  for j in range(12):
   r=tt(.9);add(y,(np.sin(2*PI*330*r+.25*np.sin(2*PI*7*r))+.22*noise(len(r),200,1600))*env(r,.08,.52),float(R.uniform(0,98)),.035,float(R.uniform(-.95,.95)))
 elif name=='road':
  for i in range(2):y[:,i]=.09*noise(n,45,700)*(.84+.16*np.sin(2*PI*.45*t+i))+.048*noise(n,800,5800)
  heavy=np.zeros(n,np.float32);micro=np.zeros(n,np.float32)
  for b in st.get('beats',[]):
   mode=b.get('vehicle',{}).get('kind');i=max(0,round((b['at']-st['start'])*FS));j=min(n,round((b['end']-st['start'])*FS))
   if mode=='batmobile':heavy[i:j]=1
   elif mode=='micro':micro[i:j]=1
  heavy=sosfilt(butter(1,1.9,fs=FS,output='sos'),heavy).astype(np.float32);micro=sosfilt(butter(1,1.9,fs=FS,output='sos'),micro).astype(np.float32);f=42+11*np.sin(2*PI*.035*t)+3.5*np.sin(2*PI*.18*t)-8*heavy+48*micro;p=np.cumsum(f,dtype=np.float64)*2*PI/FS;rumble=(.065*np.sin(p)+.04*np.sin(p*2)+.017*np.sin(p*3))*(1+.35*heavy-.40*micro)+micro*.024*np.sin(p*3.7);y+=rumble[:,None]
 elif name=='terminal':
  for i in range(2):y[:,i]=.055*noise(n,90,900)+.022*noise(n,1000,6200)+.045*np.sin(2*PI*(59+i*.07)*t)*(.8+.2*np.sin(2*PI*.18*t))
  for sec in ((28,52,78,104,130) if length>100 else (28,78)):
   r=tt(1.7);add(y,(np.sin(2*PI*536*r)+.65*np.sin(2*PI*734*r))*env(r,.08,1.2),sec,.018,-.63)
  if length>100:
   # Quiet platform rumble / moving metal ambience under the original terminal insert.
   for j,sec in enumerate((49.5,66.4,87.7,104.2)):
    u=tt(3.2);x=(.47*noise(len(u),50,1250)+.16*np.sin(2*PI*(51*u+7*np.sin(PI*u/3.2))))*env(u,.45,.95);add(y,x,sec,.040,(-1)**j*.6)
 else:
  for i in range(2):y[:,i]=.09*noise(n,75,2400)*(.57+.3*np.sin(2*PI*.12*t+i)+.12*np.sin(2*PI*.31*t))+.035*noise(n,35,180)
  for sec in ((22,66,104,141,178) if length>100 else (22,66)):add(y,tone(34,3,'brass'),sec,.016,.8)
  if length>100:
   for j,sec in enumerate((62,86,109,137,159,179,193,215,238,261,283) if length>=300 else (62,86,109,137,159,179)):
    u=tt(4.0);x=(.56*noise(len(u),110,3300)+.13*noise(len(u),40,110))*env(u,.55,1.1);add(y,x,sec,.040,(-1)**j*.77)
 rain={'dock':.028,'street':.036,'warehouse':.008,'road':.031,'terminal':.010,'roof':.042}[name]
 for i in range(2):y[:,i]+=rain*noise(n,2400,12300)*(.73+.20*np.sin(2*PI*.18*t+i)+.07*np.sin(2*PI*.43*t))
 for j in range(round((60 if name in ('dock','street','roof') else 20)*length/100)):
  d=float(R.uniform(.045,.15));u=tt(d);add(y,noise(len(u),650,9200)*np.exp(-u*30)*env(u,.001,.02),float(R.uniform(0,length-.2)),rain*.7,float(R.uniform(-1,1)))
 y*=env(t,.30,.40)[:,None];save('amb_'+name,y,.038 if name!='road' else .046)
LENS={'metal_rattle':.92,'cart_roll':1.72,'gate_slide':1.85,'batmobile_accel':3.35,'scooter_motor':2.05,'gyro_roll':1.85,'wheel_gravel':.88,'comic_bump':.64,'vault':.77,'strike':.45,'burst':.6,'impact':.52,'pass':.54,'thud':1.12,'foot':.28,'chase':1.2,'vehicle':2.8,'door':1.1,'alarm':1.65,'wind':2.1,'transition':1.8,'choice_open':.44,'choice_commit':.34}
def fx(kind,i):
 r=i+1;d=LENS[kind]*(1+(i-1)*.07);t=tt(d);n=len(t)
 if kind=='metal_rattle':
  # Brief staged bench/metal resonance, separate from the soft cinematic impact.
  x=.34*noise(n,240,4700)*env(t,.025,.3)
  for hit in (.06,.19,.33):
   u=np.maximum(0,t-hit);x+=(t>=hit)*(.24*np.sin(2*PI*(312+r*34)*u)+.14*np.sin(2*PI*(673+r*21)*u))*np.exp(-u*15)
 elif kind=='cart_roll':
  # Theatrical trolley rolling across a station floor: soft rolling texture and sparse original metallic taps.
  x=.50*noise(n,130,3200)*env(t,.15,.35)*(.55+.45*np.maximum(0,np.sin(2*PI*(7+r)*t)));
  for hit in (.18,.44,.81,1.15):
   u=np.maximum(0,t-hit);x+=(t>=hit)*(.12*np.sin(2*PI*(392+21*r)*u)+.09*np.sin(2*PI*733*u))*np.exp(-u*16)
 elif kind=='gate_slide':
  # Fictional station shutter rumble and metallic settling sound, independent sample-free Foley.
  x=(.48*noise(n,85,2200)+.16*np.sin(2*PI*(91*t+5*np.sin(PI*t/d)))+.13*np.sin(2*PI*(280*t+.3*np.sin(2*PI*4*t))))*env(t,.22,.52);u=np.maximum(0,t-1.10);x+=(t>=1.10)*(.25*np.sin(2*PI*75*u)+.18*noise(n,200,2600))*np.exp(-u*10)
 elif kind=='batmobile_accel':f=40+53*np.sin(PI*t/(d*1.7));w=2*PI*np.cumsum(f,dtype=np.float64)/FS;x=(.69*np.sin(w)+.36*np.sin(w*2)+.16*np.sin(w*3)+.19*noise(n,75,1700))*env(t,.22,.52)+.18*noise(n,1600,6500)*env(t,.48,.65)
 elif kind=='scooter_motor':f=108+42*np.sin(PI*t/d);w=2*PI*np.cumsum(f,dtype=np.float64)/FS;x=(.48*np.sin(w)+.23*np.sin(w*2.08)+.12*np.sin(w*3.1)+.14*noise(n,450,4600))*env(t,.12,.32)
 elif kind=='gyro_roll':f=85+16*np.sin(2*PI*1.8*t)+31*np.sin(PI*t/d);w=2*PI*np.cumsum(f,dtype=np.float64)/FS;x=(.48*np.sin(w)+.22*np.sin(w*2.35)+.17*noise(n,260,5200))*env(t,.19,.40)
 elif kind=='wheel_gravel':x=(.62*noise(n,280,8300)+.18*noise(n,70,300))*env(t,.075,.28)*(.55+.45*np.maximum(0,np.sin(2*PI*(8+r)*t)))
 elif kind=='comic_bump':x=.55*np.sin(2*PI*(52*t+39*(1-np.exp(-21*t))/21))*np.exp(-t*12)+.26*noise(n,120,1900)*np.exp(-t*16)+.19*np.sin(2*PI*(380*t+24*np.sin(PI*t/d)))*env(t,.035,.25)
 elif kind=='vault':u=np.maximum(0,t-.49);x=.55*noise(n,230,5400)*np.exp(-((t-.23)/.17)**2)+(t>=.49)*(.37*np.sin(2*PI*(58*u+47*(1-np.exp(-19*u))/19))*np.exp(-u*16)+.28*noise(n,90,1200)*np.exp(-u*12))
 elif kind=='strike':x=.50*noise(n,160,4100)*np.exp(-((t-.155)/.070)**2)+.20*noise(n,75,750)*np.exp(-t*11)+.14*np.sin(2*PI*(95*t+15*np.sin(PI*t/d)))*env(t,.07,.15)
 elif kind=='burst':x=.77*noise(n,230,11000)*np.exp(-t*(16+r*2))+.59*np.sin(2*PI*(54*t+116*(1-np.exp(-t*31))/31))*np.exp(-t*10)+.11*noise(n,250,2200)*np.exp(-t*3.7)
 elif kind=='impact':x=.52*noise(n,200,6000)*np.exp(-t*21)+.52*np.sin(2*PI*(66*t+105*(1-np.exp(-t*25))/25))*np.exp(-t*11)+.14*np.sin(2*PI*(428+r*58)*t)*np.exp(-t*14)
 elif kind=='pass':x=noise(n,300,7400)*np.exp(-((t-.21)/.095)**2)+.06*np.sin(2*PI*(202*t+55*np.sin(PI*t/d)))*env(t,.12,.17)
 elif kind=='thud':x=drum(d,'big')+.11*noise(n,40,500)*np.exp(-t*4)+.04*noise(n,700,4000)*np.exp(-t*3)
 elif kind=='foot':x=.54*noise(n,90,1600)*np.exp(-t*19)+.30*np.sin(2*PI*(43*t+89*(1-np.exp(-t*38))/38))*np.exp(-t*15)+.15*noise(n,700,5000)*np.exp(-t*24)
 elif kind=='chase':x=.55*noise(n,100,4300)*np.exp(-((t-.53)/.29)**2)+.34*np.sin(2*PI*(73*t+6*np.sin(2*PI*.67*t)))*env(t,.17,.35)
 elif kind=='vehicle':f=41+12*r+48*np.sin(PI*t/d);w=2*PI*np.cumsum(f,dtype=np.float64)/FS;x=(np.sin(w)*.68+.37*np.sin(w*2)+.2*np.sin(w*3)+.15*noise(n,80,1400))*env(t,.27,.68)
 elif kind=='door':x=(.34*noise(n,280,4300)+.24*np.sin(2*PI*(380*t+11*np.sin(2*PI*5*t))))*env(t,.04,.45)+.50*np.sin(2*PI*(69*t+70*(1-np.exp(-t*21))/21))*np.exp(-t*10)
 elif kind=='alarm':x=(.52*np.sin(2*PI*(488+35*r)*t)+.24*np.sin(2*PI*(570+38*r)*t))*env(t,.06,.24)*(.25+.75*np.maximum(0,np.sin(2*PI*1.45*t)))
 elif kind=='wind':x=noise(n,150,3600)*env(t,.45,.68)*(.8+.2*np.sin(2*PI*1.25*t))
 elif kind=='transition':x=(.6*noise(n,65,2200)+.20*np.sin(2*PI*(38*t+12*np.sin(PI*t/d))))*env(t,.35,.95)+.48*np.sin(2*PI*(53*t+70*(1-np.exp(-13*t))/13))*np.exp(-t*4)
 elif kind=='choice_open':x=tone(67,d,'felt')+.36*tone(74,d,'felt')
 else:x=tone(64,d,'felt')+.33*tone(71,d,'felt')
 x=np.asarray(x,dtype=np.float32)*env(t,.002,.055);y=np.zeros((n,2),np.float32);add(y,x,0,.92)
 for delay,g,pan in ((.035,.13,-.58),(.061,.10,.55),(.12,.06,-.73)):add(y,x,delay,g,pan)
 return y
if __name__=='__main__':
 import sys
 mode=sys.argv[1:] or ['fx','beds']
 if 'fx' in mode or 'terminalfx' in mode:
  for kind in (LENS if 'fx' in mode else ('metal_rattle','cart_roll','gate_slide')):
   for i in range(1 if kind.startswith('choice') else 3):
    label=f'fx_{kind}_{i}';R=np.random.default_rng(20261226+zlib.crc32(label.encode()));save(label,fx(kind,i),.14 if kind not in ('metal_rattle','cart_roll','gate_slide','scooter_motor','gyro_roll','wheel_gravel','comic_bump','vault','strike','foot','wind','choice_open','choice_commit') else .09)
 if 'beds' in mode or any(k in mode for k in LOC):
  for scene in [x for x in SCENES if 'beds' in mode or x[0] in mode]:
   R=np.random.default_rng(20261226+zlib.crc32(('score_'+scene[0]).encode()));score(*scene);R=np.random.default_rng(20261226+zlib.crc32(('amb_'+scene[0]).encode()));ambience(scene[0])
