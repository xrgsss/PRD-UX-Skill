# Indeks Tugas — PRD + UX Skill

Prototipe web Google Classroom untuk tugas kuliah Rekayasa Interaksi. Proyek ini menggabungkan dokumen produk (PRD), spesifikasi UX, dan implementasi UI yang dapat dijalankan langsung di browser.

> **Konsep tidak resmi.** Proyek ini tidak berafiliasi dengan Google, tidak memakai API Google Classroom, dan seluruh kelas, tugas, serta nilai adalah data contoh.

| Atribut | Nilai |
| --- | --- |
| Versi | 1.1.0 |
| Tanggal acuan data | 18 Desember 2026 |
| Status | Prototipe fungsional, lolos 32 tes unit dan 24 tes E2E |
| Stack | HTML, CSS, JavaScript klasik (tanpa framework, tanpa build step) |
| Target | Desktop, tablet, dan ponsel; berjalan dari server statis maupun `file://` |

---

## 1. Ringkasan

Mahasiswa perlu memindai banyak tugas lintas kelas, lalu membuka tugas yang tepat. Pada tampilan daftar yang hanya memuat judul, tugas seperti `WORKSHEET 7` sampai `WORKSHEET 12` terlihat hampir sama, tenggat tidak terlihat, dan status pengerjaan tidak jelas. Pengguna harus membuka tugas satu per satu, lalu kehilangan posisi saat kembali.

Prototipe ini menjawab masalah tersebut dengan tiga lapis bantuan:

1. **Kartu yang informatif.** Setiap kartu menampilkan nomor tugas, judul lengkap, topik, ringkasan, tenggat absolut, label tenggat relatif, kelas, dan status.
2. **Pencarian dan filter yang terlihat.** Kolom pencarian berada di topbar; filter status dan periode berada tepat di atas daftar.
3. **Pratinjau sebelum membuka.** Hover atau fokus menampilkan ringkasan singkat; klik membuka dialog pratinjau; dari dialog pengguna dapat membuka detail. Kembali selalu mengembalikan pencarian, filter, dan posisi gulir.

## 2. Masalah yang Diselesaikan

Temuan yang menjadi dasar revisi (tercatat pada brief tugas):

| Kode | Temuan | Dampak | Perbaikan di prototipe |
| --- | --- | --- | --- |
| UX-01 | Tenggat tidak tampil di kartu daftar | Pengguna membuka tugas untuk mengetahui urgensi | Tenggat absolut + label relatif di setiap kartu |
| UX-02 | Status pengerjaan tidak terlihat | Tugas selesai bercampur dengan tugas aktif | Pill status `Aktif` / `Selesai` + pengelompokan daftar |
| UX-03 | Topik dan ringkasan tidak ada di kartu | Judul mirip tidak dapat dibedakan tanpa membuka | Baris topik dan ringkasan dua baris di kartu |
| UX-04 | `WORKSHEET 8` dan `WORKSHEET 10` mudah tertukar | Risiko membuka tugas yang salah | Lencana nomor besar, judul lengkap, topik, kelas |
| UX-05 | Pencarian tidak menonjol | Pengguna menggulir manual | Kolom pencarian permanen di topbar + pintasan `/` |
| UX-06 | Tidak ada filter status/periode | Daftar panjang sulit dipersempit | Filter `Status` dan `Periode` di setiap daftar |
| UX-07 | Tidak ada pratinjau cepat | Setiap pemeriksaan memerlukan navigasi penuh | Hover/fokus preview dan dialog pratinjau |
| UX-08 | Kembali dari detail kehilangan konteks | Pencarian dan posisi gulir hilang | Origin state menyimpan view, query, filter, dan `scrollY` |

## 3. Pengguna dan Konteks

**Persona utama:** mahasiswa yang mengikuti tiga kelas dan mengerjakan 10–20 tugas per periode.

**Kebutuhan utama:**

- Mengetahui tugas mana yang paling mendesak tanpa membuka satu per satu.
- Menemukan tugas tertentu dari nomor, judul, topik, atau nama kelas.
- Memastikan tugas yang dibuka benar sebelum membaca detail.
- Kembali ke daftar tanpa mengulang pencarian.

**Konteks pemakaian:** laptop saat menyusun jadwal, tablet saat membaca di kelas, ponsel saat mengecek tenggat di perjalanan.

## 4. Tujuan dan Non-Tujuan

### 4.1 Tujuan

- Menampilkan informasi keputusan (tenggat, status, topik, kelas) pada setiap kartu.
- Membuat pencarian dan filter dapat ditemukan dan dipakai tanpa instruksi.
- Menyediakan pratinjau cepat yang tidak memaksa navigasi.
- Mempertahankan konteks saat pengguna masuk ke detail dan kembali.
- Menjaga antarmuka tetap dapat dipakai pada lebar 320 px sampai 1280 px.

### 4.2 Non-tujuan

- Autentikasi, akun pengguna, atau sinkronisasi server.
- Pengumpulan tugas, penilaian, dan unggah berkas.
- Integrasi API Google Classroom.
- Notifikasi, email, atau kalender.
- Penyuntingan data contoh selain status pengerjaan selama sesi.
- Routing URL dan riwayat tombol Back browser (state hanya di memori).

## 5. Ruang Lingkup Layar

| Kode | Layar | Isi | Cara masuk |
| --- | --- | --- | --- |
| L1 | Beranda | Statistik, kartu kelas, tenggat terdekat, daftar tugas | Muat halaman, menu Beranda, breadcrumb |
| L2 | Semua Tugas | Daftar lintas kelas + filter | Menu Semua tugas, tombol dari Beranda, Enter dari layar lain |
| L3 | Kelas | Hero kelas + daftar tugas kelas | Kartu kelas, tautan kelas di sidebar |
| L4 | Detail Tugas | Deskripsi, instruksi, rubrik, ringkasan, ubah status | Tombol `Buka tugas` pada pratinjau |
| L5 | Pratinjau Tugas | Dialog modal di atas L1/L2/L3 | Klik kartu atau item tenggat |
| — | Hover preview | Tooltip ringkas | Hover 420 ms atau fokus keyboard pada kartu |

Pratinjau adalah lapisan modal, bukan layar terpisah. Tidak ada layar hasil pencarian tersendiri: pencarian menyaring daftar yang sedang aktif dan menyediakan pintasan Enter untuk pindah ke L2.

## 6. Kebutuhan Fungsional

Prioritas memakai **P0** (wajib), **P1** (penting), **P2** (pendukung).

| ID | Kebutuhan | Prioritas | Perilaku yang dapat diuji |
| --- | --- | --- | --- |
| FR-01 | Tenggat pada setiap kartu | P0 | Kartu menampilkan `Tenggat 18 Des 2026, 23.59`; tugas aktif juga menampilkan label relatif |
| FR-02 | Indikator status | P0 | Setiap kartu memiliki pill `Aktif` atau `Selesai`; tugas selesai berada di lipatan terpisah saat tidak ada filter |
| FR-03 | Topik dan ringkasan pada kartu | P0 | Baris `Topik <nama>` dan ringkasan maksimal dua baris tampil di kartu |
| FR-04 | Nomor tugas sebagai pembeda | P0 | Tugas bernomor menampilkan lencana nomor; `WORKSHEET 8` dan `WORKSHEET 10` berbeda nomor, judul, dan topik |
| FR-05 | Pencarian lintas kelas | P0 | Query menyaring semua kelas pada layar aktif; jumlah hasil diumumkan di ringkasan |
| FR-06 | Aturan pencocokan | P0 | Semua token harus cocok (AND); token angka murni hanya cocok dengan nomor yang sama persis |
| FR-07 | Filter status dan periode | P1 | Filter `Aktif`/`Selesai` dan `7 hari ke depan`/`Lebih dari 7 hari`/`Sudah lewat` menyaring daftar |
| FR-08 | Reset filter | P1 | Tombol reset muncul hanya saat filter aktif dan memulihkan query, status, periode, serta nilai kontrol |
| FR-09 | Pratinjau modal | P1 | Klik kartu membuka dialog dengan judul, kelas, topik, tenggat, bobot, status, tombol Tutup dan Buka tugas |
| FR-10 | Hover/fokus preview | P2 | Perangkat hover presisi menampilkan tooltip setelah 420 ms; fokus keyboard juga memunculkannya; Escape menutup |
| FR-11 | Detail tugas | P1 | Detail memuat deskripsi, instruksi, daftar kumpulan, rubrik 100%, ringkasan metadata |
| FR-12 | Kembali dengan konteks | P0 | Tombol kembali memulihkan layar asal, query, filter, dan posisi gulir |
| FR-13 | Ubah status sesi | P1 | `Tandai selesai` / `Aktifkan kembali` mengubah status, statistik, dan daftar tanpa mengubah data asli |
| FR-14 | Tenggat terdekat | P2 | Panel menampilkan maksimal 4 tugas aktif yang belum lewat tenggat, urut tanggal |
| FR-15 | Navigasi kelas | P1 | Kartu kelas dan tautan sidebar membuka daftar kelas dengan hitungan aktif/selesai |
| FR-16 | Pencarian dari layar lain | P1 | Menekan Enter saat di detail atau kelas membuka L2 dengan query yang sama |
| FR-17 | Sidebar responsif | P1 | Di bawah 1024 px sidebar menjadi drawer dengan backdrop, focus trap, dan Escape |
| FR-18 | Pintasan keyboard | P2 | `/` memfokuskan kolom pencarian; Escape menutup dialog, drawer, atau tooltip |
| FR-19 | Judul dokumen | P2 | Judul tab mengikuti layar: `Beranda`, `Semua Tugas`, nama kelas, atau judul tugas |
| FR-20 | Keadaan kosong | P1 | Pencarian tanpa hasil menampilkan penjelasan, tombol reset, dan dua contoh pencarian yang berfungsi |

## 7. Kebutuhan Non-Fungsional

| ID | Kebutuhan | Target | Bukti |
| --- | --- | --- | --- |
| NFR-01 | Tanpa aset eksternal | 0 permintaan ke domain lain | E2E mencatat 0 permintaan eksternal |
| NFR-02 | Tanpa error konsol | 0 error dan 0 page error | E2E mencatat 0 error |
| NFR-03 | Berjalan tanpa server | `index.html` berfungsi dari `file://` | Tes E2E khusus `file://` lulus |
| NFR-04 | Kontras teks | Minimal 4.5:1 untuk teks normal | Sampel terukur 5.52:1 sampai 16.38:1 |
| NFR-05 | Responsif | Tidak ada luapan horizontal pada 320–1280 px | E2E menguji 1280/1024/768/375/320 px |
| NFR-06 | Deterministik | Label relatif tidak bergantung jam sistem | Tanggal acuan tetap `2026-12-18` |
| NFR-07 | Aksesibilitas keyboard | Fokus terlihat, modal terkurung, target minimal 40 px | Audit tombol dan tes fokus E2E |
| NFR-08 | Performa | Render daftar tanpa jaringan, animasi ≤ 0.2 s | Tidak ada dependensi runtime; `prefers-reduced-motion` dihormati |

## 8. Data Contoh

Tiga kelas, 17 tugas, tanggal acuan `2026-12-18`.

| Kelas | Kode | Dosen | Tugas | Aktif | Selesai |
| --- | --- | --- | --- | --- | --- |
| Rekayasa Interaksi | RI-31 | Nadia Prameswari | 7 | 5 | 2 |
| Basis Data Lanjut | BD-42 | Aditya Gunawan | 5 | 4 | 1 |
| Metode Penelitian | MP-07 | Sari Wulandari | 5 | 3 | 2 |

Statistik Beranda: **12 aktif**, **6 terlambat**, **5 tenggat dalam 7 hari**, **5 selesai**.

Tenggat terdekat (4 item): `WORKSHEET 10: Evaluasi Heuristik` (hari ini), `WORKSHEET 10: Transaksi dan Isolasi` (besok), `Rangkuman Validitas dan Reliabilitas` (2 hari lagi), `Kuis Akhir Semester` (3 hari lagi).

Tugas yang sengaja disediakan untuk pengujian pembeda:

| ID | Judul | Kelas | Status | Tenggat |
| --- | --- | --- | --- | --- |
| `ri-w1` | WORKSHEET 1: Pengenalan Rekayasa Interaksi | Rekayasa Interaksi | Selesai | 8 Sep 2026 |
| `ri-w8` | WORKSHEET 8: Perancangan Alur Pengguna | Rekayasa Interaksi | Aktif | 12 Des 2026 |
| `bd-w8` | WORKSHEET 8: Kueri Lanjutan | Basis Data Lanjut | Aktif | 11 Des 2026 |
| `mp-w8` | WORKSHEET 8: Matriks Penelitian | Metode Penelitian | Aktif | 14 Des 2026 |
| `ri-w10` | WORKSHEET 10: Evaluasi Heuristik | Rekayasa Interaksi | Aktif | 18 Des 2026 |
| `bd-w10` | WORKSHEET 10: Transaksi dan Isolasi | Basis Data Lanjut | Aktif | 19 Des 2026 |

## 9. Arsitektur dan Struktur Berkas

```text
.
├─ index.html            Markup shell, sprite ikon SVG, dialog, live region
├─ styles.css            Token, komponen, breakpoint, reduced motion
├─ js/
│  ├─ data.js            Kelas, 17 tugas, tanggal acuan
│  ├─ core.js            Logika murni: parsing, tanggal, filter, model kartu
│  └─ app.js             State, render DOM, event, fokus, navigasi
├─ tests/
│  ├─ core.test.js       32 tes unit (node:test)
│  └─ e2e.mjs            24 tes Playwright + server statis internal
├─ package.json          Skrip dan devDependency Playwright
├─ README.md             Dokumen ini (PRD)
├─ UX-SPEC.md            Spesifikasi layar dan state
├─ INTERACTION-SPEC.md   Spesifikasi interaksi dan keyboard
├─ DESIGN-SYSTEM.md      Token dan komponen visual
├─ ACCEPTANCE-CRITERIA.md Kriteria penerimaan terverifikasi
├─ AGENTS.md             Aturan kerja agent
└─ CHANGELOG.md          Riwayat versi
```

`data.js` dan `core.js` memakai pola UMD agar dapat dimuat sebagai skrip biasa di browser sekaligus diimpor `require` oleh tes Node. Tidak ada modul ES pada kode aplikasi, sehingga `file://` tidak terhalang CORS.

## 10. Cara Menjalankan

### 10.1 Langsung dari berkas

Buka `index.html` di browser modern. Seluruh fitur berjalan tanpa server.

### 10.2 Server statis

```bash
npm start
```

Perintah tersebut menjalankan `python -m http.server 8000`. Buka `http://localhost:8000`.

### 10.3 Prasyarat pengujian

```bash
npm install
npx playwright install chromium
```

## 11. Pengujian

```bash
npm test          # 32 tes unit, node:test
npm run test:e2e  # 24 tes browser, Playwright
```

Hasil terakhir yang dijalankan pada 18 Desember 2026:

```text
npm test        : 32 lulus, 0 gagal
npm run test:e2e: 24 lulus, 0 gagal, 24 total
Console error   : 0
Permintaan eksternal : 0
Permintaan gagal     : 0
```

Cakupan E2E mencakup: render Beranda, label tenggat, pencarian lintas kelas, pembeda WORKSHEET 8/10, ketepatan WORKSHEET 1, pencarian nama kelas, keadaan kosong, filter, reset, fokus modal, klik latar, pemulihan konteks dan gulir, navigasi kelas, Enter dari detail, ubah status, hover/fokus preview, drawer 768 px, pintasan `/`, hapus pencarian, luapan pada lima lebar, penumpukan layout sempit, audit tombol, judul dokumen, dan mode `file://`.

Rincian kriteria dan metodenya ada di [ACCEPTANCE-CRITERIA.md](ACCEPTANCE-CRITERIA.md).

## 12. Batasan yang Diketahui

- State hanya di memori. Memuat ulang halaman mengembalikan seluruh data dan status awal.
- Tombol Back browser tidak diarahkan ulang; navigasi kembali memakai tombol `Kembali ke daftar tugas` di dalam aplikasi.
- Tidak ada URL per layar, sehingga tautan dalam tidak dapat dibagikan.
- Data contoh tidak dapat ditambah, diubah, atau dihapus selain status pengerjaan.
- Pratinjau hover hanya aktif pada perangkat dengan `(hover: hover) and (pointer: fine)`; perangkat sentuh memakai klik.
- Prototipe tidak menguji pembaca layar nyata; verifikasi aksesibilitas dilakukan melalui struktur ARIA, urutan fokus, dan kontras terukur.

## 13. Kriteria Keberhasilan

Prototipe dinyatakan berhasil bila:

1. Seluruh 32 tes unit dan 24 tes E2E lulus tanpa error konsol.
2. Setiap kartu menampilkan tenggat, status, topik, dan ringkasan.
3. Pencarian `WORKSHEET 8` menghasilkan tepat 3 tugas berbeda kelas dan `WORKSHEET 10` tepat 2 tugas.
4. Pencarian `WORKSHEET 1` dan `1` sama-sama hanya menemukan tugas bernomor 1.
5. Kembali dari detail memulihkan query, hasil, dan posisi gulir dalam toleransi 80 px.
6. Tidak ada luapan horizontal pada 320, 375, 768, 1024, dan 1280 px.

## 14. Dokumen Terkait

- [UX-SPEC.md](UX-SPEC.md) — layar, komponen, state, inventaris teks.
- [INTERACTION-SPEC.md](INTERACTION-SPEC.md) — state, keyboard, fokus, aturan pencarian.
- [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) — token warna, tipografi, komponen.
- [ACCEPTANCE-CRITERIA.md](ACCEPTANCE-CRITERIA.md) — kriteria uji dan bukti.
- [AGENTS.md](AGENTS.md) — aturan kerja agent pada repositori ini.
- [CHANGELOG.md](CHANGELOG.md) — riwayat perubahan.
