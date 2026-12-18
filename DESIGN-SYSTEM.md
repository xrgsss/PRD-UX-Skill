# DESIGN-SYSTEM — Indeks Tugas

Sistem visual prototipe Indeks Tugas. Semua nilai di bawah diambil dari `styles.css` dan markup `index.html`; tidak ada token yang didokumentasikan tanpa implementasi.

---

## 1. Arah Visual

**Kata kunci:** tenang, rapi, akademis, terang, terpercaya.

- Latar kanvas biru-abu sangat muda; permukaan putih untuk konten.
- Satu aksen biru untuk aksi dan identitas; merah, amber, dan hijau hanya untuk status.
- Sudut membulat sedang (8–18 px), bayangan tipis, garis 1 px sebagai pemisah utama.
- Hierarki dibentuk oleh ukuran, ketebalan, dan jarak—bukan oleh banyak warna.
- Tidak ada gradien dekoratif selain merek, tidak ada ilustrasi stok, tidak ada ikon eksternal.
- Kerapatan sedang: kartu nyaman dipindai, tetapi tidak boros ruang.

Referensi rasa: alat produktivitas kelas, bukan dashboard analitik dan bukan aplikasi konsumen yang ramai.

## 2. Token Warna

### 2.1 Kanvas dan Permukaan

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--canvas` | `#f4f7fb` | Latar halaman |
| `--surface` | `#ffffff` | Kartu, panel, sidebar, topbar |
| `--surface-2` | `#eef2f9` | Chip netral, hover, latar sekunder |
| `--surface-3` | `#e3e9f4` | Batas halus, elemen tekan |
| `--line` | `#dbe2ee` | Garis pemisah utama |
| `--line-strong` | `#c2cde0` | Border tombol ghost dan kontrol |

### 2.2 Teks

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--ink` | `#16202f` | Judul dan teks utama |
| `--ink-soft` | `#2c3a4f` | Teks isi, label tombol |
| `--ink-muted` | `#52627a` | Deskripsi, metadata |
| `--ink-faint` | `#64748b` | Label kecil, catatan |

### 2.3 Aksen dan Status

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--primary` | `#1a56db` | Tombol primer, tautan aktif |
| `--primary-strong` | `#143fa8` | Hover tombol primer |
| `--primary-ink` | `#12379a` | Teks di atas latar biru muda |
| `--primary-soft` | `#e7eefd` | Latar pill aktif, lencana, tombol sekunder |
| `--red` | `#b42318` | Terlambat, kesalahan |
| `--red-soft` | `#fdecea` | Latar pill terlambat |
| `--red-line` | `#f2c4be` | Border pill terlambat |
| `--amber` | `#92400e` | Hari ini, peringatan tenggat |
| `--amber-soft` | `#fdf1dc` | Latar pill segera |
| `--amber-line` | `#f0d4a3` | Border pill segera |
| `--green` | `#0b6b47` | Selesai |
| `--green-soft` | `#e4f6ec` | Latar pill selesai |
| `--green-line` | `#b9e5cd` | Border pill selesai |

### 2.4 Warna Kelas

| Token | Nilai | Kelas |
| --- | --- | --- |
| `--ri` | `#1a56db` | Rekayasa Interaksi |
| `--bd` | `#6d3fd6` | Basis Data Lanjut |
| `--mp` | `#0e7c6b` | Metode Penelitian |

Warna kelas dipakai sebagai titik 8 px dan aksen inisial, bukan sebagai latar kartu penuh.

### 2.5 Kontras Terverifikasi

Rasio dihitung dengan rumus WCAG 2.1 (relative luminance). Sampel diambil dari pasangan warna yang benar-benar dipakai:

| Teks | Latar | Rasio | Status |
| --- | --- | --- | --- |
| `#16202f` | `#ffffff` | 16.38:1 | AAA |
| `#16202f` | `#f4f7fb` | 15.25:1 | AAA |
| `#2c3a4f` | `#ffffff` | 11.51:1 | AAA |
| `#2c3a4f` | `#eef2f9` | 10.25:1 | AAA |
| `#12379a` | `#e7eefd` | 8.85:1 | AAA |
| `#ffffff` | `#92400e` | 7.09:1 | AAA |
| `#92400e` | `#fdf1dc` | 6.34:1 | AA |
| `#52627a` | `#ffffff` | 6.20:1 | AA |
| `#ffffff` | `#1a56db` | 6.18:1 | AA |
| `#0b6b47` | `#e4f6ec` | 5.83:1 | AA |
| `#b42318` | `#fdecea` | 5.75:1 | AA |
| `#52627a` | `#eef2f9` | 5.52:1 | AA |
| `#64748b` | `#ffffff` | 4.76:1 | AA (teks normal) |

Rentang sampel: **5.52:1–16.38:1**. Semua pasangan memenuhi minimal 4.5:1 untuk teks normal. Tidak ada teks yang mengandalkan warna saja: status selalu disertai label teks dan ikon.

## 3. Tipografi

### 3.1 Font Stack

```css
--font: "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
```

Tidak ada font web eksternal. Fallback sistem memastikan tampilan konsisten tanpa permintaan jaringan.

### 3.2 Skala

| Peran | Ukuran | Berat | Tinggi baris | Catatan |
| --- | --- | --- | --- | --- |
| Body | 16 px | 400 | 1.55 | Dasar semua teks |
| H1 layar | `clamp(26px, 3vw, 34px)` | 750 | 1.15 | Letter-spacing −0.02em |
| H2 bagian | 19 px | 700 | 1.3 | Judul panel dan grup |
| H2 modal | 22 px | 750 | 1.25 | Judul pratinjau |
| Judul kartu | 15.5 px | 650 | 1.35 | Boleh membungkus |
| Lede | 15 px | 400 | 1.55 | Maksimal 66ch |
| Teks isi | 14–15 px | 400 | 1.6 | Deskripsi dan instruksi |
| Metadata | 12–13 px | 600 | 1.35 | Kelas, tenggat, topik |
| Label mikro | 9–11.5 px | 700 | 1.2 | Eyebrow, lencana `No.`, label filter |
| Angka statistik | 24 px | 750 | 1.25 | Huruf angka tabular tidak dipaksa |

Aturan:

- Maksimal dua tingkat penekanan dalam satu blok (mis. judul + metadata).
- Huruf kapital hanya untuk eyebrow dan label mikro dengan letter-spacing 0.06–0.08em.
- Tidak memakai teks di bawah 11 px untuk informasi yang harus dibaca.
- Angka tenggat dan nomor tugas selalu eksplisit; tidak ada singkatan yang ambigu.

## 4. Spasi, Radius, Bayangan, Gerak

### 4.1 Spasi

Skala yang dipakai: 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 30, 32, 44, 52, 56, 64 px.

| Konteks | Nilai |
| --- | --- |
| Padding kartu | 14 px 16 px |
| Jarak antar kartu | 10 px |
| Padding panel | 16–20 px |
| Padding halaman | 30 px 32 px (desktop), 24 px 22 px (tablet), 20 px 16 px (ponsel) |
| Jarak antarbagian | 22–30 px |
| Lebar baca maksimal | 66–70ch |

### 4.2 Radius

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--radius-sm` | 8 px | Item kecil, tombol ikon |
| `--radius` | 12 px | Kartu, panel, input |
| `--radius-lg` | 18 px | Modal, hero kelas |
| `--radius-pill` | 999 px | Pill, chip, lencana bulat |

### 4.3 Bayangan

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--shadow-sm` | `0 1px 2px rgba(22,32,47,.06)` | Kartu diam |
| `--shadow` | `0 6px 18px rgba(22,32,47,.08)` | Kartu hover |
| `--shadow-lg` | `0 18px 48px rgba(22,32,47,.18)` | Modal, drawer |

Bayangan tidak dipakai untuk membuat hierarki yang bisa dicapai dengan jarak dan garis.

### 4.4 Gerak

| Token/konteks | Nilai |
| --- | --- |
| Transisi warna/border | 150 ms ease |
| Masuk layar | 180 ms ease-out |
| Drawer | 200 ms ease |
| Modal | 180 ms ease |
| Toast | 180 ms ease |

`@media (prefers-reduced-motion: reduce)` memangkas durasi dan mematikan gulir halus. Tidak ada animasi yang berjalan terus-menerus.

## 5. Layout

### 5.1 Kerangka

```text
┌──────────────┬──────────────────────────────────────────┐
│ Sidebar      │ Topbar (pencarian + chip)                │
│ 272 px       ├──────────────────────────────────────────┤
│ sticky       │ Main (max 1180 px, padding 30/32)        │
│              │  ├─ Kepala halaman                       │
│              │  ├─ Statistik / konten                   │
│              │  └─ Daftar tugas                         │
│              ├──────────────────────────────────────────┤
│              │ Footer                                   │
└──────────────┴──────────────────────────────────────────┘
```

- `--sidebar-w: 272px`; `--content-max: 1180px`.
- Area utama memakai flex column dengan `min-width: 0` agar kartu dapat menyusut.
- Sidebar dan topbar memakai `position: sticky`; sidebar memiliki gulir sendiri.
- Konten tidak pernah melebihi lebar viewport; semua teks panjang memakai `overflow-wrap: anywhere`.

### 5.2 Breakpoint

| Breakpoint | Perubahan |
| --- | --- |
| `max-width: 1180px` | Padding main 26/24, topbar 12/24, kolom detail 290 px |
| `max-width: 1023px` | Sidebar menjadi drawer 288 px; tombol menu dan tombol tutup muncul |
| `max-width: 900px` | Statistik 2 kolom; ringkasan Beranda 1 kolom; detail 1 kolom; kolom samping tidak sticky |
| `max-width: 720px` | Topbar membungkus; pencarian penuh; pintasan `/` disembunyikan; chip tanggal penuh |
| `max-width: 520px` | Kartu lebih rapat; judul dan tenggat menumpuk; ringkasan 3 baris; tombol `Cari` disembunyikan; aksi modal menumpuk |

Titik uji: 1280, 1024, 768, 375, 320 px. Tidak ada luapan horizontal pada semua titik.

### 5.3 Grid

- Statistik: 4 kolom → 2 kolom (≤900 px).
- Ringkasan Beranda: `1.05fr 1fr` → 1 kolom (≤900 px).
- Detail: `minmax(0,1fr) 290–320px` → 1 kolom (≤900 px).
- Daftar tugas: satu kolom; kartu memakai flex internal, bukan grid.

## 6. Komponen

### 6.1 Tombol

| Varian | Tampilan | Pemakaian |
| --- | --- | --- |
| Primer | Latar `--primary`, teks putih, tinggi 40 px | Aksi utama: Cari, Buka tugas, Tandai selesai |
| Sekunder | Latar `--primary-soft`, teks `--primary-ink`, border biru muda | Tutup, aksi alternatif |
| Ghost | Latar putih, border `--line-strong`, teks `--ink-soft` | Buka Semua tugas, Kembali |
| Quiet | Tanpa latar/border, teks biru | Reset, contoh pencarian |
| Ikon | 40×40 px, ikon 20 px | Menu, tutup drawer, hapus pencarian |

Aturan: tinggi minimum 40 px (quiet 36 px), radius 10 px, teks 14 px/600, ikon 16–20 px, jarak ikon–teks 8 px. Tidak ada tombol tanpa aksi.

### 6.2 Kolom Pencarian

- Tinggi 40 px, radius 10 px, border `--line-strong`, latar putih.
- Ikon kiri 18 px, padding kiri 40 px, padding kanan untuk tombol hapus/pintasan.
- Fokus: border `--primary` + ring 3 px `rgba(26,86,219,.18)`.
- Placeholder `--ink-faint`; teks input `--ink`.
- Tombol hapus 28×28 px di dalam kolom; pintasan `/` berupa `<kbd>` kecil.

### 6.3 Kartu Tugas

- Latar putih, border 1 px `--line`, radius 12 px, padding 14/16, bayangan tipis.
- Flex horizontal: lencana 46 px + isi.
- Hover: border lebih gelap, bayangan sedang, translasi −1 px.
- Aktif: translasi kembali 0.
- Fokus: outline 3 px.
- Tinggi tipikal 128 px pada desktop; minimum 80 px pada layar sempit.

### 6.4 Lencana Nomor

- Kotak 46×46 px, radius 11 px, latar `--primary-soft`.
- Label `No.` 9 px/700, nilai 18 px/750, warna `--primary-ink`.
- Status selesai: latar `--surface-2`, teks `--ink-muted`.
- Tugas tanpa nomor: lencana tidak dirender.

### 6.5 Pill Status dan Tenggat

- Tinggi mengikuti teks, padding 3–5 px 8–10 px, radius penuh, font 11.5–12 px/650.
- Ikon 12–14 px di kiri teks.
- `Aktif`: biru muda. `Selesai`: hijau muda.
- `Terlambat N hari`: merah muda + border merah.
- `Hari ini`: amber solid + teks putih.
- `Besok`/`N hari lagi`: amber muda + border amber.
- `N hari lagi` jauh: netral `--surface-2`.
- Pill tidak pernah menjadi satu-satunya pembawa makna; selalu ada teks.

### 6.6 Kartu Kelas

- Tombol penuh dengan latar putih, border, radius 12 px.
- Inisial 40×40 px dengan warna kelas; kode kelas dan chevron di kanan.
- Nama kelas 15 px/650, dosen 12.5 px, hitungan aktif/selesai 12 px.
- Hover: border kelas + bayangan.

### 6.7 Item Tenggat

- Baris dengan kotak tanggal 44 px (hari 18 px/750, bulan 10 px/700), isi judul + metadata, pill relatif di kanan.
- Pemisah antarbaris 1 px `--line`.
- Seluruh baris adalah tombol yang membuka pratinjau.

### 6.8 Ubin Statistik

- Grid 4 kolom, latar putih, border, radius 12 px.
- Ikon 38 px dalam kotak berwarna lembut; angka 24 px/750; label 13 px/600; catatan 11.5 px.
- Empat nada: biru (aktif), merah (terlambat), amber (dekat), hijau (selesai).

### 6.9 Lipatan Tugas Selesai

- `<details>` dengan ringkasan berupa baris penuh: label + jumlah + chevron.
- Chevron berputar 90° saat terbuka.
- Latar hover `--surface-2`; border atas 1 px.
- Tidak memakai animasi tinggi yang mahal; buka/tutup instan.

### 6.10 Toolbar Daftar

- Baris ringkasan di kiri (`role="status"`), kontrol di kanan.
- Dua `select` dengan label kecil di atas, tinggi 36–40 px, radius 10 px.
- Tombol reset hanya muncul saat filter aktif, sehingga toolbar tidak penuh saat keadaan normal.
- Di layar sempit, kontrol membungkus ke baris berikutnya.

### 6.11 Modal Pratinjau

- Lapisan latar `rgba(16,24,38,.55)` dengan blur ringan.
- Panel putih, radius 18 px, lebar maksimal 580 px, tinggi maksimal `calc(100vh - 40px)`, dapat digulir.
- Blok nomor 82 px (`number-tile--xl`) di kiri judul.
- Metadata berupa grid dua kolom `dt`/`dd` dengan garis pemisah.
- Aksi berada di bawah panel dengan garis pemisah atas; dua tombol sejajar, menumpuk di ≤520 px.

### 6.12 Detail Tugas

- Hero dengan blok nomor 72 px, eyebrow kelas, H1, topik, chip tenggat, pill.
- Panel putih terpisah untuk deskripsi, instruksi, rubrik.
- Kolom samping sticky berisi ringkasan dan aksi status.
- Rubrik berupa daftar dengan garis pemisah dan bobot di kanan.

### 6.13 Empty State

- Kotak putih dengan border putus-putus, padding 32–40 px, teks tengah.
- Ikon 40 px dalam lingkaran biru muda.
- H3 17 px, paragraf 14 px, aksi berupa satu tombol primer + dua tombol quiet.
- Tidak memakai ilustrasi besar; ruang dipakai untuk penjelasan dan jalan keluar.

### 6.14 Toast

- Posisi fixed di bawah tengah, latar `--ink`, teks putih, radius 10 px, bayangan besar.
- Muncul dengan translasi 8 px + opacity; hilang otomatis 3.6 detik.
- `role="status"` dan `aria-live="polite"`.

### 6.15 Fokus dan Skip Link

- Skip link tersembunyi di atas viewport, muncul saat fokus.
- Semua fokus terlihat memakai outline biru 3 px.
- Fokus pada H1 layar tidak menampilkan outline (heading tidak interaktif) tetapi tetap menerima fokus programatik.

## 7. Ikonografi

- Satu set sprite SVG inline di `index.html`; 17 simbol: `menu`, `close`, `search`, `home`, `tasks`, `arrow-left`, `arrow-right`, `chevron-right`, `chevron-down`, `calendar`, `clock`, `alert`, `check`, `check-circle`, `circle`, `info`, `book`.
- Gaya: garis 1.9–2.1 px, ujung bulat, kotak 24×24, tanpa isian.
- Ukuran tampilan: 14 px (`icon--xs`), 16 px (`icon--sm`), 20 px (default).
- Ikon dekoratif selalu `aria-hidden="true"` dan `focusable="false"`.
- Tidak ada font ikon atau aset eksternal.

## 8. Larangan Visual

- Tidak memakai gradien sebagai latar kartu atau teks.
- Tidak memakai lebih dari satu warna aksen untuk aksi.
- Tidak memakai ungu/teal sebagai warna status; keduanya hanya warna kelas.
- Tidak memakai bayangan besar pada elemen diam.
- Tidak memakai sudut tajam pada kartu atau tombol.
- Tidak memakai teks abu terang di atas putih tanpa verifikasi kontras.
- Tidak memakai animasi loop, parallax, atau auto-carousel.
- Tidak memakai ikon tanpa label pada aksi yang tidak umum.
- Tidak memakai emoji sebagai ikon antarmuka.
- Tidak menyembunyikan informasi penting di balik hover saja.

## 9. Checklist Implementasi Visual

- [x] Semua warna berasal dari token `:root`.
- [x] Tidak ada aset eksternal atau font web.
- [x] Semua teks utama ≥4.5:1 pada latar aktual.
- [x] Fokus terlihat pada semua kontrol.
- [x] Tidak ada luapan horizontal pada 320–1280 px.
- [x] Target sentuh utama ≥40 px.
- [x] `prefers-reduced-motion` dihormati.
- [x] Status tidak bergantung pada warna saja.
- [x] Tidak ada tombol dekoratif.
