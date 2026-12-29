import numpy as np, glob, os, sys, json, soundfile as sf
from kokoro_onnx import Kokoro
v={os.path.basename(f)[:-4]:np.fromfile(f,np.float32).reshape(-1,1,256) for f in glob.glob('node_modules/kokoro-js/voices/*.bin')}
np.savez('voices.npz',**v)
k=Kokoro('k.onnx','voices.npz')
L=[
("cell","It begins as almost nothing. One cell, holding a plan it has never read."),
("divide","You began this way, too. One became two. Two became four. And nobody was watching."),
("seed","A banyan seed is no bigger than a grain of sand. It lies in the red soil of Tamil Nadu, among lives too small to see. And like any child not yet born, it waits."),
("root","Its first act is not to rise. It is to hold on. Root, before leaf. The way we all need a hand, before we can stand."),
("light","And then, light. A first breath. Two small leaves, unsteady as first steps."),
("child","Childhood is all reaching. Every new leaf turns toward whatever is warm."),
("wind","Then come the years of wind, when everything bends you. But what bends, and stays, grows strong."),
("shade","One day, without ever deciding to, you have shade to give. A bird finds a branch. The deer find their rest. Even the tiger is fed, in the end, by a leaf."),
("elder","When its branches grow heavy, the banyan lets down new roots, and those roots become trunks. So do we. In old age, we are held up by the ones we raised."),
("many","Rise higher. One tree becomes many. Crown beside crown, like cells, in a single body."),
("end","Nothing was ever small. We were only standing too close."),
]
os.makedirs('vo',exist_ok=True); tot=0;D={}
for n,t in L:
    a,sr=k.create(t,voice='af_heart',speed=0.88,lang='en-us')
    sf.write(f'vo/{n}.wav',a,sr); D[n]=len(a)/sr; tot+=len(a)/sr
    print(n,round(len(a)/sr,2),'peak',round(float(abs(a).max()),2))
print(tot,sr); json.dump(D,open('vo/dur.json','w'))
