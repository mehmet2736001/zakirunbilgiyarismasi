# 🧠 Kur'an TV 2026 // Kur'an Ezberleme (Hıfz) Uygulamaları Geliştirme Master Planı

> [!IMPORTANT]
> **Temel Amaç:** 3.14 GB'lık veritabanımızdaki 6.236 âyet, 77.429 kelime morfolojisi ve Quran.com V4 ses motorunu kullanarak; dünyadaki en modern bilişsel pedagoji (Aralıklı Tekrar / SRS, Fotoğrafik Hafıza, Kademeli Karartma ve Eşli Mümeyyiz) yöntemleriyle donatılmış **1, 2, 3 ve 4 kişilik Kur'an Ezberleme Platformu** inşa etmektir.

---

## 🗺️ 1. Hıfz Ekosistemi Genel Mimarisi

```mermaid
flowchart TD
    subgraph Engine ["⚡ Veri ve Ses Motoru"]
        DB[("kuran_master_fihrist_v2.db<br/>(6.236 Âyet & 77.429 Kelime)")]
        AudioEngine["Quran.com V4 Audio CDN<br/>(Husary Muallim & Kelime Sesleri)"]
        SRSEngine["SRS / Leitner Algoritması<br/>(Aralıklı Tekrar Motoru)"]
    end

    subgraph Modes ["🎮 Çoklu Oyuncu Ezber Modları"]
        SoloMode["👤 1 Kişilik Mod<br/>(Hâfızın Bireysel Atölyesi)"]
        DuelMode["⚔️ 2 Kişilik Mod<br/>(Karşılıklı Eşli Düello & Mümeyyiz)"]
        GroupMode["👥 3-4 Kişilik Mod<br/>(Hafızlar Halkası & Sınıf/Aile)"]
    end

    subgraph Curriculum ["📜 Hıfz Müfredat Paketleri"]
        P1["🌟 Seviye 1: Namaz Sûreleri & Âyetleri"]
        P2["⚡ Seviye 2: 30. Cüz (Amme Cüzü - 37 Sûre)"]
        P3["💎 Seviye 3: Faziletli Sûreler (Yâsîn, Mülk, Nebe...)"]
        P4["👑 Seviye 4: Osmanlı Usûlü Tam Hıfz (604 Sayfa)"]
    end

    Engine --> Modes
    Curriculum --> Modes
```

---

## 🔬 2. Bilimsel ve Pedagojik Hıfz Metotları

Uygulamalar sadece kuru ezber yerine insan beyninin hatırlama fizyolojisine uygun şu 5 temel teknik üzerine kurulacaktır:

```mermaid
mindmap
  root((Hıfz Pedagojisi))
    Aralıklı Tekrar (SRS / Leitner)
      Unutma eğrisine karşı zamanlanmış hatırlatma
      Zayıf âyetleri sık, sağlam âyetleri seyrek sorma
    Kademeli Karartma (Fading)
      %0 Tam Metin
      %25 Hafif İpucu
      %50 Kritik Kelimeler
      %100 Kör Ezber
    Fotoğrafik Sayfa Hafızası
      15-Satır Medine mizanpajı
      Sağ-sol sayfa, üst-alt köşe konumlandırması
    Zincirleme Metodu (Chaining)
      Âyet sonu ile sonraki âyet başını kilitleme
      Durak ve vasıl refleksleri
    Müteşâbih Âyet Ayrımı
      Birbirine benzeyen âyet tuzakları
      Farklı kelimeyi ayırt etme refleksi
```

---

## 🎯 3. Kişi Sayısına Göre Uygulama Modülleri

### 3.1 👤 1 Kişilik Mod: "Hâfızın Bireysel Atölyesi"
Bireysel olarak sûre ezberleyen, ezber tazeleyen veya hafızlık yapanlar için kişisel gelişim laboratuvarı:

1. **Kademeli Kelime Karartma (Fading & Cloze):**
   * Âyet 4 seviyede gizlenir (%0, %30, %60, %100).
   * Kullanıcı gizli kelimeye tıkladığında kelime yeşil parlayarak açılır ve **Quran.com ses motorundan o kelimenin telaffuzu çalar**.
2. **Kelime İnşa Bulmacası (Scramble Puzzle):**
   * Karışık saçılan kelimelere doğru sırayla tıklanarak âyet baştan sona dizilir. Tıklanan her kelimenin sesi işitilir; yanlış tıklamada kart titrer (shake). Âyet bitince tam tilavet çalar.
3. **Sayfa Isı Haritası (Hıfz Heatmap):**
   * 604 sayfanın her bir âyeti renk kodlanır:
     * 🟢 **Yeşil (Sağlam):** 3 defa hatasız okunan âyetler.
     * 🟡 **Sarı (Orta):** Takılma yaşanan, tekrar gereken âyetler.
     * 🔴 **Kırmızı (Ham / Zayıf):** Henüz ezberlenmemiş veya sık hata yapılan âyetler.
4. **Hıfz Tekrar Döngüsü (Audio Loop):**
   * Âyet `3x`, `5x`, `10x` veya `Sonsuz Döngü` ile Mahmoud Khalil Al-Husary'nin **Muallim (Eğitim)** tilavetinden dinlenir.

---

### 3.2 ⚔️ 2 Kişilik Mod: "Eşli Ezber & Mümeyyiz Düellosu"
İki hafız adayı, kardeş veya arkadaşın aynı cihazda (veya online) karşılıklı çalıştığı mod:

1. **Karşılıklı Bölünmüş Ekran (Split-Screen Düello):**
   * Ekran sol (Oyuncu 1 - Cyan) ve sağ (Oyuncu 2 - Rose) olarak ayrılır.
   * Klavye tuşları (`A,S,D,F` vs `H,J,K,L`) veya dokunmatik ekran ile yarışılır.
   * 10 saniye süre içinde eksik kelimeyi veya sonraki âyeti ilk doğru seçen puanı kapar.
2. **Mümeyyiz (Hata Yakalama) Modu:**
   * Klasik medrese usulünde bir talebe okur, mümeyyiz takip eder.
   * Sistem ekrandaki âyetin bir kelimesini kasıtlı olarak benzer (müteşâbih) başka bir kelimeyle veya yanlış harekeyle değiştirir.
   * *"Hata Burada!"* butonuna ilk basıp yanlış kelimeyi gösteren oyuncu hanesine yüksek puan yazdırır.
3. **Paslaşmalı Mukabele (Turn-Based):**
   * 1. Âyeti Oyuncu 1 tamamlar $\rightarrow$ 2. Âyeti Oyuncu 2 tamamlar.
   * Hata yapan oyuncu can kaybeder; amaç sûreyi ortaklaşa hatasız bitirmektir.

---

### 3.3 👥 3 ve 4 Kişilik Mod: "Hafızlar Halkası & Aile/Sınıf Turnuvası"
Grup, Kur'an kursu sınıfı veya aile ortamında toplu ezber yarışmaları:

1. **Hafızlar Halkası (Zincirleme Hıfz):**
   * 3 veya 4 oyuncu (🟢 Zümrüt, 🔵 Safir, 🟡 Kehribar, 🔴 Yakut).
   * Sıra kime gelirse ekranda onun köşesi neon parlar ve 15 saniyelik sayaç başlar.
   * Sıradaki oyuncu âyetini doğru tamamlayınca zincir bir sonraki oyuncuya aktarılır.
   * Zinciri koparmadan sûreyi tamamlayan grup *"Kusursuz Halka Beratı"* kazanır.
2. **Refleks Ezber Trivia (Kahoot Tarzı Yarışma):**
   * Ortaya âyet sorusu düşer. Ekranın köşelerinde her oyuncunun 4'er adet renkli butonu bulunur.
   * Hızlı ve doğru basan en yüksek puanı alır.
   * Her turun ardından canlı liderlik podyumu animasyonla yükselir.

---

## 📚 4. Ezber Müfredat Paketleri

| Paket | Kapsam | Hedef Kitle | Pedagojik Odak |
| :--- | :--- | :--- | :--- |
| **Paket 1: Namaz Sûreleri & Âyetleri** | Fâtiha, Fîl'den Nâs'a 10 Sûre, Âyetel Kürsî, Âmenerresûlü, Haşr Sonu | Çocuklar & Yeni Başlayanlar | Temel mahreç, kelime sıralama, tam ezber |
| **Paket 2: Amme Cüzü (30. Cüz)** | Nebe'den Nâs'a kadar tam 37 sûre (582 - 604. sayfalar) | Kur'an Kursu & Temel Hıfz | Kısa âyet zincirleme, son-ilk bağlantısı |
| **Paket 3: Faziletli Sûreler** | Yâsîn, Mülk, Nebe, Vâkıa, Rahmân, Kehf, Secde, Duhan, Fetih, Cuma | Yetişkinler & Cemaat | Uzun âyet bloklama, aralıklı tekrar |
| **Paket 4: Klasik Osmanlı Usûlü Hıfz** | 1. Cüzden 30. Cüze kadar tüm cüzlerin son sayfalarından geriye doğru | Hâfızlık Talebeleri | 15-satır sayfa hafızası, müteşâbih ayrımı |

---

## 🛠️ 5. Geliştirme Yol Haritası ve Sprintler

```mermaid
flowchart TD
    S1["Sprint 1: Canlı Arenanın Genişletilmesi (Mevcut)"] --> S2["Sprint 2: Sayfa Isı Haritası & SRS Algoritması"]
    S2 --> S3["Sprint 3: Mümeyyiz (Hata Yakalama) Modu"]
    S3 --> S4["Sprint 4: Müteşâbih Âyet Kütüphanesi & Testleri"]
    S4 --> S5["Sprint 5: Yerel Ağ / Online Çoklu Oyuncu Lobisi"]
```

### Sprint 1: Canlı Arenanın İleri Seviye Özellikleri *(Hemen Uygulanabilir)*
* [x] 1, 2, 3 ve 4 kişilik oyun motoru prototipi tamamlandı ([kuran_tv_ezber_arenasi.html](file:///e:/Kuran%20TV2026/Database/bulutveritabani/kuran_tv_ezber_arenasi.html)).
* [x] Quran.com V4 ses motoru (8 kāri, loop tekrar, kelime kelime ses) bağlandı.
* [ ] Namaz sûreleri ve Amme cüzü hızlı müfredat filtre butonlarının eklenmesi.
* [ ] Ezber tamamlandığında başarı sertifikası / karne görseli oluşturucu.

### Sprint 2: Aralıklı Tekrar (SRS / Spaced Repetition) ve Sayfa Isı Haritası
* Kullanıcının takıldığı âyetleri yerel veritabanında `user_progress` tablosuna kaydetme.
* 1 gün, 3 gün, 7 gün ve 30 gün aralıklarla unutulmaya yüz tutan âyetleri otomatik hatırlatma.
* 604 sayfalık yeşil-sarı-kırmızı ilerleme ısı haritası ekranı.

### Sprint 3: Mümeyyiz (Hata Bulma) ve Paslaşmalı Mukabele
* Veritabanından benzer kelimeleri otomatik çekerek âyet içine yapay hata enjekte eden algoritma.
* 2 kişilik modda "Mümeyyiz Testi" sekmesinin açılması.

### Sprint 4: Müteşâbih (Benzer) Âyetler Modülü
* Kur'an'da birbirine çok benzeyen ve hafızların en çok karıştırdığı âyet çiftlerinin (Örn: Bakara 48 vs Bakara 123; Âl-i İmrân vs Nisâ sonları) özel kıyaslama modu.

### Sprint 5: Çoklu Cihaz ve Sınıf Lobisi (WebRTC / WebSockets)
* Sınıftaki veya evdeki herkesin kendi cep telefonundan tek bir ekrana bağlanıp 4'lü yarışmaya katılabildiği ortak lobi sistemi.

---

## 📌 Sonraki Adım Kararı

Bu plana göre ilk olarak hangi geliştirmeyi hayata geçirelim?

1. **Adım A (Mevcut Arenaya Müfredat ve Sertifika Eklemek):** Namaz sûreleri, Yâsîn, Mülk gibi hazır ezber paketlerini ve sûre bitiminde çıkan başarı karnesini eklemek.
2. **Adım B (Mümeyyiz - Hata Yakalama Modunu Kodlamak):** 2 kişilik moda sistemin bilerek yanlış kelime koyduğu ve oyuncuların hatayı bulduğu yarışma mekaniğini eklemek.
3. **Adım C (Sayfa Isı Haritası ve Ezber Takipçisi):** Ezberlenen âyetlerin yeşil/sarı kaydedildiği kişisel takip panelini inşa etmek.
