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
    focusCompleteTaskBtn: document.getElementById("focusCompleteTaskBtn"),

    // AkademiAI Yapay Zekâ Asistan Elemanları
    aiOpenBtn: document.getElementById("aiOpenBtn"),
    aiNaturalForm: document.getElementById("aiNaturalForm"),
    aiNaturalInput: document.getElementById("aiNaturalInput"),
    aiPrioritySelect: document.getElementById("aiPrioritySelect"),
    aiNaturalBtn: document.getElementById("aiNaturalBtn"),
    aiInlineFeedback: document.getElementById("aiInlineFeedback"),
    aiRecommendBtn: document.getElementById("aiRecommendBtn"),
    aiSummaryBtn: document.getElementById("aiSummaryBtn"),
    aiChatToggleBtn: document.getElementById("aiChatToggleBtn"),
    aiPanel: document.getElementById("aiPanel"),
    aiModeLabel: document.getElementById("aiModeLabel"),
    aiSettingsToggleBtn: document.getElementById("aiSettingsToggleBtn"),
    aiSettingsBar: document.getElementById("aiSettingsBar"),
    aiApiKeyInput: document.getElementById("aiApiKeyInput"),
    aiSaveKeyBtn: document.getElementById("aiSaveKeyBtn"),
    aiClearKeyBtn: document.getElementById("aiClearKeyBtn"),
    aiCloseBtn: document.getElementById("aiCloseBtn"),
    aiMessages: document.getElementById("aiMessages"),
    aiChipBtns: document.querySelectorAll(".ai-chip-btn"),
    aiChatForm: document.getElementById("aiChatForm"),
    aiChatInput: document.getElementById("aiChatInput"),
    aiChatSendBtn: document.getElementById("aiChatSendBtn")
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
function addTask(title, course, type, dueDate, priority, notes = "") {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
        showToast("Lütfen bir ödev/proje başlığı yazın!");
        return null;
    }

    const newTask = {
        id: generateUniqueTaskId(),
        text: trimmedTitle,
        course: (course || "").trim() || "Genel Ders",
        type: type || "odev",
        dueDate: dueDate || "",
        priority: priority || "medium",
        notes: (notes || "").trim(),
        focusSessions: 0,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString()
    };

    state.tasks.unshift(newTask); // Yeni görevi listenin en başına ekler
    saveState();
    renderTasks();
    showToast("Akademik görev başarıyla eklendi.");
    return newTask;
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
// 11D. AKADEMİ-AI YAPAY ZEKÂ ASİSTANI MOTORU (DOĞAL DİL, ÖNERİ VE SOHBET)
// ============================================================================
const AI_KEY_STORAGE = "akademiplan_gemini_key";

const aiState = {
    isOpen: false,
    isBusy: false,
    initialized: false,
    apiKey: localStorage.getItem(AI_KEY_STORAGE) || ""
};

// AI mod etiketini günceller (Yerel Akıllı Motor veya İsteğe Bağlı Gemini LLM)
function updateAiModeBadge() {
    if (!elements.aiModeLabel) return;
    if (aiState.apiKey) {
        elements.aiModeLabel.textContent = "Gemini AI Bağlı";
        elements.aiModeLabel.classList.add("is-cloud");
    } else {
        elements.aiModeLabel.textContent = "Akıllı Akademik Motor";
        elements.aiModeLabel.classList.remove("is-cloud");
    }
}

// Türkçe ay isimlerinden tarih çözmek için tablo
const TR_MONTHS = {
    ocak: 0, "şubat": 1, subat: 1, mart: 2, nisan: 3, "mayıs": 4, mayis: 4,
    haziran: 5, temmuz: 6, "ağustos": 7, agustos: 7, "eylül": 8, eylul: 8,
    ekim: 9, "kasım": 10, kasim: 10, "aralık": 11, aralik: 11
};

// Yaygın üniversite ders adları sözlüğü (mevcut görevlerdeki derslerle birleştirilir)
const KNOWN_COURSES = [
    "Web Tasarımı", "Veritabanı Yönetimi", "Matematik 1", "Matematik 2",
    "Yazılım Mühendisliği", "Fizik 1", "Fizik 2", "Mühendislik Etiği",
    "Veri Yapıları", "Algoritma Analizi", "İşletim Sistemleri", "Bilgisayar Ağları",
    "Yapay Zeka", "Nesne Yönelimli Programlama", "İngilizce", "Lineer Cebir",
    "Olasılık ve İstatistik", "Diferansiyel Denklemler"
];

// Görev türü ve ders adına göre akıllı 4 adımlı çalışma planı üretir
function buildStudyPlanData(title, course, type, priority) {
    const safeCourse = course || "Genel Ders";
    const typePlans = {
        proje: {
            pomodoros: priority === "high" ? 6 : 4,
            steps: [
                `1) ${safeCourse} proje isterlerini ve teslim kriterlerini maddeler halinde çıkar.`,
                `2) Temel iskeleti / arayüzü veya mimariyi kur (${title}).`,
                "3) Ana fonksiyonları geliştirip uç durumları test et.",
                "4) Son kontrolleri, dokümantasyonu ve teslim yüklemesini tamamla."
            ]
        },
        sinav: {
            pomodoros: priority === "high" ? 5 : 3,
            steps: [
                `1) ${safeCourse} ders notlarını ve ana başlıkları hızlıca özetle.`,
                "2) Zorlandığın konu ve formülleri ayrı bir çalışma kağıdına çıkar.",
                "3) Çıkmış sorular veya örnek problemler üzerinden pratik yap.",
                "4) Sınav öncesi son 25 dk hızlı tekrar ve eksik kapatma uygula."
            ]
        },
        rapor: {
            pomodoros: 3,
            steps: [
                `1) ${safeCourse} deney/analiz verilerini ve kaynakları derle.`,
                "2) Giriş, yöntem ve bulgular bölümlerini taslak olarak yaz.",
                "3) Tablo, grafik veya diyagramları ekleyip biçimlendirmeyi kontrol et.",
                "4) Yazım denetimi yapıp PDF formatında teslim için hazırla."
            ]
        },
        sunum: {
            pomodoros: 3,
            steps: [
                `1) ${title} için 8-12 slaytlık akış planı oluştur.`,
                "2) Her slayta kısa anahtar maddeler ve açıklayıcı görseller ekle.",
                "3) Süre tutarak en az 2 kez sesli sunum provası yap.",
                "4) Olası jüri/hoca sorularına karşı kısa notlar hazırla."
            ]
        },
        odev: {
            pomodoros: priority === "high" ? 3 : 2,
            steps: [
                `1) ${safeCourse} ödev yönergesini okuyup istenen çıktıları netleştir.`,
                `2) Çözüm veya araştırma aşamasına odaklan (${title}).`,
                "3) Cevapları/kodu kontrol edip temiz biçimde düzenle.",
                "4) Son teslim saatinden önce sisteme yükleyip onayı kontrol et."
            ]
        }
    };

    return typePlans[type] || typePlans.odev;
}

// Doğal Türkçe cümleden görev alanlarını otomatik ayrıştıran AI NLP fonksiyonu
function parseNaturalLanguageTask(rawText, overridePriority = "auto") {
    const original = (rawText || "").trim();
    if (!original) return null;

    let working = original;
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const addDays = (days) => {
        const d = new Date(now);
        d.setDate(d.getDate() + days);
        return formatDateString(d);
    };

    // Türkçe karakterleri bozmadan kelime sınırıyla eşleşip temizleyen yardımcı
    const stripPhrase = (text, patternSource) => {
        const re = new RegExp(`(^|[\\s,.;:!?()\\-])(?:${patternSource})(?=$|[\\s,.;:!?()\\-])`, "gi");
        return text.replace(re, "$1");
    };
    const hasPhrase = (text, patternSource) => {
        const re = new RegExp(`(^|[\\s,.;:!?()\\-])(?:${patternSource})(?=$|[\\s,.;:!?()\\-])`, "i");
        return re.test(text);
    };

    // 1. Tarih ayrıştırma
    let dueDate = "";
    let dateLabel = "Tarih belirtilmedi";

    const isoMatch = working.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    const trDateMatch = working.match(/\b(\d{1,2})[./](\d{1,2})(?:[./](20\d{2}))?\b/);
    const inDaysMatch = working.match(/\b(\d{1,2})\s*g[uü]n\s*sonra(?:ya|ki|si|s[ıi])?\b/i);
    const inWeeksMatch = working.match(/\b(\d{1,2})\s*hafta\s*sonra(?:ya)?\b/i);
    const monthNameMatch = working.match(/(?:^|[\s,.;:!?()\-])(\d{1,2})\s+(ocak|[şs]ubat|mart|nisan|may[ıi]s|haziran|temmuz|a[ğg]ustos|eyl[uü]l|ekim|kas[ıi]m|aral[ıi]k)(?:\s*(?:tarihli|tarihine|tarihinde|i[cç]in|son\s*g[uü]n))?(?=$|[\s,.;:!?()\-])/i);

    if (isoMatch) {
        dueDate = isoMatch[1];
        dateLabel = dueDate;
        working = working.replace(isoMatch[0], " ");
    } else if (trDateMatch) {
        const day = Number(trDateMatch[1]);
        const month = Number(trDateMatch[2]) - 1;
        const year = trDateMatch[3] ? Number(trDateMatch[3]) : now.getFullYear();
        const candidate = new Date(year, month, day);
        if (!Number.isNaN(candidate.getTime())) {
            dueDate = formatDateString(candidate);
            dateLabel = `${day}.${month + 1}.${year}`;
        }
        working = working.replace(trDateMatch[0], " ");
    } else if (inDaysMatch) {
        const days = Number(inDaysMatch[1]);
        dueDate = addDays(days);
        dateLabel = `${days} gün sonra (${dueDate})`;
        working = working.replace(inDaysMatch[0], " ");
    } else if (inWeeksMatch) {
        const days = Number(inWeeksMatch[1]) * 7;
        dueDate = addDays(days);
        dateLabel = `${inWeeksMatch[1]} hafta sonra (${dueDate})`;
        working = working.replace(inWeeksMatch[0], " ");
    } else if (monthNameMatch) {
        const day = Number(monthNameMatch[1]);
        const monthName = monthNameMatch[2].toLocaleLowerCase("tr-TR");
        const monthIdx = TR_MONTHS[monthName];
        if (monthIdx !== undefined) {
            const year = now.getFullYear();
            const candidate = new Date(year, monthIdx, day);
            if (candidate < now) candidate.setFullYear(year + 1);
            dueDate = formatDateString(candidate);
            dateLabel = `${day} ${monthNameMatch[2]} (${dueDate})`;
        }
        working = working.replace(monthNameMatch[0], " ");
    } else if (hasPhrase(working, "bug[uü]n(?:\\s*i[cç]in|\\s*e)?")) {
        dueDate = addDays(0);
        dateLabel = `Bugün (${dueDate})`;
        working = stripPhrase(working, "bug[uü]n(?:\\s*i[cç]in|\\s*e)?");
    } else if (hasPhrase(working, "yar[ıi]n(?:\\s*i[cç]in|\\s*a)?")) {
        dueDate = addDays(1);
        dateLabel = `Yarın (${dueDate})`;
        working = stripPhrase(working, "yar[ıi]n(?:\\s*i[cç]in|\\s*a)?");
    } else if (hasPhrase(working, "[oö]b[uü]r\\s*g[uü]n(?:\\s*i[cç]in)?")) {
        dueDate = addDays(2);
        dateLabel = `2 gün sonra (${dueDate})`;
        working = stripPhrase(working, "[oö]b[uü]r\\s*g[uü]n(?:\\s*i[cç]in)?");
    } else if (hasPhrase(working, "(?:haftaya|gelecek\\s*hafta)(?:\\s*i[cç]in)?")) {
        dueDate = addDays(7);
        dateLabel = `Haftaya (${dueDate})`;
        working = stripPhrase(working, "(?:haftaya|gelecek\\s*hafta)(?:\\s*i[cç]in)?");
    }

    // 2. Öncelik ayrıştırma ve öncelik kelimelerini görev isminden temizleme
    const highPriorityPattern = "(?:[oö]nceli(?:[ğg]i|k)\\s*(?:olarak\\s*)?y[uü]ksek|y[uü]ksek\\s*(?:[oö]ncelik(?:le|li)?|seviye(?:de|li)?)|y[uü]ksek|acil(?:\\s*olarak)?|kritik|[oö]nemli|hemen)";
    const lowPriorityPattern = "(?:[oö]nceli(?:[ğg]i|k)\\s*(?:olarak\\s*)?d[uü][sş][uü]k|d[uü][sş][uü]k\\s*(?:[oö]ncelik(?:le|li)?|seviye(?:de|li)?)|d[uü][sş][uü]k|acelesi\\s*yok|rahat)";
    const medPriorityPattern = "(?:[oö]nceli(?:[ğg]i|k)\\s*(?:olarak\\s*)?(?:normal|orta)|(?:normal|orta)\\s*(?:[oö]ncelik(?:le|li)?|seviye(?:de|li)?)|normal|orta)";

    let priority = "medium";
    if (hasPhrase(working, highPriorityPattern)) {
        priority = "high";
    } else if (hasPhrase(working, lowPriorityPattern)) {
        priority = "low";
    } else if (hasPhrase(working, medPriorityPattern)) {
        priority = "medium";
    }

    // Kullanıcının elle yazdığı tüm öncelik kelimelerini temizle (görev adına karışmasın)
    working = stripPhrase(working, highPriorityPattern);
    working = stripPhrase(working, lowPriorityPattern);
    working = stripPhrase(working, medPriorityPattern);
    working = stripPhrase(working, "[oö]nceli(?:[ğg]i|k|kle|kli)|olarak|tarihli|tarihine|tarihinde");

    // 3. Görev türü ayrıştırma
    let type = "odev";
    if (/(s[ıi]nav|vize|final|quiz|b[uü]t[uü]nleme)/i.test(original)) {
        type = "sinav";
        if (priority === "medium" && /(vize|final)/i.test(original)) priority = "high";
    } else if (/(proje|tasar[ıi]m|uygulama|prototip)/i.test(original)) {
        type = "proje";
    } else if (/(rapor|lab|laboratuvar|deney)/i.test(original)) {
        type = "rapor";
    } else if (/(sunum|slayt|seminer)/i.test(original)) {
        type = "sunum";
    }

    // Kullanıcı AI yanındaki öncelik kutusundan manuel seçim yaptıysa onu uygula
    if (overridePriority && overridePriority !== "auto") {
        priority = overridePriority;
    }

    // 4. Ders adı ayrıştırma (mevcut dersler + bilinen dersler + "<Ders> dersi")
    const allKnownCourses = Array.from(
        new Set([...state.tasks.map(t => t.course).filter(Boolean), ...KNOWN_COURSES])
    ).sort((a, b) => b.length - a.length);

    let detectedCourse = "";
    const lowerOriginal = original.toLocaleLowerCase("tr-TR");
    for (const c of allKnownCourses) {
        if (c === "Genel Ders") continue;
        const lowerC = c.toLocaleLowerCase("tr-TR");
        if (lowerOriginal.includes(lowerC)) {
            detectedCourse = c;
            break;
        }
    }

    if (!detectedCourse) {
        const explicitCourseMatch = original.match(/([A-ZÇĞİÖŞÜa-zçğıöşü0-9\s]{2,24}?)\s+dersi(?:'?n(?:i|e|de|den)?)?(?=$|[\s,.;:!?()\-])/i);
        if (explicitCourseMatch) {
            detectedCourse = explicitCourseMatch[1].trim();
        } else {
            const firstTwoWords = stripPhrase(working, "i[cç]in|ekle|olu[sş]tur|kaydet|yaz|var|laz[ıi]m").trim().split(/\s+/);
            if (firstTwoWords.length >= 2 && /^(matematik|fizik|kimya|biyoloji|t[uü]rk[cç]e|tarih|ingilizce|algoritma|veritaban[ıi]|web|yaz[ıi]l[ıi]m|yapay)/i.test(firstTwoWords[0])) {
                detectedCourse = /^\d+$/.test(firstTwoWords[1]) ? `${firstTwoWords[0]} ${firstTwoWords[1]}` : firstTwoWords[0];
            }
        }
    }

    const finalCourse = detectedCourse || "Genel Ders";

    // 5. Başlık temizleme
    let cleanedTitle = stripPhrase(
        working,
        "i[cç]in|g[oö]revi(?:ni)?|kayd[ıi](?:n[ıi])?|ekle|olu[sş]tur|kaydet|planla|teslimi?\\s*var|olsun"
    )
        .replace(/\s{2,}/g, " ")
        .replace(/^[,.\-:\s]+|[,.\-:\s]+$/g, "")
        .trim();

    if (!cleanedTitle) {
        cleanedTitle = `${finalCourse} ${(TASK_TYPES[type] && TASK_TYPES[type].label) || "Görevi"}`;
    } else {
        cleanedTitle = cleanedTitle.charAt(0).toLocaleUpperCase("tr-TR") + cleanedTitle.slice(1);
    }

    const plan = buildStudyPlanData(cleanedTitle, finalCourse, type, priority);
    const autoNotes = `🤖 AI Önerisi (~${plan.pomodoros} Pomodoro): ${plan.steps[0]} ${plan.steps[1]}`;

    return {
        text: cleanedTitle,
        course: finalCourse,
        type,
        dueDate,
        dateLabel,
        priority,
        notes: autoNotes
    };
}

// Göreve özel aciliyet / risk puanı hesaplar (Akıllı Öneri Motoru)
function computeTaskUrgencyScore(task) {
    if (task.completed) return -1;

    let score = 0;
    const reasons = [];

    const priorityScores = { high: 45, medium: 22, low: 8 };
    score += priorityScores[task.priority] || 20;
    if (task.priority === "high") reasons.push("Yüksek öncelik");

    const typeScores = { sinav: 20, proje: 16, sunum: 12, rapor: 10, odev: 8 };
    score += typeScores[task.type] || 8;

    if (task.dueDate) {
        const diff = getDaysDifference(task.dueDate);
        if (diff < 0) {
            score += 75 + Math.min(30, Math.abs(diff) * 6);
            reasons.push(`${Math.abs(diff)} gün gecikmiş`);
        } else if (diff === 0) {
            score += 65;
            reasons.push("Bugün son gün");
        } else if (diff === 1) {
            score += 48;
            reasons.push("Yarın son gün");
        } else if (diff <= 3) {
            score += 34;
            reasons.push(`${diff} gün kaldı`);
        } else if (diff <= 7) {
            score += 18;
            reasons.push(`${diff} gün içinde teslim`);
        }
    }

    if ((task.focusSessions || 0) === 0) {
        score += 6;
        reasons.push("Henüz odak oturumu başlatılmamış");
    }

    return { score, reasons };
}

// Bugün çalışılması gereken en öncelikli 3 görevi analiz eder
function buildSmartRecommendations() {
    const active = state.tasks.filter(t => !t.completed);
    if (active.length === 0) {
        return {
            title: "🎉 Harika! Bekleyen Görev Kalmadı",
            body: "Tüm akademik görevlerini tamamlamış görünüyorsun. Yeni bir ödev veya sınav hazırlığı ekleyerek haftanı planlayabilirsin.",
            items: []
        };
    }

    const ranked = active
        .map(task => {
            const analysis = computeTaskUrgencyScore(task);
            const plan = buildStudyPlanData(task.text, task.course, task.type, task.priority);
            return { task, ...analysis, pomodoros: plan.pomodoros };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

    return {
        title: "🧠 AkademiAI Günlük Çalışma Öncelik Planı",
        body: `Toplam ${active.length} aktif görevin teslim tarihi, öncelik ve gecikme riskine göre sıralandı. İlk başlaman gerekenler:`,
        items: ranked
    };
}

// Tüm dersler ve teslimatlar için özet istatistik metni oluşturur
function buildAcademicSummary() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.completed).length;
    const active = state.tasks.filter(t => !t.completed);
    const overdue = active.filter(t => t.dueDate && getDaysDifference(t.dueDate) < 0);
    const urgent = active.filter(t => {
        if (!t.dueDate) return false;
        const d = getDaysDifference(t.dueDate);
        return d >= 0 && d <= 3;
    });
    const onTime = state.tasks.filter(t => isDeliveredOnTime(t)).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Ders bazlı aktif yük dağılımı
    const courseCounts = {};
    active.forEach(t => {
        const c = t.course || "Genel Ders";
        courseCounts[c] = (courseCounts[c] || 0) + 1;
    });
    const busiestCourse = Object.entries(courseCounts).sort((a, b) => b[1] - a[1])[0];

    const lines = [
        `• Genel İlerleme: %${percent} (${completed}/${total} tamamlandı, ${onTime} tanesi zamanında teslim edildi).`,
        `• Acil Durum: ${overdue.length} gecikmiş, ${urgent.length} yaklaşan (0-3 gün) görev bulunuyor.`,
        busiestCourse
            ? `• En Yoğun Ders: ${busiestCourse[0]} (${busiestCourse[1]} aktif görev).`
            : "• Şu an aktif ders yükü bulunmuyor."
    ];

    if (overdue.length > 0) {
        lines.push(`• Öneri: Önce "${overdue[0].text}" (${overdue[0].course}) görevini kapatarak gecikme riskini azalt.`);
    } else if (urgent.length > 0) {
        lines.push(`• Öneri: Yaklaşan "${urgent[0].text}" görevi için 25 dakikalık bir odak oturumu başlat.`);
    } else {
        lines.push("• Öneri: Teslim tarihlerin kontrol altında! Sınav ve projeler için erken hazırlığa başlayabilirsin.");
    }

    return lines.join("\n");
}

// AI Sohbet penceresine mesaj balonu ekler
function appendAiMessage(role, text, options = {}) {
    if (!elements.aiMessages) return null;

    const msg = document.createElement("div");
    msg.className = `ai-msg ai-msg-${role}`;

    const content = document.createElement("div");
    content.className = "ai-msg-content";

    if (options.title) {
        const heading = document.createElement("strong");
        heading.className = "ai-msg-title";
        heading.textContent = options.title;
        content.appendChild(heading);
    }

    const body = document.createElement("p");
    body.className = "ai-msg-text";
    body.textContent = text;
    content.appendChild(body);

    if (Array.isArray(options.bullets) && options.bullets.length > 0) {
        const ul = document.createElement("ul");
        ul.className = "ai-msg-list";
        options.bullets.forEach(itemText => {
            const li = document.createElement("li");
            li.textContent = itemText;
            ul.appendChild(li);
        });
        content.appendChild(ul);
    }

    if (options.actionButton) {
        const actBtn = document.createElement("button");
        actBtn.type = "button";
        actBtn.className = "ai-msg-action-btn";
        actBtn.textContent = options.actionButton.label;
        actBtn.addEventListener("click", () => options.actionButton.onClick(actBtn));
        content.appendChild(actBtn);
    }

    msg.appendChild(content);
    elements.aiMessages.appendChild(msg);
    elements.aiMessages.scrollTop = elements.aiMessages.scrollHeight;
    return msg;
}

// AI Sohbet penceresini açar / kapatır
function toggleAiPanel(forceOpen = null) {
    if (!elements.aiPanel) return;

    const shouldOpen = forceOpen !== null ? forceOpen : elements.aiPanel.hidden;
    aiState.isOpen = shouldOpen;
    elements.aiPanel.hidden = !shouldOpen;

    if (shouldOpen) {
        updateAiModeBadge();
        if (!aiState.initialized) {
            aiState.initialized = true;
            appendAiMessage(
                "assistant",
                "Merhaba! Ben AkademiAI. Ödevlerini analiz edip çalışma sırası önerebilir, görevlerin için adım adım plan oluşturabilir veya tek cümlenden yeni görev ekleyebilirim.",
                { title: "✨ AkademiAI Hazır" }
            );
        }
        if (elements.aiChatInput) {
            elements.aiChatInput.focus();
        }
    }
}

// Seçili görev kartı için adım adım AI çalışma planı oluşturur
function openAiPlanForTask(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    toggleAiPanel(true);
    const plan = buildStudyPlanData(task.text, task.course, task.type, task.priority);
    const typeLabel = (TASK_TYPES[task.type] && TASK_TYPES[task.type].label) || "Görev";
    const deadlineInfo = getDeadlineInfo(task.dueDate, task.completed, task);
    const planNotesText = `🤖 AI Çalışma Planı (~${plan.pomodoros} Pomodoro): ${plan.steps.join(" ")}`;

    appendAiMessage("user", `"${task.text}" için çalışma planı hazırla.`);
    appendAiMessage(
        "assistant",
        `📚 ${task.course} • ${typeLabel} • ${deadlineInfo.text}\n⏱️ Tahmini Süre: ${plan.pomodoros} × 25 dk Pomodoro`,
        {
            title: `✨ ${task.text} — Adım Adım Plan`,
            bullets: plan.steps,
            actionButton: {
                label: "📝 Bu Planı Görev Notuna Kaydet",
                onClick: (btn) => {
                    state.tasks = state.tasks.map(t => (
                        t.id === task.id ? { ...t, notes: planNotesText } : t
                    ));
                    saveState();
                    renderTasks();
                    btn.disabled = true;
                    btn.textContent = "✅ Görev Notuna Kaydedildi";
                    showToast("AI çalışma planı görevin notuna eklendi!");
                }
            }
        }
    );
}

// Akıllı öneri yanıtını sohbet penceresinde gösterir
function showAiRecommendations() {
    toggleAiPanel(true);
    const rec = buildSmartRecommendations();
    const bullets = rec.items.map((item, idx) => {
        const reasonStr = item.reasons.length > 0 ? item.reasons.join(", ") : "Planlı çalışma";
        return `${idx + 1}. [${item.task.course}] ${item.task.text} — ${reasonStr} (~${item.pomodoros} Pomodoro)`;
    });

    appendAiMessage("user", "Bugün önce hangi göreve çalışmalıyım?");
    appendAiMessage("assistant", rec.body, {
        title: rec.title,
        bullets,
        actionButton: rec.items.length > 0
            ? {
                label: `⏱️ 1. Görevle Odaklan (${rec.items[0].task.course})`,
                onClick: () => openFocusTimer(rec.items[0].task.id)
            }
            : null
    });
}

// Akademik özet yanıtını sohbet penceresinde gösterir
function showAiSummary() {
    toggleAiPanel(true);
    const summaryText = buildAcademicSummary();
    appendAiMessage("user", "Akademik durumumu özetle.");
    appendAiMessage("assistant", summaryText, { title: "📊 AkademiAI Dönem Özeti" });
}

// İsteğe bağlı Google Gemini API çağrısı (yalnızca kullanıcı kendi API anahtarını girerse)
async function queryGeminiIfConfigured(userPrompt) {
    if (!aiState.apiKey) return null;

    const compactTasks = state.tasks.slice(0, 15).map(t => ({
        baslik: t.text,
        ders: t.course,
        tur: (TASK_TYPES[t.type] && TASK_TYPES[t.type].label) || t.type,
        teslim: t.dueDate || "belirtilmedi",
        oncelik: t.priority,
        tamamlandi: t.completed
    }));

    const systemContext = [
        "Sen AkademiPlan öğrenci görev takip uygulamasının Türkçe konuşan Akıllı Akademik Asistanısın.",
        "Kısa, net, motive edici ve öğrencinin gerçek görev listesine dayalı yanıtlar ver.",
        `Bugünün tarihi: ${formatDateString(new Date())}`,
        `Öğrencinin görevleri: ${JSON.stringify(compactTasks)}`,
        `Öğrenci sorusu: ${userPrompt}`
    ].join("\n");

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(aiState.apiKey)}`;
    const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: systemContext }] }]
        })
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return reply ? reply.trim() : null;
}

// Yerel Akıllı Akademik Motor (API anahtarı olmadan her zaman %100 çevrimdışı/GitHub Pages uyumlu)
function generateLocalAiReply(userText) {
    const q = userText.toLocaleLowerCase("tr-TR");

    // 1. Eğer cümle görev ekleme komutu gibi görünüyorsa doğal dil ayrıştırıcıyı kullan
    if (/(ekle|olu[sş]tur|kaydet)\b/i.test(q) && q.split(/\s+/).length >= 3) {
        const parsed = parseNaturalLanguageTask(userText);
        if (parsed) {
            const created = addTask(parsed.text, parsed.course, parsed.type, parsed.dueDate, parsed.priority, parsed.notes);
            if (created) {
                const typeLabel = (TASK_TYPES[parsed.type] && TASK_TYPES[parsed.type].label) || "Ödev";
                const priLabel = (PRIORITIES[parsed.priority] && PRIORITIES[parsed.priority].label) || "Normal";
                return {
                    title: "✅ AI Komutundan Görev Oluşturuldu",
                    text: `"${created.text}" görevi otomatik ayrıştırılarak listeye eklendi.`,
                    bullets: [
                        `📚 Ders: ${created.course}`,
                        `📂 Tür: ${typeLabel} | Öncelik: ${priLabel}`,
                        `📅 Teslim: ${parsed.dateLabel}`
                    ]
                };
            }
        }
    }

    // 2. Geciken veya kurtarma planı soruları
    if (/(gecik|kurtar|acil|yakla[sş]|yetiş|yetis)/i.test(q)) {
        const active = state.tasks.filter(t => !t.completed);
        const overdue = active.filter(t => t.dueDate && getDaysDifference(t.dueDate) < 0);
        const urgent = active.filter(t => t.dueDate && getDaysDifference(t.dueDate) >= 0 && getDaysDifference(t.dueDate) <= 3);

        if (overdue.length === 0 && urgent.length === 0) {
            return {
                title: "✨ Acil Risk Bulunmuyor",
                text: "Şu anda gecikmiş veya 3 gün içinde teslimi olan acil bir görevin yok. Planlı devam edebilirsin!"
            };
        }

        const bullets = [
            ...overdue.map(t => `🚨 GECİKEN: [${t.course}] ${t.text} (${Math.abs(getDaysDifference(t.dueDate))} gün geçti)`),
            ...urgent.map(t => {
                const d = getDaysDifference(t.dueDate);
                return `⏰ ACİL: [${t.course}] ${t.text} (${d === 0 ? "Bugün son gün!" : `${d} gün kaldı`})`;
            })
        ];

        return {
            title: "🚨 Akademik Kurtarma Planı",
            text: "Önce gecikmiş ödevleri kısa 25 dk odak bloklarıyla kapatıp ardından yaklaşan teslimlere geçmelisin:",
            bullets
        };
    }

    // 3. Öncelik / ne çalışmalıyım soruları
    if (/([oö]ncelik|ne\s*[cç]al[ıi][sş]|hangisi|bug[uü]n\s*ne|plan\s*yap)/i.test(q)) {
        const rec = buildSmartRecommendations();
        return {
            title: rec.title,
            text: rec.body,
            bullets: rec.items.map((item, idx) => (
                `${idx + 1}. [${item.task.course}] ${item.task.text} (${item.reasons.join(", ") || "Planlı"})`
            ))
        };
    }

    // 4. Özet / istatistik / durum soruları
    if (/([oö]zet|durum|istatistik|kaç|kac|y[uü]zde|rapor)/i.test(q)) {
        return {
            title: "📊 Akademik Durum Özeti",
            text: buildAcademicSummary()
        };
    }

    // 5. Odaklanma / Pomodoro / motivasyon soruları
    if (/(odak|pomodoro|verim|tavsiye|motive|motivasyon|dikkat)/i.test(q)) {
        return {
            title: "⏱️ Verimli Çalışma Tavsiyesi",
            text: "En zorlandığın görevi 25 dakikalık tek bir Pomodoro bloğuna bölerek başla. Görev kartındaki saat (⏱️) butonuna tıklayıp zamanlayıcıyı başlatabilir, 5 dakikalık molada ekrandan uzaklaşarak zihnini tazeleyebilirsin."
        };
    }

    // 6. Belirli bir ders adı geçiyorsa o derse ait görevleri listele
    const matchedCourse = state.tasks
        .map(t => t.course)
        .find(c => c && q.includes(c.toLocaleLowerCase("tr-TR")));
    if (matchedCourse) {
        const courseTasks = state.tasks.filter(t => t.course === matchedCourse);
        return {
            title: `📚 ${matchedCourse} Dersi Görevleri`,
            text: `Bu ders için toplam ${courseTasks.length} kayıt bulundu:`,
            bullets: courseTasks.map(t => `${t.completed ? "✅" : "⏳"} ${t.text} (${t.dueDate || "Tarihsiz"})`)
        };
    }

    // 7. Genel yardımcı yanıt
    return {
        title: "🤖 AkademiAI Yardım",
        text: "Bana şu tür komutlar ve sorular yazabilirsin:",
        bullets: [
            "\"Bugün önce hangi göreve çalışmalıyım?\"",
            "\"Geciken ve acil görevlerim için kurtarma planı yap\"",
            "\"Akademik durumumu özetle\"",
            "\"Yarın için Matematik 1 ödevi yüksek öncelikle ekle\""
        ]
    };
}

// Sohbet formundan gönderilen soruyu işler
async function handleAiChatSubmit(rawInput) {
    const prompt = (rawInput || "").trim();
    if (!prompt || aiState.isBusy) return;

    appendAiMessage("user", prompt);
    aiState.isBusy = true;
    if (elements.aiChatSendBtn) {
        elements.aiChatSendBtn.disabled = true;
        elements.aiChatSendBtn.textContent = "...";
    }

    const thinkingNode = appendAiMessage("assistant", "Görevlerin analiz ediliyor...", { title: "✨ Düşünüyor" });

    try {
        let handled = false;
        if (aiState.apiKey && !/(ekle|olu[sş]tur|kaydet)\b/i.test(prompt)) {
            const cloudReply = await queryGeminiIfConfigured(prompt);
            if (cloudReply) {
                if (thinkingNode) thinkingNode.remove();
                appendAiMessage("assistant", cloudReply, { title: "✨ Gemini AI Yanıtı" });
                handled = true;
            }
        }

        if (!handled) {
            const localReply = generateLocalAiReply(prompt);
            if (thinkingNode) thinkingNode.remove();
            appendAiMessage("assistant", localReply.text, {
                title: localReply.title,
                bullets: localReply.bullets
            });
        }
    } catch (_) {
        const fallback = generateLocalAiReply(prompt);
        if (thinkingNode) thinkingNode.remove();
        appendAiMessage(
            "assistant",
            `${fallback.text}\n\n(Not: Harici API yanıt veremediği için yerleşik Akıllı Akademik Motor yanıtı gösterildi.)`,
            { title: fallback.title, bullets: fallback.bullets }
        );
    } finally {
        aiState.isBusy = false;
        if (elements.aiChatSendBtn) {
            elements.aiChatSendBtn.disabled = false;
            elements.aiChatSendBtn.textContent = "Gönder";
        }
    }
}

// Sayfadaki Doğal Dilden Görev Oluşturma formunu işler
function handleAiNaturalFormSubmit(rawCommand, selectedPriority = "auto") {
    const command = (rawCommand || "").trim();
    if (!command) {
        showToast("Lütfen AI için bir görev cümlesi yazın!");
        return;
    }

    const parsed = parseNaturalLanguageTask(command, selectedPriority);
    if (!parsed) return;

    const created = addTask(
        parsed.text,
        parsed.course,
        parsed.type,
        parsed.dueDate,
        parsed.priority,
        parsed.notes
    );
    if (!created) return;

    const typeInfo = TASK_TYPES[created.type] || TASK_TYPES.odev;
    const priInfo = PRIORITIES[created.priority] || PRIORITIES.medium;

    if (elements.aiInlineFeedback) {
        elements.aiInlineFeedback.hidden = false;
        elements.aiInlineFeedback.textContent = `✨ AI Ayrıştırdı ve Ekledi: "${created.text}" • 📚 ${created.course} • ${typeInfo.icon} ${typeInfo.label} • ${priInfo.icon} ${priInfo.label} • 📅 ${parsed.dateLabel}`;
    }

    confetti.burst(false);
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

        // Aksiyon Butonları Kapsayıcısı (AI Planla + Odaklan + Düzenle + Sil)
        const actionsDiv = document.createElement("div");
        actionsDiv.className = "task-actions";

        // AI Çalışma Planı Butonu
        const aiBtn = document.createElement("button");
        aiBtn.className = "ai-plan-btn";
        aiBtn.setAttribute("aria-label", "Bu görev için AI çalışma planı oluştur");
        aiBtn.title = "✨ AI Çalışma Planı Oluştur";
        aiBtn.textContent = "✨";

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

        actionsDiv.appendChild(aiBtn);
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

        // AI Planla butonuna tıklandıysa
        if (e.target.closest(".ai-plan-btn")) {
            openAiPlanForTask(taskId);
            return;
        }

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

    // ESC tuşuna basıldığında modalı veya AI panelini kapat, "/" tuşuyla arama kutusuna odaklan
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (elements.editModal.classList.contains("active")) {
                closeEditModal();
                return;
            }
            if (elements.aiPanel && !elements.aiPanel.hidden) {
                toggleAiPanel(false);
                return;
            }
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

    // AkademiAI Yapay Zekâ Asistanı Etkileşimleri
    if (elements.aiOpenBtn) {
        elements.aiOpenBtn.addEventListener("click", () => toggleAiPanel());
    }
    if (elements.aiChatToggleBtn) {
        elements.aiChatToggleBtn.addEventListener("click", () => toggleAiPanel());
    }
    if (elements.aiCloseBtn) {
        elements.aiCloseBtn.addEventListener("click", () => toggleAiPanel(false));
    }
    if (elements.aiRecommendBtn) {
        elements.aiRecommendBtn.addEventListener("click", showAiRecommendations);
    }
    if (elements.aiSummaryBtn) {
        elements.aiSummaryBtn.addEventListener("click", showAiSummary);
    }
    if (elements.aiNaturalForm) {
        elements.aiNaturalForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const selectedPri = elements.aiPrioritySelect ? elements.aiPrioritySelect.value : "auto";
            handleAiNaturalFormSubmit(elements.aiNaturalInput.value, selectedPri);
            elements.aiNaturalInput.value = "";
        });
    }
    if (elements.aiChatForm) {
        elements.aiChatForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const msg = elements.aiChatInput.value;
            elements.aiChatInput.value = "";
            handleAiChatSubmit(msg);
        });
    }
    elements.aiChipBtns.forEach(chip => {
        chip.addEventListener("click", () => {
            handleAiChatSubmit(chip.dataset.prompt || chip.textContent);
        });
    });
    if (elements.aiSettingsToggleBtn && elements.aiSettingsBar) {
        elements.aiSettingsToggleBtn.addEventListener("click", () => {
            elements.aiSettingsBar.hidden = !elements.aiSettingsBar.hidden;
            if (!elements.aiSettingsBar.hidden && elements.aiApiKeyInput) {
                elements.aiApiKeyInput.value = aiState.apiKey;
                elements.aiApiKeyInput.focus();
            }
        });
    }
    if (elements.aiSaveKeyBtn && elements.aiApiKeyInput) {
        elements.aiSaveKeyBtn.addEventListener("click", () => {
            const key = elements.aiApiKeyInput.value.trim();
            aiState.apiKey = key;
            if (key) {
                localStorage.setItem(AI_KEY_STORAGE, key);
                showToast("Gemini API anahtarı kaydedildi ✨");
            } else {
                localStorage.removeItem(AI_KEY_STORAGE);
                showToast("Yerel Akıllı Akademik Motor kullanılıyor.");
            }
            updateAiModeBadge();
            if (elements.aiSettingsBar) elements.aiSettingsBar.hidden = true;
        });
    }
    if (elements.aiClearKeyBtn) {
        elements.aiClearKeyBtn.addEventListener("click", () => {
            aiState.apiKey = "";
            localStorage.removeItem(AI_KEY_STORAGE);
            if (elements.aiApiKeyInput) elements.aiApiKeyInput.value = "";
            updateAiModeBadge();
            showToast("API anahtarı temizlendi; yerleşik AI motoru aktif.");
        });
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
    updateAiModeBadge();         // AI motor durum rozetini güncelle
    initEventListeners();        // Buton dinleyicilerini başlat
    renderTasks();               // Görevleri, sayaçları ve uyarıları ekrana çiz
});
