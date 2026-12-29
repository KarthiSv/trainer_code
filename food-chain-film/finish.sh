#!/bin/bash
# joins frames and sound into one-zoom.mp4
ffmpeg -v error -y -framerate 24 -i out/f/%05d.jpg -i out/mix.wav -vf "scale=1080:1920:flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,unsharp=5:5:0.35:5:5:0,format=yuv420p" -c:v libx264 -preset medium -crf 20 -maxrate 9M -bufsize 18M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart one-zoom.mp4
