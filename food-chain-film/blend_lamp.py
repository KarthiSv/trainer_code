"""Dissolves frames 874-897 from sun-angle shadows (out/alt, --lamp=99) to lamp shadows (out/orig), so the bowl's shadow does not snap."""
import numpy as np
from PIL import Image
for i in range(874,898):
    k=(i-873)/25; k=k*k*(3-2*k); a,b=[np.asarray(Image.open(f'out/{d}/{i:05d}.jpg')).astype(float) for d in('alt','orig')]
    Image.fromarray(np.clip(a*(1-k)+b*k+.5,0,255).astype('uint8')).save(f'out/f/{i:05d}.jpg',quality=97)
