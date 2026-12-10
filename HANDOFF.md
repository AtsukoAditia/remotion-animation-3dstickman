# HANDOFF.md — Lanjut Produksi di PC Kantor (Windows)

Dokumen ini dibuat agar **Antigravity** di PC kantor (Windows) langsung memahami konteks percakapan, preferensi user, status proyek saat ini, dan langkah penyesuaian lingkungan Windows tanpa perlu mengulang penjelasan dari awal.

---

## 1. Konteks & Preferensi User

- **Bahasa komunikasi:** Selalu gunakan **Bahasa Indonesia** saat berkomunikasi dengan user.
- **Aturan utama produksi (lihat `SKILL.md`):**
  - **Format default:** `9:16` vertikal (`1080x1920` preview, `1440x2560` ekspor final 2K dengan `scale = 4/3` @ 30 fps). Gunakan `16:9` hanya jika user meminta.
  - **Durasi:** Maksimal 10 menit (18.000 frame @ 30 fps). Durasi film = durasi VO + ekor `~0.05 s` (VO tidak dipotong/diregangkan).
  - **Teks di layar:** Tanpa teks/caption/label kecuali user meminta (pada `andaikan-belenggu` dan `wewe-gombel`, subtitle ditambahkan sesuai kebutuhan masing-masing proyek).
  - **Audio Mix:** Gain VO tidak diubah. Musik `+3 dB` (≈ 8 LU di bawah VO sebelum ducking `-3 dB` saat bicara), SFX `-6 dB` (≈ 14 LU di bawah VO), limiter `-1.2 dBTP`.
  - **Alur kerja:** Setelah naskah disetujui, langsung kerjakan hingga selesai dan laporkan hasilnya. Simpan progres & catat di `NOTES.md` di masing-masing folder proyek.

---

## 2. Status Proyek Saat Ini

1. **`andaikan-belenggu/` ("Andaikan Belenggu 402 Kg")**
   - Status: Arsitektur 3D, karakter, belenggu menyatu, audio mix (`public/mix.wav`), dan inspeksi still 2 ronde (`out/r1/`, `out/r2/`) sudah selesai dan lolos `npx tsc --noEmit`.
   - **Yang belum dijalankan:** Render video penuh (`scripts/render.mjs`) dan QA video (`scripts/qa.py`) — menunggu konfirmasi user setelah cek preview/still.
   - Detail lengkap ada di `andaikan-belenggu/NOTES.md`.

2. **`wewe-gombel/` ("Pulang Sebelum Magrib — Wewe Gombel")**
   - Status: Sudah selesai dan sudah di-render (`out/Wewe_Gombel_2K.mp4` dan `out/preview.mp4` di mesin macOS sebelumnya; folder `out/` di-gitignore sehingga perlu render ulang di Windows jika dibutuhkan).
   - Detail lengkap ada di `wewe-gombel/NOTES.md`.

---

## 3. Penyesuaian Saat Lanjut di PC Kantor (Windows)

Saat pertama kali membuka repo ini di Windows, lakukan/periksa hal berikut:

1. **Install dependensi Node.js** di folder proyek yang akan dikerjakan (`node_modules/` tidak ada di Git):
   ```powershell
   cd andaikan-belenggu
   npm install
   ```
2. **Cek `ffmpeg` & `ffprobe` di Windows:**
   - Pada macOS sebelumnya, skrip `scripts/stills.mjs`, `scripts/render.mjs`, dan `scripts/qa.py` disesuaikan untuk mendeteksi biner `@remotion/compositor-darwin-arm64`.
   - Di Windows, `@remotion/compositor-win32-x64-msvc` akan terpasang, atau pastikan `ffmpeg.exe` / `ffprobe.exe` tersedia di `PATH` sistem. Jika skrip masih mengarah ke path macOS, sesuaikan deteksi path compositor-nya ke `win32-x64-msvc` atau `PATH` Windows.
3. **Python & Audio Synthesis:**
   - Pastikan Python 3 terpasang dengan `numpy` dan `scipy` (`pip install numpy scipy`).
   - Jika ingin menjalankan ulang sintesis audio: `python audio/film_audio.py`.
4. **Verifikasi sebelum render:**
   ```powershell
   npx tsc --noEmit
   node scripts/stills.mjs out/uji/v_ 380,1430 0.5
   ```
   Jika hasil still polos (hanya warna langit), cek `references/jebakan.md` bagian composer/ANGLE.
