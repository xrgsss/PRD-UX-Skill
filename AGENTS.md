# AGENTS.md — Aturan Kerja Agent

**Proyek:** Indeks Tugas (konsep tidak resmi untuk Google Classroom web)
**Tahap:** Prototipe statis, PRD + UX-Skill
**Bahasa produk:** Indonesia
**Versi:** 1.1.0

---

## 1. Sumber Kebenaran

Baca dokumen berikut sebelum mengubah kode, dalam urutan prioritas:

1. `README.md` — PRD: masalah, kebutuhan, lingkup, data contoh.
2. `UX-SPEC.md` — layar, susunan, state, inventaris teks.
3. `INTERACTION-SPEC.md` — state aplikasi, event, keyboard, fokus, aturan pencarian.
4. `DESIGN-SYSTEM.md` — token, tipografi, komponen, larangan visual.
5. `ACCEPTANCE-CRITERIA.md` — kriteria uji dan bukti.
6. `CHANGELOG.md` — riwayat perubahan.

Jika dua dokumen bertentangan:

- Jangan diam-diam memilih salah satu.
- Tunjukkan konflik dan tanyakan kepada pengguna.
- Setelah keputusan diambil, perbarui dokumen yang kalah dan catat di `CHANGELOG.md`.

Jangan menambah fitur, layar, atau komponen yang tidak ada di dokumen.

---

## 2. Stack

- HTML5, CSS vanilla, JavaScript vanilla klasik (bukan ES module di kode aplikasi).
- Tanpa framework, tanpa library UI, tanpa build step.
- Tanpa backend, API, autentikasi, atau penyimpanan.
- Tanpa CDN, font web, ikon eksternal, atau aset jaringan.
- `data.js` dan `core.js` memakai pola UMD agar dapat dimuat sebagai skrip biasa di browser dan diimpor `require` oleh tes Node.
- Data contoh statis di `js/data.js`.
- Satu-satunya dependensi adalah `playwright` sebagai `devDependency` untuk E2E. Dependensi runtime harus tetap nol.

---

## 3. Struktur Folder

```text
.
├─ index.html            Shell markup, sprite ikon SVG, dialog, live region
├─ styles.css            Token, komponen, breakpoint, reduced motion
├─ js/
│  ├─ data.js            Kelas, 17 tugas, tanggal acuan
│  ├─ core.js            Logika murni tanpa DOM
│  └─ app.js             State, render, event, fokus, navigasi
├─ tests/
│  ├─ core.test.js       Tes unit node:test
│  └─ e2e.mjs            Tes Playwright + server statis internal
├─ package.json
├─ README.md
├─ UX-SPEC.md
├─ INTERACTION-SPEC.md
├─ DESIGN-SYSTEM.md
├─ ACCEPTANCE-CRITERIA.md
├─ AGENTS.md
└─ CHANGELOG.md
```

Aturan:

- `js/core.js` tidak boleh menyentuh DOM, `window`, atau `document`. Fungsi harus murni dan dapat diuji Node.
- `js/app.js` menangani render, state, event, fokus, dan navigasi.
- `index.html` hanya berisi shell, sprite ikon, dialog, dan pemuatan tiga skrip dengan `defer`.
- Jangan menambah folder `components/`, `build/`, atau `dist/` tanpa memperbarui spesifikasi.
- Jangan memindahkan data contoh keluar dari `js/data.js`.

---

## 4. Cara Menjalankan

### 4.1 Langsung dari berkas

Buka `index.html`. Seluruh fitur berjalan tanpa server karena tidak ada modul ES dan tidak ada `fetch`.

### 4.2 Server statis

```bash
npm start
```

Perintah menjalankan `python -m http.server 8000`. Buka `http://localhost:8000`.

Alternatif Windows:

```bash
py -m http.server 8000
```

### 4.3 Tes

```bash
npm install                 # sekali, memasang Playwright
npx playwright install chromium
npm test                    # 32 tes unit
npm run test:e2e            # 24 tes browser
```

- Tes harus deterministik.
- Jangan memakai jaringan, jam sistem, atau `Math.random()`.
- Tanggal acuan tetap `2026-12-18` di `js/data.js`.
- E2E memulai server statisnya sendiri pada port acak; jangan mengandalkan port tetap.

---

## 5. Aturan Implementasi

### 5.1 Lingkup

- Layar penuh: L1 Beranda, L2 Semua Tugas, L3 Kelas, L4 Detail Tugas.
- Pratinjau (L5) adalah dialog modal di atas layar aktif, bukan layar atau rute terpisah.
- Hover preview adalah tooltip, bukan pengganti informasi di kartu.
- Jangan menambah login, pengaturan, notifikasi, unggah, pengumpulan, penilaian, kalender, atau profil.
- Jangan menambah dark mode, multibahasa, atau onboarding.
- Jangan menambah routing URL atau integrasi History API tanpa memperbarui PRD dan kriteria.

### 5.2 Data

- Tepat 3 kelas dan 17 tugas (12 aktif, 5 selesai) agar angka statistik dan tes tetap stabil.
- Wajib ada `WORKSHEET 1` sebagai tugas selesai, `WORKSHEET 8` di tiga kelas, dan `WORKSHEET 10` di dua kelas.
- Wajib ada minimal satu tugas tanpa nomor (`Kuis Akhir Semester`, `Rangkuman Validitas dan Reliabilitas`).
- Setiap tugas wajib memiliki `topic`, `summary`, `description`, `instructions`, `deliverables`, dan `rubric` dengan total bobot 100%.
- Semua tanggal memakai format ISO `YYYY-MM-DD`.
- Jangan memakai nama pengguna nyata, NIM, email, atau data pribadi.
- Jangan mengubah data contoh untuk membuat tes lulus. Perbaiki tes atau kode.

### 5.3 Logika Inti (`js/core.js`)

Fungsi yang sudah ada dan harus dipertahankan:

| Fungsi | Tanggung jawab |
| --- | --- |
| `normalizeText(value)` | Trim, rapikan spasi, lowercase, hapus diakritik |
| `parseAssignmentTitle(title)` | Kembalikan `{ hasNumber, number, numberLabel, coreName, subtitle, fullTitle }` |
| `formatDate(isoDate)` | Format tanggal Indonesia deterministik |
| `getDeadlineMeta(task, today)` | `{ dueLabel, relativeLabel, tone, days, isPast, isDone }` |
| `getPeriodBucket(task, today)` | `past`, `upcoming` (0–7 hari), atau `later` |
| `splitAssignments(tasks)` | Pisahkan `{ active, old }` dengan urutan tetap |
| `getStats(tasks, today)` | `{ total, active, completed, overdue, dueSoon, later }` |
| `getUpcoming(tasks, today, limit)` | Tugas aktif yang belum lewat, urut tanggal |
| `searchTasks(tasks, query, options)` | Pencarian token AND pada nomor/judul/nama inti/subjudul/topik/kelas |
| `filterTasks(tasks, filters, options)` | Gabungkan query, status, periode, kelas |
| `queryTaskBrowser(tasks, filters, options)` | Hasil lengkap + hitungan + flag `isFiltered` |
| `buildTaskCardModel(task, options)` | Model tampilan kartu termasuk fallback nomor |
| `withStatusOverrides(tasks, overrides)` | Salinan baru dengan status efektif; data asli tidak berubah |
| `describeFilters(filters)` | Ringkasan filter aktif untuk live region |

Ketentuan:

- `parseAssignmentTitle` tidak boleh mengarang nomor. Angka 4 digit bukan nomor tugas.
- Judul tanpa nomor: `hasNumber = false`, `number = null`, `coreName = title`, `subtitle = ""`.
- Token angka murni hanya cocok dengan nomor yang sama persis.
- Token teks mencocokkan substring pada judul, nama inti, subjudul, topik, dan nama kelas.
- Semua token harus cocok (AND).
- Urutan hasil mempertahankan urutan data.
- Filter yang tidak dikenal dinormalisasi menjadi `all`.

### 5.4 Render (`js/app.js`)

- Semua teks dinamis wajib melewati `escapeHtml` sebelum masuk `innerHTML`.
- Gunakan event delegation pada `#app` dan `document`; jangan memasang listener per kartu.
- State terpusat: `view`, `classId`, `query`, `status`, `period`, `overrides`, `detailTaskId`, `detailOrigin`, `oldOpen`, `sidebarOpen`, `preview`.
- Render ulang daftar setelah perubahan state; jangan merender ulang seluruh halaman bila hanya daftar berubah.
- Jangan menghapus query atau filter saat berpindah layar.
- Jangan mereset status lipatan saat membuka atau menutup modal.
- Simpan `scrollY` sebelum membuka detail dan pulihkan pada frame berikutnya.
- Fokus harus dipindahkan secara sadar setelah render ulang; jangan biarkan fokus jatuh ke `body`.

### 5.5 Aksesibilitas

- Gunakan elemen semantik: `<button>`, `<a>`, `<input>`, `<form role="search">`, `<details>`.
- Kartu tugas adalah satu `<button>` tanpa kontrol bersarang.
- Setiap input memiliki label (boleh `sr-only`).
- Modal: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, fokus awal, focus trap, Escape.
- Drawer: `aria-expanded`, `aria-controls`, focus trap, Escape, kunci gulir.
- Latar aplikasi diberi `inert` saat modal atau drawer terbuka.
- Fokus dikembalikan ke pemicu setelah modal ditutup, kecuali saat pindah ke detail.
- Jangan menghapus outline fokus.
- Status memakai teks dan ikon, bukan warna saja.
- Hormati `prefers-reduced-motion`.
- Jangan memakai `aria-hidden` pada elemen yang masih dapat difokuskan.

### 5.6 Gaya

- Token warna, tipografi, spasi, radius, dan bayangan mengikuti `DESIGN-SYSTEM.md`.
- Jangan memakai font atau ikon eksternal; tambahkan simbol ke sprite SVG di `index.html`.
- Jangan memakai logo atau warna merek Google.
- Jangan memakai gradien dekoratif, animasi loop, parallax, atau auto-carousel.
- Jangan memakai emoji sebagai ikon antarmuka.
- Jangan menyembunyikan informasi penting di balik hover saja.

---

## 6. Larangan

- Jangan mengklaim prototipe sebagai fitur resmi Google.
- Jangan menyalin kode, aset, atau teks dari proyek lain.
- Jangan menambahkan dependensi runtime atau layanan eksternal.
- Jangan menambahkan backend, database, API, analytics, atau pelacakan.
- Jangan menambahkan data pribadi.
- Jangan menandai kriteria `Lulus` tanpa bukti pengujian yang benar-benar dijalankan.
- Jangan mengubah dokumen spesifikasi agar sesuai implementasi tanpa mencatat perubahan.
- Jangan menghapus atau menimpa dokumen yang sudah ada tanpa membaca isinya lebih dulu.
- Jangan meninggalkan skrip debug di `tests/`.

---

## 7. Pengujian

### 7.1 Tes unit (`tests/core.test.js`)

Wajib mencakup:

- Integritas data: 3 kelas, 17 tugas, id unik, `classId` valid, tanggal ISO valid, status hanya `Aktif`/`Selesai`, rubrik 100%.
- `WORKSHEET 1` ada sebagai tugas selesai.
- Parsing nomor: `WORKSHEET 8` vs `WORKSHEET 10`, pemisah `-`/`|`, judul tanpa nomor, angka 4 digit.
- Format tanggal Indonesia dan label relatif (terlambat, hari ini, besok, dekat, jauh).
- Batas periode: sudah lewat, 7 hari ke depan, lebih dari 7 hari.
- Pengurutan aktif (tenggat naik) dan selesai (tenggat turun).
- `getUpcoming` mengembalikan 4 tugas yang benar.
- Statistik `12/5/6/5/1` dan hitungan per kelas.
- Pencarian: `WORKSHEET 8` = 3, `WORKSHEET 10` = 2, `1` = 1, nama kelas, topik, multi-token AND, query kosong.
- Filter status, periode, dan kombinasi kelas + query + periode + status.
- Normalisasi filter tidak dikenal.
- `withStatusOverrides` tidak memutasi data asli.
- Model kartu dan `describeFilters`.

### 7.2 Tes E2E (`tests/e2e.mjs`)

Wajib mencakup:

- Render Beranda: statistik, 3 kartu kelas, 4 tenggat, 12 kartu aktif.
- Pola tenggat pada setiap kartu dan label relatif.
- Pencarian lintas kelas beserta jumlah hasil.
- Pembeda `WORKSHEET 8`/`WORKSHEET 10` dan ketepatan `WORKSHEET 1`.
- Pencarian nama kelas, query kosong, empty state, dan tombol contoh.
- Filter status/periode dan reset.
- Modal: fokus masuk, Tab terkurung, Escape, klik latar, pemulihan fokus.
- Kembali dari detail dan dari kelas: query, hasil, `scrollY` (toleransi 80 px).
- Enter dari detail membuka L2.
- Perubahan status dari detail dan dampaknya pada statistik.
- Hover 420 ms dan fokus keyboard.
- Drawer 768 px, Escape, `aria-expanded`.
- Pintasan `/` dan tombol hapus pencarian.
- Luapan horizontal pada 1280/1024/768/375/320 px.
- Penumpukan layout sempit.
- Audit nama aksesibel dan penanganan tombol.
- Judul dokumen per layar.
- Mode `file://`.
- Ringkasan akhir: 0 console error, 0 page error, 0 permintaan eksternal, 0 permintaan gagal.

### 7.3 Pelaporan

- Laporkan hasil persis seperti keluaran tes: jumlah lulus, jumlah gagal, dan nama tes yang gagal.
- Jangan mengklaim lulus berdasarkan asumsi atau pembacaan kode.
- Aspek yang belum diuji dicatat di bagian "Celah Verifikasi yang Diakui" pada `ACCEPTANCE-CRITERIA.md`.

---

## 8. Definisi Selesai

- Tujuh dokumen wajib ada dan konsisten dengan perilaku nyata: `README.md`, `CHANGELOG.md`, `ACCEPTANCE-CRITERIA.md`, `AGENTS.md`, `DESIGN-SYSTEM.md`, `INTERACTION-SPEC.md`, `UX-SPEC.md`.
- Empat layar penuh dan satu dialog berfungsi serta saling terhubung.
- Setiap kartu menampilkan nomor (jika ada), judul, topik, ringkasan, tenggat, label relatif, kelas, dan status.
- Pencarian, filter, reset, pratinjau, detail, kembali, dan ubah status berfungsi.
- `npm test` dan `npm run test:e2e` lulus tanpa error konsol.
- Tidak ada tombol dekoratif.
- Tidak ada luapan horizontal pada 320–1280 px.
- `CHANGELOG.md` mencatat perubahan versi terakhir.
- Tidak ada klaim resmi Google.
