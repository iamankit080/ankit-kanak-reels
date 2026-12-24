# Working on this project

Read `README.md` first: it has setup, the steps for a new reel and the script fields. This file covers what isn't obvious from the code.

## How a reel is made

`episodes/<name>.script.mjs` → `voice.mjs` or `sync.mjs` → `episodes/<name>.timeline.json` + `audio/<name>/voice.wav` → `render.mjs` → `out/<name>.mp4`

- `src/voiced.js` turns a timeline into poses, shots, captions and mouth movement for any moment `t`.
- `render.mjs` runs 6 headless Chromes side by side, each drawing part of the frames, then joins them with ffmpeg.
- `bumrah` is the exception: it has no voice, its script is `SCRIPT` in `src/poses.js`, and it renders to `out/reel.mp4`.

## Rules

- **A frame may depend only on its time.** No `Math.random`, clocks or state carried between frames in anything the renderer uses, or the 6 parts won't match where they join. Use `hash()` in `characters.js` for variation.
- **Never edit `*.timeline.json`, `viewer.html` or `out/` by hand.** They are generated.
- **Keep the user's script wording.** Ask before changing a line, and point out facts that look wrong.
- **New characters or looks:** ask for the person's OK, keep the stylised low-poly look, and don't commit photos.
- **Keys go in environment variables**, never in files or chat.

## Conventions

- Characters face +Z, so their right hand is at −X. Poses are written for the right side; `P()` mirrors `L`.
- `H(hand, aim, palm, fingers, ball, elbow)`: hand position in torso space, where the fingers point, where the palm faces, finger curls (0 open, 1 closed; thumb, index, middle, then ring and little together).
- `leg(swing, spread, knee, ankle)` in radians. `ground()` puts the lowest body part on the floor, so don't set hip height; use `lift` for jumps.
- `mouth` is `[open, smile, wide, grin]`.
- Heads are big and arms short: hands can't reach above the head or touch the toes.
- `MOVES` with `loop` repeat. Names ending in `A`, `B` or `Flip` are parts of loops and get no button or clip of their own.

## Known traps

- `render.mjs` makes a silent video without warning if `audio/<name>/voice.wav` is missing.
- Kokoro must run from `tts/` with relative paths. The Hindi engine fails on long paths, and so does a Python venv.
- `src/package.json` marks `src` as ES modules. Keep it.
- In wide shots, arms spread wide can leave the frame, and the big line on the screen fits about 18 characters.
- Don't put an answer on the big screen before it is spoken.
- Rendering uses most of a 4-core, 8 GB laptop. Run one render at a time.

## Before calling a reel done

1. Render one still per caption and look at them: hands in frame, captions clear of faces and shoes.
2. After the full render, run `node tools/check-reel.mjs <name>`.
3. Say plainly that pronunciation needs a person to listen. The checks can't judge it.
