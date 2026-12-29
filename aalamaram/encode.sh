#!/bin/bash
# encode.sh FRAMES_DIR OUT.mp4 : frames + audio/mix.wav -> 1080x1920 H.264
ffmpeg -v error -y -framerate 24 -i "$1/f%05d.ppm" -i "$(dirname "$0")/audio/mix.wav" \
 -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0,noise=alls=2:allf=t,format=yuv420p" \
 -c:v libx264 -preset medium -crf 18 -maxrate 14M -bufsize 28M -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
 -c:a aac -b:a 256k -t 108 -movflags +faststart "$2"
