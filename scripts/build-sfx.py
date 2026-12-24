"""Makes every sound in the app from scratch, so there are no licences to track.

    python3 -m pip install numpy && python3 scripts/build-sfx.py

All the musical ones are in C, so a horn, a right answer and a sticker can overlap without a clash.
Levels are set by loudness, not by peak, so nothing jumps out. Change them in LEVEL.
"""
import os, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sfx')
rng = np.random.default_rng(66)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'])}


def hz(name, up=0):
    """'A4' to 440. up is in semitones."""
    return 440 * 2 ** ((NOTE[name[:-1]] + 12 * int(name[-1]) + up - 57) / 12)


def secs(dur): return np.arange(int(SR * dur)) / SR
def ease(x): return 0.5 - 0.5 * np.cos(np.pi * np.clip(x, 0, 1))


def fade(x, a=0.002, b=0.012):
    """No sound starts or stops on a click."""
    n, m = max(1, int(a * SR)), max(1, int(b * SR))
    x = x.copy(); x[:n] *= ease(np.linspace(0, 1, n)); x[-m:] *= ease(np.linspace(1, 0, m))
    return x


def eq(x, curve):
    """Any tone control you like: curve takes frequencies and returns gains."""
    n = len(x) + 2048
    return np.fft.irfft(np.fft.rfft(x, n) * curve(np.fft.rfftfreq(n, 1 / SR)), n)[:len(x)]


def low(f, steep=2): return lambda q: 1 / np.sqrt(1 + (q / f) ** (2 * steep))
def high(f, steep=2): return lambda q: 1 / np.sqrt(1 + (f / np.maximum(q, 1)) ** (2 * steep))
def band(a, b, steep=2): return lambda q: high(a, steep)(q) * low(b, steep)(q)
def hiss(dur): return rng.standard_normal(int(SR * dur))


def mix(*parts):
    """(start in seconds, sound) or (start, sound, volume)."""
    out = np.zeros(max(int(p[0] * SR) + len(p[1]) for p in parts))
    for p in parts:
        o = int(p[0] * SR); out[o:o + len(p[1])] += p[1] * (p[2] if len(p) > 2 else 1)
    return out


def struck(f, dur, modes, knock=0.0, knock_at=1800):
    """Something hit with a mallet: each mode is (times the pitch, how loud, how long it rings)."""
    t = secs(dur)
    x = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * f * r * t + p) for p, (r, a, d) in enumerate(modes) if f * r < 17000)
    if knock: x = x + knock * eq(hiss(dur) * np.exp(-t / 0.004), band(knock_at * 0.4, knock_at * 1.6))
    return fade(x, 0.0008, min(0.05, dur / 3))


def marimba(f, dur=0.7, soft=1.0): return struck(f, dur, [(1, 1, 0.2 * soft), (3.93, 0.32, 0.055), (9.4, 0.1, 0.018)], 0.5)
def celesta(f, dur=1.1): return struck(f, dur, [(1, 1, 0.34), (2.002, 0.22, 0.2), (3.98, 0.2, 0.1), (6.9, 0.07, 0.04)], 0.12, 5000)


def room(x, wet=0.12, size=0.28, bright=5200):
    """A little space around a sound, a bit different in each ear."""
    out = []
    for ear in range(2):
        n = int(SR * size * 1.6)
        ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (size / 3.2))
        ir = eq(ir, band(260, bright, 1)); ir[:int(SR * (0.006 + 0.003 * ear))] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        m = len(x) + n
        w = np.fft.irfft(np.fft.rfft(x, 2 * m) * np.fft.rfft(ir, 2 * m), 2 * m)[:m]
        out.append(np.pad(x, (0, n)) + wet * w)
    y = np.stack(out)
    # Stop once the tail can no longer be heard.
    loud = np.abs(y).max(axis=0); end = np.nonzero(loud > loud.max() * 0.006)[0][-1]
    return np.stack([fade(c[:end + 1], 0.0005, 0.06) for c in y])


def horn(notes, dur, bright=1.0, attack=0.018, body=(620, 1500, 2700), scoop=0.35, release=0.05):
    """A brass horn: reeds that start a hair flat, open up into their upper harmonics, and sag as the air goes.
    body is where the metal of the horn rings."""
    t = secs(dur + release); x = np.zeros(len(t))
    for i, f in enumerate(notes):
        for cents in (-4, 3.5):  # two reeds, never quite in tune, so it shimmers
            bend = -scoop * np.exp(-t / 0.018) - 0.7 * ease((t - dur) / release)
            wobble = 0.03 * np.sin(2 * np.pi * 5.3 * t + i)
            ph = 2 * np.pi * np.cumsum(f * 2 ** ((bend + wobble + cents / 100) / 12)) / SR + rng.uniform(0, 6)
            for k in range(1, int(min(28, 11000 / f)) + 1):
                q = k * f
                ring = 0.25 + sum(g * np.exp(-((np.log2(q / b)) / 0.42) ** 2) for b, g in zip(body, (1.0, 0.85 * bright, 0.5 * bright)))
                # The higher the harmonic, the later it speaks.
                speak = ease(t / (attack * (0.7 + 0.13 * k)))
                x += ring / k ** 0.55 * speak * np.sin(k * ph) * (0.86 ** i)
    x *= 1 - ease((t - dur) / release)
    x += 0.02 * np.abs(x).max() * eq(hiss(dur + release), band(1500, 5000)) * ease(t / attack) * (1 - ease((t - dur) / release))
    x = np.tanh(1.5 * x / np.abs(x).max())
    return fade(eq(eq(x, high(110)), low(5500, 1)), 0.001, 0.008)


# How open a mouth is: the first three resonances of each vowel, plus a hum with the lips closed.
VOWEL = {'a': (760, 1250, 2600), 'o': (520, 900, 2500), 'u': (350, 780, 2300), 'e': (520, 1800, 2550), 'i': (310, 2200, 2950), 'm': (260, 980, 2200)}


def voice(pitch, mouth, loud, size=1.0, growl=0.0, reed=0.0, breath=0.012):
    """A voice that sings vowels. pitch, mouth (three rows) and loud are curves, one value per sample.
    size above 1 is a smaller head. reed makes it sound more like a horn and less like a person."""
    n = len(pitch); t = np.arange(n) / SR
    drift = 1 + 0.004 * np.sin(2 * np.pi * 5.1 * t) + 0.002 * np.sin(2 * np.pi * 8.7 * t + 1)
    ph = 2 * np.pi * np.cumsum(pitch * drift) / SR
    x = np.zeros(n)
    for k in range(1, int(min(60, 7500 / pitch.min())) + 1):
        q = pitch * k
        g = sum(a / (1 + ((q - f * size) / (w * size)) ** 2) for f, w, a in zip(mouth, (95, 130, 200), (1, 0.62, 0.3)))
        x += (g + 0.05 + 0.1 * reed) / k ** (0.75 - 0.3 * reed) * np.sin(k * ph) * (q < 8000)
    if growl: x *= 1 + growl * np.sin(ph / 2)
    x += breath * np.abs(x).max() * eq(hiss(n / SR + 1)[:n], band(1800, 6000))
    # Without this the top end buzzes like a kazoo.
    return eq(x, low(3600)) * loud


def babble(seed, says, base, size, pace=0.13, swing=4.0, reed=0.3, end=-2.0, gap=0.35):
    """How a car talks: made-up syllables in its own pitch and pace, with a tune that goes somewhere."""
    r = np.random.default_rng(seed); n = len(says); dur = [pace * r.uniform(0.85, 1.2) for _ in says]
    dur[-1] *= 1.6
    N = int(SR * (sum(dur) + 0.05)); t = np.arange(N) / SR
    knots_t, tune, amp_t, amp, mouth_t, mouth = [0], [r.uniform(0, swing / 2)], [0], [0], [], []
    at = 0.0
    for i, v in enumerate(says):
        d = dur[i]; step = r.uniform(-swing / 2, swing / 2) if i < n - 1 else end
        knots_t.append(at + d * 0.45); tune.append(step + (1.2 if i == 0 else 0))
        # Lips closed, then open, then nearly closed again.
        mouth_t += [at, at + min(0.045, d * 0.35), at + d * 0.8]; mouth += [VOWEL['m'], VOWEL[v], VOWEL[v]]
        amp_t += [at + 0.006, at + min(0.035, d * 0.3), at + d * 0.7, at + d]; amp += [gap * (i > 0), 1.0, 0.85, gap if i < n - 1 else 0.0]
        at += d
    knots_t.append(at); tune.append(end - 1.0)
    smooth = lambda y, ms: np.convolve(np.pad(y, int(SR * ms / 1000), mode='edge'), np.hanning(2 * int(SR * ms / 1000) + 1) / np.hanning(2 * int(SR * ms / 1000) + 1).sum(), 'valid')
    pitch = base * 2 ** (smooth(np.interp(t, knots_t, tune), 22) / 12)
    lips = [smooth(np.interp(t, mouth_t, [m[j] for m in mouth]), 9) for j in range(3)]
    return fade(voice(pitch, lips, smooth(np.interp(t, amp_t, amp), 7), size, reed=reed), 0.004, 0.03)


def ears(x):
    """Loudness of the loudest tenth of a second, in dB, weighted for how little small speakers and ears care about bass."""
    m = x if x.ndim == 1 else x.mean(axis=0)
    y = eq(m, lambda q: high(320)(q) * (1 + 0.5 * np.exp(-((np.log2(np.maximum(q, 1) / 3200)) / 0.9) ** 2)))
    w = int(SR * 0.1); p = np.convolve(np.pad(y ** 2, (w, w)), np.ones(w) / w, 'valid')
    return 10 * np.log10(p.max() + 1e-12)


# Small touches stay well under the ones that mean something.
LEVEL = {'tap': -27, 'tick': -29.5, 'roll': -24, 'right': -15.5, 'wrong': -18, 'sticker': -17.5, 'win': -14, 'moo': -16.5, 'blow': -15.5, 'horn': -16, 'talk': -18}
sizes = {}


def save(name, x):
    x = x * 10 ** ((LEVEL[name.split('-')[0]] - ears(x)) / 20)
    # Round off the few peaks that would not fit, instead of clipping them.
    over = np.abs(x) > 0.6; x = np.where(over, np.sign(x) * (0.6 + 0.3 * np.tanh((np.abs(x) - 0.6) / 0.3)), x)
    y = np.atleast_2d(x); y = y + (rng.random(y.shape) - rng.random(y.shape)) / 32768
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(len(y)); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1).T * 32767).astype('<i2').tobytes())
    sizes[name] = os.path.getsize(os.path.join(OUT, name + '.wav')) // 1024


for old in os.listdir(OUT):
    if old.endswith('.wav'): os.remove(os.path.join(OUT, old))

# --- under your finger -------------------------------------------------------------------------------------------
# Three knocks on a wooden sign, so a run of taps never sounds like a machine.
for i, f in enumerate([880, 932, 838]):
    save(f'tap-{i + 1}', struck(f, 0.09, [(1, 1, 0.016), (2.41, 0.45, 0.008), (4.3, 0.2, 0.004)], 0.7, 2600))
for i, f in enumerate([1960, 2093]):
    save(f'tick-{i + 1}', struck(f, 0.05, [(1, 1, 0.008), (2.6, 0.35, 0.004)], 0.4, 5200))
# Rubber on road, passing by, with the joints in the road going under the wheels slower and slower.
t = secs(0.62)
tire = eq(hiss(0.62), band(240, 1500, 1)) * ease(t / 0.13) * (1 - ease((t - 0.2) / 0.42))
bumps = [(at, struck(f, 0.08, [(1, 1, 0.014), (2.3, 0.4, 0.007)], 0.4, 1400), 0.9 - i * 0.11) for i, (at, f) in enumerate([(0.03, 520), (0.09, 494), (0.165, 466), (0.255, 440), (0.365, 415)])]
save('roll', mix((0, tire, 0.55), *bumps))

# --- getting it right, and not ------------------------------------------------------------------------------------
# Two notes going up. Every right answer in a row starts a little higher.
for i, (a, b, top) in enumerate([('G5', 'C6', None), ('A5', 'D6', None), ('B5', 'E6', None), ('D6', 'G6', 'C7')]):
    parts = [(0, marimba(hz(a)), 0.9), (0, celesta(hz(a), 0.7), 0.35), (0.09, marimba(hz(b)), 1), (0.09, celesta(hz(b), 0.9), 0.55)]
    if top: parts.append((0.18, celesta(hz(top), 0.8), 0.4))
    save(f'right-{i + 1}', room(mix(*parts), 0.16, 0.3))
# Two soft notes going down. Nobody gets buzzed at.
save('wrong', room(mix((0, marimba(hz('Eb4'), 0.5, 0.8)), (0, marimba(hz('Eb5'), 0.4, 0.5), 0.45), (0.17, marimba(hz('C4'), 0.7, 1.1), 1.1), (0.17, marimba(hz('C5'), 0.5, 0.5), 0.45)), 0.1, 0.22))
# Peel, press down, shine.
t = secs(0.11)
peel = eq(hiss(0.11), band(1800, 7500, 1)) * ease(t / 0.09) * (1 - ease((t - 0.09) / 0.02)) * (1 + 0.6 * np.sign(np.sin(2 * np.pi * 85 * t)))
save('sticker', room(mix((0, fade(peel), 0.16), (0.11, struck(210, 0.12, [(1, 1, 0.03), (2.2, 0.5, 0.012)], 1.2, 1500), 0.75), (0.17, celesta(hz('E6'), 0.8), 0.5), (0.24, celesta(hz('G6'), 0.9), 0.42), (0.31, celesta(hz('C7'), 0.9), 0.32)), 0.18, 0.32))
# Over the finish line: a run up, a chord that rings, and a brush of cymbal.
run = [(i * 0.085, marimba(hz(n), 0.8), 0.8) for i, n in enumerate(['C5', 'E5', 'G5', 'A5'])] + [(i * 0.085, celesta(hz(n), 0.6), 0.25) for i, n in enumerate(['C5', 'E5', 'G5', 'A5'])]
chord = [(0.36 + i * 0.012, marimba(hz(n), 1.2, 1.6), 0.75) for i, n in enumerate(['C4', 'G4', 'C5', 'E5', 'G5', 'C6'])] + [(0.36 + i * 0.012, celesta(hz(n), 1.6), 0.42) for i, n in enumerate(['E5', 'G5', 'C6', 'E6'])]
t = secs(1.1)
brush = eq(hiss(1.1), high(5200, 1)) * ease(t / 0.02) * np.exp(-t / 0.26)
brass = horn([hz('C4'), hz('G4'), hz('E5')], 0.34, 0.55, 0.03, release=0.16)
save('win', room(mix(*run, *chord, (0.35, brush, 0.045), (0.36, brass, 0.4), (0.62, celesta(hz('G6'), 0.9), 0.2), (0.72, celesta(hz('C7'), 0.9), 0.2)), 0.2, 0.45))

# --- eight horns ---------------------------------------------------------------------------------------------------
SMALL, WIDE, DEEP = (900, 2000, 3300), (620, 1500, 2700), (430, 1050, 2300)
beep = lambda notes, dur, **k: horn([hz(n) for n in notes], dur, **k)
save('horn-camper', room(mix((0, beep(['F4', 'A4'], 0.1)), (0.18, beep(['F4', 'A4'], 0.24))), 0.1))
save('horn-bug', room(mix((0, beep(['E5', 'G5'], 0.065, attack=0.01, body=SMALL, scoop=1.6)), (0.13, beep(['E5', 'G5'], 0.1, attack=0.01, body=SMALL, scoop=1.6))), 0.1))
# Ah-oo-gah: a crank horn from about 1920, which only a pickup could still have.
t = secs(0.74)
crank = np.interp(t, [0, 0.13, 0.24, 0.32, 0.4, 0.6, 0.74], [-9, 2, 1, -7, -4.5, -5, -12])
f = hz('A4') * 2 ** (np.convolve(np.pad(crank, 660, mode='edge'), np.ones(1321) / 1321, 'valid') / 12)
ph = 2 * np.pi * np.cumsum(f) / SR
ooga = sum((0.3 + np.exp(-((np.log2(k * f / 1150)) / 0.6) ** 2) + 0.6 * np.exp(-((np.log2(k * f / 2700)) / 0.4) ** 2)) / k ** 0.4 * np.sin(k * ph + k) * (k * f < 9000) for k in range(1, 26))
ooga *= (1 + 0.45 * np.sin(ph / 4)) * np.interp(t, [0, 0.03, 0.24, 0.3, 0.36, 0.6, 0.74], [0, 1, 0.9, 0.45, 1, 0.8, 0])
save('horn-pickup', room(fade(eq(np.tanh(1.3 * ooga / np.abs(ooga).max()), low(5000, 1))), 0.1))
save('horn-bus', room(mix((0, beep(['C4', 'E4', 'G4'], 0.15, attack=0.03, body=DEEP)), (0.23, beep(['C4', 'E4', 'G4'], 0.34, attack=0.03, body=DEEP))), 0.12, 0.34))
# Air horns take a moment to fill, and everybody for a mile gets the echo.
save('horn-rig', room(beep(['C3', 'G3', 'Bb3', 'E4'], 0.8, attack=0.075, body=DEEP, scoop=0.9, release=0.16), 0.24, 0.7, 3200))
save('horn-scooter', room(mix(*[(i * 0.095, beep(['C6'], 0.05, attack=0.006, body=(1150, 2200, 3400), scoop=1.2)) for i in range(3)]), 0.08))
# A music box that has been round the block. The tune is ours.
tune = [(0, 'E5'), (0.13, 'G5'), (0.26, 'C6'), (0.45, 'A5'), (0.58, 'G5'), (0.71, 'E6'), (0.9, 'C6')]
save('horn-cone', room(mix(*[(at, celesta(hz(n), 0.9), 1) for at, n in tune], *[(at, struck(hz(n, 12), 0.3, [(1, 1, 0.07)]), 0.16) for at, n in tune], (0, celesta(hz('C5'), 0.9), 0.35), (0.45, celesta(hz('F4'), 0.9), 0.4), (0.9, celesta(hz('C4'), 1.1), 0.45)), 0.2, 0.4))
save('horn-racer', room(mix((0, beep(['C5', 'E5'], 0.06, bright=1.25, attack=0.009)), (0.1, beep(['C5', 'E5'], 0.06, bright=1.25, attack=0.009)), (0.2, beep(['G5', 'C6'], 0.24, bright=1.25, attack=0.011))), 0.13, 0.3))

# --- and eight voices ----------------------------------------------------------------------------------------------
# A short thing to say and a longer one, for each car.
WHO = {
    'camper': dict(base=165, size=1.02, pace=0.165, swing=5, reed=0.25, end=-3),
    'bug': dict(base=350, size=1.42, pace=0.092, swing=8, reed=0.2, end=5),
    'pickup': dict(base=128, size=0.96, pace=0.18, swing=4, reed=0.4, end=-4),
    'bus': dict(base=232, size=1.14, pace=0.128, swing=5, reed=0.3, end=-2),
    'rig': dict(base=98, size=0.86, pace=0.17, swing=3, reed=0.45, end=-3),
    'scooter': dict(base=300, size=1.34, pace=0.07, swing=9, reed=0.45, end=3),
    'cone': dict(base=290, size=1.26, pace=0.14, swing=9, reed=0.1, end=4),
    'racer': dict(base=190, size=1.08, pace=0.145, swing=7, reed=0.2, end=-5),
}
SHORT, LONG = {'scooter': 'aioea', 'bug': 'eoai'}, {'scooter': 'oaeiaoeiao', 'bug': 'aeoiaeoa'}
for i, (who, how) in enumerate(WHO.items()):
    save(f'talk-{who}-1', babble(20 + i, SHORT.get(who, 'oae'), **how))
    save(f'talk-{who}-2', babble(40 + i, LONG.get(who, 'aoeuao'), **how))

# --- odds and ends -------------------------------------------------------------------------------------------------
# Mouth shut, mouth open, and a long way down.
t = secs(1.0); k = [0, 0.16, 0.34, 0.7, 1.0]
smooth = lambda y: np.convolve(np.pad(y, 1100, mode='edge'), np.hanning(2201) / np.hanning(2201).sum(), 'valid')
save('moo', room(fade(voice(smooth(np.interp(t, k, [128, 150, 172, 158, 108])), [smooth(np.interp(t, k, [VOWEL['m'][j], VOWEL['m'][j], (590, 960, 2350)[j], (470, 850, 2300)[j], VOWEL['u'][j]])) for j in range(3)], smooth(np.interp(t, k, [0, 0.55, 1, 0.8, 0])), 0.92, growl=0.16, reed=0.2, breath=0.03), 0.02, 0.1), 0.12, 0.4))
# The cap goes, then the steam, with a whistle in it that runs out of puff.
t = secs(1.5)
steam = eq(hiss(1.5), band(1600, 9000, 1)) * ease(t / 0.05) * np.exp(-t / 0.5) * (1 + 0.25 * np.sin(2 * np.pi * 13 * t) * np.exp(-t))
f = 2350 * 2 ** (np.interp(t, [0, 0.12, 0.7, 1.5], [-7, 1, 0, -14]) / 12)
whistle = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 11 * t))) / SR) * ease(t / 0.1) * np.exp(-t / 0.42)
s = secs(0.42)
spring = np.sin(2 * np.pi * np.cumsum(240 + 420 * s / 0.42 + 90 * np.sin(2 * np.pi * 22 * s)) / SR) * np.exp(-s / 0.13)
pop = struck(150, 0.3, [(1, 1, 0.07), (1.9, 0.6, 0.03), (3.4, 0.3, 0.015)], 2.0, 1100)
save('blow', room(mix((0, eq(pop, high(160)), 0.8), (0.02, fade(spring), 0.45), (0.06, fade(steam, 0.01, 0.2), 0.24), (0.1, fade(whistle, 0.01, 0.2), 0.13)), 0.12, 0.35))

print(sizes, sum(sizes.values()), 'KB')
