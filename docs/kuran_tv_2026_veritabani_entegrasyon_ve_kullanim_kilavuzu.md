# 🚀 Kur'an TV 2026 Veritabanı Entegrasyon ve Geliştirici Kılavuzu (Nihai Sürüm)

> [!IMPORTANT]
> **Belge Amacı:** Bu kılavuz, **Kur'an TV 2026** platformunun (Web, Smart TV, Mobil) yazılım ekibi ve yapay zekâ geliştirme asistanları için hazırlanmıştır. 
> Projenin ana veri deposu olan **`kuran_master_fihrist_v2.db`** (1.18 GB, 21 temel tablo, 6 hazır görünüm, 1.75 milyon satır) veritabanından **mikrosaniyeler içinde** veri çekme, 15 satırlı Mushaf mizanpajı, harita/atlas gösterimi, Esbâb-ı Nüzûl ve tam metin arama algoritmalarını adım adım açıklar.

---

## 1. Genel Mimari ve Veritabanı Künyesi

* **Veritabanı Dosyası:** `kuran_master_fihrist_v2.db`
* **Format:** SQLite 3 (UTF-8, WAL Modu aktif)
* **Toplam Tablo Sayısı:** 21 Temel Tablo + 6 Hazır Görünüm (`VIEW`) + 1 FTS5 Arama Tablosu
* **Toplam Kayıt Sayısı:** 1.758.357 satır
* **İndeks Sayısı:** 29 adet özel B-Tree indeksi
* **Veri Bütünlüğü:** `PRAGMA integrity_check = ok` (%100 sıfır kayıp)

```mermaid
flowchart TD
    App["🖥️ Kur'an TV Ön Yüzü (Smart TV / Web / Mobil)"] --> Cache["⚡ Bellek Önbelleği (RAM / Prefetching)"]
    Cache --> API["⚙️ API & Servis Katmanı"]
    API --> Views["👁️ 6 Hazır Görünüm (Mushaf, Kelime, Atlas, Nüzul)"]
    API --> FTS["🔍 FTS5 Arama Motoru (fts_mealler_tr)"]
    API --> Core["🗄️ Master Veritabanı (kuran_master_fihrist_v2.db)"]
    Views --> Core
    FTS --> Core
```

---

## 2. Hazır SQL Görünümleri (Views) Kataloğu

Veritabanında karmaşık `JOIN` sorguları yazmaya gerek kalmadan doğrudan çağrılabilecek 6 hazır görünüm:

| # | Görünüm Adı | Görevi ve Kullanım Alanı |
| :-: | :--- | :--- |
| 1 | `v_mushaf_sayfa` | Mushaf sayfası açıldığında sayfanın tüm ayetlerini ve 14 hattını tek seferde döner. |
| 2 | `v_mushaf_15lines` | **[YENİ]** Matbaa kalitesinde 15 satırlı Medine Mushafı mizanpajını satır satır çizer (`line_no`, kelime aralıkları ve `font_name`). |
| 3 | `v_turkce_mealler` | Ayetin ilk 5 büyük Türkçe mealini (Diyanet, Elmalılı, Öztürk, Esed, Yıldırım) tek satırda verir. |
| 4 | `v_kelime_tahlil` | Ayetteki her kelimenin 13 hattını, Türkçe/İngilizce karşılığını, kökünü ve mazi/muzari fiil çekimini anında getirir. |
| 5 | `v_asbab_al_nuzul` | **[YENİ]** Ayetin nüzul sebebini, tarihi arka planını ve rivayet kaynağını (Vâhidî) tek sorguda sunar. |
| 6 | `v_quran_atlas` | **[YENİ]** Kur'an'da geçen 32 kutsal mekânın GPS koordinatlarını, açıklamalarını ve ilgili ayetleri haritada göstermek için birleştirir. |

---

## 3. Işık Hızında Veri Çekme Algoritmaları (Senaryolar)

### Senaryo 1: 15 Satırlı Orijinal Medine Mushafı Renderı (KFGQPC QCF v4)
Smart TV'de basılı Medine Mushafı'nın satır satır aynısını çizmek için `v_mushaf_15lines` kullanılır:

```sql
-- Örnek: 1. Sayfanın (Fatiha) 15 satırlık orijinal mizanpajı
SELECT page_no, line_no, font_name, verse_key, sure_name, ayah_id, word_start, word_end
FROM v_mushaf_15lines 
WHERE page_no = 1
ORDER BY line_no ASC;
```

---

### Senaryo 2: Esbâb-ı Nüzûl (İniş Sebebi) Yükleme
Kullanıcı kumandadan "İniş Sebebi" butonuna bastığında:

```sql
-- Örnek: Bakara 89. ayetin nüzul sebebi
SELECT verse_key, sure_name, source, context_text 
FROM v_asbab_al_nuzul 
WHERE ayet_id = '002089';
```

---

### Senaryo 3: Kur'an Coğrafya Atlası (Harita Gösterimi)
Kullanıcı harita moduna geçtiğinde veya tarihi bir mekân geçen ayete geldiğinde:

```sql
-- Örnek: Cûdî Dağı, Tur Dağı veya Babil geçen ayetleri haritada listeleme
SELECT name_tr, name_ar, category, latitude, longitude, country, description, verse_key, sure_name
FROM v_quran_atlas 
WHERE verse_key = '11:44'; -- Cûdî Dağı
```

---

### Senaryo 4: Kıraat Kıyaslama (Hafs vs. Verş)
Kuzey Afrika'da okunan Nâfi kıraati (Verş rivayeti) ile Asım kıraati (Hafs) kıyası:

```sql
SELECT verse_key, quran_uthmani AS hafs, quran_warsh AS warsh 
FROM ayahs 
WHERE ayet_id = '001004';
```

---

### Senaryo 5: 38 Türkçe Meal ve 225 Dünya Mealinden Seçim
```sql
-- Örnek: Bakara 255 için Celal Yıldırım veya Adem Uğur meali
SELECT edition_id, text 
FROM translations 
WHERE ayet_id = '002255' 
  AND edition_id IN ('tr-celal-yildirim', 'tr-adem-ugur', 'tr-diyanet-yeni');
```

---

### Senaryo 6: FTS5 Canlı Arama Motoru
38 Türkçe meal içinde 1.4 milyon satır taranırken **< 3 milisaniyede** sonuç getirme:

```sql
SELECT ayet_id, verse_key, edition_id, snippet(fts_mealler_tr, 3, '<b>', '</b>', '...', 15) AS vurgu
FROM fts_mealler_tr 
WHERE text MATCH 'adalet*' 
LIMIT 20;
```

---

## 4. REST API Endpoint Şablonları

Frontend veya TV uygulamanızın haberleşeceği standart API uç noktaları:

| HTTP Metodu | Endpoint Yolu | Görevi | Veritabanı Karşılığı |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/mushaf/page/:page_no` | Mushaf sayfası ayetleri ve hatları | `v_mushaf_sayfa` |
| `GET` | `/api/mushaf/page/:page_no/lines` | **[YENİ]** 15 Satırlı Medine Mushaf mizanpajı | `v_mushaf_15lines` |
| `GET` | `/api/ayah/:verse_key/mealler` | Ayetin ilk 5 büyük Türkçe meali | `v_turkce_mealler` |
| `GET` | `/api/ayah/:verse_key/translation/:edition_id` | 225 mealden istenen edisyon | `translations` |
| `GET` | `/api/ayah/:verse_key/tafsir/:edition_id` | 24 tefsirden istenen edisyon | `tafsirs` |
| `GET` | `/api/ayah/:verse_key/asbab` | **[YENİ]** Ayetin iniş sebebi (Asbab al-Nuzul) | `v_asbab_al_nuzul` |
| `GET` | `/api/atlas/places` | **[YENİ]** 32 Kutsal mekân ve GPS koordinatları | `quran_places` |
| `GET` | `/api/atlas/place/:place_id` | **[YENİ]** Mekân detayı ve ilgili ayetler | `v_quran_atlas` |
| `GET` | `/api/ayah/:verse_key/words` | Kelime kelime tahlil ve fiil bâbları | `v_kelime_tahlil` |
| `GET` | `/api/search?q=kelime` | FTS5 canlı tam metin araması | `fts_mealler_tr` |
| `GET` | `/api/fihrist/topics` | Konulu fihrist konu başlıkları | `fihrist_topics` |
| `GET` | `/api/fihrist/topic/:topic_id` | Konunun geçtiği ayetler | `fihrist_ayahs` |

---

## 5. Yazılımcılar İçin Kritik Performans Kuralları

> [!CAUTION]
> 1. **`SELECT * FROM translations` yapmayın**: 1.4 milyon satırı belleğe çekmeyin; daima `WHERE ayet_id = ?` veya `edition_id = ?` kullanın.
> 2. **Metin aramalarında `LIKE '%...%'` yerine `fts_mealler_tr` kullanın**.
> 3. **Tefsir ve nüzul sebeplerini tembel (on-demand) yükleyin**: Sadece kullanıcı butona bastığında çağırın.
> 4. **Veritabanını `readonly: true` ve WAL modunda açın**: Maksimum okuma hızına ulaşın.
