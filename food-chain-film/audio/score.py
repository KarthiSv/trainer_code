"""Soundtrack: synthesised score, plus recorded sound effects from audio/sfx when they are there (see README). Usage: score.py out.wav"""
import numpy as np, sys, os, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; DUR=46.0; N=int(SR*DUR); rng=np.random.default_rng(4); T=np.arange(N)/SR
L=np.zeros(N); R=np.zeros(N); WL=np.zeros(N); WR=np.zeros(N)   # dry bus, reverb send
EV=dict(cell=5.2,flea=11.2,minnow=17.0,strike=21.25,breach=22.57,roar=28.6,wipe=34.1,scoop=41.4,sip=44.2)
def bp(x,lo,hi,o=2):
    return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def add(x,t,g=1,pan=0,wet=.25):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; a=(pan+1)*np.pi/4; l,r=np.cos(a)*g*1.41,np.sin(a)*g*1.41
    L[i:i+len(x)]+=x*l; R[i:i+len(x)]+=x*r; WL[i:i+len(x)]+=x*l*wet; WR[i:i+len(x)]+=x*r*wet
def tt(d): return np.arange(int(d*SR))/SR
def env(d,a,r): t=tt(d); return np.clip(t/a,0,1)**1.5*np.clip((d-t)/r,0,1)**1.5
def ss(a,b,x): y=np.clip((x-a)/(b-a),0,1); return y*y*(3-2*y)
def noise(d): return rng.standard_normal(int(d*SR))
mf=lambda m:440*2**((m-69)/12)
# ---- recorded effects: own library + ElevenLabs (el-*). A missing file falls back to the synthesised sound.
SFX=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sfx'); has=lambda n: os.path.exists(os.path.join(SFX,n))
def smp(n,a=0,b=None):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',os.path.join(SFX,n),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
    x=x[int(a*SR):int(b*SR) if b else None].copy(); x/=np.abs(x).max(); k=min(len(x)//4,int(.03*SR)); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k); return x
def put(n,t,g,pan=0,wet=.25,a=0,b=None,lo=35,hi=18000,fi=0,fo=0):
    if not has(n): return
    x=bp(smp(n,a,b),lo,hi); q=tt(len(x)/SR+.01)[:len(x)]
    if fi: x*=np.clip(q/fi,0,1)
    if fo: x*=np.clip((len(x)/SR-q)/fo,0,1)
    add(x,t,g,pan,wet)
kr=.22 if has('el-roar.mp3') else 1; kw=.5 if has('el-wade.mp3') else 1; ks=.35 if has('el-sip.mp3') else 1; ku=.55 if has('riser.mp3') else 1
put('underwater.mp3',0,.14,-.3,.2,48,64.5,lo=90,fi=1,fo=3); put('underwater.mp3',13.5,.17,.3,.2,6,15.2,lo=90,fi=3,fo=.4)
put('deepwhoosh.wav',EV['cell']-.97,.10); put('bubbles.mp3',EV['flea']-1.14,.16); put('bubbles.mp3',EV['minnow']-1.14,.30); put('impact-sub-drop.mp3',EV['minnow'],.16)
put('impact-sub-drop.mp3',EV['strike'],.20,0,.2,0,1.6,fo=1); put('deepwhoosh.wav',EV['breach']-.97,.22)
put('wind.mp3',22.5,.13,0,.3,2,14.2,lo=90,fi=.3,fo=1.2)
for t,g,p in((23.55,.05,.4),(24.35,.035,.2),(25.1,.025,.5)): put('water-drop.mp3',t,g,p,.6,0,1.3)
put('el-wade.mp3',24.75,.34,.35,.35); put('el-roar.mp3',27.95,.50,.2,.45)
put('riser.mp3',EV['wipe']-3.6,.20,0,.3,lo=45); put('impact-sub-drop.mp3',EV['wipe']+.1,.14,0,.3); put('el-sip.mp3',EV['sip']-.76,.16,0,.2,lo=150)
# ---- pads: harmony rises with scale. D minor world -> D major table
def pad(notes,t0,t1,g,cut,a=2.,r=2.5,wet=.6):
    d=t1-t0+r; t=tt(d); 
    for k,m in enumerate(notes):
        for side in(-1,1):
            f=mf(m); x=np.zeros_like(t)
            for h in range(1,7):
                det=1+side*.0016*h**.5+.0009*np.sin(2*np.pi*(.11+.03*k)*t+k*2+side)
                x+=np.sin(2*np.pi*f*h*np.cumsum(det)/SR+rng.random()*6)/h**1.7
            x=lp(x,cut); add(x*env(d,a,r)*g,t0,1,side*.6,wet)
pad([38,50,57,65],0,5.6,.050,900); pad([36,48,55,64,67],5.2,11.4,.045,1000); pad([34,46,53,62,65],11,17.2,.05,1200)
pad([31,43,50,58,62,67],16.8,22.1,.052,1300); pad([33,45,52,57,64],21.2,22.6,.04,1400,.8,.8)
pad([38,50,57,62,66,69],22.55,28.0,.060,2400,.5); pad([34,41,46,53,58,62],27.4,32.6,.075,1900,.6)
pad([36,48,55,60,64,67],32.0,34.8,.055,2200,1.); pad([31,43,50,59,62,66],34.4,38.8,.045,1500); pad([33,45,52,57,61,64],38.2,41.4,.045,1500,1.5); pad([38,45,50,57,62,66,69],41,46,.055,1700,1.2,3.2)
# sub drone falling as the world grows
f=np.interp(T,[0,10,22,30,34,46],[73.4,65.4,49,43.6,49,36.7]); sub=np.sin(2*np.pi*np.cumsum(f)/SR)*np.interp(T,[0,2,20,23,30,34,37,46],[0,.05,.08,.05,.12,.08,.03,.02]); add(sub,0,1,0,.05)
# ---- plucked music-box / marimba melody, one motif at each scale (octave falls)
def pluck(m,t,g,pan=0,dec=1.6,bright=1.):
    d=dec*2; x=tt(d); f=mf(m); y=np.sin(2*np.pi*f*x)*np.exp(-x*3/dec)+.35*bright*np.sin(2*np.pi*f*3.98*x)*np.exp(-x*9/dec)+.12*bright*np.sin(2*np.pi*f*9.1*x)*np.exp(-x*22/dec)
    add(y*np.clip(x/.002,0,1),t,g,pan,.7)
mot=[0,7,12,14,17,14,12,7]; 
def motif(root,t0,t1,step,g,scale=mot,dec=1.6,br=1.):
    t=t0;i=0
    while t<t1: pluck(root+scale[i%len(scale)],t+rng.normal(0,.006),g*(1 if i%4==0 else .7),.5*np.sin(i*1.7),dec,br); t+=step;i+=1
motif(74,.6,5.0,.42,.050); motif(72,5.6,11,.42,.045,[0,7,12,16,14,12,7,4]); motif(70,11.5,16.8,.42,.042,[0,7,12,14,16,14,12,7],1.4,.7); motif(67,17.4,21,.42,.045,[0,7,10,14,15,14,10,7],1.4,.6)
motif(62,23.2,27.4,.42,.050,[0,7,12,16,19,16,12,7],2.,.8); motif(67,35.2,38.4,.42,.045,[0,4,7,11,12,11,7,4],1.8,.6); motif(69,38.4,41.4,.42,.045,[0,4,7,12,16,12,7,4],1.8,.6); motif(62,41.6,44.6,.42,.05,[0,4,7,12,16,19,16,12],2.2,.6)
for m,p in((50,0),(62,-.4),(66,.4),(69,0),(74,.2)): pluck(m,45.0,.055,p,3.)
# ---- ambiences
u=lp(noise(DUR),320)*2.2*np.interp(T,[0,3,20,22.3,22.6],[.05,.05,.075,.085,0]); add(u,0,1,-.4,.1); u=lp(noise(DUR),260)*2.4*np.interp(T,[0,3,20,22.3,22.6],[.05,.05,.075,.085,0]); add(u,0,1,.4,.1)
for s in(-.6,.6):
    w=bp(noise(DUR),300,2200)*(.6+.4*np.sin(2*np.pi*.13*T+s*4))*np.interp(T,[0,22.5,22.8,31,34,35],[0,0,.028,.03,.02,0]); add(w,0,1,s,.2)      # lake and wind
    w=bp(noise(DUR),120,700)*np.interp(T,[0,35,37,46],[0,0,.012,.012]); add(w,0,1,s,.2)                                                              # room tone
# micro-world: ciliary clicks
for i in range(90):
    t=rng.uniform(.2,10.5); d=.02+.03*rng.random(); x=tt(d); f=rng.uniform(1400,4200); add(np.sin(2*np.pi*f*x*(1+x*6))*np.exp(-x*140),t,rng.uniform(.004,.018),rng.uniform(-.9,.9),.7)
def bubble(t,f,g,pan): 
    d=.05+30/f; x=tt(d); add(np.sin(2*np.pi*f*(x+x*x*5.5))*np.exp(-x*(f/28))*np.clip(x/.002,0,1),t,g,pan,.4)
def bubbles(t,n,spread,fl,fh,g):
    for i in range(n): bubble(t+rng.random()**1.6*spread,rng.uniform(fl,fh),g*rng.uniform(.3,1),rng.uniform(-.7,.7))
for i in range(40): bubble(rng.uniform(1,22),rng.uniform(300,1300),.018,rng.uniform(-.8,.8))
# ---- the gulps. each lower and heavier than the last
def gulp(t,f,g,size):
    x=tt(.45); add(np.sin(2*np.pi*np.cumsum(f*(.55+1.3*np.exp(-x*16)))/SR)*np.exp(-x*9)*np.clip(x/.004,0,1),t,g,0,.35)
    k=noise(.28); y=tt(.28); add(bp(k,f*2,f*7)*np.exp(-y*20),t-.01,g*.7,0,.3)
    s=noise(.9); z=np.linspace(0,1,len(s)); add(bp(s,150,1800)*z**3*(1-ss(.95,1,z)),t-.9,g*.33*size,0,.3)   # suction before it
gulp(EV['cell'],520,.10,.6); bubbles(EV['cell'],10,.6,900,2400,.03)
gulp(EV['flea'],250,.22,1); bubbles(EV['flea'],22,1.,500,1700,.05)
gulp(EV['minnow'],120,.42,1.2); bubbles(EV['minnow'],45,1.6,240,1100,.08)
x=tt(1.2); add(np.sin(2*np.pi*np.cumsum(38+50*np.exp(-x*9))/SR)*np.exp(-x*3.2),EV['minnow'],.42,0,.2)
# ---- heron strike, thrash, breach
x=tt(.5); add(bp(noise(.5),200,5000)*np.exp(-x*13),EV['strike']-.06,.34,-.1,.4); x=tt(.9); add(np.sin(2*np.pi*np.cumsum(55+90*np.exp(-x*14))/SR)*np.exp(-x*5),EV['strike']-.04,.45,0,.2); bubbles(EV['strike']-.1,80,1.4,300,1500,.07)
def splash(t,g,lo=500,hi=9000,d=1.6,pan=0):
    x=tt(d); add(bp(noise(d),lo,hi)*(np.clip(x/.03,0,1)*np.exp(-x*3.4)),t,g,pan,.45); add(lp(noise(d),500)*np.clip(x/.02,0,1)*np.exp(-x*6),t,g*1.6,pan,.2)
splash(EV['breach']-.12,.34,400,9000,2.2); 
for i in range(70): t=22.75+rng.random()**1.3*3.2; bubble(t,rng.uniform(900,3000),.022,rng.uniform(-.8,.8))
for i in range(9): t=22.65+i*.19; x=tt(.12); add(bp(noise(.12),300,3500)*np.exp(-x*34),t,.10,.35,.4)     # fish slapping
def flap(t,g):
    x=tt(.3); add(bp(noise(.3),90,900)*np.sin(np.pi*x/.3)**2,t,g,-.35,.35)
for i in range(6): flap(21.6+i*1.208/1,.16-.015*i)
for i in range(8): flap(27.4+i*.698,.17)
def croak(t,g): 
    x=tt(.42); p=np.cumsum(205-60*x)/SR; y=np.sign(np.sin(2*np.pi*p))*(.6+.4*rng.standard_normal(len(x))); add((bp(y,500,1600)+.5*bp(y,1900,3000))*np.sin(np.pi*x/.42)**.6,t,g,-.35,.6)
croak(25.3,.05); croak(27.75,.12); croak(28.3,.09)
def bird(t,f,g,pan):
    for j in range(rng.integers(2,5)): x=tt(.11); add(np.sin(2*np.pi*np.cumsum(f*(1+.18*np.sin(2*np.pi*(9+j)*x)))/SR)*np.sin(np.pi*x/.11)**2,t+j*.15,g,pan,1.)
for t,f,p in((23.7,3300,.7),(24.6,2700,-.8),(25.4,3600,.4),(26.4,3000,.8)): bird(t,f,.016,p)
# ---- bear: steps in water, then roar
for i in range(8): t=25.2+i*.604*.95; splash(t,(.05+.022*i)*kw,250,5000,.7,.4); x=tt(.4); add(np.sin(2*np.pi*np.cumsum(42+40*np.exp(-x*22))/SR)*np.exp(-x*10),t,.12+.035*i,.2,.2)
splash(28.35,.36,250,8000,2.,.25)
d=2.9; x=tt(d); f0=np.interp(x,[0,.35,1.4,d],[68,98,86,52])*(1+.05*lp(rng.standard_normal(len(x)),25)*12); ph=np.cumsum(f0)/SR; saw=2*(ph%1)-1; am=.55+.45*np.sign(np.sin(2*np.pi*np.cumsum(27+6*np.sin(x*5))/SR)); am=lp(am,90)
src=saw*am+.55*rng.standard_normal(len(x))*(.4+.6*am); ro=1.2*bp(src,230,620)+.8*bp(src,780,1500)+.25*bp(src,2200,3600)+.9*lp(src,190); ro=np.tanh(ro*1.6); add(ro*np.interp(x,[0,.12,.5,1.6,d],[0,.8,1,.65,0]),27.95,.34*kr,.2,.5)
# ---- crane-up: riser, steam wipe
x=tt(4.); z=x/4; n=noise(4.); add((bp(n,250,1400)*z**2.2+bp(n,1500,7000)*z**4*.8)*(1-ss(.93,1,z)),30.2,.16*ku,-.3,.5); n=noise(4.); add((bp(n,250,1400)*z**2.2+bp(n,1500,7000)*z**4*.8)*(1-ss(.93,1,z)),30.2,.16*ku,.3,.5)
x=tt(3.2); add(hp(noise(3.2),2500)*np.interp(x,[0,.5,1.1,3.2],[0,1,.4,0]),33.4,.045,.2,.4); add(hp(noise(3.2),3000)*np.interp(x,[0,.6,1.,3.2],[0,1,.4,0]),33.4,.045,-.2,.4)
# ---- table: simmer, crackle, cutlery, murmur
for i in range(60): bubble(rng.uniform(35,41),rng.uniform(500,1500),.012,rng.uniform(-.4,.4))
for i in range(40): t=rng.uniform(37.5,45.8); x=tt(.006); add(hp(noise(.006),2500)*np.exp(-x*700),t,rng.uniform(.01,.04),rng.choice([-.4,.4]),.3)
def clink(t,f,g,pan):
    x=tt(1.3); y=sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*q) for r,a,q in((1,1,5),(2.76,.6,8),(5.4,.35,13),(8.9,.2,20))); add(y*np.clip(x/.0008,0,1),t,g,pan,.5)
clink(EV['scoop']-.12,1900,.05,-.1); clink(EV['scoop']+.35,2350,.035,-.05); clink(39.2,2900,.018,.7); clink(43.1,2500,.016,-.7); clink(43.35,3100,.012,.6)
x=tt(.5); add(bp(noise(.5),900,3200)*np.interp(x,[0,.3,.42,.5],[0,1,.7,0])**1.5,EV['sip']+.05,.07*ks,0,.25)   # the sip: same suction gesture as every gulp
gulp(EV['sip']+.62,190,.10,0)
def hum(t,f,d,g,pan):
    x=tt(d); ff=f*(1+.05*np.sin(2*np.pi*1.1*x+pan)+.012*np.sin(2*np.pi*5.2*x)); p=np.cumsum(ff)/SR; s=2*(p%1)-1; add((bp(s,240,520)+.35*bp(s,850,1300))*np.sin(np.pi*x/d)**.7,t,g,pan,.35)
hum(44.95,176,.75,.075,0); hum(40.1,120,.5,.022,-.7); hum(40.65,112,.35,.02,-.7); hum(42.7,260,.3,.018,.7); hum(43.0,300,.35,.018,.7)
# ---- reverb: water-ish and dark below, open above, small room at the end
def ir(d,cut,seed):
    r=np.random.default_rng(seed); n=int(d*SR); return lp(r.standard_normal(n)*np.exp(-np.arange(n)/SR*6.9/d),cut)*.035
regions=((0,22.57,3.4,1800),(22.57,34.6,3.8,5200),(34.6,46,1.5,3600))
for a,b,d,c in regions:
    w=ss(a-.12 if a else -1,a+.12 if a else -.5,T)*(1-(ss(b-.12,b+.12,T) if b<46 else 0))
    L+=fftconvolve(WL*w,ir(d,c,1))[:N]; R+=fftconvolve(WR*w,ir(d,c,2))[:N]
# below water: roll off highs until the breach
wet=1-ss(22.5,22.64,T); L=L*(1-wet)+lp(L,3800)*wet; R=R*(1-wet)+lp(R,3800)*wet
M=np.stack([L,R],1); M=sosfilt(butter(2,28,'high',fs=SR,output='sos'),M,axis=0)
lev=np.sqrt(np.convolve((M**2).mean(1),np.ones(9600)/9600,'same')); M*=(np.maximum(lev,.012)/.1)[:,None]**-.35   # gentle levelling
M*=(ss(0,.25,T)*(1-ss(45.2,45.98,T)))[:,None]; M/=np.percentile(np.abs(M),99.9)/.62; M=np.tanh(M*1.05)*.89
wavfile.write(sys.argv[1],SR,(M*32767).astype(np.int16)); print('peak',np.abs(M).max(),'rms/s',np.round(np.sqrt((M[:SR*46].reshape(46,SR,2)**2).mean((1,2))),3))
