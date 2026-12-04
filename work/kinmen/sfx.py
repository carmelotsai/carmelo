# Procedural sound bed for the Kinmen papercraft film (numpy only): the ferry's horn, the island bus's engine and tyres,
# a paper turn at every cut, and each stop's own air: harbour gulls and lapping water at Shuitou, the flats at Jiangong,
# a tower bell at Juguang, the tunnel's echo at Zhaishan, mountain birds at Taiwu, the north-east wind at the wind
# lion, rustling sorghum, cormorant wings over Cihu, surf and a farewell toot on the bridge at sunset.
import numpy as np, wave, os
os.chdir('/home/user/carmelo/work/kinmen')
SR = 48000
STARTS = [0, 7.0, 13.0, 19.0, 25.0, 31.0, 37.0, 43.0, 49.0]           # segment starts on the joined timeline (0.5 s crossfades)
T = 57.0
N = int(SR * T)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((f - lo * 0.8) / (lo * 0.4 + 1e-9), 0, 1) * np.clip((hi * 1.25 - f) / (hi * 0.5), 0, 1)
    return np.fft.irfft(X * m, len(x))
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig)); s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))
def fadebox(n, f=0.5):
    t = np.arange(n) / SR; d = n / SR; return np.minimum(1, np.minimum(t, d - t) / f).clip(0, 1)
def bed(lo, hi, dur, swell=0.0, rate=0.1, f=0.6):
    n = int(dur * SR); x = band(rng.standard_normal(n), lo, hi); tt = np.arange(n) / SR
    return x * fadebox(n, f) * (1 + swell * np.sin(2 * np.pi * rate * tt))

# ---- the bus: a low diesel rumble under the whole film, idling at first, a gear change, tyre hiss on the road ----------
tt = np.arange(N) / SR
rpm = 22 + 10 * np.clip(tt / 3, 0, 1)                                     # firing rate rises as the bus pulls away
phase = 2 * np.pi * np.cumsum(rpm) / SR
engine = (np.sin(phase) * 0.6 + np.sin(2 * phase) * 0.3 + np.sin(3 * phase + 0.4) * 0.15) * (0.75 + 0.25 * np.sin(phase * 0.5) ** 2)
engine = band(engine + band(rng.standard_normal(N), 40, 260) * 0.5, 30, 420)
hiss = band(rng.standard_normal(N), 900, 5000) * np.clip((tt - 1.5) / 2, 0, 1) * 0.35
L += (engine * 0.09 + hiss * 0.022); R += (engine * 0.09 + hiss * 0.022)

# ---- the ferry's horn: two deep tones, long, at the very start --------------------------------------------------------
def horn(dur, f0=98):
    n = int(dur * SR); t = np.arange(n) / SR
    tone = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(f0, 1), (f0 * 1.5, 0.7), (f0 * 2, 0.45), (f0 * 3, 0.2)])
    return (tone * 0.5 + band(rng.standard_normal(n), 80, 600) * 0.3) * fadebox(n, 0.25)
add(horn(1.8), 0.4, 0.32, 0.3)

# ---- a paper turn at every cut ---------------------------------------------------------------------------------------
def paper():
    n = int(0.55 * SR); t = np.arange(n) / SR
    out = band(rng.standard_normal(n), 300, 2500) * np.sin(np.pi * t / t[-1]) ** 2 * 0.5
    for _ in range(7):
        c = int(rng.uniform(0.08, 0.4) * SR); m = int(0.025 * SR)
        out[c:c + m] += band(rng.standard_normal(m), 2500, 9000) * np.exp(-np.arange(m) / SR / 0.006) * rng.uniform(0.5, 1.0)
    return out
for s in STARTS[1:]: add(paper(), s - 0.05, 0.3, 0.25)

# ---- each stop's air -------------------------------------------------------------------------------------------------------
def chirp(f0, f1, dur):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * np.sin(np.pi * t / t[-1]); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1])
def gull():                                                               # a falling, laughing two-part call
    a = chirp(1800, 1100, 0.22); b = chirp(1600, 900, 0.3); out = np.concatenate([a, np.zeros(int(0.05 * SR)), b]); return band(out + 0.3 * out ** 2, 600, 5000)
def bell(f=520, dur=2.4):
    n = int(dur * SR); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (0.9 / k)) for k, a in [(1, 1), (2.76, 0.5), (5.4, 0.25)])
def wings(dur):                                                           # a flock beating past: soft noise thumps
    n = int(dur * SR); out = np.zeros(n); t = 0.0
    while t < dur - 0.1: i = int(t * SR); m = int(0.07 * SR); out[i:i + m] += band(rng.standard_normal(m), 150, 1200) * np.hanning(m); t += rng.uniform(0.06, 0.14)
    return out * fadebox(n, 0.8)
s0, s1, s2, s3, s4, s5, s6, s7, s8 = STARTS
add(bed(120, 900, 7.5, 0.6, 0.18), s0, 0.06, 0.4)                        # Shuitou: water lapping the quay
for t0 in [2.2, 4.0, 5.6]: add(gull(), s0 + t0, 0.08, rng.uniform(-0.6, 0.6))
add(bed(150, 1200, 6.5, 0.3, 0.12), s1, 0.05, 0.4)                        # Jiangong: the wide, quiet flat
for t0 in [1.0, 3.6]: add(gull(), s1 + t0, 0.06, 0.6)
add(bell(), s2 + 1.2, 0.07, -0.3)                                         # Juguang: a temple bell across the pond
add(bed(100, 500, 6.5), s3, 0.06); add(horn(0.6, 70), s3 + 2.0, 0.06, 0.5)   # Zhaishan: the tunnel's hollow hum, a distant boat
for t0 in [0.8, 1.1, 2.6, 4.3, 4.6]: add(chirp(3200, 4400, 0.14), s4 + t0, 0.05, rng.uniform(-0.7, 0.7))   # Taiwu: hill birds
add(bed(200, 1600, 6.5, 0.9, 0.35, 1.0), s5, 0.07, -0.2)                  # the wind lion: the north-east wind gusting
add(bed(1500, 7000, 6.5, 0.5, 0.6), s6, 0.05, -0.3)                       # sorghum heads rustling
add(wings(4.0), s7 + 1.5, 0.12, -0.5)                                      # Cihu: cormorant wings passing
add(bed(80, 700, 8.0, 0.8, 0.12), s8, 0.09)                               # the bridge: surf far below
def toot(dur):
    n = int(dur * SR); t = np.arange(n) / SR; tone = sum(a * np.sign(np.sin(2 * np.pi * f * t)) * 0.3 for f, a in [(392, 1), (494, 0.8)]); return band(tone, 200, 3000) * fadebox(n, 0.03)
add(toot(0.22), s8 + 4.6, 0.12, -0.2); add(toot(0.5), s8 + 4.95, 0.12, -0.2)   # the bus says goodbye

# ---- master ----------------------------------------------------------------------------------------------------------------
fade = np.minimum(1, tt / 0.4) * np.clip((T - tt) / 0.8, 0, 1)
L *= fade; R *= fade
g = 10 ** (-3 / 20) / max(np.abs(L).max(), np.abs(R).max())
st = (np.stack([L, R], 1) * g * 32767).astype(np.int16)
with wave.open('frames/kinmen-sfx.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('wrote frames/kinmen-sfx.wav')
