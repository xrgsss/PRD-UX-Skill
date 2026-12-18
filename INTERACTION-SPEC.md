# INTERACTION-SPEC — Indeks Tugas

Spesifikasi perilaku interaksi untuk prototipe Indeks Tugas. Fokus dokumen ini adalah apa yang terjadi saat pengguna mengetik, mengklik, menekan tombol, dan berpindah layar. Tampilan visual dijelaskan di [UX-SPEC.md](UX-SPEC.md) dan [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

---

## 1. Prinsip Interaksi

1. **Langsung, bukan konfirmasi.** Mengetik langsung menyaring; memilih filter langsung menerapkan; tidak ada tombol `Terapkan`.
2. **Satu sumber state.** Query, status, periode, dan layar aktif disimpan pada satu objek state; semua komponen membaca state yang sama.
3. **Aksi dapat dibalik.** Modal dapat ditutup, filter dapat direset, status dapat dikembalikan, dan navigasi kembali memulihkan konteks.
4. **Keyboard setara dengan pointer.** Semua aksi utama dapat dilakukan tanpa mouse.
5. **Tidak ada perubahan data diam-diam.** Data contoh tidak pernah dimutasi; perubahan status disimpan sebagai override sesi.

## 2. Model State

State aplikasi berada di `js/app.js` dan hanya hidup di memori:

```js
{
  view: "home",              // "home" | "tasks" | "class" | "detail"
  classId: null,             // id kelas saat view = "class"
  query: "",                 // teks pencarian yang sudah dirapikan
  status: "all",             // "all" | "Aktif" | "Selesai"
  period: "all",             // "all" | "upcoming" | "later" | "past"
  overrides: {},             // { taskId: "Aktif" | "Selesai" }
  detailTaskId: null,        // tugas yang sedang dibuka di L4
  detailOrigin: null,        // { view, classId, scrollY, query, status, period }
  oldOpen: { home: false, tasks: false, class: {} },
  sidebarOpen: false,
  preview: { taskId: null, trigger: null, origin: null }
}
```

Aturan:

- `getTasks()` mengembalikan salinan data dengan override status diterapkan. Objek asli di `data.js` tidak diubah.
- `detailOrigin` diisi saat pratinjau dibuka, bukan saat detail dirender, sehingga posisi gulir yang disimpan adalah posisi daftar sebelum modal.
- `oldOpen` menyimpan state lipatan per konteks: `home`, `tasks`, atau `class[classId]`.
- Tidak ada `localStorage` atau `sessionStorage`. Muat ulang mengembalikan state awal.

## 3. Peta Interaksi

| Pemicu | Aksi | Hasil |
| --- | --- | --- |
| Klik kartu tugas | `preview` | Modal pratinjau terbuka; fokus ke panel |
| Klik item tenggat | `preview` | Modal pratinjau terbuka untuk tugas tersebut |
| Klik `Tutup`, Escape, klik latar | `close-preview` | Modal tertutup; fokus kembali ke pemicu |
| Klik `Buka tugas` | `open-detail` | Modal tertutup; L4 terbuka; origin modal dipakai |
| Klik `Kembali ke daftar tugas` | `back` | Kembali ke layar asal + query + filter + `scrollY` |
| Ketik di kolom pencarian | `input` | Daftar layar aktif disaring segera |
| Enter di kolom pencarian | `submit` | Beranda: gulir ke daftar. Kelas/Detail: pindah ke L2 |
| Klik tombol hapus | — | Query, hasil, dan nilai kolom dikosongkan |
| Pilih filter status | `change` | Daftar disaring; reset muncul |
| Pilih filter periode | `change` | Daftar disaring; reset muncul |
| Klik `Reset filter` | `reset-filters` | Query, status, periode kembali awal; fokus ke pencarian |
| Klik contoh di empty state | `example-search` | Query contoh diterapkan; fokus ke pencarian |
| Klik kartu kelas / tautan kelas | `open-class` | L3 terbuka; drawer ditutup bila aktif |
| Klik `Beranda` / merek | `nav-home` | L1 terbuka; filter tidak direset |
| Klik `Semua tugas` | `nav-tasks` | L2 terbuka; filter tidak direset |
| Klik `Tandai selesai` | `toggle-status` | Override status disimpan; render ulang; toast |
| Klik menu / tombol tutup drawer | — | Drawer buka/tutup; fokus dikelola |
| Tekan `/` | — | Fokus ke kolom pencarian dan teks dipilih |
| Tekan Escape | — | Tutup modal → drawer → tooltip, berurutan sesuai konteks |

## 4. Keyboard

### 4.1 Tab dan Shift+Tab

- Urutan fokus mengikuti urutan DOM: skip link → sidebar → topbar → konten utama → footer.
- Di dalam modal, fokus terkurung. `Tab` dari elemen terakhir kembali ke elemen pertama; `Shift+Tab` dari elemen pertama menuju elemen terakhir.
- Di dalam drawer, fokus juga terkurung sampai drawer ditutup.
- Elemen dengan `hidden` atau `display: none` tidak masuk urutan fokus.

### 4.2 Enter dan Space

- Kartu tugas adalah `<button>`, sehingga Enter dan Space membuka pratinjau.
- Enter di kolom pencarian menjalankan `submitSearch()`.
- Enter pada tombol apa pun menjalankan aksinya.

### 4.3 Escape

Urutan penanganan:

1. Jika modal pratinjau terbuka → tutup modal, kembalikan fokus ke pemicu.
2. Jika drawer terbuka → tutup drawer, kembalikan fokus ke tombol menu.
3. Jika tooltip hover terbuka → sembunyikan tooltip.
4. Jika kolom pencarian berisi teks dan fokus berada di kolom → kosongkan kolom dan hasil, fokus tetap di kolom.

### 4.4 Fokus Terlihat

- Semua elemen interaktif memakai `:focus-visible` dengan outline `3px solid rgba(26, 86, 219, 0.55)` dan offset 2 px.
- Perpindahan layar memindahkan fokus ke H1 layar baru dengan `preventScroll: true`, kecuali saat memulihkan gulir.
- Setelah render ulang detail karena perubahan status, fokus dikembalikan ke tombol status.

## 5. Fokus dan Modal

### 5.1 Membuka Pratinjau

1. Simpan `taskId`, pemicu, dan origin (`view`, `classId`, `scrollY`, `query`, `status`, `period`).
2. Render isi modal.
3. Tampilkan lapisan modal; beri `inert` pada `#app` dan skip link; kunci gulir body.
4. Pada frame berikutnya, fokuskan panel dialog.

### 5.2 Focus Trap

`getFocusable()` mengumpulkan `button`, `a[href]`, `input`, `select`, `textarea`, dan `[tabindex]` yang terlihat. `trapFocus()` membungkus Tab dan Shift+Tab. Jika tidak ada elemen fokus, fokus dipertahankan pada panel.

### 5.3 Menutup Pratinjau

- Sembunyikan lapisan, hapus `inert`, lepas kunci gulir.
- Jika `restoreFocus` benar, fokus kembali ke pemicu pada frame berikutnya.
- Saat `Buka tugas`, `restoreFocus` salah karena fokus akan pindah ke H1 detail.

### 5.4 Membuka Detail dari Pratinjau

1. Salin origin modal ke `detailOrigin`.
2. Kosongkan origin modal, tutup modal tanpa memulihkan fokus.
3. Set `detailTaskId`, render detail, tampilkan layar detail.
4. Fokus pindah ke H1 detail.

## 6. Pencarian

### 6.1 Perilaku Dasar

- Nilai dirapikan: spasi berlebih dipadatkan, spasi awal/akhir dibuang.
- Pencarian berlaku pada layar aktif: Beranda menyaring daftar Beranda, Kelas menyaring kelas tersebut, Semua Tugas menyaring semua kelas.
- Saat berada di Detail, mengetik tidak menyaring apa pun; Enter yang memindahkan pengguna ke L2.
- Jumlah hasil dan ringkasan filter diumumkan melalui `role="status"`.

### 6.2 Aturan Pencocokan

Query dipecah per spasi. **Semua token harus cocok (AND).**

- **Token angka murni** hanya cocok dengan nomor tugas yang sama persis. `1` tidak mencocokkan `10`, `11`, atau `12`.
- **Token teks** mencocokkan judul lengkap, nama inti, subjudul, topik, dan nama kelas.
- Pencocokan tidak peka huruf besar/kecil dan tanda diakritik.
- Substring diperbolehkan: `kueri` cocok dengan `Kueri Lanjutan`.

Contoh terverifikasi:

| Query | Hasil | Catatan |
| --- | --- | --- |
| `worksheet` | 15 | 10 aktif, 5 selesai |
| `WORKSHEET 8` | 3 | RI, BD, MP; semua bernomor 8 |
| `WORKSHEET 10` | 2 | RI dan BD; semua bernomor 10 |
| `WORKSHEET 1` | 1 | Hanya `WORKSHEET 1: Pengenalan Rekayasa Interaksi` |
| `1` | 1 | Tidak mencocokkan 10/11/12 |
| `basis data` | 5 | Semua dari kelas Basis Data Lanjut |
| `kueri` | 1 | `WORKSHEET 8: Kueri Lanjutan` |
| `matriks` | 1 | `WORKSHEET 8: Matriks Penelitian` |
| `zzzz` | 0 | Empty state |

### 6.3 Submit dan Perpindahan

| Layar saat Enter | Hasil |
| --- | --- |
| Beranda | Daftar disaring, lalu bagian daftar digulir ke atas (smooth, atau langsung jika reduced motion) |
| Semua Tugas | Daftar disaring; tetap di L2 |
| Kelas | Pindah ke L2 dengan query yang sama; kelas dilepas |
| Detail | Pindah ke L2 dengan query yang sama |

### 6.4 Query Kosong vs Tanpa Hasil

- Query kosong berarti tidak ada penyaringan; daftar kembali ke tampilan normal dengan lipatan selesai.
- Query tanpa hasil menampilkan empty state, bukan daftar kosong tanpa penjelasan.
- Reset dari empty state mengosongkan query dan filter sekaligus.

## 7. Filter

### 7.1 Nilai

| Filter | Nilai | Arti |
| --- | --- | --- |
| Status | `all` | Semua status |
| Status | `Aktif` | Belum selesai |
| Status | `Selesai` | Sudah selesai |
| Periode | `all` | Semua periode |
| Periode | `upcoming` | 0–7 hari ke depan |
| Periode | `later` | Lebih dari 7 hari |
| Periode | `past` | Sebelum tanggal acuan |

### 7.2 Perilaku

- Filter dan query digabung dengan AND.
- Filter berlaku per layar melalui state global; berpindah layar mempertahankan filter sampai direset.
- Tombol `Reset filter` hanya terlihat saat query, status, atau periode aktif.
- Reset mengembalikan nilai kontrol (`select`) dan fokus ke kolom pencarian.
- Filter periode dihitung terhadap tanggal acuan tetap, bukan jam perangkat.

### 7.3 Contoh Terverifikasi

| Kombinasi | Hasil |
| --- | --- |
| Status `Selesai` | 5 tugas |
| Status `Aktif` + periode `past` | 6 tugas, semuanya berlencana `Terlambat` |
| Status `all` + periode `later` | 1 tugas: `WORKSHEET 12: Laporan Evaluasi` |

## 8. Pratinjau Hover dan Fokus

- Media query: `(hover: hover) and (pointer: fine)`.
- Delay 420 ms; timer dibatalkan jika pointer keluar sebelum delay.
- `mouseover` didelegasikan dari `#app`; kartu anak yang memicu event tidak menjadwalkan ulang jika pointer masih di kartu yang sama.
- Fokus keyboard memunculkan tooltip tanpa delay.
- Tooltip tidak tampil saat modal atau drawer terbuka.
- Posisi: di atas kartu dengan jarak 10 px; jika ruang atas kurang, di bawah kartu; selalu dijepit 12 px dari tepi viewport.
- Tooltip memakai `role="tooltip"` dan `aria-hidden="true"`; informasi penting tetap ada di kartu dan label aksesibel.
- Hilang saat pointer keluar, blur, Escape, ganti layar, atau modal/drawer dibuka.

## 9. Perilaku Kembali

`backToOrigin()` memakai `state.detailOrigin`:

| Origin | Hasil |
| --- | --- |
| `view: "class"` dan kelas valid | Render ulang kelas, tampilkan L3, pulihkan `scrollY` |
| `view: "tasks"` | Render ulang L2, pulihkan `scrollY` |
| `view: "home"` atau null | Render ulang L1, pulihkan `scrollY` bila ada |

Yang dipulihkan: layar, kelas, query, status, periode, dan posisi gulir. Yang tidak dipulihkan: fokus ke kartu asal (fokus pindah ke H1 layar) dan state buka/tutup modal (modal sudah ditutup).

Teks konteks pada tombol kembali dihasilkan dari origin:

- `Kembali ke daftar tugas di Beranda · pencarian dan filter dipertahankan`
- `Kembali ke Semua Tugas · pencarian dan filter dipertahankan`
- `Kembali ke daftar tugas Basis Data Lanjut · pencarian dan filter dipertahankan`

## 10. Perubahan Status

1. Klik `Tandai selesai` atau `Aktifkan kembali`.
2. Status berikutnya dihitung dari status efektif saat ini.
3. `state.overrides[taskId]` diperbarui.
4. Detail, sidebar, dan data turunan dirender ulang.
5. Fokus dikembalikan ke tombol status.
6. Toast tampil 3.6 detik.

Dampak yang terverifikasi: menandai `bd-w8` selesai mengubah statistik dari `12/6/5/5` menjadi `11/5/5/6`, dan kartu tersebut pindah ke grup selesai.

## 11. Gulir dan Lapisan

- Perpindahan layar normal menggulir ke atas.
- Perpindahan dengan `restoreScrollY` memulihkan posisi pada frame berikutnya.
- Modal mengunci gulir body; drawer juga mengunci gulir body.
- Tooltip memakai posisi `fixed` dan tidak memengaruhi layout.
- `scroll-behavior` tidak diset global; gulir halus hanya diminta eksplisit saat submit dari Beranda dan dihormati oleh `prefers-reduced-motion`.

## 12. Animasi

| Animasi | Durasi | Catatan |
| --- | --- | --- |
| Masuk layar | 180 ms | Opacity + translasi 4 px |
| Hover kartu | 150 ms | Border, bayangan, translasi 1 px |
| Drawer | 200 ms | Transform |
| Toast | 180 ms | Opacity + translasi |
| Modal | 180 ms | Opacity + skala |

Dengan `prefers-reduced-motion: reduce`, durasi animasi dan transisi dipangkas mendekati nol dan gulir halus menjadi langsung.

## 13. Penanganan Kondisi Tepi

| Kondisi | Perilaku |
| --- | --- |
| ID tugas tidak ditemukan | Toast `Tugas tidak ditemukan.`; dari pratinjau, pesan menjadi `Tugas tidak ditemukan. Anda dikembalikan ke daftar tugas.`; daftar tidak berubah |
| ID kelas tidak ditemukan | Toast `Kelas tidak ditemukan.`; pindah ke L2 |
| Detail tanpa tugas valid | Toast; pindah ke L2 |
| Data kosong | Empty state, bukan error |
| Query hanya spasi | Dianggap kosong |
| Query angka `0` | Tidak cocok dengan tugas mana pun |
| Judul tanpa nomor | Tanpa lencana; pencarian angka tidak menemukannya |
| Filter menghasilkan 0 | Empty state dengan reset |
| Modal dibuka saat drawer terbuka | Drawer ditutup lebih dulu oleh aksi navigasi; modal tidak dibuka di atas drawer |
| Resize melewati 1024 px saat drawer terbuka | Drawer disinkronkan dan state ditutup |
| JavaScript mati | `<noscript>` menjelaskan bahwa fitur memerlukan JavaScript |

## 14. Checklist Interaksi yang Dapat Diuji

- [x] Klik kartu membuka modal dan fokus masuk ke panel.
- [x] Tab delapan kali tetap berada di dalam modal.
- [x] Escape menutup modal dan mengembalikan fokus ke kartu pemicu.
- [x] Klik latar modal menutup modal.
- [x] `Buka tugas` membuka detail dengan judul yang sama.
- [x] Kembali memulihkan query, jumlah hasil, dan posisi gulir (toleransi 80 px).
- [x] Kembali dari kelas memulihkan kelas dan query kelas.
- [x] Enter dari detail membuka L2 dengan query yang sama.
- [x] `Tandai selesai` mengubah status, statistik, dan kartu.
- [x] Hover 420 ms menampilkan tooltip; pointer keluar menyembunyikannya.
- [x] Fokus keyboard menampilkan tooltip; Escape menyembunyikannya.
- [x] Drawer 768 px dapat dibuka, terkurung fokus, dan ditutup dengan Escape.
- [x] `/` memfokuskan kolom pencarian.
- [x] Tombol hapus mengosongkan input dan hasil.
- [x] Filter status dan periode menyaring dengan benar.
- [x] Reset memulihkan kontrol dan daftar.
- [x] Tidak ada error konsol, permintaan eksternal, atau permintaan gagal.

Semua item di atas diverifikasi oleh `npm run test:e2e` (24 tes) dan `npm test` (32 tes).
