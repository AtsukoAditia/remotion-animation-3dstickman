# NOTES.md — Andaikan Beban Utang Jadi Kalung Anjing

- **Proyek**: `andaikan-utang` (9:16 vertikal, 30 fps, `1963` frame / `65.43` detik).
- **Audio VO**: `voice/voice.wav` (24 kHz mono, `65.380` s). `voice/words.json` dibuat dari deteksi pulau energi suara (`20 ms` window, `10 ms` hop) yang disejajarkan dengan transkrip resmi.
- **Arsitektur Set**:
  - `street.ts`: Set kamar tidur pagi (`bedroom`) + set jalan raya & trotoar pertokoan (`street`) dengan pencahayaan hangat.
  - `neckweights.ts`: Properti 3D prosedural: kalung anjing besi + rantai `Strand` (`chainHD`) yang ditambatkan langsung ke posisi leher kartu 2D, liontin kecil, bandul besi kecil/sedang, bandul segede ban truk, jangkar kapal raksasa, gunting, gergaji, serta uang/koin pelunasan.
  - `toon.ts` & `cast.ts`: Karakter stickman 2D ekspresif (tokoh utama, warga liontin kecil, warga leher melar 10 cm, komuter bandul ban truk, cowok ganteng berair mata dengan senyum cool, warga nempel lantai).
- **Pencegahan Jebakan**:
  - `DYLD_LIBRARY_PATH` diarahkan ke `node_modules/@remotion/compositor-darwin-arm64` di `scripts/stills.mjs`, `scripts/render.mjs`, dan `scripts/qa.py`.
  - `public/mix.wav` disalin dari `audio/out/mix.wav` agar preview Remotion Studio bersuara penuh, sedangkan `render.mjs` merender video bisu lalu melakukan mux audio dengan `ffmpeg`.
