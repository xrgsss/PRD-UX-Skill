(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ClassroomData = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* Tanggal acuan prototipe. Semua label relatif ("Hari ini", "Terlambat 6 hari")
     dihitung dari tanggal ini agar tampilan dan pengujian deterministik. */
  const TODAY = "2026-12-18";

  const CLASSES = [
    {
      id: "rekayasa-interaksi",
      name: "Rekayasa Interaksi",
      code: "RI-31",
      initials: "RI",
      teacher: "Nadia Prameswari",
      theme: "blue",
      description: "Perancangan dan evaluasi interaksi, dari alur pengguna sampai uji kegunaan."
    },
    {
      id: "basis-data-lanjut",
      name: "Basis Data Lanjut",
      code: "BD-42",
      initials: "BD",
      teacher: "Aditya Gunawan",
      theme: "green",
      description: "Perancangan basis data, kueri lanjutan, dan pengelolaan kinerja."
    },
    {
      id: "metode-penelitian",
      name: "Metode Penelitian",
      code: "MP-07",
      initials: "MP",
      teacher: "Sari Wulandari",
      theme: "amber",
      description: "Penyusunan instrumen, pengumpulan data, dan analisis penelitian."
    }
  ];

  const ASSIGNMENTS = [
    {
      id: "ri-w1",
      classId: "rekayasa-interaksi",
      title: "WORKSHEET 1: Pengenalan Rekayasa Interaksi",
      topic: "Pengantar HCI",
      summary: "Kenali konsep dasar interaksi manusia dan komputer lewat contoh sehari-hari.",
      description:
        "Tugas pengantar untuk mengenali bagaimana manusia berinteraksi dengan komputer dan peran antarmuka dalam pengalaman sehari-hari.",
      due: "2026-09-08",
      dueTime: "23.59",
      weight: 5,
      status: "Selesai",
      instructions: [
        "Tuliskan tiga contoh interaksi manusia dan komputer yang Anda temui setiap hari.",
        "Jelaskan peran antarmuka pada setiap contoh.",
        "Tutup dengan satu paragraf refleksi singkat."
      ],
      deliverable: "Catatan satu halaman berisi tiga contoh dan refleksi.",
      rubric: [
        { criterion: "Ketepatan contoh", weight: 40, descriptor: "Tiga contoh interaksi relevan dengan pengalaman sehari-hari." },
        { criterion: "Analisis peran antarmuka", weight: 35, descriptor: "Peran antarmuka pada setiap contoh dijelaskan dengan jelas." },
        { criterion: "Refleksi", weight: 25, descriptor: "Refleksi singkat menunjukkan pemahaman konsep dasar." }
      ]
    },
    {
      id: "ri-w7",
      classId: "rekayasa-interaksi",
      title: "WORKSHEET 7: Analisis Kebutuhan",
      topic: "Analisis kebutuhan",
      summary: "Petakan kebutuhan pengguna dari satu aplikasi yang Anda pakai setiap hari.",
      description:
        "Pilih satu aplikasi yang Anda gunakan setiap hari, lalu petakan kebutuhan pengguna utamanya dan kelompokkan menjadi kebutuhan fungsional dan nonfungsional.",
      due: "2026-12-08",
      dueTime: "23.59",
      weight: 10,
      status: "Selesai",
      instructions: [
        "Pilih satu aplikasi yang Anda gunakan setiap hari, lalu catat tiga kebutuhan pengguna utamanya.",
        "Kelompokkan temuan menjadi kebutuhan fungsional dan nonfungsional.",
        "Sertakan satu kutipan wawancara singkat sebagai bukti."
      ],
      deliverable: "Dokumen dua halaman berisi tabel kebutuhan dan catatan wawancara.",
      rubric: [
        { criterion: "Ketepatan kebutuhan", weight: 40, descriptor: "Kebutuhan sesuai masalah pengguna dan tidak tumpang tindih." },
        { criterion: "Dukungan bukti", weight: 35, descriptor: "Kutipan atau observasi dikaitkan secara jelas dengan setiap kebutuhan." },
        { criterion: "Kejelasan penyajian", weight: 25, descriptor: "Tabel mudah dibaca dan istilah dipakai konsisten." }
      ]
    },
    {
      id: "ri-w8",
      classId: "rekayasa-interaksi",
      title: "WORKSHEET 8: Perancangan Alur Pengguna",
      topic: "Alur pengguna",
      summary: "Gambarkan alur utama dari daftar tugas sampai detail tugas beserta jalur kembalinya.",
      description:
        "Rancang alur pengguna dari halaman daftar tugas hingga detail tugas, lengkap dengan titik keputusan dan kondisi kembali ke layar asal.",
      due: "2026-12-12",
      dueTime: "23.59",
      weight: 15,
      status: "Aktif",
      instructions: [
        "Gambarkan alur utama dari halaman daftar tugas sampai detail tugas.",
        "Tandai titik keputusan dan satu kondisi kembali ke layar asal.",
        "Beri catatan singkat untuk setiap langkah."
      ],
      deliverable: "Diagram alur satu halaman dan catatan keputusan desain.",
      rubric: [
        { criterion: "Kelengkapan alur", weight: 40, descriptor: "Semua langkah utama dan jalur alternatif tergambar." },
        { criterion: "Logika keputusan", weight: 35, descriptor: "Titik keputusan dan kondisi kembali dijelaskan dengan tepat." },
        { criterion: "Keterbacaan diagram", weight: 25, descriptor: "Simbol, label, dan arah alur mudah diikuti." }
      ]
    },
    {
      id: "ri-w9",
      classId: "rekayasa-interaksi",
      title: "WORKSHEET 9: Prototipe Kertas",
      topic: "Prototipe kertas",
      summary: "Buat prototipe kertas tiga layar utama dan satu skenario pengujian.",
      description:
        "Wujudkan rancangan tiga layar utama dalam bentuk prototipe kertas agar alur dan tata letaknya mudah diuji sejak awal.",
      due: "2026-12-15",
      dueTime: "23.59",
      weight: 15,
      status: "Aktif",
      instructions: [
        "Buat prototipe kertas untuk tiga layar utama: daftar tugas, pratinjau, dan detail.",
        "Siapkan satu skenario tugas yang memakai alur utama.",
        "Foto atau pindai setiap layar dengan label nomor urut."
      ],
      deliverable: "Berkas gambar prototipe kertas dan satu paragraf ringkasan skenario.",
      rubric: [
        { criterion: "Cakupan layar", weight: 35, descriptor: "Tiga layar utama tersedia dan saling terhubung." },
        { criterion: "Kesesuaian skenario", weight: 40, descriptor: "Prototipe mendukung tugas pengguna dari awal sampai akhir." },
        { criterion: "Kejelasan anotasi", weight: 25, descriptor: "Bagian yang perlu diuji ditandai dengan jelas." }
      ]
    },
    {
      id: "ri-w10",
      classId: "rekayasa-interaksi",
      title: "WORKSHEET 10: Evaluasi Heuristik",
      topic: "Evaluasi heuristik",
      summary: "Periksa prototipe dengan sepuluh heuristik Nielsen dan urutkan temuan menurut keparahan.",
      description:
        "Nilai prototipe terhadap sepuluh heuristik Nielsen, catat temuan beserta tingkat keparahannya, lalu usulkan perbaikan yang dapat ditindaklanjuti.",
      due: "2026-12-18",
      dueTime: "23.59",
      weight: 15,
      status: "Aktif",
      instructions: [
        "Periksa prototipe dengan sepuluh heuristik Nielsen.",
        "Catat minimal lima temuan, tingkat keparahan, dan usulan perbaikan.",
        "Pisahkan temuan yang menghambat alur utama."
      ],
      deliverable: "Tabel temuan heuristik dengan bukti layar dan rekomendasi.",
      rubric: [
        { criterion: "Ketepatan temuan", weight: 40, descriptor: "Temuan benar-benar melanggar heuristik yang dirujuk." },
        { criterion: "Prioritas keparahan", weight: 30, descriptor: "Tingkat keparahan beralasan dan konsisten." },
        { criterion: "Rekomendasi", weight: 30, descriptor: "Usulan perbaikan dapat ditindaklanjuti." }
      ]
    },
    {
      id: "ri-w11",
      classId: "rekayasa-interaksi",
      title: "WORKSHEET 11: Uji Kegunaan",
      topic: "Uji kegunaan",
      summary: "Susun rencana uji kegunaan untuk alur pencarian dan pratinjau tugas.",
      description:
        "Siapkan rencana uji kegunaan yang terukur: skenario tugas, kriteria keberhasilan, dan pertanyaan pasca uji untuk alur pencarian serta pratinjau.",
      due: "2026-12-22",
      dueTime: "23.59",
      weight: 15,
      status: "Aktif",
      instructions: [
        "Susun lima tugas uji untuk alur pencarian dan pratinjau.",
        "Tulis skenario, kriteria keberhasilan, dan pertanyaan pasca uji.",
        "Lakukan uji coba dengan satu rekan sebagai pilot."
      ],
      deliverable: "Rencana uji kegunaan dan catatan pilot.",
      rubric: [
        { criterion: "Kualitas skenario", weight: 40, descriptor: "Skenario jelas, realistis, dan tidak mengarahkan jawaban." },
        { criterion: "Kriteria keberhasilan", weight: 35, descriptor: "Keberhasilan tugas dapat diamati dan diukur." },
        { criterion: "Catatan pilot", weight: 25, descriptor: "Perbaikan dari uji coba pilot dijelaskan." }
      ]
    },
    {
      id: "ri-w12",
      classId: "rekayasa-interaksi",
      title: "WORKSHEET 12: Laporan Evaluasi",
      topic: "Laporan evaluasi",
      summary: "Rangkum temuan uji kegunaan dan rumuskan tiga rekomendasi perbaikan.",
      description:
        "Susun laporan evaluasi yang menghubungkan temuan uji kegunaan dengan tujuan desain, disertai rekomendasi perbaikan yang dapat diuji ulang.",
      due: "2026-12-29",
      dueTime: "23.59",
      weight: 20,
      status: "Aktif",
      instructions: [
        "Rangkum temuan uji kegunaan dan hubungkan dengan tujuan desain.",
        "Tulis tiga rekomendasi perbaikan yang dapat diuji ulang.",
        "Cantumkan keterbatasan pengujian dan pertimbangan etika."
      ],
      deliverable: "Laporan evaluasi 4 sampai 6 halaman.",
      rubric: [
        { criterion: "Analisis temuan", weight: 40, descriptor: "Temuan dihubungkan dengan bukti dan tujuan desain." },
        { criterion: "Rekomendasi", weight: 35, descriptor: "Rekomendasi spesifik, prioritas jelas, dan dapat diuji." },
        { criterion: "Keterbatasan dan etika", weight: 25, descriptor: "Batasan pengujian dan penanganan data dijelaskan." }
      ]
    },
    {
      id: "bd-w7",
      classId: "basis-data-lanjut",
      title: "WORKSHEET 7: Normalisasi Tabel",
      topic: "Normalisasi",
      summary: "Normalisasi tabel studi kasus sampai bentuk normal ketiga (3NF).",
      description:
        "Ambil satu tabel denormalisasi dari studi kasus, lakukan normalisasi bertahap sampai 3NF, lalu jelaskan alasan setiap pemisahan tabel.",
      due: "2026-12-09",
      dueTime: "23.59",
      weight: 10,
      status: "Aktif",
      instructions: [
        "Ambil satu tabel denormalisasi dari studi kasus yang disediakan.",
        "Lakukan normalisasi sampai bentuk normal ketiga.",
        "Jelaskan alasan setiap pemisahan tabel."
      ],
      deliverable: "Langkah normalisasi dan skema akhir.",
      rubric: [
        { criterion: "Ketepatan 3NF", weight: 40, descriptor: "Skema akhir memenuhi bentuk normal ketiga." },
        { criterion: "Alasan pemisahan", weight: 35, descriptor: "Setiap pemisahan didasarkan pada ketergantungan fungsional." },
        { criterion: "Skema akhir", weight: 25, descriptor: "Kunci, relasi, dan atribut ditulis dengan jelas." }
      ]
    },
    {
      id: "bd-w8",
      classId: "basis-data-lanjut",
      title: "WORKSHEET 8: Kueri Lanjutan",
      topic: "Kueri lanjutan",
      summary: "Tulis lima kueri yang memakai join, agregasi, dan subkueri.",
      description:
        "Latih penulisan kueri lanjutan dengan join, agregasi, dan subkueri, lalu jelaskan cara kerja setiap kueri.",
      due: "2026-12-11",
      dueTime: "23.59",
      weight: 10,
      status: "Aktif",
      instructions: [
        "Tulis lima kueri lanjutan yang memakai join, agregasi, dan subkueri.",
        "Sertakan penjelasan singkat untuk setiap kueri.",
        "Uji kueri pada data contoh dan tempelkan hasilnya."
      ],
      deliverable: "Berkas kueri dan tangkapan hasil.",
      rubric: [
        { criterion: "Kebenaran kueri", weight: 40, descriptor: "Kueri menghasilkan data yang diminta." },
        { criterion: "Variasi teknik", weight: 30, descriptor: "Join, agregasi, dan subkueri dipakai secara tepat." },
        { criterion: "Penjelasan", weight: 30, descriptor: "Tujuan dan cara kerja setiap kueri dijelaskan." }
      ]
    },
    {
      id: "bd-w9",
      classId: "basis-data-lanjut",
      title: "WORKSHEET 9: Indeks dan Kinerja",
      topic: "Indeks dan kinerja",
      summary: "Bandingkan waktu eksekusi kueri sebelum dan sesudah pemasangan indeks.",
      description:
        "Ukur dampak indeks terhadap kinerja kueri, lalu simpulkan kapan indeks membantu dan kapan justru membebani.",
      due: "2026-12-16",
      dueTime: "23.59",
      weight: 10,
      status: "Selesai",
      instructions: [
        "Bandingkan waktu eksekusi kueri sebelum dan sesudah indeks.",
        "Jelaskan kapan indeks membantu dan kapan justru membebani.",
        "Simpulkan pilihan indeks untuk studi kasus."
      ],
      deliverable: "Tabel pengukuran dan analisis singkat.",
      rubric: [
        { criterion: "Pengukuran", weight: 40, descriptor: "Data waktu eksekusi diambil dengan cara yang konsisten." },
        { criterion: "Analisis", weight: 35, descriptor: "Perbedaan kinerja dijelaskan dengan benar." },
        { criterion: "Kesimpulan", weight: 25, descriptor: "Pilihan indeks didukung hasil pengukuran." }
      ]
    },
    {
      id: "bd-w10",
      classId: "basis-data-lanjut",
      title: "WORKSHEET 10: Transaksi dan Isolasi",
      topic: "Transaksi",
      summary: "Rancang dua transaksi multi-tabel dan tentukan tingkat isolasi yang sesuai.",
      description:
        "Rancang transaksi yang mengubah lebih dari satu tabel, pilih tingkat isolasi yang tepat, dan tunjukkan cara rollback saat terjadi kegagalan.",
      due: "2026-12-19",
      dueTime: "23.59",
      weight: 15,
      status: "Aktif",
      instructions: [
        "Rancang dua transaksi yang mengubah lebih dari satu tabel.",
        "Tentukan tingkat isolasi yang sesuai dan jelaskan risikonya.",
        "Tunjukkan contoh rollback saat terjadi kegagalan."
      ],
      deliverable: "Skrip transaksi dan catatan pengujian.",
      rubric: [
        { criterion: "Kebenaran transaksi", weight: 40, descriptor: "Perubahan data konsisten dan dapat dibatalkan." },
        { criterion: "Pemilihan isolasi", weight: 35, descriptor: "Tingkat isolasi sesuai kebutuhan dan risikonya dijelaskan." },
        { criterion: "Penanganan kegagalan", weight: 25, descriptor: "Rollback dan pemulihan ditunjukkan dengan jelas." }
      ]
    },
    {
      id: "bd-kuis",
      classId: "basis-data-lanjut",
      title: "Kuis Akhir Semester",
      topic: "Kuis akhir",
      summary: "Kerjakan 20 soal pilihan ganda tentang normalisasi, indeks, dan transaksi.",
      description:
        "Kuis akhir semester yang mencakup normalisasi, indeks, dan transaksi. Dikerjakan mandiri tanpa membuka catatan.",
      due: "2026-12-21",
      dueTime: "23.59",
      weight: 20,
      status: "Aktif",
      instructions: [
        "Kerjakan 20 soal pilihan ganda tentang normalisasi, indeks, dan transaksi.",
        "Tuliskan alasan singkat untuk lima soal perhitungan.",
        "Kuis dikerjakan mandiri tanpa membuka catatan."
      ],
      deliverable: "Jawaban kuis dan lembar alasan.",
      rubric: [
        { criterion: "Ketepatan jawaban", weight: 70, descriptor: "Jawaban sesuai kunci dan kaidah basis data." },
        { criterion: "Alasan perhitungan", weight: 20, descriptor: "Langkah perhitungan ditulis dengan benar." },
        { criterion: "Kerapian", weight: 10, descriptor: "Lembar jawaban mudah diperiksa." }
      ]
    },
    {
      id: "mp-w7",
      classId: "metode-penelitian",
      title: "WORKSHEET 7: Studi Literatur",
      topic: "Studi literatur",
      summary: "Ringkas lima artikel relevan dan tandai celah penelitian yang muncul.",
      description:
        "Pilih lima artikel yang relevan dengan topik penelitian, ringkas tujuan, metode, dan temuannya, lalu tandai celah penelitian yang muncul.",
      due: "2026-12-09",
      dueTime: "23.59",
      weight: 10,
      status: "Selesai",
      instructions: [
        "Pilih lima artikel yang relevan dengan topik penelitian Anda.",
        "Ringkas tujuan, metode, dan temuan setiap artikel.",
        "Tandai celah penelitian yang muncul dari kelima artikel."
      ],
      deliverable: "Matriks literatur dan satu paragraf sintesis.",
      rubric: [
        { criterion: "Relevansi artikel", weight: 40, descriptor: "Artikel sesuai topik dan mutu sumbernya jelas." },
        { criterion: "Kedalaman ringkasan", weight: 35, descriptor: "Tujuan, metode, dan temuan diringkas dengan tepat." },
        { criterion: "Sintesis", weight: 25, descriptor: "Celah penelitian disimpulkan dari pola antartikel." }
      ]
    },
    {
      id: "mp-w8",
      classId: "metode-penelitian",
      title: "WORKSHEET 8: Matriks Penelitian",
      topic: "Matriks penelitian",
      summary: "Susun matriks dari rumusan masalah sampai metode analisis.",
      description:
        "Susun matriks penelitian yang menghubungkan rumusan masalah, data, dan metode analisis dalam satu halaman.",
      due: "2026-12-14",
      dueTime: "23.59",
      weight: 10,
      status: "Aktif",
      instructions: [
        "Susun matriks penelitian dari rumusan masalah sampai metode analisis.",
        "Pastikan setiap pertanyaan penelitian punya data dan metode yang sesuai.",
        "Beri catatan untuk bagian yang masih perlu diperkuat."
      ],
      deliverable: "Matriks penelitian satu halaman.",
      rubric: [
        { criterion: "Konsistensi komponen", weight: 40, descriptor: "Rumusan masalah, data, dan analisis saling terhubung." },
        { criterion: "Kesesuaian metode", weight: 35, descriptor: "Metode cocok dengan jenis data dan pertanyaan." },
        { criterion: "Catatan perbaikan", weight: 25, descriptor: "Bagian yang lemah ditandai dengan alasan." }
      ]
    },
    {
      id: "mp-w9",
      classId: "metode-penelitian",
      title: "WORKSHEET 9: Instrumen Wawancara",
      topic: "Instrumen wawancara",
      summary: "Susun panduan wawancara semiterstruktur dan catat hasil uji coba.",
      description:
        "Kembangkan panduan wawancara semiterstruktur untuk tiga informan, lalu perbaiki berdasarkan wawancara percobaan.",
      due: "2026-12-17",
      dueTime: "23.59",
      weight: 15,
      status: "Aktif",
      instructions: [
        "Susun panduan wawancara semiterstruktur untuk tiga informan.",
        "Tulis pertanyaan pembuka, pertanyaan inti, dan pertanyaan penutup.",
        "Lakukan satu wawancara percobaan dan catat perbaikan panduan."
      ],
      deliverable: "Panduan wawancara dan catatan uji coba.",
      rubric: [
        { criterion: "Kualitas pertanyaan", weight: 40, descriptor: "Pertanyaan terbuka, jelas, dan tidak mengarahkan." },
        { criterion: "Alur wawancara", weight: 35, descriptor: "Pembuka, inti, dan penutup tersusun logis." },
        { criterion: "Catatan uji coba", weight: 25, descriptor: "Perbaikan dari wawancara percobaan dijelaskan." }
      ]
    },
    {
      id: "mp-w11",
      classId: "metode-penelitian",
      title: "WORKSHEET 11: Analisis Data Kualitatif",
      topic: "Analisis kualitatif",
      summary: "Kodekan transkrip wawancara menjadi tema utama beserta kutipan pendukung.",
      description:
        "Olah transkrip wawancara menjadi kode dan tema, lalu tunjukkan kutipan pendukung untuk setiap tema yang terbentuk.",
      due: "2026-12-23",
      dueTime: "23.59",
      weight: 15,
      status: "Selesai",
      instructions: [
        "Kodekan transkrip wawancara menjadi tema utama.",
        "Tunjukkan kutipan pendukung untuk setiap tema.",
        "Jelaskan proses penggabungan kode menjadi tema."
      ],
      deliverable: "Tabel kode, tema, dan kutipan pendukung.",
      rubric: [
        { criterion: "Konsistensi pengodean", weight: 40, descriptor: "Kode dipakai dengan makna yang stabil." },
        { criterion: "Dukungan kutipan", weight: 35, descriptor: "Setiap tema didukung kutipan yang sesuai." },
        { criterion: "Refleksi proses", weight: 25, descriptor: "Proses penggabungan kode menjadi tema dijelaskan." }
      ]
    },
    {
      id: "mp-rangkuman",
      classId: "metode-penelitian",
      title: "Rangkuman Validitas dan Reliabilitas",
      topic: "Validitas dan reliabilitas",
      summary: "Rangkum perbedaan validitas dan reliabilitas dalam penelitian kualitatif.",
      description:
        "Rangkum perbedaan validitas dan reliabilitas dalam penelitian kualitatif, lengkapi dengan contoh ancaman validitas dan cara mengatasinya.",
      due: "2026-12-20",
      dueTime: "23.59",
      weight: 10,
      status: "Aktif",
      instructions: [
        "Rangkum perbedaan validitas dan reliabilitas dalam penelitian kualitatif.",
        "Beri satu contoh ancaman validitas dan cara mengatasinya.",
        "Tulis rujukan singkat untuk klaim utama."
      ],
      deliverable: "Rangkuman satu halaman dengan rujukan.",
      rubric: [
        { criterion: "Ketepatan konsep", weight: 40, descriptor: "Perbedaan validitas dan reliabilitas dijelaskan dengan tepat." },
        { criterion: "Contoh penerapan", weight: 35, descriptor: "Contoh ancaman dan penanganannya masuk akal." },
        { criterion: "Rujukan", weight: 25, descriptor: "Klaim utama didukung sumber yang sesuai." }
      ]
    }
  ];

  return {
    TODAY: TODAY,
    CLASSES: CLASSES,
    ASSIGNMENTS: ASSIGNMENTS
  };
});
