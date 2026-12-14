# Soundtrack for "Andaikan Beban Utang Jadi Kalung Anjing" (9:16, 30 fps, 1963 frames = 65.43 s).
# Own synthesis (dsp.py / instruments.py / sfx_gen.py) + untouched VO.
import os
import json
import numpy as np
from scipy import signal
from dsp import (
    SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st,
    integrated, true_peak, lp, hp, bp, st, read_wav, write_wav, colored,
)
import instruments as I
import sfx_gen as X

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)

FPS, TOTAL = 30, 1963
DUR = TOTAL / FPS
N = ns(DUR)
F = I.m2f
R0 = rng(2026)
def R():
    return rng(int(R0.integers(1 << 30)))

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
# MUSIC: Quirky satirical underscore -> horror-comedy march -> tragic-cool anchor theme -> upbeat finale
# =====================================================================================================================
# 1. Hook & Wakeup (0 - 17.2s): Curious pluck & warm pad
for i, bar_t in enumerate([0.2, 2.6, 5.0, 7.4, 9.8, 12.2, 14.6]):
    notes = [60, 63, 67, 65, 63, 60, 58, 62] if i % 2 == 0 else [60, 64, 67, 70, 67, 64, 62, 60]
    for j, m in enumerate(notes):
        t = bar_t + j * 0.3
        if t < 17.0:
            B.add("pluck", I.pluck(F(m), 0.65, R(), dur=0.35, bright=0.45), t, p=-0.2 + 0.4 * (j % 2), g=0.42)
    root = 48 if i < 4 else 46
    B.add("pad", I.pad([F(root), F(root + 7)], 2.3, 0.45, R(), trem=TR(3.0, 0.15)), bar_t, p=0.0, g=0.28)
cue(0.0, "Hook pluck curiosity")

# 2. Shop Contrast (17.2 - 24.0s): Satirical jaunty walk
for j in range(20):
    t = 17.2 + j * 0.34
    if t >= 23.9:
        break
    m = [67, 72, 71, 69, 67, 64, 65, 62][j % 8]
    B.add("wood", I.vibes(F(m), 0.6, R(), dur=0.4), t, p=0.25 if j % 2 else -0.25, g=0.4)
    if j % 2 == 0:
        B.add("bass", I.brass(F(48 if j % 4 == 0 else 43), 0.45, 0.6, R(), kind="tuba"), t, p=0.0, g=0.42)
cue(17.2, "Shop contrast jaunty motif")

# 3. Horror-Comedy Street (24.0 - 34.9s): Heavy quirky march
for j in range(28):
    t = 24.0 + j * 0.38
    if t >= 34.8:
        break
    m = [57, 60, 62, 63, 62, 60, 59, 57][j % 8]
    B.add("brass", I.brass(F(m - 12), 0.32, 0.65, R(), kind="horn"), t, p=-0.2, g=0.32)
    if j % 2 == 0:
        B.add("march_bass", I.brass(F(33 if j % 4 == 0 else 38), 0.4, 0.7, R(), kind="tuba"), t, p=0.0, g=0.48)
cue(24.0, "Horror-comedy heavy march")

# 4. Cowok Ganteng & Ship Anchor (34.9 - 46.8s): Dramatic melancholic pad + ironic cool pluck
for i, bar_t in enumerate([35.0, 38.0, 41.0, 44.0]):
    root = [45, 41, 43, 40][i]
    B.add("pad_sad", I.pad([F(root), F(root + 7)], 2.9, 0.5, R(), trem=TR(2.5, 0.2)), bar_t, p=0.0, g=0.38)
    for k, m in enumerate([root + 12, root + 15, root + 19, root + 15]):
        t = bar_t + k * 0.72
        if t < 46.6:
            B.add("cool_pluck", I.pluck(F(m), 0.65, R(), dur=0.7, bright=0.6), t, p=0.3 * (1 if k % 2 else -1), g=0.35)
cue(35.0, "Cowok ganteng tragic-cool theme")

# 5. Scissors/Saw -> Pay Debt -> Finale (46.8 - 65.4s)
for j in range(14):
    t = 46.8 + j * 0.3
    if t < 51.0:
        B.add("pluck", I.pluck(F(60 + (j % 4) * 2), 0.6, R(), dur=0.25), t, p=0.0, g=0.4)
# Bright relief chord when debt is paid (51.0 - 54.0s)
B.add("pad_joy", I.pad([F(60), F(64), F(67)], 2.6, 0.5, R()), 51.0, p=0.0, g=0.36)
cue(51.0, "Debt paid bright relief chord")

# Outro groove (54.2 - 65.2s)
for j in range(30):
    t = 54.2 + j * 0.36
    if t >= 64.9:
        break
    m = [60, 64, 67, 69, 67, 64, 62, 60][j % 8]
    B.add("outro_pluck", I.pluck(F(m), 0.65, R(), dur=0.32), t, p=-0.2 if j % 2 else 0.2, g=0.42)
    if j % 2 == 0:
        B.add("outro_bass", I.brass(F(48 if j % 4 == 0 else 43), 0.38, 0.6, R(), kind="tuba"), t, p=0.0, g=0.42)

# =====================================================================================================================
# SFX: Metallic collar, thuds, neck krek!, anchor scrape, scissors/saw fail, coin chimes
# =====================================================================================================================
S = {}
def sfx(name, x, t, p=0.0, g=1.0):
    if name not in S:
        S[name] = np.zeros((2, N))
    place(S[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

def clank(dur=0.25, f0=920):
    t = np.linspace(0, dur, ns(dur), endpoint=False)
    sig = (np.sin(2 * np.pi * f0 * t) + 0.6 * np.sin(2 * np.pi * f0 * 1.47 * t) + 0.4 * np.sin(2 * np.pi * f0 * 2.13 * t))
    env = np.exp(-t * 16.0)
    return fades(sig * env * 0.5, 0.002, 0.05)

def heavy_thud(dur=0.38, f0=95):
    t = np.linspace(0, dur, ns(dur), endpoint=False)
    f = f0 * np.exp(-t * 10.0) + 36
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9.0)
    n = lp(colored(ns(dur), R(), -1.0), 450) * np.exp(-t * 14.0) * 0.45
    return fades((sig + n) * 0.85, 0.002, 0.06)

def neck_crack():
    dur = 0.16
    t = np.linspace(0, dur, ns(dur), endpoint=False)
    n1 = bp(colored(ns(dur), R(), 0.0), 900, 3800) * np.exp(-t * 55.0)
    n2 = bp(colored(ns(dur), R(), 0.0), 1400, 4800) * np.exp(-np.maximum(0, t - 0.035) * 60.0)
    n2[t < 0.035] = 0
    return fades((n1 + 0.9 * n2) * 1.2, 0.001, 0.03)

def scrape(dur=0.9):
    n = bp(colored(ns(dur), R(), -1.0), 350, 1900)
    t = np.linspace(0, dur, ns(dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 0.7
    return fades(n * env * 0.32, 0.02, 0.08)

def coin_chime(freq=1320):
    dur = 0.45
    t = np.linspace(0, dur, ns(dur), endpoint=False)
    sig = (np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 2.0 * t)) * np.exp(-t * 8.5)
    return fades(sig * 0.45, 0.002, 0.08)

# Place SFX cues
sfx("collar", clank(0.28, 860), 4.16, 0.0, 0.9); cue(4.16, "Collar snap clank")
sfx("thud", heavy_thud(0.42, 110), 9.33, 0.1, 0.95); cue(9.33, "Hook weight drop")
sfx("whoosh", fades(bp(colored(ns(0.35), R(), 0.5), 320, 1200) * 0.45, 0.08, 0.12), 13.42, 0.0, 0.6); cue(13.50, "White flash transition")
sfx("thud", heavy_thud(0.45, 90), 15.50, 0.15, 1.15); cue(15.50, "Wakeup weight slam floor")
sfx("collar", clank(0.22, 740), 15.52, 0.15, 0.7)

# Truck-tire footsteps
for k in range(6):
    sfx("steps", heavy_thud(0.26, 78), 25.4 + k * 1.15, -0.2 + 0.4 * (k % 2), 0.55)
# Neck KREK!
sfx("crack", neck_crack(), 33.24, -0.1, 1.2); cue(33.24, "Neck KREK!")

# Anchor scraping asphalt
for k in range(5):
    sfx("scrape", scrape(0.95), 36.2 + k * 1.75, -0.15, 0.65)
cue(36.2, "Ship anchor scraping asphalt")

# Scissors & saw bounce
sfx("tools", clank(0.2, 1240), 48.55, -0.1, 0.8); cue(48.55, "Scissors fail clank")
sfx("tools", clank(0.24, 1020), 49.95, -0.1, 0.85); cue(49.95, "Saw fail clank")

# Debt payment coins
for k, fq in enumerate([1175, 1397, 1568]):
    sfx("coins", coin_chime(fq), 51.1 + k * 0.42, 0.1 * (k - 1), 0.8)
cue(51.1, "Debt payment coin chimes")

# =====================================================================================================================
# MIXING, DUCKING (-3 dB) & LIMITER (-1.2 dBTP)
# =====================================================================================================================
def load_voice():
    v, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav"))
    if v.ndim > 1:
        v = v.mean(0)
    if sr != SR:
        v = signal.resample_poly(v, SR, sr)
    out = np.zeros((2, N))
    m = min(len(v), N)
    out[0, :m] = out[1, :m] = v[:m]
    return out

def limiter(x, ceil_db=-1.2):
    ceil = 10 ** (ceil_db / 20)
    pk = np.maximum(np.abs(x[0]), np.abs(x[1]))
    from scipy.ndimage import maximum_filter1d
    pk = maximum_filter1d(pk, size=2 * ns(0.005) + 1, mode="nearest")
    g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    a = np.exp(-1.0 / ns(0.04))
    gs = np.empty_like(g)
    cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else g[i] + (cur - g[i]) * a
        gs[i] = cur
    return x * gs

words = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8"))["words"]
def duck_curve(depth=-3.0, pre=0.08, post=0.15):
    g = np.zeros(N)
    for w in words:
        a, b = ns(max(0, w["s"] - pre)), ns(min(DUR, w["e"] + post))
        g[a:b] = 1
    k = ns(0.12)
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

sfxbus = sum(S.values())
sfxbus = hp(sfxbus, 28, 2)
sfxbus *= dbg((Lv - 14.0) - integrated(sfxbus))

mix = voice + music + sfxbus
mix = limiter(mix, -1.2)
fi, fo = ns(0.02), ns(0.6)
mix[:, :fi] *= np.linspace(0, 1, fi)
mix[:, -fo:] *= np.linspace(1, 0, fo)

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
    "seconds": round(N / SR, 3),
}
with open(os.path.join(OUT, "cues.md"), "w", encoding="utf-8") as f:
    f.write("# Andaikan Beban Utang - Sound Cues\n\n")
    for t_, w in sorted(cues):
        f.write(f"- {t_:6.2f} s  {w}\n")
    f.write("\n## Loudness\n\n" + json.dumps(rep, indent=1) + "\n")
print(json.dumps(rep))
