"""Soft music-box birthday loop (synthesised; no samples).
Part A: 'Happy Birthday' melody (public-domain tune, 1893 'Good Morning to All') as a music box.
Part B: an original twinkly lullaby phrase. F major, 3/4, ~78 bpm. Seamless loop."""
import numpy as np, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR = 44100; BPM = 78; BEAT = 60 / BPM
rng = np.random.default_rng(3)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def musicbox(f, dur=3.0, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    # tine: fundamental + inharmonic partials typical of music-box combs
    parts = [(1, 1.0, 2.2), (3.0, 0.22, 6.0), (5.4, 0.08, 9.0), (8.9, 0.03, 13.0)]
    out = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in parts)
    out += 0.06 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 4)
    return vel * out * np.minimum(1, t / 0.003)

def celesta(f, dur=2.5, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.sin(2*np.pi*f*t)*np.exp(-t*2.6) + 0.3*np.sin(2*np.pi*f*4*t)*np.exp(-t*7)
    return vel * out * np.minimum(1, t / 0.004)

def pad(freqs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for f in freqs:
        for d in (-0.15, 0.15):
            out += np.sin(2*np.pi*(f+d)*t + rng.uniform(0, 6.28))
    env = np.clip(np.minimum(t / 1.2, (dur - t) / 1.2), 0, 1)
    return out * env / (len(freqs) * 2)

# melody as (beat position, midi, length) in 3/4, pickup handled by offset
F4, G4, A4, Bb4, C5, D5, E5, F5 = 65, 67, 69, 70, 72, 74, 76, 77
C4 = 60
hb = [  # Happy Birthday in F (starting on C4)
    (0, C4, .75), (.75, C4, .25), (1, D5-12, 1), (2, C4, 1), (3, F4, 1), (4, E5-12, 2),
    (6, C4, .75), (6.75, C4, .25), (7, D5-12, 1), (8, C4, 1), (9, G4, 1), (10, F4, 2),
    (12, C4, .75), (12.75, C4, .25), (13, C5, 1), (14, A4, 1), (15, F4, 1), (16, E5-12, 1), (17, D5-12, 1),
    (18, Bb4, .75), (18.75, Bb4, .25), (19, A4, 1), (20, F4, 1), (21, G4, 1), (22, F4, 3),
]
# original twinkly phrase (part B), 12 beats
partB = [(0, A4, 1), (1, C5, 1), (2, F5, 1), (3, E5, 1.5), (4.5, D5, .5), (5, C5, 1),
         (6, Bb4, 1), (7, D5, 1), (8, G4+12, 1), (9, F5, 1.5), (10.5, E5, .5), (11, C5, 1)]

LOOP_BEATS = 26 + 26 + 12 + 2   # A, A (octave up), B, breath
LEN = int(LOOP_BEATS * BEAT * SR)
track = np.zeros(LEN + 6 * SR)
def add(sig, beat, g):
    s = max(0, int(beat * BEAT * SR + rng.uniform(0, 0.006) * SR)); track[s:s+len(sig)] += g * sig

for b, m, l in hb:
    add(musicbox(hz(m + 12)), b, 0.55)
for b, m, l in hb:
    add(musicbox(hz(m + 24), 2.6), 26 + b, 0.42)
    add(celesta(hz(m + 12)), 26 + b, 0.16)
for b, m, l in partB:
    add(musicbox(hz(m + 12)), 52 + b, 0.5)

# gentle harmony: F, C, Bb chords with soft pad + low music-box bass every bar
chordsA = ['F','C','C','F','F','Bb','C','F']  # roughly per 3 beats over 24 beats
CH = {'F': [53, 57, 60], 'C': [48, 55, 64], 'Bb': [46, 53, 62], 'Dm': [50, 57, 62]}
def chords(start, seq, bar=3):
    for i, c in enumerate(seq):
        b = start + 1 + i * bar
        add(pad([hz(m + 12) for m in CH[c]], bar * BEAT + 1.2), b, 0.22)
        add(musicbox(hz(CH[c][0]), 2.5, 0.8), b, 0.30)
        add(musicbox(hz(CH[c][1] + 12), 2.0, 0.5), b + 1, 0.16)
        add(musicbox(hz(CH[c][2] + 12), 2.0, 0.5), b + 2, 0.16)
chords(0, ['F','C','C','F','F','Bb','C','F'])
chords(26, ['F','C','C','F','F','Bb','C','F'])
chords(51, ['F','Dm','Bb','C'])

# sparkle: rare high twinkles
for k in range(14):
    add(celesta(hz(rng.choice([84, 86, 89, 91, 93])), 1.6, 0.5), rng.uniform(0, LOOP_BEATS - 2), 0.05)

def ir(seed):
    r = np.random.default_rng(seed); n = int(2.6 * SR); t = np.arange(n) / SR
    x = r.standard_normal(n) * np.exp(-t * 2.4)
    x = sosfilt(butter(2, 6000, 'low', fs=SR, output='sos'), x)
    return x / np.sqrt((x**2).sum())
L = 0.75*track + 0.5*fftconvolve(track, ir(11))[:len(track)]
R = 0.75*track + 0.5*fftconvolve(track, ir(12))[:len(track)]
st = np.stack([L, R], 1)
loop = st[:LEN].copy(); tail = st[LEN:]; loop[:len(tail)] += tail[:LEN]
loop = sosfilt(butter(1, 80, 'high', fs=SR, output='sos'), loop, axis=0)
loop = loop / np.abs(loop).max() * 0.5
with wave.open('/home/claude/music/bday.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((loop*32767).astype(np.int16).tobytes())
print('seconds', LEN / SR)
