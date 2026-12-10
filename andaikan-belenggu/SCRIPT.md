# SCRIPT.md — "Andaikan Belenggu 402 Kg"

- **Format**: 9:16 vertikal full screen (`1080x1920` preview, `1440x2560` ekspor final 2K, 30 fps)
- **Sumber Audio VO**: `voice/voice.wav` (durasi terukur `63.20 s`, mono 24 kHz)
- **Durasi Film**: `63.27 s` (`1898` frame @ 30 fps = VO `63.20 s` + ekor `0.07 s`)
- **Aturan Visual**: Tanpa teks/caption/label di layar (cerita disampaikan sepenuhnya lewat visual 3D, karakter stickman ekspresif, properti belenggu & rantai besi 3D, gerak kamera, efek partikel, serta musik & SFX orisinal).

## Tabel Fakta & Matematika Cerita (Konsistensi Visual)
| Parameter | Nilai | Bukti / Catatan |
|---|---|---|
| Beban lahir (usia 0) | 500 gram per tangan & kaki (total 2 kg) | Naskah VO user (`0.00–4.62 s`) |
| Pertambahan tiap tahun | +5 kg/tahun per belenggu sampai usia 20 | Naskah VO user (`5.15–8.47 s`) |
| Total beban di usia 20 | 100,5 kg per anggota gerak × 4 = **402 kg** | `0.5 + 20 × 5 = 100.5 kg/limb`; sesuai `"bebannya udah ratusan kilo"` (`37.84–39.33 s`) |

---

## Naskah Per Beat, Variabel `expression`, & Rencana Shot (`story.ts`)

### Beat 1 — Hook & Premis: Lahir hingga Umur 20 (`0.00 s – 12.87 s` | Frame `0–386`)
- **Variabel `expression` TTS**: `curious-shocked`
- **Teks VO (terukur)**:
  > *"Andaikan misalnya sejak kamu lahir, tangan dan kakimu dipasangi belenggu besi 500 gram, dan setiap tahun beratnya naik 5 kilo sampai umur 20. Ayahmu berjanji, di usia 20 baru semuanya dibuka."*
- **Timing Kata Kunci**:
  - `0.00 s`: `"Andaikan misalnya"` | `3.65 s`: `"500 gram"` | `4.73 s` (`f=142`): kilat putih `FLASH_AT`
  - `7.21 s`: `"5 kilo sampai umur 20"` | `9.15 s`: `"Ayahmu berjanji"` | `11.19 s`: `"baru semuanya dibuka"`
- **Shot Plan**:
  - **Shot 1 (`f: 0–144`, `day`, `crowd: "baby"`, Zona Rumah)**: Close/medium di halaman rumah. Bayi stickman berbaring/duduk di boks halaman dengan borgol besi mungil (`500g`) pada kedua tangan & kaki. Ayah berlutut memasang pengait besi, lalu kilat putih 4 frame (`FLASH_AT = 142`).
  - **Shot 2 (`f: 144–270`, `day`, `crowd: "grow"`, Zona Rumah)**: Kamera dolly mengikuti tokoh utama melangkah perlahan melintasi halaman batu dari anak kecil → remaja → usia 20 tahun; ukuran belenggu & 4 rantai besi 3D membesar drastis menyeret lantai batu (debu `fxPuff` + `KICKS` hentakan berat).
  - **Shot 3 (`f: 270–386`, `day`, `crowd: "promise"`, Zona Rumah)**: Medium two-shot vertikal: Ayah tersenyum hangat & menunjuk janji usia 20, tokoh utama menatap penuh harap meski punggungnya membungkuk menahan rantai.

### Beat 2 — Sekolah: Diremehkan & Cita-Cita (`12.87 s – 23.40 s` | Frame `386–702`)
- **Variabel `expression` TTS**: `sympathetic-determined`
- **Teks VO (terukur)**:
  > *"Di sekolah kamu selalu diremehin, lari lelet, lompat pendek, diketawain satu lapangan karena dianggap beban. Padahal cita-citamu cuma satu, jadi atlet lari."*
- **Timing Kata Kunci**:
  - `13.39 s`: `"Di sekolah"` | `15.32 s`: `"lari lelet"` | `16.33 s`: `"lompat pendek"` | `17.31 s`: `"diketawain"` | `20.03 s`: `"Padahal cita-citamu..."` | `22.37 s`: `"atlet lari"`
- **Shot Plan**:
  - **Shot 4 (`f: 386–506`, `day`, `crowd: "school_slow"`, Zona Sekolah, `XFADE = 10`)**: Lintasan lari sekolah & bak pasir lompat jauh. Pelari sekolah lain melesat cepat dan melompat jauh, sementara tokoh utama tertatih menyeret rantai besi dan melompat sangat pendek jatuh di tepi bak pasir (`KICK` + debu `fxPuff`).
  - **Shot 5 (`f: 506–592`, `day`, `crowd: "school_laugh"`, Zona Sekolah)**: Barisan teman sekolah & penonton di pinggir lapangan tertawa menunjuk, lalu cut-in ketat ke wajah tokoh utama yang menunduk tertekan (`nervous` → `pained`).
  - **Shot 6 (`f: 592–702`, `day`, `crowd: "dream"`, Zona Sekolah)**: Low-angle heroik: tokoh utama mengangkat kepala penuh tekad (`stern` → `smile_closed`, kepalan tangan `fist`), dengan latar garis finish & piala berkilau lembut di DOF belakang.

### Beat 3 — Ultimatum & Didepak dari Tim (`23.40 s – 36.53 s` | Frame `702–1096`)
- **Variabel `expression` TTS**: `bitter-tense`
- **Teks VO (terukur)**:
  > *"Sampai suatu hari kamu dikasih ultimatum. Sekali lagi kalah, nggak menang satu kompetisi pun, kamu bakal dikeluarin. Dan saat garis finish lewat, kamu kalah lagi. Lalu resmi didepak dari tim."*
- **Timing Kata Kunci**:
  - `24.88 s`: `"ultimatum"` | `26.30 s`: `"Sekali lagi kalah"` | `29.90 s`: `"dikeluarin"`
  - `31.50 s`: `"garis finish lewat"` | `33.13 s`: `"kalah lagi"` | `34.92 s`: `"didepak dari tim"`
- **Shot Plan**:
  - **Shot 7 (`f: 702–922`, `day`, `crowd: "ultimatum"`, Zona Sekolah)**: Pelatih berjaket olahraga + peluit (`COACH`) menghadap tokoh utama dengan tatapan keras (`stern`), mengacungkan jari ultimatum (`point`), cut masuk semakin ketat di `"bakal dikeluarin"`.
  - **Shot 8 (`f: 922–1018`, `golden`, `crowd: "lose_race"`, Zona Sekolah)**: Suasana senja dramatis (`golden` + `SUN_SHOT az: 138`). Para pesaing menembus pita finish lebih dulu, sementara tokoh utama tertinggal jauh dan jatuh tersungkur kelelahan (`fall` / `dazed` / `pained`) melewati garis finish.
  - **Shot 9 (`f: 1018–1096`, `golden`, `crowd: "expelled"`, Zona Sekolah)**: Pelatih menunjuk ke arah gerbang keluar lapangan; tokoh utama melangkah gontai keluar lintasan menyeret belenggu beratnya di bawah langit senja.

### Beat 4 — Umur 20, Memohon & `"Klang!"` (`36.53 s – 48.50 s` | Frame `1096–1455`)
- **Variabel `expression` TTS**: `pleading-emotional`
- **Teks VO (terukur)**:
  > *"Di umur 20, bebannya udah ratusan kilo. Kamu memohon ke ayahmu, minta janji ditepati. Ayahmu setuju, lalu satu persatu belenggu besi itu dibuka. Klang! jatuh ke lantai."*
- **Timing Kata Kunci**:
  - `36.75 s`: `"Di umur 20"` | `38.70 s`: `"ratusan kilo"` | `39.82 s`: `"memohon ke ayahmu"`
  - `42.90 s`: `"Ayahmu setuju"` | `44.69 s`: `"belenggu besi itu dibuka"` | `46.33 s` (`f=1390`): **`"Klang!"`** | `47.32 s`: `"jatuh ke lantai"`
- **Shot Plan**:
  - **Shot 10 (`f: 1096–1280`, `golden`, `crowd: "plead"`, Zona Rumah, `XFADE = 10`)**: Kembali ke halaman batu rumah saat senja. 4 belenggu besi raksasa & rantai berat membebani tubuh tokoh utama (402 kg) yang membungkuk memohon (`hold`, `pained`) kepada ayahnya.
  - **Shot 11 (`f: 1280–1455`, `golden`, `crowd: "release"`, Zona Rumah)**: Ayah mengangguk tersenyum (`smile`), membungkuk membuka pengunci satu per satu. Tepat di `t = 46.33 s` (`"Klang!"`), keempat borgol & rantai besi 3D jatuh menghantam lantai batu (`fxBurst`, `fxPuff`, `KICK` kamera tajam)! Tokoh utama kaget terpana lalu lega (`shock` → `relief_open`).

### Beat 5 — Kejuaraan Terbaik di Dunia & Tidak Tertandingi (`48.50 s – 63.27 s` | Frame `1455–1898`)
- **Variabel `expression` TTS**: `explosive-triumphant`
- **Teks VO (terukur)**:
  > *"Dan di umur 20 itu, dia turun langsung di perlombaan terbaik di dunia. Begitu semua belenggu lepas, kakinya terasa kayak terbang. Kecepatannya meledak, tenaganya nggak ada lawan. Dan di panggung terbesar itu, dia jadi nggak tertandingi."*
- **Timing Kata Kunci**:
  - `51.79 s`: `"perlombaan terbaik di dunia"` | `53.85 s`: `"Begitu semua belenggu lepas"`
  - `56.31 s`: `"kayak terbang"` | `57.56 s`: `"meledak"` | `58.36 s`: `"nggak ada lawan"` | `60.50 s`: `"panggung terbesar"` | `62.61 s`: `"nggak tertandingi"`
- **Shot Plan**:
  - **Shot 12 (`f: 1455–1606`, `day`, `crowd: "stadium_intro"`, Zona Stadion Dunia, `XFADE = 12`)**: Crossfade cerah ke Stadion Kejuaraan Dunia. Tribun raksasa penuh penonton bersorak, bendera warna-warni berkibar (tanpa bendera negara nyata). Tokoh utama (kini tanpa belenggu, memakai ikat kepala atlet) bersiap di blok start bersama 4 pelari elit dunia.
  - **Shot 13 (`f: 1606–1798`, `day`, `crowd: "race_explode"`, Zona Stadion Dunia)**: Start meledak (`t = 53.85 s`)! Kamera tracking super cepat: tokoh utama melesat meninggalkan jejak debu & garis angin (`fxWind`), melambung tinggi di udara saat `"kayak terbang"` (`t = 56.0 s`), menyalip seluruh pelari dunia dengan ledakan kecepatan di `"Kecepatannya meledak"` (`t = 57.5 s`), dan memecah pita garis finish (`t = 59.0 s`, `fxBurst` + `KICK`)!
  - **Shot 14 (`f: 1798–1898`, `day`, `crowd: "podium"`, Zona Stadion Dunia)**: Podium Juara #1 berlapis emas di tengah stadion megah: tokoh utama berdiri gagah mengangkat kedua tangan (`cheer`, `laugh`) dikelilingi konfeti emas & sorak puluhan penonton di tribun sementara kamera `crane out` vertikal 9:16 hingga akhir `f = 1898`.
