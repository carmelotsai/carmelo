# Procedural sound bed for the papercraft rail film: steam chuffs, rail clacks, whistles, paper turns at each cut,
# light ambience per stop (birds at Alishan, river at Xiluo, crowd hum at Taipei, surf at Duoliang). numpy only.
import numpy as np, wave, subprocess, os
SR, T = 48000, 57.5
N = int(SR * T)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((f - lo * 0.8) / (lo * 0.4 + 1e-9), 0, 1) * np.clip((hi * 1.25 - f) / (hi * 0.5), 0, 1)
    return np.fft.irfft(X * m, len(x))
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig)); s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))
def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

# segment starts (0.5 s crossfades): each stop is 7.0 s apart on the joined timeline
STARTS = [0, 7, 14, 21, 28, 35, 42, 49]

# ---- steam chuffs: the Shay pulls out slowly at Alishan, then runs steady ------------------------------------------
t, k = 0.35, 0
while t < T - 0.3:
    n = int(0.28 * SR); burst = band(rng.standard_normal(n), 180, 1400) * env(n, 0.006, 0.07)
    tail = band(rng.standard_normal(n), 900, 5000) * env(n, 0.01, 0.05) * 0.35
    acc = 1.0 if k % 4 == 0 else 0.7
    tunnel = 35 <= t < 42                                        # Taipei: underground, darker and a bit louder
    s = (burst + (0 if tunnel else tail)) * acc * (1.25 if tunnel else 1.0)
    add(s, t, 0.16, -0.1)
    rate = 1.3 + 2.0 * min(1, t / 4.0)                           # chuffs per second
    t += 1 / rate; k += 1

# ---- rail clacks: a pair every rail joint -------------------------------------------------------------------------
def clack():
    n = int(0.09 * SR); tt = np.arange(n) / SR
    ring = np.sin(2 * np.pi * 2300 * tt) * np.exp(-tt / 0.012) * 0.5 + np.sin(2 * np.pi * 140 * tt) * np.exp(-tt / 0.03)
    return ring + band(rng.standard_normal(n), 1500, 7000) * np.exp(-tt / 0.006) * 0.6
t = 1.5
while t < T - 0.4:
    add(clack(), t, 0.10, 0.15); add(clack(), t + 0.13, 0.08, 0.15)
    t += 1.15 if t > 4 else 1.6

# ---- steam whistle: a breathy three-tone chord --------------------------------------------------------------------
def whistle(dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * tt)
    tone = sum(a * np.sin(2 * np.pi * f * vib * tt) for f, a in [(523, 1.0), (659, 0.8), (784, 0.7), (1046, 0.25)])
    breath = band(rng.standard_normal(n), 500, 3000) * 0.5
    e = np.minimum(1, tt / 0.08) * np.minimum(1, (dur - tt) / 0.35).clip(0, 1)
    return (tone * 0.35 + breath) * e
add(whistle(1.6), 0.5, 0.22, -0.2)
add(whistle(0.45), 49.6, 0.18, -0.2); add(whistle(1.1), 50.25, 0.2, -0.2)   # Duoliang: toot-toooot by the sea

# ---- paper turn at each cut: a soft whoosh and a few crisp crinkles -------------------------------------------------
def paper():
    n = int(0.55 * SR); tt = np.arange(n) / SR
    whoosh = band(rng.standard_normal(n), 300, 2500) * np.sin(np.pi * tt / tt[-1]) ** 2 * 0.5
    out = whoosh
    for _ in range(7):
        c = int(rng.uniform(0.08, 0.4) * SR); m = int(0.025 * SR)
        out[c:c + m] += band(rng.standard_normal(m), 2500, 9000) * np.exp(-np.arange(m) / SR / 0.006) * rng.uniform(0.5, 1.0)
    return out
for s in STARTS[1:]:
    add(paper(), s - 0.05, 0.30, 0.25)

# ---- ambience per stop -----------------------------------------------------------------------------------------------
def bed(lo, hi, dur, swell=0.0, rate=0.1):
    n = int(dur * SR); x = band(rng.standard_normal(n), lo, hi); tt = np.arange(n) / SR
    fade = np.minimum(1, np.minimum(tt, dur - tt) / 0.6)
    return x * fade * (1 + swell * np.sin(2 * np.pi * rate * tt))
def bird():
    n = int(0.16 * SR); tt = np.arange(n) / SR; f = 3200 + 1400 * np.sin(np.pi * tt / tt[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1])
for t0 in [1.2, 1.45, 3.1, 4.6, 4.8, 6.1]:                     # Alishan: morning birds
    add(bird(), t0, 0.05, rng.uniform(-0.7, 0.7))
add(bed(200, 1800, 7.5, 0.3, 0.2), 7, 0.05)                    # Xiluo: the river under the bridge
add(bed(150, 900, 7.5), 35, 0.045)                             # Taipei: underground hum
add(bed(80, 700, 8.5, 0.8, 0.12), 49, 0.09)                    # Duoliang: Pacific surf

# ---- master: fades to match the picture, peak -3 dBFS -----------------------------------------------------------------
tt = np.arange(N) / SR
fade = np.minimum(1, tt / 0.4) * np.clip((T - tt) / 0.8, 0, 1)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max()); g = 10 ** (-3 / 20) / pk
st = (np.stack([L, R], 1) * g * 32767).astype(np.int16)
out = 'frames/taiwan-round-island-sfx.wav'
with wave.open(out, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('wrote', out)
