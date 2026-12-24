/**
 * ============================================================================
 * AKADEMİPLAN - ÖĞRENCİ AKADEMİK GÖREV & ÖDEV TAKİP SİSTEMİ
 * JavaScript Mantık ve Fonksiyon Dosyası (script.js)
 * ============================================================================
 * Bu dosya uygulamanın beynidir. Görev ekleme, silme, düzenleme, son teslim tarihi
 * hesaplama, gecikme ve yaklaşan ödev uyarıları, zamanında teslim istatistikleri,
 * konfeti animasyonları ve LocalStorage (kalıcı hafıza) yönetimini gerçekleştirir.
 */

// ============================================================================
// 1. SABİT TANIMLAR (CONSTANTS)
// ============================================================================
// Akademik görev türlerinin etiketleri ve ikonları
const TASK_TYPES = {
    odev: { label: "Ödev", icon: "📝" },
    proje: { label: "Dönem Projesi", icon: "🚀" },
    sinav: { label: "Sınav", icon: "📖" },
    rapor: { label: "Rapor / Lab", icon: "🔬" },
    sunum: { label: "Sunum", icon: "🎤" }
};

// Görevlerin aciliyet ve önem seviyeleri
const PRIORITIES = {
    high: { label: "Yüksek", icon: "🔴", class: "priority-high" },
    medium: { label: "Normal", icon: "🟡", class: "priority-medium" },
    low: { label: "Düşük", icon: "🟢", class: "priority-low" }
};

// ============================================================================
// 2. DİNAMİK ÖRNEK VERİ ÜRETİCİ (SAMPLE DATA GENERATOR)
// ============================================================================
// Tarih nesnesini "YYYY-AA-GG" formatında metne çevirir (Input type="date" uyumlu)
function formatDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// Uygulama ilk açıldığında boş kalmaması için bugünün tarihine göre göreceli örnek veriler üretir
function generateSampleTasks() {
    const now = new Date();
    // Verilen gün sayısı kadar ileri veya geri tarih üreten yardımcı fonksiyon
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
            dueDate: addDays(3),       // 3 gün kaldı (Yaklaşan teslimat uyarısını tetikler)
            priority: "high",
            completed: false,
            createdAt: new Date().toISOString()
        },
        {
            id: "task_sample_2",
            text: "Veritabanı Normalizasyon Raporu (3NF ve BCNF)",
            course: "Veritabanı Yönetimi",
            type: "odev",
            dueDate: addDays(-2),      // 2 gün önce (Süresi geçmiş kırmızı gecikme uyarısını tetikler)
            priority: "high",
            completed: false,
            createdAt: new Date().toISOString()
        },
        {
            id: "task_sample_3",
            text: "Türev ve Limit Uygulamaları Alıştırma Föyü",
            course: "Matematik 1",
            type: "odev",
            dueDate: addDays(0),       // Bugün son gün! (Kritik acil teslimat uyarısını tetikler)
            priority: "medium",
            completed: false,
            createdAt: new Date().toISOString()
        },
        {
            id: "task_sample_4",
            text: "Yazılım Mimarisi UML Kullanım Senaryoları Raporu",
            course: "Yazılım Mühendisliği",
            type: "rapor",
            dueDate: addDays(-4),
            priority: "medium",
            completed: true,           // Başarıyla ve zamanında teslim edilmiş (İlerleme çubuğunu doldurur)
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
            completed: false,
            createdAt: new Date().toISOString()
        },
        {
            id: "task_sample_6",
            text: "Mühendislikte Yapay Zeka Etiği ve Hukuk Sunum Slaytları",
            course: "Mühendislik Etiği",
            type: "sunum",
            dueDate: addDays(15),
            priority: "low",
            completed: false,
            createdAt: new Date().toISOString()
        }
    ];
}

// ============================================================================
// 3. UYGULAMA DURUMU (APPLICATION STATE)
// ============================================================================
// Tarayıcının yerel hafızasından (LocalStorage) kayıtlı görevleri çeker
let storedTasks = JSON.parse(localStorage.getItem("akademiplan_tasks"));

// Eğer hafızada hiç görev yoksa yukarıdaki zengin örnek verileri otomatik yükler
if (!storedTasks || storedTasks.length === 0) {
    storedTasks = generateSampleTasks();
    localStorage.setItem("akademiplan_tasks", JSON.stringify(storedTasks));
}

// Uygulamanın anlık çalışan dinamik durum nesnesi
let state = {
    tasks: storedTasks.map(task => ({
        ...task,
        course: task.course || "Genel Ders",
        type: task.type || "odev",
        dueDate: task.dueDate || "",
        priority: task.priority || "medium",
        notes: task.notes || "",
        focusSessions: task.focusSessions || 0,
        completedAt: task.completedAt || (task.completed ? task.createdAt || new Date().toISOString() : null)
    })),
    statusFilter: "all",           // Aktif durum filtresi (all, active, urgent, overdue, completed)
    typeFilter: "all",             // Aktif tür filtresi (all, odev, proje, sinav vb.)
    courseFilter: "all",           // Aktif ders filtresi (all veya ders adı)
    priorityFilter: "all",         // Aktif öncelik filtresi (all, high, medium, low)
    searchQuery: "",               // Arama kutusuna yazılan metin
    sortBy: "default",             // Sıralama ölçütü (default, dueDateAsc, dueDateDesc, priorityDesc, priorityAsc, courseAsc, titleAsc)
    theme: localStorage.getItem("akademiplan_theme") || "light" // Aktif tema
};

// ============================================================================
// 4. DOM ELEMANLARI (ELEMENT REFERENCES)
// ============================================================================
// HTML elemanlarına JavaScript içinden tek noktadan hızlı erişim sağlar
const elements = {
    form: document.getElementById("gorevForm"),
    input: document.getElementById("gorevInput"),
    courseInput: document.getElementById("dersInput"),
    typeSelect: document.getElementById("turSelect"),
    dateInput: document.getElementById("tarihInput"),
    prioritySelect: document.getElementById("oncelikSelect"),
    list: document.getElementById("gorevListesi"),
    emptyState: document.getElementById("emptyState"),
    filterTabs: document.querySelectorAll(".filter-tab"),
    typePills: document.querySelectorAll(".cat-pill"),
    counter: document.getElementById("gorevSayisi"),
    clearBtn: document.getElementById("temizleBtn"),
    loadSamplesBtn: document.getElementById("ornekYukleBtn"),
    dateDisplay: document.getElementById("currentDate"),
    toast: document.getElementById("toast"),
    progressBar: document.getElementById("progressBar"),
    progressText: document.getElementById("progressText"),
    alertsContainer: document.getElementById("alertsContainer"),
    themeToggle: document.getElementById("themeToggle"),

    // Canlı İstatistik Sayaç Elemanları
    onTimeCount: document.getElementById("onTimeCount"),
    completedCount: document.getElementById("completedCount"),
    pendingCount: document.getElementById("pendingCount"),
    overdueCount: document.getElementById("overdueCount"),

    // Düzenleme Modalı Elemanları
    editModal: document.getElementById("editModal"),
    editForm: document.getElementById("editForm"),
    editTaskId: document.getElementById("editTaskId"),
    editGorevInput: document.getElementById("editGorevInput"),
    editDersInput: document.getElementById("editDersInput"),
    editTurSelect: document.getElementById("editTurSelect"),
    editTarihInput: document.getElementById("editTarihInput"),
    editOncelikSelect: document.getElementById("editOncelikSelect"),
    editNotInput: document.getElementById("editNotInput"),
    modalCloseBtn: document.getElementById("modalKapatBtn"),
    modalCancelBtn: document.getElementById("modalIptalBtn"),

    // Konfeti Çizim Alanı
    confettiCanvas: document.getElementById("confettiCanvas"),

    // Arama, Sıralama ve Gelişmiş Filtre Elemanları
    searchInput: document.getElementById("aramaInput"),
    searchClearBtn: document.getElementById("aramaTemizleBtn"),
    courseFilter: document.getElementById("dersFilter"),
    priorityFilter: document.getElementById("oncelikFilter"),
    sortSelect: document.getElementById("siralaSelect"),
    resetFiltersBtn: document.getElementById("filtreSifirlaBtn"),
    filterStatusInfo: document.getElementById("filtreDurumBilgisi"),

    // Odaklanma (Pomodoro) Zamanlayıcı Elemanları
    focusWidget: document.getElementById("focusWidget"),
    focusPulseDot: document.getElementById("focusPulseDot"),
    focusCloseBtn: document.getElementById("focusCloseBtn"),
    focusTaskCourse: document.getElementById("focusTaskCourse"),
    focusTaskTitle: document.getElementById("focusTaskTitle"),
    focusPresetBtns: document.querySelectorAll(".focus-preset-btn"),
    focusTimerText: document.getElementById("focusTimerText"),
    focusProgressBar: document.getElementById("focusProgressBar"),
    focusToggleBtn: document.getElementById("focusToggleBtn"),
    focusResetBtn: document.getElementById("focusResetBtn"),
    focusCompleteTaskBtn: document.getElementById("focusCompleteTaskBtn")
};

// ============================================================================
// 5. KONFETİ ANİMASYON MOTORU (CONFETTI ENGINE)
// ============================================================================
// Görev tamamlandığında ekranda renkli konfetiler patlatan saf JS Canvas motoru
class ConfettiEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas ? canvas.getContext("2d") : null;
        this.particles = [];
        this.animationFrame = null;
        this.colors = ["#4f46e5", "#10b981", "#f59e0b", "#ec4899", "#3b82f6", "#8b5cf6", "#ef4444", "#fbbf24"];
        this.resize();
        window.addEventListener("resize", () => this.resize());
    }

    // Ekran boyutu değiştiğinde canvas alanını yeniden boyutlandırır
    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    // Yeni konfeti parçacıkları oluşturup fırlatır
    burst(isMega = false) {
        if (!this.canvas || !this.ctx) return;
        this.resize();

        const count = isMega ? 150 : 70; // Tüm ödevler bittiğinde 150 devasa konfeti patlatır
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: isMega ? Math.random() * this.canvas.width : this.canvas.width * (0.3 + Math.random() * 0.4),
                y: this.canvas.height * 0.4 + (Math.random() * 50),
                w: Math.random() * 10 + 6,
                h: Math.random() * 6 + 4,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                vx: (Math.random() - 0.5) * 16,
                vy: -(Math.random() * 12 + 6),
                gravity: 0.35,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                opacity: 1
            });
        }

        if (!this.animationFrame) {
            this.animate();
        }
    }

    // Fizik hesaplamalarıyla konfetileri aşağı doğru süzdürür
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.vy += p.gravity;
            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.rotationSpeed;
            p.opacity -= 0.009;

            if (p.opacity <= 0 || p.y > this.canvas.height) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.globalAlpha = Math.max(0, p.opacity);
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            this.ctx.restore();
        }

        if (this.particles.length > 0) {
            this.animationFrame = requestAnimationFrame(() => this.animate());
        } else {
            this.animationFrame = null;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
}

// Konfeti motorunu başlat
const confetti = new ConfettiEngine(elements.confettiCanvas);

// ============================================================================
// 6. YARDIMCI FONKSİYONLAR (HELPER FUNCTIONS)
// ============================================================================

// Görev listesini tarayıcının yerel hafızasına (LocalStorage) yazar
function saveState() {
    localStorage.setItem("akademiplan_tasks", JSON.stringify(state.tasks));
}

// Ekranın sağ altında açılan geçici bildirim balonunu (Toast) tetikler
let toastTimeout;
function showToast(message) {
    if (!elements.toast) return;

    elements.toast.textContent = message;
    elements.toast.classList.add("show");

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        elements.toast.classList.remove("show");
    }, 2500);
}

// Sayfanın üst kısmına bugünün tarihini Türkçe formatında yazar
function updateDateHeader() {
    if (!elements.dateDisplay) return;
    const now = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    elements.dateDisplay.textContent = now.toLocaleDateString('tr-TR', options);
}

// ============================================================================
// 7. ZAMANINDA TESLİM VE TARİH HESAPLAMA MOTORU
// ============================================================================

// Bir görevin son teslim tarihinden önce mi yoksa gecikmeli mi bittiğini denetler
function isDeliveredOnTime(task) {
    if (!task.completed) return false;
    if (!task.dueDate) return true; // Tarih belirtilmemişse zamanında kabul edilir

    const [year, month, day] = task.dueDate.split("-").map(Number);
    const dueDate = new Date(year, month - 1, day, 23, 59, 59);

    const completionDate = task.completedAt ? new Date(task.completedAt) : new Date(task.createdAt || Date.now());
    return completionDate <= dueDate;
}

// Bugün ile son teslim tarihi arasındaki gün farkını hesaplar
function getDaysDifference(dueDateStr) {
    if (!dueDateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [year, month, day] = dueDateStr.split("-").map(Number);
    const dueDate = new Date(year, month - 1, day);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate - today;
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

// Kalan gün sayısına göre rozet metnini, rengini ve gecikme/aciliyet durumunu belirler
function getDeadlineInfo(dueDateStr, isCompleted, task) {
    if (isCompleted) {
        const onTime = task ? isDeliveredOnTime(task) : true;
        if (onTime) {
            return {
                text: "🏆 Zamanında Teslim Edildi",
                class: "deadline-ontime",
                icon: "🏆",
                diffDays: null,
                isOverdue: false,
                isUrgent: false
            };
        } else {
            return {
                text: "Gecikmeli Teslim Edildi",
                class: "deadline-warning",
                icon: "⚠️",
                diffDays: null,
                isOverdue: false,
                isUrgent: false
            };
        }
    }

    if (!dueDateStr) {
        return {
            text: "Tarihsiz",
            class: "deadline-normal",
            icon: "📅",
            diffDays: null,
            isOverdue: false,
            isUrgent: false
        };
    }

    const diffDays = getDaysDifference(dueDateStr);
    const [year, month, day] = dueDateStr.split("-").map(Number);
    const dueDate = new Date(year, month - 1, day);
    const formattedDate = dueDate.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });

    if (diffDays < 0) {
        // Tarihi geçmiş
        return {
            text: `Gecikti (${Math.abs(diffDays)} gün önce - ${formattedDate})`,
            class: "deadline-overdue",
            icon: "⚠️",
            diffDays: diffDays,
            isOverdue: true,
            isUrgent: false
        };
    } else if (diffDays === 0) {
        // Bugün son gün
        return {
            text: `Bugün Son Gün! (${formattedDate})`,
            class: "deadline-urgent",
            icon: "🚨",
            diffDays: 0,
            isOverdue: false,
            isUrgent: true
        };
    } else if (diffDays === 1) {
        // Yarın son gün
        return {
            text: `Yarın Son Gün (${formattedDate})`,
            class: "deadline-warning",
            icon: "⏳",
            diffDays: 1,
            isOverdue: false,
            isUrgent: true
        };
    } else if (diffDays <= 3) {
        // 3 gün veya daha az kalmış
        return {
            text: `${diffDays} gün kaldı (${formattedDate})`,
            class: "deadline-warning",
            icon: "⏰",
            diffDays: diffDays,
            isOverdue: false,
            isUrgent: true
        };
    } else {
        // Normal zamanı olan görev
        return {
            text: `${diffDays} gün kaldı (${formattedDate})`,
            class: "deadline-normal",
            icon: "📅",
            diffDays: diffDays,
            isOverdue: false,
            isUrgent: false
        };
    }
}

// ============================================================================
// 8. TEMA YÖNETİMİ (DARK / LIGHT MODE)
// ============================================================================

// HTML kök etiketine tema niteliği ekler ve tercihi LocalStorage'a kaydeder
function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("akademiplan_theme", theme);
}

// Karanlık ve aydınlık mod arasında geçiş yapar
function toggleTheme() {
    const nextTheme = state.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    showToast(nextTheme === "dark" ? "Karanlık Mod açıldı 🌙" : "Aydınlık Mod açıldı ☀️");
}

// ============================================================================
// 9. DÜZENLEME MODALI YÖNETİMİ (IN-PLACE & MODAL EDIT)
// ============================================================================

// Düzenlenecek görevin mevcut bilgilerini modal formuna doldurur ve pencereyi açar
function openEditModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    elements.editTaskId.value = task.id;
    elements.editGorevInput.value = task.text;
    elements.editDersInput.value = task.course || "";
    elements.editTurSelect.value = task.type || "odev";
    elements.editTarihInput.value = task.dueDate || "";
    elements.editOncelikSelect.value = task.priority || "medium";
    if (elements.editNotInput) {
        elements.editNotInput.value = task.notes || "";
    }

    elements.editModal.classList.add("active");
    elements.editGorevInput.focus();
}

// Düzenleme modalını kapatır
function closeEditModal() {
    elements.editModal.classList.remove("active");
}

// Modaldaki form gönderildiğinde görevi yeni değerlerle günceller
function saveEditedTask() {
    const taskId = elements.editTaskId.value;
    const newText = elements.editGorevInput.value.trim();

    if (!newText) {
        showToast("Görev başlığı boş bırakılamaz!");
        return;
    }

    state.tasks = state.tasks.map(task => {
        if (task.id === taskId) {
            return {
                ...task,
                text: newText,
                course: elements.editDersInput.value.trim() || "Genel Ders",
                type: elements.editTurSelect.value,
                dueDate: elements.editTarihInput.value,
                priority: elements.editOncelikSelect.value,
                notes: elements.editNotInput ? elements.editNotInput.value.trim() : (task.notes || "")
            };
        }
        return task;
    });

    saveState();
    renderTasks();
    closeEditModal();
    showToast("Görev başarıyla güncellendi ✏️");
}

// ============================================================================
// 10. GÖREV İŞLEM FONKSİYONLARI (CRUD OPERATIONS)
// ============================================================================

// Benzersiz kayıt ID'si üretir (mevcut ID'lerle çakışmayı önler)
function generateUniqueTaskId() {
    let candidate = `AKD-${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 90)}`;
    while (state.tasks.some(t => t.id === candidate)) {
        candidate = `AKD-${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 90)}`;
    }
    return candidate;
}

// Yeni bir akademik görev ekler
function addTask(title, course, type, dueDate, priority) {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
        showToast("Lütfen bir ödev/proje başlığı yazın!");
        return;
    }

    const newTask = {
        id: generateUniqueTaskId(),
        text: trimmedTitle,
        course: course.trim() || "Genel Ders",
        type: type || "odev",
        dueDate: dueDate || "",
        priority: priority || "medium",
        notes: "",
        focusSessions: 0,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString()
    };

    state.tasks.unshift(newTask); // Yeni görevi listenin en başına ekler
    saveState();
    renderTasks();
    showToast("Akademik görev başarıyla eklendi.");
}

// Görevin tamamlandı durumunu değiştirir ve tamamlanma anını kaydeder
function toggleTask(id) {
    let justCompleted = false;
    let onTimeStatus = false;

    state.tasks = state.tasks.map(task => {
        if (task.id === id) {
            const nextStatus = !task.completed;
            if (nextStatus) {
                justCompleted = true;
                task.completed = true;
                task.completedAt = new Date().toISOString(); // Tamamlanma zaman damgası
                onTimeStatus = isDeliveredOnTime(task);       // Zamanında bitti mi kontrolü
            } else {
                task.completed = false;
                task.completedAt = null;
            }
            return { ...task };
        }
        return task;
    });

    saveState();
    renderTasks();

    if (justCompleted) {
        // Konfeti fırlat
        confetti.burst(false);
        if (onTimeStatus) {
            showToast("🏆 Harika! Ödevi ZAMANINDA başarıyla bitirdin!");
        } else {
            showToast("Ödev tamamlandı olarak işaretlendi ✅");
        }

        // Eğer tüm görevler bittiyse ekstra mega konfeti patlat
        const allCompleted = state.tasks.length > 0 && state.tasks.every(t => t.completed);
        if (allCompleted) {
            setTimeout(() => {
                confetti.burst(true);
                showToast("Muhteşem! Tüm akademik görevlerini tamamladın! 🏆");
            }, 400);
        }
    } else {
        showToast("Ödev tekrar devam ediyor olarak güncellendi");
    }
}

// Görevi listeden kalıcı olarak siler
function deleteTask(id) {
    state.tasks = state.tasks.filter(task => task.id !== id);
    saveState();
    renderTasks();
    showToast("Görev silindi.");
}

// Tamamlanan tüm görevleri topluca temizler
function clearCompletedTasks() {
    const completedCount = state.tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
        showToast("Temizlenecek tamamlanmış görev yok.");
        return;
    }

    state.tasks = state.tasks.filter(t => !t.completed);
    saveState();
    renderTasks();
    showToast(`${completedCount} tamamlanan görev temizlendi.`);
}

// Örnek akademik verileri sıfırlayıp yeniden yükler
function resetSampleTasks() {
    state.tasks = generateSampleTasks();
    saveState();
    renderTasks();
    showToast("Örnek akademik görevler başarıyla yüklendi 📋");
}

// Dışarıdan veya uyarı butonlarından aktif durum filtresini değiştirmeyi sağlar
function setStatusFilter(filterName) {
    state.statusFilter = filterName;
    elements.filterTabs.forEach(tab => {
        if (tab.dataset.filter === filterName) {
            tab.classList.add("active");
        } else {
            tab.classList.remove("active");
        }
    });
    renderTasks();
    elements.list.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ============================================================================
// 11. KOMPAKT AKADEMİK UYARI ÇİPLERİ (ALERTS RENDER)
// ============================================================================

// Geciken ve süresi yaklaşan ödevleri başlığın yanında kompakt mini rozetler olarak gösterir
function renderAcademicAlerts() {
    if (!elements.alertsContainer) return;

    elements.alertsContainer.innerHTML = "";

    const activeTasks = state.tasks.filter(t => !t.completed);

    // Geciken ödevler listesi:
    const overdueList = activeTasks.filter(t => {
        if (!t.dueDate) return false;
        const info = getDeadlineInfo(t.dueDate, false, t);
        return info.isOverdue;
    });

    // Süresi yaklaşan ödevler listesi (Bugün, yarın veya 3 gün içinde olanlar):
    const upcomingList = activeTasks.filter(t => {
        if (!t.dueDate) return false;
        const info = getDeadlineInfo(t.dueDate, false, t);
        return info.isUrgent;
    });

    const createMiniAlert = (variant, iconText, summaryText, tooltipText, filterTarget) => {
        const chip = document.createElement("div");
        chip.className = `alert-mini-chip alert-${variant}`;
        if (tooltipText) chip.title = tooltipText;

        const iconEl = document.createElement("span");
        iconEl.className = "alert-mini-icon";
        iconEl.textContent = iconText;

        const textEl = document.createElement("span");
        textEl.className = "alert-mini-text";
        textEl.textContent = summaryText;

        chip.appendChild(iconEl);
        chip.appendChild(textEl);

        if (filterTarget) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "alert-mini-btn";
            btn.textContent = "Göster";
            btn.addEventListener("click", () => setStatusFilter(filterTarget));
            chip.appendChild(btn);
        }

        return chip;
    };

    // 1. Kompakt Kırmızı Gecikme Çipi
    if (overdueList.length > 0) {
        const tooltip = overdueList
            .map(task => `${task.text} (${task.course} - ${Math.abs(getDaysDifference(task.dueDate))} gün gecikti)`)
            .join("\n");
        elements.alertsContainer.appendChild(
            createMiniAlert("danger", "🚨", `${overdueList.length} geciken ödev`, tooltip, "overdue")
        );
    }

    // 2. Kompakt Sarı/Turuncu Yaklaşan Teslimat Çipi
    if (upcomingList.length > 0) {
        const tooltip = upcomingList
            .map(task => {
                const diff = getDaysDifference(task.dueDate);
                const when = diff === 0 ? "Bugün son gün" : diff === 1 ? "Yarın son gün" : `${diff} gün kaldı`;
                return `${task.text} (${task.course} - ${when})`;
            })
            .join("\n");
        elements.alertsContainer.appendChild(
            createMiniAlert("warning", "⏰", `${upcomingList.length} yaklaşan ödev`, tooltip, "urgent")
        );
    }

    // 3. Her şey yolundaysa sade küçük yeşil rozet
    if (overdueList.length === 0 && upcomingList.length === 0 && activeTasks.length > 0) {
        elements.alertsContainer.appendChild(
            createMiniAlert("success", "✨", "Geciken/acil ödev yok", "Tüm teslimler kontrol altında!", null)
        );
    }
}

// ============================================================================
// 11B. ARAMA, SIRALAMA VE GELİŞMİŞ FİLTRELEME YARDIMCILARI
// ============================================================================

// Mevcut görevlerdeki benzersiz ders adlarını okuyup ders filtresi açılır listesini günceller
function updateCourseFilterOptions() {
    if (!elements.courseFilter) return;

    const uniqueCourses = Array.from(
        new Set(state.tasks.map(t => (t.course || "Genel Ders").trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, "tr-TR"));

    // Seçili ders artık görevlerde yoksa filtreyi "all" konumuna döndür
    if (state.courseFilter !== "all" && !uniqueCourses.includes(state.courseFilter)) {
        state.courseFilter = "all";
    }

    elements.courseFilter.innerHTML = `<option value="all">📚 Tüm Dersler</option>`;
    uniqueCourses.forEach(courseName => {
        const option = document.createElement("option");
        option.value = courseName;
        option.textContent = `📖 ${courseName}`;
        elements.courseFilter.appendChild(option);
    });

    elements.courseFilter.value = state.courseFilter;
}

// Görev listesini seçilen ölçüte göre kopyalayarak sıralar (orijinal diziyi bozmaz)
function sortTasks(tasks) {
    if (state.sortBy === "default") return tasks;

    const priorityWeight = { high: 3, medium: 2, low: 1 };
    const getCreatedTime = (task) => {
        const time = task.createdAt ? new Date(task.createdAt).getTime() : 0;
        return Number.isNaN(time) ? 0 : time;
    };
    const sorted = [...tasks];

    sorted.sort((a, b) => {
        switch (state.sortBy) {
            case "newest":
                return getCreatedTime(b) - getCreatedTime(a);
            case "oldest":
                return getCreatedTime(a) - getCreatedTime(b);
            case "titleAsc":
                return (a.text || "").localeCompare(b.text || "", "tr-TR");
            case "titleDesc":
                return (b.text || "").localeCompare(a.text || "", "tr-TR");
            case "courseAsc":
                return (a.course || "").localeCompare(b.course || "", "tr-TR");
            case "courseDesc":
                return (b.course || "").localeCompare(a.course || "", "tr-TR");
            case "dueDateAsc": {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return a.dueDate.localeCompare(b.dueDate);
            }
            case "dueDateDesc": {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return b.dueDate.localeCompare(a.dueDate);
            }
            case "priorityDesc":
                return (priorityWeight[b.priority] || 2) - (priorityWeight[a.priority] || 2);
            case "priorityAsc":
                return (priorityWeight[a.priority] || 2) - (priorityWeight[b.priority] || 2);
            default:
                return 0;
        }
    });

    return sorted;
}

// Tüm arama, filtreleme ve sıralama ayarlarını başlangıç durumuna döndürür
function resetAllFilters() {
    state.statusFilter = "all";
    state.typeFilter = "all";
    state.courseFilter = "all";
    state.priorityFilter = "all";
    state.searchQuery = "";
    state.sortBy = "default";

    elements.filterTabs.forEach(tab => {
        tab.classList.toggle("active", tab.dataset.filter === "all");
    });
    elements.typePills.forEach(pill => {
        pill.classList.toggle("active", pill.dataset.type === "all");
    });
    if (elements.searchInput) elements.searchInput.value = "";
    if (elements.courseFilter) elements.courseFilter.value = "all";
    if (elements.priorityFilter) elements.priorityFilter.value = "all";
    if (elements.sortSelect) elements.sortSelect.value = "default";

    renderTasks();
    showToast("Tüm filtreler ve sıralama sıfırlandı.");
}

// ============================================================================
// 11C. ODAKLANMA (POMODORO) ZAMANLAYICI ETKİLEŞİMİ
// ============================================================================
const DEFAULT_PAGE_TITLE = document.title;

const focusState = {
    taskId: null,
    totalSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    isRunning: false,
    isBreak: false,
    intervalId: null
};

// Süre dolduğunda harici ses dosyasına ihtiyaç duymadan yumuşak bir bildirim sesi çalar
function playFocusChime() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        [523.25, 659.25].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now + idx * 0.16);
            gain.gain.setValueAtTime(0.001, now + idx * 0.16);
            gain.gain.exponentialRampToValueAtTime(0.15, now + idx * 0.16 + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.16);
            osc.stop(now + idx * 0.16 + 0.42);
        });
    } catch (_) {
        // Tarayıcı ses politikası engellerse sessizce devam et
    }
}

// Kalan saniyeyi "DD:SS" biçimine çevirip zamanlayıcı arayüzünü günceller
function updateFocusDisplay() {
    if (!elements.focusTimerText || !elements.focusProgressBar) return;

    const mins = String(Math.floor(focusState.remainingSeconds / 60)).padStart(2, "0");
    const secs = String(focusState.remainingSeconds % 60).padStart(2, "0");
    const formatted = `${mins}:${secs}`;

    elements.focusTimerText.textContent = formatted;
    const ratio = focusState.totalSeconds > 0 ? (focusState.remainingSeconds / focusState.totalSeconds) * 100 : 0;
    elements.focusProgressBar.style.width = `${Math.max(0, Math.min(100, ratio))}%`;

    if (elements.focusToggleBtn) {
        elements.focusToggleBtn.textContent = focusState.isRunning ? "⏸️ Duraklat" : "▶️ Başlat";
    }
    if (elements.focusPulseDot) {
        elements.focusPulseDot.classList.toggle("running", focusState.isRunning);
    }

    if (focusState.isRunning) {
        const prefix = focusState.isBreak ? "☕" : "⏱️";
        document.title = `${prefix} ${formatted} | AkademiPlan`;
    } else {
        document.title = DEFAULT_PAGE_TITLE;
    }
}

// Aktif odaklanma görev bilgilerini widget içine yazar (görev silinirse pencereyi kapatır)
function syncFocusWidgetTask() {
    if (!focusState.taskId || !elements.focusWidget) return;
    const task = state.tasks.find(t => t.id === focusState.taskId);
    if (!task) {
        closeFocusTimer();
        return;
    }

    if (elements.focusTaskCourse) {
        elements.focusTaskCourse.textContent = `📚 ${task.course}`;
    }
    if (elements.focusTaskTitle) {
        elements.focusTaskTitle.textContent = task.text;
        elements.focusTaskTitle.title = task.text;
    }
    if (elements.focusCompleteTaskBtn) {
        elements.focusCompleteTaskBtn.disabled = task.completed;
        elements.focusCompleteTaskBtn.textContent = task.completed ? "✓ Tamamlandı" : "✅ Bitir";
    }
}

// Seçilen görev için Odaklanma Zamanlayıcısını açar
function openFocusTimer(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task || !elements.focusWidget) return;

    const switchingTask = focusState.taskId !== taskId;
    focusState.taskId = taskId;

    if (switchingTask && focusState.isRunning) {
        clearInterval(focusState.intervalId);
        focusState.intervalId = null;
        focusState.isRunning = false;
        focusState.remainingSeconds = focusState.totalSeconds;
    }

    elements.focusWidget.hidden = false;
    syncFocusWidgetTask();
    updateFocusDisplay();
    renderTasks();
    showToast(`⏱️ "${task.text}" için odaklanma hazır!`);
}

// Zamanlayıcı süresini (15 dk, 25 dk, 45 dk, 5 dk Mola) değiştirir
function setFocusDuration(minutes, isBreak = false) {
    if (focusState.intervalId) {
        clearInterval(focusState.intervalId);
        focusState.intervalId = null;
    }
    focusState.isRunning = false;
    focusState.isBreak = Boolean(isBreak);
    focusState.totalSeconds = minutes * 60;
    focusState.remainingSeconds = minutes * 60;

    elements.focusPresetBtns.forEach(btn => {
        const btnMin = Number(btn.dataset.minutes);
        const btnBreak = btn.dataset.break === "true";
        btn.classList.toggle("active", btnMin === minutes && btnBreak === focusState.isBreak);
    });

    updateFocusDisplay();
}

// Odaklanma oturumu 00:00'a ulaştığında çalışır
function completeFocusSession() {
    clearInterval(focusState.intervalId);
    focusState.intervalId = null;
    focusState.isRunning = false;
    playFocusChime();

    if (!focusState.isBreak && focusState.taskId) {
        state.tasks = state.tasks.map(task => {
            if (task.id === focusState.taskId) {
                return { ...task, focusSessions: (task.focusSessions || 0) + 1 };
            }
            return task;
        });
        saveState();
        confetti.burst(false);
        showToast("🎯 Odaklanma oturumu tamamlandı! Harika çalışma!");
    } else {
        showToast("☕ Mola bitti! Çalışmaya devam etmeye hazırsın.");
    }

    focusState.remainingSeconds = focusState.totalSeconds;
    updateFocusDisplay();
    renderTasks();
}

// Zamanlayıcıyı başlatır veya duraklatır
function toggleFocusTimer() {
    if (focusState.isRunning) {
        clearInterval(focusState.intervalId);
        focusState.intervalId = null;
        focusState.isRunning = false;
        updateFocusDisplay();
        return;
    }

    focusState.isRunning = true;
    updateFocusDisplay();

    focusState.intervalId = setInterval(() => {
        if (focusState.remainingSeconds > 0) {
            focusState.remainingSeconds -= 1;
            updateFocusDisplay();
        }
        if (focusState.remainingSeconds <= 0) {
            completeFocusSession();
        }
    }, 1000);
}

// Zamanlayıcıyı mevcut süre seçeneğinin başına sıfırlar
function resetFocusTimer() {
    if (focusState.intervalId) {
        clearInterval(focusState.intervalId);
        focusState.intervalId = null;
    }
    focusState.isRunning = false;
    focusState.remainingSeconds = focusState.totalSeconds;
    updateFocusDisplay();
}

// Odaklanma penceresini kapatır
function closeFocusTimer() {
    if (focusState.intervalId) {
        clearInterval(focusState.intervalId);
        focusState.intervalId = null;
    }
    focusState.isRunning = false;
    focusState.taskId = null;
    document.title = DEFAULT_PAGE_TITLE;
    if (elements.focusWidget) {
        elements.focusWidget.hidden = true;
    }
    renderTasks();
}

// ============================================================================
// 12. ANA ARAYÜZ ÇİZİM FONKSİYONU (RENDER TASKS)
// ============================================================================

// Filtreleri uygulayan, görev kartlarını oluşturan ve istatistikleri güncelleyen ana render motoru
function renderTasks() {
    // 0. Ders filtresi seçeneklerini mevcut görevlere göre güncelle
    updateCourseFilterOptions();

    // 1. Durum filtrelemesini uygula
    let filteredTasks = state.tasks;

    if (state.statusFilter === "active") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (state.statusFilter === "urgent") {
        filteredTasks = filteredTasks.filter(task => {
            if (task.completed || !task.dueDate) return false;
            const dl = getDeadlineInfo(task.dueDate, false, task);
            return dl.isUrgent;
        });
    } else if (state.statusFilter === "overdue") {
        filteredTasks = filteredTasks.filter(task => {
            if (task.completed || !task.dueDate) return false;
            const dl = getDeadlineInfo(task.dueDate, false, task);
            return dl.isOverdue;
        });
    } else if (state.statusFilter === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    // 2. Görev türü filtrelemesini uygula
    if (state.typeFilter !== "all") {
        filteredTasks = filteredTasks.filter(task => task.type === state.typeFilter);
    }

    // 2B. Ders ve öncelik filtrelemesini uygula
    if (state.courseFilter !== "all") {
        filteredTasks = filteredTasks.filter(task => (task.course || "Genel Ders") === state.courseFilter);
    }
    if (state.priorityFilter !== "all") {
        filteredTasks = filteredTasks.filter(task => task.priority === state.priorityFilter);
    }

    // 2C. Arama metni filtrelemesini uygula (Türkçe büyük/küçük harf duyarsız)
    const normalizedQuery = state.searchQuery.trim().toLocaleLowerCase("tr-TR");
    if (normalizedQuery) {
        filteredTasks = filteredTasks.filter(task => {
            const titleText = (task.text || "").toLocaleLowerCase("tr-TR");
            const courseText = (task.course || "").toLocaleLowerCase("tr-TR");
            const typeLabel = ((TASK_TYPES[task.type] && TASK_TYPES[task.type].label) || "").toLocaleLowerCase("tr-TR");
            return titleText.includes(normalizedQuery) || courseText.includes(normalizedQuery) || typeLabel.includes(normalizedQuery);
        });
    }

    // 2D. Sıralamayı uygula
    filteredTasks = sortTasks(filteredTasks);

    // Arama temizleme ve filtre sıfırlama kontrollerinin görünürlüğünü güncelle
    const hasActiveControls = (
        state.statusFilter !== "all" ||
        state.typeFilter !== "all" ||
        state.courseFilter !== "all" ||
        state.priorityFilter !== "all" ||
        normalizedQuery.length > 0 ||
        state.sortBy !== "default"
    );
    if (elements.searchClearBtn) {
        elements.searchClearBtn.classList.toggle("visible", state.searchQuery.length > 0);
    }
    if (elements.resetFiltersBtn) {
        elements.resetFiltersBtn.hidden = !hasActiveControls;
    }
    if (elements.filterStatusInfo) {
        if (hasActiveControls) {
            elements.filterStatusInfo.hidden = false;
            elements.filterStatusInfo.textContent = `🔍 ${filteredTasks.length} / ${state.tasks.length} görev gösteriliyor`;
        } else {
            elements.filterStatusInfo.hidden = true;
        }
    }

    // 3. Mevcut listeyi temizle
    elements.list.innerHTML = "";

    // 4. Liste boş mu kontrolü
    if (filteredTasks.length === 0) {
        elements.emptyState.classList.add("visible");
    } else {
        elements.emptyState.classList.remove("visible");
    }

    // 5. Görev kartlarını döngü ile oluştur ve listeye ekle
    filteredTasks.forEach(task => {
        const deadlineInfo = getDeadlineInfo(task.dueDate, task.completed, task);
        const isFocusing = focusState.taskId === task.id;

        const li = document.createElement("li");
        li.className = `task-item ${task.completed ? "completed" : ""} ${deadlineInfo.isOverdue ? "is-overdue" : ""} ${isFocusing ? "is-focusing" : ""}`;
        li.dataset.id = task.id;

        // Onay Kutusu (Checkbox)
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Ödevi teslim edildi olarak işaretle");

        // İçerik Kapsayıcısı
        const contentDiv = document.createElement("div");
        contentDiv.className = "task-content";

        // Görev Başlığı
        const titleSpan = document.createElement("span");
        titleSpan.className = "task-title";
        titleSpan.textContent = task.text;
        titleSpan.title = "Düzenlemek için çift tıklayın";

        // Rozetler Kapsayıcısı
        const badgesContainer = document.createElement("div");
        badgesContainer.className = "task-badges";

        // Ders Rozeti
        const courseBadge = document.createElement("span");
        courseBadge.className = "badge-course";
        courseBadge.textContent = `📚 ${task.course}`;

        // Görev Türü Rozeti
        const typeInfo = TASK_TYPES[task.type] || TASK_TYPES.odev;
        const typeBadge = document.createElement("span");
        typeBadge.className = "badge-type";
        typeBadge.textContent = `${typeInfo.icon} ${typeInfo.label}`;

        // Öncelik Rozeti
        const priorityInfo = PRIORITIES[task.priority] || PRIORITIES.medium;
        const priorityBadge = document.createElement("span");
        priorityBadge.className = `priority-badge ${priorityInfo.class}`;
        priorityBadge.textContent = `${priorityInfo.icon} ${priorityInfo.label}`;

        // Son Teslim Tarihi / Zamanında Teslim Rozeti
        const deadlineBadge = document.createElement("span");
        deadlineBadge.className = `badge-deadline ${deadlineInfo.class}`;
        deadlineBadge.textContent = `${deadlineInfo.icon} ${deadlineInfo.text}`;

        badgesContainer.appendChild(courseBadge);
        badgesContainer.appendChild(typeBadge);
        badgesContainer.appendChild(priorityBadge);
        badgesContainer.appendChild(deadlineBadge);

        if (task.focusSessions > 0) {
            const focusBadge = document.createElement("span");
            focusBadge.className = "badge-focus";
            focusBadge.textContent = `⏱️ ${task.focusSessions} odak`;
            badgesContainer.appendChild(focusBadge);
        }

        contentDiv.appendChild(titleSpan);
        if (task.notes) {
            const notesPara = document.createElement("p");
            notesPara.className = "task-notes";
            notesPara.textContent = task.notes;
            contentDiv.appendChild(notesPara);
        }
        contentDiv.appendChild(badgesContainer);

        // Aksiyon Butonları Kapsayıcısı (Odaklan + Düzenle + Sil)
        const actionsDiv = document.createElement("div");
        actionsDiv.className = "task-actions";

        // Odaklan Butonu (Zamanlayıcı Simgesi)
        const focusBtn = document.createElement("button");
        focusBtn.className = "focus-btn";
        focusBtn.setAttribute("aria-label", "Bu göreve odaklan");
        focusBtn.title = "Odaklanma Zamanlayıcısını Aç";
        focusBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="13" r="8"></circle>
                <polyline points="12 9 12 13 14.5 14.5"></polyline>
                <line x1="9" y1="2" x2="15" y2="2"></line>
            </svg>
        `;

        // Düzenle Butonu (Kalem Simgesi)
        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.setAttribute("aria-label", "Görevi düzenle");
        editBtn.title = "Görevi Düzenle";
        editBtn.innerHTML = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
        `;

        // Sil Butonu (Çöp Kutusu Simgesi)
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.setAttribute("aria-label", "Görevi sil");
        deleteBtn.title = "Görevi Sil";
        deleteBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
        `;

        actionsDiv.appendChild(focusBtn);
        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(contentDiv);
        li.appendChild(actionsDiv);

        elements.list.appendChild(li);
    });

    // 6. Akademik İstatistik Hesaplamaları (Sayaçlar)
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter(t => t.completed).length;
    const activeTasksCount = totalTasks - completedTasks;

    // Zamanında ve başarıyla teslim edilen ödev sayısı:
    const onTimeTasksCount = state.tasks.filter(t => isDeliveredOnTime(t)).length;

    // Süresi geçmiş ödev sayısı:
    const overdueTasksCount = state.tasks.filter(t => !t.completed && t.dueDate && getDeadlineInfo(t.dueDate, false, t).isOverdue).length;

    // Canlı İstatistik Sayaç Kutularını Güncelle
    if (elements.onTimeCount) elements.onTimeCount.textContent = onTimeTasksCount;
    if (elements.completedCount) elements.completedCount.textContent = completedTasks;
    if (elements.pendingCount) elements.pendingCount.textContent = activeTasksCount;
    if (elements.overdueCount) elements.overdueCount.textContent = overdueTasksCount;

    if (elements.counter) elements.counter.textContent = `${activeTasksCount} bekleyen görev`;

    // İlerleme Çubuğunu ve Yüzdesini Güncelle
    const percent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    if (elements.progressBar) {
        elements.progressBar.style.width = `${percent}%`;
    }
    if (elements.progressText) {
        elements.progressText.textContent = `%${percent} (${completedTasks}/${totalTasks} Teslim Edildi - 🏆 ${onTimeTasksCount} Zamanında)`;
    }

    // 7. Akademik Uyarı ve Hatırlatma Kutusunu Yenile
    renderAcademicAlerts();

    // 8. Odaklanma penceresi açıksa görev bilgisini senkronize tut
    syncFocusWidgetTask();
}

// ============================================================================
// 13. OLAY DİNLEYİCİLERİ (EVENT LISTENERS)
// ============================================================================

// Kullanıcı etkileşimlerini (tıklama, form gönderme, tuş basımı) dinleyen fonksiyon
function initEventListeners() {
    // Yeni Görev Formu Gönderildiğinde
    elements.form.addEventListener("submit", (e) => {
        e.preventDefault(); // Sayfanın yeniden yüklenmesini engeller
        const title = elements.input.value;
        const course = elements.courseInput ? elements.courseInput.value : "";
        const type = elements.typeSelect ? elements.typeSelect.value : "odev";
        const dueDate = elements.dateInput ? elements.dateInput.value : "";
        const priority = elements.prioritySelect ? elements.prioritySelect.value : "medium";

        addTask(title, course, type, dueDate, priority);

        // Giriş kutularını temizle
        elements.input.value = "";
        elements.courseInput.value = "";
        elements.dateInput.value = "";
        elements.input.focus();
    });

    // Görev Listesi Etkileşimleri (Event Delegation - Performans için tek dinleyici)
    elements.list.addEventListener("click", (e) => {
        const item = e.target.closest(".task-item");
        if (!item) return;

        const taskId = item.dataset.id;

        // Odaklan butonuna tıklandıysa
        if (e.target.closest(".focus-btn")) {
            openFocusTimer(taskId);
            return;
        }

        // Sil butonuna tıklandıysa
        if (e.target.closest(".delete-btn")) {
            deleteTask(taskId);
            return;
        }

        // Düzenle butonuna tıklandıysa
        if (e.target.closest(".edit-btn")) {
            openEditModal(taskId);
            return;
        }

        // Checkbox tıklandıysa (Tamamla / Geri Al)
        if (e.target.classList.contains("task-checkbox")) {
            toggleTask(taskId);
        }
    });

    // Görev başlığına çift tıklandığında düzenleme modalını aç
    elements.list.addEventListener("dblclick", (e) => {
        const item = e.target.closest(".task-item");
        if (!item) return;
        if (e.target.classList.contains("task-title")) {
            openEditModal(item.dataset.id);
        }
    });

    // Düzenleme Modalı Formu Kaydedildiğinde
    if (elements.editForm) {
        elements.editForm.addEventListener("submit", (e) => {
            e.preventDefault();
            saveEditedTask();
        });
    }

    // Modal Kapatma Butonları (X ve İptal)
    if (elements.modalCloseBtn) {
        elements.modalCloseBtn.addEventListener("click", closeEditModal);
    }
    if (elements.modalCancelBtn) {
        elements.modalCancelBtn.addEventListener("click", closeEditModal);
    }

    // Modalın dışındaki karartılmış alana tıklandığında kapat
    if (elements.editModal) {
        elements.editModal.addEventListener("click", (e) => {
            if (e.target === elements.editModal) closeEditModal();
        });
    }

    // ESC tuşuna basıldığında modalı kapat, "/" tuşuyla arama kutusuna odaklan
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && elements.editModal.classList.contains("active")) {
            closeEditModal();
            return;
        }

        const activeTag = document.activeElement ? document.activeElement.tagName : "";
        const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(activeTag);
        if (e.key === "/" && !isTyping && !elements.editModal.classList.contains("active")) {
            if (elements.searchInput) {
                e.preventDefault();
                elements.searchInput.focus();
            }
        }
    });

    // Arama Kutusu (Anlık Arama)
    if (elements.searchInput) {
        elements.searchInput.addEventListener("input", (e) => {
            state.searchQuery = e.target.value;
            renderTasks();
        });
    }

    if (elements.searchClearBtn) {
        elements.searchClearBtn.addEventListener("click", () => {
            state.searchQuery = "";
            if (elements.searchInput) {
                elements.searchInput.value = "";
                elements.searchInput.focus();
            }
            renderTasks();
        });
    }

    // Ders Filtresi, Öncelik Filtresi ve Sıralama Seçicileri
    if (elements.courseFilter) {
        elements.courseFilter.addEventListener("change", (e) => {
            state.courseFilter = e.target.value;
            renderTasks();
        });
    }

    if (elements.priorityFilter) {
        elements.priorityFilter.addEventListener("change", (e) => {
            state.priorityFilter = e.target.value;
            renderTasks();
        });
    }

    if (elements.sortSelect) {
        elements.sortSelect.addEventListener("change", (e) => {
            state.sortBy = e.target.value;
            renderTasks();
        });
    }

    if (elements.resetFiltersBtn) {
        elements.resetFiltersBtn.addEventListener("click", resetAllFilters);
    }

    // Odaklanma (Pomodoro) Zamanlayıcı Etkileşimleri
    if (elements.focusCloseBtn) {
        elements.focusCloseBtn.addEventListener("click", closeFocusTimer);
    }
    if (elements.focusToggleBtn) {
        elements.focusToggleBtn.addEventListener("click", toggleFocusTimer);
    }
    if (elements.focusResetBtn) {
        elements.focusResetBtn.addEventListener("click", resetFocusTimer);
    }
    if (elements.focusCompleteTaskBtn) {
        elements.focusCompleteTaskBtn.addEventListener("click", () => {
            if (focusState.taskId) {
                toggleTask(focusState.taskId);
            }
        });
    }
    elements.focusPresetBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const mins = Number(btn.dataset.minutes);
            const isBreak = btn.dataset.break === "true";
            setFocusDuration(mins, isBreak);
        });
    });

    // Durum Filtresi Sekmeleri (Tümü / Teslim Edilecekler / Yaklaşanlar / Gecikenler / Teslim Edilenler)
    elements.filterTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            elements.filterTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            state.statusFilter = tab.dataset.filter;
            renderTasks();
        });
    });

    // Görev Türü Filtre Butonları (Ödevler / Projeler / Sınavlar vb.)
    elements.typePills.forEach(pill => {
        pill.addEventListener("click", () => {
            elements.typePills.forEach(p => p.classList.remove("active"));
            pill.classList.add("active");
            state.typeFilter = pill.dataset.type;
            renderTasks();
        });
    });

    // Tamamlananları Temizle Butonuna Tıklandığında
    elements.clearBtn.addEventListener("click", clearCompletedTasks);

    // Örnek Verileri Yükle Butonuna Tıklandığında
    if (elements.loadSamplesBtn) {
        elements.loadSamplesBtn.addEventListener("click", resetSampleTasks);
    }

    // Karanlık / Aydınlık Mod Butonuna Tıklandığında
    if (elements.themeToggle) {
        elements.themeToggle.addEventListener("click", toggleTheme);
    }

    // Yönetim Paneli veya başka bir sekme üzerinden yapılan değişiklikleri anlık senkronize et
    window.addEventListener("storage", (e) => {
        if (e.key === "akademiplan_tasks") {
            const latest = JSON.parse(localStorage.getItem("akademiplan_tasks")) || [];
            state.tasks = latest.map(task => ({
                ...task,
                course: task.course || "Genel Ders",
                type: task.type || "odev",
                dueDate: task.dueDate || "",
                priority: task.priority || "medium",
                notes: task.notes || "",
                focusSessions: task.focusSessions || 0,
                completedAt: task.completedAt || (task.completed ? task.createdAt || new Date().toISOString() : null)
            }));
            renderTasks();
        } else if (e.key === "akademiplan_theme") {
            applyTheme(localStorage.getItem("akademiplan_theme") || "light");
        }
    });
}

// Global scope için filtre ayarlayıcı fonksiyon
window.setStatusFilter = setStatusFilter;

// ============================================================================
// 14. UYGULAMA BAŞLANGICI (APPLICATION INITIALIZATION)
// ============================================================================
// HTML sayfası tarayıcı tarafından tamamen yüklendiğinde çalışacak kodlar
document.addEventListener("DOMContentLoaded", () => {
    applyTheme(state.theme);      // Kayıtlı temayı uygula
    updateDateHeader();          // Güncel tarihi yaz
    initEventListeners();        // Buton dinleyicilerini başlat
    renderTasks();               // Görevleri, sayaçları ve uyarıları ekrana çiz
});
