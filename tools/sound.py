#!/usr/bin/env python3
"""Sound for a film, all synthesised, no samples, no rights to clear.
  sound.py mix <project>          score + effects (+ out/voice.wav) -> out/mix.wav, measured
  sound.py demo <out.wav>         every effect once, in order
  sound.py list                   effect names, and what each one is for
The film decides everything: f.sfx(t,name) places effects, f.score({...}) shapes the music,
the cuts and the turn give the music its form. Nothing here is a loop laid under a film."""
import sys, json, os, subprocess, math
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
rng = np.random.default_rng
def T(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2):
    f = np.clip(np.atleast_1d(f), 20, SR * .47)
    return sosfilt(butter(order, f if len(f) > 1 else f[0], kind, fs=SR, output='sos'), x)
def noise(d, r): return r.standard_normal(int(d * SR))
def env(t, a, d, p=1.0): return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d) ** p
def modes(t, fs, ds, gs):  # struck body: a handful of decaying partials
    return sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d, g in zip(fs, ds, gs))
def sweep_noise(d, r, f0, f1, q=.6, peak=.45, hump=2.2):  # air: band of noise whose centre travels
    n = int(d * SR); x = noise(d, r); out = np.zeros(n); B = 512; w = np.hanning(2 * B)
    for i in range(0, n - 2 * B, B):
        p = i / n; f = f0 * (f1 / f0) ** (p if p < peak else peak + (p - peak) * .6)
        X = np.fft.rfft(x[i:i + 2 * B] * w); fr = np.fft.rfftfreq(2 * B, 1 / SR); out[i:i + 2 * B] += np.fft.irfft(X * np.exp(-(np.log2((fr + 1) / f) / q) ** 2))
    t = np.linspace(0, 1, n); e = np.where(t < peak, (t / peak) ** hump, ((1 - t) / (1 - peak)) ** (hump * 1.1)); return out * e
def cents(r, c=60): return 2 ** (r.uniform(-c, c) / 1200)

# ---- effects: name -> (what it is for, level dB, function(rng, length)) ----
def click(r, L):   # mouse button: down, then a lighter up
    t = T(.12); k = cents(r); a = modes(t, [2100*k, 3400*k, 5200*k], [.006, .004, .002], [1, .6, .3]) + .5*filt(noise(.12, r), 'bandpass', [1500, 6000]) * np.exp(-t/.0025)
    b = np.zeros_like(a); s = int((.055 + r.uniform(0, .015)) * SR); b[s:] = a[:-s] * .42; return a + b
def tap(r, L): t = T(.16); k = cents(r, 90); return modes(t, [320*k, 760*k, 1900*k], [.028, .014, .005], [1, .45, .25]) * np.minimum(1, t/.001)
def key(r, L):     # one key of a keyboard; every one differs
    t = T(.09); k = cents(r, 220); return (modes(t, [900*k, 2300*k, 4100*k], [.009, .005, .003], [.8, .6, .35]) + .35*filt(noise(.09, r), 'bandpass', [1800, 7000])*np.exp(-t/.004)) * r.uniform(.55, 1)
def pop(r, L): t = T(.18); k = cents(r, 120); f = 240*k + 420*k*np.exp(-t/.012); return np.sin(2*np.pi*np.cumsum(f)/SR) * env(t, .002, .032) + .12*filt(noise(.18, r), 'highpass', 3000)*np.exp(-t/.003)
def card(r, L):    # stiff paper put down on a table
    t = T(.3); return filt(noise(.3, r), 'bandpass', [350, 2600]) * env(t, .003, .022) + .8*modes(t, [120*cents(r), 185*cents(r)], [.045, .03], [1, .5]) + .22*filt(noise(.3, r), 'highpass', 4200)*env(t, .006, .03)
def paper(r, L):   # a sheet sliding
    d = L or .42; t = T(d); g = np.interp(t, np.linspace(0, d, 24), np.abs(r.normal(.6, .3, 24))); return sweep_noise(d, r, 2400, 5200, .9, .35, 1.3) * g
def air(r, L): return sweep_noise(L or .5, r, 380*cents(r, 200), 1500*cents(r, 200), .75, .55)          # a panel moving through air
def whip(r, L): return sweep_noise(L or .32, r, 700, 3200*cents(r, 200), .7, .62, 3)      # fast camera
def breath(r, L): return sweep_noise(L or .9, r, 260, 620, .9, .7, 1.8)                   # slow pull back
def thud(r, L): t = T(.6); f = 52 + 60*np.exp(-t/.035); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(t, .003, .13) + .25*filt(noise(.6, r), 'lowpass', 500)*np.exp(-t/.03)
def slam(r, L): t = T(1.1); f = 41 + 85*np.exp(-t/.04); return 1.1*np.sin(2*np.pi*np.cumsum(f)/SR)*env(t, .002, .26) + .5*filt(noise(1.1, r), 'bandpass', [180, 1800])*np.exp(-t/.05) + .1*filt(noise(1.1, r), 'highpass', 5000)*np.exp(-t/.09)
def glass(r, L): t = T(1.1); k = cents(r, 80); b = 1318*k; return modes(t, [b, b*2.76, b*5.4], [.36, .16, .05], [1, .32, .1]) * np.minimum(1, t/.002)
def switch(r, L): t = T(.14); return modes(t, [1250*cents(r), 2650], [.008, .004], [1, .5]) + .7*np.roll(modes(t, [620, 1700], [.014, .006], [1, .4])*1, int(.028*SR))*(t > .028)
def snap(r, L): t = T(.12); return filt(noise(.12, r), 'bandpass', [900, 5200])*np.exp(-t/.006) + .6*modes(t, [540*cents(r)], [.016], [1])
def shutter(r, L): a = snap(r, 0); n = int(.3*SR); o = np.zeros(n); o[:len(a)] += a; s = int(.07*SR); o[s:s+len(a)] += .7*a[::1]; return filt(o, 'lowpass', 6500)
def tick(r, L): t = T(.06); return modes(t, [2900*cents(r, 150), 4700], [.005, .003], [1, .4])
def _scrub(r, L):
    d = L or .5; o = np.zeros(int((d + .1)*SR)); n = max(3, int(d*20))
    for i in range(n):
        x = tick(r, 0)*(.4 + .6*(i/n)); s = int(d*(1 - (1 - i/n)**1.6)*SR); o[s:s+len(x)] += x[:len(o)-s]
    return o
def rise(r, L): d = L or 1.2; t = np.linspace(0, 1, int(d*SR)); return sweep_noise(d, r, 300, 4200, .8, .94, 2.6) + .16*np.sin(2*np.pi*np.cumsum(110*2**(t*1.0))/SR)*t**2.5
def suck(r, L): x = sweep_noise(L or .4, r, 500, 2600, .8, .5, 2)[::-1]; return x * np.linspace(.2, 1, len(x))**1.5
def settle(r, L): t = T(.5); k = cents(r, 40); return modes(t, [196*k, 392*k, 588*k], [.16, .09, .04], [1, .4, .15])*np.minimum(1, t/.006)
def chime(r, L):   # good news from the interface, two soft notes
    o = np.zeros(int(1.3*SR)); 
    for i, f in enumerate([659.3, 987.8]): t = T(1.1); x = modes(t, [f, f*2, f*3.01], [.3, .12, .05], [1, .25, .08])*np.minimum(1, t/.004); s = int(i*.095*SR); o[s:s+len(x)] += x*(.8 + .2*i)
    return o
def swell(r, L): d = L or 1.4; t = np.linspace(0, 1, int(d*SR)); return sum(np.sin(2*np.pi*f*t*d + r.uniform(0, 6))*g for f, g in [(146.8, 1), (220, .7), (293.7, .5), (440.6, .25)])*np.sin(np.pi*t**.7)**2
def pen(r, L):     # pencil on paper
    d = L or .7; t = T(d); x = filt(noise(d, r), 'bandpass', [1700, 6500]); return x*(.35 + .65*np.abs(np.interp(t, np.linspace(0, d, int(d*13)+2), r.uniform(-1, 1, int(d*13)+2))))*np.minimum(1, np.minimum(t/.03, (d - t)/.06))
FX = {'click': ('pointer presses a button', -13, click), 'tap': ('finger on glass, small object lands', -13, tap), 'key': ('one typed character', -21, key), 'pop': ('small round thing appears', -16, pop), 'card': ('card or panel set down', -13, card),
 'paper': ('sheet slides', -20, paper), 'air': ('panel travels through air', -21, air), 'whip': ('fast camera move', -18, whip), 'breath': ('slow pull back, wide reveal', -22, breath), 'thud': ('heavy thing lands', -10, thud), 'slam': ('the turn, once per film', -7, slam),
 'glass': ('answer, insight, the bright accent', -21, glass), 'switch': ('toggle, state changes', -16, switch), 'snap': ('two things lock together', -16, snap), 'shutter': ('photo, hard cut on footage', -17, shutter), 'tick': ('counter step, list row', -22, tick), 'scrub': ('wheel, list or number running', -20, _scrub),
 'rise': ('pulls toward the turn', -21, rise), 'suck': ('everything goes into one point', -19, suck), 'settle': ('logo or line comes to rest', -17, settle), 'chime': ('good news in the interface', -20, chime), 'swell': ('light, wide opening', -20, swell), 'pen': ('drawing, handwriting, a line being traced', -23, pen)}
WET = {'glass': .3, 'chime': .28, 'swell': .4, 'settle': .25, 'slam': .22, 'thud': .12, 'air': .18, 'whip': .16, 'breath': .3, 'pop': .1, 'card': .1, 'rise': .2}
def norm(x, db): p = np.sqrt(np.mean(np.sort(x**2)[-max(1, int(.03*SR)):])) + 1e-9; x = x/p*10**(db/20); return x*min(1, 10**((db + 7)/20)/(np.abs(x).max() + 1e-9))
def fx(name, seed=1, L=None):
    if name not in FX: raise SystemExit(f'no effect "{name}". Known: {", ".join(FX)}')
    x = FX[name][2](rng(seed*977 + 13), L); n = min(len(x), int(.004*SR)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return norm(filt(x, 'highpass', 30), FX[name][1])

# ---- instruments ----
def felt(f, v, d, r):
    t = T(min(d + 1.6, 5)); o = np.zeros_like(t); B = .0004
    for k in range(1, 9):
        fk = f*k*math.sqrt(1 + B*k*k)
        if fk > 9000: break
        o += np.sin(2*np.pi*fk*t + r.uniform(0, .4))*np.exp(-t*(.75 + .55*k)*(f/260)**.45)*v**(.35*k)/k**1.35
    o += .05*v*filt(noise(len(t)/SR, r)[:len(t)], 'bandpass', [180, 900])*np.exp(-t/.02); return o*np.minimum(1, t/.004)*np.where(t < d, 1, np.exp(-(t - d)/.28))*.34
def pluck(f, v, d, r): t = T(min(d + .9, 2)); return (np.sin(2*np.pi*f*t + 1.4*v*np.exp(-t/.05)*np.sin(2*np.pi*f*2*t))*np.exp(-t/.24) + .3*np.sin(2*np.pi*f*4*t)*np.exp(-t/.05)*v)*np.minimum(1, t/.002)*.3*v
def marimba(f, v, d, r): t = T(1.1); return modes(t, [f, f*3.93, f*9.2], [.3*(300/f)**.4, .07, .02], [1, .28*v, .1*v])*np.minimum(1, t/.0015)*.36*v
def pad(fs, d, r, bright=900):
    t = T(d + 1.4); o = np.zeros((2, len(t)))
    for f in fs:
        for ch in (0, 1):
            for det in (-5, 4, 9): 
                ff = f*2**((det + r.uniform(-2, 2))/1200); ph = 2*np.pi*ff*t + r.uniform(0, 6); o[ch] += sum(np.sin(k*ph)/k**1.7 for k in (1, 2, 3, 4))
    e = np.minimum(1, t/.7)*np.where(t < d, 1, np.exp(-(t - d)/.5)); return np.stack([filt(c, 'lowpass', bright) for c in o])*e*.028
def bass(f, v, d, r): t = T(d + .25); return (np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t)*np.exp(-t/.25) + .12*np.sin(6*np.pi*f*t)*np.exp(-t/.1))*np.minimum(1, t/.008)*np.where(t < d, np.exp(-t/1.6), np.exp(-d/1.6)*np.exp(-(t - d)/.06))*.36*v
def kick(v, r): t = T(.42); f = 47 + 95*np.exp(-t/.022); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(t, .001, .115)*.8*v
def shaker(v, r): t = T(.09); return filt(noise(.09, r), 'bandpass', [5200, 11000])*env(t, .012, .018)*.1*v
def brush(v, r): t = T(.22); return filt(noise(.22, r), 'bandpass', [900, 5200])*env(t, .006, .045)*.13*v
def clap(v, r):
    t = T(.25); o = np.zeros_like(t)
    for k in (0, .011, .021): o += filt(noise(.25, r), 'bandpass', [900, 3400])*np.exp(-np.maximum(0, t - k)/.03)*(t >= k)
    return o*.13*v
def reverb(x, sec=1.9, damp=3800, seed=5):
    r = rng(seed); n = int(sec*SR); t = np.arange(n)/SR; ir = np.stack([filt(r.standard_normal(n), 'lowpass', damp) for _ in 'LR'])*np.exp(-t*6.0/sec); ir[:, :int(.012*SR)] = 0; ir /= np.sqrt((ir**2).sum(1, keepdims=True)); return np.stack([fftconvolve(x[c], ir[c])[:x.shape[1]] for c in (0, 1)])
NOTE = {'C': 48, 'Db': 49, 'D': 50, 'Eb': 51, 'E': 52, 'F': 53, 'Gb': 54, 'G': 43, 'Ab': 44, 'A': 45, 'Bb': 46, 'B': 47}
hz = lambda m: 440*2**((m - 69)/12)
MAJ, MIN = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]
# mood: scale, chords (degrees), lead instrument, pattern in 16ths, drum style
MOOD = {'felt': (MAJ, [0, 4, 5, 3], felt, [0, 3, 6, 8, 11, 14], 'brush'), 'pulse': (MAJ, [5, 3, 0, 4], marimba, [0, 3, 6, 9, 12, 14], 'soft'), 'drive': (MIN, [0, 5, 2, 6], pluck, [0, 2, 3, 6, 8, 10, 11, 14], 'four'), 'night': (MIN, [0, 5, 3, 4], felt, [0, 6, 10], 'none'), 'bright': (MAJ, [0, 3, 5, 4], pluck, [0, 3, 6, 8, 11, 14], 'four'), 'air': (MAJ, [3, 0, 4, 5], marimba, [0, 5, 8, 13], 'none')}
def put(buf, x, t, pan=0, g=1):
    s = int(max(0, t)*SR); x = np.atleast_2d(x); 
    if x.shape[0] == 1: a = (pan + 1)*np.pi/4; x = np.stack([x[0]*np.cos(a), x[0]*np.sin(a)])*1.19
    n = min(x.shape[1], buf.shape[1] - s)
    if n > 0: buf[:, s:s+n] += x[:, :n]*g
def score(m, dur, cuts):
    """m: mood bpm key turn end [energy]. Before the turn: sparse. One beat of air. Then the full band. Last chord rings at `end`."""
    sc, ch, lead, pat, drums = MOOD[m.get('mood', 'pulse')]; bpm = m.get('bpm', 112); beat = 60/bpm; bar = 4*beat; off = m.get('offset', 0); root = NOTE[m.get('key', 'D')]; turn = m.get('turn', dur*.3); end = m.get('end', dur - 2.2); r = rng(m.get('seed', 3)); en = m.get('energy', 1)
    n = int((dur + .5)*SR); dry, wet, low = (np.zeros((2, n)) for _ in range(3)); deg = lambda d, o=0: root + 12*(o + d//7) + sc[d % 7]
    turn = off + round((turn - off)/beat)*beat; end = off + round((end - off)/beat)*beat; quiet = [(q, q + m.get('dropLen', beat)) for q in m.get('drops', [])] + [(turn - beat, turn)]
    muted = lambda t: any(a - .01 <= t < b - .01 for a, b in quiet); k = 0; t = off; starts = []
    while t < end - .01:  # bar lines restart on the turn so the drop is a downbeat
        nxt = t + bar
        if t < turn - .01 < nxt - .02: nxt = turn
        starts.append((t, min(nxt, end))); t = nxt
    for i, (a, b) in enumerate(starts):
        full = a >= turn - .01; late = a > turn + (end - turn)*.55; c = ch[i % 4]; L = b - a; tri = [c, c + 2, c + 4]
        if full or i > 0: 
            p = pad([hz(deg(x, 1)) for x in tri] + ([hz(deg(c + 6, 1))] if i % 2 else []), L, r, 1500 if full else 700); put(wet, p, a, 0, (1 if full else .55))
        for s in pat:
            for rep in ([0] if L <= bar + .01 else [0]):
                tt = a + s*beat/4
                if tt >= b - .01 or muted(tt) or (not full and s not in pat[:3]): continue
                o = 2 if s % 4 == 0 else (2 if r.random() < .6 else 1); d = tri[(pat.index(s) + i) % 3] + (7 if late and s in pat[-2:] else 0); v = (.62 if full else .46)*(1.15 if s == 0 else 1)*r.uniform(.82, 1.06); x = lead(hz(deg(d, o)), v, beat*.9, r); q = r.uniform(-.35, .35); h = r.normal(0, .004); put(dry, x, tt + h, q, .9); put(wet, x, tt + h, q, .5)
        if full:
            for s, L2 in ((0, 1.4), (6, .7), (10, 1.2)):
                tt = a + s*beat/4
                if tt < b - .01 and not muted(tt): put(low, bass(hz(deg(c, -1 if root > 46 else 0)), .8*en, beat*L2, r), tt)
        nb = int(round(L/beat))
        for q in range(nb):
            tt = a + q*beat
            if muted(tt): continue
            if full and drums == 'four': put(low, kick(.85*en, r), tt); put(dry, clap(en, r), tt, .06) if q % 2 else None
            if full and drums == 'soft': put(low, kick(.7*en, r), tt) if q % 2 == 0 else put(dry, brush(en, r), tt, -.1)
            if full and drums == 'brush': put(dry, brush(.75*en, r), tt, .15) if q % 2 else put(low, kick(.4*en, r), tt)
            if drums in ('four', 'soft') and full:
                for h in range(4): put(dry, shaker((.9 if h == 2 else .45)*en*r.uniform(.7, 1.1), r), tt + h*beat/4 + r.normal(0, .003), .3)
            if not full and drums == 'four' and q % 2 == 0: put(low, kick(.35, r), tt)
    c = 0; put(wet, pad([hz(deg(x, 1)) for x in (0, 2, 4)], max(.6, dur - end - 1.2), r, 1100), end, 0, .8)
    for j, d in enumerate((-7, 0, 2, 4, 7)): x = felt(hz(deg(d, 1)), .5, 2.5, r); put(dry, x, end + j*.022, -.3 + j*.15, .45); put(wet, x, end + j*.022, -.3 + j*.15, .5)
    side = np.ones(n)  # the kick makes room for itself
    if drums == 'four':
        for a, b in starts:
            if a >= turn - .01:
                for q in range(int(round((b - a)/beat))):
                    s = int((a + q*beat)*SR); e = 1 - .32*np.exp(-np.arange(int(.3*SR))/SR/.08); side[s:s+len(e)] = np.minimum(side[s:s+len(e)], e[:max(0, n - s)])
    return (dry*.8 + reverb(wet)*.55 + wet*.35)*side + low
def lufs(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1]; g = lambda k: float(e.split(k)[1].split()[0]); return g('I:'), g('LRA:'), g('Peak:')
def write(p, x):
    import wave
    w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1).T*32767).astype('<i2').tobytes()); w.close()
def read(p): b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, '<f4').reshape(-1, 2).T.astype(float)
def limit(x, c=.84):
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    a = np.abs(x).max(0); g = np.minimum(1, c/np.maximum(maximum_filter1d(a, int(.006*SR)), 1e-9)); return x*uniform_filter1d(g, int(.006*SR))
def mix(proj):
    d = json.load(open(f'{proj}/out/film.json')); dur = d['dur']; n = int(dur*SR); bed = np.zeros((2, n)); m = d.get('music') or {}
    track = m.get('file') and os.path.join(proj, m['file'])
    if track: s = read(track)[:, int(m.get('in', 0)*SR):][:, :n]; bed[:, :s.shape[1]] = s*(10**(-20/20)/(np.sqrt((s**2).mean()) + 1e-9)); k = int(.8*SR); bed[:, -k:] *= np.linspace(1, 0, k)
    elif m.get('mood'): s = score(m, dur, d['cuts'])[:, :n]; bed[:, :s.shape[1]] = s*(10**((-19 + m.get('gain', 0))/20)/(np.sqrt((s**2).mean()) + 1e-9))
    fxb, send = np.zeros((2, n)), np.zeros((2, n)); 
    for q in d['cues']:
        x = fx(q['name'], q['seed'], q.get('len')); pan = q.get('pan') or 0; lead = {'rise': 1.0, 'suck': 1.0, 'whip': .5, 'air': .35, 'breath': .3, 'swell': .2}.get(q['name'], 0)*len(x)/SR  # moving air peaks ON the event
        put(fxb, x, q['t'] - lead, pan, q['gain']); w = WET.get(q['name'], .05)
        if w: put(send, x, q['t'] - lead, pan, q['gain']*w)
    fxb += reverb(send, 1.5, 5200, 8); vp = f'{proj}/out/voice.wav'; voice = np.zeros((2, n)); v0 = (d.get('voice') or {}).get('at', 0)
    if d.get('voice') and os.path.exists(vp):
        v = read(vp); v = np.stack([filt(c, 'highpass', 75) for c in v]); v *= 10**(-17/20)/np.sqrt((v[np.abs(v) > .01]**2).mean()); put(voice, v, v0); from scipy.ndimage import uniform_filter1d
        act = uniform_filter1d((uniform_filter1d(np.abs(voice).max(0), int(.05*SR)) > .012).astype(float), int(.35*SR)); bed *= 1 - .52*act; fxb *= 1 - .3*act; voice += reverb(voice*.035, .5, 6000, 2)
    x = bed + fxb + voice; p = f'{proj}/out/mix.wav'; tgt = d.get('lufs', -15) if not isinstance(m, dict) else m.get('lufs', -15); k = int(.02*SR); x[:, -k:] *= np.linspace(1, 0, k)
    for _ in range(3): write(p, limit(x)); I, lra, pk = lufs(p); x = x*10**(min(9, tgt - I)/20) if I > -60 else x
    write(p, limit(x)); I, lra, pk = lufs(p); rep = {'lufs': I, 'lra': lra, 'peak': pk, 'effects': len(d['cues']), 'track': (m.get('license') or 'NO LICENCE STATED') if track else 'synthesised in code'}; json.dump(rep, open(f'{proj}/out/sound.json', 'w')); print('out/mix.wav', rep)
if __name__ == '__main__':
    a = sys.argv[1:] or ['list']
    if a[0] == 'mix': mix(a[1])
    elif a[0] == 'list': [print(f'{k:8} {v[0]}') for k, v in FX.items()]
    elif a[0] == 'demo':
        o = np.zeros((2, int((len(FX)*1.3 + 1)*SR))); [put(o, fx(k, i + 1), .2 + i*1.3) for i, k in enumerate(FX)]; write(a[1], limit(o*2)); print(a[1])
