# SCRIPT.md — "Pulang Sebelum Magrib — Wewe Gombel"

- **Format**: 9:16 vertikal full screen (`1080x1920` preview, `1440x2560` ekspor final 2K, 30 fps)
- **Mesin Produksi**: `3d-stickman` lokal (Three.js diorama 3D + kartu stickman 2D berkepala kacang + Remotion + sintesis BGM/SFX Python)
- **Sumber Audio VO**: `voice/voice.wav` (mono 24 kHz, durasi terukur **57,08 detik**, 1.369.920 sampel)
- **Durasi Film**: **57,17 detik** (`1715` frame @ 30 fps = VO `57,08 s` + ekor `0,087 s`)
- **Subtitle**: Dinamis per chunk 2–4 kata di zona bawah aman 9:16 (sinkron `voice/words.json`)

## Catatan Riset & Konsistensi Cerita Rakyat/Budaya
| Unsur | Detail Nyata | Penerapan Visual |
|---|---|---|
| Mitos Wewe Gombel (Jawa) | Makhluk halus perempuan berambut panjang yang menurut cerita rakyat Jawa menculik anak-anak yang masih bermain di luar saat magrib (*sandekala*) | Dibuat sebagai bayangan *plot twist* di lampu jalan (ternyata jemuran daster panjang + ibu memegang sapu lidi), bukan adegan kekerasan |
| Latar Kampung | Teras rumah genteng + pagar kayu + tanaman pot, pos ronda kayu dengan kentongan, lapangan rumput bersemak, gang batu dengan lampu jalan kuning | Dibangun sebagai 3 zona terpadu di `village.ts` (Rumah/Teras, Gang/Pos Ronda, Lapangan/Semak) |
| Tokoh Utama | **Bima** (kaos biru cerah, celana pendek cokelat, rambut jabrik pendek, sandal jepit hijau, membawa bola) & **Ibu** (sanggul hitam, daster batik merah-krem, memegang sapu lidi) | Kustomisasi `Outfit` & `Prop` baru (`soccer`, `sapulidi`, `sandal` hijau, `daster` batik, `sanggul`) di `toon.ts` |

---

## Peta Beat & Sinkronisasi Frame (8 Shot · 57,17 Detik · 1715 Frame)

### Shot 01 — Peringatan Ibu Sebelum Magrib (`0.00 s – 4.80 s` | Frame `0–144` | `day`)
- **VO**: *"Ibu bilang harus pulang sebelum magrib, karena kalau sudah malam nanti diculik Wewe Gombel."*
- **Cue**: `0.00 s` Ibu menunjuk tegas (`point`, `stern`) di teras rumah kampung sore hangat; `2.10 s` Bima memutar mata malas sambil memantul-mantulkan bola (`neutral` -> `whistle`, `look: -0.7`); `4.29 s` (`f=138`) kilat putih `FLASH_AT` setelah hook "Wewe Gombel."

### Shot 02 — Bima Nyengir Kuda & Meremehkan (`4.80 s – 11.20 s` | Frame `144–336` | `day`)
- **VO**: *"Bima malah nyengir kuda. Di kepalanya, Wewe Gombel paling cuma hoaks bapak-bapak ronda, biar anak cepat pulang."*
- **Cue**: `4.99 s` Bima berjalan santai di gang kampung depan pos ronda kayu sambil nyengir lebar (`grin`, `wave`), bola di tangan; `6.67 s` Bima mengibaskan tangan meremehkan (`shrug`, `laugh`) di depan pos ronda.

### Shot 03 — Langit Ungu Gelap & Nyari Bola di Semak (`11.20 s – 21.00 s` | Frame `336–630` | `twilight`)
- **VO**: *"Teman-temannya udah bubar satu per satu, begitu langit berubah ungu gelap. Bima masih ngotot nyari bola di semak, sampai angin sore berhembus dingin dan bulu kuduknya berdiri."*
- **Cue**: `11.49 s` dua teman stickman berjalan menjauh di lapangan sementara langit berubah ungu senja (`twilight`); `15.11 s` Bima membungkuk mengobrak-abrik semak mencari bolanya; `17.51 s` hembusan garis angin dingin `fxWind` menyapu layar, Bima menggigil (`nervous`, keringat dingin, bulu kuduk).

### Shot 04 — "KREK!" Ranting Patah & Menoleh Pelan (`21.00 s – 27.80 s` | Frame `630–834` | `night`)
- **VO**: *"Tiba-tiba, krek! Ranting patah di belakangnya. Bima menoleh pelan, matanya melotot lebar..."*
- **Cue**: `22.36 s` (`f=671`) ranting kering 3D patah di belakang kaki Bima (`fxBurst` + `KICK` kamera + efek `KREK`); `25.25 s` Bima menoleh kaku ke belakang; `26.80 s` mata melotot maksimal (`shock`) + crash zoom + tetes keringat panik!

### Shot 05 — Lari Terbirit-Birit & Sandal Nyangkut Batu (`27.80 s – 32.80 s` | Frame `834–984` | `night`)
- **VO**: *"...lalu lari terbirit-birit sambil teriak kayak dikejar kuntilanak. Padahal sandalnya nyangkut di batu."*
- **Cue**: `27.95 s` Bima berlari kencang panik ke kanan melewati gang berbatu di bawah cahaya lampu jalan kuning (`sprint`, `shock`, `fxWind` + kepulan debu `fxPuff`); `31.50 s` sandal jepit hijaunya tersangkut di batu jalan, Bima tersandung jatuh (`fall`, `pained`, `KICK` benturan + `fxStars`).

### Shot 06 — Sosok Tinggi Besar di Depan Lampu Jalan (`32.80 s – 44.20 s` | Frame `984–1326` | `night`)
- **VO**: *"Di depan sana, sosok tinggi besar berdiri membelakangi lampu jalan. Rambutnya terurai panjang, tangannya terangkat pelan, dan terdengar suara tawa serak yang bikin jantung Bima mau copot."*
- **Cue**: `33.00 s` kamera *over-the-shoulder* dari belakang bahu Bima yang gemetar menatap ke ujung gang berkabut malam: di depan cahaya silau lampu jalan berdiri siluet tinggi besar berjubah panjang berkibar angin malam dengan tangan terangkat perlahan (`40.90 s` getar tegang saat suara tawa serak).

### Shot 07 — Bima Pasrah Lalu Ngintip: Ternyata Ibu! (`44.20 s – 51.30 s` | Frame `1326–1539` | `porch`)
- **VO**: *"Bima pasrah, menutup mata dan siap diculik. Tapi pas diintip, ternyata itu Ibu yang lagi jemur daster sambil megang sapu lidi."*
- **Cue**: `44.59 s` Bima duduk pasrah menutup mata rapat (`pained`/`squeeze`, `sit`); `47.20 s` lampu teras hangat menyala menerangi halaman, Bima mengintip terbelalak (`shock` -> `dazed`); `48.42 s` pan ke Ibu berdiri santai di bangku kayu kecil menggantung daster panjang di tali jemuran tinggi (yang tadi dikira siluet seram!) sambil memegang sapu lidi.

### Shot 08 — Celetukan Jam Delapan & Tatapan Sapu Lidi (`51.30 s – 57.17 s` | Frame `1539–1715` | `porch`)
- **VO**: *"Bima langsung ngomong pelan, 'Bu, kalau besok aku pulang jam delapan, yang nyulik Wewe Gombel atau sapu lidi?'"*
- **Cue**: `51.55 s` two-shot di teras rumah hangat: Bima cengengesan canggung menggaruk kepala (`smile`, `shrug`) melirik Ibu; `55.55 s` Ibu menatap datar tak terkesan (`stern`) lalu perlahan mengangkat sapu lidi lebih tinggi (`prop: "sapulidi"`, pose ancaman komedi) saat Bima membeku tersenyum kecut hingga akhir `f=1715`.
