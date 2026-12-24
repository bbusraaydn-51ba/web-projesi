# AI Log Dosyası

**Tarih:** 5 Kasım 2026  
**Görev:** Üniversite Öğrencileri İçin Akademik Görev & Ödev Takip Uygulaması (**AkademiPlan**)  
**Geliştirici:** Öğrenci  
**Yapay Zekâ Asistanı:** Google DeepMind Antigravity / Gemini  

---

### 1. Giriş: Temel Kodların Birleştirilmesi ve Hataların Giderilmesi

**Yapay Zekâya Sorduğum Soru:**  
Elimde temel bir JavaScript görev ekleme kodu (`gorevEkle`), pembe arka planlı bir CSS kodu ve HTML yapısı var. Bu kodları birleştirmek ve eksiksiz çalışır hale getirmek istiyorum. Kodlarımdaki hatalar nelerdir ve nasıl birleştirebilirim?

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, kodları inceleyerek HTML dosyasında 3 temel hata tespit etti:
1. `<html lang="tr"` etiketinin kapanış parantezinin (`>`) eksik olduğunu,
2. Buton etiketinde tıklanma olayının (`onclick="gorevEkle()"`) tanımlanmadığını,
3. Script etiketinde yazım hatası (`/sccript.js`) ve yerel yol hatası bulunduğunu açıkladı.  
Bu hataları gidererek `index.html`, `style.css` ve `script.js` dosyalarını hatasız bir şekilde birbirine bağladı.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın tespit ettiği yazım ve sözdizimi hatalarını düzelttim. Kod parçalarını ayrı dosyalara bölerek projemi ilk kez tarayıcıda çalışır duruma getirdim.

**Sonuç:**  
HTML, CSS ve JavaScript kodları başarıyla entegre edildi; görev yazıp ekleme, üzerini çizme ve silme işlevleri çalışır hale geldi.

---

### 2. Kodların Profesyonelleştirilmesi ve LocalStorage Entegrasyonu

**Yapay Zekâya Sorduğum Soru:**  
Bu kodları daha profesyonel yap. Kod yapısını ve kullanıcı deneyimini nasıl modern standartlara taşıyabilirim?

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, basit DOM manipülasyonu yerine kurumsal standartlarda bir web uygulaması mimarisi önerdi:
* **State-Driven (Durum Odaklı) Mimari:** Görevlerin nesne dizisi olarak (`tasks = [{id, text, completed}]`) tutulması.
* **LocalStorage (Kalıcı Hafıza):** Sayfa yenilendiğinde görevlerin kaybolmaması için tarayıcı belleğinin kullanılması.
* **Modern UI/UX:** `Plus Jakarta Sans` yazı tipi, özel SVG ikonlar, modern özel checkbox ve tarayıcının eski `alert()` penceresi yerine modern Toast bildirim balonu.
* **Olay Yetkilendirmesi (Event Delegation):** Performansı artırmak için tek bir dinleyici üzerinden liste kontrolü.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın hazırladığı modern kod yapısını projeme aktardım. Böylece sayfa yenilendiğinde görevlerin silinmesi sorununu çözdüm ve projeme modern bir kurumsal görünüm kazandırdım.

**Sonuç:**  
Kalıcı hafızaya sahip, yüksek performanslı ve modern tasarıma sahip bir yapılacaklar listesi elde edildi.

---

### 3. Tam Ekran Web Uygulaması Düzenine Geçiş

**Yapay Zekâya Sorduğum Soru:**  
Bu kod tam ekran olsun. Küçük bir kutu yerine gerçek bir web uygulaması gibi tüm ekrana yayılmasını istiyorum.

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, sayfanın ortasındaki 480px'lik dar kart sınırlamasını kaldırdı. Notion, Todoist ve Linear gibi SaaS araçlarının kullandığı tam ekran dashboard düzenine geçiş sağladı:
* En üste sabitlenen tam genişlikte bir üst çubuk (Top Navbar),
* Geniş ve ferah bir görev giriş kutusu,
* Filtre sekmeleri, sayaç ve temizleme butonunu içeren yatay bir araç çubuğu (Toolbar),
* Ekran küçüldüğünde mobille uyum sağlayan responsive (duyarlı) yapı kurdu.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın tam ekran CSS ve HTML düzenini projeme uyguladım. Arayüzün küçük bir ödev kutucuğundan profesyonel bir web paneline dönüşmesini sağladım.

**Sonuç:**  
Tüm tarayıcı penceresini verimli bir şekilde kullanan, modern ve tam ekran bir web arayüzü oluşturuldu.

---

### 4. Kategori, Öncelik ve Karanlık Mod (Dark Mode) Eklenmesi

**Yapay Zekâya Sorduğum Soru:**  
Kategori ve öncelik seviyelerini de ekle. Ayrıca arayüzü zenginleştirmek için başka ne yapabiliriz?

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ şu özellikleri sisteme entegre etti:
* **Renkli Kategori Sistemi:** Görev eklerken kategori seçimi ve kategoriye göre filtreleme butonları.
* **Öncelik Seviyeleri:** 🔴 Yüksek, 🟡 Normal ve 🟢 Düşük aciliyet dereceleri ve renkli rozetler.
* **Canlı İlerleme Çubuğu (Progress Bar):** Görevlerin tamamlanma yüzdesini gösteren animasyonlu çubuk.
* **Karanlık Mod (Dark Mode):** Sağ üst köşeye Güneş/Ay butonu ekleyerek tek tıkla gece moduna geçiş ve bu tercihi LocalStorage'da saklama.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın önerilerini projeme ekledim. Kategori hap butonlarıyla filtreleme yapabilmeyi ve gece çalışırken gözü yormayan karanlık modu aktif hale getirdim.

**Sonuç:**  
Kategori ve öncelik rozetleriyle zenginleştirilmiş, karanlık mod destekli ve tamamlama yüzdesini gösteren güçlü bir görev yöneticisi ortaya çıktı.

---

### 5. Projenin Üniversite Öğrencilerinin Akademik Takip Sistemine Uyarlanması

**Yapay Zekâya Sorduğum Soru:**  
Öğrencilerin akademik görevlerini tek bir yerde toplamak, ödev ve projelerin son teslim tarihlerini takip etmelerini sağlamak ve görevlerin tamamlanma durumunu görüntülemek projemin asıl amacı. Sen sistemi bu hedeflere göre ayarla.

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, projeyi genel bir To-Do listesinden çıkarıp **"AkademiPlan — Öğrenci Akademik Görev & Ödev Takip Sistemi"**ne dönüştürdü:
* **Ders Adı Alanı:** Görevlere ders adı tanımlama (*Matematik, Web Tasarımı vb.*).
* **Akademik Görev Türleri:** 📝 Ödev, 🚀 Dönem Projesi, 📖 Sınav Hazırlığı, 🔬 Rapor/Laboratuvar ve 🎤 Sunum.
* **Son Teslim Tarihi (Deadline) Motoru:** Tarih seçici ekleyip bugünün tarihiyle kıyaslayan algoritma geliştirdi (`🚨 Bugün Son Gün!`, `⏳ Yarın Son Gün`, `📅 X gün kaldı`, `⚠️ Gecikti`).
* **Akademik İlerleme Çubuğu:** `% Teslim Edildi` durumunu hesaplayan sisteme dönüştürdü.

**Bu Cevabı Nasıl Kullandım?**  
Projemin kapsamını yapay zekânın bu kurgusuna göre netleştirdim. Böylece arayüzüm tam olarak bir üniversite öğrencisinin ödev ve sınav ihtiyaçlarına hizmet eden akademik bir asistana dönüştü.

**Sonuç:**  
Öğrencilerin ders ödevlerini, projelerini ve son teslim tarihlerini takip edebileceği amaca yönelik eksiksiz bir akademik platform kuruldu.

---

### 6. Tarayıcı Arayüzünün Gerçekçi Örnek Verilerle Doldurulması

**Yapay Zekâya Sorduğum Soru:**  
Artık kod tamam gibi. Tarayıcıdaki kısmı örnek verilerle dolduralım, ilk açılışta boş görünmesin.

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, bugünün tarihini baz alan dinamik bir örnek veri fonksiyonu (`generateSampleTasks`) yazdı:
* 3 gün sonrası için bir dönem projesi,
* Gecikmiş kırmızı uyarıyı göstermek için 2 gün önceye ait bir veritabanı ödevi,
* Acil durumu göstermek için "Bugün Son Gün" olan bir matematik ödevi,
* Tamamlanmış durumu göstermek için teslim edilmiş bir yazılım raporu,
* Sınav hazırlığı ve sunum görevleri ekledi.  
Ayrıca silinse bile tek tıkla geri getiren **"📋 Örnekleri Yükle"** butonunu araç çubuğuna ekledi.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın yazdığı örnek veri üretecini projeye entegre ettim. Böylece öğretmenlerime veya jüriye projeyi sunarken tüm özellikleri (gecikme, son gün, tamamlandı) anında dolu halde gösterme imkanı kazandım.

**Sonuç:**  
Uygulama ilk açıldığında tüm işlevleri canlı olarak sergileyen gerçekçi akademik verilerle donatıldı.

---

### 7. Görev Düzenleme Modalı ve Tamamlama Konfeti Animasyonu

**Yapay Zekâya Sorduğum Soru:**  
Görev yanlış yazıldığında düzeltsin, bir de başarı ile bitirdiği görevlerde ekranda konfeti patlasın.

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ iki önemli kullanıcı deneyimi geliştirmesi yaptı:
1. **Görev Düzenleme Modalı:** Her kartın yanına ✏️ Kalem ikonu ekledi ve başlığa çift tıklama özelliği getirdi. Açılan modal pencerede başlık, ders adı, tür, tarih ve öncelik alanlarının güncellenip kaydedilmesini sağladı.
2. **Saf JS Konfeti Motoru:** Hiçbir harici kütüphane kullanmadan HTML5 Canvas üzerinde fizik kurallarıyla çalışan akıcı bir konfeti animasyonu (`ConfettiEngine`) kodladı. Görev bitince konfeti fırlatıldı; tüm görevler bittiğinde ise mega kutlama konfetisi patlatıldı.

**Bu Cevabı Nasıl Kullandım?**  
Hatalı girilen ödev bilgilerinin silinip baştan yazılması yerine düzenlenebilmesini sağladım. Görev tamamlandığında patlayan konfetiyle kullanıcıya psikolojik bir tamamlama ödülü ve motivasyon kazandırdım.

**Sonuç:**  
Düzenleme modalı ile hata düzeltme imkânı sağlandı ve görev tamamlama işlemi eğlenceli bir konfeti animasyonuyla ödüllendirildi.

---

### 8. Geciken ve Süresi Yaklaşan Ödevler İçin Akıllı Uyarı Merkezi

**Yapay Zekâya Sorduğum Soru:**  
Geciken ve süresi yaklaşan ödevler için de bir uyarı versin.

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, sayfanın üstüne **Akademik Uyarı ve Bildirim Merkezi** ekledi:
* **Kırmızı Alarm Kutusu (🚨 Gecikenler):** Teslim tarihi geçmiş ödevlerin isimlerini, derslerini ve kaç gün önce geciktiğini listeleyen uyarı kutusu ve "Gecikenleri Göster" butonu.
* **Turuncu Alarm Kutusu (⏰ Yaklaşanlar):** Bugün, yarın veya 3 gün içinde teslim edilmesi gereken ödevleri listeleyen acil durum kutusu ve "Yaklaşanları Göster" butonu.
* **Yeşil Durum Kutusu (✨):** Acil veya geciken ödev olmadığında öğrenciyi tebrik eden bildirim kutusu.
* Durum filtrelerine **"⏰ Yaklaşanlar"** sekmesi eklendi.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın oluşturduğu uyarı panelini formun hemen üzerine yerleştirdim. Böylece öğrencinin gözünden kaçabilecek kritik teslim tarihlerinin anında fark edilmesini sağladım.

**Sonuç:**  
Geciken ve süresi yaklaşan ödevler için öğrenciyi anlık olarak uyaran profesyonel bir bildirim paneli kuruldu.

---

### 9. Zamanında Teslim İstatistikleri ve Akademik Başarı Takibi

**Yapay Zekâya Sorduğum Soru:**  
Kaç ödev zamanında teslim edilmiş, yani başarı ile bitirmişiz onu da göstersin.

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ `isDeliveredOnTime(task)` algoritmasını geliştirdi:
* Bir ödev tamamlandığında tamamlanma anı (`completedAt`) ile son teslim tarihini (`dueDate`) saniyesine kadar kıyasladı.
* Sayfanın en üstüne 4'lü canlı sayaç yerleştirdi:
  1. 🏆 **Zamanında Teslim:** Süresi dolmadan gününde biten ödevler,
  2. ✅ **Toplam Biten:** Genel bitirilen ödevler,
  3. ⏳ **Devam Eden:** Bekleyen ödevler,
  4. ⚠️ **Geciken:** Süresi geçmiş ödevler.
* Zamanında bitirilen görev kartlarına **"🏆 Zamanında Teslim Edildi"** yeşil kupa rozeti ekledi.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın zamanında teslim sayacını arayüzün en tepesine yerleştirdim. Böylece öğrencinin yalnızca ödevleri bitirmesini değil, onları vaktinde teslim etme alışkanlığını da ölçmesini sağladım.

**Sonuç:**  
Öğrencinin zaman yönetimindeki başarısını ölçen 4'lü canlı istatistik ve zamanında teslim takip paneli hayata geçirildi.

---

### 10. Kod İçi Kapsamlı Dokümantasyon ve Açıklamalar

**Yapay Zekâya Sorduğum Soru:**  
Kodların altına ne için kullanıldıklarını ve anlamlarını yaz.

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, projedeki her üç dosyayı da (`index.html`, `style.css`, `script.js`) satır satır pedagojik yorum satırlarıyla donattı:
* `index.html`: 13 yapısal HTML etiketinin ve bileşeninin görevlerini açıkladı.
* `style.css`: 17 stil bloğunun, renk paletlerinin, animasyonların ve responsive kuralların anlamını yazdı.
* `script.js`: 14 mantık bölümünün, tarih hesaplama formüllerinin, konfeti fiziğinin ve LocalStorage fonksiyonlarının ne işe yaradığını detaylandırdı.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın hazırladığı kod içi açıklamaları projeme dahil ettim. Bu sayede kodlarımı hem kendim için çok daha anlaşılır kıldım hem de proje sunumumda hocalarıma her satırı rahatça anlatabilecek bir kaynak edindim.

**Sonuç:**  
Tüm proje dosyaları akademik sunumlara ve raporlamaya uygun, eksiksiz Türkçe dokümantasyona kavuştu.

---

### 11. Yönetim Paneli (Admin Panel) ve Tam CRUD Sisteminin Eklenmesi

**Yapay Zekâya Sorduğum Soru:**  
Mevcut web projeme site içerisindeki içeriklerin yönetilebildiği bir Yönetim Paneli (Admin Panel) eklemek istiyorum. Panelde sol dikey navigasyon menülü Dashboard (istatistik kartları, dinamik toplam kayıt sayısı, son eklenen kayıtlar, ana siteye dönüş butonu), zorunlu alan kontrollü en az 5 alanlı ekleme formu, benzersiz ID'li ve aramalı veri tablosu, forma veri aktararak güncelleme, onaylı silme ve LocalStorage üzerinden ana siteyle tam veri kalıcılığı bulunmalıdır.

**Yapay Zekânın Verdiği Cevap:**  
Yapay zekâ, ana kullanıcı arayüzüyle aynı `localStorage` (`akademiplan_tasks`) veri kaynağını paylaşan bağımsız ve tam donanımlı bir yönetim paneli (`admin.html` ve `admin.js`) geliştirdi:
* **Dashboard ve Sol Dikey Menü:** Sol tarafta sabit dikey navigasyon menüsü (`Dashboard`, `Veri Ekle / Güncelle`, `Kayıt Listesi`, `Son Eklenen Kayıtlar` ve `Ana Siteye Dön`), 6 adet canlı istatistik kartı (dinamik toplam kayıt sayısı dahil) ve son eklenen 5 kaydın listesi oluşturuldu.
* **Veri Ekleme (Create):** Başlık, Ders Adı, Görev Türü, Son Teslim Tarihi, Öncelik, Tamamlanma Durumu ve Akademik Not olmak üzere 7 alanlı form ve özel Türkçe zorunlu alan doğrulaması (`validateAdminForm`) eklendi.
* **Veri Listeleme (Read):** Her satırında benzersiz `ID` (`AKD-XXXX` / `task_sample_...`), anlık tablo içi arama, tür/durum filtreleri, `Düzenle` ve `Sil` butonları yer alan tablo oluşturuldu.
* **Veri Güncelleme (Update) ve Silme (Delete):** Düzenle butonuna basıldığında mevcut veriler forma aktarılıp güncellenebilir hale getirildi; silme işleminden önce özel bir onay penceresi (`#deleteConfirmModal`) ile kullanıcı onayı alındı.
* **Ana Site Entegrasyonu:** Ana site (`index.html`) üst menüsüne `Yönetim Paneli` geçiş butonu eklendi ve `storage` olayı ile sekmeler arası anlık senkronizasyon sağlandı.

**Bu Cevabı Nasıl Kullandım?**  
Yapay zekânın oluşturduğu yönetim panelini projeme entegre ettim. Hem ekleme, düzenleme, arama ve onaylı silme işlemlerini panel üzerinden test ettim hem de yaptığım değişikliklerin ana siteye (`index.html`) doğrudan yansıdığını doğruladım.

**Sonuç:**  
Proje; kullanıcı arayüzü (`index.html`) ve tam CRUD destekli Yönetim Paneli (`admin.html`) ile eksiksiz, kalıcı veri saklayabilen profesyonel bir web uygulamasına dönüştü.

---

## 🏁 Genel Sonuç ve Değerlendirme

Yapay zekâ ile yürütülen bu adım adım geliştirme süreci sonucunda; basit ve hatalı bir JavaScript görev ekleme kodundan yola çıkılarak:
* Sıfır harici kütüphane bağımlılığı olan,
* Tamamen çevrimdışı (offline) çalışabilen,
* LocalStorage ile veri saklayan,
* Son teslim tarihi ve gecikme takibi yapan,
* Zamanında teslim başarı istatistiklerini ölçen,
* Konfeti animasyonlu, düzenleme pencereli ve karanlık mod destekli,





# AI Log Dosyası

**Tarih:** 10 ARALIK 2026  
**Görev:** Üniversite Öğrencileri İçin Akademik Görev & Ödev Takip Uygulaması (**AkademiPlan**)( ARAMA-FİLTRELEME-SIRALAMA GÖREVİ EKLENMESİ) 
**Geliştirici:** Öğrenci  
**Yapay Zekâ Asistanı:** Google DeepMind Antigravity / Gemini / chatgbt

eksiksiz bir **Üniversite Öğrencileri İçin Akademik Görev & Ödev Takip Web Uygulaması (AkademiPlan)** başarıyla tamamlanmıştır.



Yapay Zekâ Kullanım Amacı

Proje geliştirme sürecinde yapay zekâdan kodlama, tasarım düzenlemeleri, hata çözümü ve yeni özelliklerin eklenmesi konularında yardım alınmıştır.

Yapay Zekâdan Yararlanılan Çalışmalar

1. Proje Tasarımı

- Akademik görev takip uygulaması için tasarım fikirleri alındı.
- Kullanıcıların kolay kullanabileceği bir arayüz oluşturulması sağlandı.
- Görev kartları ve istatistik alanları düzenlendi.

2. Görev Yönetimi

- Yeni görev ekleme özelliği geliştirildi.
- Görevlerin tamamlanması ve silinmesi için JavaScript kodları üzerinde çalışıldı.
- Görev bilgilerinin saklanması için Local Storage kullanımı üzerinde çalışıldı.

3. Arama Özelliği

- Görev veya ders adına göre arama yapılması sağlandı.
- Arama sonucuna göre görevlerin listelenmesi üzerinde çalışıldı.

4. Filtreleme Özelliği

- Görev türlerine göre filtreleme eklendi.
- Derslere göre filtreleme eklendi.
- Öncelik durumuna göre filtreleme özelliği geliştirildi.

5. Sıralama Özelliği

- Görevlerin farklı sıralama seçeneklerine göre listelenmesi sağlandı.
- Görevlerin daha düzenli görüntülenmesi için sıralama alanı oluşturuldu.

6. Hata Kontrolü ve Düzenlemeler

- Kodlarda karşılaşılan hataların çözümü için yapay zekâdan yardım alındı.
- HTML, CSS ve JavaScript bölümlerinde düzenlemeler yapıldı.
- Eklenen özelliklerin birlikte çalışması kontrol edildi.

7. Arama, Filtreleme ve Sıralama Özelliklerinin Eklenmesi

Projenin mevcut yapısını ve tasarımını bozmadan yeni özellikler eklemek için yapay zekâya aşağıdaki komut verildi.

Yapay zekâya verilen komut:

"Bu projeyi bozmadan sadece arama, filtreleme ve sıralama kısımlarını ekle."

Bu komut doğrultusunda:

- Görev veya ders adına göre arama özelliği eklendi.
- Görev türlerine göre filtreleme alanları oluşturuldu.
- Ders ve öncelik filtreleri eklendi.
- Görevleri farklı seçeneklere göre sıralama özelliği eklendi.
- Mevcut proje yapısının korunmasına dikkat edildi.

Sonuç

Yapay zekâ, proje geliştirme sürecinde yardımcı bir araç olarak kullanılmıştır. Gelen öneriler incelenmiş, gerekli düzenlemeler yapılarak projeye uygulanmıştır. Projenin geliştirilmesi sırasında HTML, CSS ve JavaScript bilgilerimi pekiştirme fırsatı buldum.
