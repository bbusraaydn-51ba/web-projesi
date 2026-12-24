/**
 * ============================================================================
 * AKADEMİPLAN - YÖNETİM PANELİ (ADMIN PANEL) JAVASCRIPT DOSYASI (admin.js)
 * ============================================================================
 * Dashboard istatistikleri, son eklenen kayıtlar, form doğrulama,
 * Ekleme (Create), Listeleme & Arama (Read), Güncelleme (Update),
 * Onaylı Silme (Delete) ve LocalStorage veri kalıcılığı işlemlerini yönetir.
 */

// --- 1. Sabit Tanımlar (Ana site ile birebir uyumlu) ---
const STORAGE_KEY = "akademiplan_tasks";
const THEME_KEY = "akademiplan_theme";

const TASK_TYPES = {
    odev: { label: "Ödev", icon: "📝" },
    proje: { label: "Dönem Projesi", icon: "🚀" },
    sinav: { label: "Sınav", icon: "📖" },
    rapor: { label: "Rapor / Lab", icon: "🔬" },
    sunum: { label: "Sunum", icon: "🎤" }
};

const PRIORITIES = {
    high: { label: "Yüksek", icon: "🔴", class: "priority-high" },
    medium: { label: "Normal", icon: "🟡", class: "priority-medium" },
    low: { label: "Düşük", icon: "🟢", class: "priority-low" }
};

// --- 2. Örnek Veri Üreteci (İlk açılışta LocalStorage boşsa kullanılır) ---
function formatDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function generateSampleTasks() {
    const now = new Date();
    const addDays = (days) => {
        const d = new Date(now);
        d.setDate(d.getDate() + days);
        return formatDateString(d);
    };

    return [
        {
            id: "task_sample_1",
            text: "E-Ticaret Web Arayüz Tasarımı ve CSS Düzenlemesi",
            course: "Web Tasarımı",
            type: "proje",
            dueDate: addDays(3),
            priority: "high",
            notes: "Responsive grid yapısı ve karanlık mod desteği eklenecek.",
            focusSessions: 0,
            completed: false,
            completedAt: null,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString()
        },
        {
            id: "task_sample_2",
            text: "Veritabanı Normalizasyon Raporu (3NF ve BCNF)",
            course: "Veritabanı Yönetimi",
            type: "odev",
            dueDate: addDays(-2),
            priority: "high",
            notes: "ER diyagramı PDF olarak sisteme yüklenecek.",
            focusSessions: 0,
            completed: false,
            completedAt: null,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString()
        },
        {
            id: "task_sample_3",
            text: "Türev ve Limit Uygulamaları Alıştırma Föyü",
            course: "Matematik 1",
            type: "odev",
            dueDate: addDays(0),
            priority: "medium",
            notes: "Föydeki son 10 soru çözülecek.",
            focusSessions: 0,
            completed: false,
            completedAt: null,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 36).toISOString()
        },
        {
            id: "task_sample_4",
            text: "Yazılım Mimarisi UML Kullanım Senaryoları Raporu",
            course: "Yazılım Mühendisliği",
            type: "rapor",
            dueDate: addDays(-4),
            priority: "medium",
            notes: "Use-case ve sequence diyagramları tamamlandı.",
            focusSessions: 1,
            completed: true,
            completedAt: new Date(new Date().setDate(now.getDate() - 4)).toISOString(),
            createdAt: new Date(new Date().setDate(now.getDate() - 6)).toISOString()
        },
        {
            id: "task_sample_5",
            text: "Fizik 1 - Vize Konuları Tekrarı ve Geçmiş Yıl Soruları",
            course: "Fizik 1",
            type: "sinav",
            dueDate: addDays(9),
            priority: "high",
            notes: "Dinamik ve iş-enerji üniteleri tekrar edilecek.",
            focusSessions: 0,
            completed: false,
            completedAt: null,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 48).toISOString()
        },
        {
            id: "task_sample_6",
            text: "Mühendislikte Yapay Zeka Etiği ve Hukuk Sunum Slaytları",
            course: "Mühendislik Etiği",
            type: "sunum",
            dueDate: addDays(15),
            priority: "low",
            notes: "10 dakikalık sunum için 12 slayt hazırlanacak.",
            focusSessions: 0,
            completed: false,
            completedAt: null,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 72).toISOString()
        }
    ];
}

// --- 3. Durum Yönetimi (State) ---
function loadTasksFromStorage() {
    let raw = null;
    try {
        raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (_) {
        raw = null;
    }

    if (!Array.isArray(raw) || raw.length === 0) {
        raw = generateSampleTasks();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
    }

    return raw.map((task, idx) => ({
        ...task,
        id: task.id || `AKD-${1000 + idx}`,
        text: task.text || "Adsız Görev",
        course: task.course || "Genel Ders",
        type: task.type || "odev",
        dueDate: task.dueDate || "",
        priority: task.priority || "medium",
        notes: task.notes || "",
        focusSessions: task.focusSessions || 0,
        completed: Boolean(task.completed),
        completedAt: task.completedAt || (task.completed ? task.createdAt || new Date().toISOString() : null),
        createdAt: task.createdAt || new Date().toISOString()
    }));
}

const adminState = {
    tasks: loadTasksFromStorage(),
    activeView: "all", // all, form, table, recent
    searchQuery: "",
    typeFilter: "all",
    statusFilter: "all",
    editingId: null,
    pendingDeleteId: null,
    theme: localStorage.getItem(THEME_KEY) || "light"
};

// --- 4. DOM Referansları ---
const dom = {
    sidebar: document.getElementById("adminSidebar"),
    sidebarBackdrop: document.getElementById("adminSidebarBackdrop"),
    mobileMenuBtn: document.getElementById("adminMobileMenuBtn"),
    navItems: document.querySelectorAll(".admin-nav-item"),
    sidebarTotalBadge: document.getElementById("sidebarTotalBadge"),

    viewTitle: document.getElementById("adminViewTitle"),
    dateText: document.getElementById("adminDateText"),
    quickNewBtn: document.getElementById("adminQuickNewBtn"),
    themeToggle: document.getElementById("adminThemeToggle"),

    // Bölümler
    statsSection: document.getElementById("adminDashboardStats"),
    recentSection: document.getElementById("adminRecentSection"),
    formSection: document.getElementById("adminFormSection"),
    tableSection: document.getElementById("adminTableSection"),

    // İstatistik Sayaçları
    statTotal: document.getElementById("adminStatTotal"),
    statOnTime: document.getElementById("adminStatOnTime"),
    statCompleted: document.getElementById("adminStatCompleted"),
    statPending: document.getElementById("adminStatPending"),
    statOverdue: document.getElementById("adminStatOverdue"),
    statCourses: document.getElementById("adminStatCourses"),

    // Son Eklenenler
    recentList: document.getElementById("adminRecentList"),
    recentSummary: document.getElementById("adminRecentSummary"),

    // Form Elemanları
    form: document.getElementById("adminTaskForm"),
    formHeading: document.getElementById("adminFormHeading"),
    formSubheading: document.getElementById("adminFormSubheading"),
    editBanner: document.getElementById("adminEditBanner"),
    editBannerText: document.getElementById("adminEditBannerText"),
    cancelEditTopBtn: document.getElementById("adminCancelEditTopBtn"),
    taskIdInput: document.getElementById("adminTaskId"),
    titleInput: document.getElementById("adminTitle"),
    courseInput: document.getElementById("adminCourse"),
    typeSelect: document.getElementById("adminType"),
    dueDateInput: document.getElementById("adminDueDate"),
    prioritySelect: document.getElementById("adminPriority"),
    statusSelect: document.getElementById("adminStatus"),
    notesInput: document.getElementById("adminNotes"),
    submitBtn: document.getElementById("adminSubmitBtn"),
    resetFormBtn: document.getElementById("adminResetFormBtn"),

    // Hata Alanları
    errTitle: document.getElementById("errTitle"),
    errCourse: document.getElementById("errCourse"),
    errType: document.getElementById("errType"),
    errDueDate: document.getElementById("errDueDate"),
    errPriority: document.getElementById("errPriority"),
    errStatus: document.getElementById("errStatus"),

    // Tablo ve Arama Elemanları
    tableBody: document.getElementById("adminTableBody"),
    tableCountBadge: document.getElementById("adminTableCountBadge"),
    searchInput: document.getElementById("adminSearchInput"),
    searchClearBtn: document.getElementById("adminSearchClearBtn"),
    filterType: document.getElementById("adminFilterType"),
    filterStatus: document.getElementById("adminFilterStatus"),
    loadSamplesBtn: document.getElementById("adminLoadSamplesBtn"),

    // Silme Onay Modalı
    deleteModal: document.getElementById("deleteConfirmModal"),
    deleteModalCloseBtn: document.getElementById("deleteModalCloseBtn"),
    deleteCancelBtn: document.getElementById("deleteCancelBtn"),
    deleteConfirmBtn: document.getElementById("deleteConfirmBtn"),
    deleteTargetPreview: document.getElementById("deleteTargetPreview"),

    // Toast
    toast: document.getElementById("toast")
};

// --- 5. Yardımcı Fonksiyonlar ---
function saveTasksToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(adminState.tasks));
}

function generateUniqueTaskId() {
    let num = adminState.tasks.length + 1001;
    let candidate = `AKD-${num}`;
    while (adminState.tasks.some(t => t.id === candidate)) {
        num += 1;
        candidate = `AKD-${num}`;
    }
    return candidate;
}

let toastTimer;
function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        dom.toast.classList.remove("show");
    }, 2600);
}

function applyTheme(theme) {
    adminState.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
}

function toggleTheme() {
    const next = adminState.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    showToast(next === "dark" ? "Karanlık Mod açıldı 🌙" : "Aydınlık Mod açıldı ☀️");
}

function updateHeaderDate() {
    if (!dom.dateText) return;
    const now = new Date();
    const formatted = now.toLocaleDateString("tr-TR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
    dom.dateText.textContent = `Akademik veri yönetimi • ${formatted}`;
}

function getDaysDifference(dueDateStr) {
    if (!dueDateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [year, month, day] = dueDateStr.split("-").map(Number);
    const due = new Date(year, month - 1, day);
    due.setHours(0, 0, 0, 0);
    return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

function isDeliveredOnTime(task) {
    if (!task.completed) return false;
    if (!task.dueDate) return true;
    const [year, month, day] = task.dueDate.split("-").map(Number);
    const dueEnd = new Date(year, month - 1, day, 23, 59, 59);
    const compDate = task.completedAt ? new Date(task.completedAt) : new Date(task.createdAt || Date.now());
    return compDate <= dueEnd;
}

function isTaskOverdue(task) {
    if (task.completed || !task.dueDate) return false;
    const diff = getDaysDifference(task.dueDate);
    return diff !== null && diff < 0;
}

function formatReadableDate(dueDateStr) {
    if (!dueDateStr) return "Belirtilmedi";
    const [year, month, day] = dueDateStr.split("-").map(Number);
    const d = new Date(year, month - 1, day);
    return d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
}

// --- 6. Navigasyon Görünümü (Sol Dikey Menü) ---
function switchAdminView(viewName, scrollTarget = null) {
    adminState.activeView = viewName;

    dom.navItems.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    const titleMap = {
        all: "Yönetim Paneli (Dashboard)",
        form: adminState.editingId ? "Kayıt Güncelleme" : "Yeni Kayıt Ekleme",
        table: "Tüm Kayıtlar (Veri Tablosu)",
        recent: "Son Eklenen Kayıtlar"
    };
    if (dom.viewTitle) {
        dom.viewTitle.textContent = titleMap[viewName] || titleMap.all;
    }

    // Dashboard ("all") görünümünde tüm yönetim bölümleri görünür; özel sekmelerde ilgili bölüm öne çıkarılır
    if (viewName === "all") {
        dom.statsSection.hidden = false;
        dom.recentSection.hidden = false;
        dom.formSection.hidden = false;
        dom.tableSection.hidden = false;
    } else if (viewName === "form") {
        dom.statsSection.hidden = true;
        dom.recentSection.hidden = true;
        dom.formSection.hidden = false;
        dom.tableSection.hidden = false;
    } else if (viewName === "table") {
        dom.statsSection.hidden = true;
        dom.recentSection.hidden = true;
        dom.formSection.hidden = !adminState.editingId;
        dom.tableSection.hidden = false;
    } else if (viewName === "recent") {
        dom.statsSection.hidden = false;
        dom.recentSection.hidden = false;
        dom.formSection.hidden = true;
        dom.tableSection.hidden = true;
    }

    closeMobileSidebar();

    if (scrollTarget) {
        scrollTarget.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

function openMobileSidebar() {
    dom.sidebar.classList.add("open");
    dom.sidebarBackdrop.classList.add("active");
}

function closeMobileSidebar() {
    dom.sidebar.classList.remove("open");
    dom.sidebarBackdrop.classList.remove("active");
}

// --- 7. Dashboard İstatistikleri ve Son Kayıtlar ---
function renderDashboardStats() {
    const tasks = adminState.tasks;
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const onTime = tasks.filter(t => isDeliveredOnTime(t)).length;
    const overdue = tasks.filter(t => isTaskOverdue(t)).length;
    const uniqueCourses = new Set(tasks.map(t => (t.course || "Genel Ders").trim()).filter(Boolean)).size;

    if (dom.statTotal) dom.statTotal.textContent = total;
    if (dom.statOnTime) dom.statOnTime.textContent = onTime;
    if (dom.statCompleted) dom.statCompleted.textContent = completed;
    if (dom.statPending) dom.statPending.textContent = pending;
    if (dom.statOverdue) dom.statOverdue.textContent = overdue;
    if (dom.statCourses) dom.statCourses.textContent = uniqueCourses;
    if (dom.sidebarTotalBadge) dom.sidebarTotalBadge.textContent = total;
}

function renderRecentRecords() {
    if (!dom.recentList) return;
    dom.recentList.innerHTML = "";

    const sortedByNewest = [...adminState.tasks].sort((a, b) => {
        const ta = new Date(a.createdAt || 0).getTime();
        const tb = new Date(b.createdAt || 0).getTime();
        return tb - ta;
    });

    const recentFive = sortedByNewest.slice(0, 5);
    if (dom.recentSummary) {
        dom.recentSummary.textContent = `Son ${recentFive.length} / ${adminState.tasks.length} kayıt`;
    }

    if (recentFive.length === 0) {
        const empty = document.createElement("div");
        empty.className = "admin-empty-table";
        empty.textContent = "Henüz kayıtlı akademik görev bulunmuyor.";
        dom.recentList.appendChild(empty);
        return;
    }

    recentFive.forEach(task => {
        const item = document.createElement("div");
        item.className = "admin-recent-item";

        const info = document.createElement("div");
        info.className = "admin-recent-info";

        const topRow = document.createElement("div");
        topRow.className = "admin-recent-top";

        const idPill = document.createElement("span");
        idPill.className = "admin-id-pill";
        idPill.textContent = task.id;

        const titleEl = document.createElement("span");
        titleEl.className = "admin-recent-title";
        titleEl.textContent = task.text;

        topRow.appendChild(idPill);
        topRow.appendChild(titleEl);

        const meta = document.createElement("div");
        meta.className = "admin-recent-meta";

        const typeInfo = TASK_TYPES[task.type] || TASK_TYPES.odev;
        const statusText = task.completed
            ? "✅ Teslim Edildi"
            : isTaskOverdue(task)
                ? "⚠️ Gecikti"
                : "⏳ Devam Ediyor";

        const metaSpan = document.createElement("span");
        metaSpan.textContent = `📚 ${task.course} • ${typeInfo.icon} ${typeInfo.label} • 📅 ${formatReadableDate(task.dueDate)} • ${statusText}`;
        meta.appendChild(metaSpan);

        info.appendChild(topRow);
        info.appendChild(meta);

        const actions = document.createElement("div");
        actions.className = "admin-row-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "table-btn-edit";
        editBtn.textContent = "✏️ Düzenle";
        editBtn.addEventListener("click", () => startEditTask(task.id));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "table-btn-delete";
        delBtn.textContent = "🗑️ Sil";
        delBtn.addEventListener("click", () => openDeleteModal(task.id));

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);

        item.appendChild(info);
        item.appendChild(actions);
        dom.recentList.appendChild(item);
    });
}

// --- 8. Form Doğrulama, Ekleme (Create) ve Güncelleme (Update) ---
function clearFormErrors() {
    const pairs = [
        [dom.titleInput, dom.errTitle],
        [dom.courseInput, dom.errCourse],
        [dom.typeSelect, dom.errType],
        [dom.dueDateInput, dom.errDueDate],
        [dom.prioritySelect, dom.errPriority],
        [dom.statusSelect, dom.errStatus]
    ];
    pairs.forEach(([input, err]) => {
        if (input) input.classList.remove("input-invalid");
        if (err) err.textContent = "";
    });
}

function setFieldError(inputEl, errEl, message) {
    if (inputEl) inputEl.classList.add("input-invalid");
    if (errEl) errEl.textContent = message;
}

function validateAdminForm() {
    clearFormErrors();
    let isValid = true;
    let firstInvalid = null;

    const title = dom.titleInput.value.trim();
    const course = dom.courseInput.value.trim();
    const type = dom.typeSelect.value;
    const dueDate = dom.dueDateInput.value;
    const priority = dom.prioritySelect.value;
    const status = dom.statusSelect.value;

    if (!title) {
        setFieldError(dom.titleInput, dom.errTitle, "Görev başlığı zorunludur.");
        isValid = false;
        firstInvalid = firstInvalid || dom.titleInput;
    } else if (title.length < 3) {
        setFieldError(dom.titleInput, dom.errTitle, "Görev başlığı en az 3 karakter olmalıdır.");
        isValid = false;
        firstInvalid = firstInvalid || dom.titleInput;
    }

    if (!course) {
        setFieldError(dom.courseInput, dom.errCourse, "Ders adı zorunludur.");
        isValid = false;
        firstInvalid = firstInvalid || dom.courseInput;
    }

    if (!type) {
        setFieldError(dom.typeSelect, dom.errType, "Görev türü seçilmelidir.");
        isValid = false;
        firstInvalid = firstInvalid || dom.typeSelect;
    }

    if (!dueDate) {
        setFieldError(dom.dueDateInput, dom.errDueDate, "Son teslim tarihi zorunludur.");
        isValid = false;
        firstInvalid = firstInvalid || dom.dueDateInput;
    }

    if (!priority) {
        setFieldError(dom.prioritySelect, dom.errPriority, "Öncelik seviyesi seçilmelidir.");
        isValid = false;
        firstInvalid = firstInvalid || dom.prioritySelect;
    }

    if (!status) {
        setFieldError(dom.statusSelect, dom.errStatus, "Durum seçilmelidir.");
        isValid = false;
        firstInvalid = firstInvalid || dom.statusSelect;
    }

    if (!isValid && firstInvalid) {
        firstInvalid.focus();
        showToast("⚠️ Lütfen zorunlu alanları eksiksiz doldurun.");
    }

    return isValid;
}

function resetFormToCreateMode() {
    adminState.editingId = null;
    dom.taskIdInput.value = "";
    dom.form.reset();
    dom.typeSelect.value = "odev";
    dom.prioritySelect.value = "medium";
    dom.statusSelect.value = "active";
    clearFormErrors();

    dom.editBanner.hidden = true;
    dom.formHeading.textContent = "➕ Yeni Akademik Kayıt Ekle";
    dom.submitBtn.innerHTML = `<span>💾</span><span>Kaydı Ekle</span>`;

    if (adminState.activeView === "form" && dom.viewTitle) {
        dom.viewTitle.textContent = "Yeni Kayıt Ekleme";
    }
    if (adminState.activeView === "table") {
        dom.formSection.hidden = true;
    }
}

function startEditTask(taskId) {
    const task = adminState.tasks.find(t => t.id === taskId);
    if (!task) return;

    clearFormErrors();
    adminState.editingId = task.id;
    dom.taskIdInput.value = task.id;
    dom.titleInput.value = task.text;
    dom.courseInput.value = task.course || "";
    dom.typeSelect.value = task.type || "odev";
    dom.dueDateInput.value = task.dueDate || "";
    dom.prioritySelect.value = task.priority || "medium";
    dom.statusSelect.value = task.completed ? "completed" : "active";
    dom.notesInput.value = task.notes || "";

    dom.editBanner.hidden = false;
    dom.editBannerText.textContent = `✏️ Düzenlenen Kayıt — ID: ${task.id} (${task.text})`;
    dom.formHeading.textContent = "✏️ Kaydı Güncelle";
    dom.submitBtn.innerHTML = `<span>💾</span><span>Değişiklikleri Güncelle</span>`;

    // Form gizliyse görünür yap ve forma kaydır
    dom.formSection.hidden = false;
    if (adminState.activeView === "recent") {
        switchAdminView("form", dom.formSection);
    } else {
        dom.formSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    dom.titleInput.focus();
}

function handleFormSubmit(e) {
    e.preventDefault();
    if (!validateAdminForm()) return;

    const payload = {
        text: dom.titleInput.value.trim(),
        course: dom.courseInput.value.trim(),
        type: dom.typeSelect.value,
        dueDate: dom.dueDateInput.value,
        priority: dom.prioritySelect.value,
        completed: dom.statusSelect.value === "completed",
        notes: dom.notesInput.value.trim()
    };

    if (adminState.editingId) {
        // Güncelleme (Update)
        const targetId = adminState.editingId;
        adminState.tasks = adminState.tasks.map(task => {
            if (task.id !== targetId) return task;
            let nextCompletedAt = task.completedAt;
            if (payload.completed && !task.completed) {
                nextCompletedAt = new Date().toISOString();
            } else if (!payload.completed) {
                nextCompletedAt = null;
            }
            return {
                ...task,
                ...payload,
                completedAt: nextCompletedAt
            };
        });

        saveTasksToStorage();
        resetFormToCreateMode();
        renderAllAdmin();
        showToast(`✅ ${targetId} kaydı başarıyla güncellendi!`);
    } else {
        // Yeni Kayıt (Create)
        const newId = generateUniqueTaskId();
        const nowIso = new Date().toISOString();
        const newTask = {
            id: newId,
            ...payload,
            focusSessions: 0,
            completedAt: payload.completed ? nowIso : null,
            createdAt: nowIso
        };

        adminState.tasks.unshift(newTask);
        saveTasksToStorage();
        resetFormToCreateMode();
        renderAllAdmin();
        showToast(`➕ ${newId} kodlu yeni kayıt eklendi!`);
    }
}

// --- 9. Tablo Listeleme ve Arama (Read) ---
function getFilteredAdminTasks() {
    const query = adminState.searchQuery.trim().toLocaleLowerCase("tr-TR");

    return adminState.tasks.filter(task => {
        if (adminState.typeFilter !== "all" && task.type !== adminState.typeFilter) {
            return false;
        }

        if (adminState.statusFilter === "active" && (task.completed || isTaskOverdue(task))) {
            return false;
        }
        if (adminState.statusFilter === "overdue" && !isTaskOverdue(task)) {
            return false;
        }
        if (adminState.statusFilter === "completed" && !task.completed) {
            return false;
        }

        if (query) {
            const typeLabel = (TASK_TYPES[task.type] && TASK_TYPES[task.type].label) || "";
            const haystack = [task.id, task.text, task.course, typeLabel, task.notes]
                .join(" ")
                .toLocaleLowerCase("tr-TR");
            if (!haystack.includes(query)) return false;
        }

        return true;
    });
}

function renderAdminTable() {
    if (!dom.tableBody) return;

    const filtered = getFilteredAdminTasks();
    dom.tableBody.innerHTML = "";

    if (dom.searchClearBtn) {
        dom.searchClearBtn.classList.toggle("visible", adminState.searchQuery.length > 0);
    }

    if (dom.tableCountBadge) {
        dom.tableCountBadge.textContent =
            filtered.length === adminState.tasks.length
                ? `Toplam ${adminState.tasks.length} kayıt`
                : `Gösterilen: ${filtered.length} / ${adminState.tasks.length} kayıt`;
    }

    if (filtered.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 8;
        td.className = "admin-empty-table";
        td.textContent = adminState.tasks.length === 0
            ? "Veritabanında henüz hiç kayıt yok. Yukarıdaki formdan yeni kayıt ekleyebilirsiniz."
            : "Arama veya filtre kriterlerinize uygun kayıt bulunamadı.";
        tr.appendChild(td);
        dom.tableBody.appendChild(tr);
        return;
    }

    filtered.forEach(task => {
        const tr = document.createElement("tr");

        // 1. Benzersiz ID
        const tdId = document.createElement("td");
        const idSpan = document.createElement("span");
        idSpan.className = "admin-id-pill";
        idSpan.textContent = task.id;
        tdId.appendChild(idSpan);

        // 2. Görev Başlığı ve Açıklama
        const tdTitle = document.createElement("td");
        const titleDiv = document.createElement("div");
        titleDiv.className = "admin-table-title";
        titleDiv.textContent = task.text;
        tdTitle.appendChild(titleDiv);
        if (task.notes) {
            const notesDiv = document.createElement("div");
            notesDiv.className = "admin-table-notes";
            notesDiv.textContent = task.notes;
            tdTitle.appendChild(notesDiv);
        }

        // 3. Ders Adı
        const tdCourse = document.createElement("td");
        const courseBadge = document.createElement("span");
        courseBadge.className = "badge-course";
        courseBadge.textContent = `📚 ${task.course}`;
        tdCourse.appendChild(courseBadge);

        // 4. Tür
        const tdType = document.createElement("td");
        const typeInfo = TASK_TYPES[task.type] || TASK_TYPES.odev;
        const typeBadge = document.createElement("span");
        typeBadge.className = "badge-type";
        typeBadge.textContent = `${typeInfo.icon} ${typeInfo.label}`;
        tdType.appendChild(typeBadge);

        // 5. Son Teslim Tarihi
        const tdDate = document.createElement("td");
        tdDate.textContent = formatReadableDate(task.dueDate);

        // 6. Öncelik
        const tdPriority = document.createElement("td");
        const priInfo = PRIORITIES[task.priority] || PRIORITIES.medium;
        const priBadge = document.createElement("span");
        priBadge.className = `priority-badge ${priInfo.class}`;
        priBadge.textContent = `${priInfo.icon} ${priInfo.label}`;
        tdPriority.appendChild(priBadge);

        // 7. Durum
        const tdStatus = document.createElement("td");
        const statusBadge = document.createElement("span");
        if (task.completed) {
            statusBadge.className = isDeliveredOnTime(task) ? "badge-deadline deadline-ontime" : "badge-deadline deadline-completed";
            statusBadge.textContent = isDeliveredOnTime(task) ? "🏆 Zamanında Bitti" : "✅ Tamamlandı";
        } else if (isTaskOverdue(task)) {
            statusBadge.className = "badge-deadline deadline-overdue";
            statusBadge.textContent = "⚠️ Gecikti";
        } else {
            statusBadge.className = "badge-deadline deadline-normal";
            statusBadge.textContent = "⏳ Devam Ediyor";
        }
        tdStatus.appendChild(statusBadge);

        // 8. İşlemler (Düzenle & Sil)
        const tdActions = document.createElement("td");
        const actionWrap = document.createElement("div");
        actionWrap.className = "admin-row-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "table-btn-edit";
        editBtn.textContent = "✏️ Düzenle";
        editBtn.addEventListener("click", () => startEditTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "table-btn-delete";
        deleteBtn.textContent = "🗑️ Sil";
        deleteBtn.addEventListener("click", () => openDeleteModal(task.id));

        actionWrap.appendChild(editBtn);
        actionWrap.appendChild(deleteBtn);
        tdActions.appendChild(actionWrap);

        tr.appendChild(tdId);
        tr.appendChild(tdTitle);
        tr.appendChild(tdCourse);
        tr.appendChild(tdType);
        tr.appendChild(tdDate);
        tr.appendChild(tdPriority);
        tr.appendChild(tdStatus);
        tr.appendChild(tdActions);

        dom.tableBody.appendChild(tr);
    });
}

// --- 10. Onaylı Silme (Delete with Confirmation) ---
function openDeleteModal(taskId) {
    const task = adminState.tasks.find(t => t.id === taskId);
    if (!task) return;

    adminState.pendingDeleteId = task.id;
    dom.deleteTargetPreview.innerHTML = "";
    const strongId = document.createElement("strong");
    strongId.textContent = `ID: ${task.id}`;
    const br = document.createElement("br");
    const detailText = document.createTextNode(`${task.text} (${task.course})`);
    dom.deleteTargetPreview.appendChild(strongId);
    dom.deleteTargetPreview.appendChild(br);
    dom.deleteTargetPreview.appendChild(detailText);

    dom.deleteModal.classList.add("active");
}

function closeDeleteModal() {
    adminState.pendingDeleteId = null;
    dom.deleteModal.classList.remove("active");
}

function confirmDeleteTask() {
    if (!adminState.pendingDeleteId) return;
    const deletedId = adminState.pendingDeleteId;

    adminState.tasks = adminState.tasks.filter(t => t.id !== deletedId);
    saveTasksToStorage();

    if (adminState.editingId === deletedId) {
        resetFormToCreateMode();
    }

    closeDeleteModal();
    renderAllAdmin();
    showToast(`🗑️ ${deletedId} kaydı kalıcı olarak silindi.`);
}

// --- 11. Tüm Paneli Yeniden Çizme ---
function renderAllAdmin() {
    renderDashboardStats();
    renderRecentRecords();
    renderAdminTable();
}

// --- 12. Olay Dinleyicileri ---
function initAdminEvents() {
    // Sol Dikey Menü Öğeleri
    dom.navItems.forEach(item => {
        item.addEventListener("click", () => {
            const view = item.dataset.view;
            if (view === "form") {
                switchAdminView("form", dom.formSection);
                dom.titleInput.focus();
            } else if (view === "table") {
                switchAdminView("table", dom.tableSection);
            } else if (view === "recent") {
                switchAdminView("recent", dom.recentSection);
            } else {
                switchAdminView("all", dom.statsSection);
            }
        });
    });

    // Hızlı "Yeni Kayıt Ekle" Butonu
    if (dom.quickNewBtn) {
        dom.quickNewBtn.addEventListener("click", () => {
            resetFormToCreateMode();
            switchAdminView("form", dom.formSection);
            dom.titleInput.focus();
        });
    }

    // Mobil Menü Aç / Kapat
    if (dom.mobileMenuBtn) {
        dom.mobileMenuBtn.addEventListener("click", openMobileSidebar);
    }
    if (dom.sidebarBackdrop) {
        dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);
    }

    // Tema Değiştirici
    if (dom.themeToggle) {
        dom.themeToggle.addEventListener("click", toggleTheme);
    }

    // Form Gönderme ve Temizleme
    dom.form.addEventListener("submit", handleFormSubmit);
    dom.resetFormBtn.addEventListener("click", () => {
        resetFormToCreateMode();
        showToast("Form temizlendi.");
    });
    if (dom.cancelEditTopBtn) {
        dom.cancelEditTopBtn.addEventListener("click", () => {
            resetFormToCreateMode();
            showToast("Düzenleme iptal edildi.");
        });
    }

    // Kullanıcı yazdıkça ilgili hata uyarısını temizle
    [
        [dom.titleInput, dom.errTitle],
        [dom.courseInput, dom.errCourse],
        [dom.typeSelect, dom.errType],
        [dom.dueDateInput, dom.errDueDate],
        [dom.prioritySelect, dom.errPriority],
        [dom.statusSelect, dom.errStatus]
    ].forEach(([el, errEl]) => {
        if (!el) return;
        const evt = el.tagName === "SELECT" || el.type === "date" ? "change" : "input";
        el.addEventListener(evt, () => {
            el.classList.remove("input-invalid");
            if (errEl) errEl.textContent = "";
        });
    });

    // Tablo Arama ve Filtreleme
    dom.searchInput.addEventListener("input", (e) => {
        adminState.searchQuery = e.target.value;
        renderAdminTable();
    });

    dom.searchClearBtn.addEventListener("click", () => {
        adminState.searchQuery = "";
        dom.searchInput.value = "";
        dom.searchInput.focus();
        renderAdminTable();
    });

    dom.filterType.addEventListener("change", (e) => {
        adminState.typeFilter = e.target.value;
        renderAdminTable();
    });

    dom.filterStatus.addEventListener("change", (e) => {
        adminState.statusFilter = e.target.value;
        renderAdminTable();
    });

    dom.loadSamplesBtn.addEventListener("click", () => {
        adminState.tasks = generateSampleTasks();
        saveTasksToStorage();
        resetFormToCreateMode();
        renderAllAdmin();
        showToast("📋 Örnek akademik veriler yeniden yüklendi.");
    });

    // Silme Onay Modalı Olayları
    dom.deleteModalCloseBtn.addEventListener("click", closeDeleteModal);
    dom.deleteCancelBtn.addEventListener("click", closeDeleteModal);
    dom.deleteConfirmBtn.addEventListener("click", confirmDeleteTask);
    dom.deleteModal.addEventListener("click", (e) => {
        if (e.target === dom.deleteModal) closeDeleteModal();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && dom.deleteModal.classList.contains("active")) {
            closeDeleteModal();
        }
    });

    // Ana sitede başka bir sekmede değişiklik olursa anlık senkronize et
    window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY) {
            adminState.tasks = loadTasksFromStorage();
            renderAllAdmin();
        } else if (e.key === THEME_KEY) {
            applyTheme(localStorage.getItem(THEME_KEY) || "light");
        }
    });
}

// --- 13. Başlangıç ---
document.addEventListener("DOMContentLoaded", () => {
    applyTheme(adminState.theme);
    updateHeaderDate();
    initAdminEvents();
    renderAllAdmin();
});
