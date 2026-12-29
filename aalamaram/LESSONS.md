# Lessons
- A small full-length motion test (180x320, 12 fps) found four faults that no still showed: a black flash leaving the seed, jumping cells, a grain covering the lens, a haze step. Always run one, and rank frame-to-frame differences.
- With one zoom from 15 microns to 860 m, never switch a look with `if (height > x)`. Blend it across a range of heights.
- Denoise the albedo and normal guides first, then the picture; otherwise out-of-focus areas speckle.
- Rendering: 720x1280 at 3 samples, upscaled to 1080x1920. Voice: Kokoro-82M, voice af_heart, speed 0.88. Music and effects: audio/score.py.
