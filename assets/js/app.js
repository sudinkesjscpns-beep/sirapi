/**
 * SIRAPI - Sistem Rujukan Administrasi Persuratan Instansi
 * Production-Ready Frontend Application (Google Sheets Sync + Local Cache)
 */

(function () {
  "use strict";

  // ==========================================================================
  // 1. CONFIGURATION & DEFAULT FALLBACK DATA SOURCE
  // ==========================================================================
  const CONFIG = {
    PAGE_SIZE: 20,
    FETCH_TIMEOUT_MS: 8000,
    MAX_FETCH_RETRIES: 2,
    LOADING_SKELETON_DELAY_MS: 300,
    PREVIEW_TIMEOUT_MS: 10000,
    CACHE_STORAGE_KEY: "sirapi_templates_cache_v1",
    CACHE_TTL_MS: 15 * 60 * 1000, // 15 menit masa berlaku cache lokal
    GOOGLE_SHEET_CSV_URL:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1uC-WtVCWDvFQkNJ0evtTG8cAfBFdmuqyk4lWeZfUp0yyCkMbB5D3uoZV23wmydVuckiaxDVa83L6/pub?output=csv"
  };

  // Daftar cadangan apabila Google Sheets belum dapat diakses & cache lokal masih kosong
  const DEFAULT_TEMPLATES = [
    { name: "Surat Biasa", category: "Surat Dinas", description: "Surat resmi umum ke pihak luar.", driveId: "14U4S2V6TMhVSdHAS7-JYbgzPiPtsT8hf", isUploadedFile: true, isEOffice: false },
    { name: "Surat Biasa", category: "Surat Dinas", description: "Format surat biasa untuk dikirim lewat e-Office.", driveId: "1M_XtYTNnv1Cn4j_BKC6SeLEafeyDj59w", isUploadedFile: true, isEOffice: true },
    { name: "Surat Undangan", category: "Surat Dinas", description: "Undangan rapat, kegiatan, atau acara.", driveId: "1Z9wacGO7wUJ7t5BwtkC0FSvQK1pnLTpw", isUploadedFile: true, isEOffice: false },
    { name: "Surat Edaran", category: "Surat Dinas", description: "Pemberitahuan atau penjelasan untuk banyak pihak.", driveId: "1p9kObuSRbLmm-j0uEITh8yqXR1vGhMyB", isUploadedFile: true, isEOffice: false },
    { name: "Surat Panggilan", category: "Surat Dinas", description: "Memanggil pegawai atau pihak tertentu untuk hadir.", driveId: "1sg22vuvGcQxL-JjedYFocEyXLWYqmiEt", isUploadedFile: true, isEOffice: false },
    { name: "Surat Keterangan", category: "Surat Dinas", description: "Menerangkan fakta atau status seseorang.", driveId: "161w0t0URObFPUewVeM7UYcblGVWzqIiO", isUploadedFile: true, isEOffice: false },
    { name: "Surat Keterangan Melaksanakan Tugas", category: "Surat Dinas", description: "Bukti bahwa pegawai telah melaksanakan tugas.", driveId: "1OcpOgkv6H2WDXlzp-b8UKIBDg-APRbvb", isUploadedFile: true, isEOffice: false },
    { name: "Surat Rekomendasi", category: "Surat Dinas", description: "Rekomendasi resmi dari pimpinan.", driveId: "1ySSD0bj7XHQmRgmLEmfrbYm-CntlhE_O", isUploadedFile: true, isEOffice: false },
    { name: "Surat Kuasa", category: "Surat Dinas", description: "Memberi wewenang kepada pihak lain.", driveId: "1X1E7jKqu8LL5UxV_W4-584w2P8eunjem", isUploadedFile: true, isEOffice: false },
    { name: "Nota Dinas", category: "Nota dan Telaahan", description: "Komunikasi internal antarpejabat atau unit.", driveId: "1TVemrpprv3QRlLvNMa3Bu43d1hBRUElQ", isUploadedFile: true, isEOffice: false },
    { name: "Nota Dinas Internal", category: "Nota dan Telaahan", description: "Nota dinas untuk lingkungan internal Sudinkes.", driveId: "1EbcFv2X5Pw2Z7U7YHyE8mG2B6j2rhR6F", isUploadedFile: true, isEOffice: false },
    { name: "Telaah Staf", category: "Nota dan Telaahan", description: "Analisis staf sebagai bahan pertimbangan pimpinan.", driveId: "1NNFN88lS1KyYMjuB7EwKDy-6ybH9cQt0", isUploadedFile: true, isEOffice: false },
    { name: "Surat Tugas", category: "Penugasan", description: "Penugasan pegawai (format umum).", driveId: "1iGU7CsYJwpz0QSP9F4MktxMQdTLBdPJ0", isUploadedFile: true, isEOffice: false },
    { name: "Surat Tugas 1 Orang", category: "Penugasan", description: "Penugasan untuk 1 orang, format e-Office.", driveId: "1uL9Z7CFFBdmLSk_IFUHczCbNJp_lsUys", isUploadedFile: true, isEOffice: true },
    { name: "Surat Tugas Lebih dari 1 Orang", category: "Penugasan", description: "Penugasan untuk lebih dari 1 orang, format e-Office.", driveId: "1erjzR6KQiH-EFxYhIAoE8m3dwwGSJfQN", isUploadedFile: true, isEOffice: true },
    { name: "Surat Perintah", category: "Penugasan", description: "Perintah pimpinan kepada pegawai.", driveId: "1V9apjXErxjTGNf0SJbeooP8oTR9cx3ib", isUploadedFile: true, isEOffice: false },
    { name: "Surat Instruksi", category: "Penugasan", description: "Petunjuk pelaksanaan dari pimpinan.", driveId: "1L-gqWv2VWg0y7ICC_8ZPySRKyAWmzPbN", isUploadedFile: true, isEOffice: false },
    { name: "Surat Keputusan", category: "Penugasan", description: "Penetapan keputusan pimpinan.", driveId: "13aDMqLgO3It_lEhbBKIrx5VadBO7W0Xn", isUploadedFile: true, isEOffice: false },
    { name: "Surat Laporan", category: "Laporan dan Dokumen Kerja", description: "Laporan pelaksanaan kegiatan.", driveId: "1SeqnNwRDtTG_gFXczDnMOniQ5rG6pNvg", isUploadedFile: true, isEOffice: false },
    { name: "Notulen Rapat", category: "Laporan dan Dokumen Kerja", description: "Catatan hasil dan tindak lanjut rapat.", driveId: "1z08ozM2mbCEEzMD1c4nF7HzNw7ECtynG", isUploadedFile: true, isEOffice: false },
    { name: "Berita Acara", category: "Laporan dan Dokumen Kerja", description: "Catatan resmi suatu peristiwa atau kegiatan.", driveId: "1rn3NlRtrONf7mJ5FEaJv6xjduZJgm8r1", isUploadedFile: true, isEOffice: false },
    { name: "Kesepakatan Bersama", category: "Laporan dan Dokumen Kerja", description: "Perjanjian kerja sama antarpihak.", driveId: "1d62WDZYS0kpes5WCM5iNV8Fm97hfRo10", isUploadedFile: true, isEOffice: false },
    { name: "Kerangka Acuan Kerja (KAK)", category: "Laporan dan Dokumen Kerja", description: "Rencana dan acuan pelaksanaan kegiatan.", driveId: "1g5vUvXpEj9BXOXj7DhyTs0yBEq1ZnQs1", isUploadedFile: true, isEOffice: false },
    { name: "Verbal", category: "Laporan dan Dokumen Kerja", description: "Naskah verbal.", driveId: "1cmJy67ZudsNbpouLZP467RNAm281sge4", isUploadedFile: true, isEOffice: false }
  ];

  // ==========================================================================
  // 2. APPLICATION STATE & DOM REFERENCES
  // ==========================================================================
  const state = {
    templates: [],
    categories: ["Semua"],
    activeCategory: "Semua",
    viewMode: "grid",
    visibleLimit: CONFIG.PAGE_SIZE,
    isSyncing: false,
    lastFocusedTrigger: null,
    toastTimer: null,
    previewTimer: null
  };

  const dom = {
    offlineBanner: document.getElementById("offlineBanner"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    totalTemplatesCount: document.getElementById("totalTemplatesCount"),
    totalCategoriesCount: document.getElementById("totalCategoriesCount"),
    searchInput: document.getElementById("searchInput"),
    gridViewBtn: document.getElementById("gridViewBtn"),
    listViewBtn: document.getElementById("listViewBtn"),
    categoryChips: document.getElementById("categoryChips"),
    resultCount: document.getElementById("resultCount"),
    syncStatusText: document.getElementById("syncStatusText"),
    syncRefreshBtn: document.getElementById("syncRefreshBtn"),
    templateOutput: document.getElementById("templateOutput"),
    paginationBar: document.getElementById("paginationBar"),
    drawerOverlay: document.getElementById("drawerOverlay"),
    detailDrawer: document.getElementById("detailDrawer"),
    drawerCloseBtn: document.getElementById("drawerCloseBtn"),
    previewBox: document.getElementById("previewBox"),
    previewSpinner: document.getElementById("previewSpinner"),
    previewStatusText: document.getElementById("previewStatusText"),
    previewIframe: document.getElementById("previewIframe"),
    drawerTitle: document.getElementById("drawerTitle"),
    drawerCategory: document.getElementById("drawerCategory"),
    drawerDescription: document.getElementById("drawerDescription"),
    downloadLink: document.getElementById("downloadLink"),
    openDocsLink: document.getElementById("openDocsLink"),
    toastNotification: document.getElementById("toastNotification")
  };

  // ==========================================================================
  // 3. SANITIZATION & UTILITY HELPERS
  // ==========================================================================
  function escapeHtml(value) {
    return String(value).replace(/[&<>"]/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;"
      }[char];
    });
  }

  function getCategoryColorIndex(categoryName) {
    return Math.max(0, state.categories.indexOf(categoryName) - 1) % 4;
  }

  function extractDriveId(rawValue) {
    const cleaned = String(rawValue || "").trim();
    const match = cleaned.match(/\/d\/([\w-]+)/) || cleaned.match(/[?&]id=([\w-]+)/);
    return match ? match[1] : cleaned.replace(/[^\w-]/g, "");
  }

  function formatSyncTime(timestampMs) {
    try {
      const date = new Date(timestampMs);
      return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    } catch (_err) {
      return "";
    }
  }

  function setSyncStatus(message, isError) {
    if (!dom.syncStatusText) return;
    dom.syncStatusText.textContent = message;
    dom.syncStatusText.classList.toggle("is-error", Boolean(isError));
  }

  function showToast(message) {
    dom.toastNotification.textContent = message;
    dom.toastNotification.classList.add("is-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      dom.toastNotification.classList.remove("is-visible");
    }, 3000);
  }

  function updateConnectivityStatus() {
    const isOffline = !navigator.onLine;
    dom.offlineBanner.hidden = !isOffline;
    if (isOffline) {
      showToast("Koneksi internet terputus. Menampilkan daftar tersimpan.");
    }
  }

  // ==========================================================================
  // 4. LOCAL CACHE STORAGE LAYER (NON-SENSITIVE CATALOG DATA ONLY)
  // ==========================================================================
  function readTemplatesFromCache() {
    try {
      const raw = window.localStorage.getItem(CONFIG.CACHE_STORAGE_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        parsed.sourceUrl !== CONFIG.GOOGLE_SHEET_CSV_URL ||
        !Array.isArray(parsed.templates) ||
        parsed.templates.length === 0 ||
        typeof parsed.timestamp !== "number"
      ) {
        return null;
      }

      const sanitizedTemplates = parsed.templates
        .map(function (item) {
          const driveId = extractDriveId(item.driveId);
          const name = String(item.name || "").trim();
          if (!name || !driveId) return null;

          return {
            name: name,
            category: String(item.category || "Lainnya").trim(),
            description: String(item.description || "").trim(),
            driveId: driveId,
            isUploadedFile: Boolean(item.isUploadedFile),
            isEOffice: Boolean(item.isEOffice)
          };
        })
        .filter(Boolean);

      if (sanitizedTemplates.length === 0) return null;

      return {
        timestamp: parsed.timestamp,
        isExpired: Date.now() - parsed.timestamp >= CONFIG.CACHE_TTL_MS,
        templates: sanitizedTemplates
      };
    } catch (_err) {
      return null;
    }
  }

  function writeTemplatesToCache(templatesList) {
    try {
      const payload = {
        timestamp: Date.now(),
        sourceUrl: CONFIG.GOOGLE_SHEET_CSV_URL,
        templates: templatesList.map(function (item) {
          return {
            name: item.name,
            category: item.category,
            description: item.description,
            driveId: item.driveId,
            isUploadedFile: Boolean(item.isUploadedFile),
            isEOffice: Boolean(item.isEOffice)
          };
        })
      };
      window.localStorage.setItem(CONFIG.CACHE_STORAGE_KEY, JSON.stringify(payload));
      return payload.timestamp;
    } catch (_err) {
      return Date.now();
    }
  }

  // ==========================================================================
  // 5. UI RENDERING (4 FEEDBACK STATES & PAGINATION)
  // ==========================================================================
  function renderLoadingSkeleton() {
    const skeletonCards = Array.from({ length: 6 }, function () {
      return '<div class="skeleton-card" aria-hidden="true"><div class="skeleton-thumb"></div><div class="skeleton-line"></div></div>';
    }).join("");

    dom.templateOutput.innerHTML =
      '<div class="template-grid" aria-busy="true" aria-label="Memuat daftar template">' +
      skeletonCards +
      "</div>";
  }

  function renderCategoryChips() {
    dom.categoryChips.innerHTML = state.categories
      .map(function (category) {
        const isActive = category === state.activeCategory;
        return (
          '<button class="category-chip" type="button" aria-pressed="' +
          isActive +
          '" data-category="' +
          escapeHtml(category) +
          '">' +
          escapeHtml(category) +
          "</button>"
        );
      })
      .join("");
  }

  function renderTemplates() {
    const query = dom.searchInput.value.trim().toLowerCase();

    const matchedTemplates = state.templates.filter(function (item) {
      const categoryMatches =
        state.activeCategory === "Semua" || item.category === state.activeCategory;
      if (!categoryMatches) return false;

      if (!query) return true;
      const searchableText = (
        item.name +
        " " +
        item.description +
        " " +
        item.category +
        (item.isEOffice ? " e-office" : "")
      ).toLowerCase();

      return searchableText.indexOf(query) >= 0;
    });

    if (matchedTemplates.length === 0) {
      dom.resultCount.textContent = "0 template ditemukan";
      dom.paginationBar.hidden = true;
      dom.templateOutput.innerHTML =
        '<div class="empty-state" role="status">' +
        '<h2 class="empty-state-title">Template tidak ditemukan</h2>' +
        '<p class="empty-state-text">Tidak ada template yang cocok dengan kata kunci atau kategori yang dipilih.</p>' +
        '<button class="reset-filter-btn" type="button" id="resetFilterBtn">Tampilkan Semua Template</button>' +
        "</div>";
      return;
    }

    const visibleItems = matchedTemplates.slice(0, state.visibleLimit);
    let html = "";
    let currentSectionCategory = "";

    visibleItems.forEach(function (item) {
      const colorIdx = getCategoryColorIndex(item.category);
      if (item.category !== currentSectionCategory) {
        if (currentSectionCategory) {
          html += "</div></section>";
        }
        html +=
          '<section class="c' +
          colorIdx +
          '"><h2 class="category-heading">' +
          escapeHtml(item.category) +
          '</h2><div class="template-grid">';
        currentSectionCategory = item.category;
      }

      html +=
        '<div class="template-card c' +
        colorIdx +
        '">' +
        '<button class="template-open-btn" type="button" data-index="' +
        item.index +
        '">' +
        '<div class="paper-thumbnail" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
        '<div class="template-name">' +
        escapeHtml(item.name) +
        "</div>" +
        (item.isEOffice ? '<span class="eoffice-badge">e-Office</span>' : "") +
        '<div class="template-desc">' +
        escapeHtml(item.description) +
        "</div>" +
        "</button>" +
        "</div>";
    });

    if (currentSectionCategory) {
      html += "</div></section>";
    }

    dom.templateOutput.innerHTML = html;
    dom.templateOutput.className = state.viewMode === "list" ? "view-list" : "";
    dom.resultCount.textContent =
      "Menampilkan " +
      visibleItems.length +
      " dari " +
      matchedTemplates.length +
      " template";

    const remainingCount = matchedTemplates.length - visibleItems.length;
    if (remainingCount > 0) {
      dom.paginationBar.hidden = false;
      dom.paginationBar.innerHTML =
        '<button class="load-more-btn" type="button" id="loadMoreBtn">Muat lebih banyak (' +
        remainingCount +
        " template tersisa)</button>";
    } else {
      dom.paginationBar.hidden = true;
      dom.paginationBar.innerHTML = "";
    }
  }

  // ==========================================================================
  // 6. DETAIL DRAWER & PREVIEW HANDLER
  // ==========================================================================
  function openDetailDrawer(templateIndex) {
    const item = state.templates[templateIndex];
    if (!item) return;

    const colorVar = "var(--c" + getCategoryColorIndex(item.category) + ")";
    dom.detailDrawer.style.setProperty("--cc", colorVar);
    dom.previewBox.style.setProperty("--cc", colorVar);

    dom.drawerTitle.textContent = item.name + (item.isEOffice ? " (e-Office)" : "");
    dom.drawerCategory.textContent = item.category;
    dom.drawerDescription.textContent = item.description;

    const downloadUrl = item.isUploadedFile
      ? "https://drive.google.com/uc?export=download&id=" + item.driveId
      : "https://docs.google.com/document/d/" + item.driveId + "/export?format=docx";

    const viewDocsUrl = item.isUploadedFile
      ? "https://drive.google.com/file/d/" + item.driveId + "/view"
      : "https://docs.google.com/document/d/" + item.driveId + "/edit";

    const previewUrl = item.isUploadedFile
      ? "https://drive.google.com/file/d/" + item.driveId + "/preview"
      : "https://docs.google.com/document/d/" + item.driveId + "/preview";

    dom.downloadLink.href = downloadUrl;
    dom.openDocsLink.href = viewDocsUrl;

    dom.downloadLink.onclick = function () {
      showToast("Mengunduh " + item.name + "…");
    };

    clearTimeout(state.previewTimer);
    dom.previewIframe.classList.remove("is-loaded");
    dom.previewSpinner.hidden = !navigator.onLine;
    dom.previewStatusText.textContent = navigator.onLine
      ? "Memuat pratinjau dokumen…"
      : "Pratinjau tidak tersedia saat mode offline.";

    if (navigator.onLine) {
      state.previewTimer = setTimeout(function () {
        if (!dom.previewIframe.classList.contains("is-loaded")) {
          dom.previewSpinner.hidden = true;
          dom.previewStatusText.textContent =
            "Pratinjau membutuhkan waktu terlalu lama. Gunakan tombol di bawah untuk membuka atau mengunduh.";
        }
      }, CONFIG.PREVIEW_TIMEOUT_MS);

      dom.previewIframe.onload = function () {
        clearTimeout(state.previewTimer);
        dom.previewSpinner.hidden = true;
        dom.previewIframe.classList.add("is-loaded");
      };

      dom.previewIframe.src = previewUrl;
    }

    dom.detailDrawer.classList.add("is-open");
    dom.drawerOverlay.classList.add("is-open");
    document.body.style.overflow = "hidden";
    dom.detailDrawer.setAttribute("aria-hidden", "false");
    dom.drawerCloseBtn.focus();
  }

  function closeDetailDrawer() {
    clearTimeout(state.previewTimer);
    dom.detailDrawer.classList.remove("is-open");
    dom.drawerOverlay.classList.remove("is-open");
    dom.detailDrawer.setAttribute("aria-hidden", "true");
    dom.previewIframe.removeAttribute("src");
    dom.previewIframe.classList.remove("is-loaded");
    document.body.style.overflow = "";

    if (state.lastFocusedTrigger) {
      state.lastFocusedTrigger.focus();
    }
  }

  // ==========================================================================
  // 7. EXTERNAL GOOGLE SHEETS CSV LOADER (WITH CACHE, TIMEOUT & RETRY)
  // ==========================================================================
  function parseCsvText(rawText) {
    // Hapus UTF-8 BOM jika ada pada ekspor CSV Google Sheets
    const text = String(rawText || "").replace(/^\uFEFF/, "");
    const rows = [];
    let currentRow = [];
    let currentCell = "";
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text.charAt(i);
      if (insideQuotes) {
        if (char === '"') {
          if (text.charAt(i + 1) === '"') {
            currentCell += '"';
            i++;
          } else {
            insideQuotes = false;
          }
        } else {
          currentCell += char;
        }
      } else if (char === '"') {
        insideQuotes = true;
      } else if (char === ",") {
        currentRow.push(currentCell);
        currentCell = "";
      } else if (char === "\n") {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = "";
      } else if (char !== "\r") {
        currentCell += char;
      }
    }

    if (currentCell !== "" || currentRow.length > 0) {
      currentRow.push(currentCell);
      rows.push(currentRow);
    }

    return rows;
  }

  async function fetchWithTimeoutAndRetry(url, retriesLeft) {
    const controller = window.AbortController ? new AbortController() : null;
    const timeoutId = setTimeout(function () {
      if (controller) controller.abort();
    }, CONFIG.FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        cache: "no-cache",
        signal: controller ? controller.signal : undefined
      });
      clearTimeout(timeoutId);
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return await response.text();
    } catch (error) {
      clearTimeout(timeoutId);
      if (retriesLeft > 0) {
        return fetchWithTimeoutAndRetry(url, retriesLeft - 1);
      }
      throw error;
    }
  }

  function parseTemplatesFromCsv(csvText) {
    const rows = parseCsvText(csvText);
    if (rows.length < 2) return [];

    const headers = rows.shift().map(function (h) {
      return h.replace(/^\uFEFF/, "").trim().toLowerCase();
    });

    const getColumn = function (row, key) {
      const colIdx = headers.indexOf(key);
      return colIdx < 0 ? "" : (row[colIdx] || "").trim();
    };

    const parsedList = [];
    const categoryOrder = [];

    rows.forEach(function (row) {
      const name = getColumn(row, "nama");
      const driveId = extractDriveId(getColumn(row, "id"));
      if (!name || !driveId || getColumn(row, "tampil").toLowerCase() === "tidak") {
        return;
      }

      const category = getColumn(row, "kategori") || "Lainnya";
      if (categoryOrder.indexOf(category) < 0) {
        categoryOrder.push(category);
      }

      parsedList.push({
        name: name,
        category: category,
        description: getColumn(row, "deskripsi"),
        driveId: driveId,
        isUploadedFile: getColumn(row, "tipe").toLowerCase() === "file",
        isEOffice: getColumn(row, "eoffice").toLowerCase() === "ya"
      });
    });

    if (parsedList.length === 0) return [];

    return parsedList
      .map(function (item, idx) {
        item.originalOrder = idx;
        return item;
      })
      .sort(function (a, b) {
        return (
          categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) ||
          a.originalOrder - b.originalOrder
        );
      });
  }

  async function syncTemplatesFromSheet(options) {
    const opts = options || {};
    const forceRefresh = Boolean(opts.forceRefresh);
    const hasExistingData = Boolean(opts.hasExistingData);

    if (!CONFIG.GOOGLE_SHEET_CSV_URL || state.isSyncing) return;

    if (!navigator.onLine) {
      if (!hasExistingData) {
        hydrateTemplates(DEFAULT_TEMPLATES);
      }
      setSyncStatus("Mode offline (menampilkan data tersimpan)", false);
      return;
    }

    state.isSyncing = true;
    if (dom.syncRefreshBtn) {
      dom.syncRefreshBtn.disabled = true;
      dom.syncRefreshBtn.textContent = "Menyinkronkan…";
    }
    setSyncStatus("Menyinkronkan Google Sheets…", false);

    // Tampilkan skeleton jika belum ada data dan pemuatan memakan waktu > 300ms
    const skeletonTimer = !hasExistingData
      ? setTimeout(renderLoadingSkeleton, CONFIG.LOADING_SKELETON_DELAY_MS)
      : null;

    try {
      const csvText = await fetchWithTimeoutAndRetry(
        CONFIG.GOOGLE_SHEET_CSV_URL,
        CONFIG.MAX_FETCH_RETRIES
      );
      if (skeletonTimer) clearTimeout(skeletonTimer);

      const liveTemplates = parseTemplatesFromCsv(csvText);
      if (liveTemplates.length === 0) {
        throw new Error("CSV tidak memiliki baris template aktif.");
      }

      const savedTimestamp = writeTemplatesToCache(liveTemplates);
      hydrateTemplates(liveTemplates, { preserveFilters: hasExistingData });

      const timeLabel = formatSyncTime(savedTimestamp);
      setSyncStatus(
        timeLabel ? "Tersinkronisasi pukul " + timeLabel : "Tersinkronisasi dengan Google Sheets",
        false
      );

      if (forceRefresh) {
        showToast("Daftar template berhasil diperbarui dari Google Sheets.");
      }
    } catch (_error) {
      if (skeletonTimer) clearTimeout(skeletonTimer);

      if (!hasExistingData) {
        hydrateTemplates(DEFAULT_TEMPLATES);
      }

      setSyncStatus("Gagal menyinkronkan Google Sheets (menggunakan cadangan)", true);
      showToast("Gagal memuat Google Sheets. Menampilkan daftar cadangan.");
    } finally {
      state.isSyncing = false;
      if (dom.syncRefreshBtn) {
        dom.syncRefreshBtn.disabled = false;
        dom.syncRefreshBtn.textContent = "Segarkan";
      }
    }
  }

  // ==========================================================================
  // 8. INITIALIZATION & EVENT LISTENERS
  // ==========================================================================
  function hydrateTemplates(rawList, options) {
    const opts = options || {};
    const preserveFilters = Boolean(opts.preserveFilters);

    const derivedCategories = ["Semua"];
    state.templates = rawList.map(function (item, idx) {
      if (derivedCategories.indexOf(item.category) < 0) {
        derivedCategories.push(item.category);
      }
      return Object.assign({}, item, { index: idx });
    });

    state.categories = derivedCategories;
    if (!preserveFilters || derivedCategories.indexOf(state.activeCategory) < 0) {
      state.activeCategory = "Semua";
      state.visibleLimit = CONFIG.PAGE_SIZE;
    }

    dom.totalTemplatesCount.textContent = state.templates.length;
    dom.totalCategoriesCount.textContent = derivedCategories.length - 1;

    renderCategoryChips();
    renderTemplates();
  }

  function bindEvents() {
    window.addEventListener("online", function () {
      updateConnectivityStatus();
      showToast("Koneksi internet kembali tersambung.");
      syncTemplatesFromSheet({ forceRefresh: false, hasExistingData: state.templates.length > 0 });
    });
    window.addEventListener("offline", updateConnectivityStatus);

    if (dom.syncRefreshBtn) {
      dom.syncRefreshBtn.addEventListener("click", function () {
        syncTemplatesFromSheet({ forceRefresh: true, hasExistingData: state.templates.length > 0 });
      });
    }

    dom.templateOutput.addEventListener("click", function (event) {
      const openBtn = event.target.closest(".template-open-btn");
      if (openBtn) {
        state.lastFocusedTrigger = openBtn;
        openDetailDrawer(Number(openBtn.getAttribute("data-index")));
        return;
      }

      const resetBtn = event.target.closest("#resetFilterBtn");
      if (resetBtn) {
        dom.searchInput.value = "";
        state.activeCategory = "Semua";
        state.visibleLimit = CONFIG.PAGE_SIZE;
        renderCategoryChips();
        renderTemplates();
        showToast("Filter dan pencarian telah direset.");
      }
    });

    dom.paginationBar.addEventListener("click", function (event) {
      const loadMoreBtn = event.target.closest("#loadMoreBtn");
      if (loadMoreBtn) {
        state.visibleLimit += CONFIG.PAGE_SIZE;
        renderTemplates();
      }
    });

    dom.categoryChips.addEventListener("click", function (event) {
      const chipBtn = event.target.closest("button");
      if (!chipBtn) return;
      state.activeCategory = chipBtn.getAttribute("data-category");
      state.visibleLimit = CONFIG.PAGE_SIZE;
      renderCategoryChips();
      renderTemplates();
    });

    dom.searchInput.addEventListener("input", function () {
      state.visibleLimit = CONFIG.PAGE_SIZE;
      renderTemplates();
    });

    dom.drawerCloseBtn.addEventListener("click", closeDetailDrawer);
    dom.drawerOverlay.addEventListener("click", closeDetailDrawer);

    dom.gridViewBtn.addEventListener("click", function () {
      state.viewMode = "grid";
      dom.gridViewBtn.setAttribute("aria-pressed", "true");
      dom.listViewBtn.setAttribute("aria-pressed", "false");
      renderTemplates();
    });

    dom.listViewBtn.addEventListener("click", function () {
      state.viewMode = "list";
      dom.gridViewBtn.setAttribute("aria-pressed", "false");
      dom.listViewBtn.setAttribute("aria-pressed", "true");
      renderTemplates();
    });

    dom.themeToggleBtn.addEventListener("click", function () {
      const root = document.documentElement;
      const currentTheme =
        root.getAttribute("data-theme") ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", nextTheme);
      this.textContent = nextTheme === "dark" ? "Mode terang" : "Mode gelap";
    });

    document.addEventListener("keydown", function (event) {
      const isDrawerOpen = dom.detailDrawer.classList.contains("is-open");

      if (event.key === "Escape" && isDrawerOpen) {
        closeDetailDrawer();
      } else if (event.key === "Tab" && isDrawerOpen) {
        const focusables = dom.detailDrawer.querySelectorAll("a[href], button:not([disabled])");
        const firstFocusable = focusables[0];
        const lastFocusable = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === firstFocusable) {
          event.preventDefault();
          lastFocusable.focus();
        } else if (!event.shiftKey && document.activeElement === lastFocusable) {
          event.preventDefault();
          firstFocusable.focus();
        }
      } else if (
        event.key === "/" &&
        !isDrawerOpen &&
        document.activeElement !== dom.searchInput
      ) {
        event.preventDefault();
        dom.searchInput.focus();
      }
    });
  }

  function bootstrapApplication() {
    updateConnectivityStatus();
    bindEvents();

    const cachedEntry = readTemplatesFromCache();
    if (cachedEntry) {
      // Tampilkan data cache secara instan (LCP optimal, 0ms)
      hydrateTemplates(cachedEntry.templates);
      const cachedTimeLabel = formatSyncTime(cachedEntry.timestamp);
      setSyncStatus(
        cachedTimeLabel ? "Data tersimpan pukul " + cachedTimeLabel : "Menggunakan cache lokal",
        false
      );

      // Jika usia cache >= 15 menit, lakukan sinkronisasi ulang di latar belakang
      if (cachedEntry.isExpired) {
        syncTemplatesFromSheet({ forceRefresh: false, hasExistingData: true });
      }
    } else {
      // Belum ada cache: tarik langsung dari Google Sheets (dengan skeleton > 300ms & fallback)
      syncTemplatesFromSheet({ forceRefresh: false, hasExistingData: false });
    }
  }

  bootstrapApplication();
})();
