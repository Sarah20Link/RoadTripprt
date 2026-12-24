"""Synthesises the app's sound effects, so there are no licences to track. python3 scripts/build-sfx.py"""
import math, random, struct, wave, os

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sfx')

def save(name, samples, gain=0.8):
    peak = max(abs(s) for s in samples) or 1
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(s / peak * gain * 32767)) for s in samples))

def tone(freq, dur, shape='sine', attack=0.005, decay=None, slide=0.0, vol=1.0):
    n = int(SR * dur); out = []; ph = 0.0
    for i in range(n):
        t = i / SR
        f = freq * (1 + slide * t / dur)
        ph += 2 * math.pi * f / SR
        s = math.sin(ph)
        if shape == 'bell': s = s + 0.45 * math.sin(2.76 * ph) * math.exp(-t * 14) + 0.25 * math.sin(2 * ph)
        elif shape == 'horn': s = sum(math.sin(k * ph) / k for k in range(1, 9))
        elif shape == 'soft': s = s + 0.3 * math.sin(2 * ph) + 0.12 * math.sin(3 * ph)
        env = min(1, t / attack) * (math.exp(-t * decay) if decay else 1) * min(1, (dur - t) / 0.02)
        out.append(s * env * vol)
    return out

def mix(*tracks):
    n = max(int(at * SR) + len(s) for at, s in tracks); out = [0.0] * n
    for at, s in tracks:
        o = int(at * SR)
        for i, v in enumerate(s): out[o + i] += v
    return out

def noise(dur, decay, lp=0.3):
    out = []; y = 0; random.seed(4)
    for i in range(int(SR * dur)):
        y += lp * (random.uniform(-1, 1) - y); out.append(y * math.exp(-i / SR * decay))
    return out

save('tap', mix((0, tone(420, .05, 'soft', .001, 70)), (0, [v * .5 for v in noise(.02, 200, .7)])), .35)
save('right', mix((0, tone(784, .32, 'bell', .002, 9)), (.085, tone(1175, .42, 'bell', .002, 7))), .55)
save('wrong', mix((0, tone(196, .16, 'horn', .008, 6, -.05)), (.17, tone(147, .3, 'horn', .008, 6, -.12))), .4)
beep = lambda d: mix((0, tone(415, d, 'horn', .012)), (0, tone(523, d, 'horn', .012, vol=.85)))
# Every ride has its own horn. The big one is deep, the little one is in a hurry, and the ice cream truck plays a tune.
save('horn-camper', mix((0, beep(.11)), (.17, beep(.2))), .4)
two = lambda a, b, d, att=.012: mix((0, tone(a, d, 'horn', att)), (0, tone(b, d, 'horn', att, vol=.85)))
save('horn-bug', mix((0, two(740, 932, .06)), (.1, two(740, 932, .08))), .34)
save('horn-pickup', two(311, 392, .3), .4)
save('horn-bus', mix((0, two(262, 330, .13)), (.19, two(262, 330, .28))), .4)
save('horn-rig', mix((0, two(139, 175, .62, .05)), (0, tone(208, .62, 'horn', .07, vol=.7))), .5)
save('horn-scooter', mix(*[(i * .085, tone(1047, .05, 'horn', .004)) for i in range(3)]), .28)
save('horn-cone', mix(*[(i * .11, tone(f, .4, 'bell', .002, 8)) for i, f in enumerate([784, 988, 1175, 988, 1319])]), .5)
save('horn-racer', mix((0, two(523, 659, .06)), (.09, two(523, 659, .06)), (.18, two(659, 784, .2))), .38)
save('tick', mix((0, tone(1500, .03, 'sine', .001, 120)), (0, noise(.02, 250, .8))), .3)
save('win', mix(*[(i * .1, tone(f, .5, 'bell', .002, 6)) for i, f in enumerate([523, 659, 784, 1047])], (.4, tone(1319, .7, 'bell', .002, 5, vol=.7))), .55)
save('sticker', mix((0, noise(.12, 26, .5)), (.1, tone(880, .3, 'bell', .002, 10)), (.17, tone(1320, .4, 'bell', .002, 9))), .5)
save('roll', mix(*[(i * .035, tone(900 + 30 * i, .02, 'sine', .001, 150, vol=.6)) for i in range(12)]), .25)
# A cow, more or less: a horn that sags and closes its mouth.
save('moo', mix((0, tone(172, .5, 'horn', .09, .8, -.1)), (.36, tone(158, .42, 'soft', .05, 3, -.22, vol=1.6))), .42)
save('blow', mix((0, tone(110, .5, 'horn', .002, 7, -.55, vol=.8)), (0, noise(.5, 7, .5)), (.12, [v * .8 for v in noise(1.3, 2.4, .85)])), .6)
print({f: os.path.getsize(os.path.join(OUT, f)) for f in sorted(os.listdir(OUT))})
