# 🎓 AkademiPlan — Öğrenci Akademik Görev & Ödev Takip Sistemi

**AkademiPlan**, öğrencilerin tüm akademik sorumluluklarını (ödevler, dönem projeleri, sınav hazırlıkları, laboratuvar raporları ve sunumlar) tek bir ekranda organize etmelerini, son teslim tarihlerini takip etmelerini ve başarı durumlarını canlı istatistiklerle görüntülemelerini sağlayan modern, duyarlı (responsive) ve tam ekran bir web uygulamasıdır.

---

## 📌 Projenin Amacı ve Çözdüğü Sorunlar

Öğrenciler dönem boyunca farklı derslerden çok sayıda ödev, proje ve sınav tarihiyle karşılaşırlar. Bu tarihlerin unutulması veya gecikmesi akademik başarıyı doğrudan olumsuz etkiler. **AkademiPlan** şu üç temel amaç doğrultusunda geliştirilmiştir:

1. **Akademik Görevleri Tek Merkezde Toplamak:** Dağınık notlar yerine tüm derslerin görevlerini tek bir arayüzde toplamak.
2. **Son Teslim Tarihlerini (Deadline) Takip Etmek:** Kalan günleri canlı hesaplayıp geciken ve yaklaşan ödevler için otomatik uyarılar üretmek.
3. **Akademik Başarı ve Tamamlanma Durumunu Görüntülemek:** Ödevlerin zamanında teslim edilip edilmediğini takip ederek öğrenciyi motive etmek.

---

## ✨ Öne Çıkan Özellikler

### 1. 📚 Akademik Görev Yönetimi
* **Ders Bilgisi:** Her görev için ders adı (*Matematik, Web Tasarımı, Fizik vb.*) tanımlanabilir.
* **Görev Türleri:** 📝 Ödev, 🚀 Dönem Projesi, 📖 Sınav Hazırlığı, 🔬 Laboratuvar/Rapor ve 🎤 Sunum.
* **Öncelik Seviyeleri:** 🔴 Yüksek Öncelik, 🟡 Normal Öncelik, 🟢 Düşük Öncelik.

### 2. 📅 Akıllı Son Teslim Tarihi (Deadline) Takibi
* Bugünün tarihine göre kalan günleri anlık olarak hesaplar:
  * 🚨 **"Bugün Son Gün!"** *(Kritik acil uyarı)*
  * ⏳ **"Yarın Son Gün"** *(Dikkat uyarısı)*
  * ⏰ **"X gün kaldı"** *(Normal kalan süre)*
  * ⚠️ **"Gecikti (X gün önce)"** *(Süresi dolmuş ödev vurgusu)*

### 3. 🚨 Akademik Uyarı ve Hatırlatma Merkezi
* Sayfanın üst kısmında dinamik olarak çalışan akıllı bildirim kutuları:
  * **Kırmızı Gecikme Kartı:** Teslim süresi geçen ödevleri listeler ve tek tıkla filtreleme sunar.
  * **Sarı Yaklaşan Teslim Kartı:** Önümüzdeki 3 gün içinde teslim edilmesi gerekenleri listeler.
  * **Yeşil Başarı Kartı:** Geciken veya acil ödev kalmadığında onay bildirimi verir.

### 4. 🏆 Zamanında Teslimat & Canlı İstatistik Paneli
* 4'lü canlı sayaç sistemi:
  * 🏆 **Zamanında Teslim:** Son teslim tarihinden önce veya gününde başarıyla tamamlanan ödevler.
  * ✅ **Toplam Biten:** Teslim edilen genel görev sayısı.
  * ⏳ **Devam Eden:** Bekleyen aktif akademik görevler.
  * ⚠️ **Geciken:** Teslim tarihi geçmiş görevler.
* **Akademik İlerleme Çubuğu:** Tamamlanma yüzdesini (`%75`) ve zamanında bitirme oranını yeşil gradyan animasyonuyla gösterir.

### 5. ✏️ Görev Düzenleme (In-place & Modal Edit)
* Yanlış yazılan bir görevi düzeltmek için kartın üzerindeki **✏️ Kalem butonuna** tıklayabilir veya başlığa **çift tıklayabilirsiniz**.
* Açılan modal penceresinden başlık, ders, tür, tarih ve öncelik güncellenebilir.

### 6. 🎉 Başarı Konfetisi Animasyonu
* Bir ödev başarıyla teslim edildiğinde ekranda renkli konfetiler patlar.
* Tüm görevler tamamlandığında (%100 başarı) ekstra **Mega Şampiyonluk Konfetisi** patlar.
* *Not:* Tamamen saf JavaScript ve HTML5 Canvas ile yazılmıştır; harici kütüphane veya internet gerektirmez.

### 7. 🌙 Karanlık Mod (Dark Mode)
* Sağ üst köşedeki Güneş/Ay butonuyla tek tıkla gece moduna geçiş yapılır. Tercih tarayıcı hafızasında saklanır.

### 8. 💾 LocalStorage Kalıcı Hafıza
* Sayfa yenilense veya tarayıcı kapatılsa bile tüm ödevler, tamamlanma durumları ve tema ayarı kaybolmaz.

### 9. 🛠️ Yönetim Paneli (Admin Panel — Tam CRUD)
* Üst menüdeki **"🛠️ Yönetim Paneli"** butonundan ulaşılabilen `admin.html` yönetim arayüzü:
  * **Dashboard:** Sol tarafta dikey navigasyon menüsü, 6'lı istatistik kartları (dinamik toplam kayıt sayısı dahil), son eklenen 5 kayıt listesi ve **"← Ana Siteye Dön"** butonu.
  * **Veri Ekleme (Create):** Zorunlu alan kontrollü 7 alanlı kayıt formu (Başlık, Ders Adı, Görev Türü, Son Teslim Tarihi, Öncelik, Tamamlanma Durumu, Akademik Açıklama/Not).
  * **Veri Listeleme (Read):** Benzersiz ID sütunlu veri tablosu, ID/başlık/ders/not üzerinden canlı arama ve tür/durum filtreleme.
  * **Veri Güncelleme (Update):** Satırdaki **✏️ Düzenle** butonuna basıldığında mevcut verilerin forma aktarılması ve hem tabloya hem ana siteye yansıtılması.
  * **Veri Silme (Delete):** **🗑️ Sil** butonuna basıldığında kullanıcı onay modalı ile hem yönetim panelinden hem ana siteden kalıcı silme.

### 10. ✨ AkademiAI — Yapay Zekâ Destekli Çalışma Asistanı
* **Doğal Dilden Görev Oluşturma:** *"Yarın için Fizik 1 vize tekrarını yüksek öncelikle ekle"* gibi doğal Türkçe cümlelerden başlık, ders, tür, tarih, öncelik ve başlangıç notunu otomatik ayrıştırıp görevi oluşturur.
* **Akıllı Çalışma Önceliği Önerisi (🧠 Bugün Ne Çalışmalıyım?):** Görevleri gecikme durumu, kalan gün, öncelik ve görev türüne göre puanlayarak en acil 3 görevi nedenleriyle önerir.
* **Görev Bazlı AI Çalışma Planı (✨):** Her görev kartındaki **✨** butonuna basıldığında o ödev/proje/sınava özel 4 adımlı çalışma planı ve tahmini Pomodoro süresi üretir; tek tıkla görev notuna kaydeder.
* **AI Sohbet & Akademik Özet (💬 / 📊):** Öğrencinin görev verilerini analiz ederek durum özeti, kurtarma planı ve çalışma tavsiyeleri verir. İsteğe bağlı olarak kullanıcı kendi Google Gemini API anahtarını girerek canlı Gemini modeliyle de sohbet edebilir (anahtar olmadan yerleşik Akıllı Akademik Motor her zaman çalışır).

---

## 📁 Proje Dosya Yapısı

```
WEB ARAYUZ/
│
├── index.html        # Ana kullanıcı arayüzü (öğrenci görev takibi, AkademiAI, kare filtre paneli, Pomodoro)
├── admin.html        # Yönetim paneli (Dashboard, sol dikey menü, CRUD formu ve veri tablosu)
├── style.css         # Modern CSS3 stilleri, CSS değişkenleri, Dark Mode, Admin Panel, AI Drawer ve responsive kurallar
├── script.js         # Ana site mantığı, AkademiAI motoru, tarih algoritması, konfeti, Pomodoro ve LocalStorage
├── admin.js          # Yönetim paneli mantığı (CRUD, doğrulama, tablo arama, onaylı silme, Dashboard)
├── README.md         # Proje tanıtım ve kullanım kılavuzu
└── ai-log.md         # Yapay zeka ile geliştirme süreci ve final AI özellik günlüğü
```

---

## 🛠️ Kullanılan Teknolojiler

| Teknoloji | Açıklama |
| :--- | :--- |
| **HTML5** | Anlamsal etiketler (`<main>`, `<header>`, `<nav>`, `<section>`, `<dialog>`), Form kontrolleri ve Canvas API |
| **CSS3** | CSS Değişkenleri (`:root`), Flexbox, CSS Grid, `@keyframes` animasyonları, `backdrop-filter` ve Medya Sorguları |
| **Vanilla JavaScript (ES6+)** | Sınıflar (`class ConfettiEngine`), Olay Yetkilendirmesi (Event Delegation), Tarih hesaplama mantığı ve LocalStorage API |
| **Google Fonts** | Plus Jakarta Sans tipografisi |

---

## 🚀 Kurulum ve Çalıştırma

Projeyi çalıştırmak için hiçbir sunucuya, paket yöneticisine (npm/yarn) veya kuruluma gerek yoktur:

1. Proje klasörünü bilgisayarınıza indirin veya açın.
2. `index.html` dosyasına **çift tıklayarak** herhangi bir modern web tarayıcısında (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari) açın.
3. Uygulama otomatik olarak örnek akademik görevlerle dolu şekilde açılacaktır.

---

## ⌨️ Kısayollar ve İpuçları

* **Görevi Hızlıca Düzenlemek:** Görev başlığına **çift tıklayın**.
* **Düzenleme Modalı Kapatma:** Klavyeden `ESC` tuşuna basın veya pencere dışına tıklayın.
* **Hızlı Görev Ekleme:** Görev metnini yazdıktan sonra doğrudan `Enter` tuşuna basın.
* **Örnekleri Geri Getirme:** Araç çubuğundaki **"📋 Örnekleri Yükle"** butonuna basarak örnek görevleri sıfırlayabilirsiniz.

---

## 📄 Lisans

Bu proje bir eğitim ve öğrenci asistanı arayüzü çalışması olup herkesin serbestçe öğrenmesi, geliştirmesi ve kullanması için açıktır.









**AkademiPlan – Akademik Görev ve Ödev Takibi (ARAMA-FİLTRELEME-SIRALAMA GÖREVİNİN EKLENMESİ)**

Proje Hakkında

AkademiPlan, öğrencilerin derslerine ait ödevlerini, projelerini, sınavlarını ve diğer akademik görevlerini düzenli şekilde takip edebilmeleri için geliştirilmiş bir web uygulamasıdır.

Uygulamanın amacı, öğrencilerin görevlerini son teslim tarihlerine göre planlamalarına ve zamanında tamamlamalarına yardımcı olmaktır.

Projenin Özellikleri

- Yeni görev ve ödev ekleme.
- Görevleri tamamlandı olarak işaretleme.
- Görevleri silme.
- Görevleri düzenleme.
- Teslim tarihlerini takip etme.
- Öncelik belirleme.
- Geciken görevleri görüntüleme.
- Yaklaşan teslim tarihlerini gösterme.
- Tamamlanan görevleri ayrı görüntüleme.
- Arama özelliği ile görev veya ders adına göre arama yapma.
- Tür filtreleme (Ödev, Proje, Sınav, Rapor ve Sunum).
- Derslere göre filtreleme.
- Öncelik durumuna göre filtreleme.
- Görevleri farklı sıralama seçenekleriyle listeleme.
- Akademik tamamlanma durumunu ve istatistikleri görüntüleme.

Kullanılan Teknolojiler

- HTML
- CSS
- JavaScript
- Local Storage

Nasıl Çalıştırılır?

1. Proje dosyaları bilgisayara indirilir.
2. Proje klasörü açılır.
3. "index.html" dosyası tarayıcıda çalıştırılır.
4. Uygulama üzerinden yeni görevler eklenebilir ve mevcut görevler takip edilebilir.

Projenin Amacı

Bu proje, öğrencilerin akademik sorumluluklarını daha kolay takip etmelerini sağlamak ve zaman yönetimlerini geliştirmelerine yardımcı olmak amacıyla hazırlanmıştır.

Geliştirici

Bilgisayar Programcılığı Öğrencisi

