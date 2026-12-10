# Catatan Produksi — Pulang Sebelum Magrib (Wewe Gombel)

## Ringkasan Proyek & Output
- **Judul**: Pulang Sebelum Magrib — Wewe Gombel
- **Format**: 9:16 vertikal full screen (`1080x1920` preview, `1440x2560` ekspor 2K via `scale: 4/3`, `30 fps`, `1715` frame = `57.17 s`)
- **Output Final**: `out/Wewe_Gombel_2K.mp4` (`39M`, H.264 `1440x2560` @ `30/1` fps + AAC stereo)
- **Preview Cepat**: `out/preview.mp4` (`18M`, `1080x1920` @ `30` fps)
- **Sumber Audio VO**: `voice/voice.wav` (mono 24 kHz, `1.369.920` frame = `57.08 s`, tidak dipotong atau diregangkan)

---

## Arsitektur Kode (`src/videos/wewe/`)
Penerapan penuh 100% lokal dengan mesin `3d-stickman` (Three.js + Remotion + sintesis audio Python), dipecah menjadi modul terfokus:
- `format.ts`, `lights.ts`, `grade.ts`, `shade.ts`: Konfigurasi kanvas 9:16, 4 preset pencahayaan (`day`, `twilight`, `night`, `porch`), color grading per waktu magrib/malam/teras, dan helper material toon.
- `story.ts`: Definisi garis waktu 9 shot (pemetaan 8 beat cerita, termasuk pemecahan Beat 7 di `LIGHT_ON_T = 47.17 s` / frame `1415` untuk perpindahan lampu teras instan), penanda event (`FLASH_AT = 132`, `CHILL_T = 17.40`, `LAUGH_T = 40.90`, `LIGHT_ON_T = 47.17`, `DEADPAN_T = 55.50`), kamera, ekspresi, dan pose.
- `village.ts` & `world.ts`: Diorama 3D kampung Indonesia dengan 3 zona (`HOME`, `ALLEY` + Pos Ronda & kentongan, `FIELD` + semak) tanpa aset eksternal tambahan.
- `props3d.ts`: Properti 3D dinamis (`ClotheslineProp` tali jemuran + daster batik berkibar & bayangan panjang, `TwigProp` ranting kering patah di `22.36 s`, `StuckSandalProp` sandal nyangkut batu di `31.48 s`, `BushSoccerBall` bola semak).
- `toon.ts` & `cast.ts`: Karakter stickman berkepala kacang `Bima` & `Ibu` (sanggul + tusuk konde + daster bermotif + sapu lidi + sandal jepit hijau) beserta gestur & ekspresi (`peek`, `shiver`, `scratch`, `shock`, `stern`, `grin`, dll.).
- `Subtitles.tsx`: Subtitle dinamis per chunk 2–3 kata di zona bawah aman 9:16 yang tersinkron ke `voice/words.json`.
- `Film.tsx` & `src/Root.tsx`: Komposisi Remotion utama (`Film`) berikut track `<Audio>` dari `public/mix.wav`.

---

## Sinkronisasi Suara, BGM & SFX (`audio/film_audio.py`)
- **Word Alignment**: `voice/voice.wav` dianalisis secara akustik menghasilkan 55 pulau RMS bicara sepanjang `57.08 s` yang dipetakan kata per kata ke `voice/words.json`.
- **Komposisi Musik & SFX**: Disintesis prosedural di `audio/film_audio.py` -> `audio/out/mix.wav` -> `public/mix.wav` dengan `audio/out/cues.md`:
  - `0.15 s`: vibes & pizzicato pentatonik kampung -> boing nyengir kuda
  - `11.25 s`: pad magrib ungu -> hening dramatis sebelum `KREK!` (`22.36 s`) -> stinger horor-komedi
  - `27.85 s`: kejar-kejaran cepat -> jatuh tuba -> low rumble sosok lampu jalan
  - `47.17 s`: triangle reveal -> pizzicato jenaka ibu -> hening deadpan sebelum "sapu lidi?" -> boom sapu lidi
- **Pengukuran Loudness Mix**:
  - `voice_LUFS`: `-15.91`
  - `music_LUFS`: `-26.33`
  - `sfx_LUFS`: `-29.91`
  - `mix_LUFS`: `-15.89`
  - `mix_dBTP`: `-1.28`
  - `seconds`: `57.1667`

---

## Peta 9 Shot (`out/shots.json`)
`shots`: `[0, 144, 336, 630, 834, 984, 1326, 1415, 1539]`
`cuts`: `[144, 336, 450, 630, 752, 834, 932, 984, 1326, 1415, 1450, 1539]`
`xfade`: `{"336": 10, "834": 8, "984": 8, "1326": 6}` | `flash`: `[132]`

1. **Shot 1** (`f: 0..144`, `0.00–4.80 s`, `day`, `warn`): Peringatan Ibu di teras rumah sebelum magrib (`FLASH_AT = 132`).
2. **Shot 2** (`f: 144..336`, `4.80–11.20 s`, `day`, `smug`): Bima nyengir kuda & mengibaskan tangan di depan Pos Ronda.
3. **Shot 3** (`f: 336..630`, `11.20–21.00 s`, `twilight`, `twilight_search`, `xfade: 10`): Teman bubar, langit berubah ungu gelap, Bima mencari bola di semak & menggigil (`CHILL_T = 17.40 s`).
4. **Shot 4** (`f: 630..834`, `21.00–27.80 s`, `night`, `twig_krek`): Ranting patah `KREK!` (`22.36 s`), Bima menoleh pelan (`25.20 s`), mata melotot lebar (`26.55 s`).
5. **Shot 5** (`f: 834..984`, `27.80–32.80 s`, `night`, `sprint_snag`, `xfade: 8`): Lari terbirit-birit (`27.95 s`) lalu sandal jepit hijau nyangkut di batu jalan (`31.48 s`).
6. **Shot 6** (`f: 984..1326`, `32.80–44.20 s`, `night`, `silhouette`, `xfade: 8`): *Over-the-shoulder* Bima menatap siluet tinggi besar depan lampu jalan dengan tawa serak (`LAUGH_T = 40.90 s`).
7. **Shot 7** (`f: 1326..1415`, `44.20–47.17 s`, `night`, `surrender`, `xfade: 6`): Bima duduk pasrah menutup mata rapat siap diculik.
8. **Shot 8** (`f: 1415..1539`, `47.17–51.30 s`, `porch`, `reveal_mom`): Lampu teras menyala hangat (`LIGHT_ON_T = 47.17 s`), Bima mengintip lalu kamera menampilkan Ibu berdiri santai menjemur daster sambil memegang sapu lidi.
9. **Shot 9** (`f: 1539..1715`, `51.30–57.17 s`, `porch`, `punchline`): Celetukan Bima soal pulang jam delapan & Ibu mengangkat sapu lidi datar (`DEADPAN_T = 55.50 s`).

---

## Temuan Teknis & Perbaikan Lingkungan Render
1. **Browser Executable di macOS Sandbox**: `chrome-headless-shell` bawaan Remotion mengalami galat `Could not open platform files for entry` / timeout saat memuat komposisi; diperbaiki di `remotion.config.ts`, `scripts/stills.mjs`, dan `scripts/render.mjs` dengan mengarahkan `browserExecutable` ke `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` saat tersedia.
2. **Eliminasi Robekan Buffer Frame (Concurrency + PNG)**: Pada render `out/preview.mp4` dengan `concurrency: 2` + JPEG, muncul artefak belahan frame di sekitar frame 178. Diubah pada `scripts/render.mjs` menjadi `concurrency: 1` dan `imageFormat: "png"`, sehingga render 2K akhir bersih total.
3. **Adaptasi QA (`scripts/qa.py`) untuk `ffmpeg` Minimal Bawaan Remotion**: `ffmpeg` yang terbundel di `@remotion/compositor-darwin-arm64` tidak menyertakan filter `select`, `tile`, `ebur128`, maupun muxer `rawvideo`; `scripts/qa.py` disesuaikan memakai `-f image2pipe -vcodec mjpeg` + `Pillow` untuk contact sheet dan `-f wav -acodec pcm_s16le` + `audio/dsp.py` untuk pengukuran loudness.
4. **Kompatibilitas Pemutaran Audio Apple/macOS (`libfdk_aac` + `+faststart`)**: Muxing audio diperbarui di `scripts/render.mjs` memakai `libfdk_aac` (`320 kbps`, `48 kHz`, stereo, `extradata_size: 2`) dengan `-movflags +faststart` agar berstatus `optimized` untuk QuickTime/Finder Quick Look, file bisu `*_video.mp4` dipindahkan ke `out/_chunks/`, dan `public/mix.wav` dikonversi ke 16-bit PCM untuk Remotion Studio.

---

## Verifikasi & QA Final
- **TypeScript**: `npx tsc --noEmit` -> 0 galat.
- **Inspeksi Visual**: 4 putaran still (`out/r1/`–`out/r4/`) + 9 contact sheet 6-panel final (`out/qa_final/shot001.jpg`–`shot009.jpg`) + pengecekan audio+video langsung pada `out/Wewe_Gombel_2K.mp4` & `out/preview.mp4`.
- **QA Otomatis (`out/qa_final/qa.json`)**:
  - `frames`: `1715`
  - `issues`: `[]` (`0 masalah`)
  - `loudness`: `"Integrated: -15.91 LUFS, True Peak: -1.27 dBTP"`
- **Stream (`ffprobe out/Wewe_Gombel_2K.mp4`)**:
  - Video: `h264`, `1440x2560`, `30/1` fps, durasi `57.166667 s`
  - Audio: `aac` (`extradata_size: 2`), `48000 Hz`, stereo, `320037 bps`, durasi `57.167000 s` (`optimized`)
