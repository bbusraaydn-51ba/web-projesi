# AI Log Dosyası (`ai-log.md`)

**Proje:** AkademiPlan — Üniversite Öğrencileri İçin Akademik Görev & Ödev Takip Sistemi  
**Geliştirici:** Öğrenci (`bbusraaydn-51ba`)  
**Kullanılan Yapay Zekâ Aracı:** Google DeepMind Antigravity (Gemini)  
**Son Güncelleme:** 1 Ocak 2027 (Final Ödevi — Yapay Zekâ Özelliği Entegrasyonu)  

---

## 🎯 Final Ödevi: Yapay Zekâ Destekli Özellik Ekleme ve Yayınlama

### 12. Düzenleme: Üst Kare Kontrol Paneli & Kompakt Uyarı Çipleri (24 Aralık 2026)

**Yapay Zekâya Sorduğum Soru:**  
Arama, filtreleme ve sıralama kısımlarını kare şeklinde üst tarafa daha düzenli yerleştirip, sayfanın ortasında büyük yer kaplayan "Dikkat" uyarı kısmını küçülterek daha uygun bir konuma taşıyabilir misin?

**Yapay Zekânın Verdiği Cevap:**  
* Arama, sıralama, durum, görev türü, ders ve öncelik filtreleri ilerleme çubuğunun hemen altına 2×2 **kare kontrol ızgarası** (`.control-hub-card` / `.control-square-grid`) içine taşındı.
* Büyük uyarı kutuları küçültülerek sayfa başlığının sağ tarafına kompakt **`.alert-mini-chip`** rozetleri olarak yerleştirildi.

**Bu Cevabı Nasıl Kullandım?**  
Kullanıcıların sayfa açılır açılmaz hem görevleri kolayca arayabilmesini hem de üstteki küçük uyarı çipleriyle geciken/yaklaşan görevleri tek tıkla filtreleyebilmesini sağladım.

---

### 13. Final Ödevi: "AkademiAI" Yapay Zekâ Destekli Çalışma Asistanının Eklenmesi (1 Ocak 2027)

**Kullanılan Yapay Zekâ Aracı:**  
Proje geliştirme sürecinde **Google DeepMind Antigravity (Gemini)** yapay zekâ asistanından yararlanılmıştır.

**Yapay Zekâya Sorduğum Soru:**  
Dönem boyunca geliştirdiğimiz AkademiPlan web projesine konusuna uygun, çalışır durumda yapay zekâ destekli yeni bir özellik (AI chatbot, akıllı öneri sistemi, içerik/plan oluşturucu) eklemek, `ai-log.md` dosyasını güncellemek ve projeyi GitHub Pages üzerinde yayınlamaya hazır hale getirmek istiyorum. Backend kullanmadan GitHub Pages'te sorunsuz çalışacak şekilde nasıl bir yapay zekâ özelliği ekleyebiliriz?

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, projenin öğrenci akademik görev takibi konusuyla birebir örtüşen, hem sunucusuz (GitHub Pages uyumlu) hem de istenirse Google Gemini API'ye bağlanabilen **4 yetenekli "AkademiAI Akıllı Çalışma Asistanı"** modülünü tasarlayıp kodladı:

1. **Doğal Dilden Görev Oluşturucu (`parseNaturalLanguageTask`):**  
   Öğrencinin yazdığı tek bir Türkçe cümleden (*"Yarın için Fizik 1 vize tekrarını yüksek öncelikle ekle"* gibi) görev başlığını, ders adını, görev türünü (Ödev/Proje/Sınav/Rapor/Sunum), son teslim tarihini (*bugün, yarın, X gün sonra, haftaya, tarih formatları*) ve öncelik derecesini otomatik ayrıştırarak görev oluşturur ve başlangıç çalışma notu ekler.
2. **Akıllı Çalışma Öncelik Önerisi (`computeTaskUrgencyScore` & `buildSmartRecommendations`):**  
   Aktif görevleri gecikme günü, teslim tarihine kalan gün, öncelik seviyesi, görev türü ağırlığı ve odaklanma seansı sayısına göre puanlayarak *"Bugün Önce Hangisine Çalışmalısın?"* sorusuna gerekçeleriyle birlikte ilk 3 öncelikli çalışma planını üretir ve tek tıkla Pomodoro odak zamanlayıcısını başlatır.
3. **Görev Bazlı AI Çalışma Planı Oluşturucu (`buildStudyPlanData` & `openAiPlanForTask`):**  
   Her görev kartındaki **✨ AI** butonuna basıldığında görevin türüne ve dersine özel 4 adımlı çalışma planı ile tahmini Pomodoro süresini oluşturur ve **"📝 Bu Planı Görev Notuna Kaydet"** butonuyla doğrudan görev kaydına işler.
4. **AkademiAI Sohbet Asistanı (`#aiPanel` & İsteğe Bağlı Gemini API):**  
   Sağ üst menüdeki **✨ AkademiAI** butonundan açılan sohbet penceresi; öğrencinin kendi görev verileri üzerinde *"Gecikenleri kurtar"*, *"Akademik özet çıkar"*, *"Ders bazlı durumumu göster"* gibi sorularını yanıtlar. Ayrıca ayarlar kısmından kullanıcı kendi Gemini API anahtarını girerse canlı `gemini-2.0-flash` modeliyle de yanıt üretebilir; anahtar girilmediğinde yerleşik akıllı motor her zaman kesintisiz çalışır.

**Yapay Zekâdan Nasıl Yararlandım?**  
* Uygulamanın arayüz bileşenlerini (`index.html`), modern mor-indigo AI tasarımlarını (`style.css`) ve Türkçe doğal dil ayrıştırma, risk puanlama, sohbet yönetimi algoritmalarını (`script.js`) yapay zekâ desteğiyle geliştirdim.
* Tüm verilerin `localStorage` ile kalıcı olmasını ve GitHub Pages gibi statik bir ortamda API anahtarı sızdırmadan güvenli ve çalışır durumda kalmasını doğruladım.
* Projenin tüm dokümantasyonunu (`README.md` ve `ai-log.md`) final ödevi gereksinimlerine uygun şekilde güncelledim.

**Sonuç:**  
AkademiPlan projesi; temel görev takibi, yönetim paneli (CRUD), arama/filtreleme/sıralama, odak zamanlayıcı ve **AkademiAI Akıllı Çalışma Asistanı** ile tam donanımlı, yapay zekâ destekli bir web uygulamasına dönüştürülmüştür.

---

### 14. AkademiAI Öncelik Seçimi ve Türkçe Doğal Dil Başlık İyileştirmesi (1 Ocak 2027)

**Yapay Zekâya Sorduğum Soru:**  
Yapay zekâ ile görev eklerken (*ör. "6 Ocak proje ödevi"*) yanından manuel öncelik seçebileceğim bir alan da olsun; ayrıca önceliği elle cümle içinde yazdığımda bu kelimeler görev adına eklenmesin.

**Yapay Zekânın Verdiği Cevap:**  
* AI görev ekleme çubuğuna **🤖 Öncelik: Otomatik (AI)**, **🔴 Yüksek**, **🟡 Normal** ve **🟢 Düşük** seçeneklerini sunan `#aiPrioritySelect` açılır listesi eklendi.
* `parseNaturalLanguageTask` fonksiyonundaki Türkçe karakter sınırları (`hasPhrase`, `stripPhrase`) güncellenerek cümlede geçen *"yüksek"*, *"öncelik yüksek"*, *"normal"*, *"düşük"*, *"acil"*, *"tarihli"* gibi ifadelerin görev başlığına karışması engellendi.

**Sonuç:**  
Kullanıcı ister yapay zekânın otomatik tespitini kullanabilir ister önceliği seçiciden belirleyebilir; görev isimleri ise her iki durumda da temiz ve düzenli oluşturulur.

---

## 📜 Önceki Geliştirme Aşamaları Özeti

### 1. Giriş: Temel Kodların Birleştirilmesi ve Hataların Giderilmesi (5 Kasım 2026)
* **Soru:** Temel HTML, CSS ve JS (`gorevEkle`) kodlarındaki hataları giderip birleştirme.
* **Yapılanlar:** `<html lang="tr">` etiketi, buton `onclick` tetikleyicisi ve `script.js` dosya yolu düzeltilerek ilk çalışan yapı kuruldu.

### 2. Kodların Profesyonelleştirilmesi ve LocalStorage Entegrasyonu
* **Yapılanlar:** Durum odaklı (State-Driven) mimari, `localStorage` kalıcı hafıza, Event Delegation ve Toast bildirimleri eklendi.

### 3. Tam Ekran Web Uygulaması Düzenine Geçiş
* **Yapılanlar:** Sabit üst menü (Top Navbar), geniş çalışma alanı ve mobil uyumlu responsive tasarım uygulandı.

### 4. Kategori, Öncelik ve Karanlık Mod (Dark Mode) Eklenmesi
* **Yapılanlar:** Renkli rozetler, 3 seviyeli öncelik derecesi, canlı ilerleme çubuğu ve karanlık/aydınlık tema geçişi eklendi.

### 5. Akademik Takip Sistemine (AkademiPlan) Uyarlanması
* **Yapılanlar:** Ders adı, akademik görev türleri (Ödev, Proje, Sınav, Rapor, Sunum) ve kalan gün/gecikme hesaplayıcı geliştirildi.

### 6. Gerçekçi Örnek Verilerin Eklenmesi
* **Yapılanlar:** Bugünün tarihine göre dinamik örnek akademik görevler (`generateSampleTasks`) ve "Örnekleri Yükle" butonu eklendi.

### 7. Görev Düzenleme Modalı ve Başarı Konfetisi
* **Yapılanlar:** Çift tıklama/kalem ikonuyla açılan düzenleme modalı ve saf HTML5 Canvas konfeti motoru (`ConfettiEngine`) eklendi.

### 8. Geciken ve Süresi Yaklaşan Ödevler İçin Akıllı Uyarılar
* **Yapılanlar:** Gecikmiş ve teslim süresi yaklaşan ödevler için otomatik uyarılar ve hızlı filtreleme eklendi.

### 9. Zamanında Teslim İstatistikleri ve Kod İçi Dokümantasyon
* **Yapılanlar:** `isDeliveredOnTime(task)` algoritması, 4'lü istatistik kartları ve HTML/CSS/JS dosyalarına kapsamlı Türkçe açıklamalar eklendi.

### 10. Arama, Filtreleme, Sıralama ve Odaklanma Zamanlayıcısı (10-11 Aralık 2026)
* **Yapılanlar:** Görev/ders arama (`/` kısayolu), ders/öncelik/tür filtreleri, çoklu sıralama seçenekleri ve görev bazlı Pomodoro Odaklanma Zamanlayıcısı eklendi.

### 11. Yönetim Paneli (Admin Panel) ve Tam CRUD Sistemi (24 Aralık 2026)
* **Yapılanlar:** Sol dikey navigasyon menülü Dashboard (`admin.html` & `admin.js`), 6'lı istatistik kartları, zorunlu alan kontrollü 7 alanlı form, benzersiz ID'li ve aramalı tablo, güncelleme, onaylı silme ve `localStorage` üzerinden ana siteyle canlı senkronizasyon eklendi.
