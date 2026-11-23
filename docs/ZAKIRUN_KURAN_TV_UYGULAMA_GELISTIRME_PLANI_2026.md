# 🚀 ZAKİRUN: KUR'AN TV 2026 // UYGULAMA GELİŞTİRME PLANI (MASTER ROADMAP)

> **Belge Sürümü:** 2.0 (Genişletilmiş Master Plan)  
> **Tarih:** Ekim 2026  
> **Kapsam:** Kur'an Öğrenme Portalı, Ezberleme Oyunları, Canlı Düello & Tribün, Hıfz Karnesi, Yapay Zekâ ve Çok Platformlu Yayılım  
> **Hedef Kitle:** Sıfırdan Kur'an öğrenenler, tecvid talebeleri, hâfızlık hazırlık ve hıfzını pekiştiren hâmil-i Kur'an yarışmacılar.

---

## 1. YÖNETİCİ ÖZETİ VE STRATEJİK VİZYON

**Zakirun: Kur'an TV 2026**, kadim Kur'an eğitim metodolojisini (Muallim kāri tilâveti, heceleme, meşk, tecvid ve aralıklı tekrar/spaced repetition) modern oyunlaştırma (gamification), e-spor tipi canlı 1v1 düellolar ve uzay çağı web teknolojileriyle birleştiren **yeni nesil dijital hâfızlık ve tilâvet ekosistemidir**.

Uygulamanın temel felsefesi:
1. **Sıfır Hata Toleransı:** Âyet metinlerinde, harekelerde ve vakıf işaretlerinde %100 Uthmânî Medine Mushafı doğruluğu.
2. **Kademeli Başarı Şartı:** Temel eğitimi ve tek kişilik pratikleri eksiksiz bitirmeyen öğrencinin düello veya üst liglere geçişine izin vermeyen pedagojik disiplin.
3. **Akıcı ve Bağımlılık Yapmayan Oyunlaştırma:** İlim vakarını koruyan, estetik, yüksek performanslı ve modern görsel/akustik deneyim.

---

## 2. MEVCUT DURUM ANALİZİ (AUDIT & CURRENT STATE)

Bugüne kadar inşa edilen ve üretim seviyesinde doğrulanmış altyapı:

| Modül / Bileşen | Sayfa / Rota | Mevcut Yetenekler | Doğrulama Durumu |
| :--- | :--- | :--- | :--- |
| **1. Baş Oda: Kur'an Portalı** | `/ogren` | 87 Diyanet Dersi (35 Elifbâ + 52 Tecvid), 1.837 yerel ses, RTL sağdan sola akış, tecvid kırmızı vurguları, hücre tamamlama zorunluluğu, test sorusuna animasyonlu otomatik odaklanma ve ses çalma. | ✅ %100 Doğrulandı |
| **Ana Lobi & Masalar** | `/` | Sadeleştirilmiş yatay masa lobisi, podyumlar, canlı bot simülasyonları, PWA desteği (`manifest.json`, `sw.js`). | ✅ %100 Doğrulandı |
| **Okunan Kelimeyi Bul** | `/oyun/okunan-kelimeyi-bul` | 4 çerçeveli kelime dinleme, quran.com WBW sesleri, 1v1 düello eşleşmesi, anlık bot yarışı. | ✅ %100 Doğrulandı |
| **Sûre Ezberleme Oyunu** | `/oyun/sure-ezberleme` | 1->2->3... sûre sıralı ezberleme, çeldiricili kolay/zor modlar, kesintisiz tilâvet banner'ı, 1v1 düello. | ✅ %100 Doğrulandı |
| **Âyet Tamamlama Oyunu** | `/oyun/ayet-tamamlama` | 3 sn geri sayım, daktilo animasyonu, kaybolan kelimeyi yerine koyma, 1v1 düello. | ✅ %100 Doğrulandı |
| **Kur'an Kelime Oyunu** | `/oyun/kelime-oyunu` | 5 Tur x 20 Puan = 100 Puan merdiveni, Uthmânî font, bot arenası. | ✅ %100 Doğrulandı |
| **Âyet Blokları** | `/oyun/ayet-bloklari` | Blok yerleştirme kulesi, kelime avı, 1v1 düello. | ✅ %100 Doğrulandı |
| **Bilgi Yarışması & Game Show** | `/oyun/bilgi-yarismasi` | 11 basamaklı merdiven, 2 baraj noktası, Husary Muallim tilâveti. | ✅ %100 Doğrulandı |
| **Hıfz Karnesi & Spaced Repetition** | `/karne` | Cüz yetkinlik analizi, unutulmaya yüz tutan âyetler algoritması, ELO sistemi. | ✅ %100 Doğrulandı |
| **Turnuvalar** | `/turnuvalar` | 16'lı eleme ağacı (bracket), şampiyona ligleri. | ✅ %100 Doğrulandı |
| **Ortak Hatalı Cevaplar** | API `/api/hatali-cevaplar` | Tek kişilik oyunlardaki tüm yanlışların merkezi SQLite tablosunda arşivlenmesi. | ✅ %100 Doğrulandı |
| **Test Süiti** | `test_gameshow_suite.py` | 69 senaryo, 0 hata, %100 geçiş. | ✅ 69/69 PASS |

---

## 3. SİSTEM MİMARİSİ VE AKIŞ ŞEMASI

```mermaid
flowchart TD
    subgraph UI_Katmani["Ön Yüz & Deneyim (UI / UX)"]
        LOBBY["Sade Lobi (index.html)"]
        PORTAL["Kur'an Öğrenme Portalı (/ogren)"]
        G_WORD["Okunan Kelimeyi Bul"]
        G_MEM["Sûre Ezberleme"]
        G_FILL["Âyet Tamamlama"]
        G_SHOW["Bilgi Yarışması & Merdiven"]
        KARNE["Hıfz Karnesi & Zayıf Âyetler"]
    end

    subgraph Kural_Motoru["Pedagojik Kural & Kilit Motoru"]
        LOCK_CELLS["Tüm Hücreleri Dinleme Şartı"]
        LOCK_SOLO["Tek Kişilikte %100 Başarı Şartı"]
        LOCK_DUEL["1v1 Düello Kilidi Açma"]
        REPEAT_ENGINE["Yanlışta +1 Adaptif Tekrar Motoru"]
        ERR_TRACKER["Hatalı Cevaplarım Merkezi Havuzu"]
    end

    subgraph Backend_Katmani["Hızlı Backend & Veri Katmanı (FastAPI + SQLite/Turso)"]
        SRV["server.py (Async FastAPI)"]
        DB_MASTER["kuran_master_fihrist_v2.db (3.1 GB)"]
        DB_USER["kuran.db (Kullanıcı, ELO, Maçlar, Hatalar)"]
        AUDIO_LOCAL["audio_diyanet & elifletter (Yerel Cache)"]
        AUDIO_CDN["Diyanet CDN & Husary CDN Fallback"]
    end

    PORTAL --> LOCK_CELLS
    G_WORD --> LOCK_SOLO
    G_MEM --> LOCK_SOLO
    G_FILL --> LOCK_SOLO
    
    LOCK_SOLO -->|100% Başarılı| LOCK_DUEL
    LOCK_SOLO -->|Yanlış Cevap| ERR_TRACKER
    LOCK_SOLO -->|Hata Düzeltme| REPEAT_ENGINE
    
    LOCK_DUEL --> SRV
    ERR_TRACKER --> DB_USER
    PORTAL --> AUDIO_LOCAL
    AUDIO_LOCAL -.->|Eksikse Otomatik İndir| AUDIO_CDN
    SRV --> DB_MASTER
```

---

## 4. BEŞ AŞAMALI MASTER GELİŞTİRME PLANI

### 🌟 FAZ 1: Kural Bütünlüğü, Hata İyileştirme ve 30 Cüz Derinleştirmesi (Sprint 1-2)
*Odak: Kullanıcının talep ettiği kural mantıklarının tüm sayfalara mutlak entegrasyonu ve cüz genişletmesi.*

1. **Hatalı Cevaplarım & Zayıf Noktalar Merkezi:**
   - Ana menüye ve her oyunun bitiş ekranına modal olarak açılan "📌 Hatalı Cevaplarım" butonu eklenmesi.
   - Hatanın hangi oyunda yapıldığı, soru metni, doğru cevap ve yanlış verilen cevabın tek ekranda listelenmesi.
   - "Bu Hataları Şimdi Çalış" butonu ile sadece yanlış yapılan âyetlerden oluşan 3-5 soruluk mini hızlandırma turu açılması.

2. **Ezber Oyunlarında Düello Kilit Mekanizması:**
   - Kullanıcı Sûre Ezberleme ve Âyet Tamamlama oyunlarında seçtiği sûrenin tek kişilik etabını **%100 hatasız bitirmedikçe** "1v1 Düello Başlat" butonu kilitli (🔒) tutulacak.
   - Kilitli butona basıldığında şık bir bilgilendirme modalı: *"Bu sûrede düelloya çıkabilmek için önce tek kişilik ezber etabını hatasız tamamlamalısınız!"* gösterilecek.

3. **Adaptif Soru Tekrarı (+1 Soru Motoru):**
   - Tek kişilik ezberleme turlarında her soru hafızayı pekiştirmek için standart 2 defa sorulur.
   - Eğer kullanıcı bir soruyu yanlış cevaplarsa, o soru havuza otomatik olarak **+1 ilave hak** olarak tekrar eklenir. Kullanıcı doğru bilene kadar soru peşini bırakmaz.

4. **30 Cüzün Tamamının Ezber Havuzuna Açılması:**
   - Mevcut 1. Cüz ve 30. Cüz desteğine ek olarak, 114 sûrenin tamamının Sûre Ezberleme ve Âyet Tamamlama oyunlarında açılması.
   - Sûre arama çubuğu ve cüz filtreleme (Örn: 29. Cüz Mülk Grubu, 30. Cüz Amme Cüzü, Fatiha-Bakara Grubu).

---

### 🌟 FAZ 2: Canlı Çok Oyunculu (Real-Time Multiplayer) & Sosyal Lobi (Sprint 3-4)
*Odak: Bot simülasyonundan gerçek canlı insan-insana WebSocket düellolarına ve sınıf ortamlarına geçiş.*

```mermaid
sequenceDiagram
    autonumber
    actor P1 as Yarışmacı 1 (Mobil/PC)
    participant WS as WebSocket Hub (/ws/duel)
    actor P2 as Yarışmacı 2 (Mobil/PC)
    participant ENG as Düello Hakem Motoru

    P1->>WS: Oda Kur veya Eşleş (Oda ID: #7821)
    P2->>WS: Odaya Katıl (Oda ID: #7821)
    WS->>ENG: Eşleşme Sağlandı, Soru Havuzunu Çek
    ENG->>WS: Tur 1: Âyet ve Kayıp Kelimeyi Gönder
    WS-->>P1: Soru Geldi (Geri Sayım 3..2..1)
    WS-->>P2: Soru Geldi (Geri Sayım 3..2..1)
    P1->>WS: Doğru Şık Seçildi (Süre: 1.84 sn)
    WS-->>P2: Rakip Cevapladı! (Kalan Süre: 5 sn)
    P2->>WS: Doğru Şık Seçildi (Süre: 3.12 sn)
    ENG->>WS: P1: +20 Puan, P2: +15 Puan
    WS-->>P1: Tur 1 Sonucu (Lider: P1)
    WS-->>P2: Tur 1 Sonucu (Lider: P1)
```

1. **Canlı WebSocket Düello Motoru:**
   - `/ws/live-match/{room_id}` soket kanalı.
   - İki canlı yarışmacının anlık ekran senkronizasyonu, daktilo animasyonlarının karşı tarafta canlı izlenebilmesi.
   - Hızlı cevap verenin süreden bonus puan kazanması.

2. **Cami / Kur'an Kursu / Okul Sınıf Modu (Hoca & Talebe):**
   - **Hoca Paneli:** Hocanın akıllı tahtadan veya tabletten oda kurması (Örn: "Üsküdar İmam Hatip 9-A").
   - **Kahoot Tarzı Sınıf Yarışması:** Talebelerin cep telefonlarından 4 haneli PIN koduyla odaya girmesi, tahtada okunan âyetin ekrandan eşzamanlı cevaplanması.
   - Sınıf içi anlık podyum ve madalya töreni.

3. **Arkadaşını Davet Et (Tek Tıkla WhatsApp / QR Kod):**
   - Oyuncunun oluşturduğu düello linkini doğrudan WhatsApp veya Telegram üzerinden arkadaşına gönderebilmesi.
   - Yan yana iki öğrencinin telefon kamerasından QR kod okutarak 3 saniyede düelloya başlaması.

---

### 🌟 FAZ 3: Çevrimdışı (Offline First), PWA & Mobil Uygulama Dağıtımı (Sprint 5-6)
*Odak: İnternetsiz cami, medrese ve yolculuk ortamlarında kusursuz çalışma.*

1. **Gelişmiş Cache & Offline Storage Mimarisi:**
   - Service Worker (`sw.js`) ve IndexedDB entegrasyonuyla ziyaret edilen derslerin ve dinlenen seslerin cihaza kalıcı olarak depolanması.
   - "Tüm Amme Cüzü Seslerini İndir (Çevrimdışı Çalış)" butonu ile ~45 MB'lık ses paketinin tek tıkla cihaza indirilmesi.

2. **Android APK & iOS Paketleme (Capacitor / TWA):**
   - Web kod tabanının tek bir satırını bozmadan Google Play Store ve Apple App Store için yerel mobil pakete (CapacitorJS) dönüştürülmesi.
   - Tam ekran sürükleyici deneyim (notch ve sistem barı uyumluluğu).

3. **Akıllı Bildirimler (Push Notifications):**
   - "Günün Âyeti ve Ezber Hatırlatıcısı" (Her sabah öğrencinin unuttuğu âyet havuzundan 1 soru).
   - "Arkadaşın seni düelloya davet etti!" anlık bildirimi.

---

### 🌟 FAZ 4: Yapay Zekâ Destekli Ses Tanıma & AI Muallim (Sprint 7-8)
*Odak: Öğrencinin mikrofondan okuduğu tilâveti dinleyip tecvid ve telaffuz hatalarını yakalama.*

```mermaid
flowchart LR
    MIC["🎤 Öğrenci Mikrofonu"] --> VAD["Ses Algılama (Web Audio VAD)"]
    VAD --> STT["AI Hafızlık Modeli (Whisper Quran ONNX)"]
    STT --> DIFF["Fonetk & Kelime Karşılaştırma Motoru"]
    DIFF --> MUSHAF["Ekranda Canlı Âyet Takibi"]
    DIFF --> FEEDBACK["Sesli & Görsel Geri Bildirim: 'İhfa uzatılmadı / Harekede hata'"]
```

1. **Web Audio Canlı Dinleme Modu:**
   - Öğrenci "Dinle Beni" butonuna basıp âyeti ezberinden veya yüzünden okuduğunda, sistemin okunan kelimeyi yeşil renkle aydınlatması.
   - Atlanan kelimelerin kırmızı ile yanıp sönmesi.

2. **Tecvid Kural Analizörü (AI Tecvid):**
   - Med süreleri (1 elif miktarı, 4 elif miktarı uzatma denetimi).
   - Nun-u sakin ve tenvin kurallarının akustik tespiti.

3. **Karaoke Stili Otomatik Mushaf Takipçisi:**
   - Kāri (Husary Muallim) okurken mushaf üzerindeki kelimelerin sağdan sola senkronize parlaması.
   - Öğrencinin göz ve kulak koordinasyonunu zirveye çıkaran tecvid meşki.

---

### 🌟 FAZ 5: Kurumsal Altyapı, Bulut Senkronizasyonu & Güvenlik (Sprint 9-10)
*Odak: Milyonlarca kullanıcıyı kaldıracak kurumsal bulut mimarisi ve güvenlik.*

1. **Turso / Cloud SQLite Dağıtımı:**
   - Çok bölgeli (Multi-region) düşük gecikmeli bulut veri tabanı eşitlemesi.
   - Elektrik kesilse veya cihaz değişse bile öğrencinin ELO'su, hıfz karnesi ve ders ilerlemesinin buluttan geri yüklenmesi.

2. **Veli & Hoca Gelişim Portalı:**
   - Velinin çocuğunun hangi gün kaç saat çalıştığını, kaç harf dinlediğini ve hangi sûreleri ezberlediğini PDF karne olarak indirebilmesi.
   - Diyanet Kur'an Kursu müfredatına birebir uyumlu resmi hıfz takip çizelgesi.

---

## 5. ÖNCELİKLENDİRME MATRİSİ (ACTION PLAN)

| Öncelik | Görev / Özellik | Hedef Faz | Zorluk | Etki / Değer |
| :---: | :--- | :---: | :---: | :---: |
| **P0 (Acil)** | Hatalı Cevaplarım merkezi paneli & Tekrar butonu | Faz 1 | Düşük | ⭐⭐⭐⭐⭐ (En Yüksek) |
| **P0 (Acil)** | Ezber oyunlarında tek kişilik %100 bitmeden düelloyu kilitleme | Faz 1 | Düşük | ⭐⭐⭐⭐⭐ (En Yüksek) |
| **P0 (Acil)** | Tek kişilik ezberde yanlış cevapta +1 ilave soru sorma motoru | Faz 1 | Orta | ⭐⭐⭐⭐⭐ (En Yüksek) |
| **P1 (Yüksek)**| 30 Cüzün tamamını kapsayan sûre ezber havuzunun bağlanması | Faz 1 | Orta | ⭐⭐⭐⭐ (Çok Yüksek) |
| **P1 (Yüksek)**| Canlı 1v1 WebSocket multiplayer odaları | Faz 2 | Yüksek | ⭐⭐⭐⭐⭐ (En Yüksek) |
| **P1 (Yüksek)**| Çevrimdışı (Offline) ses ve sûre önbellekleme | Faz 3 | Orta | ⭐⭐⭐⭐ (Çok Yüksek) |
| **P2 (Orta)**  | Cami / Kurs Kahoot stili akıllı tahta sınıf modu | Faz 2 | Yüksek | ⭐⭐⭐⭐ (Yüksek) |
| **P2 (Orta)**  | Android / iOS mobil uygulama mağaza paketleri | Faz 3 | Orta | ⭐⭐⭐⭐ (Yüksek) |
| **P3 (İleri)** | AI Ses Tanıma & Canlı Tilâvet Takipçisi | Faz 4 | Çok Yüksek| ⭐⭐⭐⭐⭐ (Vizyoner) |
| **P3 (İleri)** | Veli & Hoca PDF Karne İndirme Portalı | Faz 5 | Düşük | ⭐⭐⭐ (Faydalı) |

---

## 6. RİSKLER VE ÖNLEYİCİ MÜHENDİSLİK TEDBİRLERİ

1. **Ses Dosyası Boyutları & Bant Genişliği:**
   - *Risk:* 114 sûre ve tüm kelimelerin sesleri yüzlerce gigabayt tutabilir.
   - *Tedbir:* Sadece çalışılan dersin sesleri "lazy load" ile indirilir. Sık kullanılan harf ve kısa sûreler yerel önbellekte (IndexedDB) saklanır.
2. **Arapça Yazım ve Font Uyumsuzluğu:**
   - *Risk:* Farklı tarayıcılarda harekelerin kayması veya harflerin kopması.
   - *Tedbir:* Sadece test edilmiş yerel `zakirun.com.woff2` (Uthmânî Hafs v2) fontu kullanılır, sistem fontlarına fallback bırakılmaz.
3. **Canlı Düello Hile ve Gecikme (Latency):**
   - *Risk:* İstemci tarafında süre veya cevap manipülasyonu.
   - *Tedbir:* Soru doğrulaması ve süre ölçümü istemcide değil, FastAPI sunucusu tarafında mikrosaniye hassasiyetli zaman damgasıyla doğrulanır.

---

> [!TIP]
> Bu plan, projenin mevcut kararlı durumunu (69/69 test başarısı) bozmadan adım adım, modüler ve geriye dönük tam uyumlu olarak işletilebilecek şekilde tasarlanmıştır. İlk olarak **P0** öncelikli kural entegrasyonlarıyla başlanması tavsiye edilir.
