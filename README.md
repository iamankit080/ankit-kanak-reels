# Ankit and Kanak reels

Vertical cricket reels (1080×1920, 30 fps) starring two low-poly 3D characters, Ankit and Kanak. Everything is code: the characters, their moves, the stadium, the captions and the lip sync. You write a script, make or record the voices, and one command renders the video.

## What's here

| Reel | Video | Voices | Characters |
|---|---|---|---|
| Why everyone fears Bumrah | `out/reel.mp4` | None (silent) | First look |
| Sachin vs Virat | `out/goat.mp4` | Windows voice "Ravi", two pitches | First look |
| Sachin vs Virat, Hinglish | `out/hinglish.mp4` | Kokoro, two Hindi voices | First look |
| CSK's first choice | `out/dhoni.mp4` | Kokoro, two Hindi voices | Photo look |
| CSK's first choice, Bunty voice | `out/dhoni-bunty.mp4` | ElevenLabs recording, Kanak's lines deepened | Photo look |

The first look is kept in `archive/v1-look`. Rendering an older reel again uses the current look.

Also in `out/`: a character sheet and a movement sheet for each person, animated 3D models (`ankit.glb`, `kanak.glb`), the background, and a transparent picture of both characters.

Open `viewer.html` in a browser to turn the characters around, play their moves and drag their hands.

## Set up

Built and tested on Windows 11. You need:

- Node.js (tested with 16.20)
- Google Chrome. If it isn't in `C:/Program Files/Google/Chrome/Application/`, set the `CHROME` environment variable to its full path
- ffmpeg and ffprobe on your PATH, from a full build that includes `rubberband` (tested with 7.1)
- Python 3, only for making Kokoro voices (tested with 3.14)

```
npm ci
```

## Make a new reel

1. **Write the script.** Copy `episodes/dhoni.script.mjs` to `episodes/<name>.script.mjs` and change the lines.
2. **Add the episode file.** Copy `episodes/dhoni.js` to `episodes/<name>.js` and change the timeline name inside it.
3. **Make the sound** in one of the two ways below. Both write `audio/<name>/voice.wav` and `episodes/<name>.timeline.json`.
4. **Look at a few frames first.** This prints the folder the pictures are in:
   ```
   node render.mjs <name> --frames 30,400,900
   ```
5. **Render the video.** Expect about 3 minutes for a 75-second reel on a 4-core laptop:
   ```
   node render.mjs <name>
   ```
6. **Check it, then watch it with sound.** The check can't tell whether the words sound right:
   ```
   node tools/check-reel.mjs <name>
   ```

### Script fields

Each entry is one person's turn: `by` is `ankit`, `kanak` or `both`, `o` is the pose they hold while listening, and `c` is a list of captions.

| Field | Meaning |
|---|---|
| `t` | Caption on screen |
| `s` | Words sent to the voice engine. For Kokoro, write everything in Devanagari, English words too, for an Indian accent. Spell numbers out |
| `m` | Speaker's move: any name in `POSES` in `src/poses.js` |
| `r` | Listener's reaction, also a pose name |
| `shot` | `wide`, `ankit`, `ankitTight`, `kanak` or `kanakTight`. Stays until changed |
| `b` | Big screen text: `[small line, big line, label]`. Only visible in `wide` |
| `f: 1` | Both turn to the viewer from here. Put it on one caption, or have a `both` turn |

### Sound, option A: generated voices

```
node voice.mjs <name>
```

The script's `engine` export picks the voice: `kokoro` (free, offline), `sarvam` (needs your own key in the `SARVAM_API_KEY` environment variable; only tested against a stand-in, never the real service), or nothing for the Windows voice "Ravi".

To use your own recording for a line, save it over `audio/<name>/raw/<who>_<turn>_<caption>.wav` (counting from 0) and run `node voice.mjs <name> --keep`.

### Sound, option B: one recording of the whole script

This is how `dhoni-bunty` was made.

1. Save the recording as `audio/<name>/source.mp3`.
2. Find the pauses:
   ```
   ffmpeg -hide_banner -i audio/<name>/source.mp3 -af silencedetect=n=-38dB:d=0.12 -f null -
   ```
3. Write `audio/<name>/cuts.json`: `[start, end]` in seconds for every caption, in script order.
4. Optional: `audio/<name>/pitch.json` with `{"kanak": 0.84}` makes one person deeper. Lower is deeper.
5. Run it. The second name is the script to use:
   ```
   node sync.mjs <name> <script name>
   ```

If only the sound changed and the timing didn't, you can swap it in without rendering again:

```
ffmpeg -i out/<name>.mp4 -i audio/<name>/voice.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/<name>-new.mp4
```

### Rebuild the sound of an existing reel

`voice.wav` files aren't in the repo because they're large. **Without one, `render.mjs` makes a silent video.** Rebuild them first:

```
node voice.mjs goat --keep
node voice.mjs hinglish --keep
node voice.mjs dhoni --keep
node sync.mjs dhoni-bunty dhoni
```

## Voice engine (Kokoro)

About 490 MB, so it isn't in the repo. You only need it for new Kokoro voices.

1. Run `python -m pip install --only-binary :all: --target tts/lib1 "sherpa-onnx==1.13.8" numpy`
2. Download [kokoro-multi-lang-v1_0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2) (350 MB).
3. Unpack it so that `tts/model/kokoro-multi-lang-v1_0/model.onnx` exists.

Use version 1.13.8. Version 2 skipped the Hindi words.

## Change the characters

- **Looks:** `CHARACTERS` at the top of `src/characters.js` holds colours, face shape, hair, glasses and clothes.
- **Moves:** `POSES` and `MOVES` in `src/poses.js`.
- **Stadium and lights:** `src/background.js`. **Camera and captions:** `src/reel.js`.

Then run `npm run build` to rebuild the viewer, sheets and 3D models, and `npm run check:models`.

## Before you post or share

- Watch the whole reel with sound. Names and short lines are where generated voices go wrong.
- Check facts and stats again. They were checked on 24 December 2026 and some will change. In the Dhoni reel, the "Sehwag first" story is V.B. Chandrasekhar's own account.
- The characters are based on two real people. Get their OK before using them somewhere new. The photo itself isn't in this repo.
- `audio/dhoni-bunty/source.mp3` was made with ElevenLabs. Check that the plan it was made on allows commercial use.
- No licence has been chosen for this repo, so others have no automatic right to reuse it.

## Ideas for next

- Give Kanak his own voice in the Dhoni reel. Both parts are one speaker now.
- Render the three older reels again with the photo look.
- Improve the likeness using side and back photos. The backs and shoes are guesses.
