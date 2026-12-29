import sys;from PIL import Image,ImageDraw
import glob,math
fs=sorted(sys.argv[3:]);n=int(sys.argv[2]);ims=[Image.open(f) for f in fs];w,h=ims[0].size
S=Image.new('RGB',(n*w,math.ceil(len(ims)/n)*h))
for i,m in enumerate(ims):
    d=ImageDraw.Draw(m);d.text((5,5),"%.1f"%(int(fs[i][-9:-4])/24),fill=(255,255,255));S.paste(m,(i%n*w,i//n*h))
S.save(sys.argv[1],quality=88)
