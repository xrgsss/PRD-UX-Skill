(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./data.js"));
  } else {
    root.ClassroomCore = factory(root.ClassroomData);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (data) {
  "use strict";

  const DEFAULT_TODAY = data && data.TODAY ? data.TODAY : "2026-12-18";
  const DEFAULT_CLASSES = data && data.CLASSES ? data.CLASSES : [];
  const DEFAULT_ASSIGNMENTS = data && data.ASSIGNMENTS ? data.ASSIGNMENTS : [];

  const STATUS_ACTIVE = "Aktif";
  const STATUS_DONE = "Selesai";
  const UPCOMING_WINDOW_DAYS = 7;

  const STATUS_FILTERS = [
    { value: "all", label: "Semua status" },
    { value: STATUS_ACTIVE, label: "Aktif" },
    { value: STATUS_DONE, label: "Selesai" }
  ];

  const PERIOD_FILTERS = [
    { value: "all", label: "Semua periode" },
    { value: "upcoming", label: "7 hari ke depan" },
    { value: "later", label: "Lebih dari 7 hari" },
    { value: "past", label: "Sudah lewat" }
  ];

  const PERIOD_LABELS = {
    all: "Semua periode",
    upcoming: "7 hari ke depan",
    later: "Lebih dari 7 hari",
    past: "Sudah lewat"
  };

  const STATUS_LABELS = {
    all: "Semua status",
    Aktif: "Aktif",
    Selesai: "Selesai"
  };

  /* ------------------------------------------------------------------------
     Teks dan judul
     ------------------------------------------------------------------------ */

  function normalizeText(value) {
    return String(value == null ? "" : value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function cleanQuery(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  }

  function parseAssignmentTitle(rawTitle) {
    const fullTitle = cleanQuery(rawTitle == null ? "" : rawTitle);

    if (!fullTitle) {
      return {
        fullTitle: "",
        hasNumber: false,
        number: null,
        numberLabel: "",
        coreName: "",
        subtitle: ""
      };
    }

    const withSubtitle = fullTitle.match(/^(.+?)\s+(\d{1,3})(?:\s*[:|\-\u2013\u2014\u00b7]\s*|\s+)(.+)$/);
    if (withSubtitle) {
      const number = Number(withSubtitle[2]);
      return {
        fullTitle: fullTitle,
        hasNumber: true,
        number: number,
        numberLabel: String(number),
        coreName: withSubtitle[1].trim(),
        subtitle: withSubtitle[3].trim()
      };
    }

    const numberOnly = fullTitle.match(/^(.+?)\s+(\d{1,3})$/);
    if (numberOnly) {
      const number = Number(numberOnly[2]);
      return {
        fullTitle: fullTitle,
        hasNumber: true,
        number: number,
        numberLabel: String(number),
        coreName: numberOnly[1].trim(),
        subtitle: ""
      };
    }

    return {
      fullTitle: fullTitle,
      hasNumber: false,
      number: null,
      numberLabel: "",
      coreName: fullTitle,
      subtitle: ""
    };
  }

  /* ------------------------------------------------------------------------
     Tanggal dan tenggat (semua perhitungan memakai UTC agar deterministik)
     ------------------------------------------------------------------------ */

  const dateFormatterLong = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  });

  const dateFormatterShort = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });

  const dayFormatter = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    timeZone: "UTC"
  });

  const monthFormatter = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "UTC"
  });

  function toUtcDate(isoDate) {
    return new Date(isoDate + "T00:00:00Z");
  }

  function getDiffDays(fromIso, toIso) {
    return Math.round((toUtcDate(toIso).getTime() - toUtcDate(fromIso).getTime()) / 86400000);
  }

  function formatDueLong(assignment) {
    return dateFormatterLong.format(toUtcDate(assignment.due)) + ", " + assignment.dueTime;
  }

  function formatDueCompact(assignment) {
    return dateFormatterShort.format(toUtcDate(assignment.due)) + ", " + assignment.dueTime;
  }

  function formatDueShort(assignment) {
    return dateFormatterShort.format(toUtcDate(assignment.due));
  }

  function formatDateLong(isoDate) {
    return dateFormatterLong.format(toUtcDate(isoDate));
  }

  function formatDateShort(isoDate) {
    return dateFormatterShort.format(toUtcDate(isoDate));
  }

  function getDeadlineParts(assignment) {
    const date = toUtcDate(assignment.due);
    return {
      day: dayFormatter.format(date),
      month: monthFormatter.format(date)
    };
  }

  function isOldTask(task) {
    return Boolean(task) && task.status === STATUS_DONE;
  }

  function getDeadlineMeta(task, today) {
    const reference = today || DEFAULT_TODAY;
    const diff = getDiffDays(reference, task.due);

    if (isOldTask(task)) {
      return { diff: diff, tone: "done", label: "Selesai", isOverdue: false };
    }
    if (diff < 0) {
      return {
        diff: diff,
        tone: "overdue",
        label: "Terlambat " + Math.abs(diff) + " hari",
        isOverdue: true
      };
    }
    if (diff === 0) {
      return { diff: diff, tone: "today", label: "Hari ini", isOverdue: false };
    }
    if (diff === 1) {
      return { diff: diff, tone: "soon", label: "Besok", isOverdue: false };
    }
    return {
      diff: diff,
      tone: diff <= 3 ? "soon" : "upcoming",
      label: diff + " hari lagi",
      isOverdue: false
    };
  }

  function getPeriodOfTask(task, today) {
    const diff = getDiffDays(today || DEFAULT_TODAY, task.due);
    if (diff < 0) return "past";
    if (diff <= UPCOMING_WINDOW_DAYS) return "upcoming";
    return "later";
  }

  /* ------------------------------------------------------------------------
     Status efektif (perubahan status di sesi berjalan)
     ------------------------------------------------------------------------ */

  function getEffectiveStatus(task, overrides) {
    if (overrides && Object.prototype.hasOwnProperty.call(overrides, task.id)) {
      return overrides[task.id];
    }
    return task.status;
  }

  function withStatusOverrides(tasks, overrides) {
    const source = Array.isArray(tasks) ? tasks : [];
    const hasOverrides = overrides && Object.keys(overrides).length > 0;
    if (!hasOverrides) return source.slice();
    return source.map(function (task) {
      const status = getEffectiveStatus(task, overrides);
      return status === task.status ? task : Object.assign({}, task, { status: status });
    });
  }

  /* ------------------------------------------------------------------------
     Lookup dan pengelompokan
     ------------------------------------------------------------------------ */

  function getClassById(classId, classes) {
    const list = Array.isArray(classes) ? classes : DEFAULT_CLASSES;
    return list.find(function (item) {
      return item.id === classId;
    }) || null;
  }

  function getTaskById(taskId, tasks) {
    const list = Array.isArray(tasks) ? tasks : DEFAULT_ASSIGNMENTS;
    return list.find(function (item) {
      return item.id === taskId;
    }) || null;
  }

  function getAssignmentsForClass(classId, tasks) {
    const list = Array.isArray(tasks) ? tasks : DEFAULT_ASSIGNMENTS;
    return list.filter(function (task) {
      return task.classId === classId;
    });
  }

  function compareTitle(a, b) {
    if (a.title < b.title) return -1;
    if (a.title > b.title) return 1;
    return 0;
  }

  function compareDueAsc(a, b) {
    if (a.due !== b.due) return a.due < b.due ? -1 : 1;
    const timeA = a.dueTime || "";
    const timeB = b.dueTime || "";
    if (timeA !== timeB) return timeA < timeB ? -1 : 1;
    return compareTitle(a, b);
  }

  function compareDueDesc(a, b) {
    return compareDueAsc(b, a);
  }

  function splitAssignments(tasks) {
    const list = Array.isArray(tasks) ? tasks.slice() : [];
    return {
      active: list.filter(function (task) { return !isOldTask(task); }).sort(compareDueAsc),
      old: list.filter(function (task) { return isOldTask(task); }).sort(compareDueDesc)
    };
  }

  /* Tenggat terdekat = tugas aktif yang belum lewat tenggat, urut tanggal naik.
     Tugas aktif yang sudah lewat tenggat tetap tampil di daftar dengan tanda
     "Terlambat" dan dihitung pada statistik, tetapi tidak menggeser panel ini. */
  function getUpcoming(tasks, today, limit) {
    const list = Array.isArray(tasks) ? tasks : DEFAULT_ASSIGNMENTS;
    const reference = today || DEFAULT_TODAY;
    const max = Number.isFinite(limit) ? limit : 4;
    return splitAssignments(list).active
      .filter(function (task) {
        return getDiffDays(reference, task.due) >= 0;
      })
      .slice(0, max);
  }

  function getClassCounts(classId, tasks) {
    const list = getAssignmentsForClass(classId, tasks);
    const parts = splitAssignments(list);
    return {
      total: list.length,
      active: parts.active.length,
      completed: parts.old.length
    };
  }

  function getStats(tasks, today) {
    const list = Array.isArray(tasks) ? tasks : DEFAULT_ASSIGNMENTS;
    const reference = today || DEFAULT_TODAY;
    const stats = {
      total: list.length,
      active: 0,
      completed: 0,
      overdue: 0,
      dueSoon: 0,
      later: 0
    };

    list.forEach(function (task) {
      if (isOldTask(task)) {
        stats.completed += 1;
        return;
      }
      stats.active += 1;
      const meta = getDeadlineMeta(task, reference);
      if (meta.isOverdue) stats.overdue += 1;
      else if (meta.diff <= UPCOMING_WINDOW_DAYS) stats.dueSoon += 1;
      else stats.later += 1;
    });

    return stats;
  }

  /* ------------------------------------------------------------------------
     Pencarian dan filter
     Rules:
     - Query dipecah per spasi; semua token harus cocok (AND).
     - Token angka murni hanya cocok dengan nomor tugas yang sama persis,
       sehingga "1" tidak ikut mencocokkan 10, 11, atau 12.
     - Token teks mencocokkan judul lengkap, nama inti, subjudul, topik,
       dan nama kelas tanpa peka huruf besar/kecil.
     ------------------------------------------------------------------------ */

  function matchesQuery(task, query, options) {
    const tokens = normalizeText(query).split(" ").filter(Boolean);
    if (!tokens.length) return true;

    const parsed = parseAssignmentTitle(task.title);
    const classes = options && options.classes ? options.classes : DEFAULT_CLASSES;
    const classItem = getClassById(task.classId, classes);
    const haystack = normalizeText([
      parsed.fullTitle,
      parsed.coreName,
      parsed.subtitle,
      task.topic || "",
      classItem ? classItem.name : ""
    ].join(" "));

    return tokens.every(function (token) {
      if (/^\d+$/.test(token)) {
        return parsed.hasNumber && parsed.number === Number(token);
      }
      return haystack.indexOf(token) !== -1;
    });
  }

  function normalizeFilters(filters) {
    const source = filters || {};
    const status = source.status !== undefined ? source.status : (source.statusFilter || "all");
    const period = source.period !== undefined ? source.period : (source.periodFilter || "all");
    return {
      query: cleanQuery(source.query || ""),
      status: STATUS_LABELS[status] ? status : "all",
      period: PERIOD_LABELS[period] ? period : "all",
      classId: source.classId || null
    };
  }

  function isFilterActive(filters) {
    const f = normalizeFilters(filters);
    return Boolean(f.query) || f.status !== "all" || f.period !== "all";
  }

  function filterTasks(tasks, filters, options) {
    const list = Array.isArray(tasks) ? tasks : DEFAULT_ASSIGNMENTS;
    const f = normalizeFilters(filters);
    const today = options && options.today ? options.today : DEFAULT_TODAY;
    const classes = options && options.classes ? options.classes : DEFAULT_CLASSES;

    return list.filter(function (task) {
      if (f.classId && task.classId !== f.classId) return false;
      if (f.status !== "all" && task.status !== f.status) return false;
      if (f.period !== "all" && getPeriodOfTask(task, today) !== f.period) return false;
      if (f.query && !matchesQuery(task, f.query, { classes: classes })) return false;
      return true;
    });
  }

  function queryTaskBrowser(tasks, filters, options) {
    const f = normalizeFilters(filters);
    const today = options && options.today ? options.today : DEFAULT_TODAY;
    const classes = options && options.classes ? options.classes : DEFAULT_CLASSES;
    const filtered = filterTasks(tasks, f, { today: today, classes: classes });
    const parts = splitAssignments(filtered);
    const classIds = new Set(filtered.map(function (task) { return task.classId; }));

    return {
      results: filtered,
      active: parts.active,
      old: parts.old,
      total: filtered.length,
      activeCount: parts.active.length,
      oldCount: parts.old.length,
      classCount: classIds.size,
      query: f.query,
      status: f.status,
      period: f.period,
      classId: f.classId,
      isFiltered: isFilterActive(f),
      isSearching: Boolean(f.query)
    };
  }

  function getSearchMeta(results) {
    const list = Array.isArray(results) ? results : [];
    const classIds = new Set(list.map(function (task) { return task.classId; }));
    return {
      count: list.length,
      classCount: classIds.size
    };
  }

  /* ------------------------------------------------------------------------
     Model tampilan
     ------------------------------------------------------------------------ */

  function buildTaskCardModel(task, options) {
    const settings = options || {};
    const today = settings.today || DEFAULT_TODAY;
    const classes = settings.classes || DEFAULT_CLASSES;
    const parsed = parseAssignmentTitle(task.title);
    const classItem = getClassById(task.classId, classes);
    const className = classItem ? classItem.name : "Kelas tidak dikenal";
    const deadline = getDeadlineMeta(task, today);
    const status = task.status;

    return {
      id: task.id,
      title: parsed.fullTitle,
      hasNumber: parsed.hasNumber,
      number: parsed.number,
      numberLabel: parsed.numberLabel,
      coreName: parsed.coreName,
      subtitle: parsed.subtitle,
      topic: task.topic || "",
      summary: task.summary || "",
      className: className,
      classCode: classItem ? classItem.code : "",
      classTheme: classItem ? classItem.theme : "blue",
      status: status,
      statusTone: isOldTask(task) ? "done" : "active",
      deadlineTone: deadline.tone,
      deadlineLabel: deadline.label,
      isOverdue: deadline.isOverdue,
      due: task.due,
      dueTime: task.dueTime,
      dueLong: formatDueLong(task),
      dueCompact: formatDueCompact(task),
      dueShort: formatDueShort(task),
      deadlineParts: getDeadlineParts(task),
      weight: task.weight,
      period: getPeriodOfTask(task, today)
    };
  }

  function describeFilters(filters) {
    const f = normalizeFilters(filters);
    const parts = [];
    if (f.query) parts.push("pencarian “" + f.query + "”");
    if (f.status !== "all") parts.push("status " + STATUS_LABELS[f.status]);
    if (f.period !== "all") parts.push("periode " + PERIOD_LABELS[f.period]);
    return parts;
  }

  return {
    TODAY: DEFAULT_TODAY,
    STATUS_ACTIVE: STATUS_ACTIVE,
    STATUS_DONE: STATUS_DONE,
    UPCOMING_WINDOW_DAYS: UPCOMING_WINDOW_DAYS,
    STATUS_FILTERS: STATUS_FILTERS,
    PERIOD_FILTERS: PERIOD_FILTERS,
    STATUS_LABELS: STATUS_LABELS,
    PERIOD_LABELS: PERIOD_LABELS,
    normalizeText: normalizeText,
    cleanQuery: cleanQuery,
    parseAssignmentTitle: parseAssignmentTitle,
    getDiffDays: getDiffDays,
    formatDueLong: formatDueLong,
    formatDueCompact: formatDueCompact,
    formatDueShort: formatDueShort,
    formatDateLong: formatDateLong,
    formatDateShort: formatDateShort,
    getDeadlineParts: getDeadlineParts,
    getDeadlineMeta: getDeadlineMeta,
    getPeriodOfTask: getPeriodOfTask,
    getEffectiveStatus: getEffectiveStatus,
    withStatusOverrides: withStatusOverrides,
    isOldTask: isOldTask,
    getClassById: getClassById,
    getTaskById: getTaskById,
    getAssignmentsForClass: getAssignmentsForClass,
    splitAssignments: splitAssignments,
    getUpcoming: getUpcoming,
    getClassCounts: getClassCounts,
    getStats: getStats,
    matchesQuery: matchesQuery,
    normalizeFilters: normalizeFilters,
    isFilterActive: isFilterActive,
    filterTasks: filterTasks,
    queryTaskBrowser: queryTaskBrowser,
    getSearchMeta: getSearchMeta,
    buildTaskCardModel: buildTaskCardModel,
    describeFilters: describeFilters
  };
});
