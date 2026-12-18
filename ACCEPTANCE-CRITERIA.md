# ACCEPTANCE-CRITERIA — Indeks Tugas

Kriteria penerimaan prototipe Indeks Tugas. Setiap kriteria ditulis agar dapat diuji tanpa menafsirkan maksud. Kolom **Bukti** merujuk pada tes otomatis yang benar-benar dijalankan atau pemeriksaan terukur yang benar-benar dilakukan.

---

## 1. Cara Membaca

- **ID:** `AC-xx`, unik dan stabil.
- **Prioritas:** P0 wajib, P1 penting, P2 pendukung.
- **Format:** Given/When/Then.
- **Status:** `Lulus` berarti diverifikasi oleh tes otomatis atau pengukuran pada 18 Desember 2026. `Lulus (manual)` berarti diperiksa langsung di browser tanpa otomatisasi. `Belum` berarti tidak diklaim.
- **Toleransi:** kecuali dinyatakan lain, perbandingan teks mengabaikan spasi awal/akhir dan peka huruf besar/kecil hanya bila disebutkan.

Perintah verifikasi:

```bash
npm test
npm run test:e2e
```

Hasil acuan:

```text
Unit : 32 lulus, 0 gagal
E2E  : 24 lulus, 0 gagal
Konsol: 0 error
Permintaan eksternal: 0
Permintaan gagal: 0
```

## 2. Kartu dan Identitas Tugas

### AC-01 — Tenggat tampil pada setiap kartu

**Prioritas:** P0 · **Terkait:** FR-01, UX-01

**Given** daftar tugas ditampilkan di Beranda, Semua Tugas, atau kelas
**When** pengguna melihat satu kartu
**Then** kartu menampilkan teks `Tenggat <tanggal> <tahun>, <jam>` dengan format Indonesia, misalnya `Tenggat 18 Des 2026, 23.59`.

**Bukti:** E2E `Beranda menampilkan statistik, kelas, tenggat, dan 12 kartu aktif` memeriksa 12 kartu dengan pola `/^Tenggat .+2026, \d{2}\.\d{2}$/`. **Status: Lulus.**

### AC-02 — Label tenggat relatif akurat

**Prioritas:** P0 · **Terkait:** FR-01, UX-01

**Given** tanggal acuan `2026-12-18`
**When** kartu tugas aktif dirender
**Then** tugas dengan tenggat sebelum acuan menampilkan `Terlambat N hari`; tepat pada acuan menampilkan `Hari ini`; satu hari setelah acuan menampilkan `Besok`; 2–3 hari menampilkan `N hari lagi`; lebih dari 3 hari menampilkan `N hari lagi` dengan nada netral; tugas selesai tidak menampilkan label relatif.

**Bukti:** Tes unit `tenggat: label relatif untuk terlambat, hari ini, besok, dekat, dan jauh` dan E2E `Label tenggat relatif muncul untuk terlambat, hari ini, dan segera`. **Status: Lulus.**

### AC-03 — Status tampil dan dapat dibedakan

**Prioritas:** P0 · **Terkait:** FR-02, UX-02

**Given** kartu tugas aktif atau selesai
**When** kartu dirender
**Then** kartu memiliki pill teks `Aktif` atau `Selesai`; pill aktif berwarna biru muda, pill selesai berwarna hijau muda; status juga tersedia pada atribut `data-status` kartu.

**Bukti:** E2E memeriksa teks pill pada 12 kartu dan `data-status` pada kartu setelah perubahan status; tes unit memeriksa model kartu. **Status: Lulus.**

### AC-04 — Topik dan ringkasan tampil di kartu

**Prioritas:** P0 · **Terkait:** FR-03, UX-03

**Given** kartu tugas
**When** kartu dirender
**Then** kartu memuat baris `Topik <nama topik>` dan ringkasan minimal 20 karakter, dipotong maksimal dua baris secara visual.

**Bukti:** E2E memeriksa `/^Topik\s+\S/` dan panjang ringkasan >20 pada 12 kartu. **Status: Lulus.**

### AC-05 — WORKSHEET 8 dan WORKSHEET 10 dapat dibedakan

**Prioritas:** P0 · **Terkait:** FR-04, UX-04

**Given** pengguna mencari `WORKSHEET 8`
**When** hasil dirender
**Then** muncul tepat 3 tugas, semuanya berlencana `8`, dengan tiga judul berbeda dari tiga kelas berbeda.

**Given** pengguna mencari `WORKSHEET 10`
**When** hasil dirender
**Then** muncul tepat 2 tugas, semuanya berlencana `10`, mencakup `Evaluasi Heuristik` dan `Transaksi dan Isolasi`.

**Bukti:** E2E `WORKSHEET 8 dan WORKSHEET 10 dapat dibedakan`; tes unit `cari: WORKSHEET 8 …`. **Status: Lulus.**

### AC-06 — WORKSHEET 1 tidak tertukar dengan 10/11/12

**Prioritas:** P0 · **Terkait:** FR-04, FR-06, UX-04

**Given** pengguna mencari `WORKSHEET 1`
**When** hasil dirender
**Then** muncul tepat 1 tugas: `WORKSHEET 1: Pengenalan Rekayasa Interaksi` dengan lencana `1`.

**Given** pengguna mencari `1`
**When** hasil dirender
**Then** hanya tugas bernomor 1 yang muncul; 10, 11, dan 12 tidak ikut.

**Bukti:** E2E `WORKSHEET 1 dapat ditemukan dan nomor tidak tertukar dengan 10/11/12`; tes unit `parse` dan `cari`. **Status: Lulus.**

### AC-07 — Tugas tanpa nomor tetap terbaca

**Prioritas:** P2 · **Terkait:** FR-04

**Given** tugas `Kuis Akhir Semester` dan `Rangkuman Validitas dan Reliabilitas`
**When** kartu dirender
**Then** tidak ada lencana nomor; judul lengkap menjadi identitas utama; pencarian teks tetap menemukannya.

**Bukti:** Tes unit `parse: judul tanpa nomor …` dan `model kartu: fallback judul tanpa nomor`. **Status: Lulus.**

### AC-08 — Kartu adalah satu target aksesibel

**Prioritas:** P1 · **Terkait:** FR-01, NFR-07

**Given** kartu tugas
**When** diperiksa
**Then** elemen akar adalah `<button type="button">` dengan `aria-haspopup="dialog"` dan `aria-label` yang menyebut judul, kelas, topik, tenggat, dan status.

**Bukti:** Pemeriksaan markup dan E2E audit tombol. **Status: Lulus (manual + otomatis).**

## 3. Pencarian

### AC-09 — Pencarian menyaring lintas kelas

**Prioritas:** P0 · **Terkait:** FR-05, UX-05

**Given** pengguna berada di Beranda atau Semua Tugas
**When** mengetik `worksheet`
**Then** daftar menyaring menjadi 15 tugas (10 aktif, 5 selesai) dan ringkasan menyebut `15 tugas` serta `10 aktif, 5 selesai`.

**Bukti:** E2E `Pencarian teks menyaring lintas kelas dan menampilkan jumlah hasil`. **Status: Lulus.**

### AC-10 — Semua token harus cocok

**Prioritas:** P1 · **Terkait:** FR-06

**Given** query terdiri dari beberapa kata
**When** pencocokan dilakukan
**Then** tugas hanya lolos jika setiap token cocok pada nomor, judul, nama inti, subjudul, topik, atau nama kelas.

**Bukti:** Tes unit `cari: token angka cocok persis, sehingga 1 tidak mencocokkan 10, 11, atau 12` dan `cari: tidak peka huruf besar/kecil, spasi berlebih, dan multi-token AND`. **Status: Lulus.**

### AC-11 — Pencarian nama kelas

**Prioritas:** P1 · **Terkait:** FR-05

**Given** pengguna mencari `basis data`
**When** hasil dirender
**Then** muncul 5 tugas dan seluruhnya berasal dari kelas `Basis Data Lanjut`.

**Bukti:** E2E `Pencarian nama kelas dan pencarian kosong berperilaku benar`. **Status: Lulus.**

### AC-12 — Query tanpa hasil menampilkan empty state

**Prioritas:** P1 · **Terkait:** FR-20

**Given** pengguna mencari `zzzz`
**When** tidak ada tugas yang cocok
**Then** muncul satu empty state dengan H3 `Tidak ada tugas yang cocok`, penjelasan yang menyebut query, tombol `Reset pencarian & filter`, dan dua tombol contoh.

**Bukti:** E2E memeriksa jumlah empty state, teks H3, dan fungsi tombol contoh. **Status: Lulus.**

### AC-13 — Tombol contoh menerapkan pencarian

**Prioritas:** P1 · **Terkait:** FR-20

**Given** empty state terbuka
**When** pengguna mengklik `Coba “WORKSHEET 8”`
**Then** kolom pencarian berisi `WORKSHEET 8`, daftar menampilkan 3 hasil, dan empty state hilang.

**Bukti:** E2E `Tombol contoh pada keadaan kosong menerapkan pencarian`. **Status: Lulus.**

### AC-14 — Enter dari layar lain membuka Semua Tugas

**Prioritas:** P1 · **Terkait:** FR-16

**Given** pengguna berada di halaman detail
**When** mengetik `matriks` lalu menekan Enter
**Then** layar Semua Tugas terbuka dengan query `matriks` dan tepat 1 hasil: `WORKSHEET 8: Matriks Penelitian`.

**Bukti:** E2E `Enter pada pencarian dari halaman detail membuka Semua Tugas`. **Status: Lulus.**

### AC-15 — Pintasan `/` memfokuskan pencarian

**Prioritas:** P2 · **Terkait:** FR-18

**Given** fokus tidak berada di input, textarea, select, atau elemen yang dapat diedit
**When** pengguna menekan `/`
**Then** fokus berpindah ke `#search-input` dan teks yang ada terseleksi.

**Bukti:** E2E `Garis miring memfokuskan kolom pencarian`. **Status: Lulus.**

### AC-16 — Tombol hapus mengosongkan pencarian

**Prioritas:** P1 · **Terkait:** FR-05

**Given** kolom pencarian berisi `worksheet`
**When** pengguna mengklik tombol hapus
**Then** kolom kosong, tombol hapus tersembunyi, dan daftar kembali menampilkan 12 kartu aktif.

**Bukti:** E2E `Tombol bersihkan pencarian mengosongkan input dan hasil`. **Status: Lulus.**

## 4. Filter

### AC-17 — Filter status menyaring dengan benar

**Prioritas:** P1 · **Terkait:** FR-07, UX-06

**Given** pengguna berada di Semua Tugas tanpa filter
**When** memilih status `Selesai`
**Then** muncul 5 kartu dan seluruh `data-status` bernilai `Selesai`.

**Bukti:** E2E `Filter status dan periode menyaring daftar Semua Tugas`. **Status: Lulus.**

### AC-18 — Filter periode menyaring dengan benar

**Prioritas:** P1 · **Terkait:** FR-07

**Given** pengguna memilih status `Aktif` dan periode `Sudah lewat`
**When** daftar dirender
**Then** muncul 6 kartu dan seluruhnya memiliki pill `Terlambat N hari`.

**Given** pengguna memilih status `all` dan periode `Lebih dari 7 hari`
**When** daftar dirender
**Then** muncul 1 kartu: `WORKSHEET 12: Laporan Evaluasi`.

**Bukti:** E2E yang sama. **Status: Lulus.**

### AC-19 — Reset memulihkan kontrol dan daftar

**Prioritas:** P1 · **Terkait:** FR-08

**Given** filter status `Selesai` aktif dan tombol reset terlihat
**When** pengguna mengklik `Reset filter`
**Then** nilai status dan periode kembali `all`, daftar menampilkan 12 tugas aktif, ringkasan menyebut `12 tugas aktif`, dan tombol reset tersembunyi.

**Bukti:** E2E `Reset filter memulihkan seluruh daftar dan nilai kontrol`. **Status: Lulus.**

## 5. Pratinjau dan Detail

### AC-20 — Modal pratinjau dapat dibuka dan memuat identitas tugas

**Prioritas:** P1 · **Terkait:** FR-09

**Given** kartu tugas
**When** pengguna mengklik kartu
**Then** modal terbuka dengan `role="dialog"`, `aria-modal="true"`, judul yang sama dengan kartu, serta metadata kelas, topik, tenggat, bobot, dan status.

**Bukti:** E2E `Pratinjau modal: fokus masuk, Tab terkurung, Escape menutup dan fokus kembali`. **Status: Lulus.**

### AC-21 — Fokus terkurung di modal

**Prioritas:** P0 · **Terkait:** NFR-07, FR-09

**Given** modal terbuka dan fokus berada di panel
**When** pengguna menekan Tab delapan kali
**Then** fokus tidak pernah keluar dari `#preview-panel`.

**Bukti:** E2E yang sama, 8 iterasi Tab. **Status: Lulus.**

### AC-22 — Modal dapat ditutup dengan tiga cara

**Prioritas:** P1 · **Terkait:** FR-09

**Given** modal terbuka
**When** pengguna menekan Escape, mengklik `Tutup`, atau mengklik latar dialog
**Then** modal tertutup; untuk Escape dan `Tutup`, fokus kembali ke kartu pemicu.

**Bukti:** E2E `Pratinjau modal …` dan `Klik latar dialog menutup pratinjau`. **Status: Lulus.**

### AC-23 — Detail menampilkan konten lengkap

**Prioritas:** P1 · **Terkait:** FR-11

**Given** pengguna menekan `Buka tugas`
**When** layar detail dirender
**Then** tampil H1 judul, topik, tenggat, status, deskripsi, instruksi bernomor, `Yang dikumpulkan`, rubrik dengan total bobot 100%, dan ringkasan metadata.

**Bukti:** Pemeriksaan manual dan tes unit yang memastikan setiap tugas memiliki instruksi, deliverable, dan rubrik 100%. **Status: Lulus.**

### AC-24 — Kembali mempertahankan konteks dan gulir

**Prioritas:** P0 · **Terkait:** FR-12, UX-08

**Given** pengguna mencari `worksheet`, menggulir daftar, membuka pratinjau, lalu membuka detail
**When** menekan `Kembali ke daftar tugas`
**Then** layar Beranda terbuka, kolom pencarian berisi `worksheet`, daftar berisi 15 hasil, kartu asal masih ada, dan posisi gulir berbeda kurang dari 80 px dari posisi sebelum membuka detail.

**Bukti:** E2E `Kembali dari detail mempertahankan pencarian, hasil, dan posisi gulir`. **Status: Lulus.**

### AC-25 — Kembali dari kelas memulihkan kelas

**Prioritas:** P1 · **Terkait:** FR-12, FR-15

**Given** pengguna membuka kelas Basis Data Lanjut, mencari `kueri`, lalu membuka detail
**When** menekan kembali
**Then** layar kelas Basis Data Lanjut terbuka dengan query `kueri` dan 1 hasil.

**Bukti:** E2E `Kembali dari detail kelas mengembalikan halaman kelas dan pencariannya`. **Status: Lulus.**

### AC-26 — Teks konteks kembali akurat

**Prioritas:** P2 · **Terkait:** FR-12

**Given** detail dibuka dari Beranda dengan pencarian aktif
**When** detail dirender
**Then** teks konteks menyebut `Beranda` dan `pencarian dan filter dipertahankan`.

**Bukti:** E2E memeriksa `#back-context`. **Status: Lulus.**

## 6. Status Pengerjaan

### AC-27 — Status dapat diubah dan bertahan selama sesi

**Prioritas:** P1 · **Terkait:** FR-13

**Given** detail tugas aktif `WORKSHEET 8: Kueri Lanjutan`
**When** pengguna mengklik `Tandai selesai`
**Then** tombol berubah menjadi `Aktifkan kembali`, ringkasan menampilkan `Selesai`, toast muncul, dan setelah kembali kartu memiliki `data-status="Selesai"` serta statistik berubah dari `12/6/5/5` menjadi `11/5/5/6`.

**Bukti:** E2E `Status dapat diubah dari detail dan bertahan selama sesi`. **Status: Lulus.**

### AC-28 — Data asli tidak berubah

**Prioritas:** P0 · **Terkait:** FR-13

**Given** pengguna mengubah status beberapa tugas
**When** halaman dimuat ulang
**Then** seluruh data kembali ke status awal; `data.js` tidak termutasi selama sesi.

**Bukti:** Tes unit `status: menandai tugas selesai mengubah filter, statistik, dan urutan tanpa mutasi data asli`; pemeriksaan manual muat ulang. **Status: Lulus (manual + unit).**

## 7. Hover dan Fokus

### AC-29 — Hover menampilkan pratinjau singkat

**Prioritas:** P2 · **Terkait:** FR-10, UX-07

**Given** perangkat cocok dengan `(hover: hover) and (pointer: fine)`
**When** pointer berada di kartu selama 420 ms
**Then** tooltip muncul dengan judul kartu, deskripsi, tenggat, status, dan bobot.

**Bukti:** E2E `Hover dan fokus kartu menampilkan pratinjau singkat` menunggu `#hover-preview:not([hidden])`. **Status: Lulus.**

### AC-30 — Tooltip hilang saat pointer keluar atau Escape

**Prioritas:** P2 · **Terkait:** FR-10

**Given** tooltip terlihat
**When** pointer pindah ke luar kartu atau pengguna menekan Escape
**Then** tooltip tersembunyi.

**Bukti:** E2E yang sama. **Status: Lulus.**

### AC-31 — Fokus keyboard memunculkan tooltip

**Prioritas:** P2 · **Terkait:** FR-10, NFR-07

**Given** kartu menerima fokus melalui keyboard
**When** fokus masuk
**Then** tooltip muncul tanpa menunggu 420 ms dan dapat ditutup dengan Escape.

**Bukti:** E2E yang sama. **Status: Lulus.**

## 8. Navigasi dan Sidebar

### AC-32 — Sidebar menjadi drawer pada lebar sempit

**Prioritas:** P1 · **Terkait:** FR-17

**Given** viewport 768 px
**When** halaman dimuat
**Then** sidebar tersembunyi di luar layar, tombol menu terlihat, dan membuka menu memindahkan fokus ke tombol tutup serta mengunci gulir body.

**Bukti:** E2E `Sidebar menjadi drawer pada 768 px dan dapat ditutup dengan Escape`. **Status: Lulus.**

### AC-33 — Drawer dapat ditutup dengan Escape

**Prioritas:** P1 · **Terkait:** FR-17, FR-18

**Given** drawer terbuka
**When** pengguna menekan Escape
**Then** drawer tertutup, `aria-expanded` menjadi `false`, fokus kembali ke tombol menu, dan gulir body aktif kembali.

**Bukti:** E2E yang sama. **Status: Lulus.**

### AC-34 — Judul dokumen mengikuti layar

**Prioritas:** P2 · **Terkait:** FR-19

**Given** pengguna berpindah layar
**When** layar berubah
**Then** judul tab menjadi `Beranda | Indeks Tugas`, `Semua Tugas | Indeks Tugas`, `<Nama Kelas> | Indeks Tugas`, atau `<Judul Tugas> | Indeks Tugas`.

**Bukti:** E2E `Judul dokumen mengikuti layar yang aktif`. **Status: Lulus.**

## 9. Responsif dan Kualitas

### AC-35 — Tidak ada luapan horizontal

**Prioritas:** P0 · **Terkait:** NFR-05

**Given** viewport 1280, 1024, 768, 375, dan 320 px
**When** Beranda dirender
**Then** `document.documentElement.scrollWidth ≤ viewport + 1`, tidak ada elemen terlihat yang melewati tepi kanan, dan 12 kartu tetap berada di dalam viewport dengan tinggi >80 px.

**Bukti:** E2E `Tidak ada luapan horizontal pada 1280/1024/768/375/320 px`. **Status: Lulus.**

### AC-36 — Layout sempit menumpuk judul dan tenggat

**Prioritas:** P1 · **Terkait:** NFR-05

**Given** viewport 375 px
**When** kartu dirender
**Then** chip tenggat berada di bawah judul (tidak bertumpuk), kolom pencarian >180 px, tombol `Cari` tersembunyi, dan tombol menu terlihat.

**Bukti:** E2E `Tata letak sempit menumpuk judul dan tenggat serta menyembunyikan tombol Cari`. **Status: Lulus.**

### AC-37 — Semua tombol memiliki nama dan aksi

**Prioritas:** P0 · **Terkait:** NFR-07

**Given** daftar dengan pencarian aktif
**When** semua tombol terlihat diaudit
**Then** setiap tombol memiliki nama aksesibel dan memiliki `data-action`, bertipe `submit`, atau termasuk tombol khusus (`search-clear`, `sidebar-toggle`).

**Bukti:** E2E `Semua tombol terlihat memiliki nama aksesibel dan penanganan`, >20 tombol. **Status: Lulus.**

### AC-38 — Tidak ada error konsol atau aset eksternal

**Prioritas:** P0 · **Terkait:** NFR-01, NFR-02

**Given** seluruh rangkaian E2E dijalankan
**When** pengujian selesai
**Then** tidak ada console error, page error, permintaan eksternal, atau permintaan gagal.

**Bukti:** Ringkasan E2E: `Console error: 0`, `Permintaan eksternal: 0`, `Permintaan gagal: 0`. **Status: Lulus.**

### AC-39 — Berjalan dari `file://`

**Prioritas:** P1 · **Terkait:** NFR-03

**Given** `index.html` dibuka langsung dari sistem berkas
**When** halaman dimuat
**Then** Beranda tampil, kartu tugas dirender, dan tidak ada page error.

**Bukti:** E2E `Halaman berjalan dari file:// tanpa server`. **Status: Lulus.**

### AC-40 — Kontras teks memadai

**Prioritas:** P1 · **Terkait:** NFR-04

**Given** pasangan warna teks/latar yang dipakai
**When** rasio kontras dihitung
**Then** semua sampel ≥4.5:1; sampel terukur berada pada rentang 5.52:1–16.38:1.

**Bukti:** Perhitungan WCAG pada 13 pasangan warna di [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md). **Status: Lulus.**

### AC-41 — Gerak dapat dikurangi

**Prioritas:** P2 · **Terkait:** NFR-08

**Given** `prefers-reduced-motion: reduce`
**When** halaman dipakai
**Then** animasi dan transisi dipangkas dan gulir halus menjadi langsung.

**Bukti:** Aturan CSS `@media (prefers-reduced-motion: reduce)`; tidak ada tes otomatis khusus. **Status: Lulus (manual).**

### AC-42 — Data contoh konsisten

**Prioritas:** P0 · **Terkait:** FR-01–FR-04

**Given** data contoh
**When** divalidasi
**Then** terdapat 3 kelas dan 17 tugas, semua id unik, semua `classId` valid, semua tanggal ISO valid, semua status hanya `Aktif` atau `Selesai`, dan setiap tugas memiliki topik, ringkasan, deskripsi, instruksi, deliverable, serta rubrik berjumlah 100%.

**Bukti:** 4 tes unit `data: …`. **Status: Lulus.**

## 10. Keterlacakan Temuan → Kebutuhan → Kriteria

| Temuan | Kebutuhan | Kriteria |
| --- | --- | --- |
| UX-01 Tenggat tidak tampil | FR-01 | AC-01, AC-02 |
| UX-02 Status tidak terlihat | FR-02 | AC-03, AC-27 |
| UX-03 Topik/ringkasan tidak ada | FR-03 | AC-04 |
| UX-04 WORKSHEET 8 vs 10 | FR-04, FR-06 | AC-05, AC-06, AC-07 |
| UX-05 Pencarian tidak menonjol | FR-05, FR-18 | AC-09, AC-11, AC-15, AC-16 |
| UX-06 Tidak ada filter | FR-07, FR-08 | AC-17, AC-18, AC-19 |
| UX-07 Tidak ada pratinjau cepat | FR-09, FR-10 | AC-20–AC-22, AC-29–AC-31 |
| UX-08 Kembali kehilangan konteks | FR-12 | AC-24, AC-25, AC-26 |

## 11. Celah Verifikasi yang Diakui

Kriteria berikut **tidak** diklaim lulus karena belum diuji secara memadai:

| Aspek | Alasan | Rencana |
| --- | --- | --- |
| Pembaca layar nyata (NVDA/JAWS/VoiceOver) | Hanya struktur ARIA dan urutan fokus yang diperiksa | Uji manual dengan minimal satu pembaca layar |
| Perangkat sentuh fisik | Hover dinonaktifkan secara desain; klik sudah diuji di Chromium | Uji di iOS Safari dan Android Chrome |
| Tombol Back browser | Tidak ada routing URL; state hilang saat Back | Dokumentasikan sebagai batasan atau tambahkan History API |
| Data besar (100+ tugas) | Data contoh 17 tugas | Uji performa dan virtualisasi bila data bertambah |
| Mode kontras paksa Windows | Belum diuji | Uji `forced-colors: active` |
| Zoom 200–400% | Tidak ada tes zoom khusus | Uji ulang tata letak pada zoom 200% dan 400% |

Tidak ada klaim bahwa prototipe telah diuji dengan pengguna sungguhan. Temuan UX yang dirujuk berasal dari brief tugas, bukan dari studi lapangan baru.
