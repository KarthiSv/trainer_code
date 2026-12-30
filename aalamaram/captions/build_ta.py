"""Tamil voice: cut the ElevenLabs take into lines, place them on the picture, write matching English captions.
usage: build_ta.py take.wav [mangai]   ->  audio/vo_ta/*.wav, captions/ta_en.ass, aalamaram_tamil_en.srt"""
import sys,os,subprocess,json
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SP=1.10
# line: (cue in film, end in take, [(start in take, end, English; *word* = gold italic, | = line break)])
L=[
("cell",0.9,[(0,3.62,"It begins as|*almost nothing.*"),(4.33,5.51,"One single *cell,*"),(6.18,9.10,"carrying a *story*|it has not yet read.")]),
("divide",10.2,[(10.28,12.30,"*You* began this way, too."),(12.93,16.45,"One became two.|Two became *four.*"),(17.03,18.16,"And *nobody* was watching.")]),
("seed",18.6,[(19.34,22.43,"A *banyan seed* is no bigger|than a grain of sand."),(23.05,27.54,"It lies in the red soil of *Tamil Nadu,*|among lives too small to see."),(28.17,30.83,"Like a child not yet born,|it *waits.*")]),
("root",30.0,[(32.06,34.15,"Its first act is|not to rise."),(34.70,37.66,"It is to *hold on.*|Before the leaf, the root."),(38.26,41.60,"As we all need a *hand,*|before we can stand.")]),
("light",40.3,[(42.62,45.37,"And then, *light.*|A first breath."),(45.97,49.63,"Two small leaves,|unsteady as *first steps.*")]),
("child",48.0,[(50.69,53.00,"*Childhood*|is all searching."),(53.59,56.89,"Every new leaf turns|toward the *light.*")]),
("wind",55.0,[(57.93,59.81,"Then come|the years of *wind.*"),(60.39,61.95,"Everything bends you."),(62.52,66.32,"But what bends, and still stands,|grows *strong.*")]),
("shade",64.0,[(67.41,72.24,"One day, without knowing it,|you have *shade* to give."),(72.87,77.10,"A bird finds a branch.|The deer find rest."),(77.71,81.53,"Even the tiger is fed, in the end,|by a *leaf.*")]),
("elder",78.0,[(82.62,86.44,"When its branches grow heavy,|the banyan lets down *roots.*"),(87.02,90.71,"Those roots become pillars.|*So do we.*"),(91.30,94.40,"In old age, we are held up|by *the ones we raised.*")]),
("many",90.5,[(95.47,99.57,"Rise higher still.|One tree becomes *many,*"),(100.14,103.19,"side by side,|like cells of a *single body.*")]),
("end",100.0,[(104.20,106.31,"Nothing was ever *small.*"),(106.93,109.45,"We were only|standing *too close.*")]),
]
# second take (Mangai): natural pace, no speed change
MG={'cell': [(0, 3.16), (3.78, 4.85), (5.5, 7.84)], 'divide': [(9.65, 11.29), (11.98, 15.26), (15.94, 16.92)], 'seed': [(18.18, 21.01), (21.68, 25.96), (26.63, 29.14)], 'root': [(30.69, 32.7), (33.14, 35.78), (36.4, 39.49)], 'light': [(41.6, 44.06), (44.6, 47.88)], 'child': [(49.24, 51.64), (52.17, 55.15)], 'wind': [(56.26, 57.97), (58.51, 59.93), (60.38, 63.84)], 'shade': [(65.01, 69.31), (69.79, 73.37), (73.92, 77.27)], 'elder': [(78.52, 82.35), (82.93, 86.25), (86.84, 89.66)], 'many': [(90.9, 94.39), (94.83, 97.73)], 'end': [(98.87, 100.64), (101.36, 103.54)]}
take=sys.argv[1]; ev=[]
if 'mangai' in sys.argv:
    SP=1.0; L=[(n,{"divide":9.7,"seed":18.3}.get(n,c),[(*MG[n][i],p[2]) for i,p in enumerate(ph)]) for n,c,ph in L]
os.makedirs(f"{H}/audio/vo_ta",exist_ok=True)
for n,cue,ph in L:
    a=max(0,ph[0][0]-.10); b=ph[-1][1]+.40; d=b-a
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(d),"-i",take,"-af",("volume=11dB," if SP==1 else f"rubberband=tempo={SP}:formant=preserved,")+"afade=t=in:d=0.05,areverse,afade=t=in:d=0.25,areverse","-ac","1","-ar","48000","-c:a","pcm_s16le",f"{H}/audio/vo_ta/{n}.wav"],check=True)
    for s,e,t in ph: ev.append([cue+(s-a)/SP,cue+(e-a)/SP,t])
json.dump({n:c for n,c,_ in L},open(f"{H}/audio/vo_ta/cue.json","w"))
for i,x in enumerate(ev):
    nx=ev[i+1][0] if i+1<len(ev) else 107.2
    x[0]=max(0,x[0]-.12); x[1]=min(max(x[1]+.75,x[0]+1.9),nx-.16)
def ts(t,srt=0):
    c=round(t*(1000 if srt else 100)); u=1000 if srt else 100; s,f=divmod(c,u)
    return f"{s//3600:02d}:{s//60%60:02d}:{s%60:02d},{f:03d}" if srt else f"{s//3600}:{s//60%60:02d}:{s%60:02d}.{f:02d}"
def sty(t,col):
    o="";on=False
    for ch in t:
        if ch=="*": on=not on; o+=("{\\i1"+("\\1c&H8CD8FF&" if col else "")+"}") if on else ("{\\i0"+("\\1c&HF2FAFF&" if col else "")+"}")
        else: o+="\\N" if ch=="|" else ch
    return o
out="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: T,FONT,88,&H00F2FAFF,&H00F2FAFF,&H00101418,&H00000000,0,0,0,0,100,100,0.6,0,1,0,0,2,0,0,0,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
out=out.replace("FONT","Aalamaram Serif")
srt=""
for i,(s,e,t) in enumerate(ev):
    pos="\\an2\\move(525,1246,525,1236,0,600)\\fad(420,320)"
    for lay,extra,c in ((0,"\\bord34\\blur38\\3c&H06080A&\\3a&H30&\\1a&HFF&",0),(1,"\\bord3\\blur3\\3c&H06080A&\\3a&H18&",0),(2,"\\bord0\\blur0.4",1)):
        out+=f"Dialogue: {lay},{ts(s)},{ts(e)},T,,0,0,0,,{{{pos}{extra}}}{sty(t,c)}\n"
    srt+=f"{i+1}\n{ts(s,1)} --> {ts(e,1)}\n{t.replace('*','').replace('|',chr(10))}\n\n"
    print(round(s,2),round(e,2),t)
open(f"{H}/captions/ta_en.ass","w").write(out); open(f"{H}/aalamaram_tamil_en.srt","w").write(srt)
