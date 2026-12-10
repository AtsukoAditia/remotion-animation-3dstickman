# Soundtrack & SFX "Pulang Sebelum Magrib — Wewe Gombel" (57.17 s, 30 fps, 1715 frame):
# BGM orisinal dinamis (horor-komedi kampung) + SFX sintesis presisi + mix sesuai standar 3d-stickman
# (VO untouched, music -8 LU + ducking -3 dB saat bicara, SFX -14 LU, limiter -1.2 dBTP).
import os
import json
import numpy as np
from scipy import signal
from dsp import (
    SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak,
    lp, hp, bp, st, read_wav, write_wav, phase, modal
)
import instruments as I
import sfx_gen as X

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)

FPS, TOTAL = 30, 1715
DUR = TOTAL / FPS
N = ns(DUR)
F = I.m2f
R0 = rng(7788)
def R():
    return rng(int(R0.integers(1 << 30)))

FLASH_T = 132 / FPS
CHILL_T = 17.40
KREK_T = 22.36
TURN_T = 25.20
BULGE_T = 26.55
RUN_T0 = 27.95
SNAG_T = 31.48
LAUGH_T = 40.90
LIGHT_ON_T = 47.17
DEADPAN_T = 55.50

CUTS = [144, 336, 450, 630, 752, 834, 932, 984, 1326, 1415, 1539]
cues = []
def cue(t, what):
    cues.append((t, what))

class Band:
    def __init__(self):
        self.tr = {}
    def add(self, name, x, t, p=0.0, g=1.0):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

B = Band()
def TR(hz, depth=0.35):
    return lambda t: 1 - depth * (0.5 + 0.5 * np.sin(2 * np.pi * hz * t))

# =====================================================================================================================
# 1. PERINGATAN IBU & NYENGIR KUDA (0.00 - 11.20 s) — Gamelan/Slendro ringan ceria & nakal
# =====================================================================================================================
# Skala pentatonik hangat (D - E - G - A - B -> MIDI 62, 64, 67, 69, 71)
for k, m in enumerate([69, 67, 64, 62, 64, 67, 69, 74, 71, 69, 67, 64, 62, 57]):
    tk = 0.15 + k * 0.30
    if tk < FLASH_T - 0.15:
        B.add("vibes", I.vibes(F(m), 0.56, R(), dur=1.1), tk, -0.2 if k % 2 else 0.2)
        if k % 2 == 0:
            B.add("pizz", I.pluck(F(m - 12), 0.48, R(), dur=0.5, bright=0.45), tk, 0.0)
B.add("pad", I.pad([F(50), F(57), F(62)], 4.3, 0.38, R(), att=0.3, rel=0.5), 0.05)
B.add("lead", I.brass(F(50), 0.42, 0.72, R(), kind="stab"), FLASH_T - 0.1, 0.0)

# Shot 2 (4.80 - 11.20 s): petikan nakal + boing tuba saat "nyengir kuda"
t = 4.85
idx = 0
while t < 11.0:
    m = [62, 67, 69, 71, 69, 67, 64, 67][idx % 8]
    B.add("pizz", I.pluck(F(m - 12), 0.58, R(), dur=0.52, bright=0.52), t, -0.25 if idx % 2 else 0.25)
    if idx % 2 == 0:
        B.add("perc", I.brush(0.45, R(), dur=0.22), t, 0.15)
    t += 0.28
    idx += 1
B.add("low", I.brass(F(50), 0.45, 0.72, R(), kind="tuba", scoop=160.0), 5.38, -0.1)
cue(0.15, "bgm: vibes & pizzicato pentatonik kampung -> boing nyengir kuda")

# =====================================================================================================================
# 2. MAGRIB UNGU, BULU KUDUK & RANTING "KREK!" (11.20 - 27.80 s)
# =====================================================================================================================
B.add("pad", I.pad([F(50), F(53), F(57)], 9.8, 0.48, R(), att=0.6, rel=0.6, warm=720), 11.25)
for k, m in enumerate([62, 65, 69, 68, 65, 64, 62, 61]):
    tk = 11.5 + k * 0.92
    if tk < 20.5:
        B.add("box", I.musicbox(F(m + 12), 0.5, R(), dur=1.4), tk, 0.2 if k % 2 else -0.2)
# Bulu kuduk berdiri (19.4 s): shimmer tinggi
for k, m in enumerate([76, 77, 81, 82]):
    B.add("glock", I.glock(F(m + 12), 0.42, R(), dur=0.9), 19.45 + k * 0.2, -0.2 + 0.13 * k)

# Tegang menuju KREK! (hening 21.75 - 22.34 s) -> ledak stinger di 22.39 s
B.add("low", I.brass(F(41), 0.7, 0.78, R(), kind="stab"), 22.38, 0.0)
B.add("perc", I.timpani(F(38), 0.85, R(), dur=1.4), 22.38, 0.0)
B.add("pad", I.pad([F(45), F(46), F(52)], 4.8, 0.56, R(), att=0.25, rel=0.4, trem=TR(9.0)), 22.6)
for k, m in enumerate([64, 65, 67, 68, 70, 72]):
    B.add("pizz", I.pluck(F(m), 0.65, R(), dur=0.45, bright=0.68), 25.1 + k * 0.36, -0.15 if k % 2 else 0.15)
B.add("perc", I.cymbal(0.65, R(), 1.6), BULGE_T, 0.0)
cue(11.25, "bgm: pad magrib ungu -> hening sebelum KREK -> stinger horor-komedi")

# =====================================================================================================================
# 3. LARI TERBIRIT-BIRIT & SOSOK LAMPU JALAN (27.80 - 44.20 s)
# =====================================================================================================================
# Lari cepat kartun (27.85 - 31.48 s)
t = 27.85
i = 0
while t < SNAG_T:
    m = [62, 65, 69, 68, 65, 69, 74, 72][i % 8]
    B.add("pizz", I.pluck(F(m), 0.72, R(), dur=0.25, bright=0.72), t, -0.2 if i % 2 else 0.2)
    B.add("perc", I.snare(0.45, R(), dur=0.14), t, 0.1)
    t += 0.15
    i += 1
# Tersandung batu (31.48 s)
B.add("low", I.brass(F(43), 0.55, 0.78, R(), kind="tuba", fall=-2.4), SNAG_T, 0.0)

# Sosok tinggi besar (32.80 - 44.20 s): tremolo horor + detak bass jantung
B.add("pad", I.pad([F(38), F(44), F(51)], 11.2, 0.60, R(), att=0.45, rel=0.5, warm=600, trem=TR(7.5)), 32.85)
for k in range(18):
    tk = 33.1 + k * 0.58
    if tk < 43.8:
        B.add("perc", I.timpani(F(36), 0.55 + 0.02 * k, R(), dur=0.8), tk, 0.0)
        if k % 2 == 0:
            B.add("low", I.brass(F(38 if k % 4 == 0 else 44), 0.35, 0.55, R(), kind="tuba"), tk, -0.1)
cue(27.85, "bgm: kejar-kejaran cepat -> jatuh tuba -> low rumble sosok lampu jalan")

# =====================================================================================================================
# 4. PASRAH -> PLOT TWIST IBU JEMUR DASTER -> PUNCHLINE SAPU LIDI (44.20 - 57.17 s)
# =====================================================================================================================
B.add("pad", I.pad([F(50), F(53), F(57)], 2.6, 0.45, R(), att=0.35, rel=0.3), 44.3)
# Reveal lampu teras (47.17 s -> ceria kembali!)
B.add("perc", I.triangle(0.62, R(), dur=1.1), LIGHT_ON_T, 0.2)
for k, m in enumerate([62, 67, 69, 74, 71, 69, 67, 69, 67, 64, 62, 67, 69, 71, 69, 67]):
    tk = 48.25 + k * 0.36
    if tk < 55.25:
        B.add("pizz", I.pluck(F(m), 0.56, R(), dur=0.45, bright=0.5), tk, -0.2 if k % 2 else 0.2)
        if k % 2 == 0:
            B.add("vibes", I.vibes(F(m + 12), 0.42, R(), dur=0.8), tk, 0.15)
# Hening 55.35 - 56.75 s -> dentum deadpan komedi di "lidi?" (56.78 s)
B.add("low", I.brass(F(38), 0.55, 0.85, R(), kind="tuba", fall=-1.2), 56.78, 0.0)
B.add("perc", I.timpani(F(38), 0.72, R(), dur=0.9), 56.78, 0.0)
cue(47.17, "bgm: triangle reveal -> pizzicato jenaka ibu -> hening deadpan -> boom sapu lidi")

# =====================================================================================================================
# SFX PENDUKUNG AKSI
# =====================================================================================================================
S = {}
def sfx(name, x, t, p=0.0, g=1.0):
    if name not in S:
        S[name] = np.zeros((2, N))
    place(S[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

def env_cut(x, fin=0.25, fout=0.4):
    x = np.array(x, float)
    n = x.shape[-1]
    e = np.ones(n)
    a, b = min(n, ns(fin)), min(n, ns(fout))
    if a > 0: e[:a] = np.linspace(0, 1, a)
    if b > 0: e[n - b:] *= np.linspace(1, 0, b)
    return x * e

def dry_twig_snap(r):
    """Ranting patah KREK!: dua patahan kering tajam + gemerisik daun"""
    d = 0.55
    t = np.arange(ns(d)) / SR
    nz = r.standard_normal(len(t))
    snap1 = bp(nz, 1100, 7500, 2) * np.exp(-t / 0.008) * 2.2
    snap2 = np.roll(bp(r.standard_normal(len(t)), 1400, 9000, 2) * np.exp(-t / 0.011) * 1.8, ns(0.032))
    body = modal(d, [(540, 1.0, 0.03), (1240, 0.75, 0.02), (2420, 0.45, 0.012)], r) * 1.3
    return fades(snap1 + snap2 + body, 0.0002, 0.08)

def creepy_laugh_sfx(r):
    """Tawa serak horor-komedi sintetis (formant berulang naik-turun + echo)"""
    out = np.zeros(ns(2.4))
    for k, dt in enumerate([0.0, 0.28, 0.58, 0.90, 1.25]):
        d = 0.24
        n = ns(d)
        t = np.arange(n) / SR
        base = 210 - k * 14
        f0 = base * (1 + 0.14 * np.sin(2 * np.pi * 12 * t))
        forms = X.vowel_track(n, [(0, "e"), (d * 0.5, "a"), (d, "er")])
        amp = np.sin(np.pi * t / d) ** 0.7 * (0.95 - 0.12 * k)
        y = X.vox(f0, forms, amp, r, scale=0.92, tilt=1.05, breath=0.45)
        _place_mono(out, y, dt)
    return fades(out, 0.01, 0.25)

def _place_mono(buf, x, t):
    i = ns(t)
    a, b = max(0, i), min(len(buf), i + len(x))
    if b > a:
        buf[a:b] += x[a - i: b - i]

def record_scratch(r):
    d = 0.34
    t = np.arange(ns(d)) / SR
    f = 420 * np.exp(-t / 0.12) + 90
    y = np.sin(phase(f)) * np.exp(-t / 0.14) * 0.9 + bp(r.standard_normal(len(t)), 900, 5000, 1) * np.exp(-t / 0.12) * 0.7
    return fades(y, 0.001, 0.03)

# Ambience sore (0..12s) & malam (14..47s)
sfx("amb", env_cut(X.bird_chirps(11.0, R(), density=0.5), 0.3, 0.6), 0.1, -0.25, 0.45)
sfx("amb", env_cut(X.crickets(11.0, R(), voices=2), 0.4, 0.6), 0.2, 0.3, 0.25)
sfx("amb", env_cut(X.breeze(46.0, R(), level=0.55, gust=0.22), 0.4, 0.5), 0.0, 0.0, 0.35)
sfx("amb", env_cut(X.crickets(26.0, R(), voices=3), 0.5, 0.5), 16.0, 0.2, 0.32)

# Whoosh halus di transisi shot
for f in CUTS:
    sfx("whoosh", X.whoosh(0.36, R(), peak=0.18, tail=0.12), max(0.0, f / FPS - 0.18), 0.0, 0.35)
sfx("whoosh", X.whoosh(0.75, R(), peak=0.3, tail=0.2), FLASH_T - 0.35, 0.0, 0.6)

# Shot 2 & 3: langkah santai Bima & teman bubar
for k in range(7):
    sfx("feet", X.stroll_step(R(), scuff=0.35), 5.0 + k * 0.45, -0.2 + 0.06 * k, 0.48)
for k in range(6):
    sfx("feet", X.stroll_step(R(), scuff=0.25), 11.5 + k * 0.26, -0.5 + 0.1 * k, 0.40)

# Shot 3: hembusan angin dingin
sfx("wind", X.whoosh(2.2, R(), peak=0.8, f_lo=260, f_hi=1700, tail=0.7), CHILL_T - 0.1, 0.0, 0.95)

# Shot 4: Ranting patah KREK!
sfx("snap", dry_twig_snap(R()), KREK_T, 0.0, 1.35)

# Shot 5: Lari terbirit-birit + sandal nyangkut di batu + jatuh
for k in range(18):
    sfx("feet", X.stroll_step(R(), scuff=0.55), RUN_T0 + k * 0.19, 0.3 - 0.04 * k, 0.65)
sfx("thud", X.push_thump(R()), SNAG_T, 0.0, 1.15)
sfx("vox", X.oof(R(), kind="ow"), SNAG_T + 0.08, 0.0, 0.85)

# Shot 6: Tawa serak horor
sfx("laugh", creepy_laugh_sfx(R()), LAUGH_T + 0.1, -0.15, 0.95)

# Shot 8: Plot twist lampu nyala + record scratch + kibasan daster & sapu lidi
sfx("scratch", record_scratch(R()), LIGHT_ON_T, 0.0, 1.05)
sfx("cloth", env_cut(X.flag_flutter(1.5, R()), 0.1, 0.3), 49.2, 0.2, 0.75)
sfx("broom", X.whoosh(0.35, R(), peak=0.14, f_lo=600, f_hi=3200, tail=0.12), 50.35, 0.15, 0.65)

# Shot 9: sapu lidi diangkat & jangkrik canggung di akhir
sfx("broom", X.whoosh(0.32, R(), peak=0.14, f_lo=500, f_hi=2600, tail=0.12), DEADPAN_T, -0.2, 0.6)
sfx("amb", env_cut(X.crickets(1.6, R(), voices=2), 0.05, 0.25), 55.55, 0.3, 0.55)

# =====================================================================================================================
# MIX (VO untouched; musik -8 LU + ducking -3 dB saat bicara; SFX -14 LU; limiter -1.2 dBTP)
# =====================================================================================================================
def load_voice():
    v, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav"))
    v = v.mean(0)
    if sr != SR:
        g = np.gcd(sr, SR)
        v = signal.resample_poly(v, SR // g, sr // g)
    out = np.zeros(N)
    out[: min(N, len(v))] = v[:N]
    return st(out)

def ndimax(p, w):
    from scipy.ndimage import maximum_filter1d
    return maximum_filter1d(p, size=2 * w + 1, mode="nearest")

def limiter(x, ceil_db=-1.85, look=0.003, rel=0.08):
    c = dbg(ceil_db)
    peak = np.max(np.abs(x), axis=0)
    pk = ndimax(peak, ns(look))
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    a = np.exp(-1.0 / (rel * SR))
    gs = np.empty_like(g)
    cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else g[i] + (cur - g[i]) * a
        gs[i] = cur
    return x * gs

words = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8"))
def duck_curve(depth=-3.0, pre=0.08, post=0.15):
    g = np.zeros(N)
    for w in words:
        a, b = ns(max(0, w["s"] - pre)), ns(min(DUR, w["e"] + post))
        g[a:b] = 1
    k = max(1, ns(0.12))
    g = np.convolve(g, np.ones(k) / k, mode="same")
    return dbg(depth * g)

voice = load_voice()
Lv = integrated(voice)
hall = make_ir(1.2, 5, pre=0.015, hf=1.4)
music = sum(B.tr.values())
music = music + 0.2 * convolve_st(music.mean(0), hall)[:, :N]
music = hp(music, 35, 2)
music *= dbg((Lv - 8.0) - integrated(music))
music *= duck_curve(-3.0)[None, :]

# Jeda hening dramatis: sebelum KREK! (21.75 - 22.34 s) & sebelum punchline (55.45 - 56.75 s)
gate = np.ones(N)
for (ga_t, gb_t) in [(21.75, 22.34), (55.45, 56.75)]:
    fa, ga, gb, fb = ns(ga_t - 0.15), ns(ga_t), ns(gb_t), ns(gb_t + 0.12)
    gate[fa:ga] = np.linspace(1, 0, ga - fa)
    gate[ga:gb] = 0.0
    gate[gb:fb] = np.linspace(0, 1, fb - gb)
music *= gate[None, :]

sfxbus = sum(S.values())
sfxbus = hp(sfxbus, 28, 2)
sfxbus *= dbg((Lv - 14.0) - integrated(sfxbus))

fi, fo = ns(0.02), ns(0.12)
music[:, -fo:] *= np.linspace(1, 0, fo)
sfxbus[:, -fo:] *= np.linspace(1, 0, fo)

mix = voice + music + sfxbus
mix = limiter(mix)
mix[:, :fi] *= np.linspace(0, 1, fi)
mix[:, -ns(0.05):] *= np.linspace(1, 0, ns(0.05))

write_wav(os.path.join(OUT, "mix.wav"), mix)
write_wav(os.path.join(OUT, "stem_voice.wav"), voice)
write_wav(os.path.join(OUT, "stem_music.wav"), music)
write_wav(os.path.join(OUT, "stem_sfx.wav"), sfxbus)

rep = {
    "voice_LUFS": round(Lv, 2),
    "music_LUFS": round(integrated(music), 2),
    "sfx_LUFS": round(integrated(sfxbus), 2),
    "mix_LUFS": round(integrated(mix), 2),
    "mix_dBTP": round(float(true_peak(mix)), 2),
    "seconds": round(N / SR, 4),
}
with open(os.path.join(OUT, "cues.md"), "w", encoding="utf-8") as f:
    f.write("# Pulang Sebelum Magrib (Wewe Gombel) - Sound Cues\n\n")
    for t_, w in sorted(cues):
        f.write(f"- {t_:6.2f} s  {w}\n")
    f.write("\n## Loudness\n\n" + json.dumps(rep, indent=1) + "\n")
print(json.dumps(rep))
