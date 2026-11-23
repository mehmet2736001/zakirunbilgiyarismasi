# 🚀 Kur'an TV 2026 // Kapsamlı Uygulama Geliştirme Master Planı & Sistem Mimarisi

> [!IMPORTANT]
> **Proje Vizyonu:** Kur'an TV 2026; 3.14 GB'lık master veritabanı (`kuran_master_fihrist_v2.db`), Turso Bulut Altyapısı (`libsql://kuran-tv-2026-zakirun001...`) ve Quran.com V4 ses motoru üzerinde çalışan, dünyanın en kapsamlı, en hızlı ve bilimsel Kur'an-ı Kerim inceleme, araştırma ve ezberleme ekosistemidir.

---

## 🏗️ 1. Genel Sistem Mimarisi

```mermaid
flowchart TD
    subgraph DataLayer ["🗄️ Veri ve Bulut Katmanı"]
        LocalDB[("kuran_master_fihrist_v2.db<br/>(3.14 GB SQLite WAL Engine)")]
        TursoCloud[("Turso Cloud LibSQL<br/>(aws-eu-west-1 Replicated)")]
        QuranComAudio["Quran.com V4 Audio CDN<br/>(8 Kāri & 77K Kelime Sesi)"]
    end

    subgraph BackendLayer ["⚡ Çekirdek Servis Motoru (FastAPI & Uvicorn)"]
        KernelAPI["server.py (Port 8000)<br/>RESTful & FTS5 Search API"]
        HifzEngine["Hıfz & Quiz Generator API<br/>(/api/hifz/...)"]
        AudioResolver["Audio & Reciter Resolver<br/>(/api/audio/...)"]
    end

    subgraph AppModules ["🖥️ Kur'an TV 2026 Uygulama Modülleri"]
        MushafMod["📖 1. 15-Satır Mushaf & Hat<br/>(604 Sayfa Medine Mizanpajı)"]
        MorphMod["🔬 2. Kelime İ'rab & Morfoloji<br/>(77.429 Kelime & Kök Ağacı)"]
        MealTefsirMod["📚 3. Karşılaştırmalı Meâl & Tefsir<br/>(717 Edisyon & Büyük Tefsirler)"]
        Atlas3DMod["🛰️ 4. 3D Kutsal Mekânlar Atlası<br/>(32 GPS Mekânı & WebGL)"]
        EzberArenaMod["🎯 5. Hıfz & Ezber Arenası<br/>(1, 2, 3, 4 Kişilik & Canlı Ses)"]
        SearchMod["🔍 6. Kuantum FTS5 Arama<br/>(Milisaniyelik 4.47M Arama)"]
    end

    DataLayer --> BackendLayer
    BackendLayer --> AppModules
```

---

## 🎯 2. Temel Uygulama Modülleri ve Fonksiyonel Kapsam

### Modül 1: 📖 15-Satır Medine Mushafı (604 Sayfa Okuma Modu)
* **Kaynak Tablolar:** `mushaf_layout_15lines`, `ayahs`, `words`, `surahs`.
* **Özellikler:**
  * Kral Fehd Matbaası (KFGQPC QCF v4) standardında her sayfada tam 15 satır orijinal hat dizilimi.
  * Sayfa sayfa akıcı geçiş, âyet ve kelime bazlı odaklanma (hover/highlight).
  * Çoklu Hat Desteği: Klasik Uthmânî, İmlâî, İndo-Pak, Verş ve Kâlûn rivayetleri.
  * Sayfa kenarlarında Cüz, Hizb ve Secde âyeti işaretleri.

### Modül 2: 🔬 Kelime Kelime İ'rab, Sarf ve Nahiv Laboratuvarı
* **Kaynak Tablolar:** `words`, `root_arabic`, `lemma`.
* **Özellikler:**
  * 77.429 kelimenin her biri için: Gramer rolü (İsim, Fiil, Harf), İ'rab durumu (Merfû, Mansûb, Mecrûr, Meczûm), Kök ve Lemma bilgisi.
  * Kök frekans analizi: Tıklanan bir kökün Kur'an'da geçtiği tüm diğer âyetleri anında listeleme.
  * Her kelimenin orijinal telaffuzunu tek tıkla dinleme (`audio.qurancdn.com/wbw/...`).
  * Türkçe, İngilizce, Almanca, Fransızca, Rusça kelime meâlleri.

### Modül 3: 📚 Karşılaştırmalı Meâl, Tefsir ve Esbâb-ı Nüzûl Külliyatı
* **Kaynak Tablolar:** `translations` (4.47M satır), `tafsirs` (113.8K satır), `asbab_al_nuzul` (430 kayıt).
* **Özellikler:**
  * **Yan Yana Meâl Karşılaştırma:** 106 Türkçe meâl (Diyanet, Elmalılı, Ömer Nasuhi Bilmen, Hasan Basri Çantay, Ali Bulaç, Suat Yıldırım vb.) arasından seçilen meâlleri alt alta/yan yana inceleme.
  * **Büyük Tefsir Külliyatı:** Tefsîru'l-Celâleyn, Siraj Tefsiri ve Elmalılı Hamdi Yazır Hak Dini Kur'an Dili tam metin tefsiri.
  * **Esbâb-ı Nüzûl Gezgini:** Âyetin iniş sebebi, tarihi bağlamı ve Vâhidî kaynaklı rivayetleri.

### Modül 4: 🛰️ 3D Kutsal Mekânlar ve Kur'an Coğrafya Atlası
* **Kaynak Tablolar:** `quran_places` (32 kutsal mekân), `quran_place_ayahs` (109 âyet ilişkisi).
* **Özellikler:**
  * Three.js / WebGL tabanlı interaktif küre ve harita telemetrisi.
  * Kâbe-i Muazzama, Mescid-i Aksâ, Tûr-ı Sînâ, Cûdî Dağı, Sebe Krallığı, Semûd ve Medyen diyarlarının kesin GPS koordinatları.
  * İlgili mekânda geçen âyetleri coğrafi harita üzerinde canlı okuma.

### Modül 5: 🎯 1, 2, 3 ve 4 Kişilik Hıfz & Ezber Arenası *(Canlı Devrede)*
* **Dosya & Servis:** [kuran_tv_ezber_arenasi.html](file:///e:/Kuran%20TV2026/Database/bulutveritabani/kuran_tv_ezber_arenasi.html) · `http://127.0.0.1:8000/ezber`
* **Özellikler:**
  * **1 Kişilik Mod:** Kademeli Fading (%0 - %100 gizleme), Kelime Dizme (Scramble Puzzle), Eksik Kelime Refleksi, Sonraki Âyeti Çağırma.
  * **2 Kişilik Mod:** Karşılıklı bölünmüş ekran (Split-Screen) düellosu, klavye kısayolları (`A,S,D,F` vs `H,J,K,L`), zaman bonusu.
  * **3-4 Kişilik Mod:** Hafızlar Halkası (Sıra tabanlı zincir hıfz) ve Refleks Quiz (Kahoot tarzı).
  * **Quran.com Ses Motoru:** 8 Kāri (Alafasy, Husary Muallim, AbdulBaset, Minshawi vb.), 1x-10x-Sonsuz tekrar döngüsü, kelime kelime ses.

### Modül 6: 🔍 Kuantum FTS5 Arama ve Anlamsal Fihrist
* **Kaynak Tablolar:** `fts_translations`, `fts_tafsirs`, `fts_ayahs`, `fihrist_topics`, `fihrist_categories`.
* **Özellikler:**
  * 4.47 milyon meâl kaydı ve 113.835 tefsir satırı içinde **3 milisaniye** altında tam metin arama.
  * Konu fihristi ağacı: İman, İbadet, Ahlak, Kıssalar, Ahiret vb. konulara göre gruplanmış âyetler.

---

## 📅 3. Uygulama Geliştirme Aşamaları (6 Fazlı Yol Haritası)

```mermaid
flowchart LR
    F1["Faz 1: Çekirdek UI & Mushaf Sayfaları"] --> F2["Faz 2: Morfoloji & Kök Laboratuvarı"]
    F2 --> F3["Faz 3: Meâl & Tefsir Külliyatı"]
    F3 --> F4["Faz 4: 3D Atlas & Coğrafya"]
    F4 --> F5["Faz 5: Hıfz Arenası & Lobi"]
    F5 --> F6["Faz 6: PWA & Masaüstü Paketleme"]
```

| Faz | Kapsam | Çıktı / Teslimat | Durum |
| :--- | :--- | :--- | :--- |
| **Faz 1** | 604 Sayfalık 15-Satır Mushaf Arayüzü | Sayfa sayfa hat akışı, cüz/hizb navigasyonu | ⏳ Hazırlanıyor |
| **Faz 2** | Kelime İ'rab ve Kök Ağacı Gezgini | 77.429 kelimenin morfolojik popup paneli | ⏳ Planlandı |
| **Faz 3** | Karşılaştırmalı Meâl ve Tefsir Arayüzü | Çoklu meâl karşılaştırma tablosu & Celâleyn/Elmalılı | ⏳ Planlandı |
| **Faz 4** | 3D Atlas ve Harita Entegrasyonu | WebGL Kutsal Mekânlar Telemetrisi | ✅ Prototip Hazır |
| **Faz 5** | Çok Oyunculu Hıfz Arenası ve Ses Motoru | 1-4 Kişilik Ezber Arenası + Quran.com V4 Audio | ✅ Canlı Devrede |
| **Faz 6** | PWA ve Masaüstü (Tauri/Electron) Paketleme | Windows/Mac/Linux tek tıkla çalışan offline kurulum | ⏳ Planlandı |

---

## 🛠️ 4. Teknoloji Yığını (Tech Stack)

* **Ön Yüz (Frontend):** 
  * Modern Responsive HTML5 / Tailwind CSS / Vanilla JS (Sıfır bağımlılık, ultra hafif ve ışık hızında yükleme)
  * Three.js (3D Kutsal Mekânlar & Astronomi)
  * Canvas Confetti & Modern Animasyonlar
* **Arka Yüz (Backend):** 
  * Python 3.11 + FastAPI + Uvicorn (Native SQLite WAL 0.1ms Engine)
* **Veritabanı Katmanı:** 
  * Yerel: `kuran_master_fihrist_v2.db` (SQLite 3.45 WAL)
  * Bulut: Turso LibSQL Edge Database (`kuran-tv-2026-zakirun001.aws-eu-west-1.turso.io`)
* **Ses & Medya Akışı:** 
  * Quran.com V4 API & Cloudflare Audio CDN (128kbps MP3 + WBW Audio)
* **Paketleme & Dağıtım:**
  * Web / PWA (Tarayıcıda tek tıkla kurulum)
  * Windows Desktop (One-click launcher `.bat` & opsiyonel Tauri desktop paketi)

---

## 📌 Sonraki Adım Kararı

Bu plana göre geliştirmeye hangi modülle devam etmek istersiniz?
1. **Modül 1 (15-Satır Medine Mushafı):** 604 sayfalık orijinal Mushaf mizanpajı ve sayfa çevirme motoru.
2. **Modül 2 (Kelime Morfoloji & İ'rab):** Tıklanan kelimenin kökünü, türevlerini ve Kur'an'daki frekans haritasını çıkaran analiz laboratuvarı.
3. **Modül 3 (Karşılaştırmalı Meâl & Tefsir Külliyatı):** 106 Türkçe meâli yan yana getiren ve Elmalılı/Celâleyn tefsirlerini sunan panel.
