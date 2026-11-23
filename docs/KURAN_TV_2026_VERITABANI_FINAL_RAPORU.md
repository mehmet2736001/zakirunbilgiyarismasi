# 📖 Kur'an TV 2026 Dev Master Veritabanı Nihai Raporu (Nihai Üretim Sürümü)

> [!IMPORTANT]
> **Dosya Yolu:** `e:\Kuran TV2026\Database\bulutveritabani\kuran_master_fihrist_v2.db`
> **Dosya Boyutu:** **~2.99 GB (3.136.356.352 Bayt)**
> **Genel Durum:** 21 Temel Tablo + 7 Hazır SQL Görünümü (`VIEW`) + 3 FTS5 Sanal Arama Motoru + 29 B-Tree İndeksi + 9 Otomatik Eşzamanlama Tetikleyicisi.
> **Toplam Kayıt Sayısı:** **~4.7 Milyon Satır** (4.470.932 Meal + 113.835 Tefsir + 77.429 Kelime Tahlili + 128.219 Morfoloji Segmenti + 13.273 Medine Mizanpajı).
> **Arapça Hat & Kıraat Sayısı:** **15 Farklı Hat (Standart Hafs, Verş ve Kālûn dahil)**.
> **Matematiksel ve Mantıksal Başarı:** **22 / 22 Test Başarılı (%100 Kusursuz, 0 Kritik Hata)**.
> **Veri Bütünlüğü:** `PRAGMA integrity_check = ok` (%100 sıfır veri kaybı).

---

## 1. Veritabanı Mimari Şeması

```mermaid
flowchart TD
    subgraph KuranMetni["📖 1. Kur'an Metni ve Kıraatler"]
        S["surahs (114 Sure, İniş Sıralı, Besmele Bayraklı)"]
        A["ayahs (6.236 Ayet, 15 Arapça Hat, 15 Secde)"]
        W["words (77.429 Kelime, 13 Hat, 12 Dilde Karşılık)"]
        WS["word_segments_detail (128.219 Sentaktik Morfem)"]
        M15["mushaf_layout_15lines (604 Sayfa 15-Satır Mizanpajı)"]
    end

    subgraph MeallerTefsirler["🌍 2. Mealler ve Tefsirler"]
        TR["translations (4.470.932 Satır - 717 Edisyon, 184 Dil)"]
        MTR["metadata_translations (717 Edisyon, 72 ISO Kodu, 141 RTL)"]
        TF["tafsirs (113.835 Satır - 25 Eser, Elmalılı 9 Cilt Dahil)"]
        MTF["metadata_tafsirs (25 Eser, Kapsam ve Dil Bilgisi)"]
    end

    subgraph AramaGörünümler["⚡ 3. İndeksler, FTS5 ve Görünümler"]
        FTS1["fts_translations (External Content FTS5)"]
        FTS2["fts_tafsirs (External Content FTS5)"]
        FTS3["fts_ayahs (Arapça Kuran FTS5)"]
        V["7 Hazır SQL Görünümü (Mushaf, Kelime, Atlas, Nüzul, Diller)"]
        TRG["9 Otomatik Eşzamanlama Trigger'ı"]
    end

    KuranMetni --> MeallerTefsirler
    MeallerTefsirler --> AramaGörünümler
```

---

## 2. Metadata ve Veri Bütünlüğü Doğrulama Tablosu

| Kategori | Veri Tablosu Satırı | Metadata Tablosu | Yetim (Künyesiz) Kayıt | Eşleşme Durumu |
| :--- | :--- | :--- | :---: | :---: |
| **Mealler (Translations)** | 4.470.932 Satır (717 Edisyon) | `metadata_translations` (717 Edisyon) | **0** | **%100 Eşleşti** |
| **Ayet Tefsirleri (Tafsirs)** | 113.835 Satır (25 Eser) | `metadata_tafsirs` (25 Eser - Elmalılı 9 Cilt dahil) | **0** | **%100 Eşleşti** |
| **Arapça Hat & Kıraat** | 15 Format (`ayahs` sütunları) | `metadata_scripts` (15 Format - Verş ve Kālûn dahil) | **0** | **%100 Eşleşti** |
| **Kapsanan Dünya Dili** | - | **184 Farklı Dil (72 Standart ISO-639-1 Kodu)** | **0** | **%100 Eksiksiz** |
| **Coğrafi Kuran Atlası** | 109 Ayet Bağlantısı | `quran_places` (32 Kutsal Mekân, GPS Koordinatlı) | **0** | **%100 Eşleşti** |
| **Esbâb-ı Nüzûl** | 430 Nüzul Kaydı | Vâhidî Doğrulanmış Rivayetler | **0** | **%100 Eşleşti** |
| **Konu Fihristi** | 16.088 Ayet Konu Bağı | `fihrist_topics` (8 Tematik Kategori, 595 Konu) | **0** | **%100 Eşleşti** |

---

## 3. Tablo ve Sütun Yapısı Envanteri

### A. Kur'an Metni ve İlimleri Tabloları
1. **`surahs` (114 satır):** `surah_id` (PK), `inis_sirasi` (1..114), `sure_name`, `name_arabic`, `name_latin`, `name_english`, `ayah_count`, `location` (1=Mekke, 2=Medine), `sajda`, `alternative_names`, `bismillah_pre` (Tevbe=0, Diğerleri=1), `page_start`, `page_end`.
2. **`ayahs` (6.236 satır):** `ayet_id` (PK, 6 hane), `verse_key`, `surah_id`, `ayah_id`, `page_no`, `juz_no`, `hizb_no`, `rub_no`, `ruku_no`, `manzil_no`, `sajdah_number` (1..15), `sajdah_type` (`unanimous`, `shafii_hanbali_maliki`), 15 Arapça hat sütunu (`quran_uthmani`, `quran_tajweed`, `quran_imlaei`, `quran_imlaei_simple`, `quran_simple`, `quran_simple_clean`, `quran_indopak`, `quran_indonesia`, `quran_uthmani2`, `quran_uthmani_min`, `quran_simple_min`, `quran_simple_plain`, `quran_diyanet`, `quran_warsh`, `quran_qalun`), `grammar_analysis_clean`, `grammar_analysis_html`.
3. **`words` (77.429 satır):** `kelime_id` (PK, 9 hane), `ayet_id`, `surah_id`, `ayah_id`, `word_id`, `page_no`, `juz_no`, `rub_no`, `satir_no`, `pos`, `pos_tr`, `pos_ar`, `irab_case`, `part_count`, `segment_count`, `segments`, `root_id` (FK), `lem_id` (FK), `verb_id` (FK), 13 Arapça hat metni, 12 dilde kelime çevirisi (Türkçe, İngilizce, Rusça, Urduca, Almanca, Fransızca, Endonezce vb.).
4. **`word_segments_detail` (128.219 satır):** Her kelimenin morfolojik kök ve ek parçaları.
5. **`roots` (1.643 satır):** Kur'an'daki tüm üçlü ve dörtlü kökler, Arapça/İngilizce karşılıkları ve lügat izahları.
6. **`lemmas` (4.833 satır):** Kur'an kelimelerinin sözlük maddeleri ve Buckwalter kodları.
7. **`verbs_dictionary` (1.588 satır):** Fiil babı (`verb_form_num`), mazi, muzari, emir, masdar, ism-i fail ve ism-i mef'ul paradigmaları.
8. **`mushaf_layout_15lines` (13.273 satır):** 604 sayfa basılı Medine Mushafı mizanpajı (sayfa no, satır no, font adı `QCF4_Hafs_XX`, kelime başlangıç ve bitiş indeksleri).

### B. Mealler ve Tefsirler Tabloları
9. **`translations` (4.470.932 satır):** `id` (PK), `ayet_id`, `verse_key`, `surah_id`, `ayah_id`, `edition_id`, `text`.
10. **`metadata_translations` (717 edisyon):** `edition_id` (PK), `lang`, `name`, `author`, `source`, `description`, `iso_639_1` (72 dil), `direction` (`ltr`, `rtl`), `is_default`.
11. **`tafsirs` (113.835 satır):** `id` (PK), `ayet_id`, `verse_key`, `surah_id`, `ayah_id`, `edition_id`, `text`.
12. **`metadata_tafsirs` (25 eser):** `edition_id` (PK), `lang`, `name`, `author`, `source`, `description`, `coverage_type` (`full_verse`, `selected_verse`, `surah_level`), `total_verses`, `iso_639_1`, `direction`.

### C. Fihrist, Coğrafya ve Nüzul Tabloları
13. **`asbab_al_nuzul` (430 satır):** Ayetlerin iniş sebepleri ve tarihi rivayetler (Vâhidî).
14. **`quran_places` (32 satır):** Kur'an'da adı geçen kutsal mekânlar, enlem/boylam GPS koordinatları, ülke ve kategorileri.
15. **`quran_place_ayahs` (109 satır):** Mekânların ilgili ayetlerle bağlantısı.
16. **`fihrist_topics` (595 satır):** 8 ana kategoriye dağıtılmış Kur'anî konular (`parent_id`, `category`, `display_order`).
17. **`fihrist_ayahs` (16.088 satır):** Ayetlerin konu fihristi eşleştirmeleri.
18. **`locations_pages` (604 satır):** 604 sayfanın numerik sınırları, ayet sayıları ve cüz/hizb bilgileri.
19. **`locations_juz` (30 satır):** 30 Cüzün numerik ayet sınırları ve sayfa aralıkları.
20. **`metadata_scripts` (15 satır):** 15 Arapça hat ve kıraat formatının teknik künyeleri.
21. **`surah_descriptions` (114 satır):** 114 surenin tanıtım ve özet metinleri.

---

## 4. Hazır SQL Görünümleri (`VIEW`)
1. `v_mushaf_sayfa`: Sayfa bazlı ayetler, Hafs, Verş ve Kālûn dahil 15 hat.
2. `v_mushaf_15lines`: 15 satırlı basılı Medine Mushafı mizanpaj çizicisi.
3. `v_turkce_mealler`: Ayetin 5 büyük Türkçe meali tek satırda.
4. `v_kelime_tahlil`: Kelime kelime Arapça, Türkçe, kök ve fiil çekimi.
5. `v_asbab_al_nuzul`: Ayetlerle birleştirilmiş nüzul sebepleri (0 yetim).
6. `v_quran_atlas`: Mekânlar, GPS koordinatları ve ilgili ayetler.
7. `v_diller_ve_mealler`: Frontend dil seçici dropdown menülerini besleyen çok dilli özet görünüm.

---

## 5. Tam Metin Arama Motorları (FTS5) ve Otomatik Tetikleyiciler
* **`fts_translations`:** 4.470.932 meal ayeti üzerinde harici içerikli tam metin arama (~3 ms).
* **`fts_tafsirs`:** 113.835 tefsir metni üzerinde harici içerikli tam metin arama (~34 ms).
* **`fts_ayahs`:** 6.236 ayetin harekesiz sade metni ve Uthmani metni üzerinde anlık arama (1 ms).
* **9 Otomatik Trigger:** `translations`, `tafsirs` ve `ayahs` tablolarına yapılacak her `INSERT`, `UPDATE` ve `DELETE` işleminde FTS sanal tabloları anında güncellenir.
