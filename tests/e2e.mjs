import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((request, response) => {
      const requestPath = decodeURIComponent((request.url || "/").split("?")[0]);
      if (requestPath === "/favicon.ico") {
        response.writeHead(204);
        response.end();
        return;
      }
      const filePath = path.join(ROOT, requestPath === "/" ? "index.html" : requestPath);
      if (!filePath.startsWith(ROOT)) {
        response.writeHead(403);
        response.end("forbidden");
        return;
      }
      fs.readFile(filePath, (error, data) => {
        if (error) {
          response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          response.end("not found");
          return;
        }
        response.writeHead(200, {
          "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream",
          "Cache-Control": "no-store"
        });
        response.end(data);
      });
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

const results = [];

async function test(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log("PASS  " + name);
  } catch (error) {
    results.push({ name, ok: false, error });
    console.log("FAIL  " + name);
    console.log("      " + String(error.message).split("\n").join("\n      "));
  }
}

const server = await startServer();
const base = "http://127.0.0.1:" + server.address().port + "/";
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();

const consoleErrors = [];
const externalRequests = [];
const failedRequests = [];

page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push("pageerror: " + error.message));
page.on("request", (request) => {
  const url = request.url();
  if (!url.startsWith(base) && !url.startsWith("data:") && !url.startsWith("file:")) externalRequests.push(url);
});
page.on("requestfailed", (request) => {
  failedRequests.push(request.url() + " — " + (request.failure()?.errorText || "unknown"));
});

async function open() {
  await page.goto(base, { waitUntil: "networkidle" });
}

async function search(value) {
  await page.fill("#search-input", value);
  await page.waitForTimeout(60);
}

function cards(scope) {
  return page.locator(scope + " .task-card:visible");
}

async function cardTitles(scope) {
  return (await page.locator(scope + " .task-card__title:visible").allTextContents()).map((title) => title.trim());
}

async function statValues() {
  return page.locator(".stat-tile__value").allTextContents();
}

async function firstCard(scope) {
  return cards(scope).first();
}

/* -------------------------------------------------------------------------
   1. Beranda
   ------------------------------------------------------------------------- */

await test("Beranda menampilkan statistik, kelas, tenggat, dan 12 kartu aktif", async () => {
  await open();
  assert.equal((await page.locator("#home-title").textContent()).trim(), "Beranda");
  assert.deepEqual(await statValues(), ["12", "6", "5", "5"]);
  assert.equal(await page.locator("#home-classes .class-card").count(), 3);
  assert.equal(await page.locator("#home-deadlines .deadline-item").count(), 4);
  assert.equal(await cards("#home-browser .task-list").count(), 12);

  const details = await cards("#home-browser .task-list").evaluateAll((elements) =>
    elements.map((card) => ({
      title: card.querySelector(".task-card__title").textContent.trim(),
      topic: card.querySelector(".task-card__topic").textContent.trim(),
      summary: card.querySelector(".task-card__summary").textContent.trim(),
      due: card.querySelector(".task-card__due").textContent.trim(),
      status: card.querySelector(".task-card__foot .pill--active, .task-card__foot .pill--done").textContent.trim()
    }))
  );

  details.forEach((card) => {
    assert.ok(card.title.length > 5, "judul kartu kosong");
    assert.match(card.topic, /^Topik\s+\S/, "topik tidak tampil: " + card.title);
    assert.ok(card.summary.length > 20, "ringkasan tidak tampil: " + card.title);
    assert.match(card.due, /^Tenggat .+2026, \d{2}\.\d{2}$/, "tenggat tidak tampil: " + card.title);
    assert.ok(["Aktif", "Selesai"].includes(card.status), "status tidak tampil: " + card.title);
  });
});

await test("Label tenggat relatif muncul untuk terlambat, hari ini, dan segera", async () => {
  await open();
  const tones = await cards("#home-browser .task-list").evaluateAll((elements) =>
    elements.map((card) => ({
      title: card.querySelector(".task-card__title").textContent.trim(),
      labels: [...card.querySelectorAll(".pill")].map((pill) => ({
        className: pill.className,
        text: pill.textContent.trim()
      }))
    }))
  );

  const labels = tones.flatMap((card) => card.labels.map((label) => label.text));
  assert.ok(labels.some((label) => /^Terlambat \d+ hari$/.test(label)), "tidak ada label terlambat");
  assert.ok(labels.includes("Hari ini"), "tidak ada label hari ini");
  assert.ok(labels.some((label) => label === "Besok" || /^\d+ hari lagi$/.test(label)), "tidak ada label tenggat dekat");

  const overdueCard = tones.find((card) => card.labels.some((label) => label.className.includes("pill--overdue")));
  assert.ok(overdueCard, "tidak ada kartu dengan nada terlambat");
  assert.match(overdueCard.title, /WORKSHEET/);
});

/* -------------------------------------------------------------------------
   2. Pencarian
   ------------------------------------------------------------------------- */

await test("Pencarian teks menyaring lintas kelas dan menampilkan jumlah hasil", async () => {
  await open();
  await search("worksheet");
  assert.equal(await cards("#home-browser").count(), 15);
  const summary = await page.locator("#home-summary").textContent();
  assert.match(summary, /15 tugas/);
  assert.match(summary, /10 aktif, 5 selesai/);
});

await test("WORKSHEET 8 dan WORKSHEET 10 dapat dibedakan", async () => {
  await open();
  await search("WORKSHEET 8");
  assert.equal(await cards("#home-browser").count(), 3);
  const eight = await page.locator("#home-browser .task-card:visible").evaluateAll((elements) =>
    elements.map((card) => ({
      badge: card.querySelector(".task-card__badge-value").textContent.trim(),
      title: card.querySelector(".task-card__title").textContent.trim(),
      className: card.querySelector(".task-card__class").textContent.trim()
    }))
  );
  assert.deepEqual(eight.map((card) => card.badge), ["8", "8", "8"]);
  assert.equal(new Set(eight.map((card) => card.title)).size, 3);
  assert.equal(new Set(eight.map((card) => card.className)).size, 3);

  await search("WORKSHEET 10");
  assert.equal(await cards("#home-browser").count(), 2);
  const ten = await page.locator("#home-browser .task-card:visible").evaluateAll((elements) =>
    elements.map((card) => ({
      badge: card.querySelector(".task-card__badge-value").textContent.trim(),
      title: card.querySelector(".task-card__title").textContent.trim()
    }))
  );
  assert.deepEqual(ten.map((card) => card.badge), ["10", "10"]);
  assert.ok(ten.some((card) => card.title.includes("Evaluasi Heuristik")));
  assert.ok(ten.some((card) => card.title.includes("Transaksi dan Isolasi")));
});

await test("WORKSHEET 1 dapat ditemukan dan nomor tidak tertukar dengan 10/11/12", async () => {
  await open();
  await search("WORKSHEET 1");
  assert.equal(await cards("#home-browser").count(), 1);
  assert.equal(
    (await page.locator("#home-browser .task-card__title:visible").first().textContent()).trim(),
    "WORKSHEET 1: Pengenalan Rekayasa Interaksi"
  );
  assert.equal(
    (await page.locator("#home-browser .task-card__badge-value:visible").first().textContent()).trim(),
    "1"
  );

  await search("1");
  assert.equal(await cards("#home-browser").count(), 1);
  assert.equal(
    (await page.locator("#home-browser .task-card__badge-value:visible").first().textContent()).trim(),
    "1"
  );
});

await test("Pencarian nama kelas dan pencarian kosong berperilaku benar", async () => {
  await open();
  await search("basis data");
  assert.equal(await cards("#home-browser").count(), 5);
  const classes = await page.locator("#home-browser .task-card__class:visible").allTextContents();
  classes.forEach((name) => assert.equal(name.trim(), "Basis Data Lanjut"));

  await page.fill("#search-input", "zzzz");
  await page.waitForTimeout(60);
  assert.equal(await page.locator(".empty-state:visible").count(), 1);
  assert.match(await page.locator(".empty-state h3:visible").textContent(), /Tidak ada tugas/);
});

await test("Tombol contoh pada keadaan kosong menerapkan pencarian", async () => {
  await open();
  await search("zzzz");
  await page.click('[data-action="example-search"][data-query="WORKSHEET 8"]');
  assert.equal(await page.inputValue("#search-input"), "WORKSHEET 8");
  assert.equal(await cards("#home-browser").count(), 3);
  assert.equal(await page.locator(".empty-state:visible").count(), 0);
});

/* -------------------------------------------------------------------------
   3. Filter
   ------------------------------------------------------------------------- */

await test("Filter status dan periode menyaring daftar Semua Tugas", async () => {
  await open();
  await page.click('[data-nav="tasks"]');
  assert.equal(await page.locator('[data-screen="tasks"]').isVisible(), true);
  assert.equal(await cards("#tasks-browser").count(), 12);

  await page.selectOption("#tasks-status", "Selesai");
  await page.waitForTimeout(60);
  assert.equal(await cards("#tasks-browser").count(), 5);
  const statuses = await page.locator("#tasks-browser .task-card:visible").evaluateAll((elements) =>
    elements.map((card) => card.dataset.status)
  );
  assert.deepEqual([...new Set(statuses)], ["Selesai"]);

  await page.selectOption("#tasks-status", "Aktif");
  await page.selectOption("#tasks-period", "past");
  await page.waitForTimeout(60);
  assert.equal(await cards("#tasks-browser").count(), 6);
  assert.equal(await page.locator("#tasks-browser .pill--overdue:visible").count(), 6);

  await page.selectOption("#tasks-status", "all");
  await page.selectOption("#tasks-period", "later");
  await page.waitForTimeout(60);
  assert.equal(await cards("#tasks-browser").count(), 1);
  assert.equal(
    (await page.locator("#tasks-browser .task-card__title:visible").first().textContent()).trim(),
    "WORKSHEET 12: Laporan Evaluasi"
  );
});

await test("Reset filter memulihkan seluruh daftar dan nilai kontrol", async () => {
  await open();
  await page.click('[data-nav="tasks"]');
  await page.selectOption("#tasks-status", "Selesai");
  await page.waitForTimeout(60);
  const reset = page.locator("#tasks-browser .browser-reset");
  assert.equal(await reset.isVisible(), true);
  await reset.click();
  await page.waitForTimeout(60);
  assert.equal(await page.inputValue("#tasks-status"), "all");
  assert.equal(await page.inputValue("#tasks-period"), "all");
  assert.equal(await cards("#tasks-browser").count(), 12);
  assert.match(await page.locator("#tasks-summary").textContent(), /12 tugas aktif/);
  assert.equal(await reset.isVisible(), false);
});

/* -------------------------------------------------------------------------
   4. Pratinjau dan navigasi kembali
   ------------------------------------------------------------------------- */

await test("Pratinjau modal: fokus masuk, Tab terkurung, Escape menutup dan fokus kembali", async () => {
  await open();
  const card = await firstCard("#home-browser .task-list");
  const taskId = await card.getAttribute("data-task-id");
  const title = (await card.locator(".task-card__title").textContent()).trim();
  await card.click();
  await page.waitForTimeout(120);
  assert.equal(await page.locator("#preview-panel").isVisible(), true);
  assert.equal(await page.getAttribute("#preview-panel", "aria-modal"), "true");
  assert.equal((await page.locator("#preview-title").textContent()).trim(), title);
  assert.equal(await page.evaluate(() => document.activeElement.id), "preview-panel");

  for (let index = 0; index < 8; index += 1) {
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.getElementById("preview-panel").contains(document.activeElement)),
      true,
      "fokus keluar dari dialog pada Tab ke-" + (index + 1)
    );
  }

  await page.keyboard.press("Escape");
  await page.waitForTimeout(120);
  assert.equal(await page.locator("#preview-layer").isVisible(), false);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.taskId), taskId);
});

await test("Klik latar dialog menutup pratinjau", async () => {
  await open();
  await (await firstCard("#home-browser .task-list")).click();
  await page.waitForTimeout(80);
  await page.mouse.click(6, 300);
  await page.waitForTimeout(80);
  assert.equal(await page.locator("#preview-layer").isVisible(), false);
});

await test("Kembali dari detail mempertahankan pencarian, hasil, dan posisi gulir", async () => {
  await open();
  await search("worksheet");
  const card = await firstCard("#home-browser");
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  const before = await page.evaluate(() => window.scrollY);
  assert.ok(before > 100, "halaman tidak tergulir sebelum membuka detail");

  const taskId = await card.getAttribute("data-task-id");
  const title = (await card.locator(".task-card__title").textContent()).trim();
  await card.click();
  await page.waitForTimeout(80);
  await page.click('[data-action="open-detail"]');
  assert.equal(await page.locator('[data-screen="detail"]').isVisible(), true);
  assert.equal((await page.locator("#detail-title").textContent()).trim(), title);

  const backContext = await page.locator("#back-context").textContent();
  assert.match(backContext, /Beranda/);
  assert.match(backContext, /pencarian dan filter dipertahankan/);

  await page.click('[data-action="back"]');
  await page.waitForTimeout(150);
  assert.equal(await page.locator('[data-screen="home"]').isVisible(), true);
  assert.equal(await page.inputValue("#search-input"), "worksheet");
  assert.equal(await cards("#home-browser").count(), 15);
  assert.equal(await page.locator('[data-task-id="' + taskId + '"]').count() > 0, true);
  const after = await page.evaluate(() => window.scrollY);
  assert.ok(Math.abs(after - before) < 80, "posisi gulir tidak dipulihkan (" + before + " → " + after + ")");
});

await test("Kembali dari detail kelas mengembalikan halaman kelas dan pencariannya", async () => {
  await open();
  await page.locator("#home-classes .class-card").nth(1).click();
  assert.equal(await page.locator('[data-screen="class"]').isVisible(), true);
  assert.equal((await page.locator("#class-title").textContent()).trim(), "Basis Data Lanjut");
  assert.equal(await cards("#class-browser").count(), 4);

  await page.fill("#search-input", "kueri");
  await page.waitForTimeout(60);
  assert.equal(await cards("#class-browser").count(), 1);

  await (await firstCard("#class-browser")).click();
  await page.waitForTimeout(80);
  await page.click('[data-action="open-detail"]');
  assert.match(await page.locator("#back-context").textContent(), /Basis Data Lanjut/);
  await page.click('[data-action="back"]');
  await page.waitForTimeout(120);

  assert.equal(await page.locator('[data-screen="class"]').isVisible(), true);
  assert.equal((await page.locator("#class-title").textContent()).trim(), "Basis Data Lanjut");
  assert.equal(await page.inputValue("#search-input"), "kueri");
  assert.equal(await cards("#class-browser").count(), 1);
});

await test("Enter pada pencarian dari halaman detail membuka Semua Tugas", async () => {
  await open();
  await search("kueri");
  await (await firstCard("#home-browser")).click();
  await page.waitForTimeout(80);
  await page.click('[data-action="open-detail"]');
  await page.fill("#search-input", "matriks");
  await page.press("#search-input", "Enter");
  await page.waitForTimeout(120);

  assert.equal(await page.locator('[data-screen="tasks"]').isVisible(), true);
  assert.equal(await page.inputValue("#search-input"), "matriks");
  assert.equal(await cards("#tasks-browser").count(), 1);
  assert.equal(
    (await page.locator("#tasks-browser .task-card__title:visible").first().textContent()).trim(),
    "WORKSHEET 8: Matriks Penelitian"
  );
});

/* -------------------------------------------------------------------------
   5. Status pengerjaan
   ------------------------------------------------------------------------- */

await test("Status dapat diubah dari detail dan bertahan selama sesi", async () => {
  await open();
  await search("kueri");
  await (await firstCard("#home-browser")).click();
  await page.waitForTimeout(80);
  await page.click('[data-action="open-detail"]');

  const toggle = page.locator('[data-action="toggle-status"]');
  assert.equal((await toggle.textContent()).trim(), "Tandai selesai");
  await toggle.click();
  await page.waitForTimeout(80);
  assert.equal((await toggle.textContent()).trim(), "Aktifkan kembali");
  assert.match(await page.locator(".summary-card .meta-list").textContent(), /Selesai/);
  assert.equal(await page.locator("#toast.is-visible").isVisible(), true);
  assert.match(await page.locator("#toast").textContent(), /diperbarui menjadi Selesai/);

  await page.click('[data-action="back"]');
  await page.waitForTimeout(150);
  assert.equal(await (await firstCard("#home-browser")).getAttribute("data-status"), "Selesai");
  assert.deepEqual(await statValues(), ["11", "5", "5", "6"]);
});

/* -------------------------------------------------------------------------
   6. Hover preview
   ------------------------------------------------------------------------- */

await test("Hover dan fokus kartu menampilkan pratinjau singkat", async () => {
  await open();
  const card = await firstCard("#home-browser .task-list");
  const title = (await card.locator(".task-card__title").textContent()).trim();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await card.hover();
  await page.waitForSelector("#hover-preview:not([hidden])", { timeout: 2500 });
  assert.match(await page.locator("#hover-preview").textContent(), new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  await page.mouse.move(2, 2);
  await page.waitForTimeout(80);
  assert.equal(await page.locator("#hover-preview").isVisible(), false);

  await card.focus();
  await page.waitForSelector("#hover-preview:not([hidden])", { timeout: 2500 });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(60);
  assert.equal(await page.locator("#hover-preview").isVisible(), false);
});

/* -------------------------------------------------------------------------
   7. Sidebar dan keyboard
   ------------------------------------------------------------------------- */

await test("Sidebar menjadi drawer pada 768 px dan dapat ditutup dengan Escape", async () => {
  await page.setViewportSize({ width: 768, height: 900 });
  await open();
  const menu = page.locator("#sidebar-toggle");
  const sidebar = page.locator("#sidebar");
  assert.equal(await menu.isVisible(), true);
  assert.ok((await sidebar.boundingBox()).x < 0, "sidebar seharusnya tersembunyi");

  await menu.click();
  await page.waitForFunction(() => {
    const rect = document.getElementById("sidebar").getBoundingClientRect();
    return Math.abs(rect.x) < 1;
  }, null, { timeout: 2000 });
  assert.equal(await sidebar.getAttribute("class"), "sidebar is-open");
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  assert.equal(await page.locator("#sidebar-backdrop").isVisible(), true);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), "close-sidebar");
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden");

  await page.keyboard.press("Escape");
  await page.waitForFunction(() => {
    const rect = document.getElementById("sidebar").getBoundingClientRect();
    return rect.x < 0;
  }, null, { timeout: 2000 });
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  assert.equal(await page.evaluate(() => document.activeElement.id), "sidebar-toggle");
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
});

await test("Garis miring memfokuskan kolom pencarian", async () => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open();
  await page.locator("body").click({ position: { x: 5, y: 600 } });
  await page.keyboard.press("/");
  assert.equal(await page.evaluate(() => document.activeElement.id), "search-input");
});

await test("Tombol bersihkan pencarian mengosongkan input dan hasil", async () => {
  await open();
  await search("worksheet");
  assert.equal(await page.locator("#search-clear").isVisible(), true);
  await page.click("#search-clear");
  await page.waitForTimeout(60);
  assert.equal(await page.inputValue("#search-input"), "");
  assert.equal(await cards("#home-browser .task-list").count(), 12);
  assert.equal(await page.locator("#search-clear").isVisible(), false);
});

/* -------------------------------------------------------------------------
   8. Responsif
   ------------------------------------------------------------------------- */

await test("Tidak ada luapan horizontal pada 1280/1024/768/375/320 px", async () => {
  for (const width of [1280, 1024, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await open();
    const metrics = await page.evaluate(() => {
      const overflow = [...document.querySelectorAll("body *")]
        .filter((element) => {
          const style = getComputedStyle(element);
          if (style.display === "none" || style.visibility === "hidden") return false;
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && rect.right > window.innerWidth + 1;
        })
        .map((element) => element.tagName.toLowerCase() + "." + String(element.className).split(" ")[0]);
      const cardRects = [...document.querySelectorAll("#home-browser .task-card")]
        .filter((card) => !card.closest("details:not([open])"))
        .map((card) => card.getBoundingClientRect())
        .filter((rect) => rect.width > 0 && rect.height > 0)
        .map((rect) => ({ left: rect.left, right: rect.right, height: rect.height }));
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        overflow: [...new Set(overflow)].slice(0, 6),
        cards: cardRects
      };
    });

    assert.ok(metrics.scrollWidth <= width + 1, "dokumen meluap pada " + width + " px: " + metrics.scrollWidth);
    assert.deepEqual(metrics.overflow, [], "elemen keluar viewport pada " + width + " px");
    assert.equal(metrics.cards.length, 12, "jumlah kartu berubah pada " + width + " px");
    metrics.cards.forEach((rect) => {
      assert.ok(rect.left >= -1 && rect.right <= width + 1, "kartu keluar viewport pada " + width + " px");
      assert.ok(rect.height > 80, "kartu terlalu pendek pada " + width + " px");
    });
  }
});

await test("Tata letak sempit menumpuk judul dan tenggat serta menyembunyikan tombol Cari", async () => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open();
  const layout = await page.evaluate(() => {
    const card = document.querySelector("#home-browser .task-card");
    const title = card.querySelector(".task-card__title").getBoundingClientRect();
    const due = card.querySelector(".task-card__due").getBoundingClientRect();
    return {
      stacked: due.top >= title.bottom - 1,
      inputWidth: document.getElementById("search-input").getBoundingClientRect().width,
      submitVisible: document.querySelector(".search__submit").offsetParent !== null,
      menuVisible: document.getElementById("sidebar-toggle").offsetParent !== null
    };
  });
  assert.equal(layout.stacked, true);
  assert.ok(layout.inputWidth > 180, "kolom pencarian terlalu sempit: " + layout.inputWidth);
  assert.equal(layout.submitVisible, false);
  assert.equal(layout.menuVisible, true);
});

await test("Semua tombol terlihat memiliki nama aksesibel dan penanganan", async () => {
  await open();
  await search("worksheet");
  const audit = await page.locator("button:visible").evaluateAll((buttons) =>
    buttons.map((button) => ({
      id: button.id,
      action: button.dataset.action || "",
      type: button.type,
      name: (button.getAttribute("aria-label") || button.textContent || "").trim()
    }))
  );
  assert.ok(audit.length > 20);
  audit.forEach((button) => {
    assert.ok(button.name.length > 0, "tombol tanpa nama: " + button.id);
    const handled = button.action || button.type === "submit" || ["search-clear", "sidebar-toggle"].includes(button.id);
    assert.ok(handled, "tombol tanpa penanganan: " + button.id + " / " + button.name);
  });
});

/* -------------------------------------------------------------------------
   9. Judul dokumen, aset, dan file://
   ------------------------------------------------------------------------- */

await test("Judul dokumen mengikuti layar yang aktif", async () => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open();
  assert.equal(await page.title(), "Beranda | Indeks Tugas");
  await page.click('[data-nav="tasks"]');
  assert.equal(await page.title(), "Semua Tugas | Indeks Tugas");
  await page.locator("#side-classes [data-class-id]").first().click();
  assert.match(await page.title(), /Rekayasa Interaksi \| Indeks Tugas$/);
  await (await firstCard("#class-browser")).click();
  await page.waitForTimeout(80);
  const previewTitle = (await page.locator("#preview-title").textContent()).trim();
  await page.click('[data-action="open-detail"]');
  assert.equal(await page.title(), previewTitle + " | Indeks Tugas");
});

await test("Halaman berjalan dari file:// tanpa server", async () => {
  const filePage = await context.newPage();
  const fileErrors = [];
  filePage.on("pageerror", (error) => fileErrors.push(error.message));
  await filePage.goto(pathToFileURL(path.join(ROOT, "index.html")).href, { waitUntil: "load" });
  assert.equal((await filePage.locator("#home-title").textContent()).trim(), "Beranda");
  assert.equal(await filePage.locator("#home-browser .task-card").count() > 0, true);
  assert.deepEqual(fileErrors, []);
  await filePage.close();
});

/* -------------------------------------------------------------------------
   Ringkasan
   ------------------------------------------------------------------------- */

const failures = results.filter((result) => !result.ok);
const passed = results.length - failures.length;
console.log("");
console.log("E2E: " + passed + " lulus, " + failures.length + " gagal, " + results.length + " total");
console.log("Console error: " + (consoleErrors.length ? consoleErrors.join(" | ") : "0"));
console.log("Permintaan eksternal: " + (externalRequests.length ? externalRequests.join(", ") : "0"));
console.log("Permintaan gagal: " + (failedRequests.length ? failedRequests.join(", ") : "0"));

assert.deepEqual(consoleErrors, [], "console error terdeteksi");
assert.deepEqual(externalRequests, [], "aset eksternal terdeteksi");
assert.deepEqual(failedRequests, [], "permintaan jaringan gagal");

await browser.close();
server.close();

if (failures.length > 0) {
  process.exitCode = 1;
}
