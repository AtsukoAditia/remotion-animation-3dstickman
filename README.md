# 3D Stickman Video

Mesin produksi film cerita kartun **3D Stickman** berbasis **Three.js + Remotion** dengan sintesis musik & SFX prosedural (Python), dari *voice-over* (VO) dan naskah.

## Struktur Repositori

- `SKILL.md` — Panduan utama, aturan produksi, dan alur kerja pembuatan film baru.
- `references/` — Dokumentasi teknis (`audio.md`, `jebakan.md`, `kamera-cerita.md`, `mesin.md`, `tampilan.md`).
- `templates/` — Template proyek Remotion (`templates/project/`), mesin film (`templates/film/`), dan modul audio (`templates/audio/`).
- `scripts/` — Skrip utilitas (`stills.mjs`, `render.mjs`, `qa.py`, `stt.py`).
- `andaikan-belenggu/` — Proyek film *"Andaikan Belenggu 402 Kg"* (9:16, 1898 frame @ 30 fps).
- `wewe-gombel/` — Proyek film *"Pulang Sebelum Magrib — Wewe Gombel"* (9:16, 1715 frame @ 30 fps).
- `HANDOFF.md` — Catatan konteks & panduan lanjut produksi di PC kantor (Windows) untuk Antigravity.

## Prasyarat Lingkungan

- **Node.js** `>= 22`
- **Python 3** dengan `numpy`, `scipy` (dan opsional `faster-whisper` untuk STT)
- **ffmpeg** & **ffprobe** (atau otomatis dari `@remotion/compositor-*` setelah `npm install`)
- **GPU WebGL** (Remotion render menggunakan ANGLE)

## Menjalankan Proyek

Karena `node_modules/` dan `out/` tidak ikut di-push ke Git, jalankan `npm install` terlebih dahulu di dalam folder proyek yang ingin dikerjakan:

```bash
cd andaikan-belenggu   # atau cd wewe-gombel
npm install
```

### Perintah Umum

- **Cek TypeScript:** `npx tsc --noEmit`
- **Render still uji:** `node scripts/stills.mjs out/uji/v_ 380,1430 0.5`
- **Preview di Remotion Studio:** `npx remotion studio`
- **Render video final:** `node scripts/render.mjs`
- **QA video:** `python scripts/qa.py`
