# Offline Hindi speech. Usage: python -I kokoro.py <lib dir> <model dir> <jobs.json>   jobs: [{file, sid, speed, text}]
import sys, json, time, wave
sys.path.insert(0, sys.argv[1])
import numpy as np, sherpa_onnx as so
m = sys.argv[2] + '/'
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=4, provider='cpu', kokoro=so.OfflineTtsKokoroModelConfig(
    model=m + 'model.onnx', voices=m + 'voices.bin', tokens=m + 'tokens.txt', data_dir=m + 'espeak-ng-data', lang='hi'))))
print('voices', tts.num_speakers, 'rate', tts.sample_rate, flush=True)
total = 0; t0 = time.time()
for j in json.load(open(sys.argv[3], encoding='utf8')):
    a = tts.generate(j['text'], sid=j['sid'], speed=j['speed']); s = np.array(a.samples)
    if len(s) < 2000: raise SystemExit('no speech for: ' + j['file'])
    with wave.open(j['file'], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sample_rate); w.writeframes((np.clip(s, -1, 1) * 32767).astype('<i2').tobytes())
    total += len(s) / a.sample_rate
print(f'{total:.1f}s of speech in {time.time() - t0:.1f}s')
