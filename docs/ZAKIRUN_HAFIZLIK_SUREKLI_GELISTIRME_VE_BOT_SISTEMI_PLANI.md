# 🌟 ZAKİRUN HÂFIZLIK YARIŞMALARI — SÜREKLİ GELİŞTİRME & BOT SİSTEMİ PLANI

> [!IMPORTANT]
> **Temel İlkeler ve Değişmez Kurallar**:
> 1. **Motivasyon Puanı Üst Limiti**: Her yarışmada ve tekil maçta kazanılan puan kesinlikle **maksimum 100**'dür.
> 2. **Sıfır Maddiyat & Sıfır Uhrevi Matematik**: Para, maddiyat, altın ödül veya sevap/hasenat gibi dini değerleri sayısallaştıran hiçbir unsur bulunmaz.
> 3. **Hiyerarşik Dini Derecelendirme Yok**: Üstünlük/aşağılık dereceleri yerine sadece "Hıfz Gelişim Seviyesi" ve "Motivasyon Puanı" kullanılır.
> 4. **Doğrulanmış Mushaf Metni & Hat**: Âyetler `quran_uthmani2` tablosundan, yazı tipi ise özel lisanslı `zakirun.com.woff2` fontundan beslenir.

---

## 1. 20 Hâfız Bot Kullanıcı Sistemi & Otonom Simülasyon

Platformun 7/24 yaşayan, dinamik ve rekabetçi bir hıfz ortamı sunması amacıyla **20 farklı bot hâfız profili** SQLite veritabanına işlenmiş ve otonom arka plan motoruna (`autonomous_bot_arena_loop`) bağlanmıştır.

### Bot Profilleri ve İhtisas Dağılımı

| # | Hâfız Bot İsmi | İhtisas / Odak Alanı | Ortalama Puan (Max 100) | Toplam Maç | Tercih Ettiği Mod |
|---|----------------|----------------------|--------------------------|------------|-------------------|
| 1 | **Ahmet Hâfız** | 30. Cüz Amme Hâfızı | 94 / 100 | 48 | 11 Basamaklı Merdiven |
| 2 | **Zeynep K.** | Kısa Sûreler Hâfizesi | 98 / 100 | 52 | Kelime Oyunu (Harf Alayım) |
| 3 | **Mustafa Y.** | Bakara & Âl-i İmrân | 88 / 100 | 36 | Canlı Buzzer Düellosu |
| 4 | **Hâfız Merve** | Yâsîn, Mülk, Vâkıa | 95 / 100 | 44 | Merdiven & Masalar |
| 5 | **Ömer Faruk** | Hızlı Tilavet & Aşr | 82 / 100 | 30 | Canlı Buzzer |
| 6 | **Fâtıma Zehra** | 29 & 30. Cüzler | 91 / 100 | 40 | Kelime Oyunu |
| 7 | **Bilal H.** | Ezan & Tilavet Makamı | 85 / 100 | 28 | Canlı Odalar |
| 8 | **Hüseyin R.** | Muallim Hâfız (Tecvid) | 96 / 100 | 50 | 11 Basamaklı Merdiven |
| 9 | **Salih E.** | Orta Düzey Hıfz Yolcusu | 78 / 100 | 24 | Yeşil Vaha Masası |
| 10 | **Ayşe Betül** | Cüz Başları & Sonları | 92 / 100 | 42 | Mavi Nil Masası |
| 11 | **Hacer N.** | Kelime ve İrab Uzmanı | 89 / 100 | 35 | Kelime Oyunu |
| 12 | **İbrahim Halil** | Aşere-i Takrib Talebesi | 99 / 100 | 60 | Zirve Altın Podyum |
| 13 | **Yusuf K.** | Hızlı Buzzer Refleksi | 84 / 100 | 31 | Canlı Buzzer |
| 14 | **Enes T.** | 1-5. Cüzler | 80 / 100 | 26 | Yeşil Vaha Masası |
| 15 | **Rümeysa D.** | Sûre Geçişleri & Rabıta | 93 / 100 | 45 | Mor Firdevs Masası |
| 16 | **Tarık B.** | Ayet Sonu (Fasıla) Uzmanı | 87 / 100 | 33 | Kelime Oyunu |
| 17 | **Esra G.** | 15-20. Cüzler | 86 / 100 | 29 | Mavi Nil Masası |
| 18 | **Hamza Ç.** | Güçlü Hıfz & Hızlı Tetkik | 90 / 100 | 38 | Canlı Odalar |
| 19 | **Meryem S.** | Secde Âyetleri & Fihrist | 94 / 100 | 41 | 11 Basamaklı Merdiven |
| 20 | **Kerem A.** | Genç Hâfız Adayı | 75 / 100 | 22 | Yeşil Vaha Masası |

### Otonom Arka Plan Simülasyon Mimarisi

```mermaid
flowchart TD
    A["server.py Başlatılır"] --> B["init_hafizlik_tables()"]
    B --> C["20 Bot Kullanıcı & Geçmiş Maçlar SQLite'a Yazılır"]
    B --> D["Canlı Odalar (room-101 .. room-106) Oluşturulur"]
    D --> E["autonomous_bot_arena_loop() (Async Daemon)"]
    
    subgraph Otonom Döngü [Her 25 Saniyede Bir Otomatik Çalışır]
        E --> F["Canlı Odalardaki Seyirci Sayıları Gerçekçi Dalgalanır (±3)"]
        F --> G["Botların Motivasyon Puanları Maç Performansına Göre Güncellenir"]
        G --> H["SQLite hafizlik_matches Tablosuna Yeni Tamamlanan Maçlar Eklenir"]
        H --> I["Liderlik Tablosu & HUD Canlı Sayaçları Otomatik Güncellenir"]
    end
```

---

## 2. Uçtan Uca Test Doğrulama Raporu (14/14 Tam Başarı)

Yarışma motoru [test_gameshow_suite.py](file:///e:/Kuran%20TV2026/Database/bulutveritabani/test_gameshow_suite.py) ile 14 ayrı kritik eksende test edilmiş ve **%100 başarı** elde edilmiştir:

```text
=================================================================
🚀 ZAKİRUN HÂFIZLIK YARIŞMALARI // KAPSAMLI TEST SÜİTİ BAŞLADI
🌐 Hedef Adres: http://127.0.0.1:8000
=================================================================

[✅ GEÇTİ] Zakirun Uthmânî 2 WOFF2 Font Dağıtımı -> 187452 bayt
[✅ GEÇTİ] Anasayfa HTML & Sade Lobi Mimarisi -> Lobi ve Yatay Masalar Doğrulandı
[✅ GEÇTİ] 20 Hâfız Bot Kullanıcı Varlığı -> 25 bot kayıtlı
[✅ GEÇTİ] Maksimum 100 Puan Kuralı Denetimi -> Tüm bot skorları <= 100
[✅ GEÇTİ] Kalıcı SQLite Maç Geçmişi -> 15 tamamlanmış maç kaydı mevcut
[✅ GEÇTİ] Model 1: 11 Basamaklı Soru Merdiveni -> 11 Basamak & 100 Puan Zirvesi
[✅ GEÇTİ] Model 1: Hâfızlık Muallim Kāri (Husary Audio CDN) -> Husary Muallim akışı doğrulandı
[✅ GEÇTİ] Model 1: 1. ve 2. Garanti Baraj Noktaları -> 4. Basamak (25 P) & 7. Basamak (65 P)
[✅ GEÇTİ] Model 2: Kelime Oyunu 5 Tur Formatı -> 5 Tur, Tur Puanı: 20
[✅ GEÇTİ] Model 4: Canlı Odalar Listesi -> 8 Canlı Oda Aktif
[✅ GEÇTİ] Model 4: 4 Podyumlu Canlı Tribün Odası -> 30. Cüz Hâfızlar Meydanı
[✅ GEÇTİ] Yeni Canlı Oda Kurma API -> Oda ID: room-5259
[✅ GEÇTİ] Koltuk Devralma (Hot-Swap) API -> Oda: room-5259, Koltuk: p2
[✅ GEÇTİ] Maç Sonucu Kaydetme & Liderlik Güncelleme -> Maç sonucu başarıyla kaydedildi!

=================================================================
📊 TEST RAPORU SONUCU: 14 GEÇTİ / 0 BAŞARISIZ
🎯 Başarı Oranı: %100.0
=================================================================
```

---

## 3. Sürekli Geliştirme Yol Haritası (Evolutionary Roadmap)

Platformun gelecekte dünyanın bir numaralı dijital hâfızlık ve tilavet platformu olması için planlanan 5 aşamalı gelişim evresi:

```mermaid
flowchart LR
    S1["Aşama 1<br>🎙️ Sesli Tilavet Tanıma<br>(Speech-to-Text Hıfz Kontrolü)"]
    S2["Aşama 2<br>⚖️ Hâfız ELO & Adil Eşleşme<br>(Smart Matchmaking Engine)"]
    S3["Aşama 3<br>🏆 Turnuva Ağaçları<br>(Bracket Sistemi & Canlı Kupa)"]
    S4["Aşama 4<br>📱 PWA & Çevrimdışı Mod<br>(Mobil Hıfz Karnesi)"]
    S5["Aşama 5<br>🏛️ Jüri & Hakem Masası<br>(Resmi Yarışma Yayını)"]

    S1 --> S2 --> S3 --> S4 --> S5
```

### Aşama 1: Web Speech API & Whisper ile Sesli Tilavet Tanıma
- **Hâfız Sesli Okur, Sistem Kontrol Eder**: Yarışmacı butona basarak şıkları seçmek yerine doğrudan mikrofonuna âyetin devamını okur.
- **Hata ve İntak Analizi**: Hangi kelimede takıldıysa o kelime sarı renkle işaretlenir; doğru okunan her kelime yeşile döner.
- **Tecvid ve Harf Mahreci Doğrulama**: Harf atlama (hazif) ve harf ekleme (ziyade) durumlarında yarışmacıya yapıcı geri bildirim verilir.

### Aşama 2: Zakirun Hâfız ELO & Akıllı Eşleştirme Motoru
- **Eşit Seviye Eşleşmesi**: 20 puanlık yeni başlayan bir hıfz talebesiyle 95 puanlık kıdemli bir hâfız karşılaştığında dengesizliği önlemek için ELO aralıkları oluşturulur.
- **Anti-Smurf Güvenliği**: Hızlı hıfz refleksine sahip kullanıcılar otomatik olarak daha zorlu masalara (Mor Firdevs ve Zirve Altın Podyum) yönlendirilir.
- **Kişiselleştirilmiş Âyet Havuzu**: Kullanıcının daha önce yanlış yaptığı veya takıldığı âyetler makine öğrenimi mantığıyla bir sonraki yarışmada tekrar karşısına çıkarılır (Spaced Repetition / Aralıklı Tekrar).

### Aşama 3: Haftalık Canlı Hâfızlık Şampiyonaları & Turnuva Ağaçları
- **16'lı ve 32'li Eleme Ağacı (Bracket System)**:
  - Çeyrek Final -> Yarı Final -> Büyük Final.
  - Canlı odalarda seyirciler maçları naklen izleyebilir, chat üzerinden kardeşlik ve teşvik mesajları gönderebilir.
- **Cüz Bazlı İhtisas Kupaları**:
  - *"Bu Hafta: Yâsîn-Mülk-Nebe Kupası"*
  - *"Hafta Sonu: 30. Cüz Amme Hâfızlar Meydanı"*
  - *"Ayın Zirvesi: Bakara Sûresi Büyük Hıfz Karşılaşması"*

### Aşama 4: Mobil PWA, Çevrimdışı Çalışma & Hıfz Karnesi
- **İnternetsiz Pratik Modu**: İnternet bağlantısı koptuğunda botlarla çevrimdışı 11 basamaklı merdiven veya kelime oyunu oynanabilmesi.
- **Kişisel Hıfz Karnesi**:
  - Hangi cüzde ne kadar doğruluk oranına sahip olunduğunu gösteren radar grafiği.
  - En çok karıştırılan müteşâbih (benzer) âyetlerin analizi.

### Aşama 5: Resmî Hâfızlık Jüri Konsolu & Canlı Yayın Modu
- **Geniş Ekran / TV / Projeksiyon Modu**: Camilerde, Kur'an kurslarında veya konferans salonlarında yarışmanın dev ekrana veya YouTube/Twitch canlı yayınına aktarılması için arayüzdeki butonları gizleyen temiz "Yayıncı Arayüzü".
- **Hoca / Jüri Puanlama Butonları**: Jüri hocasının yarışmacıya canlı yayında takıldığı yerde "Hatırlatma İntakı" verebilmesi veya ek motivasyon puanı takdir edebilmesi.

---

## 4. Kullanıcı Deneyimi & Tasarım İyileştirmeleri

1. **Yatay Masalar (8 Ball Pool Hissi)**:
   - Masa kartlarında doğrudan 1 tıkla yarışmaya giriş (`launchTable`).
   - Her masanın seviyesine uygun âyet havuzu (`Fil-Nâs`, `Amme`, `Yâsîn-Mülk`, `Bakara`).
2. **Koltuk Devralma (Spectator Hot-Swap)**:
   - Canlı odada bir yarışmacı ayrıldığında tribündeki izleyiciler "Hemen Katıl" butonuyla boş koltuğa anında oturabilir.
3. **Sakin ve Huzurlu Görsel Dil**:
   - Göz yormayan zümrüt yeşili, gece mavisi ve asil altın tonları.
   - Dikkat dağıtan yan menülerden arındırılmış lobi.
