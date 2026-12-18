# CHANGELOG — Indeks Tugas

Semua perubahan penting pada proyek ini dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

---

## [1.1.0] — 2026-12-18

Rilis ini mengubah proyek dari tahap PRD menjadi PRD + UX-Skill: dokumen UX lengkap dan UI yang mengimplementasikan perbaikan temuan usability test.

### Ditambahkan

**Dokumen**

- `README.md` sebagai PRD: 20 kebutuhan fungsional (FR-01–FR-20), 8 kebutuhan non-fungsional, peta layar, data contoh, arsitektur, cara menjalankan, hasil tes, dan batasan.
- `UX-SPEC.md`: prinsip UX, model navigasi, susunan lima layar, state per layar, anatomi kartu, empty state, toast, inventaris teks, dan tabel responsif.
- `INTERACTION-SPEC.md`: model state, peta interaksi, aturan keyboard, focus trap, aturan pencarian, filter, hover preview, perilaku kembali, perubahan status, animasi, dan kondisi tepi.
- `DESIGN-SYSTEM.md`: token warna, 13 pasangan kontras terukur, skala tipografi, spasi/radius/bayangan/gerak, layout, 15 komponen, ikonografi, dan larangan visual.
- `ACCEPTANCE-CRITERIA.md`: 42 kriteria Given/When/Then dengan bukti tes, matriks keterlacakan temuan → kebutuhan → kriteria, dan daftar celah verifikasi yang diakui.
- `AGENTS.md`: sumber kebenaran, aturan stack, struktur folder, aturan implementasi, larangan, cakupan pengujian, dan definisi selesai.
- `CHANGELOG.md`: dokumen ini.

**Antarmuka**

- Kartu tugas menampilkan lencana nomor, judul lengkap, chip tenggat absolut (`Tenggat 18 Des 2026, 23.59`), baris topik, ringkasan dua baris, titik warna kelas, label tenggat relatif, dan pill status.
- Label tenggat relatif: `Terlambat N hari`, `Hari ini`, `Besok`, dan `N hari lagi`, dihitung dari tanggal acuan tetap `2026-12-18`.
- Toolbar daftar dengan ringkasan hasil `role="status"`, filter status (`Semua status`/`Aktif`/`Selesai`), filter periode (`Semua periode`/`7 hari ke depan`/`Lebih dari 7 hari`/`Sudah lewat`), dan tombol `Reset filter` yang hanya muncul saat filter aktif.
- Pencarian permanen di topbar dengan ikon, tombol hapus, pintasan `/`, dan dukungan Enter.
- Pencarian token AND: token angka murni cocok persis dengan nomor tugas, token teks cocok pada judul, nama inti, subjudul, topik, dan nama kelas.
- Dialog pratinjau tugas dengan fokus awal, focus trap, penutupan via Escape/tombol/latar, dan pemulihan fokus.
- Hover/fokus preview 420 ms pada perangkat `(hover: hover) and (pointer: fine)`, diposisikan dan dijepit ke viewport.
- Layar Detail Tugas dengan deskripsi, instruksi bernomor, `Yang dikumpulkan`, rubrik 100%, ringkasan metadata, dan aksi ubah status.
- Perubahan status sesi melalui `Tandai selesai` / `Aktifkan kembali`, disimpan sebagai override di memori tanpa memutasi `js/data.js`.
- Navigasi kembali yang memulihkan layar asal, kelas, query, filter, dan posisi gulir.
- Empty state dengan penjelasan, tombol reset, dan dua contoh pencarian yang berfungsi.
- Sidebar responsif yang berubah menjadi drawer di bawah 1024 px dengan backdrop, focus trap, kunci gulir, dan Escape.
- Toast `role="status"` untuk perubahan status.
- Sprite ikon SVG inline (16 simbol) tanpa font ikon atau aset eksternal.
- Favicon SVG inline untuk menghindari permintaan 404.

**Data dan logika**

- `js/data.js`: 3 kelas, 17 tugas (12 aktif, 5 selesai), termasuk `WORKSHEET 1` (selesai), `WORKSHEET 8` di tiga kelas, dan `WORKSHEET 10` di dua kelas.
- `js/core.js`: 15 fungsi murni untuk parsing judul, format tanggal, metadata tenggat, periode, pengelompokan, statistik, tenggat terdekat, pencarian, filter, model kartu, override status, dan ringkasan filter.

**Pengujian**

- `tests/core.test.js`: 32 tes unit dengan `node:test`.
- `tests/e2e.mjs`: 24 tes Playwright dengan server statis internal pada port acak, termasuk uji mode `file://`, lima lebar viewport, audit tombol, dan pemantauan console error serta permintaan jaringan.
- `package.json`: skrip `start`, `test`, `test:e2e`, dan `playwright` sebagai `devDependency`.

### Diubah

- Struktur proyek disusun ulang menjadi `index.html` + `styles.css` + `js/` + `tests/`.
- Semua modul aplikasi memakai skrip klasik dengan pola UMD, sehingga halaman berjalan dari `file://` tanpa server dan tanpa build step.
- Warna status dipisahkan dari warna kelas: merah/amber/hijau hanya untuk status, sedangkan biru/ungu/teal dipakai untuk identitas kelas.
- Semua pasangan teks/latar diverifikasi ulang; sampel terendah 5.52:1.

### Diperbaiki

- Tenggat kini terlihat pada setiap kartu, bukan hanya di halaman detail.
- Status pengerjaan dapat dibaca dari kartu tanpa membuka tugas.
- `WORKSHEET 8` dan `WORKSHEET 10` dapat dibedakan dari nomor, judul, topik, dan kelas.
- Pencarian angka `1` tidak lagi ikut mencocokkan 10, 11, atau 12.
- Kembali dari detail tidak lagi menghapus pencarian, filter, atau posisi gulir.
- Modal dan drawer tidak lagi membocorkan fokus ke latar aplikasi.

### Catatan

- Tidak ada perubahan yang dapat diverifikasi pada data pengguna nyata; seluruh data adalah contoh.
- Tidak ada klaim bahwa prototipe telah diuji dengan pengguna sungguhan atau pembaca layar nyata.

---

## [1.0.0] — 2026-12-18

### Ditambahkan

- Tahap PRD: rumusan masalah, persona, lingkup, dan data contoh untuk prototipe Google Classroom.
- Belum ada antarmuka, logika, atau tes pada tahap ini.

---

## Format Entri

- **Ditambahkan** untuk fitur baru.
- **Diubah** untuk perubahan perilaku yang sudah ada.
- **Diperbaiki** untuk perbaikan bug.
- **Dihapus** untuk fitur yang dihapus.
- **Keamanan** untuk perbaikan kerentanan.
- **Catatan** untuk konteks yang tidak mengubah kode.

Setiap entri harus merujuk pada perilaku yang dapat diverifikasi. Jangan mencatat fitur yang belum diimplementasikan.
