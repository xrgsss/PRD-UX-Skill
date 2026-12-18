"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const data = require("../js/data.js");
const core = require("../js/core.js");

const { TODAY, CLASSES, ASSIGNMENTS } = data;
const normalize = (value) => core.withStatusOverrides(ASSIGNMENTS, value);

function titles(list) {
  return list.map((task) => task.title).sort();
}

/* --------------------------------------------------------------------------
   Integritas data contoh
   -------------------------------------------------------------------------- */

test("data: 3 kelas dan 17 tugas dengan status hanya Aktif atau Selesai", () => {
  assert.equal(CLASSES.length, 3);
  assert.equal(ASSIGNMENTS.length, 17);
  assert.equal(TODAY, "2026-12-18");
  ASSIGNMENTS.forEach((task) => {
    assert.ok(task.status === "Aktif" || task.status === "Selesai", task.id + " status valid");
  });
  assert.equal(ASSIGNMENTS.filter((task) => task.status === "Aktif").length, 12);
  assert.equal(ASSIGNMENTS.filter((task) => task.status === "Selesai").length, 5);
});

test("data: id unik, kelas valid, dan tanggal ISO valid", () => {
  const ids = new Set(ASSIGNMENTS.map((task) => task.id));
  assert.equal(ids.size, ASSIGNMENTS.length);
  const classIds = new Set(CLASSES.map((item) => item.id));
  ASSIGNMENTS.forEach((task) => {
    assert.ok(classIds.has(task.classId), task.id + " classId dikenal");
    assert.match(task.due, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(new Date(task.due + "T00:00:00Z").getTime()));
    assert.match(task.dueTime, /^\d{2}\.\d{2}$/);
  });
});

test("data: setiap tugas punya topik, ringkasan, deskripsi, instruksi, dan rubrik 100%", () => {
  ASSIGNMENTS.forEach((task) => {
    assert.ok(task.topic && task.topic.trim().length > 0, task.id + " topic");
    assert.ok(task.summary && task.summary.trim().length > 0, task.id + " summary");
    assert.ok(task.description && task.description.trim().length > 0, task.id + " description");
    assert.ok(task.deliverable && task.deliverable.trim().length > 0, task.id + " deliverable");
    assert.ok(Array.isArray(task.instructions) && task.instructions.length >= 3, task.id + " instructions");
    assert.ok(Array.isArray(task.rubric) && task.rubric.length >= 3, task.id + " rubric");
    const totalWeight = task.rubric.reduce((sum, item) => sum + item.weight, 0);
    assert.equal(totalWeight, 100, task.id + " bobot rubrik 100");
    task.rubric.forEach((item) => {
      assert.ok(item.criterion && item.descriptor, task.id + " rubrik lengkap");
    });
  });
});

test("data: WORKSHEET 1 ada sebagai tugas selesai dan mudah ditemukan", () => {
  const w1 = core.getTaskById("ri-w1", ASSIGNMENTS);
  assert.ok(w1, "ri-w1 ada");
  assert.equal(w1.title, "WORKSHEET 1: Pengenalan Rekayasa Interaksi");
  assert.equal(w1.status, "Selesai");
  assert.equal(w1.classId, "rekayasa-interaksi");
  const results = core.filterTasks(ASSIGNMENTS, { query: "WORKSHEET 1" });
  assert.deepEqual(results.map((task) => task.id), ["ri-w1"]);
});

/* --------------------------------------------------------------------------
   Parsing judul
   -------------------------------------------------------------------------- */

test("parse: WORKSHEET 8 dan WORKSHEET 10 terurai dengan nomor berbeda", () => {
  const w8 = core.parseAssignmentTitle("WORKSHEET 8: Perancangan Alur Pengguna");
  const w10 = core.parseAssignmentTitle("WORKSHEET 10: Evaluasi Heuristik");

  assert.equal(w8.hasNumber, true);
  assert.equal(w8.number, 8);
  assert.equal(w8.numberLabel, "8");
  assert.equal(w8.coreName, "WORKSHEET");
  assert.equal(w8.subtitle, "Perancangan Alur Pengguna");
  assert.equal(w8.fullTitle, "WORKSHEET 8: Perancangan Alur Pengguna");

  assert.equal(w10.hasNumber, true);
  assert.equal(w10.number, 10);
  assert.equal(w10.numberLabel, "10");
  assert.equal(w10.coreName, "WORKSHEET");
  assert.equal(w10.subtitle, "Evaluasi Heuristik");

  assert.notEqual(w8.numberLabel, w10.numberLabel);
  assert.notEqual(w8.subtitle, w10.subtitle);
});

test("parse: pemisah hyphen, pipe, dan nomor tanpa subjudul", () => {
  const hyphen = core.parseAssignmentTitle("WORKSHEET 9 - Prototipe Kertas");
  assert.equal(hyphen.number, 9);
  assert.equal(hyphen.subtitle, "Prototipe Kertas");

  const pipe = core.parseAssignmentTitle("WORKSHEET 11 | Uji Kegunaan");
  assert.equal(pipe.number, 11);
  assert.equal(pipe.subtitle, "Uji Kegunaan");

  const numberOnly = core.parseAssignmentTitle("WORKSHEET 12");
  assert.equal(numberOnly.number, 12);
  assert.equal(numberOnly.subtitle, "");
});

test("parse: judul tanpa nomor memakai judul lengkap sebagai nama inti", () => {
  const kuis = core.parseAssignmentTitle("Kuis Akhir Semester");
  assert.equal(kuis.hasNumber, false);
  assert.equal(kuis.number, null);
  assert.equal(kuis.numberLabel, "");
  assert.equal(kuis.coreName, "Kuis Akhir Semester");
  assert.equal(kuis.subtitle, "");

  const rangkuman = core.parseAssignmentTitle("Rangkuman Validitas dan Reliabilitas");
  assert.equal(rangkuman.hasNumber, false);
  assert.equal(rangkuman.number, null);
  assert.equal(rangkuman.coreName, "Rangkuman Validitas dan Reliabilitas");
});

test("parse: angka 4 digit tidak dianggap nomor tugas", () => {
  const fourDigit = core.parseAssignmentTitle("Laporan 2026");
  assert.equal(fourDigit.hasNumber, false);
  assert.equal(fourDigit.number, null);
  assert.equal(fourDigit.coreName, "Laporan 2026");
});

/* --------------------------------------------------------------------------
   Tanggal, tenggat, dan periode
   -------------------------------------------------------------------------- */

test("tanggal: format Indonesia deterministik", () => {
  const today = core.formatDateLong(TODAY);
  assert.equal(today, "Jumat, 18 Desember 2026");
  assert.equal(core.formatDateShort(TODAY), "18 Des 2026");

  const task = core.getTaskById("ri-w10", ASSIGNMENTS);
  assert.equal(core.formatDueLong(task), "Jumat, 18 Desember 2026, 23.59");
  assert.equal(core.formatDueCompact(task), "18 Des 2026, 23.59");
  assert.equal(core.formatDueShort(task), "18 Des 2026");
  assert.deepEqual(core.getDeadlineParts(task), { day: "18", month: "Des" });

  const w8 = core.getTaskById("ri-w8", ASSIGNMENTS);
  assert.equal(core.formatDueLong(w8), "Sabtu, 12 Desember 2026, 23.59");
  assert.equal(core.getDiffDays(TODAY, w8.due), -6);
});

test("tenggat: label relatif untuk terlambat, hari ini, besok, dekat, dan jauh", () => {
  const make = (due, status) => ({ id: "x", due, dueTime: "23.59", status: status || "Aktif", title: "X" });

  const overdue = core.getDeadlineMeta(make("2026-12-11"), TODAY);
  assert.equal(overdue.label, "Terlambat 7 hari");
  assert.equal(overdue.tone, "overdue");
  assert.equal(overdue.isOverdue, true);
  assert.equal(overdue.diff, -7);

  const today = core.getDeadlineMeta(make("2026-12-18"), TODAY);
  assert.equal(today.label, "Hari ini");
  assert.equal(today.tone, "today");
  assert.equal(today.isOverdue, false);

  const tomorrow = core.getDeadlineMeta(make("2026-12-19"), TODAY);
  assert.equal(tomorrow.label, "Besok");
  assert.equal(tomorrow.tone, "soon");

  const twoDays = core.getDeadlineMeta(make("2026-12-20"), TODAY);
  assert.equal(twoDays.label, "2 hari lagi");
  assert.equal(twoDays.tone, "soon");

  const fourDays = core.getDeadlineMeta(make("2026-12-22"), TODAY);
  assert.equal(fourDays.label, "4 hari lagi");
  assert.equal(fourDays.tone, "upcoming");

  const done = core.getDeadlineMeta(make("2026-12-11", "Selesai"), TODAY);
  assert.equal(done.label, "Selesai");
  assert.equal(done.tone, "done");
  assert.equal(done.isOverdue, false);
});

test("periode: batas sudah lewat, 7 hari ke depan, dan lebih dari 7 hari", () => {
  const at = (due) => ({ due });
  assert.equal(core.getPeriodOfTask(at("2026-12-17"), TODAY), "past");
  assert.equal(core.getPeriodOfTask(at("2026-12-18"), TODAY), "upcoming");
  assert.equal(core.getPeriodOfTask(at("2026-12-25"), TODAY), "upcoming");
  assert.equal(core.getPeriodOfTask(at("2026-12-26"), TODAY), "later");
});

test("pengelompokan: aktif urut tenggat naik, selesai urut tenggat turun", () => {
  const parts = core.splitAssignments(ASSIGNMENTS);
  assert.equal(parts.active.length, 12);
  assert.equal(parts.old.length, 5);
  assert.equal(parts.active[0].id, "bd-w7");
  assert.equal(parts.active[11].id, "ri-w12");
  assert.equal(parts.old[0].id, "mp-w11");
  assert.equal(parts.old[4].id, "ri-w1");
  parts.active.forEach((task) => assert.equal(task.status, "Aktif"));
  parts.old.forEach((task) => assert.equal(task.status, "Selesai"));
});

test("tenggat terdekat: 4 tugas aktif yang belum lewat, urut tanggal", () => {
  const upcoming = core.getUpcoming(ASSIGNMENTS, TODAY, 4);
  assert.deepEqual(upcoming.map((task) => task.id), ["ri-w10", "bd-w10", "mp-rangkuman", "bd-kuis"]);
  assert.deepEqual(upcoming.map((task) => core.getDeadlineMeta(task, TODAY).label), [
    "Hari ini",
    "Besok",
    "2 hari lagi",
    "3 hari lagi"
  ]);
});

test("statistik: aktif, terlambat, 7 hari ke depan, dan selesai", () => {
  const stats = core.getStats(ASSIGNMENTS, TODAY);
  assert.deepEqual(stats, {
    total: 17,
    active: 12,
    completed: 5,
    overdue: 6,
    dueSoon: 5,
    later: 1
  });
});

test("hitungan kelas sesuai data", () => {
  assert.deepEqual(core.getClassCounts("rekayasa-interaksi", ASSIGNMENTS), { total: 7, active: 5, completed: 2 });
  assert.deepEqual(core.getClassCounts("basis-data-lanjut", ASSIGNMENTS), { total: 5, active: 4, completed: 1 });
  assert.deepEqual(core.getClassCounts("metode-penelitian", ASSIGNMENTS), { total: 5, active: 3, completed: 2 });
});

/* --------------------------------------------------------------------------
   Pencarian
   -------------------------------------------------------------------------- */

test("cari: WORKSHEET 8 menemukan 3 tugas lintas kelas, WORKSHEET 10 menemukan 2", () => {
  const w8 = core.filterTasks(ASSIGNMENTS, { query: "WORKSHEET 8" });
  assert.deepEqual(titles(w8), [
    "WORKSHEET 8: Kueri Lanjutan",
    "WORKSHEET 8: Matriks Penelitian",
    "WORKSHEET 8: Perancangan Alur Pengguna"
  ]);
  assert.equal(core.getSearchMeta(w8).classCount, 3);

  const w10 = core.filterTasks(ASSIGNMENTS, { query: "WORKSHEET 10" });
  assert.deepEqual(titles(w10), [
    "WORKSHEET 10: Evaluasi Heuristik",
    "WORKSHEET 10: Transaksi dan Isolasi"
  ]);
  assert.equal(core.getSearchMeta(w10).classCount, 2);
  assert.equal(w8.filter((task) => w10.includes(task)).length, 0);
});

test("cari: token angka cocok persis, sehingga 1 tidak mencocokkan 10, 11, atau 12", () => {
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "1" })), [
    "WORKSHEET 1: Pengenalan Rekayasa Interaksi"
  ]);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "8" })), [
    "WORKSHEET 8: Kueri Lanjutan",
    "WORKSHEET 8: Matriks Penelitian",
    "WORKSHEET 8: Perancangan Alur Pengguna"
  ]);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "10" })), [
    "WORKSHEET 10: Evaluasi Heuristik",
    "WORKSHEET 10: Transaksi dan Isolasi"
  ]);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "9" })), [
    "WORKSHEET 9: Indeks dan Kinerja",
    "WORKSHEET 9: Instrumen Wawancara",
    "WORKSHEET 9: Prototipe Kertas"
  ]);
});

test("cari: nama inti, subjudul, topik, dan nama kelas", () => {
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "worksheet" }).length, 15);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "normalisasi" })), [
    "WORKSHEET 7: Normalisasi Tabel"
  ]);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "validitas" })), [
    "Rangkuman Validitas dan Reliabilitas"
  ]);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "kualitatif" })), [
    "WORKSHEET 11: Analisis Data Kualitatif"
  ]);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "transaksi" })), [
    "WORKSHEET 10: Transaksi dan Isolasi"
  ]);
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "basis data" }).length, 5);
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "metode penelitian" }).length, 5);
});

test("cari: tidak peka huruf besar/kecil, spasi berlebih, dan multi-token AND", () => {
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "  worksheet   8  " }).length, 3);
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "WoRkShEeT 8" }).length, 3);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "worksheet normalisasi" })), [
    "WORKSHEET 7: Normalisasi Tabel"
  ]);
  assert.deepEqual(titles(core.filterTasks(ASSIGNMENTS, { query: "8 kueri" })), [
    "WORKSHEET 8: Kueri Lanjutan"
  ]);
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "worksheet 8 kueri" }).length, 1);
});

test("cari: query kosong tidak menyaring, query tak dikenal menghasilkan nol", () => {
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "" }).length, 17);
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "   " }).length, 17);
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "tidakada" }).length, 0);
  assert.equal(core.filterTasks(ASSIGNMENTS, { query: "worksheet 99" }).length, 0);
});

/* --------------------------------------------------------------------------
   Filter status dan periode
   -------------------------------------------------------------------------- */

test("filter status: Aktif 12 tugas, Selesai 5 tugas", () => {
  const active = core.filterTasks(ASSIGNMENTS, { status: "Aktif" });
  const done = core.filterTasks(ASSIGNMENTS, { status: "Selesai" });
  assert.equal(active.length, 12);
  assert.equal(done.length, 5);
  assert.ok(active.every((task) => task.status === "Aktif"));
  assert.ok(done.every((task) => task.status === "Selesai"));
  assert.ok(done.some((task) => task.id === "ri-w1"));
});

test("filter periode: sudah lewat 10, 7 hari ke depan 6, lebih dari 7 hari 1", () => {
  assert.equal(core.filterTasks(ASSIGNMENTS, { period: "past" }).length, 10);
  assert.equal(core.filterTasks(ASSIGNMENTS, { period: "upcoming" }).length, 6);
  assert.equal(core.filterTasks(ASSIGNMENTS, { period: "later" }).length, 1);
});

test("kombinasi filter: Selesai + 7 hari ke depan hanya WORKSHEET 11 MP", () => {
  const doneSoon = core.filterTasks(ASSIGNMENTS, { status: "Selesai", period: "upcoming" });
  assert.deepEqual(doneSoon.map((task) => task.id), ["mp-w11"]);

  const overdueActive = core.filterTasks(ASSIGNMENTS, { status: "Aktif", period: "past" });
  assert.equal(overdueActive.length, 6);
});

test("kombinasi filter: kelas + query + periode + status", () => {
  const result = core.filterTasks(ASSIGNMENTS, {
    classId: "rekayasa-interaksi",
    query: "worksheet 8",
    status: "Aktif",
    period: "past"
  });
  assert.deepEqual(result.map((task) => task.id), ["ri-w8"]);

  const none = core.filterTasks(ASSIGNMENTS, {
    classId: "rekayasa-interaksi",
    query: "worksheet 8",
    status: "Selesai"
  });
  assert.equal(none.length, 0);
});

test("filter: nilai tidak dikenal dinormalisasi menjadi all", () => {
  const normalized = core.normalizeFilters({ status: "Hilang", period: "x", query: "  a   b  " });
  assert.deepEqual(normalized, { query: "a b", status: "all", period: "all", classId: null });
  assert.equal(core.isFilterActive({ status: "all", period: "all", query: "" }), false);
  assert.equal(core.isFilterActive({ status: "Selesai" }), true);
  assert.equal(core.isFilterActive({ period: "past" }), true);
  assert.equal(core.isFilterActive({ query: "x" }), true);
});

test("queryTaskBrowser: ringkasan hasil untuk browse, cari, dan filter", () => {
  const browse = core.queryTaskBrowser(ASSIGNMENTS, {});
  assert.equal(browse.total, 17);
  assert.equal(browse.activeCount, 12);
  assert.equal(browse.oldCount, 5);
  assert.equal(browse.isFiltered, false);
  assert.equal(browse.isSearching, false);

  const search1 = core.queryTaskBrowser(ASSIGNMENTS, { query: "WORKSHEET 1" });
  assert.equal(search1.total, 1);
  assert.equal(search1.activeCount, 0);
  assert.equal(search1.oldCount, 1);
  assert.equal(search1.classCount, 1);
  assert.equal(search1.isFiltered, true);
  assert.equal(search1.isSearching, true);

  const done = core.queryTaskBrowser(ASSIGNMENTS, { status: "Selesai" });
  assert.equal(done.total, 5);
  assert.equal(done.activeCount, 0);
  assert.equal(done.oldCount, 5);
  assert.equal(done.isFiltered, true);

  const activePast = core.queryTaskBrowser(ASSIGNMENTS, { status: "Aktif", period: "past" });
  assert.equal(activePast.total, 6);
  assert.equal(activePast.activeCount, 6);
  assert.equal(activePast.oldCount, 0);
});

/* --------------------------------------------------------------------------
   Perubahan status (overrides)
   -------------------------------------------------------------------------- */

test("status: menandai tugas selesai mengubah filter, statistik, dan urutan tanpa mutasi data asli", () => {
  const overrides = { "ri-w8": "Selesai" };
  const tasks = normalize(overrides);

  assert.equal(core.getTaskById("ri-w8", tasks).status, "Selesai");
  assert.equal(core.getTaskById("ri-w8", ASSIGNMENTS).status, "Aktif", "data asli tidak berubah");
  assert.equal(core.getEffectiveStatus(core.getTaskById("ri-w8", ASSIGNMENTS), overrides), "Selesai");

  const stats = core.getStats(tasks, TODAY);
  assert.equal(stats.active, 11);
  assert.equal(stats.completed, 6);
  assert.equal(stats.overdue, 5);

  const done = core.filterTasks(tasks, { status: "Selesai" });
  assert.ok(done.some((task) => task.id === "ri-w8"));
  const active = core.splitAssignments(tasks).active;
  assert.ok(!active.some((task) => task.id === "ri-w8"));

  const search = core.queryTaskBrowser(tasks, { query: "worksheet 8" });
  assert.equal(search.total, 3);
  assert.equal(search.activeCount, 2);
  assert.equal(search.oldCount, 1);
});

test("status: mengaktifkan kembali tugas selesai mengembalikannya ke daftar aktif", () => {
  const overrides = { "ri-w1": "Aktif", "ri-w8": "Selesai" };
  const tasks = normalize(overrides);
  const stats = core.getStats(tasks, TODAY);
  assert.equal(stats.active, 12);
  assert.equal(stats.completed, 5);
  assert.equal(stats.overdue, 6);
  const w1 = core.getTaskById("ri-w1", tasks);
  assert.equal(w1.status, "Aktif");
  assert.equal(core.getDeadlineMeta(w1, TODAY).tone, "overdue");
  const upcomingIds = core.getUpcoming(tasks, TODAY, 4).map((task) => task.id);
  assert.ok(upcomingIds.includes("ri-w8") === false, "ri-w8 tetap selesai");
});

/* --------------------------------------------------------------------------
   Model kartu dan label
   -------------------------------------------------------------------------- */

test("model kartu: WORKSHEET 8 dan WORKSHEET 10 dapat dibedakan dari nomor, judul, dan topik", () => {
  const w8 = core.buildTaskCardModel(core.getTaskById("ri-w8", ASSIGNMENTS), { today: TODAY });
  const w10 = core.buildTaskCardModel(core.getTaskById("ri-w10", ASSIGNMENTS), { today: TODAY });

  assert.equal(w8.numberLabel, "8");
  assert.equal(w8.title, "WORKSHEET 8: Perancangan Alur Pengguna");
  assert.equal(w8.subtitle, "Perancangan Alur Pengguna");
  assert.equal(w8.topic, "Alur pengguna");
  assert.equal(w8.className, "Rekayasa Interaksi");
  assert.equal(w8.classCode, "RI-31");
  assert.equal(w8.status, "Aktif");
  assert.equal(w8.statusTone, "active");
  assert.equal(w8.deadlineTone, "overdue");
  assert.equal(w8.deadlineLabel, "Terlambat 6 hari");
  assert.equal(w8.dueLong, "Sabtu, 12 Desember 2026, 23.59");
  assert.equal(w8.isOverdue, true);

  assert.equal(w10.numberLabel, "10");
  assert.equal(w10.title, "WORKSHEET 10: Evaluasi Heuristik");
  assert.equal(w10.topic, "Evaluasi heuristik");
  assert.equal(w10.deadlineTone, "today");
  assert.equal(w10.deadlineLabel, "Hari ini");
  assert.equal(w10.dueLong, "Jumat, 18 Desember 2026, 23.59");
  assert.equal(w10.isOverdue, false);

  assert.notEqual(w8.numberLabel, w10.numberLabel);
  assert.notEqual(w8.topic, w10.topic);
  assert.notEqual(w8.dueLong, w10.dueLong);
});

test("model kartu: fallback judul tanpa nomor dan status selesai", () => {
  const kuis = core.buildTaskCardModel(core.getTaskById("bd-kuis", ASSIGNMENTS), { today: TODAY });
  assert.equal(kuis.hasNumber, false);
  assert.equal(kuis.number, null);
  assert.equal(kuis.numberLabel, "");
  assert.equal(kuis.title, "Kuis Akhir Semester");
  assert.equal(kuis.coreName, "Kuis Akhir Semester");
  assert.equal(kuis.subtitle, "");
  assert.equal(kuis.topic, "Kuis akhir");
  assert.equal(kuis.deadlineLabel, "3 hari lagi");
  assert.equal(kuis.deadlineTone, "soon");

  const done = core.buildTaskCardModel(core.getTaskById("ri-w1", ASSIGNMENTS), { today: TODAY });
  assert.equal(done.hasNumber, true);
  assert.equal(done.numberLabel, "1");
  assert.equal(done.statusTone, "done");
  assert.equal(done.deadlineTone, "done");
  assert.equal(done.deadlineLabel, "Selesai");
  assert.equal(done.isOverdue, false);
});

test("model kartu: bagian tanggal dan format panjang", () => {
  const w10 = core.buildTaskCardModel(core.getTaskById("ri-w10", ASSIGNMENTS), { today: TODAY });
  assert.deepEqual(w10.deadlineParts, { day: "18", month: "Des" });
  assert.equal(w10.dueCompact, "18 Des 2026, 23.59");
  assert.equal(w10.dueShort, "18 Des 2026");
});

test("describeFilters: merangkum filter aktif", () => {
  assert.deepEqual(core.describeFilters({ query: "worksheet", status: "Aktif", period: "upcoming" }), [
    "pencarian “worksheet”",
    "status Aktif",
    "periode 7 hari ke depan"
  ]);
  assert.deepEqual(core.describeFilters({}), []);
});
