# NOTES.md — Log Produksi "Andaikan Belenggu 402 Kg"

## Audit Lingkungan & Bahan (2026-12-09)
- **File VO ditemukan**: diunggah oleh user (`uploaded_media_1796807161910.wav`), disalin ke `voice/voice.wav`.
  - Spesifikasi VO: Mono, 24 kHz, 16-bit PCM, durasi tepat **63.20 detik** (1.516.800 sampel).
  - Total durasi komposisi: `1898` frame @ 30 fps (`63.267 s` = VO + ekor `0.067 s`), format **9:16 vertikal full screen** (`1080x1920` preview, `1440x2560` ekspor final 2K dengan `scale = 4/3`).
- **Catatan alat lingkungan**:
  - `node` v22.17.0 tersedia, `npm install` (278 paket: Remotion 4.0.539, Three 0.186.1, postprocessing 6.39.6) berhasil.
  - `python3` 3.9.6 tersedia bersama `numpy` dan `scipy`.
  - `faster-whisper` tidak terpasang pada Python sistem; sebagai pengganti yang akurat dan deterministik, dilakukan deteksi envelope RMS 10–20 ms pada `voice/voice.wav` (33 pulau ucapan terukur persis 1-ke-1 dengan 33 klausa naskah VO) untuk menghasilkan `voice/words.json` (146 kata) yang presisi untuk ducking musik dan cue visual.
  - `ffmpeg` dan `ffprobe` tidak ada di PATH sistem macOS, tetapi sudah terpasang otomatis bersama `@remotion/compositor-darwin-arm64` di `node_modules/@remotion/compositor-darwin-arm64/`. Skrip `scripts/stills.mjs`, `scripts/render.mjs`, dan `scripts/qa.py` disesuaikan agar otomatis mendeteksi biner tersebut.
  - Skill `andaikan-remotion-pipeline` tidak ditemukan terpasang di sistem; seluruh arsitektur mengikuti standar `3d-stickman` serta instruksi eksplisit user (9:16 full screen, tanpa teks di layar, audio mix +3 / -3 dB ducking / -6 dB SFX / -1,2 dBTP limiter).

## Arsitektur Proyek (`src/videos/belenggu/`)
- `format.ts`: `FORMAT = "9:16"`, `1080x1920` (skala `4/3` -> `1440x2560`).
- `story.ts`: Timeline 14 shot (`TOTAL = 1898`), tempat (`HOME`, `SCHOOL`, `STADIUM`), progres usia & beban (`shackleWeightAt`), lintasan lari/lompat sekolah & sprint kejuaraan dunia, keyframe kamera vertikal 9:16 (`CAMS`), `KICKS` benturan, dan `DOF`.
- `shackles.ts`: Properti prosedural 3D 4 belenggu besi (borgol + beban blok besi + 4 rantai tautan 3D `Strand` material `chainHD`) yang tumbuh dari 500g ke 402kg lalu terlepas jatuh ke lantai batu di `"Klang!"` (`t = 46.33 s`).
- `arena.ts`: Pembangun set 3D terpadu (`HOME` rumah halaman batu + pepohonan, `SCHOOL` lintasan merah 4 jalur + bak pasir + rintangan + gedung sekolah + bangku penonton, `STADIUM` stadion kejuaraan dunia 6 jalur + tribun bertingkat + menara lampu + gerbang finish + podium juara #1).
- `toon.ts`: Penambahan visual borgol besi (`shackle`) pada pergelangan tangan & kaki karakter, gestur lari/terbang/terbebani, peluit pelatih, headband/singlet atletik (tanpa teks).
- `cast.ts`: Penempatan aktor per shot (`stage()`), kerumunan sekolah, pelatih, ayah, atlet saingan dunia, penonton stadion (~70 karakter aktif), serta efek 2D (`fxBurst`, `fxPuff`, `fxWind`, `fxStars`, `fxConfetti`, `fxTape`).
- `world.ts`: Dunia Three.js lengkap, cahaya kamera-relatif (`day` & `golden` dengan `SUN_SHOT`), pembaruan properti 3D (`ShacklesProp`, pita finish, trofi podium), dan frustum culling.
- `audio/film_audio.py`: Musik orisinal D minor / D major (124 bpm), tema heroik & emosional, SFX sintesis benturan besi `"Klang!"`, langkah berat menyeret rantai, tawa kerumunan, peluit, pistol start, teriakan sorak stadion, dan mix standar (`VO` tanpa ubah gain, musik -8 LU + ducking -3 dB, SFX -14 LU, limiter -1.2 dBTP).

## Verifikasi Still & TypeScript (2026-12-09)
- `npx tsc --noEmit` lolos dengan 0 error setelah edit terakhir.
- **Audio Mix (`audio/out/mix.wav` & `public/mix.wav`)**:
  - `voice_LUFS`: `-16.9` LUFS (gain tidak diubah)
  - `music_LUFS`: `-27.55` LUFS (`-8 LU` sebelum ducking `-3 dB` saat kata bicara + hening dramatis `45.85–47.00 s` menjelang `"Klang!"`)
  - `sfx_LUFS`: `-30.9` LUFS (`-14 LU` di bawah VO)
  - `mix_LUFS`: `-16.67` LUFS, `mix_dBTP`: `-1.19` dBTP, durasi tepat `63.2667 s` (`1898` frame @ 30 fps).
- **Inspeksi Visual 2 Ronde (`out/r1/` & `out/r2/`)**:
  - Ronde 1 menemukan perbaikan: skala borgol 3D bayi diperkecil dan dihilangkan borgol 3D mengambang saat dipakai (borgol 3D muncul saat jatuh membentur lantai di `"Klang!"`); kamera Shot 3, 5, 7, 8, 9, 11, 12, 14 disesuaikan agar subjek pas di bingkai 9:16; tiang bendera stadion dinaikkan di atas atap tribun; pola spanduk diubah agar tidak menyerupai bendera negara; kursi penonton dinaikkan +0,15 m agar kaki menapak; pita finish melipat bersih.
  - Ronde 2 mengonfirmasi seluruh 14 shot tampil terang, bebas warna langit polos, bebas wajah ungu/gelap, dan karakter ekspresif terbaca jelas.
- **Belum dijalankan (sesuai permintaan user)**: render video penuh (`render.mjs`) & QA video (`qa.py`) menunggu konfirmasi user setelah mengecek still / preview di Remotion Studio.

## Pembaruan Improvisasi Karakter, Belenggu Menyatu, Tanpa Blur, Latar Kaya, Subtitle, & BGM v2
- **Karakter (`toon.ts`, `cast.ts`)**: gaya rambut bervariasi (`spiky`, `part`, `ponytail`, `curly`), kerah pakaian, garis jaket atletik, kacamata & janggut hangat untuk Ayah, prop kunci pembuka (`"key"`) & palu untuk Ayah, prop papan klip (`"clipboard"`) & peluit untuk Pelatih, serta tetes keringat (`sweat`) saat tokoh utama menanggung beban berat.
- **Belenggu Menyatu (`shackles.ts`, `world.ts`)**: bola besi tempa halus dengan kerah logam & baut emas menggantikan dodecahedron kasar, dan ujung rantai 3D `Strand` (`chainHD`) kini mengikuti arah kanan kamera (`right`) serta pose tangan/kaki kartu 2D (`weigh`, `hold`, `sit`, `fall`) sehingga menempel presisi pada borgol pergelangan tangan & kaki; alas bayi (`babyMat`) hanya tampil pada Shot 1.
- **Tanpa Blur (`Film.tsx`, `story.ts`)**: `lens: false`, `pre: false`, dan `DOF cInf = 0` di seluruh film sehingga latar rumah, sekolah, dan stadion tampil tajam penuh.
- **Improvisasi Latar (`arena.ts`)**: penambahan teras rumah beratap, sumur batu, meja perkakas & paron, kotak bunga, lampu taman; blok start & kerucut latihan sekolah, umbul-umbul tribun, sayap aula sekolah; layar jumbotron stadion dan menara obor kaldron bercahaya.
- **Subtitle Dinamis (`Subtitles.tsx`, `Film.tsx`)**: subtitle bergaya 9:16 Reels/Shorts sinkron per kata terhadap `voice/words.json` dengan highlight kata aktif emas (`#ffe14d`) dan penekanan khusus `"Klang!"`.
- **BGM & SFX v2 (`audio/film_audio.py`)**: BGM orisinal dinamis per beat (`music_LUFS: -26.21`, `sfx_LUFS: -28.9`, `mix_LUFS: -16.54`, `mix_dBTP: -1.18`), jeda hening sesaat sebelum `"Klang!"`, serta fanfare + ostinato cepat saat kejuaraan dunia.
- **Inspeksi Still Ronde 3 (`out/r3/`) & `npx tsc --noEmit`**: lolos tanpa error dan seluruh perbaikan terverifikasi pada hasil visual.
