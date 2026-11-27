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
        completedAt: task.completedAt || (task.completed ? task.createdAt || new Date().toISOString() : null)
    })),
    statusFilter: "all",           // Aktif durum filtresi (all, active, urgent, overdue, completed)
    typeFilter: "all",             // Aktif tür filtresi (all, odev, proje, sinav vb.)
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
    modalCloseBtn: document.getElementById("modalKapatBtn"),
    modalCancelBtn: document.getElementById("modalIptalBtn"),

    // Konfeti Çizim Alanı
    confettiCanvas: document.getElementById("confettiCanvas")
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
                priority: elements.editOncelikSelect.value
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

// Yeni bir akademik görev ekler
function addTask(title, course, type, dueDate, priority) {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
        showToast("Lütfen bir ödev/proje başlığı yazın!");
        return;
    }

    const newTask = {
        id: "task_" + Date.now(),
        text: trimmedTitle,
        course: course.trim() || "Genel Ders",
        type: type || "odev",
        dueDate: dueDate || "",
        priority: priority || "medium",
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
// 11. AKADEMİK UYARI VE BİLDİRİM KARTLARI (ALERTS RENDER)
// ============================================================================

// Geciken ve süresi yaklaşan ödevleri analiz edip üst kısımdaki uyarı kutularını oluşturur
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

    // 1. Kırmızı Gecikme Uyarısı Kartı
    if (overdueList.length > 0) {
        const dangerBox = document.createElement("div");
        dangerBox.className = "alert-box alert-danger";

        let itemsHtml = overdueList.map(task => {
            const diff = Math.abs(getDaysDifference(task.dueDate));
            return `<li><strong>${task.text}</strong> (${task.course} - <em>${diff} gün gecikti</em>)</li>`;
        }).join("");

        dangerBox.innerHTML = `
            <div class="alert-box-content">
                <span class="alert-box-icon">🚨</span>
                <div class="alert-box-text">
                    <h4>Dikkat: ${overdueList.length} Adet Ödevin Son Teslim Tarihi Geçti!</h4>
                    <p>Aşağıdaki akademik görevlerin teslim süresi dolmuştur; lütfen en kısa sürede tamamlayınız:</p>
                    <ul class="alert-items-list">${itemsHtml}</ul>
                </div>
            </div>
            <button class="alert-action-btn" type="button" onclick="setStatusFilter('overdue')">Gecikenleri Göster</button>
        `;
        elements.alertsContainer.appendChild(dangerBox);
    }

    // 2. Sarı/Turuncu Yaklaşan Teslimat Uyarısı Kartı
    if (upcomingList.length > 0) {
        const warningBox = document.createElement("div");
        warningBox.className = "alert-box alert-warning";

        let itemsHtml = upcomingList.map(task => {
            const diff = getDaysDifference(task.dueDate);
            const timeText = diff === 0 ? "🔥 Bugün Son Gün!" : (diff === 1 ? "⏳ Yarın Son Gün" : `⏰ ${diff} gün kaldı`);
            return `<li><strong>${task.text}</strong> (${task.course} - <strong>${timeText}</strong>)</li>`;
        }).join("");

        warningBox.innerHTML = `
            <div class="alert-box-content">
                <span class="alert-box-icon">⏰</span>
                <div class="alert-box-text">
                    <h4>Hatırlatma: ${upcomingList.length} Görevin Teslim Süresi Çok Yaklaştı!</h4>
                    <p>Önümüzdeki birkaç gün içinde teslim edilmesi gereken akademik görevleriniz:</p>
                    <ul class="alert-items-list">${itemsHtml}</ul>
                </div>
            </div>
            <button class="alert-action-btn" type="button" onclick="setStatusFilter('urgent')">Yaklaşanları Göster</button>
        `;
        elements.alertsContainer.appendChild(warningBox);
    }

    // 3. Eğer geciken veya yaklaşan ödev yoksa yeşil başarı kutusu göster
    if (overdueList.length === 0 && upcomingList.length === 0 && activeTasks.length > 0) {
        const successBox = document.createElement("div");
        successBox.className = "alert-box alert-success";
        successBox.innerHTML = `
            <div class="alert-box-content">
                <span class="alert-box-icon">✨</span>
                <div class="alert-box-text">
                    <h4>Tüm Teslimler Kontrol Altında!</h4>
                    <p>Şu anda süresi yaklaşan veya gecikmiş acil bir akademik göreviniz bulunmuyor. Harika bir planlama!</p>
                </div>
            </div>
        `;
        elements.alertsContainer.appendChild(successBox);
    }
}

// ============================================================================
// 12. ANA ARAYÜZ ÇİZİM FONKSİYONU (RENDER TASKS)
// ============================================================================

// Filtreleri uygulayan, görev kartlarını oluşturan ve istatistikleri güncelleyen ana render motoru
function renderTasks() {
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

        const li = document.createElement("li");
        li.className = `task-item ${task.completed ? "completed" : ""} ${deadlineInfo.isOverdue ? "is-overdue" : ""}`;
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

        contentDiv.appendChild(titleSpan);
        contentDiv.appendChild(badgesContainer);

        // Aksiyon Butonları Kapsayıcısı (Düzenle + Sil)
        const actionsDiv = document.createElement("div");
        actionsDiv.className = "task-actions";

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

    // ESC tuşuna basıldığında modalı kapat
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && elements.editModal.classList.contains("active")) {
            closeEditModal();
        }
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
