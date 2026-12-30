#!/bin/bash
# encode_ta.sh FRAMES_DIR OUT.mp4 : Tamil voice, English captions in the picture, sized for Instagram
cd "$(dirname "$0")"
ffmpeg -v error -y -framerate 24 -i "$1/f%05d.ppm" -i "${3:-audio/mix_ta_sfx.wav}" \
 -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0,ass=captions/ta_en.ass:fontsdir=captions/font,format=yuv420p" \
 -c:v libx264 -preset fast -b:v 7M -maxrate 12M -bufsize 18M -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
 -c:a aac -b:a 256k -t 108 -movflags +faststart "$2"
