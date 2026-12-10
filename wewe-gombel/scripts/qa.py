# QA per frame untuk video jadi: frame hitam / putih, frame beku (>= 12 frame identik), "pop" (lompatan 1 frame di
# tengah shot), loudness audio, dan lembar kontak per shot (kompatibel dengan ffmpeg minimal Remotion + Pillow).
# Pakai: python3 scripts/qa.py out/final.mp4 out/qa [shots.json]
import glob, io, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio"))
import dsp

def _bin(name):
    found = shutil.which(name)
    if found:
        return found
    cands = glob.glob(os.path.join("node_modules", "@remotion", "compositor-*", name))
    return cands[0] if cands else name

FFMPEG = _bin("ffmpeg")
FFPROBE = _bin("ffprobe")
FF_ENV = os.environ.copy()
if os.path.sep in FFMPEG:
    FF_ENV["DYLD_LIBRARY_PATH"] = os.path.dirname(FFMPEG) + ":" + FF_ENV.get("DYLD_LIBRARY_PATH", "")

video, outdir = sys.argv[1], sys.argv[2]
cfg = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
os.makedirs(outdir, exist_ok=True)
probe = subprocess.run([FFPROBE, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", video], capture_output=True, text=True, env=FF_ENV).stdout.strip().split(",")
vw, vh = int(probe[0]), int(probe[1])
W, H = (160, 90) if vw >= vh else (90, 160)

# Decode every frame at low-res via image2pipe mjpeg (supported by Remotion's bundled ffmpeg)
raw = subprocess.run([FFMPEG, "-v", "error", "-i", video, "-vf", f"scale={W}:{H}", "-f", "image2pipe", "-vcodec", "mjpeg", "-q:v", "4", "-"], capture_output=True, check=True, env=FF_ENV).stdout
frames = []
pos = 0
while True:
    a = raw.find(b"\xff\xd8", pos)
    if a < 0:
        break
    b = raw.find(b"\xff\xd9", a + 2)
    if b < 0:
        break
    im = Image.open(io.BytesIO(raw[a : b + 2])).convert("L")
    frames.append(np.asarray(im, dtype=np.float32) / 255.0)
    pos = b + 2
fr = np.stack(frames, axis=0)
n = len(fr)
mean = fr.mean((1, 2))
diff = np.r_[0, np.abs(np.diff(fr, axis=0)).mean((1, 2))]

cuts = set(cfg.get("cuts", [])) | {f for f in range(n) if diff[f] > 0.22}
xf = {int(k): v for k, v in cfg.get("xfade", {}).items()}
flash = set()
for a in cfg.get("flash", []): flash |= set(range(a, a + 5))
near_cut = lambda f: any(abs(f - c) <= 2 for c in cuts) or any(c - x // 2 - 1 <= f <= c + x // 2 + 1 for c, x in xf.items())
issues = []
for f in range(n):
    if mean[f] < 0.04: issues.append((f, "hitam", round(float(mean[f]), 3)))
    if mean[f] > 0.95 and f not in flash: issues.append((f, "putih", round(float(mean[f]), 3)))
    if f > 0 and 0.09 < diff[f] <= 0.22 and not near_cut(f) and f not in flash: issues.append((f, "pop", round(float(diff[f]), 3)))
run = 0
for f in range(1, n):
    run = run + 1 if diff[f] < 0.0008 else 0
    if run == 12: issues.append((f - 11, "beku>=12", None))

# Audio loudness check via wav pipe + ITU-R BS.1770
wav_bytes = subprocess.run([FFMPEG, "-v", "error", "-i", video, "-vn", "-ac", "2", "-ar", "48000", "-f", "wav", "-acodec", "pcm_s16le", "-"], capture_output=True, env=FF_ENV).stdout
summ = "tanpa audio"
if len(wav_bytes) > 44:
    import wave
    with wave.open(io.BytesIO(wav_bytes), "rb") as wf:
        pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        pcm = pcm.reshape(-1, wf.getnchannels()).T
    lufs = round(float(dsp.integrated(pcm)), 2)
    tp = round(float(dsp.true_peak(pcm)), 2)
    summ = f"Integrated: {lufs} LUFS, True Peak: {tp} dBTP"

json.dump({"frames": n, "issues": issues, "loudness": summ}, open(os.path.join(outdir, "qa.json"), "w"), indent=1)

# Contact sheet per shot: decode once at thumbnail size (no select filter needed in minimal ffmpeg)
starts = sorted(set(cfg.get("shots", [])) or {0} | {c for c in cuts if diff[c] > 0.22}) + [n]
starts = [s for i, s in enumerate(starts) if i == 0 or s - starts[i - 1] > 15]
tw = 480 if vw >= vh else 270
th = int(round(tw * vh / vw))
cols, rows = (3, 2) if vw >= vh else (6, 1)
pad = 4
thumb_raw = subprocess.run([FFMPEG, "-v", "error", "-i", video, "-vf", f"scale={tw}:{th}", "-f", "image2pipe", "-vcodec", "mjpeg", "-q:v", "4", "-"], capture_output=True, check=True, env=FF_ENV).stdout
thumb_chunks = []
pos = 0
while True:
    aa = thumb_raw.find(b"\xff\xd8", pos)
    if aa < 0: break
    bb = thumb_raw.find(b"\xff\xd9", aa + 2)
    if bb < 0: break
    thumb_chunks.append(thumb_raw[aa : bb + 2])
    pos = bb + 2
for i in range(len(starts) - 1):
    a, b = starts[i], starts[i + 1]
    picks = [min(len(thumb_chunks) - 1, int(a + (b - a) * k / 6 + 2)) for k in range(6)]
    tiles = [Image.open(io.BytesIO(thumb_chunks[p])).convert("RGB") for p in picks]
    if tiles:
        sheet = Image.new("RGB", (cols * tw + (cols - 1) * pad, rows * th + (rows - 1) * pad), (0, 0, 0))
        for k, im in enumerate(tiles):
            sheet.paste(im, ((k % cols) * (tw + pad), (k // cols) * (th + pad)))
        sheet.save(os.path.join(outdir, f"shot{i + 1:03d}.jpg"), quality=90)

print(f"{n} frame, {len(issues)} masalah")
for x in issues[:40]: print(x)
print(summ)
