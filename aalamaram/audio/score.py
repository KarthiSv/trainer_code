"""Aalamaram: score, sound effects and mix. Every sound except the voice is computed here."""
import numpy as np, json, os, sys
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from scipy.io import wavfile
SR=48000; DUR=108.0; N=int(SR*DUR); H=os.path.dirname(os.path.abspath(__file__)); rng=np.random.default_rng(4)
SA=146.83  # D3
def buf(): return np.zeros((N,2))
def ss(a,b,t): x=np.clip((t-a)/(b-a),0,1); return x*x*(3-2*x)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x,axis=0)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x,axis=0)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x,axis=0)
def add(B,t,x,g=1.,pan=0.):
    i=int(t*SR)
    if i>=N or i<0: return
    x=x[:N-i]; a=(pan+1)*np.pi/4; B[i:i+len(x),0]+=x*g*np.cos(a)*1.2; B[i:i+len(x),1]+=x*g*np.sin(a)*1.2
def auto(pts): return np.interp(np.arange(N)/SR,[p[0] for p in pts],[p[1] for p in pts])
# just-intonation Mohanam (S R2 G3 P D2): a warm Tamil pentatonic
R={'S':1,'R':9/8,'G':5/4,'P':3/2,'D':5/3}
def f(n):  # 'S','G+','P-'
    return SA*2*R[n[0]]*2.**(n.count('+')-n.count('-'))
# ---------------- instruments
def pluck(fr,d=3.,bright=.6,slide=0,vib=0):      # veena: additive string, plucked off-centre, buzzing bridge
    n=int(d*SR); t=np.arange(n)/SR; fm=fr*(2**(slide/12*np.exp(-t*16)))*(1+vib*np.sin(2*np.pi*5.1*t)*ss(.15,.6,t)); ph=2*np.pi*np.cumsum(fm)/SR; x=np.zeros(n)
    for k in range(1,26):
        if fr*k>9000: break
        a=abs(np.sin(np.pi*k*.13))/k**(1.25-.5*bright); dec=(1.1+.22*k)*(fr/220)**.35
        x+=a*np.sin(ph*k*(1+2e-5*k*k)+k)*np.exp(-t*dec)*(1-np.exp(-t*(900/(1+.35*k))))
    x+=bp(rng.standard_normal(n),900,4200)*np.exp(-t*180)*.10
    return x*np.minimum(1,(n-np.arange(n))/(.1*SR))*.55
def tanp(fr,d=5.):                              # tanpura: harmonics bloom one after another
    n=int(d*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for k in range(1,30):
        if fr*k>7000: break
        c=.10*k**.62; x+=np.sin(2*np.pi*fr*k*t+k*k)*(1/k**.75)*np.exp(-t*(.55+.045*k))*np.exp(-((t-c)/(.35+.8/k**.3))**2*.6)*(1-np.exp(-t*60))
    return x*np.minimum(1,(n-np.arange(n))/(.4*SR))*.22
def flute(notes,d_end=.3):                      # bansuri: [(note,start,dur)] legato with glides and breath
    T=max(s+d for _,s,d in notes)+d_end; n=int(T*SR); t=np.arange(n)/SR; lf=np.zeros(n); amp=np.zeros(n); lf[:]=np.log(f(notes[0][0]))
    for a,s,d in notes:
        lf=np.where(t>=s,np.log(f(a)),lf); amp+=ss(s-.02,s+.13,t)*(1-ss(s+d-.10,s+d+.10,t))
    k=np.hanning(int(.10*SR)); k/=k.sum(); p=len(k)//2; lf=np.convolve(np.pad(lf,p,'edge'),k,'same')[p:p+n]; amp=np.clip(amp,0,1); amp=np.convolve(amp,k,'same')
    vb=.006*np.sin(2*np.pi*5.0*t+np.sin(t*2))*ss(.2,.7,np.mod(t,1.6)); ph=2*np.pi*np.cumsum(np.exp(lf+vb))/SR
    x=np.sin(ph)+.34*np.sin(2*ph+.4)+.13*np.sin(3*ph)+.05*np.sin(4*ph); br=bp(rng.standard_normal(n),1200,5200)*.16
    return (x*(1+.10*np.sin(2*np.pi*4.9*t))+br)*amp*.30
def pad(fr,d,bright=1.):                        # soft bowed strings
    n=int(d*SR); t=np.arange(n)/SR; o=np.zeros((n,2))
    for c in range(2):
        for j in range(3):
            dt=1+(j-1)*.0028+(c-.5)*.0012; p=rng.random()*6.28; vb=.0025*np.sin(2*np.pi*(4.6+.3*j)*t+p); ph=2*np.pi*fr*dt*(t+np.cumsum(vb)/SR)+p
            for k in range(1,11):
                if fr*k>6500: break
                o[:,c]+=np.sin(ph*k+k*p)/k**(1.75-.35*bright)
    e=np.minimum(1,t/min(1.8,d*.4))*np.minimum(1,(d-t)/min(2.2,d*.4)); return o*(np.sin(e*np.pi/2)**2)[:,None]*.07
def thom(g=1.,fr=73.4):                         # mridangam bass side
    n=int(.7*SR); t=np.arange(n)/SR; return g*(np.sin(2*np.pi*(fr*t+ (fr*.35/22)*(1-np.exp(-22*t))))*np.exp(-t*6.5)+.12*lp(rng.standard_normal(n),900)*np.exp(-t*70))
def nam(g=1.,fr=293.66):                        # ringing treble side
    n=int(.4*SR); t=np.arange(n)/SR; x=sum(a*np.sin(2*np.pi*fr*k*t)*np.exp(-t*d) for k,a,d in((1,.5,13),(2,.7,11),(3,.4,16),(4.03,.2,24))); return g*(x+.25*bp(rng.standard_normal(n),1500,6000)*np.exp(-t*160))*.45
def tik(g=1.):
    n=int(.12*SR); t=np.arange(n)/SR; return g*(bp(rng.standard_normal(n),900,4500)*np.exp(-t*75)+.4*np.sin(2*np.pi*620*t)*np.exp(-t*60))*.6
def bell(fr,d=5.):
    n=int(d*SR); t=np.arange(n)/SR; return sum(a*np.sin(2*np.pi*fr*k*t)*np.exp(-t*q) for k,a,q in((.5,.4,.5),(1,1,.8),(1.19,.35,1.1),(1.56,.3,1.5),(2,.5,1.7),(2.66,.25,2.6),(3.76,.12,4)))*.25*(1-np.exp(-t*700))
# ---------------- music
M=buf(); BEAT=60/76
# tanpura drone Pa Sa Sa sa, all through
i=0;t=.2
while t<105.5:
    for n,fr in enumerate((SA*.75,SA,SA,SA*.5)): add(M,t+n*.95,tanp(fr*(1+.0007*(n-1)),5.2),.62,(-.35,.2,-.1,.3)[n])
    t+=4.2
def P(t0,s,g=.5,pan=0.,step=BEAT/2,**k):   # veena phrase: 'S . G P , D' ('.' rest)
    for i,n in enumerate(s.split()):
        if n!='.': add(M,t0+i*step+rng.normal(0,.006),pluck(f(n.rstrip('~')),3.2,slide=-2 if '~' in n else 0,vib=.004 if '~' in n else 0,**k),g*rng.uniform(.85,1.05),pan+rng.uniform(-.1,.1))
def F(t0,s,g=.5,pan=.15,u=BEAT):
    L=[];x=0
    for q in s.split():
        n,d=q.split(':'); d=float(d)*u
        if n!='.': L.append((n,x+.03,d-.02))
        x+=d
    add(M,t0,flute(L),g,pan)
def C(t0,d,notes,g=.8,b=1.):
    for k,n in enumerate(notes.split()):
        x=pad(f(n),d,b); j=int(t0*SR); x=x[:max(0,N-j)]; M[j:j+len(x)]+=x*g
# 0-15 one cell: single glassy notes, one per division, each division adds a voice
for t0,n in((.6,'S+'),(3.4,'P+'),(5.6,'G+')): add(M,t0,bell(f(n)*2,5),.16,rng.uniform(-.4,.4))
D=[(7.6,'S G'),(9.3,'P D'),(10.8,'S+ R+'),(12,'G+ P+'),(13,'D+ S++'),(13.9,'R++ G++'),(14.8,'P++ G++'),(15.7,'S+ P+ S++')]
for t0,ns in D:
    for k,n in enumerate(ns.split()): add(M,t0+k*.16,pluck(f(n),3.5,.7),.42,-.3+.6*k); add(M,t0+k*.16,bell(f(n)*2,4),.10,.3-.6*k)
C(0,9,'S- P-',.55,.3);C(7.6,9,'S- S P-',.6,.4);C(15,11,'D- S G-',.65,.5)
# 16-30 the seed waits
P(18.0,'S . . G~ . . P . . . D . P~ . . .',.42,-.2);C(25,8,'P-- P- R',.6,.4);P(25.8,'G . R~ . S . . .',.40,.1)
# 30-40 root
C(32,8,'S- P- G',.7,.5);P(30.2,'S- . P- . S . R . G~ . R . S . P- .',.46,-.15);P(36.9,'D- . S . R . G .',.46,.15)
# 40.5 light: bloom
C(40.2,8.3,'S- S G P S+',.95,1.);add(M,40.5,bell(f('S+'),7),.30);F(41.2,'P:1 D:.5 S+:2.5 D:.5 P:1 G:2',.34);P(44.5,'S G P S+ D P G R',.40,-.2)
# 48-54 childhood: play, percussion enters
C(47.7,7.4,'P- S G D',.75,.8);P(47.9,'G P D S+ . D P G R G P D S+~ . . .',.44,-.2);F(50.6,'S+:.5 R+:.5 G+:1 R+:.5 S+:.5 D:1',.26,.3)
# 55-63 storm: low, open, drums
C(54.2,9.4,'S-- S- P- R',1.05,.9);C(56,7,'D- R',.6,.8);F(57.2,'D:1.5 P:.5 G:1 R:2.5',.22,-.3)
# 63-77 shade: full theme
C(62.8,5,'S- G P S+',.95,1.);C(66.9,5,'D- S G P',.95,1.);C(71,5,'P- R P D',.9,1.);C(75,4.6,'S- G P D',.9,1.)
F(63.4,'G:1 P:1 D:.5 S+:2 . :0',.0) if 0 else None
F(63.3,'G:1 P:.5 D:.5 S+:2 D:.5 P:.5 G:1 P:2',.34);P(63.3,'S . G . P . S+ . D . P . G . R . S . G . P . D .',.36,-.25)
F(73.0,'D:.5 P:.5 G:1 R:1 S:2',.26)
# 78-91 elder: slow, wide, deep
C(78.6,6.6,'S-- S- P- G',1.,.8);C(84,6.6,'D-- D- S G',1.,.8);F(82.2,'S+:1.5 D:.5 P:2 G:.5 P:.5 D:2.5',.30);P(79.0,'S . P- . D- . S . R . G~ . . . P . . . G . R . S . . .',.40,.2,step=BEAT/1.6)
# 91-100 rise
C(89.4,5.4,'P-- P- S R P',1.15,1.);C(93.2,8,'S-- S- G P S+ G+',1.35,1.1);add(M,93.2,bell(f('S'),8),.42);F(93.4,'P:.5 D:.5 S+:1 R+:.5 G+:2.5 R+:.5 S+:.5 D:1 S+:2.5',.36);P(93.3,'S G P S+ G+ S+ P G S G P D S+ D P G',.36,-.3)
# 100-108 rest
C(100,8,'S-- S- P- G S+',1.05,.7);P(103.6,'P . D . S+ . . .',.36,0,step=BEAT*.55);add(M,105.2,bell(f('S+'),2.8),.24);F(104.0,'G+:1 R+:.5 S+:2.2',.18)
# mridangam: pattern of 8 half-beats, density follows the story
pat={'child':'T.nt.n.t','full':'TtntTnnt','slow':'T..nT.n.','rise':'TtnnTTnt'}
for a,b,p,g in((48,54.6,'child',.30),(55,63,'slow',.62),(63.3,77.3,'full',.36),(78.6,90.5,'slow',.40),(93.2,100.3,'rise',.55)):
    t=a;k=0
    while t<b:
        c=pat[p][k%8];e=g*min(1,(t-a)/2.5+.4)*min(1,(b-t)/1.2+.3)*rng.uniform(.8,1.1)
        if c=='T': add(M,t,thom(),e*1.1,-.08)
        if c=='n': add(M,t,nam(),e*.42,.18)
        if c=='t': add(M,t,tik(),e*.34,.12)
        if c!='.' and p in('full','rise') and rng.random()<.25: add(M,t+BEAT/4,tik(),e*.24,.2)
        t+=BEAT/2;k+=1
for t0,g in((55.4,.8),(59.0,.6),(78.6,.7),(93.2,1.2)): add(M,t0,thom(1,55),g)
# ---------------- sound effects
X=buf(); T=np.arange(N)/SR
def noise2(): return rng.standard_normal((N,2))
def E(p): return auto(p)[:,None]
X+=lp(noise2(),160)*E([(0,.9),(15,.9),(17.5,.5),(28,.35),(41,.0),(108,0)])*.42                      # inside a body
for k in range(34): t0=rng.uniform(1,33); n=int(.12*SR); t=np.arange(n)/SR; fr=rng.uniform(260,900); add(X,t0,np.sin(2*np.pi*(fr*t+fr*3*t*t))*np.exp(-t*38)*np.minimum(1,t*300),.055*rng.uniform(.4,1),rng.uniform(-.8,.8))
for t0,_ in D: n=int(.5*SR); t=np.arange(n)/SR; add(X,t0,np.sin(2*np.pi*(90*t+60*t*t))*np.sin(np.pi*t/.5)**2,.30); 
def heart(t0,g): 
    for d,q in((0,1),(.27,.65)): add(X,t0+d,thom(1,46),g*q)
for k in range(6): heart(1.6+k*1.05,.24)
n=int(1.6*SR);t=np.arange(n)/SR;add(X,17.0,bp(rng.standard_normal(n),200,1400)*np.sin(np.pi*t/1.6)**2,.35)              # through the seed coat
for t0 in np.sort(rng.uniform(28.2,33,26)): n=int(.03*SR); add(X,t0,bp(rng.standard_normal(n),700,5000)*np.exp(-np.arange(n)/SR*260),rng.uniform(.15,.5),rng.uniform(-.3,.3))
for t0 in rng.uniform(30,44,90): n=int(.05*SR); add(X,t0,bp(rng.standard_normal(n),400,3000)*np.exp(-np.arange(n)/SR*120),rng.uniform(.03,.12),rng.uniform(-.7,.7))
gust=.6+.4*np.interp(T,np.arange(0,110,1.3),rng.random(85)); w=noise2()
X+=bp(w,220,900)*E([(0,0),(39,0),(43,.16),(50,.22),(54,.6),(57,.95),(61,.55),(65,.20),(78,.2),(90,.28),(94,.55),(100,.40),(106,.25),(108,.05)])*gust[:,None]*.55
X+=hp(noise2(),2600)*E([(0,0),(44,0),(48,.05),(55,.16),(60,.12),(66,.10),(78,.12),(91,.06),(96,0),(108,0)])*gust[::-1][:,None]*.30   # leaves
rn=E([(0,0),(50.6,0),(53,.3),(55.5,1),(58.5,.8),(62,.25),(65,0),(108,0)]); X+=bp(noise2(),900,9000)*rn*.17
for t0 in rng.uniform(51,65,420):
    if rng.random()<np.interp(t0,[51,55.5,60,65],[.2,1,.6,.1]): n=int(.04*SR); t=np.arange(n)/SR; add(X,t0,np.sin(2*np.pi*rng.uniform(1200,3200)*t)*np.exp(-t*130),rng.uniform(.02,.08),rng.uniform(-.9,.9))
def thunder(t0,g):
    n=int(6*SR);t=np.arange(n)/SR;x=lp(rng.standard_normal(n),130)*(np.exp(-t*.7)*(1-np.exp(-t*7)))*(.5+.5*np.interp(t,np.arange(0,7,.25),rng.random(28)));add(X,t0,x,g,rng.uniform(-.4,.4))
thunder(54.6,3.);thunder(59.6,1.8)
def chirp(t0,seq,g,pan):
    for d,a,b,l in seq: n=int(l*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(np.linspace(a,b,n)*(1+.012*np.sin(2*np.pi*31*t)))/SR;add(X,t0+d,(np.sin(ph)+.18*np.sin(2*ph))*np.sin(np.pi*np.linspace(0,1,n))**1.2,g,pan)
B=[[(0,2400,3100,.12),(.18,3000,2500,.14),(.4,2600,3300,.10)],[(0,3900,3600,.06),(.1,3900,3600,.06),(.2,3900,3600,.06),(.3,4100,3500,.09)],[(0,1500,2050,.30),(.42,1500,2300,.32)],[(0,2900,2100,.25)]]
for t0 in np.sort(np.concatenate([rng.uniform(42,51,9),rng.uniform(63,91,30),rng.uniform(95,107,9)])): chirp(t0,B[rng.integers(4)],rng.uniform(.015,.05),rng.uniform(-.9,.9))
for t0 in(68.6,71.6): 
    for d in(0,.42,.62): chirp(t0+d,[(0,430,400,.28 if d!=.42 else .14)],.10,.25)                                     # dove
def meow(t0,g,pan):                                                                                                  # peacock
    n=int(.8*SR);t=np.arange(n)/SR;fr=np.interp(t,[0,.25,.55,.8],[620,1050,980,640]);ph=2*np.pi*np.cumsum(fr)/SR;x=sum(np.sin(k*ph)/k**.9*(1.6 if k in(2,3) else 1) for k in range(1,8));add(X,t0,x*np.sin(np.pi*t/.8)**.7,g,pan)
meow(65.3,.028,.6);meow(66.3,.020,.6)
def flap(t0,g,pan,k=7,r=.11):
    for j in range(k): n=int(.09*SR);t=np.arange(n)/SR;add(X,t0+j*r,bp(rng.standard_normal(n),250,1800)*np.sin(np.pi*t/.09)**2,g*(1-.08*j),pan)
flap(66.9,.34,.1);
for t0 in(92.4,93.0,97.9,104.4): flap(t0,.10,rng.uniform(-.5,.5),9,.16)
def hoof(t0,g,pan): n=int(.12*SR);t=np.arange(n)/SR;add(X,t0,(np.sin(2*np.pi*95*t)+.5*lp(rng.standard_normal(n),1400))*np.exp(-t*45),g,pan)
for j in range(30): hoof(73.5+j*.085+rng.uniform(-.02,.02),.36*np.exp(-j*.075),-.1-.03*j)                              # the deer bolt
def growl(t0,d,g,pan):
    n=int(d*SR);t=np.arange(n)/SR;am=.55+.45*np.sign(np.sin(2*np.pi*27*t+2*np.sin(9*t)))*np.abs(np.sin(2*np.pi*27*t));x=bp(rng.standard_normal(n),70,520)*am+.5*np.sin(2*np.pi*np.cumsum(62+8*np.sin(5*t))/SR)*am;add(X,t0,lp(x,900)*np.sin(np.pi*t/d)**.8,g,pan)
growl(72.6,1.7,.75,.45)
for j in range(9): hoof(74.7+j*.24,.22,.4-.12*j)
def rumble(t0,d,g): n=int(d*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(34+5*np.sin(2*np.pi*.4*t))/SR;add(X,t0,sum(np.sin(k*ph)/k**.6 for k in range(1,6))*np.sin(np.pi*t/d)**2,g)
rumble(79.6,3.2,.16);rumble(86.5,2.8,.12)
for j in range(15): add(X,79.4+j*.78,lp(thom(1,38),160),.55*np.interp(j,[0,3,14],[.6,1,.25]),.35-.05*j)                 # elephant footfalls
def trumpet(t0,g,pan):
    n=int(1.3*SR);t=np.arange(n)/SR;fr=np.interp(t,[0,.15,.5,1.0,1.3],[330,560,690,640,420])*(1+.02*np.sin(2*np.pi*27*t));ph=2*np.pi*np.cumsum(fr)/SR;x=np.tanh(1.6*sum(np.sin(k*ph)/k**.6 for k in range(1,9)))+.25*bp(rng.standard_normal(n),900,4000);add(X,t0,lp(x,3200)*np.sin(np.pi*t/1.3)**.6,g,pan)
trumpet(88.6,.05,.3)
cr=np.maximum(0,np.sin(2*np.pi*4300*T))*(np.sin(2*np.pi*16*T)>0)*(np.sin(2*np.pi*.9*T)>-.3); X[:,0]+=cr*auto([(0,0),(98,0),(104,.02),(107,.015),(108,0)]); X[:,1]+=np.roll(cr,9000)*auto([(0,0),(98,0),(104,.02),(107,.015),(108,0)])  # dusk crickets
# ---------------- "sfx" mode: no music at all, so the world itself has to fill the silence
SFX='sfx' in sys.argv
if SFX:
    M[:]=0
    for k in range(13): heart(8.0+k*1.08,.26*np.interp(k,[0,2,9,12],[.5,1,1,.3]))                                  # the heartbeat carries on until the seed coat closes
    X+=bp(noise2(),45,260)*E([(0,0),(15.5,0),(18,.8),(30,.9),(39,.7),(44,0),(108,0)])*gust[:,None]*.34             # deep earth
    X+=bp(noise2(),500,1500)*E([(0,0),(18,0),(20,.5),(27,.7),(33,.3),(36,0),(108,0)])*np.abs(lp(rng.standard_normal(N),7))[:,None]*1.6   # water seeping between grains
    for t0 in rng.uniform(18,40,46):                                                                              # drops and bubbles in soil water
        n=int(.16*SR);t=np.arange(n)/SR;fr=rng.uniform(380,1100);add(X,t0,np.sin(2*np.pi*(fr*t+fr*2.2*t*t))*np.exp(-t*30)*np.minimum(1,t*400),rng.uniform(.03,.10),rng.uniform(-.8,.8))
    def creak(t0,d,g,pan,lo=180,hi=900,rate=38):                                                                  # stick-slip: fibre and wood under strain
        x=np.zeros(int(d*SR));t=0.
        while t<d-.03:
            i=int(t*SR);n=int(.02*SR);e=np.sin(np.pi*t/d)**.8;x[i:i+n]+=(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*330)*e)[:len(x)-i];t+=rng.uniform(.5,1.5)/(rate*(.5+e))
        add(X,t0,bp(x,lo,hi),g,pan)
    creak(28.4,1.1,1.0,0,300,2200,60);creak(30.6,2.2,.5,-.1,250,1500,45);creak(34.2,2.6,.45,.15,220,1300,40);creak(38.4,1.9,.5,0,250,1600,50)
    for a,b,c,g in((39.6,43.0,420,.30),):                                                                         # breaking the surface: soil falls away, air opens
        n=int((b-a)*SR);t=np.linspace(0,1,n);add(X,a,bp(rng.standard_normal(n),250,3200)*np.sin(np.pi*t)**2*t**.5,g,0)
    for t0 in rng.normal(41.2,.5,60): n=int(.05*SR);add(X,t0,bp(rng.standard_normal(n),500,4200)*np.exp(-np.arange(n)/SR*140),rng.uniform(.06,.24),rng.uniform(-.6,.6))
    for t0 in np.arange(43.5,49.5,.083): n=int(.012*SR);add(X,t0+rng.uniform(0,.03),bp(rng.standard_normal(n),2200,7000)*np.exp(-np.arange(n)/SR*600),rng.uniform(.02,.06),rng.uniform(-.5,.5))   # ants
    cic=bp(rng.standard_normal(N),4200,6200)*(.55+.45*np.sin(2*np.pi*46*T))*np.clip(np.sin(2*np.pi*.085*T)+.35,0,1); X+=cic[:,None]*E([(0,0),(44,0),(48,.5),(51,0),(63,0),(66,1),(88,.9),(94,.2),(97,0),(108,0)])*.075   # cicadas
    for t0,d in((55.2,1.2),(56.9,1.4),(59.4,1.3),(61.3,1.0)): creak(t0,d,.42,rng.uniform(-.3,.3),260,1500,42)       # the sapling bends
    for t0 in rng.uniform(63.5,78,26): n=int(rng.uniform(.25,.7)*SR);t=np.linspace(0,1,n);add(X,t0,hp(rng.standard_normal(n),2400)*np.sin(np.pi*t)**2*(.6+.4*np.interp(t*9,np.arange(10),rng.random(10))),rng.uniform(.02,.06),rng.uniform(-.8,.8))   # leaves opening
    for t0,d in((79.2,2.2),(82.8,2.6),(86.9,2.4)): creak(t0,d,.75,rng.uniform(-.3,.3),110,620,24)                  # aerial roots, heavy limbs
    X+=bp(noise2(),140,620)*E([(0,0),(88.5,0),(91.5,.9),(96,1),(101,.55),(108,.3)])*gust[:,None]*.42               # high air
# ---------------- hall
def reverb(x,rt,pre=.02):
    n=int(rt*1.3*SR);t=np.arange(n)/SR;ir=rng.standard_normal((n,2))*np.exp(-6.9*t/rt)[:,None]*(1-np.exp(-t*90))[:,None];ir=hp(lp(ir,4800),180);ir/=np.sqrt((ir**2).sum(0));y=np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1);k=int(pre*SR);return np.concatenate([np.zeros((k,2)),y[:-k]])
M=M+.42*reverb(M,2.9); X=X+.16*reverb(X,1.8)
# ---------------- voice
CUE=dict(cell=1.5,divide=7.6,seed=16.,root=30.,light=40.5,child=48.,wind=55.,shade=64.,elder=78.,many=91.5,end=100.)
VO='vo'; OUT='mix.wav'
if 'ta' in sys.argv: import json; VO='vo_ta'; OUT='mix_ta_sfx.wav' if SFX else 'mix_ta.wav'; CUE=json.load(open(f'{H}/vo_ta/cue.json'))   # Tamil voice
V=np.zeros(N)
for k,t0 in CUE.items():
    r,x=wavfile.read(f'{H}/{VO}/{k}.wav'); x=x.astype(float)/(32768 if x.dtype==np.int16 else 1); x=x if x.ndim==1 else x[:,0]; x=resample_poly(x,SR//r if SR%r==0 else SR,1 if SR%r==0 else r)
    x=hp(x,75); x=x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.115; i=int(t0*SR); V[i:i+len(x)]+=x[:N-i]
if SFX: pk=lp(np.abs(V),8); V=V/(1+np.maximum(0,pk-.10)*1.5); W=np.stack([V,V],1); W=W+.022*reverb(W,.5)          # close, dry, untouched: a person in the room
else:
    V=V+.22*bp(V,140,320); pk=lp(np.abs(V),12); V=V/(1+np.maximum(0,pk-.08)*3.); V=np.tanh(V*1.15)/1.05
    vr=reverb(np.stack([V,V],1),1.1); W=np.stack([V,V],1)+.075*vr
env=lp((np.abs(V)>.012).astype(float),2.2,1); duck=np.clip(env*1.6,0,1)[:,None]
def rms(x): return np.sqrt(np.mean(x**2))
if SFX:
    from scipy.ndimage import uniform_filter1d as uf
    lv=np.sqrt(uf(uf((X**2).mean(1),int(3*SR)),int(1.5*SR))+1e-12); X=X*np.clip((.05/lv)**.7,.2,6)[:,None]; X=X*.05/rms(X)      # keep every scene audible, keep its peaks
else: M*=.075/rms(M); X*=.044/rms(X)
mix=W*1.12+M*(1-.50*duck)+X*(1-.45*duck)
fade=(ss(0,.8,T)*(1-ss(106.4,107.95,T)))[:,None]; mix*=fade
# limiter
g=1.35*(1.189 if SFX else 1); y=mix*g; e=np.abs(y).max(1); from_=int(.004*SR)
from scipy.ndimage import maximum_filter1d, uniform_filter1d
e=uniform_filter1d(maximum_filter1d(e,2*from_+1),from_); y=y*(.84/np.maximum(e,.84))[:,None]; y=np.clip(y,-.89,.89)
wavfile.write(f'{H}/{OUT}',SR,(y*32767).astype(np.int16))
if len(sys.argv)>1:
    for a in range(0,108,4):
        s=slice(a*SR,(a+4)*SR); db=lambda z:round(20*np.log10(rms(z[s])+1e-6),1); print(a,'voice',db(W*1.12*g),'music',db(M*(1-.5*duck)*g),'fx',db(X*(1-.45*duck)*g),'mix',db(y))
    print('peak',np.abs(y).max(),'limited %.2f%%'%(100*np.mean(e>.84)))
