# Soundtrack "Andaikan Belenggu 402 Kg" v2 (63.27 s, 30 fps, 1898 frame):
# BGM orisinal dinamis yang mengikuti tiap aksi & emosi (music-box hook -> hentakan berat tumbuh ->
# pizzicato canggung & tawa sekolah -> pad hangat cita-cita -> ketegangan ultimatum -> duka didepak ->
# emosi memohon 402kg -> hening -> ledakan "Klang!" -> fanfare stadion D major penuh tenaga).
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

FPS, TOTAL = 30, 1898
DUR = TOTAL / FPS
N = ns(DUR)
F = I.m2f
R0 = rng(4022)
def R():
    return rng(int(R0.integers(1 << 30)))

FLASH = 142 / FPS
JUMP_T0, JUMP_T1 = 16.22, 16.72
KLANG_T = 46.33
FALL_FLOOR_T = 47.32
GUN_T = 53.85
FLY_T0, FLY_T1 = 55.48, 57.15
BURST_T = 57.24
FINISH_T = 58.85

CUTS = [142, 452, 506, 548, 592, 702, 785, 974, 1018, 1188, 1280, 1388, 1528, 1606, 1662, 1715, 1798]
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
def TR(hz, depth=0.3):
    return lambda t: 1 - depth * (0.5 + 0.5 * np.sin(2 * np.pi * hz * t))

# =====================================================================================================================
# 1. HOOK & MASA KECIL (0.00 - 12.87 s)
# =====================================================================================================================
hook_notes = [62, 65, 69, 67, 65, 64, 62, 69, 70, 69, 67, 65, 64, 62]
for k, m in enumerate(hook_notes):
    tk = 0.22 + k * 0.31
    if tk < FLASH - 0.12:
        B.add("box", I.musicbox(F(m + 12), 0.58, R(), dur=1.2), tk, 0.18 if k % 2 else -0.18)
        if k % 2 == 0:
            B.add("pizz", I.pluck(F(m - 12), 0.45, R(), dur=0.5, bright=0.35), tk, 0.0)
B.add("pad", I.pad([F(50), F(53), F(57)], 4.5, 0.42, R(), att=0.35, rel=0.6), 0.1)
B.add("perc", I.cymbal(0.62, R(), 2.2), FLASH, 0.0)

# Tumbuh +5 kg/tahun (5.0 - 9.0 s): bass semakin berat & timpani menghentak
for k, (tm, m) in enumerate([(5.0, 50), (5.5, 50), (6.1, 48), (6.7, 46), (7.25, 45), (7.8, 43), (8.35, 41)]):
    B.add("pizz", I.pluck(F(m), 0.7 + 0.04 * k, R(), dur=0.75, bright=0.4), tm, -0.15)
    B.add("low", I.brass(F(m - 12), 0.45, 0.45 + 0.06 * k, R(), kind="tuba"), tm, -0.1)
    if k in (1, 3, 5):
        B.add("perc", I.timpani(F(38), 0.62 + 0.1 * (k / 5), R(), dur=1.5), tm + 0.04, 0.0)

# Janji ayah (9.0 - 12.87 s): akord hangat penuh kasih
B.add("pad", I.pad([F(50), F(57), F(62), F(66)], 3.8, 0.48, R(), att=0.5, rel=0.8), 9.0)
B.add("lead", I.brass(F(69), 0.95, 0.52, R(), kind="soft"), 9.25, 0.1)
B.add("lead", I.brass(F(74), 1.5, 0.56, R(), kind="soft"), 10.55, 0.1)
for k, m in enumerate([74, 78, 81, 86]):
    B.add("vibes", I.vibes(F(m), 0.48, R(), dur=1.3), 9.4 + k * 0.65, 0.2)
cue(0.22, "bgm: music-box hook -> hantaman bass tumbuh -> pad & vibes janji ayah")

# =====================================================================================================================
# 2. SEKOLAH, DIREMEHKAN & CITA-CITA (12.87 - 23.40 s)
# =====================================================================================================================
t = 12.95
while t < 19.65:
    i = int(round((t - 12.95) / 0.27))
    m = [47, 54, 59, 54, 50, 54][i % 6]
    B.add("pizz", I.pluck(F(m), 0.58, R(), dur=0.55, bright=0.5), t, -0.25 if i % 2 else 0.25)
    if i % 4 == 0:
        B.add("perc", I.brush(0.45, R(), dur=0.25), t, 0.15)
    t += 0.27
# Komikal turun saat lompat pendek
B.add("lead", I.brass(F(50), 0.52, 0.68, R(), kind="tuba", fall=-1.8), 16.55, -0.1)
# Cita-cita atlet lari (19.75 - 23.40 s): string pad penuh tekad + glockenspiel
B.add("pad", I.pad([F(50), F(57), F(62), F(66)], 3.6, 0.55, R(), att=0.45, rel=0.6), 19.75)
for k, m in enumerate([74, 78, 81, 86, 85]):
    B.add("glock", I.glock(F(m + 12), 0.48, R(), dur=1.2), 20.0 + k * 0.48, 0.2)
B.add("lead", I.brass(F(74), 1.4, 0.48, R(), kind="soft"), 21.3, 0.05)
cue(12.95, "bgm: pizzicato sekolah canggung -> sad slide -> pad & glock cita-cita")

# =====================================================================================================================
# 3. ULTIMATUM & DIDEPAK (23.40 - 36.53 s)
# =====================================================================================================================
B.add("pad", I.pad([F(47), F(54), F(59)], 7.2, 0.52, R(), att=0.35, rel=0.4, trem=TR(8.0)), 23.45)
for k in range(14):
    tk = 23.8 + k * 0.48
    if tk < 30.6:
        B.add("low", I.brass(F(35 if k % 2 == 0 else 42), 0.3, 0.55, R(), kind="tuba"), tk, 0.0)
for (tt_, v) in I.snare_roll(26.0, 30.6, 0.18, 0.58, R(), rate=18.0):
    B.add("perc", I.snare(v * 0.6, R(), dur=0.18), tt_, 0.15)
for k, m in enumerate([50, 49, 48, 47, 45, 43, 41]):
    B.add("low", I.brass(F(m), 0.72, 0.68, R(), kind="tuba"), 31.05 + k * 0.72, -0.1)
B.add("perc", I.timpani(F(38), 0.7, R(), dur=1.4), 32.95, 0.0)
B.add("lead", I.brass(F(48), 1.6, 0.65, R(), kind="tuba", fall=-1.8), 34.75, 0.0)
B.add("pad", I.pad([F(38), F(45), F(50)], 2.2, 0.45, R(), att=0.3, rel=0.8, warm=650), 34.4)
cue(23.45, "bgm: ultimatum tremolo + detak bass + snare; duka didepak")

# =====================================================================================================================
# 4. UMUR 20, MEMOHON & "KLANG!" (36.53 - 48.50 s)
# =====================================================================================================================
B.add("pad", I.pad([F(50), F(53), F(57)], 8.8, 0.56, R(), att=0.5, rel=0.35), 36.6)
for k, m in enumerate([69, 67, 65, 64, 62, 69, 70]):
    B.add("lead", I.brass(F(m), 0.95, 0.50, R(), kind="soft"), 37.1 + k * 1.15, 0.05)
# Hening di 45.92 - 46.28 s -> lalu cahaya D major & glock kebebasan di 47.0 s
B.add("pad", I.pad([F(50), F(57), F(62), F(66)], 2.0, 0.62, R(), att=0.1, rel=0.35), 46.98)
for k, m in enumerate([74, 78, 81, 86, 90]):
    B.add("glock", I.glock(F(m + 12), 0.56, R(), dur=1.2), 47.05 + k * 0.13, 0.25)
cue(36.6, "bgm: pad emosional memohon -> jeda hening -> akord kebebasan")

# =====================================================================================================================
# 5. KEJUARAAN DUNIA & PODIUM (48.50 - 63.27 s) — Fanfare D Major Berenergi Tinggi
# =====================================================================================================================
Q = 0.48
HERO_THEME = [
    (0, 1, 74), (1, 1, 78), (2, 2, 81),
    (4, 1, 83), (5, 0.5, 81), (5.5, 0.5, 79), (6, 1, 78), (7, 1, 76),
    (8, 1, 74), (9, 1, 78), (10, 1, 81), (11, 1, 86),
    (12, 2, 85), (14, 2, 81),
    (16, 1, 83), (17, 1, 81), (18, 1, 79), (19, 1, 83),
    (20, 1, 81), (21, 1, 78), (22, 2, 74),
    (24, 1, 76), (25, 1, 79), (26, 0.5, 81), (26.5, 0.5, 83), (27, 1, 86),
    (28, 3.5, 86),
]
CHORDS = ["D", "G", "D", "A", "G", "D", "A7", "D"]
CH = {"D": [50, 57, 62, 66], "G": [43, 55, 59, 62], "A": [45, 57, 61, 64], "A7": [45, 55, 61, 64]}

B.add("pad", I.pad([F(50), F(57), F(62), F(66)], 5.2, 0.60, R(), att=0.35, rel=0.3), 48.6)
for (tt_, v) in I.snare_roll(51.0, GUN_T - 0.04, 0.28, 0.92, R(), rate=26.0):
    B.add("perc", I.snare(v * 0.68, R(), dur=0.18), tt_, 0.1)

t_theme = GUN_T
for (b, d, m) in HERO_THEME:
    tk = t_theme + b * Q * 0.62
    if tk >= DUR - 0.25:
        break
    B.add("lead", I.brass(F(m), d * Q * 0.58, 0.85, R(), kind="horn"), tk, 0.05)
    B.add("glock", I.glock(F(m + 12), 0.55, R(), dur=0.8), tk, 0.3)

# Ostinato bass & perkusi cepat mendukung kecepatan meledak
for step in range(48):
    ts = t_theme + step * 0.19
    if ts >= DUR - 0.2:
        break
    m_bass = [38, 45, 43, 45][(step // 8) % 4]
    B.add("pizz", I.pluck(F(m_bass + (12 if step % 2 else 0)), 0.55, R(), dur=0.28, bright=0.6), ts, -0.15 if step % 2 else 0.15)

for bar in range(9):
    tb = t_theme + bar * 4 * Q * 0.62
    if tb >= DUR - 0.25:
        break
    c = CH[CHORDS[bar % 8]]
    for k in range(4):
        tk = tb + k * Q * 0.62
        if tk >= DUR - 0.2:
            break
        if k % 2 == 0:
            B.add("low", I.brass(F(c[0] - 12 if c[0] > 45 else c[0]), Q * 0.48, 0.72, R(), kind="tuba"), tk, -0.1)
        else:
            for m in c[1:]:
                B.add("horns", I.brass(F(m), Q * 0.35, 0.48, R(), kind="horn"), tk, 0.25)
    B.add("perc", I.timpani(F(c[0] - 12 if c[0] > 45 else c[0]), 0.68, R(), dur=1.2), tb, 0.0)
    for k in range(6):
        ts = tb + k * (Q * 0.62 * 4 / 6)
        if ts < DUR - 0.2:
            B.add("perc", I.snare(0.32 + 0.14 * (k % 2 == 0), R(), dur=0.18), ts, 0.15)

B.add("perc", I.cymbal(0.75, R(), 2.2), FLY_T0, 0.0)
B.add("perc", I.cymbal(0.85, R(), 2.8), FINISH_T, 0.0)
B.add("perc", I.cymbal(0.70, R(), 2.0), 60.15, 0.0)
for m in CH["D"]:
    B.add("horns", I.brass(F(m), 1.4, 0.70, R(), kind="horn"), 61.7, 0.0)
B.add("low", I.brass(F(38), 1.4, 0.78, R(), kind="tuba"), 61.7, 0.0)
cue(GUN_T, "bgm: fanfare heroik D major + ostinato cepat + kadens kemenangan")

# =====================================================================================================================
# SFX PENDUKUNG AKSI
# =====================================================================================================================
S = {}
def sfx(name, x, t, p=0.0, g=1.0):
    if name not in S:
        S[name] = np.zeros((2, N))
    place(S[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

def env_cut(x, fin=0.3, fout=0.5):
    x = np.array(x, float)
    n = x.shape[-1]
    e = np.ones(n)
    a, b = min(n, ns(fin)), min(n, ns(fout))
    if a > 0: e[:a] = np.linspace(0, 1, a)
    if b > 0: e[n - b:] *= np.linspace(1, 0, b)
    return x * e

def iron_klang(r, big=1.0):
    d = 1.9
    t = np.arange(ns(d)) / SR
    modes = [(312, 1.0, 0.58), (588, 0.85, 0.44), (945, 0.65, 0.32), (1480, 0.48, 0.24), (2290, 0.32, 0.15), (3650, 0.2, 0.09)]
    ring = modal(d, modes, r)
    clang = hp(r.standard_normal(len(t)), 1400) * np.exp(-t / 0.015) * 1.15
    thud = np.exp(-t / 0.09) * np.sin(phase(72 * (1 + 0.35 * np.exp(-t / 0.014)))) * 1.7
    ratt = X.rattle(0.95, r, 70, np.exp(-np.linspace(0, 1, ns(0.95)) * 2.6), heavy=True) * 0.8
    y = ring * 1.2 + clang + thud
    k = min(len(y), len(ratt))
    y[:k] += ratt[:k]
    return fades(y * big, 0.0004, 0.15)

def whistle_sfx(r, dur=0.45):
    t = np.arange(ns(dur)) / SR
    pea = 1.0 + 0.08 * np.sin(2 * np.pi * 42 * t)
    y = np.sin(phase(2780 * pea)) * 0.7 + np.sin(phase(3060 * pea)) * 0.45
    air = bp(r.standard_normal(len(t)), 2200, 6000, 1) * 0.22
    return fades((y + air) * (1 - np.exp(-t / 0.008)), 0.004, 0.03)

def starting_gun(r):
    d = 1.4
    t = np.arange(ns(d)) / SR
    crack = bp(r.standard_normal(len(t)), 400, 9000, 1) * np.exp(-t / 0.018) * 1.9
    boom = np.exp(-t / 0.14) * np.sin(phase(115 * (1 + 0.4 * np.exp(-t / 0.01)))) * 1.6
    tail = lp(r.standard_normal(len(t)), 700, 1) * np.exp(-t / 0.45) * 0.65
    return fades(crack + boom + tail, 0.0002, 0.12)

def crowd_bed(dur, r, voices=12, base=(110, 230), level=1.0):
    out = np.zeros((2, ns(dur)))
    for _ in range(voices):
        b = r.uniform(*base)
        x = X.babble(dur, rng(int(r.integers(1 << 30))), b, r.uniform(0.95, 1.15), rate=r.uniform(3.5, 5.2), active=r.uniform(0.5, 0.85))
        out += pan(x, r.uniform(-0.85, 0.85))
    return out * level / np.sqrt(voices)

def cheer(t, dur, r, n=16, g=1.0):
    for k in range(n):
        rr = rng(int(r.integers(1 << 30)))
        sfx("crowd", X.hurrah(rr, rr.uniform(110, 260), rr.uniform(0.95, 1.2), kid=k % 6 == 0), t + rr.uniform(0, dur * 0.55), rr.uniform(-0.85, 0.85), g * rr.uniform(0.5, 1.0))
    sfx("crowd", X.applause(dur, R(), people=28), t + 0.08, 0.0, 0.7 * g)

sfx("amb", env_cut(X.breeze(DUR - 0.2, R(), level=0.65, gust=0.14), 0.3, 0.3), 0.0, 0.0, 0.45)
sfx("amb", env_cut(X.bird_chirps(12.5, R(), density=0.45), 0.3, 0.5), 0.2, -0.3, 0.35)

for f in CUTS:
    sfx("whoosh", X.whoosh(0.42, R(), peak=0.22, tail=0.14), max(0.0, f / FPS - 0.22), 0.0, 0.45)
sfx("whoosh", X.whoosh(0.9, R(), peak=0.35, tail=0.25), FLASH - 0.45, 0.0, 0.75)

# Beat 1
for tc in [2.3, 3.0, 3.85]:
    sfx("metal", X.clink(R(), f0=3100, dur=0.16), tc, -0.1, 0.75)
sfx("metal", X.chain_groan(3.4, R(), 0.25, 0.9), 5.0, 0.0, 0.7)
for tm in [5.5, 6.7, 7.8]:
    sfx("feet", X.boot(R(), hard=1.0), tm, -0.1, 0.9)
    sfx("metal", X.rattle(0.45, R(), density=45, heavy=True), tm, 0.1, 0.65)

# Beat 2
sfx("crowd", env_cut(crowd_bed(10.2, R(), voices=10, level=0.48), 0.4, 0.5), 13.0)
for k in range(6):
    sfx("feet", X.stroll_step(R(), scuff=0.3), 13.5 + k * 0.24, -0.5 + k * 0.2, 0.5)
for tc in [15.1, 15.65, 16.1]:
    sfx("feet", X.boot(R(), hard=0.9), tc, -0.1, 0.7)
    sfx("metal", X.rattle(0.3, R(), density=35, heavy=True), tc, 0.1, 0.55)
sfx("feet", X.push_thump(R()), JUMP_T1, 0.0, 0.95)
cheer(17.3, 2.2, R(), n=10, g=0.6)

# Beat 3
sfx("metal", whistle_sfx(R(), 0.42), 24.45, 0.2, 0.75)
sfx("metal", whistle_sfx(R(), 0.32), 29.85, 0.2, 0.7)
sfx("crowd", env_cut(crowd_bed(5.0, R(), voices=10, level=0.5), 0.3, 0.5), 30.8)
for k in range(5):
    sfx("feet", X.stroll_step(R(), scuff=0.4), 30.9 + k * 0.16, 0.3 - k * 0.15, 0.55)
sfx("feet", X.push_thump(R()), 32.95, 0.0, 1.0)
sfx("metal", X.rattle(0.6, R(), density=40, heavy=True), 33.0, 0.0, 0.7)
sfx("crowd", X.whoa(R()), 33.15, 0.2, 0.65)

# Beat 4
sfx("metal", X.chain_groan(3.2, R(), 0.3, 1.0), 36.7, 0.0, 0.85)
sfx("metal", X.rattle(2.2, R(), density=40, heavy=True), 37.2, 0.0, 0.6)
for tc in [44.1, 44.7, 45.3, 45.85]:
    sfx("metal", X.clink(R(), f0=2600, dur=0.14), tc, -0.1, 0.75)
sfx("metal", iron_klang(R(), big=1.4), KLANG_T, 0.0, 1.35)
sfx("metal", iron_klang(R(), big=0.8), FALL_FLOOR_T, 0.15, 0.9)

# Beat 5
sfx("crowd", env_cut(crowd_bed(14.5, R(), voices=14, level=0.75), 0.4, 0.2), 48.6)
sfx("boom", starting_gun(R()), GUN_T, 0.0, 1.2)
sfx("whoosh", X.whoosh(1.0, R(), peak=0.25, f_lo=350, f_hi=2800, tail=0.35), GUN_T + 0.05, 0.0, 0.9)
sfx("whoosh", X.whoosh(1.4, R(), peak=0.45, f_lo=400, f_hi=3400, tail=0.4), FLY_T0, 0.0, 1.0)
sfx("whoosh", X.whoosh(1.4, R(), peak=0.3, f_lo=500, f_hi=4200, tail=0.45), BURST_T, 0.0, 1.15)
for k in range(12):
    sfx("feet", X.stroll_step(R(), scuff=0.2), BURST_T + k * 0.11, -0.4 + (k / 12) * 0.8, 0.55)
cheer(FINISH_T, 4.3, R(), n=22, g=1.15)

# =====================================================================================================================
# MIX (VO untouched; musik -6.5 LU + ducking -3.2 dB saat bicara; SFX -12 LU; limiter -1.2 dBTP)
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

def limiter(x, ceil_db=-1.2, look=0.003, rel=0.08):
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
def duck_curve(depth=-3.2, pre=0.08, post=0.14):
    g = np.zeros(N)
    for w in words:
        a, b = ns(max(0, w["s"] - pre)), ns(min(DUR, w["e"] + post))
        g[a:b] = 1
    k = max(1, ns(0.11))
    g = np.convolve(g, np.ones(k) / k, mode="same")
    return dbg(depth * g)

voice = load_voice()
Lv = integrated(voice)
hall = make_ir(1.3, 5, pre=0.015, hf=1.4)
music = sum(B.tr.values())
music = music + 0.22 * convolve_st(music.mean(0), hall)[:, :N]
music = hp(music, 35, 2)
music *= dbg((Lv - 6.5) - integrated(music))
music *= duck_curve(-3.2)[None, :]

# Jeda hening dramatis sesaat sebelum "Klang!" (45.92 - 46.28 s)
gate = np.ones(N)
ga, gb = ns(45.92), ns(46.28)
fade_in_g = ns(45.75)
gate[fade_in_g:ga] = np.linspace(1, 0, ga - fade_in_g)
gate[ga:gb] = 0.0
gate[gb:ns(46.55)] = np.linspace(0, 1, ns(46.55) - gb)
music *= gate[None, :]

sfxbus = sum(S.values())
sfxbus = hp(sfxbus, 28, 2)
sfxbus *= dbg((Lv - 12.0) - integrated(sfxbus))

fi, fo = ns(0.02), ns(0.14)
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
    f.write("# Andaikan Belenggu 402 Kg - Sound Cues (v2)\n\n")
    for t_, w in sorted(cues):
        f.write(f"- {t_:6.2f} s  {w}\n")
    f.write("\n## Loudness\n\n" + json.dumps(rep, indent=1) + "\n")
print(json.dumps(rep))
