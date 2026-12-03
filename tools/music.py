"""Original calm wedding background loop (synthesised, no third-party samples).
D major, ~64 bpm. Progression: D  Bm  G  A | D  F#m G  A(sus->A)
Layers: warm pad, harp-like arpeggio, soft celesta melody, reverb. Seamless loop."""
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100
BPM = 64
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 16
LEN = int(BARS * BAR * SR)
rng = np.random.default_rng(7)

def hz(m):  # midi -> Hz
    return 440 * 2 ** ((m - 69) / 12)

def pluck(freq, dur, vel=1.0, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 9):
        f = freq * k * (1 + 0.0004 * k * k)
        if f > 9000: break
        amp = (1 / k ** 1.6) * (bright if k > 2 else 1)
        out += amp * np.sin(2 * np.pi * f * t) * np.exp(-t * (1.1 + 0.9 * k))
    att = np.minimum(1, t / 0.006)
    return vel * out * att

def bell(freq, dur, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    out = (np.sin(2*np.pi*freq*t) * np.exp(-t*1.2)
           + 0.35*np.sin(2*np.pi*freq*2.0*t) * np.exp(-t*2.2)
           + 0.12*np.sin(2*np.pi*freq*3.01*t) * np.exp(-t*3.5))
    return vel * out * np.minimum(1, t / 0.01)

def pad(freqs, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for d in (-0.12, 0.0, 0.13):
            ph = rng.uniform(0, 2*np.pi)
            out += np.sin(2*np.pi*(f + d)*t + ph) + 0.18*np.sin(2*np.pi*2*(f+d)*t + ph)
    env = np.minimum(1, t / 1.4) * np.minimum(1, (dur - t) / 1.4)
    return out * np.clip(env, 0, 1) / (len(freqs) * 3)

track = np.zeros(LEN + SR * 6)
def add(sig, start, gain=1.0):
    s = max(0, int(start * SR)); track[s:s+len(sig)] += gain * sig

# chords: (root midi for pad voicing, arpeggio notes)
D, Bm, G, A, Fsm, Asus = ([50,57,62,66],[62,66,69,74,69,66]), ([47,54,59,62],[59,62,66,71,66,62]), \
    ([43,50,55,59],[55,59,62,67,62,59]), ([45,52,57,61],[57,61,64,69,64,61]), \
    ([42,49,54,57],[54,57,61,66,61,57]), ([45,52,57,62],[57,62,64,69,64,62])
prog = [D, Bm, G, A, D, Fsm, G, Asus, D, Bm, G, A, Bm, G, Asus, A]

for i, (voicing, arp) in enumerate(prog):
    t0 = i * BAR
    add(pad([hz(m) for m in voicing[1:]], BAR + 1.6), t0 - 0.2, 0.55)
    add(pluck(hz(voicing[0] - 12 if voicing[0] > 45 else voicing[0]), 3.5, 0.9, 0.6), t0, 0.5)   # soft bass
    for j in range(8):  # eighth-note arpeggio
        note = arp[j % len(arp)] + (12 if j >= 6 and i % 2 else 0)
        vel = 0.55 + 0.15 * (j == 0) + rng.uniform(-0.05, 0.05)
        add(pluck(hz(note), 2.6, vel, 0.8), t0 + j * BEAT / 2 + rng.uniform(0, 0.012), 0.32)

# simple original melody (celesta), in beats from start: (bar, beat, midi, len)
mel = [(0,0,78,2),(0,2,76,1),(0,3,74,1),(1,0,74,2),(1,2,73,2),(2,0,71,1.5),(2,1.5,74,0.5),(2,2,79,2),(3,0,76,3),
       (4,0,78,2),(4,2,81,1),(4,3,78,1),(5,0,76,2),(5,2,73,2),(6,0,74,1),(6,1,76,1),(6,2,79,2),(7,0,76,4),
       (8,0,81,2),(8,2,78,2),(9,0,78,1),(9,1,76,1),(9,2,74,2),(10,0,74,2),(10,2,79,1),(10,3,78,1),(11,0,76,3),
       (12,0,74,2),(12,2,73,2),(13,0,71,2),(13,2,74,2),(14,0,76,3),(15,0,73,1),(15,1,74,3)]
for bar, beat, m, ln in mel:
    add(bell(hz(m), 4.0, 0.75), bar * BAR + beat * BEAT, 0.22)

# reverb: exponentially decaying stereo noise IR
def ir(seed):
    r = np.random.default_rng(seed); n = int(3.2 * SR); t = np.arange(n)/SR
    x = r.standard_normal(n) * np.exp(-t * 2.1)
    sos = butter(2, 5200, 'low', fs=SR, output='sos'); x = sosfilt(sos, x)
    x[:int(0.02*SR)] *= np.linspace(0, 1, int(0.02*SR))
    return x / np.sqrt(np.sum(x**2))
dry = track
L = 0.72*dry + 0.55*fftconvolve(dry, ir(1))[:len(dry)]
R = 0.72*dry + 0.55*fftconvolve(dry, ir(2))[:len(dry)]
st = np.stack([L, R], 1)

# seamless loop: fold the tail past LEN back onto the start
loop = st[:LEN].copy()
tail = st[LEN:]
loop[:len(tail)] += tail[:LEN]
# gentle high/low shaping + normalise
sos = butter(1, 60, 'high', fs=SR, output='sos'); loop = sosfilt(sos, loop, axis=0)
loop = loop / np.max(np.abs(loop)) * 0.5
import wave
pcm = (loop * 32767).astype(np.int16)
with wave.open('/home/claude/music/loop.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('seconds', LEN / SR)
