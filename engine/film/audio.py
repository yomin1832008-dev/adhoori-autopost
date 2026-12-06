"""Chhipkali reel mix: voice 2 + Barsaat (from 1:03, low, ducked) + restrained, varied sound design.
Every effect is synthesised fresh with its own randomness so no two hits are identical,
and each kind of sound is used once or twice at most."""
import numpy as np, soundfile as sf
from scipy import signal

sr = 48000; DUR = 65.0; N = int(DUR * sr)
rng = np.random.default_rng(133)
tt = np.arange(N) / sr

v, vsr = sf.read('voice.wav'); v = v.mean(1) if v.ndim > 1 else v
v = signal.resample_poly(v, sr, vsr) if vsr != sr else v
voice = np.zeros(N); o = int(.3 * sr); voice[o:o + len(v)] = v[:N - o]

fx = np.zeros(N)
import json as _j
def remap(t): return t
def put(x, t, db=0.0, pan=None):
    i = int(remap(t) * sr); n = min(len(x), N - i); fx[i:i + n] += x[:n] * 10 ** (db / 20)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'band', fs=sr, output='sos'), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=sr, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=sr, output='sos'), x)
def env(n, a, d): t = np.arange(n) / sr; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def sec(d): return int(d * sr)

# ---- palette ------------------------------------------------------------
def sub_hit(f0=52, d=1.2):                      # cinematic low impact for the smash cut
    t = np.arange(sec(d)) / sr; f = f0 * (1 + 1.4 * np.exp(-t * 18))
    x = np.sin(2 * np.pi * np.cumsum(f) / sr) * env(len(t), .003, .38)
    x += lp(rng.normal(0, 1, len(t)), 900) * env(len(t), .001, .05) * .6
    return norm(x)
def riser(d=1.4, lo=300, hi=3800):              # filtered-noise swell, ends exactly on the hit
    n = sec(d); x = rng.normal(0, 1, n); out = np.zeros(n); blk = sec(.02)
    for i in range(0, n, blk):
        p = i / n; c = lo * (hi / lo) ** p; out[i:i + blk] = bp(x[max(0, i - sec(.05)):i + blk], c * .7, min(c * 1.4, sr / 2 - 100))[-len(out[i:i + blk]):]
    return norm(out * np.linspace(0, 1, n) ** 2.2)
def wings(n_flaps=3, rate=7.5):                 # soft feathered whumps, every flap slightly different
    out = np.zeros(sec(n_flaps / rate + .3))
    for k in range(n_flaps):
        m = sec(.16); x = bp(rng.normal(0, 1, m), 180 + rng.uniform(-30, 40), 1400 + rng.uniform(-200, 300))
        x *= np.sin(np.linspace(0, np.pi, m)) ** 1.6 * rng.uniform(.7, 1)
        i = sec(k / rate + rng.uniform(0, .015)); out[i:i + m] += x
    return norm(out)
def caw(d=.42, f0=620):                         # crow voice: raspy, nasal, short
    t = np.arange(sec(d)) / sr; f = f0 * (1 + .18 * np.sin(np.pi * t / d)) * (1 + .02 * rng.normal(0, 1, len(t)).cumsum() / np.sqrt(len(t)))
    ph = 2 * np.pi * np.cumsum(f) / sr; src = signal.sawtooth(ph) + .5 * rng.normal(0, 1, len(t))
    x = bp(src, 900, 1500) + .6 * bp(src, 2200, 3100) + .3 * bp(src, 500, 800)
    return norm(x * np.sin(np.pi * np.minimum(1, t / d)) ** .6 * np.exp(-t * 1.5))
def drop_fall(d=.5):                            # descending air past camera
    n = sec(d); x = rng.normal(0, 1, n); out = np.zeros(n); blk = sec(.02)
    for i in range(0, n, blk): c = 2600 * (500 / 2600) ** (i / n); out[i:i + blk] = bp(x[i:i + blk], c * .7, c * 1.3)
    return norm(out * np.sin(np.linspace(0, np.pi, n)))
def soft_land(f=140):                           # roti / soap landing in paws: muffled, organic
    m = sec(.22); x = lp(rng.normal(0, 1, m), 700) * env(m, .002, .035)
    t = np.arange(m) / sr; x += .7 * np.sin(2 * np.pi * f * t) * env(m, .001, .05); return norm(x)
def wet_bite():                                 # soap bite: crunchy-squeaky, one hit
    m = sec(.5); t = np.arange(m) / sr
    crunch = bp(rng.normal(0, 1, m), 1200, 6000) * (rng.uniform(0, 1, m) > .82) * env(m, .001, .08)
    squeak = np.sin(2 * np.pi * np.cumsum(1700 + 900 * np.sin(t * 22)) / sr) * env(m, .02, .12) * .35
    body = lp(rng.normal(0, 1, m), 500) * env(m, .001, .06)
    return norm(crunch + squeak + body)
def bubble_cluster(d=2.6, n=14):                # sparse, pitched, glassy pops, never a machine-gun
    out = np.zeros(sec(d))
    for k in range(n):
        m = sec(rng.uniform(.03, .07)); t = np.arange(m) / sr; f0 = rng.uniform(500, 1400)
        x = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 3 * t / t[-1])) / sr) * env(m, .001, .015)
        i = sec(rng.uniform(0, d - .1) * (k / n) ** .7 + rng.uniform(0, .08)); out[i:i + m] += x * rng.uniform(.35, 1)
    return norm(out)
def chicks(d=1.6):                              # three tiny FM chirps for the nest
    out = np.zeros(sec(d))
    for k in range(5):
        m = sec(rng.uniform(.07, .12)); t = np.arange(m) / sr; f = rng.uniform(3800, 5200) * (1 + .25 * np.sin(2 * np.pi * rng.uniform(25, 40) * t))
        x = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.sin(np.pi * t / t[-1]) ** 2
        i = sec(rng.uniform(0, d - .15)); out[i:i + m] += x * rng.uniform(.5, 1)
    return norm(out)
def paper_slide(d=.55):                         # brochure across the counter
    n = sec(d); x = bp(rng.normal(0, 1, n), 2500, 9000) * np.sin(np.linspace(0, np.pi, n)) ** .8
    return norm(x * (1 + .5 * np.sin(np.linspace(0, 40, n))))
def wallet_snap():                              # leather wallet closing: two quick soft clicks
    m = sec(.18); x = np.zeros(m)
    for dt, g in [(0, 1), (.045, .6)]:
        i = sec(dt); k = sec(.03); x[i:i + k] += bp(rng.normal(0, 1, k), 800, 3500) * env(k, .0005, .006) * g
    return norm(x + lp(rng.normal(0, 1, m), 300) * env(m, .001, .02) * .4)
def card_tick(f=2100):                          # a clean, quiet UI tick for labels (used sparingly)
    m = sec(.09); t = np.arange(m) / sr; return norm(np.sin(2 * np.pi * f * t) * env(m, .0005, .012) + .3 * np.sin(2 * np.pi * f * 2.7 * t) * env(m, .0005, .006))
def swell(d=1.0):                               # breath-like transition, not a cartoon whoosh
    n = sec(d); x = lp(rng.normal(0, 1, n), 1800) * np.sin(np.linspace(0, np.pi, n)) ** 3; return norm(x)
def low_drone(d, f=55):                         # tension bed under the "why" beat
    t = np.arange(sec(d)) / sr; x = np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t + .3) + .25 * np.sin(2 * np.pi * f * 2.01 * t)
    return x * np.minimum(1, t / 1.0) * np.minimum(1, (t[-1] - t) / 1.2) / 1.8


def twig_snaps(n=2, gap=.5):                    # dry little twig cracks, each one different
    out = np.zeros(sec(n * gap + .2))
    for k in range(n):
        m = sec(rng.uniform(.03, .06)); x = bp(rng.normal(0, 1, m), rng.uniform(1800, 2600), rng.uniform(5500, 8000)) * env(m, .0005, rng.uniform(.006, .012))
        x2 = lp(rng.normal(0, 1, m), 600) * env(m, .001, .01) * .5
        i = sec(k * gap + rng.uniform(0, .05)); out[i:i + m] += (x + x2) * rng.uniform(.6, 1)
    return norm(out)
def chirp(n=2, f0=4200):                        # sparrow: two quick bright notes
    out = np.zeros(sec(.5))
    for k in range(n):
        m = sec(rng.uniform(.06, .1)); t = np.arange(m) / sr; f = f0 * rng.uniform(.9, 1.15) * (1 + .3 * t / t[-1]) * (1 + .04 * np.sin(2 * np.pi * 60 * t))
        x = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.sin(np.pi * t / t[-1]) ** 2
        i = sec(k * .13 + rng.uniform(0, .02)); out[i:i + m] += x
    return norm(out)
def giggle(d=1.4, n=9):                         # gossip birds laughing: a jittery chirp cluster, falling pitch
    out = np.zeros(sec(d))
    for k in range(n):
        m = sec(rng.uniform(.05, .09)); t = np.arange(m) / sr; f = rng.uniform(2600, 3600) * (1 - .25 * t / t[-1])
        x = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.abs(np.sin(np.pi * t / t[-1])) ** 1.5
        i = sec(k * d / n * rng.uniform(.85, 1.1)); i = min(i, len(out) - m); out[i:i + m] += x * rng.uniform(.5, 1)
    return norm(out)
def chime(n=4, base=1568):                      # soft glassy sparkle
    out = np.zeros(sec(1.4))
    for k in range(n):
        f = base * [1, 1.25, 1.5, 2][k % 4] * rng.uniform(.995, 1.005); m = sec(1.0); t = np.arange(m) / sr
        x = (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t)) * env(m, .002, .25)
        i = sec(k * .07); out[i:i + m] += x * (1 - k * .15)
    return norm(out)
def footsteps(n=5, rate=2.2):                   # soft soles on grass
    out = np.zeros(sec(n / rate + .2))
    for k in range(n):
        m = sec(.12); x = lp(rng.normal(0, 1, m), rng.uniform(500, 900)) * env(m, .004, .03) + bp(rng.normal(0, 1, m), 2000, 5000) * env(m, .002, .015) * .3
        i = sec(k / rate + rng.uniform(0, .03)); out[i:i + m] += x * rng.uniform(.6, 1)
    return norm(out)
def brush(n=2):                                 # paint brush strokes on bark
    out = np.zeros(sec(1.5))
    for k in range(n):
        m = sec(rng.uniform(.45, .6)); x = bp(rng.normal(0, 1, m), 1500, 6000) * np.sin(np.linspace(0, np.pi, m)) ** 1.5 * (1 + .4 * np.sin(np.linspace(0, 30, m)))
        i = sec(k * .75); out[i:i + m] += x
    return norm(out)
def sting(d=1.6, f=73):                         # dark realisation: low tone with a soft attack
    t = np.arange(sec(d)) / sr; x = np.sin(2 * np.pi * f * t) + .6 * np.sin(2 * np.pi * f * 1.498 * t) + .25 * np.sin(2 * np.pi * f * 3.01 * t)
    return norm(x * env(len(t), .02, .6) + lp(rng.normal(0, 1, len(t)), 300) * env(len(t), .001, .05) * .4)
def crickets(d):                                # night bed, very low
    t = np.arange(sec(d)) / sr; out = np.zeros(len(t))
    for k in range(3):
        f = rng.uniform(4300, 5200); pr = rng.uniform(.6, .9); gate = (np.sin(2 * np.pi * pr * t + k) > .6) * (np.sin(2 * np.pi * 28 * t) > 0)
        out += np.sin(2 * np.pi * f * t) * lp(gate.astype(float), 200) * rng.uniform(.4, 1)
    return norm(out) * np.minimum(1, t / .8) * np.clip((t[-1] - t) / .8, 0, 1)
def saw_rasp(n=5, rate=2.9):                    # hand saw strokes, push and pull differ
    out = np.zeros(sec(n / rate + .3))
    for k in range(n):
        m = sec(.3); t = np.arange(m) / sr; teeth = (np.sin(2 * np.pi * rng.uniform(70, 95) * t) > .3).astype(float)
        x = bp(rng.normal(0, 1, m), 900 if k % 2 else 1300, 4500 if k % 2 else 6500) * lp(teeth, 400) * np.sin(np.pi * t / t[-1])
        i = sec(k / rate); out[i:i + m] += x * (.75 if k % 2 else 1)
    return norm(out)
def creak(d=1.0):                               # wood giving way: slow, uneven, groaning
    t = np.arange(sec(d)) / sr; f = 90 + 40 * t / d + 8 * np.sin(2 * np.pi * 3 * t)
    pulses = np.zeros(len(t)); i = 0
    while i < len(t): pulses[i] = 1; i += int(sr / (f[i] * rng.uniform(.8, 1.2)))
    x = bp(pulses, 200, 1800) * np.minimum(1, t / .2) * np.exp(-t * .6); return norm(x)
def crash(d=2.2):                               # tree hits the ground: thud + crunch + leaf hiss
    n = sec(d); t = np.arange(n) / sr
    thud = np.sin(2 * np.pi * np.cumsum(45 * (1 + 1.2 * np.exp(-t * 14))) / sr) * env(n, .002, .4)
    crunch = bp(rng.normal(0, 1, n), 300, 3000) * env(n, .001, .12) * (rng.uniform(0, 1, n) > .55)
    hiss = bp(rng.normal(0, 1, n), 3000, 9000) * env(n, .05, .6) * .35
    return norm(thud + crunch * .8 + hiss)
def rain_bed(d):                                # soft rain, just to hand over to Barsaat
    n = sec(d); t = np.arange(n) / sr; x = bp(rng.normal(0, 1, n), 1500, 8000) * .5 + lp(rng.normal(0, 1, n), 600) * .3
    drops = (rng.uniform(0, 1, n) > .9993).astype(float); x += bp(np.convolve(drops, np.hanning(sec(.004)), 'same'), 2000, 6000) * 4
    return norm(x) * np.minimum(1, t / 1.2) * np.clip((t[-1] - t) / 1.5, 0, 1)
def thumps(n=3, gap=.6):                        # rubber stamps on paper, three different weights
    out = np.zeros(sec(n * gap + .3))
    for k in range(n):
        m = sec(.15); x = lp(rng.normal(0, 1, m), rng.uniform(800, 1400)) * env(m, .001, .025) + np.sin(2 * np.pi * rng.uniform(110, 160) * np.arange(m) / sr) * env(m, .001, .04)
        i = sec(k * gap); out[i:i + m] += x * (.8 + .1 * k)
    return norm(out)
def power_down(d=1.1):                          # lights out: falling electrical tone
    t = np.arange(sec(d)) / sr; f = 220 * np.exp(-t * 2.2) + 30
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 2.5); return norm(lp(x, 1500) + .2 * bp(rng.normal(0, 1, len(t)), 3000, 8000) * np.exp(-t * 20))
def typing(d=1.6):                              # a few soft key taps, irregular
    out = np.zeros(sec(d)); i = 0
    while i < len(out) - sec(.03):
        m = sec(.02); out[i:i + m] += bp(rng.normal(0, 1, m), 2500, 7000) * env(m, .0005, .004) * rng.uniform(.4, 1); i += sec(rng.uniform(.07, .2))
    return norm(out)

def whip(d=.35):                                 # camera whip-pan: a fast airy swish, never the same twice
    n = sec(d); t = np.arange(n) / sr; f = rng.uniform(900, 1400) * (1 + 2.5 * np.sin(np.pi * t / d))
    x = np.zeros(n)
    for k in range(0, n, 256): x[k:k + 256] = bp(rng.normal(0, 1, min(256, n - k)) , max(200, f[k] * .6), min(15000, f[k] * 1.8), 1)
    return norm(lp(x, 9000) * np.sin(np.pi * t / d) ** 2)
def plop_cluster(n=10, d=.7):                    # food pellets hitting the water: small pitched plops
    out = np.zeros(sec(d + .2))
    for k in range(n):
        m = sec(.08); t = np.arange(m) / sr; f = rng.uniform(600, 1000) * np.exp(-t * 18) + 220
        x = np.sin(2 * np.pi * np.cumsum(f) / sr) * env(m, .001, .025) + bp(rng.normal(0, 1, m), 1500, 5000) * env(m, .0005, .006) * .3
        i = sec(rng.uniform(0, d)); out[i:i + m] += x * rng.uniform(.4, 1)
    return norm(out)
def splash_big(d=1.6):                          # the net (or a heavy body) breaking the surface
    n = sec(d); t = np.arange(n) / sr
    body = bp(rng.normal(0, 1, n), 250, 6000) * env(n, .004, .22); low = lp(rng.normal(0, 1, n), 200) * env(n, .003, .15) * 1.5
    drops = np.zeros(n)
    for k in range(18):
        m = sec(.05); i = sec(.1 + rng.uniform(0, d * .6)); tt = np.arange(m) / sr; f = rng.uniform(900, 2200) * np.exp(-tt * 25) + 300
        if i + m < n: drops[i:i + m] += np.sin(2 * np.pi * np.cumsum(f) / sr) * env(m, .001, .015) * rng.uniform(.2, .6)
    return norm(body + low + drops)
def water_rush(d=1.3):                          # the yank: water dragged upward, turbulent and rising
    n = sec(d); t = np.arange(n) / sr; x = np.zeros(n)
    for k in range(0, n, 512): c = 300 + 2500 * (k / n) ** 1.4; x[k:k + 512] = bp(rng.normal(0, 1, min(512, n - k)), max(100, c * .5), c * 2.2, 1)
    return norm(lp(x, 6000) * np.minimum(1, t / .15) * np.exp(-t * 1.2))
def underwater_bed(d):                          # muffled, slow, under the surface
    n = sec(d); t = np.arange(n) / sr; x = lp(rng.normal(0, 1, n), 380) * (1 + .4 * np.sin(2 * np.pi * .3 * t))
    return norm(x) * np.minimum(1, t / .6) * np.clip((t[-1] - t) / .8, 0, 1)
def notif_ding():                               # app notification, bright and friendly
    out = np.zeros(sec(.9))
    for f, t0 in [(1318, 0), (1760, .11)]:
        m = sec(.7); tt = np.arange(m) / sr; x = (np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * f * 2 * tt)) * env(m, .002, .18); i = sec(t0); out[i:i + m] += x
    return norm(out)
def vibrate(d=1.5):                             # phones buzzing on silent, in uneasy bursts
    n = sec(d); t = np.arange(n) / sr; gate = ((t % .5) < .32).astype(float)
    x = (np.sin(2 * np.pi * 172 * t) + .5 * np.sin(2 * np.pi * 344 * t)) * lp(gate, 60) * (1 + .3 * rng.normal(0, 1, n) * .1)
    return norm(bp(x, 120, 2000))
def trash_whoosh():                             # app dragged into the bin: short swoosh and a soft lid tap
    n = sec(.6); t = np.arange(n) / sr; f = 3000 * np.exp(-t * 4) + 400
    x = np.zeros(n)
    for k in range(0, n, 256): x[k:k + 256] = bp(rng.normal(0, 1, min(256, n - k)), f[k] * .6, min(15000, f[k] * 1.6), 1)
    x *= np.sin(np.pi * t / t[-1]) ** 2; m = sec(.08); x[-m:] += lp(rng.normal(0, 1, m), 900) * env(m, .001, .02) * 2
    return norm(x)
def roar(d=1.7, f0=95):                          # a lion: pulsed low growl, rough and rising then falling
    n = sec(d); t = np.arange(n) / sr; f = f0 * (1 + .35 * np.sin(np.pi * t / d)) * (1 + .03 * rng.normal(0, 1, n).cumsum() / np.sqrt(n))
    src = signal.sawtooth(2 * np.pi * np.cumsum(f) / sr) * (1 + .5 * np.sin(2 * np.pi * 23 * t))
    rough = bp(rng.normal(0, 1, n), 200, 1600) * .6
    x = bp(src + rough, 70, 1800) + .4 * bp(src, 500, 900)
    return norm(x * np.minimum(1, t / .12) * np.clip((d - t) / .5, 0, 1))
def hooves(d=2.4, rate=7.0):                    # a herd galloping: many soft thuds, uneven
    n = sec(d); out = np.zeros(n); i = 0
    while i < n - sec(.06):
        m = sec(.05); out[i:i + m] += (lp(rng.normal(0, 1, m), rng.uniform(250, 500)) * env(m, .002, .02) + bp(rng.normal(0, 1, m), 1500, 4000) * env(m, .001, .006) * .2) * rng.uniform(.4, 1)
        i += sec(rng.uniform(.6, 1.4) / rate)
    t = np.arange(n) / sr; return norm(out) * np.minimum(1, t / .3) * np.clip((t[-1] - t) / .6, 0, 1)
def rustle(d=2.2):                              # dry grass parting: crackly, in bursts
    n = sec(d); t = np.arange(n) / sr; x = bp(rng.normal(0, 1, n), 2500, 9000) * (rng.uniform(0, 1, n) > .4)
    gate = lp(np.abs(np.sin(2 * np.pi * 1.3 * t + rng.uniform(0, 3))) ** 3 + .2 * rng.uniform(0, 1, n), 30)
    return norm(x * gate) * np.minimum(1, t / .3) * np.clip((t[-1] - t) / .5, 0, 1)
def clock_ticks(d=2.6):                         # countdown: dry ticks, alternating tone
    out = np.zeros(sec(d + .1)); k = 0
    for i in range(0, sec(d), sec(.5)):
        m = sec(.03); out[i:i + m] += bp(rng.normal(0, 1, m), 2500 if k % 2 else 3200, 7000, 2) * env(m, .0005, .006); k += 1
    return norm(out)
def hangup():                                   # call cut: two falling beeps
    out = np.zeros(sec(.5))
    for f, t0 in [(620, 0), (440, .16)]:
        m = sec(.12); tt = np.arange(m) / sr; out[sec(t0):sec(t0) + m] += np.sin(2 * np.pi * f * tt) * env(m, .005, .05)
    return norm(out)
def trumpet(d=1.1, f0=420):                     # elephant: brassy rising blare with a rough edge
    n = sec(d); t = np.arange(n) / sr; f = f0 * (1 + .5 * np.sin(np.pi * t / d * .8)) * (1 + .02 * np.sin(2 * np.pi * 7 * t))
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / sr) + .5 * signal.sawtooth(2 * np.pi * np.cumsum(f * 1.5) / sr)
    x = bp(x, 300, 3500) + .25 * bp(rng.normal(0, 1, n), 800, 4000)
    return norm(x * np.minimum(1, t / .08) * np.clip((d - t) / .3, 0, 1))
def elephant_steps(n=4, rate=1.6):              # heavy, slow footfalls: sub thud plus a little earth
    out = np.zeros(sec(n / rate + .4))
    for k in range(n):
        m = sec(.25); tt = np.arange(m) / sr; x = np.sin(2 * np.pi * rng.uniform(42, 55) * tt) * env(m, .004, .09) + lp(rng.normal(0, 1, m), 300) * env(m, .002, .03) * .6
        i = sec(k / rate + rng.uniform(0, .05)); out[i:i + m] += x * rng.uniform(.7, 1)
    return norm(out)
def wood_snap(d=.9):                            # planks giving way: splintering crack, then rattle
    n = sec(d); t = np.arange(n) / sr
    crack = bp(rng.normal(0, 1, n), 800, 7000) * env(n, .0005, .05) * 1.5
    rattle = np.zeros(n)
    for k in range(10):
        m = sec(.03); i = sec(.08 + rng.uniform(0, d * .6)); rattle[i:i + m] += bp(rng.normal(0, 1, m), 500, 3000) * env(m, .001, .01) * rng.uniform(.3, .8)
    low = np.sin(2 * np.pi * 70 * t) * env(n, .002, .12)
    return norm(crack + rattle + low * .6)
def river_bed(d):                               # running water, soft and steady
    n = sec(d); t = np.arange(n) / sr; x = bp(rng.normal(0, 1, n), 400, 3000) * (1 + .3 * lp(rng.normal(0, 1, n), 2) * 10)
    return norm(x) * np.minimum(1, t / .8) * np.clip((t[-1] - t) / .8, 0, 1)
def hiss(d=.9):                                 # cat hiss: breathy, harsh, with a little throat
    n = sec(d); t = np.arange(n) / sr; x = hp(rng.normal(0, 1, n), 2500) * (np.minimum(1, t / .05) * np.exp(-t * 2.2))
    x += .25 * bp(rng.normal(0, 1, n), 300, 700) * np.exp(-t * 6); return norm(x)
def swipe(d=.3):                                # paw swat: fast air plus a slap on plaster
    n = sec(d); out = np.zeros(n); blk = sec(.01); x = rng.normal(0, 1, n)
    for i in range(0, n, blk): c = 900 + 4000 * (i / n); out[i:i + blk] = bp(x[i:i + blk], c * .7, min(c * 1.4, 20000))
    out *= np.sin(np.linspace(0, np.pi, n)) ** 2; m = sec(.09); i = n - m; out[i:] += 1.4 * lp(rng.normal(0, 1, m), 1400) * env(m, .001, .02); return norm(out)
def pounce():                                   # body landing against the wall: soft thud + claw scratch
    m = sec(.5); t = np.arange(m) / sr; x = np.sin(2 * np.pi * np.cumsum(90 * (1 + np.exp(-t * 30))) / sr) * env(m, .002, .08)
    sc = bp(rng.normal(0, 1, m), 3000, 9000) * (rng.uniform(0, 1, m) > .7) * env(m, .03, .12) * .5; return norm(x + sc)
def thrash(d=2.2):                              # the dropped tail whipping: tiny irregular slaps, fading
    out = np.zeros(sec(d)); k = 0; tpos = 0.0
    while tpos < d - .06:
        m = sec(.03); x = bp(rng.normal(0, 1, m), 1500 + rng.uniform(0, 1500), 6000) * env(m, .001, .008)
        i = sec(tpos); out[i:i + m] += x * (1 - tpos / d) * rng.uniform(.5, 1); tpos += rng.uniform(.05, .12); k += 1
    return norm(out)
def skitter(d=.9):                              # lizard feet on plaster: quick light ticks
    out = np.zeros(sec(d)); tpos = 0.0
    while tpos < d - .03:
        m = sec(.012); x = hp(rng.normal(0, 1, m), 4000) * env(m, .0005, .003); i = sec(tpos); out[i:i + m] += x * rng.uniform(.4, 1); tpos += rng.uniform(.025, .05)
    return norm(out)
def scrabble(d=2.2):                            # claws scrabbling hard on the wall, in bursts
    out = np.zeros(sec(d))
    for b0 in np.arange(0, d - .3, .45):
        burst = skitter(.28) * rng.uniform(.6, 1); i = sec(b0 + rng.uniform(0, .08)); out[i:i + len(burst)] += bp(burst, 2000, 8000)
    return norm(out)
def gecko(n=5, f0=2600):                        # house-lizard "tik tik": dry clicked chirps
    out = np.zeros(sec(n * .11 + .2))
    for k in range(n):
        m = sec(.025); t = np.arange(m) / sr; x = np.sin(2 * np.pi * f0 * rng.uniform(.9, 1.1) * t) * env(m, .0005, .006) + .3 * hp(rng.normal(0, 1, m), 3000) * env(m, .0003, .002)
        i = sec(k * rng.uniform(.08, .12)); out[i:i + m] += x
    return norm(out)
def snap_pop():                                 # the tail letting go: a small wet pop with a click
    m = sec(.25); t = np.arange(m) / sr; x = np.sin(2 * np.pi * np.cumsum(400 * np.exp(-t * 25) + 120) / sr) * env(m, .001, .04)
    x += .6 * hp(rng.normal(0, 1, m), 3500) * env(m, .0005, .004); return norm(x)
def tube_hum(d):                                # tube-light ballast: 100 Hz hum with soft buzz, very low
    t = np.arange(sec(d)) / sr; x = np.sin(2 * np.pi * 100 * t) + .4 * np.sin(2 * np.pi * 200 * t) + .15 * bp(rng.normal(0, 1, len(t)), 1800, 3000)
    return norm(x * (1 + .1 * np.sin(2 * np.pi * .3 * t)) * np.minimum(1, t / .5) * np.clip((d - t) / .5, 0, 1))
def zaps(n=4, d=.6):                            # flicker: dry electric crackles
    out = np.zeros(sec(d))
    for k in range(n):
        m = sec(rng.uniform(.02, .06)); x = bp(rng.normal(0, 1, m), 900, 6000) * (rng.uniform(0, 1, m) > .5); i = sec(rng.uniform(0, d - .07)); out[i:i + m] += x
    return norm(out)
def shutter(d=.8):                              # rolling shutter coming down: metal rattle sliding, then a clank
    n = sec(d); t = np.arange(n) / sr; x = bp(rng.normal(0, 1, n), 400, 3000) * (1 + .8 * np.sin(2 * np.pi * 38 * t)) * .5
    m = sec(.25); x[-m:] += lp(rng.normal(0, 1, m), 2500) * env(m, .001, .05) * 1.5; return norm(x)
def coins(n=4):                                 # a few coins dropped on the counter
    out = np.zeros(sec(.9))
    for k in range(n):
        m = sec(.25); t = np.arange(m) / sr; f = rng.uniform(3200, 5200); x = (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.7 * t)) * env(m, .001, .05)
        i = sec(k * rng.uniform(.1, .18)); out[i:i + m] += x * rng.uniform(.5, 1)
    return norm(out)

# ---- spotting (peaks: 0.95 pounce, 5.57 khud, 16.6 grab, 20.57 drop, 30.54 grab, 35.95 blackout, 59.54 girvi) ----
put(tube_hum(25.3), 0.0, -40); put(tube_hum(7.4), 28.65, -40)
put(swipe(), 0.95 - .27, -17); put(hiss(.8), 0.35, -26)
put(thrash(1.4), 2.9, -21)
put(riser(1.5), 5.57 - 1.5, -25); put(sub_hit(50, 1.1), 5.57, -13)
put(whip(.36), 7.03 - .2, -24)
put(crickets(18.4), 7.1, -36)
put(gecko(4, 2700), 9.9, -26)
put(chime(3, 1568), 14.14, -27)
put(skitter(1.0), 14.7, -27)
put(hiss(1.0), 15.95, -21); put(pounce(), 16.55, -15)
put(sting(1.6), 19.0, -22); put(low_drone(1.6), 19.0, -30)
put(snap_pop(), 20.57, -14)
put(thrash(2.8), 21.7, -22); put(skitter(1.3), 22.0, -27)
put(chirp(3, 4300), 25.8, -32)
put(gecko(7, 2400), 26.64, -22)
put(crickets(7.2), 28.7, -36)
put(swipe(.28), 30.54 - .25, -16)
put(scrabble(3.6), 31.4, -25)
put(zaps(5, .55), 35.4, -23); put(power_down(1.1), 35.9, -19); put(sub_hit(44, 1.2), 35.95, -14)
put(zaps(3, .3), 36.5, -27)
put(card_tick(2100), 38.78, -28)
put(chirp(2, 3900), 40.2, -33)
put(chime(4, 1318), 41.98, -26)
put(swell(.8), 42.67 - .4, -28)
put(card_tick(1600), 45.38, -29)
put(thumps(1, .6), 46.67, -24)
put(whip(.36), 47.55 - .2, -25)
put(sting(1.4, 65), 50.05, -24)
put(shutter(.75), 52.4, -21)
put(typing(1.5), 53.4, -31)
put(coins(4), 55.6, -27)
put(clock_ticks(1.8), 57.3, -30)
put(thumps(2, .25), 59.5, -16)
put(swell(.9), 61.29 - .45, -28)

# ---- music: Barsaat from 1:03 (Usama's pick for this reel), low and ducked -----------------------------
m, msr = sf.read('music.wav'); m = m.mean(1) if m.ndim > 1 else m
m = signal.resample_poly(m, sr, msr) if msr != sr else m
m = m[sec(63): sec(63) + N]; m = np.pad(m, (0, N - len(m))); m = hp(m, 160)
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3] ** 2))
m = m / rms(m) * rms(voice) * 10 ** (-19 / 20)
w = sec(.05); e = np.sqrt(np.convolve(voice ** 2, np.ones(w) / w, 'same'))
act = np.convolve((e > .02).astype(float), np.ones(sec(.25)) / sec(.25), 'same')
gain = 1 - .45 * np.clip(act * 2, 0, 1)
gain *= 1 - .6 * np.exp(-((tt - 5.57) / .5) ** 2)             # room for the KHUD hit
gain *= 1 - .75 * np.clip((tt - 35.9) / .1, 0, 1) * np.clip((36.85 - tt) / .2, 0, 1)   # blackout: music drops out
gain *= np.minimum(1, tt / .4) * np.clip((DUR - tt) / 1.5, 0, 1)

fx = hp(fx, 40)
mix = voice + fx + m * gain
peak = np.abs(mix).max(); sf.write('mix.wav', (mix / peak * .9).astype(np.float32), sr)
print('ok', round(rms(voice), 4), round(rms(fx), 4))
