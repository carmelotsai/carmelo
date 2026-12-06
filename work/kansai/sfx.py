# Procedural sound bed for the Kansai papercraft film (numpy only): a jet landing at Kansai Airport, the express humming
# into Kyoto with a station chime, a temple bell and falling leaves at Kiyomizu, the shallow Kamo River, footsteps on
# gravel through the Fushimi Inari torii, deer calls and a cracker's crunch in Nara, the loop line rattling past
# Tsutenkaku, the night crowd and a boat on the Dotonbori canal, taiko and a shrine bell at Namba, and a last train,
# birds and a closing chord under Osaka Castle. A paper turn at every cut.
import numpy as np, wave, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
DURS = [6.5, 6.0, 6.0, 6.0, 6.5, 6.0, 6.0, 6.0, 6.0, 7.0]                 # kix kyoto kiyomizu kamogawa inari nara tsutenkaku glico namba osakajo
X = 0.5                                                                    # crossfade
STARTS = [0.0]
for d in DURS[:-1]: STARTS.append(STARTS[-1] + d - X)
T = STARTS[-1] + DURS[-1]
N = int(SR * T)
rng = np.random.default_rng(23)
L = np.zeros(N); R = np.zeros(N)
tt = np.arange(N) / SR

def band(x, lo, hi):
    Xf = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((f - lo * 0.8) / (lo * 0.4 + 1e-9), 0, 1) * np.clip((hi * 1.25 - f) / (hi * 0.5), 0, 1)
    return np.fft.irfft(Xf * m, len(x))
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig)); s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))
def fadebox(n, f=0.5):
    t = np.arange(n) / SR; d = n / SR; return np.minimum(1, np.minimum(t, d - t) / f).clip(0, 1)
def bed(lo, hi, dur, swell=0.0, rate=0.1, f=0.6):
    n = int(dur * SR); x = band(rng.standard_normal(n), lo, hi); t = np.arange(n) / SR
    return x * fadebox(n, f) * (1 + swell * np.sin(2 * np.pi * rate * t))
def chirp(f0, f1, dur):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * np.sin(np.pi * t / t[-1]); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1])
def bell(f=520, dur=2.4, decay=0.9):
    n = int(dur * SR); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (decay / k)) for k, a in [(1, 1), (2.76, 0.5), (5.4, 0.25)])
def thump(dur=0.25, lo=40, hi=200):
    n = int(dur * SR); t = np.arange(n) / SR; return band(rng.standard_normal(n), lo, hi) * np.exp(-t / (dur / 4)) + np.sin(2 * np.pi * 55 * t) * np.exp(-t / (dur / 5))
def tone(fs, dur, att=0.01, rel=0.4):
    n = int(dur * SR); t = np.arange(n) / SR; env = np.minimum(1, t / att) * np.exp(-t / rel)
    return sum(a * np.sin(2 * np.pi * f * t) for f, a in fs) * env

def paper():
    n = int(0.55 * SR); t = np.arange(n) / SR
    out = band(rng.standard_normal(n), 300, 2500) * np.sin(np.pi * t / t[-1]) ** 2 * 0.5
    for _ in range(7):
        c = int(rng.uniform(0.08, 0.4) * SR); m = int(0.025 * SR)
        out[c:c + m] += band(rng.standard_normal(m), 2500, 9000) * np.exp(-np.arange(m) / SR / 0.006) * rng.uniform(0.5, 1.0)
    return out
for s in STARTS[1:]: add(paper(), s - 0.05, 0.3, 0.25)

def train(dur, speed=1.0, clack=True):                                     # an EMU: motor whine rising, wheels on joints
    n = int(dur * SR); t = np.arange(n) / SR
    f = 380 + 260 * speed * np.clip(t / 2.5, 0, 1); whine = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.1
    out = band(rng.standard_normal(n), 60, 500) * 0.6 + whine
    if clack:
        period = 0.42 / speed; k = 0.0
        while k < dur - 0.1:
            for dt in (0, 0.09):
                i = int((k + dt) * SR); m = int(0.05 * SR)
                if i + m < n: out[i:i + m] += band(rng.standard_normal(m), 200, 2400) * np.exp(-np.arange(m) / SR / 0.012) * 1.4
            k += period
    return out * fadebox(n, 0.6)

s = STARTS
# 1. Kansai Airport: the jet's roar and whine falling as it lands, the bump and squeal of touchdown, reverse thrust
n = int(DURS[0] * SR); t = np.arange(n) / SR
roar = band(rng.standard_normal(n), 60, 1800) * (1.0 - 0.35 * np.clip(t / 4.2, 0, 1)) + 0.6 * band(rng.standard_normal(n), 2500, 6000) * np.exp(-t / 3)
whine = np.sin(2 * np.pi * np.cumsum(2800 - 600 * np.clip(t / 5, 0, 1)) / SR) * 0.08
rev = band(rng.standard_normal(n), 80, 1200) * np.clip((t - 4.5) / 0.4, 0, 1) * np.clip((6.3 - t) / 0.8, 0, 1) * 0.9
add((roar + whine + rev) * fadebox(n, 0.4), s[0], 0.16, 0.1)
add(thump(0.35), s[0] + 4.2, 0.35); add(band(rng.standard_normal(int(0.4 * SR)), 1800, 5000) * np.exp(-np.arange(int(0.4 * SR)) / SR / 0.12), s[0] + 4.22, 0.12, -0.2)
# 2. Kyoto: the express humming in, then the station's chime
add(train(DURS[1], 0.9), s[1], 0.13, -0.1)
for i, f in enumerate([659, 523, 587, 392]): add(tone([(f, 1), (f * 2, 0.3), (f * 3, 0.08)], 0.9, rel=0.35), s[1] + 1.2 + i * 0.32, 0.07, 0.4)
add(bed(300, 3000, DURS[1], 0.2, 0.3), s[1], 0.025)                         # the station crowd
# 3. Kiyomizu: a deep temple bell, the wind in the maples, a crow
add(bell(110, 5.0, 2.2), s[2] + 0.4, 0.14, -0.2)
add(bed(1200, 6000, DURS[2], 0.6, 0.25, 1.0), s[2], 0.05, 0.3)
add(band(chirp(900, 700, 0.35) + 0.4 * chirp(900, 700, 0.35) ** 2, 400, 3000), s[2] + 3.6, 0.06, 0.6)
# 4. Kamo River: the shallow water running over stones, a black kite's whistle, voices on the bank
add(bed(250, 3500, DURS[3], 0.4, 0.7), s[3], 0.075, -0.2)
add(chirp(2600, 1700, 0.9), s[3] + 1.8, 0.05, 0.5); add(chirp(2400, 1900, 0.5), s[3] + 2.8, 0.04, 0.5)
add(bed(250, 1800, DURS[3], 0.5, 0.4), s[3], 0.02, 0.4)
# 5. Fushimi Inari: our own footsteps on gravel, a suzu bell somewhere ahead, crows high in the cedars
k = 0.25
while k < DURS[4] - 0.2:
    m = int(0.14 * SR); add(band(rng.standard_normal(m), 1200, 7000) * np.exp(-np.arange(m) / SR / 0.04) + band(rng.standard_normal(m), 100, 600) * np.exp(-np.arange(m) / SR / 0.03) * 0.6, s[4] + k, 0.14, -0.15 if int(k * 3.6) % 2 else 0.15)
    k += 1 / 1.8
for t0 in (1.6, 1.75, 1.9): add(bell(2100, 0.8, 0.25), s[4] + t0, 0.04, 0.2)
for t0 in (3.4, 3.8): add(band(chirp(800, 650, 0.32), 400, 3000), s[4] + t0, 0.06, -0.6)
add(bed(150, 1200, DURS[4], 0.3, 0.2), s[4], 0.04)                          # the hush of the wood
# 6. Nara: the park's air, a deer's high call, the crunch of the cracker as it's taken
add(bed(400, 3000, DURS[5], 0.3, 0.2), s[5], 0.035)
for t0 in (1.2, 4.0): add(chirp(1800, 2600, 0.45) + 0.3 * chirp(3600, 5200, 0.45), s[5] + t0, 0.06, -0.3)
for t0 in (5.0, 5.12, 5.25): m = int(0.06 * SR); add(band(rng.standard_normal(m), 1500, 8000) * np.exp(-np.arange(m) / SR / 0.015), s[5] + t0, 0.12, 0.1)
# 7. Tsutenkaku: the loop line rattling along the viaduct, the street's bustle
add(train(DURS[6], 1.2), s[6], 0.14, 0.3)
add(bed(250, 2500, DURS[6], 0.4, 0.5), s[6], 0.04, -0.2)
# 8. Dotonbori at night: the crowd, the hum of neon, the cruise boat's motor, a burst of laughter
add(bed(200, 2400, DURS[7], 0.3, 0.3), s[7], 0.06)
add(np.sin(2 * np.pi * 120 * np.arange(int(DURS[7] * SR)) / SR) * fadebox(int(DURS[7] * SR)), s[7], 0.01, 0.5)
n = int(DURS[7] * SR); t = np.arange(n) / SR; add(band(rng.standard_normal(n), 50, 300) * (1 + 0.5 * np.sin(2 * np.pi * 14 * t)) * fadebox(n), s[7], 0.06, -0.3)
add(bed(500, 3000, 0.8, 0.8, 4.0, 0.2), s[7] + 3.4, 0.05, 0.4)
# 9. Namba Yasaka: taiko, a clap of hands, the shrine's bell rope
for i, t0 in enumerate([0.5, 1.0, 1.25, 1.5, 2.5, 3.0, 3.25, 3.5, 4.5]): add(thump(0.45, 40, 260), s[8] + t0, 0.3 if i % 4 == 3 else 0.2, -0.1)
for t0 in (2.0, 2.15): m = int(0.05 * SR); add(band(rng.standard_normal(m), 800, 5000) * np.exp(-np.arange(m) / SR / 0.01), s[8] + t0, 0.12, 0.3)
add(bell(1800, 1.2, 0.35) + bell(2250, 1.2, 0.3), s[8] + 4.9, 0.04, 0.3)
# 10. Osaka Castle: the loop line once more, birds, the breeze, and a closing chord
add(train(4.5, 1.0), s[9], 0.12, 0.2)
for t0 in (1.0, 1.25, 2.6, 4.0, 4.3): add(chirp(3000, 4300, 0.13), s[9] + t0, 0.04, rng.uniform(-0.7, 0.7))
add(bed(300, 2400, DURS[9], 0.5, 0.2, 1.0), s[9], 0.035)
for f, d in [(262, 0), (330, 0.08), (392, 0.16), (523, 0.24)]: add(tone([(f, 1), (f * 2, 0.25)], 3.4, att=0.05, rel=1.4), s[9] + 3.4 + d, 0.05)

fade = np.minimum(1, tt / 0.4) * np.clip((T - tt) / 0.8, 0, 1)
L *= fade; R *= fade
g = 10 ** (-3 / 20) / max(np.abs(L).max(), np.abs(R).max())
st = (np.stack([L, R], 1) * g * 32767).astype(np.int16)
os.makedirs('frames', exist_ok=True)
with wave.open('frames/kansai-sfx.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('wrote frames/kansai-sfx.wav', round(T, 2))
