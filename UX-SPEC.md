# UX-SPEC — Indeks Tugas

Spesifikasi pengalaman pengguna untuk prototipe Indeks Tugas. Dokumen ini menjelaskan layar, hierarki, state, dan perilaku yang terlihat. Aturan teknis interaksi ada di [INTERACTION-SPEC.md](INTERACTION-SPEC.md); nilai visual ada di [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

> Data contoh, bukan fitur resmi Google Classroom.

---

## 1. Prinsip UX

1. **Keputusan sebelum klik.** Informasi yang dibutuhkan untuk memilih tugas (nomor, judul, topik, tenggat, status, kelas) tampil pada kartu, bukan hanya di detail.
2. **Satu jalur utama, banyak pintu masuk.** Pengguna dapat menemukan tugas dari Beranda, Semua Tugas, kelas, pencarian, atau panel tenggat; semuanya menuju pratinjau yang sama.
3. **Konteks tidak hilang.** Setiap perpindahan menyimpan asal layar, query, filter, dan posisi gulir.
4. **Bahasa manusia, bukan kode.** Tenggat memakai `Hari ini`, `Besok`, `Terlambat 6 hari`; bukan selisih tanggal mentah.
5. **Tenang secara visual.** Satu warna aksen biru, warna status dipakai hemat, dan tidak ada dekorasi tanpa fungsi.
6. **Aksesibel sejak awal.** Fokus terlihat, modal terkurung, tombol memiliki nama, dan teks memenuhi kontras.

## 2. Model Navigasi

```text
                    ┌──────────────┐
      ┌────────────►│ L1 Beranda   │◄──────────┐
      │             └──────┬───────┘           │
      │                    │ kartu kelas       │
      │                    ▼                   │
      │             ┌──────────────┐           │
      │             │ L3 Kelas     │           │
      │             └──────┬───────┘           │
      │                    │                   │
      │  ┌─────────────────┴─────────────┐     │
      │  ▼                               ▼     │
      │ ┌──────────────┐          ┌───────────┐ │
      └─┤ L2 Semua     │          │ L5 Modal  │ │
        │    Tugas     │◄────────►│ Pratinjau │ │
        └──────┬───────┘  buka    └─────┬─────┘ │
               │                        │       │
               │        Buka tugas      ▼       │
               │                 ┌────────────┐ │
               └────────────────►│ L4 Detail  │─┘
                                 └────────────┘
                              Kembali ke daftar
```

Aturan navigasi:

- L1, L2, dan L3 adalah layar penuh; hanya satu yang terlihat pada satu waktu.
- L5 adalah dialog modal di atas layar aktif. Latar aplikasi diberi `inert` dan tidak dapat difokuskan.
- L4 adalah layar penuh. Tombol kembali mengarah ke layar asal, bukan selalu ke Beranda.
- Sidebar tersedia di semua layar dan menyorot halaman aktif.
- Tidak ada URL per layar; state disimpan di memori.

## 3. Shell Global

### 3.1 Sidebar (≥1024 px)

- Lebar 272 px, menempel di kiri, dapat digulir sendiri.
- Blok merek: ikon centang, `Indeks Tugas`, subteks `Ruang kuliah · prototipe`. Klik kembali ke Beranda.
- Menu: `Beranda`, `Semua tugas`.
- Grup `Kelas`: satu tombol per kelas berisi inisial, nama, kode, dan jumlah tugas aktif.
- Catatan kaki: peringatan data contoh dan tanggal acuan `18 Des 2026`.
- Item aktif memakai latar biru muda dan `aria-current="true"`.

### 3.2 Sidebar (<1024 px)

- Menjadi drawer 288 px dari kiri, tersembunyi dengan `transform: translateX(-100%)`.
- Tombol menu di topbar membuka drawer; backdrop gelap menutupnya.
- Fokus dipindahkan ke tombol tutup, terkurung di drawer, dan kembali ke tombol menu saat ditutup.
- `Escape` dan klik backdrop menutup drawer. Gulir halaman dikunci selama drawer terbuka.

### 3.3 Topbar

Urutan elemen: tombol menu (hanya <1024 px), formulir pencarian, chip `Data contoh`.

- Topbar lengket di atas area konten dengan latar semi-transparan dan blur.
- Di bawah 720 px, topbar membungkus: menu dan chip di baris pertama, pencarian selebar penuh di baris kedua.
- Tombol submit `Cari` disembunyikan di bawah 520 px; Enter tetap bekerja.

### 3.4 Kolom Pencarian

- Placeholder: `Cari tugas, topik, atau kelas.`.
- Ikon kaca pembesar di kiri, tombol hapus di kanan saat ada isi, pintasan `/` saat kosong.
- Mengetik langsung menyaring daftar aktif (debounce tidak diperlukan; render sinkron).
- Enter menjalankan pencarian. Dari Beranda, Enter juga menggulir ke bagian daftar. Dari Kelas atau Detail, Enter pindah ke L2.
- Escape saat kolom berisi teks mengosongkan kolom dan hasil, lalu tetap fokus di kolom.
- Tombol hapus mengosongkan kolom, hasil, dan mengembalikan fokus ke kolom.

## 4. L1 — Beranda

### 4.1 Tujuan

Memberi gambaran cepat: berapa tugas aktif, mana yang terlambat, apa yang mendesak, dan akses langsung ke daftar lengkap.

### 4.2 Susunan

1. **Kepala halaman**
   - Eyebrow `Ruang kuliah Raka`.
   - H1 `Beranda`.
   - Lede: `Pantau tenggat terdekat dan temukan tugas lintas kelas tanpa membuka satu per satu.`
   - Chip tanggal acuan: `Tanggal acuan` + `Jumat, 18 Desember 2026`.
2. **Empat ubin statistik**
   - `Tugas aktif` — 12 — `Belum selesai` (biru).
   - `Terlambat` — 6 — `Lewat tenggat` (merah).
   - `7 hari ke depan` — 5 — `Tenggat dekat` (amber).
   - `Selesai` — 5 — `Tugas lama` (hijau).
3. **Dua kolom ringkasan** (satu kolom ≤900 px)
   - `Kelas Anda`: tiga kartu kelas.
   - `Tenggat terdekat`: maksimal empat item, masing-masing dengan kotak tanggal, judul, kelas, tenggat, dan label relatif.
4. **Daftar tugas**
   - Judul `Daftar tugas`, catatan bahwa informasi lengkap tampil di kartu, tombol `Buka Semua tugas`.
   - Toolbar daftar: ringkasan hasil, filter Status, filter Periode, tombol Reset filter (muncul saat filter aktif).
   - Grup `Tugas aktif` berisi 12 kartu.
   - Lipatan `Tugas lama / selesai` berisi 5 kartu, tertutup secara default.

### 4.3 State

| State | Tampilan |
| --- | --- |
| Awal | 12 kartu aktif, lipatan selesai tertutup, panel tenggat 4 item |
| Pencarian aktif | Ringkasan menyebut jumlah dan query; tugas aktif dan selesai ditampilkan dalam grup terpisah tanpa lipatan |
| Filter aktif | Tombol Reset muncul; ringkasan menyebut status/periode |
| Tanpa hasil | Empty state menggantikan seluruh daftar |
| Status diubah | Statistik, kartu, dan lipatan diperbarui segera |

## 5. L2 — Semua Tugas

### 5.1 Tujuan

Menjadi ruang kerja utama untuk menyaring seluruh tugas lintas kelas.

### 5.2 Susunan

- Eyebrow `Lintas kelas`, H1 `Semua Tugas`.
- Lede: `Cari dan saring seluruh tugas dari tiga kelas. Pencarian mencakup nomor, judul, topik, dan nama kelas.`
- Toolbar dan daftar memakai komponen yang sama dengan Beranda.
- Saat tanpa filter: grup aktif + lipatan selesai.
- Saat filter/pencarian aktif: grup `Tugas aktif` dan `Selesai` ditampilkan terbuka.

### 5.3 State

| State | Ringkasan | Daftar |
| --- | --- | --- |
| Tanpa filter | `Menampilkan 12 tugas aktif dan 5 tugas selesai dari 3 kelas.` | Aktif + lipatan |
| `worksheet` | `15 tugas ditemukan untuk “worksheet” · 10 aktif, 5 selesai.` | Dua grup terbuka |
| `WORKSHEET 10` | `2 tugas ditemukan …` | Dua kartu |
| Status `Selesai` | `5 tugas ditemukan · status Selesai.` | Lima kartu selesai |
| Aktif + `Sudah lewat` | `6 tugas ditemukan · status Aktif, periode Sudah lewat.` | Enam kartu terlambat |
| Tanpa hasil | Empty state | Tombol reset + contoh |

## 6. L3 — Kelas

### 6.1 Tujuan

Memusatkan satu kelas tanpa kehilangan kemampuan mencari dan menyaring.

### 6.2 Susunan

- Breadcrumb: `Beranda / <Nama Kelas>`; `Beranda` dapat diklik.
- Hero kelas: inisial besar, eyebrow `Kelas · <kode> · Dosen <nama>`, H1 nama kelas, deskripsi, pill jumlah aktif/selesai, total tugas.
- Daftar tugas kelas memakai toolbar dan kartu yang sama.
- Pencarian di layar ini hanya menyaring kelas tersebut. Ringkasan menambahkan petunjuk `Tekan Enter untuk mencari di semua kelas.`

### 6.3 State

- Tanpa filter: `7 tugas di kelas ini: 5 aktif dan 2 selesai.`
- Pencarian `kueri` di Basis Data Lanjut: 1 hasil, petunjuk Enter tampil.
- Enter: pindah ke L2 dengan query yang sama dan hasil lintas kelas.

## 7. L5 — Pratinjau Tugas (Modal)

### 7.1 Tujuan

Memastikan pengguna membuka tugas yang benar sebelum masuk ke detail.

### 7.2 Susunan

- Panel dialog di tengah, lebar maksimal 580 px, dapat digulir.
- Blok nomor besar (jika ada nomor).
- Eyebrow `Pratinjau tugas`, H2 judul lengkap.
- Baris kelas + topik.
- Deskripsi singkat.
- Catatan penegasan: `Pastikan ini tugas yang Anda cari sebelum membuka. Periksa nomor, judul, kelas, dan tenggat di bawah.`
- Daftar metadata: Kelas, Topik, Tenggat (+ label relatif), Bobot, Status.
- Aksi: `Tutup` (sekunder) dan `Buka tugas` (primer).

### 7.3 Perilaku

- Klik kartu atau item tenggat membuka modal; fokus masuk ke panel dialog.
- `Tab` dan `Shift+Tab` terkurung di dalam panel.
- `Escape`, tombol `Tutup`, atau klik latar menutup modal dan mengembalikan fokus ke pemicu.
- `Buka tugas` menutup modal tanpa mengembalikan fokus, lalu membuka L4 dengan origin dari modal.

## 8. L4 — Detail Tugas

### 8.1 Tujuan

Menyediakan seluruh informasi tugas dan satu aksi yang bermakna: mengubah status pengerjaan.

### 8.2 Susunan

- Baris kembali: tombol `Kembali ke daftar tugas` + teks konteks, misalnya `Kembali ke daftar tugas di Beranda · pencarian dan filter dipertahankan`.
- Hero: blok nomor, eyebrow kelas + kode, H1 judul lengkap, baris `Topik: <topik>`, chip tenggat, label relatif, pill status.
- Kolom utama:
  - `Deskripsi`
  - `Instruksi` (daftar bernomor) + kotak `Yang dikumpulkan`
  - `Rubrik penilaian` (kriteria + bobot, total 100%)
- Kolom samping (sticky ≥900 px):
  - `Ringkasan tugas`: Kelas, Topik, Tenggat, Bobot, Nomor, Status.
  - Tombol `Tandai selesai` atau `Aktifkan kembali`.
  - Catatan: `Perubahan status hanya berlaku selama sesi ini dan tidak mengubah data contoh asli.`
  - Kartu catatan prototipe: halaman baca-saja kecuali status.

### 8.3 Perilaku

- Mengubah status memperbarui pill di hero dan ringkasan, tombol, statistik Beranda, daftar, dan sidebar.
- Toast mengumumkan perubahan: `Status “<judul>” diperbarui menjadi Selesai.`
- Fokus tetap pada tombol status setelah render ulang.
- Kembali memulihkan layar asal beserta query, filter, dan posisi gulir.

## 9. Hover/Fokus Preview

- Aktif hanya pada `(hover: hover) and (pointer: fine)`.
- Muncul setelah 420 ms hover pada kartu tugas.
- Isi: kelas + topik, judul, deskripsi, tenggat, label relatif, status, bobot, dan petunjuk `Klik kartu untuk membuka pratinjau lengkap.`
- Diposisikan di atas kartu; jika tidak cukup ruang, di bawah kartu; selalu dijepit ke dalam viewport.
- Fokus keyboard pada kartu juga memunculkannya segera.
- Hilang saat pointer keluar, saat kartu kehilangan fokus, saat modal/drawer dibuka, saat layar berganti, atau saat `Escape`.
- Tooltip tidak menangkap pointer dan bukan pengganti informasi di kartu.

## 10. Kartu Tugas

Anatomi dari kiri ke kanan dan atas ke bawah:

1. **Lencana nomor** — kotak biru 46 px, label `No.`, nilai nomor. Tugas tanpa nomor tidak menampilkan lencana.
2. **Judul lengkap** — satu baris logis, boleh membungkus, ukuran 15.5 px, tebal 650.
3. **Chip tenggat** — `Tenggat 18 Des 2026, 23.59` dengan ikon kalender.
4. **Baris topik** — label kecil `TOPIK` + nama topik.
5. **Ringkasan** — maksimal dua baris.
6. **Footer** — titik warna kelas + nama kelas, label relatif (`Terlambat 6 hari`, `Hari ini`, `Besok`, `N hari lagi`), dan pill status.

Kartu adalah satu tombol besar, sehingga seluruh area dapat diklik dan memiliki satu label aksesibel lengkap. Hover mengangkat kartu 1 px; fokus memakai ring 3 px.

Varian:

- **Aktif** — lencana biru, label relatif berwarna sesuai urgensi.
- **Selesai** — lencana abu, tanpa label relatif, pill hijau `Selesai`.
- **Tanpa nomor** — tanpa lencana; judul menjadi identitas utama (`Kuis Akhir Semester`, `Rangkuman Validitas dan Reliabilitas`).

## 11. Lipatan Tugas Selesai

- Ringkasan: `Tugas lama / selesai` + jumlah, dengan chevron.
- Tertutup secara default pada setiap konteks (Beranda, Semua Tugas, tiap kelas).
- State buka/tutup diingat per konteks selama sesi.
- Saat pencarian/filter aktif, lipatan tidak dipakai; grup selesai ditampilkan terbuka agar hasil langsung terlihat.

## 12. Empty State

Muncul saat total hasil 0.

- Ikon kaca pembesar.
- H3 `Tidak ada tugas yang cocok`.
- Penjelasan yang menyebut query jika ada: `Tidak ada tugas yang cocok untuk “<query>” dengan filter saat ini. Periksa ejaan, gunakan kata yang lebih pendek, atau longgarkan filter.`
- Aksi: `Reset pencarian & filter`, `Coba “WORKSHEET 8”`, `Coba “worksheet”`.
- Ketiga tombol berfungsi dan menerapkan state yang sesuai.

## 13. Toast

- Satu live region `role="status"` di bawah layar.
- Muncul 3.6 detik, lalu dikosongkan.
- Dipakai untuk perubahan status dan kegagalan lookup yang tidak mungkin terjadi pada data normal.
- Tidak dipakai untuk setiap ketikan atau perubahan filter.

## 14. Inventaris Teks Antarmuka

| Lokasi | Teks |
| --- | --- |
| Judul tab Beranda | `Beranda \| Indeks Tugas` |
| Judul tab Semua Tugas | `Semua Tugas \| Indeks Tugas` |
| Judul tab Kelas | `<Nama Kelas> \| Indeks Tugas` |
| Judul tab Detail | `<Judul Tugas> \| Indeks Tugas` |
| Pencarian | `Cari tugas, topik, atau kelas…` |
| Tombol cari | `Cari` |
| Filter status | `Semua status`, `Aktif`, `Selesai` |
| Filter periode | `Semua periode`, `7 hari ke depan`, `Lebih dari 7 hari`, `Sudah lewat` |
| Reset | `Reset filter`, `Reset pencarian & filter` |
| Grup daftar | `Tugas aktif`, `Selesai`, `Tugas lama / selesai` |
| Modal | `Pratinjau tugas`, `Tutup`, `Buka tugas` |
| Detail | `Kembali ke daftar tugas`, `Tandai selesai`, `Aktifkan kembali`, `Yang dikumpulkan`, `Rubrik penilaian` |
| Kosong | `Tidak ada tugas yang cocok` |
| Catatan | `Data contoh. Semua kelas dan tugas bersifat fiktif.` |

## 15. Aksesibilitas dan Responsif

### 15.1 Aksesibilitas

- Skip link `Lewati ke konten utama` menjadi elemen pertama yang dapat difokuskan.
- Setiap layar memiliki satu H1; heading turun secara berurutan.
- Kartu memakai `<button>` dengan `aria-haspopup="dialog"` dan label yang menyebut judul, kelas, topik, tenggat, dan status.
- Modal memakai `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, dan `aria-describedby`.
- Dialog dan drawer memakai `inert` pada latar serta focus trap.
- Ikon dekoratif memakai `aria-hidden="true"` dan `focusable="false"`.
- Ringkasan hasil memakai `role="status"` dan `aria-live="polite"`.
- Fokus terlihat memakai outline 3 px dengan offset 2 px.
- Gerak dihormati melalui `prefers-reduced-motion: reduce`.

### 15.2 Responsif

| Lebar | Perubahan |
| --- | --- |
| ≥1181 px | Sidebar 272 px, konten maksimal 1180 px, statistik 4 kolom |
| 1024–1180 px | Padding menyempit, kolom samping detail 290 px |
| ≤1023 px | Sidebar menjadi drawer, tombol menu muncul |
| ≤900 px | Statistik 2 kolom, ringkasan Beranda 1 kolom, detail 1 kolom |
| ≤720 px | Topbar membungkus, pencarian selebar layar, pintasan `/` disembunyikan, chip tanggal penuh |
| ≤520 px | Kartu lebih rapat, judul dan tenggat menumpuk, ringkasan 3 baris, tombol `Cari` disembunyikan, aksi modal menumpuk |

Batas aman: tidak ada luapan horizontal pada 320 px. Target sentuh minimum 40 px untuk tombol utama dan 36 px untuk tombol kuiet.

## 16. Kriteria UX yang Dipertahankan

- Pengguna dapat menjawab “tugas apa, kelas apa, kapan tenggat, sudah selesai atau belum” hanya dari kartu.
- Pengguna dapat mempersempit 17 tugas menjadi satu tugas dalam maksimal dua tindakan (ketik query atau pilih filter).
- Pengguna dapat memeriksa tugas tanpa kehilangan daftar: hover → modal → detail → kembali.
- Pengguna tidak perlu mengingat query saat kembali; query dan posisi gulir dipulihkan.
- Tidak ada tombol dekoratif. Setiap tombol memiliki aksi yang terverifikasi.
