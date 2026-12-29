#!/bin/bash
# needs: apt install libembree-dev ; OIDN=folder holding libOpenImageDenoise.so.2 (pip download pyoidn, unzip)
cd "$(dirname "$0")"; : "${OIDN:?set OIDN to the OpenImageDenoise lib folder}"
g++ -std=c++17 -O3 -march=native -ffast-math -fno-finite-math-only -o aala src/main.cpp -lembree4 "$OIDN/libOpenImageDenoise.so.2" -Wl,-rpath,"$OIDN" -Wl,--allow-shlib-undefined -lpthread
