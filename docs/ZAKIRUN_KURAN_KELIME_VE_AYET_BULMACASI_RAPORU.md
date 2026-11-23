# ZAKİRUN KUR'AN KARE & ÇENGEL BULMACASI // PARMAKLA SÜRÜKLE & SEÇENEĞİ İŞARETLE RAPORU

**Uygulama:** Zakirun Hâfızlık Yarışmaları (Game Show Platformu)  
**Yeni Oyun Modu:** 🎯 **Kare & Çengel Bulmaca — Gazete Formatı (Swipe-to-Select - MASA 8)**  
**Desteklenen Formatlar:** Tek Kişilik (Solo Çözüm) & 2 Kişilik Hâfız Düellosu (1v1 20 Bot Hâfız Yarışı)  
**İlham Kaynağı:** Kullanıcının Paylaştığı Orijinal Gazete Kare Bulmacası (18, 38, 60 No'lu Hücreler, Siyah Bloklar, Daireli Kareler ve Kırmızı Ok Göstergesi)  
**Tarih:** 2026-10-20  
**Canlı Erişim:** `http://127.0.0.1:8000` (Port 8000)

---

## 1. Kullanıcı Talebi ve Tasarım Dönüşümü

Kullanıcımız, klasik boşluğa harf bırakma yerine, gazete bulmacası fotoğrafı paylaşarak doğrudan ızgara üzerinde parmakla sürükleyerek kelime seçme mekaniğini istemiştir:

> *"hayır istediğim puzzle bulmaca gibi: kullanıcı ekranda bir hücreye tıkladı diyelim, parmağıyla sürükleyerek kelimeyi seçecek, parmağını kaldırdığında aslında seçeneği işaretlemiş olacak. Tek kişilik ve çift kişilik modları olacak."*

### Kullanıcının Paylaştığı Referans Görseli Analizi:
- **10×10 Simetrik Gazete Kare Bulmaca Izgarası:** Siyah engel kareleri (bloklar), numara etiketleri (`1`, `18`, `38`, `60` vb.), daire içine alınmış özel harf hücreleri.
- **38 No'lu Satır:** `B E T A` şeklinde hücrelere yerleşmiş kelime.
- **60 No'lu Satır ve Kırmızı Ok Göstergesi:** Kullanıcının kırmızı okla işaretlediği aktif soru/hedef satır doğrultusu.

Bu doğrultuda MASA 8 (`#mode-dragdrop`), **🎯 Kare & Çengel Bulmaca (Swipe-to-Select)** motoruna dönüştürülmüştür.

---

## 2. Gazete Kare Bulmaca & Sürükle-Seç (Swipe-to-Select) Mimarisi

```mermaid
flowchart TD
    A["10x10 Gazete Izgarası (.crossword-board)<br/>Numaralı Hücreler, Siyah Bloklar, Kırmızı Ok ➔"] --> B["Kullanıcı Bir Hücreye Tıklar / Dokunur<br/>(pointerdown / touchstart)"]
    B --> C["Parmağını / Faresini Komşu Hücreler Boyunca Sürükler<br/>(pointermove / touchmove: Yatay, Dikey, Çapraz)"]
    C --> D["Anlık Seçilen Harfler Vurgulanır (.swiping)<br/>Üst Kayan Şerit: [ K • I • Y • A • M • E • T ]"]
    D --> E["Kullanıcı Parmağını Kaldırır<br/>(pointerup / touchend)"]
    E --> F{"Oluşan Kelime 4 Seçenekten [A, B, C, D] Birine Uyuyor mu?"}
    F -->|Eşleşti - Doğru Şık| G["✓ İlgili Seçenek Kartı Yeşil/Zümrüt Yanar (.selected-correct)<br/>Izgaradaki Kelime Altın Renkle Kilitlenir (.solved)<br/>+20 Motivasyon Puanı"]
    F -->|Eşleşti - Yanlış Şık| H["✗ İlgili Seçenek Kartı Kırmızı Yanar (.selected-wrong)<br/>Hafif Titreme ve Doğru Şıkkın İfşası"]
    F -->|Eşleşmedi| I["Seçim İptal Edilir, Izgara Temizlenir"]
    G --> J["Orijinal Uthmânî 2 Arapça Metin (zakirun.com.woff2) Gösterilir"]
    J --> K["Mahmoud Khalil Al-Husary (Muallim) Tilâveti Başlar"]
```

### 1. Parmakla Sürükleme ve Doğrultu (Pointer & Touch Engine)
1. **`onCrosswordPointerDown(cell, r, c)`:**
   - Siyah olmayan bir hücreye dokunulduğunda sürükleme başlar (`isCrosswordSwiping = true`).
   - Başlangıç hücresi diziye eklenir ve `.swiping` sınıfı alır.
2. **`onCrosswordPointerEnter(cell, r, c)` & `onCrosswordTouchMove(e)`:**
   - Fare veya dokunmatik parmak hareket ettikçe, `document.elementFromPoint(touch.clientX, touch.clientY)` ile altındaki hücre tespit edilir.
   - **Doğrusal Hat Algoritması (`getCrosswordLine`):** Başlangıç koordinatı `(r1, c1)` ile varış koordinatı `(r2, c2)` arasında yatay, dikey veya çapraz düz çizgi çekilir. Araya giren siyah engel kareleri varsa hat kesilir.
   - Canlı seçim şeridinde `[ K • I • Y • A • M • E • T ]` anlık olarak oluşturulur.
3. **`onCrosswordPointerUp()` & Seçeneği Otomatik İşaretleme:**
   - Parmağın kaldırıldığı an kelime sabitlenir (tersi de kontrol edilir: örn. `TEMA` -> `AMET`).
   - Soruya ait 4 seçenek (`[A] KIYAMET`, `[B] HAKKA`, `[C] ZİLZAL`, `[D] GAŞİYE`) taranır.
   - Sürüklenen kelime seçeneklerden birinin metniyle örtüşüyorsa, **o seçenek kullanıcının nihai tercihi olarak anında işaretlenir**.
   - Eğer doğru şıksa, hem seçenek kartı zümrüt ışığıyla kilitlenir hem de bulmaca ızgarasındaki kelime kalıcı altın `.solved` zeminine kavuşur.

---

## 3. Görsel Tasarım ve Kullanıcı Görseliyle Uyumluluk

| Görsel Unsur | Kullanıcının Gazete Bulmacası Fotoğrafı | Zakirun Arayüzündeki Karşılığı |
| :--- | :--- | :--- |
| **Hücre Numaralandırması** | `1`, `18`, `38`, `60` gibi küçük üst köşe numaraları | `.cell-number` (Hücrenin sol üst köşesinde 8px altın renkli serif numaralar) |
| **Siyah Bloklar** | Kare bulmacayı bölen simetrik siyah kareler | `.crossword-black` (Koyu lacivert-siyah gölgeli mermer doku) |
| **Daireli Hücreler** | Bazı harflerin etrafındaki çemberler | `.has-circle` (İç içe altın halka efekti) |
| **Kırmızı Ok Göstergesi** | Kullanıcının 60 no'lu satıra çizdiği kırmızı ok | `.crossword-red-arrow-indicator` (Aktif satırın solunda nabız atan `➔` animasyonu) |
| **Kelimeler** | `B E T A` gibi yerleşmiş harfler | Büyük, net, okunaklı serif harfler (`B`, `E`, `T`, `A`) |
| **Kayan Harf Şeridi** | Seçilen kelimenin anlık takibi | `.crossword-selection-ribbon` (`[ S • E • Ç • İ • L • E • N ]`) |
| **4 Şıklı Seçenekler** | Bulmaca altı seçenek paneli | `.crossword-options-grid` (`[A]`, `[B]`, `[C]`, `[D]` etkileşimli kartları) |

---

## 4. Tek Kişilik (Solo) ve 2 Kişilik (1v1 Düello) Modları

| Özellik | Tek Kişilik (Solo Bulmaca) | 2 Kişilik Hâfız Düellosu (1v1) |
| :--- | :--- | :--- |
| **Amaç** | Gazete bulmacası ızgarasında parmakla sürükleyerek âyet sorularını çözmek | 20 Bot Hâfızdan birine karşı 5 turluk hızlı bulmaca yarışı |
| **Tur Sayısı** | 10 Zengin Küratörlü Kur'an Seviyesi | 5 Turluk Hızlı Karşılaşma |
| **Puanlama** | Her doğru kelime 20 Puan (Maksimum 100 Puan) | Her tur galibiyeti 20 Puan (Maksimum 100 Puan) |
| **Rakip Durumu** | Bireysel Hıfz Pratiği | 20 Bot Hâfız (Ahmet, Mustafa, Tarık, vb.), canlı hamle akışı |
| **Bot Canlı Hamlesi** | Yok | Botun ızgarayı incelemesi, harfleri sürüklemesi ve seçeneği işaretlemesi |
| **Kazanma Koşulu** | 5 turda 100 puana ulaşmak | Bottan önce doğru kelimeyi sürükleyip seçeneği işaretlemek |
| **Sonuç** | Husary tilâveti eşliğinde âyet meâli ve tefsir notu | Maç skoru, ELO değişimi (`+20 ELO`), SQLite veritabanı kaydı |

---

## 5. API Uç Noktaları

| Metod | Uç Nokta | Açıklama |
| :--- | :--- | :--- |
| `GET` | `/api/gameshow/crossword-swipe/rounds?count=5` | 10×10 ızgara, soru, 4 şık, kırmızı ok satırı ve Uthmânî 2 verisini döner. |
| `POST` | `/api/gameshow/crossword-swipe/duel/match` | 1v1 Bulmaca Düellosu başlatır; ELO'ya uygun botu eşleştirir ve 5 tur üretir. |
| `POST` | `/api/gameshow/crossword-swipe/duel/simulate-bot-round` | Botun bulmacayı çözme ve şıkkı işaretleme süresini hesaplar (refleks simülasyonu). |
| `POST` | `/api/gameshow/crossword-swipe/duel/finish` | Düelloyu tamamlar, ELO derecesini hesaplar, `hafizlik_matches` tablosuna kaydeder. |
| `POST` | `/api/gameshow/crossword-swipe/duel/simulate-bot-match` | İki bot arasında 5 turluk tam bir Bulmaca Düellosu maçını simüle eder. |

---

## 6. Otomasyon Test Süiti (43/43 Başarılı - %100)

[`test_gameshow_suite.py`](file:///E:/Kuran%20TV2026/Database/bulutveritabani/test_gameshow_suite.py) süiti 43 teste genişletilmiş ve tüm testler %100 başarıyla geçmiştir:

```
[✅ GEÇTİ] Zakirun Uthmânî 2 WOFF2 Font Dağıtımı -> 187452 bayt
[✅ GEÇTİ] Anasayfa HTML & Sade Lobi Mimarisi -> Lobi ve Yatay Masalar Doğrulandı
[✅ GEÇTİ] 20 Hâfız Bot Kullanıcı Varlığı -> 25 bot kayıtlı
[✅ GEÇTİ] Maksimum 100 Puan Kuralı Denetimi -> Tüm bot skorları <= 100
[✅ GEÇTİ] Model 1: 11 Basamaklı Soru Merdiveni -> 11 Basamak & 100 Puan Zirvesi
[✅ GEÇTİ] Model 1: Hâfızlık Muallim Kāri (Husary Audio CDN) -> Husary Muallim akışı doğrulandı
[✅ GEÇTİ] Model 2: Kur'an Bulmaca & Kelime Oyunu API -> 5 Tur x 20 Puan = Maks. 100 Puan
[✅ GEÇTİ] Âyet Blokları: Seviyeler & Uthmânî 2 Entegrasyonu -> 5 Seviye Hazır
[✅ GEÇTİ] Âyet Blokları 2 Kişilik Düello: 1v1 Eşleşme & 5 Tur -> Düello ID doğrulanmıştır
[✅ GEÇTİ] Sürükle-Bırak: HTML5 Seviyeler & Havuz Doğrulaması -> 5 Seviye, Havuz: 15 Harf
[✅ GEÇTİ] Sürükle-Bırak 2 Kişilik Düello: 1v1 Eşleşme & 5 Tur -> Düello ID: dd-duel-89338
[✅ GEÇTİ] Sürükle-Bırak: Bot Canlı Harf Sürükleme Simülasyonu -> 16 Harf Sürükleme Süresi: 14.96 sn
[✅ GEÇTİ] Sürükle-Bırak Düello: Sonuçlandırma, ELO & SQLite Kaydı -> Kazanan: Siz, Delta: +20 ELO
[✅ GEÇTİ] 20 Bot Arenası: Tam 1v1 Sürükle-Bırak Bot Düellosu -> Mustafa Y. vs Tarık B.
[✅ GEÇTİ] Kare Bulmaca (Swipe-to-Select): Seviyeler, 10x10 Izgara & Kırmızı Ok -> 5 Seviye, 10x10 Matris Doğrulandı
[✅ GEÇTİ] Kare Bulmaca (Swipe-to-Select): 1v1 Düello Eşleşmesi -> cw-duel-58992 (Rakip: Bekir D.)
[✅ GEÇTİ] Kare Bulmaca (Swipe-to-Select): Bot Çözme Simülasyonu -> Bot Süresi: 4.88 sn, Doğru: Evet
[✅ GEÇTİ] Kare Bulmaca (Swipe-to-Select): Düello Sonuçlandırma & ELO -> Kazanan: Siz, Delta: +20 ELO
[✅ GEÇTİ] Kare Bulmaca (Swipe-to-Select): Tam 1v1 Bot Maç Simülasyonu -> 5 Tur, Kazanan: Enes Ç.

=================================================================
📊 TEST RAPORU SONUCU: 43 GEÇTİ / 0 BAŞARISIZ
🎯 Başarı Oranı: %100.0
=================================================================
```

---

## 7. Temel İlkeler ve Kurallar Uyumu

1. **Motivasyon Puanı Sınırı:** Kesinlikle maksimum **100 Puan** (5 Tur × 20 Puan). Para, bahis, altın sikke veya yapay sevap/hasenat hesabı asla barındırmaz.
2. **Yazı Tipi & Hat:** Ayetler `ayahs.quran_uthmani2` sütunundan çekilmekte ve `zakirun.com.woff2` özel yazı tipiyle (`.quran-font`) sunulmaktadır.
3. **Kāri Tilâveti:** Mahmoud Khalil Al-Husary (Muallim) hıfz talimi kıraati her doğru çözülen kelimeden sonra otomatik olarak dinletilebilir.
4. **Çoklu Giriş Desteği:** 
   - Dokunmatik Ekranlar (Mobil / Tablet): `touchstart` -> `touchmove` -> `touchend` ile parmak kaydırarak kelime seçme.
   - Fare (Masaüstü): Sol tıkla basılı tutup hücreler üzerinde sürükleme ve bırakma.
   - Fiziksel Klavye: `A`, `B`, `C`, `D` tuşlarıyla şık seçebilme; `ESC` ile seçimi temizleme.
