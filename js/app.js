(function () {
  "use strict";

  const data = window.ClassroomData;
  const core = window.ClassroomCore;
  if (!data || !core) return;

  const CLASSES = data.CLASSES;
  const ASSIGNMENTS = data.ASSIGNMENTS;
  const TODAY = data.TODAY;
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileQuery = window.matchMedia("(max-width: 1023px)");
  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ------------------------------------------------------------------------
     Referensi DOM
     ------------------------------------------------------------------------ */

  const app = document.getElementById("app");
  const skipLink = document.querySelector(".skip-link");
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const sideClasses = document.getElementById("side-classes");
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  const searchKbd = document.getElementById("search-kbd");
  const previewLayer = document.getElementById("preview-layer");
  const previewPanel = document.getElementById("preview-panel");
  const previewContent = document.getElementById("preview-content");
  const hoverPreview = document.getElementById("hover-preview");
  const toast = document.getElementById("toast");
  const detailContent = document.getElementById("detail-content");
  const backContext = document.getElementById("back-context");
  const classHead = document.getElementById("class-head");
  const classBreadcrumb = document.getElementById("class-breadcrumb");

  /* ------------------------------------------------------------------------
     State aplikasi (hanya di memori; muat ulang mengembalikan data awal)
     ------------------------------------------------------------------------ */

  const state = {
    view: "home",
    classId: null,
    query: "",
    status: "all",
    period: "all",
    overrides: {},
    detailTaskId: null,
    detailOrigin: null,
    oldOpen: { home: false, tasks: false, class: {} },
    sidebarOpen: false,
    preview: { taskId: null, trigger: null, origin: null }
  };

  const HOME_CTX = {
    view: "home",
    containerId: "home-browser",
    summaryId: "home-summary",
    resultsId: "home-results",
    scopeClassId: null
  };

  const TASKS_CTX = {
    view: "tasks",
    containerId: "tasks-browser",
    summaryId: "tasks-summary",
    resultsId: "tasks-results",
    scopeClassId: null
  };

  function getClassCtx() {
    return {
      view: "class",
      containerId: "class-browser",
      summaryId: "class-summary",
      resultsId: "class-results",
      scopeClassId: state.classId
    };
  }

  function getActiveCtx() {
    if (state.view === "home") return HOME_CTX;
    if (state.view === "tasks") return TASKS_CTX;
    if (state.view === "class" && state.classId) return getClassCtx();
    return null;
  }

  function getTasks() {
    return core.withStatusOverrides(ASSIGNMENTS, state.overrides);
  }

  /* ------------------------------------------------------------------------
     Utilitas render
     ------------------------------------------------------------------------ */

  const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return HTML_ESCAPES[character];
    });
  }

  function icon(name, extraClass) {
    const cls = "icon" + (extraClass ? " " + extraClass : "");
    return '<svg class="' + cls + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  }

  function statusPill(status) {
    const done = status === "Selesai";
    return (
      '<span class="pill ' + (done ? "pill--done" : "pill--active") + '">' +
        icon(done ? "check-circle" : "circle", "icon--xs") +
        "<span>" + escapeHtml(status) + "</span>" +
      "</span>"
    );
  }

  function relativePill(model) {
    if (model.statusTone !== "active") return "";
    const tone = model.deadlineTone;
    const iconName = tone === "overdue" ? "alert" : tone === "upcoming" ? "calendar" : "clock";
    return (
      '<span class="pill pill--' + tone + '">' +
        icon(iconName, "icon--xs") +
        "<span>" + escapeHtml(model.deadlineLabel) + "</span>" +
      "</span>"
    );
  }

  /* ------------------------------------------------------------------------
     Toast (live region)
     ------------------------------------------------------------------------ */

  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
      toast.textContent = "";
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     Sidebar dan navigasi
     ------------------------------------------------------------------------ */

  function renderSidebarClasses() {
    const tasks = getTasks();
    sideClasses.innerHTML = CLASSES.map(function (classItem) {
      const counts = core.getClassCounts(classItem.id, tasks);
      const active = state.view === "class" && state.classId === classItem.id;
      return (
        '<button class="side-link side-link--class' + (active ? " is-active" : "") + '" type="button"' +
          ' data-action="open-class" data-class-id="' + escapeHtml(classItem.id) + '"' +
          (active ? ' aria-current="true"' : "") + ">" +
          '<span class="class-tile class-tile--sm class-tile--' + escapeHtml(classItem.theme) + '" aria-hidden="true">' +
            escapeHtml(classItem.initials) +
          "</span>" +
          '<span class="side-link__text">' +
            '<span class="side-link__name">' + escapeHtml(classItem.name) + "</span>" +
            '<span class="side-link__meta">' + escapeHtml(classItem.code) + " · " + counts.active + " aktif</span>" +
          "</span>" +
        "</button>"
      );
    }).join("");
  }

  function updateActiveNav() {
    app.querySelectorAll("[data-nav]").forEach(function (button) {
      const active = button.dataset.nav === state.view;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }

  function updateCommonChrome() {
    renderSidebarClasses();
    updateActiveNav();
    updateSearchField();
  }

  function openSidebar() {
    if (!mobileQuery.matches || state.sidebarOpen) return;
    state.sidebarOpen = true;
    sidebar.removeAttribute("inert");
    sidebar.removeAttribute("aria-hidden");
    sidebar.classList.add("is-open");
    sidebarBackdrop.hidden = false;
    sidebarToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
    const closeButton = sidebar.querySelector('[data-action="close-sidebar"]');
    window.requestAnimationFrame(function () {
      if (closeButton) closeButton.focus({ preventScroll: true });
    });
  }

  function closeSidebar(options) {
    if (!state.sidebarOpen) return;
    const settings = options || {};
    state.sidebarOpen = false;
    sidebar.classList.remove("is-open");
    sidebarBackdrop.hidden = true;
    sidebarToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
    if (mobileQuery.matches) {
      sidebar.setAttribute("inert", "");
      sidebar.setAttribute("aria-hidden", "true");
    }
    if (settings.restoreFocus !== false) {
      sidebarToggle.focus({ preventScroll: true });
    }
  }

  function syncSidebarMode() {
    if (mobileQuery.matches) {
      if (!state.sidebarOpen) {
        sidebar.setAttribute("inert", "");
        sidebar.setAttribute("aria-hidden", "true");
      }
      sidebarToggle.hidden = false;
    } else {
      state.sidebarOpen = false;
      sidebar.classList.remove("is-open");
      sidebar.removeAttribute("inert");
      sidebar.removeAttribute("aria-hidden");
      sidebarBackdrop.hidden = true;
      sidebarToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("drawer-open");
      sidebarToggle.hidden = true;
    }
  }

  /* ------------------------------------------------------------------------
     Pencarian global (topbar)
     ------------------------------------------------------------------------ */

  function updateSearchField() {
    searchInput.value = state.query;
    updateSearchClear();
  }

  function updateSearchClear() {
    const hasValue = searchInput.value.length > 0;
    searchClear.hidden = !hasValue;
    searchKbd.hidden = hasValue;
  }

  function refreshCurrentBrowser() {
    const ctx = getActiveCtx();
    if (ctx) renderBrowserResults(ctx);
  }

  function syncFilterControls(ctx) {
    const container = document.getElementById(ctx.containerId);
    if (!container) return;
    const statusSelect = container.querySelector('[data-filter="status"]');
    const periodSelect = container.querySelector('[data-filter="period"]');
    if (statusSelect) statusSelect.value = state.status;
    if (periodSelect) periodSelect.value = state.period;
  }

  function resetFilters(options) {
    const settings = options || {};
    state.query = "";
    state.status = "all";
    state.period = "all";
    searchInput.value = "";
    updateSearchClear();
    const ctx = getActiveCtx();
    if (ctx) {
      syncFilterControls(ctx);
      renderBrowserResults(ctx);
    }
    if (settings.focusSearch) searchInput.focus();
  }

  function applyExampleSearch(query) {
    state.query = core.cleanQuery(query);
    state.status = "all";
    state.period = "all";
    searchInput.value = state.query;
    updateSearchClear();
    const ctx = getActiveCtx();
    if (ctx) {
      syncFilterControls(ctx);
      renderBrowserResults(ctx);
    }
    searchInput.focus();
  }

  function submitSearch() {
    state.query = core.cleanQuery(searchInput.value);
    searchInput.value = state.query;
    updateSearchClear();

    if (state.view === "detail" || state.view === "class") {
      if (state.sidebarOpen) closeSidebar({ restoreFocus: false });
      state.classId = null;
      mountBrowser(TASKS_CTX);
      showScreen("tasks");
      return;
    }

    refreshCurrentBrowser();
    if (state.view === "home") {
      const section = document.getElementById("home-tasks");
      if (section) {
        section.scrollIntoView({
          behavior: reduceMotionQuery.matches ? "auto" : "smooth",
          block: "start"
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     Browser tugas: toolbar, ringkasan, daftar (dipakai Beranda, Semua Tugas,
     dan halaman kelas)
     ------------------------------------------------------------------------ */

  function optionList(optionItems, selectedValue) {
    return optionItems.map(function (item) {
      return (
        '<option value="' + escapeHtml(item.value) + '"' +
          (item.value === selectedValue ? " selected" : "") + ">" +
          escapeHtml(item.label) +
        "</option>"
      );
    }).join("");
  }

  function mountBrowser(ctx) {
    const container = document.getElementById(ctx.containerId);
    if (!container) return;

    container.innerHTML =
      '<div class="browser-toolbar">' +
        '<p class="browser-summary" id="' + ctx.summaryId + '" role="status" aria-live="polite"></p>' +
        '<div class="browser-controls">' +
          '<label class="field field--select" for="' + ctx.view + '-status">' +
            '<span class="field__label">Status</span>' +
            '<span class="select-wrap">' +
              '<select class="select" id="' + ctx.view + '-status" data-filter="status">' +
                optionList(core.STATUS_FILTERS, state.status) +
              "</select>" +
              icon("chevron-down", "icon--xs select-wrap__icon") +
            "</span>" +
          "</label>" +
          '<label class="field field--select" for="' + ctx.view + '-period">' +
            '<span class="field__label">Periode</span>' +
            '<span class="select-wrap">' +
              '<select class="select" id="' + ctx.view + '-period" data-filter="period">' +
                optionList(core.PERIOD_FILTERS, state.period) +
              "</select>" +
              icon("chevron-down", "icon--xs select-wrap__icon") +
            "</span>" +
          "</label>" +
          '<button class="btn btn--quiet browser-reset" type="button" data-action="reset-filters" hidden>Reset filter</button>' +
        "</div>" +
      "</div>" +
      '<div class="browser-results" id="' + ctx.resultsId + '"></div>';

    renderBrowserResults(ctx);
  }

  function summaryHtml(result, classItem) {
    if (!result.isFiltered) {
      if (classItem) {
        return (
          "<strong>" + result.total + " tugas</strong> di kelas ini: " +
          result.activeCount + " aktif dan " + result.oldCount + " selesai."
        );
      }
      return (
        "Menampilkan <strong>" + result.activeCount + " tugas aktif</strong> dan <strong>" +
        result.oldCount + " tugas selesai</strong> dari " + CLASSES.length + " kelas."
      );
    }

    let text = "<strong>" + result.total + " tugas</strong> ditemukan";
    if (result.query) text += " untuk <strong>“" + escapeHtml(result.query) + "”</strong>";
    if (classItem) text += " di " + escapeHtml(classItem.name);
    if (result.total > 0) {
      text += " · " + result.activeCount + " aktif, " + result.oldCount + " selesai";
    }

    const filterParts = [];
    if (result.status !== "all") filterParts.push("status " + core.STATUS_LABELS[result.status]);
    if (result.period !== "all") filterParts.push("periode " + core.PERIOD_LABELS[result.period]);
    if (filterParts.length) text += " · " + filterParts.join(", ");
    text += ".";

    if (classItem && result.query) {
      text += ' <span class="browser-summary__hint">Tekan Enter untuk mencari di semua kelas.</span>';
    }
    return text;
  }

  function renderTaskCard(task) {
    const model = core.buildTaskCardModel(task, { today: TODAY, classes: CLASSES });
    const badge = model.hasNumber
      ? '<span class="task-card__badge" aria-hidden="true">' +
          '<span class="task-card__badge-label">No.</span>' +
          '<span class="task-card__badge-value">' + escapeHtml(model.numberLabel) + "</span>" +
        "</span>"
      : "";
    const ariaLabel = "Pratinjau " + model.title + ". Kelas " + model.className + ". Topik " + model.topic +
      ". Tenggat " + model.dueLong +
      (model.statusTone === "active" ? ", " + model.deadlineLabel : "") +
      ". Status " + model.status + ".";

    return (
      '<button type="button" class="task-card' + (model.hasNumber ? "" : " task-card--plain") + '"' +
        ' data-action="preview" data-task-id="' + escapeHtml(model.id) + '"' +
        ' data-status="' + escapeHtml(model.status) + '" data-task-title="' + escapeHtml(model.title) + '"' +
        ' aria-haspopup="dialog" aria-label="' + escapeHtml(ariaLabel) + '">' +
        badge +
        '<span class="task-card__body">' +
          '<span class="task-card__head">' +
            '<span class="task-card__title">' + escapeHtml(model.title) + "</span>" +
            '<span class="task-card__due">' +
              icon("calendar", "icon--xs") +
              "<span>Tenggat " + escapeHtml(model.dueCompact) + "</span>" +
            "</span>" +
          "</span>" +
          '<span class="task-card__topic"><span class="task-card__topic-label">Topik</span> ' +
            escapeHtml(model.topic) +
          "</span>" +
          '<span class="task-card__summary">' + escapeHtml(model.summary) + "</span>" +
          '<span class="task-card__foot">' +
            '<span class="task-card__meta">' +
              '<span class="task-card__class">' +
                '<span class="class-dot class-dot--' + escapeHtml(model.classTheme) + '" aria-hidden="true"></span>' +
                escapeHtml(model.className) +
              "</span>" +
              relativePill(model) +
            "</span>" +
            statusPill(model.status) +
          "</span>" +
        "</span>" +
      "</button>"
    );
  }

  function emptyStateHtml(result) {
    const queryNote = result.query
      ? " untuk <strong>“" + escapeHtml(result.query) + "”</strong>"
      : "";
    return (
      '<div class="empty-state">' +
        '<span class="empty-state__icon" aria-hidden="true">' + icon("search") + "</span>" +
        "<h3>Tidak ada tugas yang cocok</h3>" +
        "<p>Tidak ada tugas yang cocok" + queryNote + " dengan filter saat ini. " +
          "Periksa ejaan, gunakan kata yang lebih pendek, atau longgarkan filter.</p>" +
        '<div class="empty-state__actions">' +
          '<button class="btn btn--primary" type="button" data-action="reset-filters">Reset pencarian &amp; filter</button>' +
          '<button class="btn btn--quiet" type="button" data-action="example-search" data-query="WORKSHEET 8">Coba “WORKSHEET 8”</button>' +
          '<button class="btn btn--quiet" type="button" data-action="example-search" data-query="worksheet">Coba “worksheet”</button>' +
        "</div>" +
      "</div>"
    );
  }

  function isOldFoldOpen(ctx) {
    if (ctx.scopeClassId) return Boolean(state.oldOpen.class[ctx.scopeClassId]);
    return Boolean(state.oldOpen[ctx.view]);
  }

  function saveOldFoldState(ctx, open) {
    if (ctx.scopeClassId) state.oldOpen.class[ctx.scopeClassId] = open;
    else state.oldOpen[ctx.view] = open;
  }

  function resultsHtml(result, ctx) {
    if (result.total === 0) return emptyStateHtml(result);

    if (!result.isFiltered) {
      const foldOpen = isOldFoldOpen(ctx);
      let html =
        '<section class="result-group" aria-label="Tugas aktif">' +
          '<div class="list-head">' +
            '<h3 class="list-title">Tugas aktif <span class="count-pill">' + result.activeCount + "</span></h3>" +
          "</div>" +
          (result.activeCount
            ? '<div class="task-list">' + result.active.map(renderTaskCard).join("") + "</div>"
            : '<p class="inline-empty">Tidak ada tugas aktif saat ini.</p>') +
        "</section>";

      if (result.oldCount) {
        html +=
          '<details class="old-fold" data-fold-key="' + escapeHtml(ctx.scopeClassId || ctx.view) + '"' +
            (foldOpen ? " open" : "") + ">" +
            '<summary aria-expanded="' + (foldOpen ? "true" : "false") + '">' +
              '<span class="old-fold__label">' +
                icon("chevron-right", "icon--sm old-fold__chev") +
                "<span>Tugas lama / selesai</span>" +
              "</span>" +
              '<span class="count-pill">' + result.oldCount + " tugas</span>" +
            "</summary>" +
            '<div class="fold-body"><div class="task-list">' +
              result.old.map(renderTaskCard).join("") +
            "</div></div>" +
          "</details>";
      }
      return html;
    }

    let html = "";
    if (result.activeCount) {
      html +=
        '<section class="result-group" aria-label="Tugas aktif">' +
          '<div class="list-head">' +
            '<h3 class="list-title">Tugas aktif <span class="count-pill">' + result.activeCount + "</span></h3>" +
          "</div>" +
          '<div class="task-list">' + result.active.map(renderTaskCard).join("") + "</div>" +
        "</section>";
    }
    if (result.oldCount) {
      html +=
        '<section class="result-group" aria-label="Tugas selesai">' +
          '<div class="list-head">' +
            '<h3 class="list-title">Selesai <span class="count-pill">' + result.oldCount + "</span></h3>" +
          "</div>" +
          '<div class="task-list">' + result.old.map(renderTaskCard).join("") + "</div>" +
        "</section>";
    }
    return html;
  }

  function renderBrowserResults(ctx) {
    const container = document.getElementById(ctx.containerId);
    if (!container) return;
    const summaryEl = document.getElementById(ctx.summaryId);
    const resultsEl = document.getElementById(ctx.resultsId);
    const resetButton = container.querySelector(".browser-reset");
    if (!summaryEl || !resultsEl) return;

    const result = core.queryTaskBrowser(
      getTasks(),
      {
        query: state.query,
        status: state.status,
        period: state.period,
        classId: ctx.scopeClassId || null
      },
      { today: TODAY, classes: CLASSES }
    );
    const classItem = ctx.scopeClassId ? core.getClassById(ctx.scopeClassId, CLASSES) : null;

    summaryEl.innerHTML = summaryHtml(result, classItem);
    if (resetButton) resetButton.hidden = !result.isFiltered;
    resultsEl.innerHTML = resultsHtml(result, ctx);

    const details = resultsEl.querySelector("details.old-fold");
    if (details) {
      const summary = details.querySelector("summary");
      details.addEventListener("toggle", function () {
        if (summary) summary.setAttribute("aria-expanded", details.open ? "true" : "false");
        saveOldFoldState(ctx, details.open);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Layar Beranda
     ------------------------------------------------------------------------ */

  function renderStats(tasks) {
    const stats = core.getStats(tasks, TODAY);
    const tiles = [
      { label: "Tugas aktif", value: stats.active, note: "Belum selesai", tone: "blue", icon: "tasks" },
      { label: "Terlambat", value: stats.overdue, note: "Lewat tenggat", tone: "red", icon: "alert" },
      { label: "7 hari ke depan", value: stats.dueSoon, note: "Tenggat dekat", tone: "amber", icon: "clock" },
      { label: "Selesai", value: stats.completed, note: "Tugas lama", tone: "green", icon: "check-circle" }
    ];
    document.getElementById("home-stats").innerHTML = tiles.map(function (tile) {
      return (
        '<div class="stat-tile stat-tile--' + tile.tone + '" role="listitem">' +
          '<span class="stat-tile__icon" aria-hidden="true">' + icon(tile.icon) + "</span>" +
          '<span class="stat-tile__copy">' +
            '<span class="stat-tile__value">' + tile.value + "</span>" +
            '<span class="stat-tile__label">' + escapeHtml(tile.label) + "</span>" +
            '<span class="stat-tile__note">' + escapeHtml(tile.note) + "</span>" +
          "</span>" +
        "</div>"
      );
    }).join("");
  }

  function renderHomeClasses(tasks) {
    document.getElementById("home-classes").innerHTML = CLASSES.map(function (classItem) {
      const counts = core.getClassCounts(classItem.id, tasks);
      const ariaLabel = "Buka kelas " + classItem.name + ". " + counts.active + " tugas aktif, " +
        counts.completed + " selesai.";
      return (
        '<button class="class-card class-card--' + escapeHtml(classItem.theme) + '" type="button"' +
          ' data-action="open-class" data-class-id="' + escapeHtml(classItem.id) + '"' +
          ' aria-label="' + escapeHtml(ariaLabel) + '">' +
          '<span class="class-card__top">' +
            '<span class="class-tile class-tile--' + escapeHtml(classItem.theme) + '" aria-hidden="true">' +
              escapeHtml(classItem.initials) +
            "</span>" +
            '<span class="class-card__top-right">' +
              '<span class="class-card__code">' + escapeHtml(classItem.code) + "</span>" +
              icon("chevron-right", "icon--sm class-card__arrow") +
            "</span>" +
          "</span>" +
          '<span class="class-card__name">' + escapeHtml(classItem.name) + "</span>" +
          '<span class="class-card__teacher">' + escapeHtml(classItem.teacher) + "</span>" +
          '<span class="class-card__counts">' +
            "<span><strong>" + counts.active + "</strong> aktif</span>" +
            '<span class="dot-sep" aria-hidden="true">·</span>' +
            "<span>" + counts.completed + " selesai</span>" +
          "</span>" +
        "</button>"
      );
    }).join("");
  }

  function renderHomeDeadlines(tasks) {
    const upcoming = core.getUpcoming(tasks, TODAY, 4);
    const list = document.getElementById("home-deadlines");
    const note = document.getElementById("home-deadline-note");

    list.innerHTML = upcoming.map(function (task) {
      const model = core.buildTaskCardModel(task, { today: TODAY, classes: CLASSES });
      const ariaLabel = "Pratinjau " + model.title + ". Kelas " + model.className + ". Tenggat " +
        model.dueLong + ", " + model.deadlineLabel + ".";
      return (
        '<li class="deadline-item">' +
          '<button class="deadline-btn" type="button" data-action="preview" data-task-id="' +
            escapeHtml(model.id) + '" aria-haspopup="dialog" aria-label="' + escapeHtml(ariaLabel) + '">' +
            '<span class="date-tile" aria-hidden="true">' +
              '<span class="date-tile__day">' + escapeHtml(model.deadlineParts.day) + "</span>" +
              '<span class="date-tile__month">' + escapeHtml(model.deadlineParts.month) + "</span>" +
            "</span>" +
            '<span class="deadline-body">' +
              '<span class="deadline-title">' + escapeHtml(model.title) + "</span>" +
              '<span class="deadline-meta">' + escapeHtml(model.className) + " · " +
                escapeHtml(model.dueCompact) + "</span>" +
            "</span>" +
            relativePill(model) +
          "</button>" +
        "</li>"
      );
    }).join("");

    note.textContent = upcoming.length
      ? upcoming.length + " tugas aktif dengan tenggat terdekat. Tugas yang sudah lewat tenggat ditandai Terlambat di daftar tugas."
      : "Tidak ada tugas aktif yang belum lewat tenggat.";
  }

  function renderHomeAll() {
    const tasks = getTasks();
    renderStats(tasks);
    renderHomeClasses(tasks);
    renderHomeDeadlines(tasks);
    mountBrowser(HOME_CTX);
  }

  /* ------------------------------------------------------------------------
     Layar Semua Tugas dan Kelas
     ------------------------------------------------------------------------ */

  function mountTasks() {
    mountBrowser(TASKS_CTX);
  }

  function renderClassView() {
    const classItem = core.getClassById(state.classId, CLASSES);
    if (!classItem) return;
    const tasks = getTasks();
    const counts = core.getClassCounts(classItem.id, tasks);

    classBreadcrumb.innerHTML =
      '<button class="crumb-link" type="button" data-action="nav-home">Beranda</button>' +
      '<span class="crumb-sep" aria-hidden="true">/</span>' +
      '<span class="crumb-current" aria-current="page">' + escapeHtml(classItem.name) + "</span>";

    classHead.innerHTML =
      '<header class="class-hero class-hero--' + escapeHtml(classItem.theme) + '">' +
        '<span class="class-tile class-tile--lg class-tile--' + escapeHtml(classItem.theme) + '" aria-hidden="true">' +
          escapeHtml(classItem.initials) +
        "</span>" +
        '<div class="class-hero__body">' +
          '<p class="eyebrow">Kelas · ' + escapeHtml(classItem.code) + " · Dosen " + escapeHtml(classItem.teacher) + "</p>" +
          '<h1 id="class-title" tabindex="-1">' + escapeHtml(classItem.name) + "</h1>" +
          '<p class="class-hero__desc">' + escapeHtml(classItem.description) + "</p>" +
          '<p class="class-hero__counts">' +
            '<span class="pill pill--active">' + icon("circle", "icon--xs") + "<span>" + counts.active + " aktif</span></span>" +
            '<span class="pill pill--done">' + icon("check-circle", "icon--xs") + "<span>" + counts.completed + " selesai</span></span>" +
            '<span class="class-hero__total">' + counts.total + " tugas</span>" +
          "</p>" +
        "</div>" +
      "</header>";

    mountBrowser(getClassCtx());
  }

  /* ------------------------------------------------------------------------
     Layar Detail Tugas
     ------------------------------------------------------------------------ */

  function originFilterNote(origin) {
    if (!origin) return "";
    const hasFilters = core.isFilterActive({ query: origin.query, status: origin.status, period: origin.period });
    return hasFilters ? " · pencarian dan filter dipertahankan" : "";
  }

  function describeOrigin(origin) {
    if (!origin) return "Kembali ke daftar tugas";
    if (origin.view === "class") {
      const originClass = core.getClassById(origin.classId, CLASSES);
      return "Kembali ke daftar tugas " + (originClass ? originClass.name : "kelas") + originFilterNote(origin);
    }
    if (origin.view === "tasks") return "Kembali ke Semua Tugas" + originFilterNote(origin);
    return "Kembali ke daftar tugas di Beranda" + originFilterNote(origin);
  }

  function renderDetail() {
    const tasks = getTasks();
    const task = core.getTaskById(state.detailTaskId, tasks);
    if (!task) {
      state.detailTaskId = null;
      state.detailOrigin = null;
      showToast("Tugas tidak ditemukan. Anda dikembalikan ke daftar tugas.");
      mountTasks();
      showScreen("tasks");
      return;
    }

    const model = core.buildTaskCardModel(task, { today: TODAY, classes: CLASSES });
    const classItem = core.getClassById(task.classId, CLASSES);
    const done = model.statusTone === "done";

    backContext.textContent = describeOrigin(state.detailOrigin);

    const numberBlock = model.hasNumber
      ? '<div class="number-tile number-tile--lg" aria-hidden="true">' +
          '<span class="number-tile__label">Nomor</span>' +
          '<span class="number-tile__value">' + escapeHtml(model.numberLabel) + "</span>" +
        "</div>"
      : "";

    detailContent.innerHTML =
      '<article class="detail">' +
        '<header class="detail-hero">' +
          numberBlock +
          '<div class="detail-hero__body">' +
            '<p class="eyebrow">' + escapeHtml(classItem.name) + " · " + escapeHtml(classItem.code) + "</p>" +
            '<h1 id="detail-title" tabindex="-1">' + escapeHtml(model.title) + "</h1>" +
            '<p class="detail-topic">Topik: <strong>' + escapeHtml(model.topic) + "</strong></p>" +
            '<div class="meta-row">' +
              '<span class="meta-chip">' + icon("calendar", "icon--sm") +
                "<span>Tenggat " + escapeHtml(model.dueLong) + "</span></span>" +
              relativePill(model) +
              statusPill(model.status) +
            "</div>" +
          "</div>" +
        "</header>" +

        '<div class="detail-layout">' +
          '<div class="detail-main">' +
            '<section class="panel" aria-labelledby="detail-desc-title">' +
              '<h2 id="detail-desc-title">Deskripsi</h2>' +
              '<p class="detail-desc">' + escapeHtml(task.description) + "</p>" +
            "</section>" +
            '<section class="panel" aria-labelledby="detail-instruction-title">' +
              '<h2 id="detail-instruction-title">Instruksi</h2>' +
              '<ol class="instruction-list">' +
                task.instructions.map(function (instruction) {
                  return "<li>" + escapeHtml(instruction) + "</li>";
                }).join("") +
              "</ol>" +
              '<div class="deliverable">' +
                '<span class="deliverable__label">Yang dikumpulkan</span>' +
                "<p>" + escapeHtml(task.deliverable) + "</p>" +
              "</div>" +
            "</section>" +
            '<section class="panel" aria-labelledby="detail-rubric-title">' +
              '<h2 id="detail-rubric-title">Rubrik penilaian</h2>' +
              '<p class="section-note">Bobot total 100%. Rubrik ini adalah data contoh.</p>' +
              '<ul class="rubric-list">' +
                task.rubric.map(function (item) {
                  return (
                    '<li class="rubric-item">' +
                      '<div class="rubric-head">' +
                        "<span>" + escapeHtml(item.criterion) + "</span>" +
                        '<span class="rubric-weight">' + item.weight + "%</span>" +
                      "</div>" +
                      "<p>" + escapeHtml(item.descriptor) + "</p>" +
                    "</li>"
                  );
                }).join("") +
              "</ul>" +
            "</section>" +
          "</div>" +

          '<aside class="detail-side" aria-label="Ringkasan tugas">' +
            '<section class="panel summary-card" aria-labelledby="detail-summary-title">' +
              '<h2 id="detail-summary-title">Ringkasan tugas</h2>' +
              '<dl class="meta-list">' +
                "<div><dt>Kelas</dt><dd>" + escapeHtml(classItem.name) + "</dd></div>" +
                "<div><dt>Topik</dt><dd>" + escapeHtml(model.topic) + "</dd></div>" +
                '<div><dt>Tenggat</dt><dd><time datetime="' + escapeHtml(task.due) + '">' +
                  escapeHtml(model.dueLong) + "</time></dd></div>" +
                "<div><dt>Bobot</dt><dd>" + task.weight + "%</dd></div>" +
                "<div><dt>Nomor</dt><dd>" + (model.hasNumber ? escapeHtml(model.numberLabel) : "Tidak ada nomor") + "</dd></div>" +
                "<div><dt>Status</dt><dd>" + statusPill(model.status) + "</dd></div>" +
              "</dl>" +
              '<button class="btn ' + (done ? "btn--secondary" : "btn--primary") + ' btn--block" type="button"' +
                ' data-action="toggle-status" data-task-id="' + escapeHtml(task.id) + '">' +
                icon(done ? "circle" : "check", "icon--sm") +
                "<span>" + (done ? "Aktifkan kembali" : "Tandai selesai") + "</span>" +
              "</button>" +
              '<p class="field-note">Perubahan status hanya berlaku selama sesi ini dan tidak mengubah data contoh asli.</p>' +
            "</section>" +
            '<section class="panel tip-card" aria-label="Catatan prototipe">' +
              "<p>" + icon("info", "icon--sm") +
                "<span>Halaman ini baca-saja, kecuali status pengerjaan. Tidak ada pengumpulan atau penilaian sungguhan.</span>" +
              "</p>" +
            "</section>" +
          "</aside>" +
        "</div>" +
      "</article>";
  }

  function toggleTaskStatus(taskId) {
    const tasks = getTasks();
    const task = core.getTaskById(taskId, tasks);
    if (!task) {
      showToast("Tugas tidak ditemukan.");
      return;
    }
    const nextStatus = task.status === "Selesai" ? "Aktif" : "Selesai";
    state.overrides[taskId] = nextStatus;
    renderDetail();
    renderSidebarClasses();
    const toggleButton = detailContent.querySelector('[data-action="toggle-status"]');
    if (toggleButton) toggleButton.focus({ preventScroll: true });
    showToast("Status “" + task.title + "” diperbarui menjadi " + nextStatus + ".");
  }

  /* ------------------------------------------------------------------------
     Pratinjau tugas (dialog modal) dan hover preview
     ------------------------------------------------------------------------ */

  let suppressHoverUntil = 0;
  let hoverTimer = null;

  function hideHoverPreview() {
    window.clearTimeout(hoverTimer);
    hoverTimer = null;
    if (!hoverPreview.hidden) hoverPreview.hidden = true;
  }

  function hoverPreviewHtml(task) {
    const model = core.buildTaskCardModel(task, { today: TODAY, classes: CLASSES });
    return (
      '<p class="hover-preview__eyebrow">' + escapeHtml(model.className) + " · Topik: " + escapeHtml(model.topic) + "</p>" +
      '<p class="hover-preview__title">' + escapeHtml(model.title) + "</p>" +
      '<p class="hover-preview__desc">' + escapeHtml(task.description) + "</p>" +
      '<div class="hover-preview__meta">' +
        '<span class="hover-preview__meta-item">' + icon("calendar", "icon--xs") +
          "Tenggat " + escapeHtml(model.dueCompact) + "</span>" +
        relativePill(model) +
        statusPill(model.status) +
        '<span class="hover-preview__meta-item">Bobot ' + model.weight + "%</span>" +
      "</div>" +
      '<p class="hover-preview__hint">Klik kartu untuk membuka pratinjau lengkap.</p>'
    );
  }

  function positionHoverPreview(anchor) {
    const rect = anchor.getBoundingClientRect();
    const gap = 10;
    const margin = 12;
    const width = hoverPreview.offsetWidth;
    const height = hoverPreview.offsetHeight;

    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));

    let top = rect.top - height - gap;
    if (top < margin) top = rect.bottom + gap;
    if (top + height > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - height - margin);
    }

    hoverPreview.style.left = Math.round(left) + "px";
    hoverPreview.style.top = Math.round(top) + "px";
  }

  function showHoverPreview(taskId, anchor) {
    if (!previewLayer.hidden || state.sidebarOpen) return;
    const task = core.getTaskById(taskId, getTasks());
    if (!task || !anchor || !anchor.isConnected) return;
    hoverPreview.innerHTML = hoverPreviewHtml(task);
    hoverPreview.hidden = false;
    positionHoverPreview(anchor);
  }

  function scheduleHoverPreview(card) {
    if (!previewLayer.hidden || state.sidebarOpen) return;
    if (Date.now() < suppressHoverUntil) return;
    const taskId = card.dataset.taskId;
    if (!taskId) return;
    window.clearTimeout(hoverTimer);
    hoverTimer = window.setTimeout(function () {
      showHoverPreview(taskId, card);
    }, 420);
  }

  function renderPreview(task) {
    const model = core.buildTaskCardModel(task, { today: TODAY, classes: CLASSES });
    const numberBlock = model.hasNumber
      ? '<div class="number-tile number-tile--xl" aria-hidden="true">' +
          '<span class="number-tile__label">Nomor</span>' +
          '<span class="number-tile__value">' + escapeHtml(model.numberLabel) + "</span>" +
        "</div>"
      : "";

    previewContent.innerHTML =
      '<div class="preview-head">' +
        numberBlock +
        '<div class="preview-head__body">' +
          '<p class="eyebrow">Pratinjau tugas</p>' +
          '<h2 id="preview-title">' + escapeHtml(model.title) + "</h2>" +
          '<p class="preview-topic">' + escapeHtml(model.className) + " · Topik: " + escapeHtml(model.topic) + "</p>" +
        "</div>" +
      "</div>" +
      '<p class="preview-desc">' + escapeHtml(task.description) + "</p>" +
      '<p class="confirm-note" id="preview-hint">' +
        "<strong>Pastikan ini tugas yang Anda cari sebelum membuka.</strong> " +
        "Periksa nomor, judul, kelas, dan tenggat di bawah." +
      "</p>" +
      '<dl class="preview-meta">' +
        "<div><dt>Kelas</dt><dd>" + escapeHtml(model.className) + "</dd></div>" +
        "<div><dt>Topik</dt><dd>" + escapeHtml(model.topic) + "</dd></div>" +
        '<div><dt>Tenggat</dt><dd><time datetime="' + escapeHtml(task.due) + '">' +
          escapeHtml(model.dueLong) + "</time> " + relativePill(model) + "</dd></div>" +
        "<div><dt>Bobot</dt><dd>" + task.weight + "%</dd></div>" +
        "<div><dt>Status</dt><dd>" + statusPill(model.status) + "</dd></div>" +
      "</dl>" +
      '<div class="preview-actions">' +
        '<button class="btn btn--secondary" type="button" data-action="close-preview">Tutup</button>' +
        '<button class="btn btn--primary" type="button" data-action="open-detail" data-task-id="' +
          escapeHtml(task.id) + '">Buka tugas</button>' +
      "</div>";
  }

  function openPreview(taskId, trigger) {
    const task = core.getTaskById(taskId, getTasks());
    if (!task) {
      showToast("Tugas tidak ditemukan.");
      return;
    }
    hideHoverPreview();
    state.preview = {
      taskId: taskId,
      trigger: trigger || document.activeElement,
      origin: {
        view: state.view,
        classId: state.classId,
        scrollY: window.scrollY,
        query: state.query,
        status: state.status,
        period: state.period
      }
    };
    renderPreview(task);
    previewLayer.hidden = false;
    app.setAttribute("inert", "");
    if (skipLink) skipLink.setAttribute("inert", "");
    document.body.classList.add("is-locked");
    window.requestAnimationFrame(function () {
      previewPanel.focus({ preventScroll: true });
    });
  }

  function closePreview(restoreFocus) {
    if (previewLayer.hidden) return;
    previewLayer.hidden = true;
    app.removeAttribute("inert");
    if (skipLink) skipLink.removeAttribute("inert");
    document.body.classList.remove("is-locked");

    const trigger = state.preview.trigger;
    state.preview = { taskId: null, trigger: null, origin: null };

    if (restoreFocus !== false && trigger && trigger.isConnected) {
      suppressHoverUntil = Date.now() + 700;
      window.requestAnimationFrame(function () {
        trigger.focus({ preventScroll: true });
      });
    }
  }

  function openDetailFromPreview(taskId) {
    const previewOrigin = state.preview.origin;
    const task = core.getTaskById(taskId, getTasks());
    if (!task) {
      closePreview(true);
      showToast("Tugas tidak ditemukan.");
      return;
    }

    state.detailOrigin = previewOrigin
      ? {
          view: previewOrigin.view,
          classId: previewOrigin.classId,
          scrollY: previewOrigin.scrollY,
          query: previewOrigin.query,
          status: previewOrigin.status,
          period: previewOrigin.period
        }
      : {
          view: state.view,
          classId: state.classId,
          scrollY: window.scrollY,
          query: state.query,
          status: state.status,
          period: state.period
        };

    state.preview.origin = null;
    closePreview(false);
    state.detailTaskId = taskId;
    renderDetail();
    showScreen("detail");
  }

  /* ------------------------------------------------------------------------
     Navigasi antar layar
     ------------------------------------------------------------------------ */

  function pageTitle(view) {
    if (view === "class") {
      const classItem = core.getClassById(state.classId, CLASSES);
      return (classItem ? classItem.name : "Kelas") + " | Indeks Tugas";
    }
    if (view === "tasks") return "Semua Tugas | Indeks Tugas";
    if (view === "detail") {
      const task = core.getTaskById(state.detailTaskId, getTasks());
      return (task ? task.title : "Detail tugas") + " | Indeks Tugas";
    }
    return "Beranda | Indeks Tugas";
  }

  function showScreen(view, options) {
    const settings = options || {};
    state.view = view;
    hideHoverPreview();

    document.querySelectorAll("[data-screen]").forEach(function (section) {
      section.hidden = section.dataset.screen !== view;
    });

    document.title = pageTitle(view);
    updateCommonChrome();

    if (settings.restoreScrollY !== undefined && settings.restoreScrollY !== null) {
      const targetY = settings.restoreScrollY;
      window.requestAnimationFrame(function () {
        window.scrollTo(0, targetY);
      });
    } else if (settings.scroll !== false) {
      window.scrollTo(0, 0);
    }

    if (settings.focus !== false) {
      window.requestAnimationFrame(function () {
        const heading = document.querySelector('[data-screen="' + view + '"] h1');
        if (heading) heading.focus({ preventScroll: true });
      });
    }
  }

  function goHome(options) {
    state.classId = null;
    renderHomeAll();
    showScreen("home", options);
  }

  function goTasks(options) {
    state.classId = null;
    mountTasks();
    showScreen("tasks", options);
  }

  function openClass(classId, options) {
    const classItem = core.getClassById(classId, CLASSES);
    if (!classItem) {
      showToast("Kelas tidak ditemukan.");
      goTasks();
      return;
    }
    state.classId = classId;
    renderClassView();
    showScreen("class", options);
  }

  function backToOrigin() {
    const origin = state.detailOrigin;
    state.detailOrigin = null;
    state.detailTaskId = null;

    if (origin && origin.view === "class" && core.getClassById(origin.classId, CLASSES)) {
      state.classId = origin.classId;
      renderClassView();
      showScreen("class", { restoreScrollY: origin.scrollY });
      return;
    }
    if (origin && origin.view === "tasks") {
      state.classId = null;
      mountTasks();
      showScreen("tasks", { restoreScrollY: origin.scrollY });
      return;
    }
    state.classId = null;
    renderHomeAll();
    showScreen("home", { restoreScrollY: origin ? origin.scrollY : undefined });
  }

  /* ------------------------------------------------------------------------
     Fokus dan keyboard
     ------------------------------------------------------------------------ */

  function getFocusable(root) {
    return Array.from(root.querySelectorAll(
      'button:not([disabled]):not([hidden]), a[href], input:not([disabled]):not([hidden]),' +
      ' select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (element) {
      return element.offsetParent !== null;
    });
  }

  function trapFocus(event, root) {
    if (event.key !== "Tab") return;
    const focusable = getFocusable(root);
    if (!focusable.length) {
      event.preventDefault();
      if (typeof root.focus === "function") root.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === root || !root.contains(active))) {
      event.preventDefault();
      last.focus();
      return;
    }
    if (!event.shiftKey && (active === last || !root.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Event listener
     ------------------------------------------------------------------------ */

  sidebarToggle.addEventListener("click", function () {
    if (state.sidebarOpen) closeSidebar({ restoreFocus: true });
    else openSidebar();
  });

  sidebarBackdrop.addEventListener("click", function () {
    closeSidebar({ restoreFocus: true });
  });

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    submitSearch();
  });

  searchInput.addEventListener("input", function () {
    updateSearchClear();
    if (state.view === "detail") return;
    state.query = core.cleanQuery(searchInput.value);
    refreshCurrentBrowser();
  });

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && searchInput.value.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      searchInput.value = "";
      updateSearchClear();
      if (state.view !== "detail") {
        state.query = "";
        refreshCurrentBrowser();
      }
    }
  });

  searchClear.addEventListener("click", function () {
    searchInput.value = "";
    updateSearchClear();
    if (state.view !== "detail") {
      state.query = "";
      refreshCurrentBrowser();
    }
    searchInput.focus();
  });

  document.addEventListener("change", function (event) {
    const control = event.target.closest ? event.target.closest("[data-filter]") : null;
    if (!control || !app.contains(control)) return;
    const filterName = control.dataset.filter;
    if (filterName === "status") state.status = control.value;
    if (filterName === "period") state.period = control.value;
    refreshCurrentBrowser();
  });

  app.addEventListener("click", function (event) {
    const actionElement = event.target.closest("[data-action]");
    if (!actionElement || !app.contains(actionElement)) return;

    const action = actionElement.dataset.action;

    if (action === "nav-home") {
      if (state.sidebarOpen) closeSidebar({ restoreFocus: false });
      goHome();
    } else if (action === "nav-tasks") {
      if (state.sidebarOpen) closeSidebar({ restoreFocus: false });
      goTasks();
    } else if (action === "open-class") {
      if (state.sidebarOpen) closeSidebar({ restoreFocus: false });
      openClass(actionElement.dataset.classId);
    } else if (action === "preview") {
      openPreview(actionElement.dataset.taskId, actionElement);
    } else if (action === "back") {
      backToOrigin();
    } else if (action === "reset-filters") {
      resetFilters({ focusSearch: true });
    } else if (action === "example-search") {
      applyExampleSearch(actionElement.dataset.query);
    } else if (action === "close-sidebar") {
      closeSidebar({ restoreFocus: true });
    } else if (action === "toggle-status") {
      toggleTaskStatus(actionElement.dataset.taskId);
    }
  });

  previewContent.addEventListener("click", function (event) {
    const actionElement = event.target.closest("[data-action]");
    if (!actionElement) return;
    const action = actionElement.dataset.action;
    if (action === "close-preview") closePreview(true);
    else if (action === "open-detail") openDetailFromPreview(actionElement.dataset.taskId);
  });

  previewLayer.addEventListener("click", function (event) {
    if (event.target === previewLayer) closePreview(true);
  });

  document.addEventListener("keydown", function (event) {
    if (!previewLayer.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePreview(true);
        return;
      }
      trapFocus(event, previewPanel);
      return;
    }

    if (state.sidebarOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSidebar({ restoreFocus: true });
        return;
      }
      trapFocus(event, sidebar);
      return;
    }

    if (event.key === "Escape" && !hoverPreview.hidden) {
      hideHoverPreview();
      return;
    }

    if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const target = event.target;
      const typing = target && (
        target.tagName === "INPUT" || target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" || target.isContentEditable
      );
      if (!typing) {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  /* Hover preview pada kartu tugas (hanya perangkat dengan hover presisi) */
  app.addEventListener("mouseover", function (event) {
    const card = event.target.closest(".task-card");
    if (!card) return;
    if (event.relatedTarget && card.contains(event.relatedTarget)) return;
    if (!hoverQuery.matches) return;
    scheduleHoverPreview(card);
  });

  app.addEventListener("mouseout", function (event) {
    const card = event.target.closest(".task-card");
    if (!card) return;
    if (event.relatedTarget && card.contains(event.relatedTarget)) return;
    window.clearTimeout(hoverTimer);
    hideHoverPreview();
  });

  app.addEventListener("focusin", function (event) {
    const card = event.target.closest(".task-card");
    if (!card) return;
    scheduleHoverPreview(card);
  });

  app.addEventListener("focusout", function (event) {
    const card = event.target.closest(".task-card");
    if (!card) return;
    if (event.relatedTarget && card.contains(event.relatedTarget)) return;
    window.clearTimeout(hoverTimer);
    hideHoverPreview();
  });

  window.addEventListener("scroll", hideHoverPreview, true);
  window.addEventListener("resize", function () {
    hideHoverPreview();
    syncSidebarMode();
  });

  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", syncSidebarMode);
  }

  /* ------------------------------------------------------------------------
     Inisialisasi
     ------------------------------------------------------------------------ */

  function init() {
    const todayDate = document.getElementById("today-date");
    if (todayDate) todayDate.textContent = core.formatDateLong(TODAY);

    syncSidebarMode();
    renderHomeAll();
    showScreen("home", { focus: false, scroll: false });
  }

  init();
})();
